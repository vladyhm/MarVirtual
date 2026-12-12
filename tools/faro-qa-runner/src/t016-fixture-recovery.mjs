import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDatabaseCredential, readIdentity } from './secret-reader.mjs';
import { parseAggregateMarker } from './t016-aggregate-parser.mjs';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const secretPath = resolve(repoRoot, '.secrets/Credenciales.env');
const sqlcmdPath = 'sqlcmd.exe';

function runSql(args, password) {
  const childEnv = { ...process.env, SQLCMDPASSWORD: password };
  const result = spawnSync(sqlcmdPath, args, {
    env: childEnv,
    encoding: 'utf8',
    timeout: 50000,
    windowsHide: true,
    maxBuffer: 1024 * 1024,
  });
  childEnv.SQLCMDPASSWORD = '';
  delete childEnv.SQLCMDPASSWORD;
  return result;
}

function cleanLines(result) {
  if (result.error || result.status !== 0) return [];
  return String(result.stdout ?? '').split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}

function baseArgs() {
  return ['-S', '127.0.0.1,11433', '-U', 'marvirtual_dev', '-d', 'MarVirtualDb_Dev', '-b', '-r1', '-W', '-h', '-1', '-s', '|', '-t', '45'];
}

async function main() {
  let credential;
  let identity;
  const output = { state: 'BLOCKED', stage: 'secret', preflight: 'NOT_RUN', aggregate: 'NOT_RUN', mutation: 'NOT_RUN' };
  try {
    [credential, identity] = await Promise.all([
      readDatabaseCredential(secretPath, 'DB-DEV'),
      readIdentity(secretPath, 'A-CHAT'),
    ]);
    if (identity.applicationCode !== 'ELFARO' || !/^[A-Za-z0-9@._+-]+$/.test(identity.userName)) {
      output.code = 'QA_IDENTITY_INVALID';
      return output;
    }
    output.stage = 'preflight-and-read-only-aggregate';
    const query = `SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev'
BEGIN SELECT 'T016_PREFLIGHT|FAIL'; RETURN; END;
SELECT 'T016_PREFLIGHT|PASS';
DECLARE @ActorUserId UNIQUEIDENTIFIER,@ActorApplicationId UNIQUEIDENTIFIER;
SELECT @ActorUserId=u.Id FROM security.Users u JOIN security.ApplicationUsers au ON au.UserId=u.Id JOIN security.Applications a ON a.Id=au.ApplicationId
WHERE u.UserName=N'$(QaUserName)' AND a.Code=N'ELFARO' AND au.IsActive=1;
SELECT @ActorApplicationId=Id FROM security.Applications WHERE Code=N'ELFARO' AND IsActive=1;
IF @ActorUserId IS NULL OR @ActorApplicationId IS NULL BEGIN SELECT 'T016_AGGREGATE|BLOCKED|ACTOR_NOT_FOUND'; RETURN; END;
DECLARE @BaseUtc DATETIME2(7)=DATEADD(DAY,-3,SYSUTCDATETIME());
DECLARE @FromUtc DATETIME2(7)=DATEADD(HOUR,-6,@BaseUtc),@ToUtc DATETIME2(7)=DATEADD(HOUR,6,@BaseUtc);
DECLARE @Scope TABLE(ConversationId UNIQUEIDENTIFIER PRIMARY KEY,State VARCHAR(16));
INSERT @Scope(ConversationId,State)
SELECT ConversationId,State FROM MARVIRTUAL.GuidedConversationLifecycle
WHERE OperatorUserId=@ActorUserId AND OperatorApplicationId=@ActorApplicationId AND FlowKind='APPLICATION_REGISTRATION'
  AND State IN('OPEN','EXPIRED') AND CreatedAtUtc>=@FromUtc AND CreatedAtUtc<=@ToUtc;
DECLARE @LifecycleCount INT=(SELECT COUNT(*) FROM @Scope);
DECLARE @ConversationCount INT=(SELECT COUNT(*) FROM @Scope s JOIN MARVIRTUAL.ChatConversations c ON c.ConversationId=s.ConversationId AND c.OwnerUserId=@ActorUserId AND c.OwnerApplicationId=@ActorApplicationId);
DECLARE @MessageCount INT=(SELECT COUNT(*) FROM @Scope s JOIN MARVIRTUAL.ChatMessages m ON m.ConversationId=s.ConversationId);
DECLARE @ViewCount INT=(SELECT COUNT(*) FROM @Scope s JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ConversationId=s.ConversationId AND v.OperatorUserId=@ActorUserId AND v.OperatorApplicationId=@ActorApplicationId);
DECLARE @OperationCount INT=(SELECT COUNT(*) FROM @Scope s JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ConversationId=s.ConversationId JOIN MARVIRTUAL.ApplicationRegistrationOperations o ON o.ViewId=v.ViewId);
DECLARE @ApplicationCount INT=(SELECT COUNT(*) FROM security.Applications WHERE Code LIKE N'S9T016HTTP%');
SELECT 'T016_LIFECYCLE_COUNTS|LIFECYCLE='+CONVERT(VARCHAR(10),@LifecycleCount)
 +'|CONVERSATIONS='+CONVERT(VARCHAR(10),@ConversationCount)+'|MESSAGES='+CONVERT(VARCHAR(10),@MessageCount)
 +'|VIEWS='+CONVERT(VARCHAR(10),@ViewCount)+'|OPERATIONS='+CONVERT(VARCHAR(10),@OperationCount)+'|APPLICATIONS='+CONVERT(VARCHAR(10),@ApplicationCount);`;
    const aggregate = runSql([
      ...baseArgs(), '-v', `QaUserName=${identity.userName}`, '-Q', query,
    ], credential.password);
    if (aggregate.error || aggregate.status !== 0) {
      output.code = aggregate.error?.code === 'ETIMEDOUT' ? 'SQL_TIMEOUT' : 'SQLCMD_FAILED';
      output.sqlcmdExit = Number.isInteger(aggregate.status) ? aggregate.status : null;
      return output;
    }
    const lines = cleanLines(aggregate);
    if (!lines.includes('T016_PREFLIGHT|PASS')) {
      output.code = lines.includes('T016_PREFLIGHT|FAIL') ? 'PREFLIGHT_CONTEXT_FAILED' : 'PREFLIGHT_RESULT_UNEXPECTED';
      return output;
    }
    output.preflight = 'PASS';
    const blocked = lines.find((line) => /^T016_AGGREGATE\|BLOCKED\|[A-Z0-9_]+$/.test(line));
    if (blocked) {
      output.code = blocked.split('|')[2];
      return output;
    }
    const counts = lines.map(parseAggregateMarker).find(Boolean);
    if (!counts) {
      output.code = 'AGGREGATE_RESULT_UNEXPECTED';
      return output;
    }
    output.state = 'PASS';
    output.aggregate = 'PASS';
    output.actorIdentity = 'A-CHAT_ELFARO_ACTIVE';
    output.window = '±6h around UTC-3d';
    output.counts = counts;
    output.interpretation = counts.lifecycle === 0 && counts.applicationsByPrefix === 0 ? 'NO_PARTIAL_FIXTURE_IN_WINDOW' : 'REVIEW_COUNTS_NO_MUTATION';
    output.stage = 'complete';
    return output;
  } catch (error) {
    output.code = ['DATABASE_ALIAS_INVALID', 'DATABASE_SECTION_NOT_FOUND', 'DATABASE_SECTION_NOT_UNIQUE', 'DATABASE_DUPLICATE_FIELD', 'DATABASE_FIELDS_INVALID', 'SECRET_READER_FAILED', 'IDENTITY_ALIAS_INVALID', 'SECRET_IDENTITY_NOT_FOUND', 'SECRET_IDENTITY_NOT_UNIQUE', 'SECRET_FIELDS_INVALID'].includes(error.message)
      ? error.message
      : 'SANITIZED_FAILURE';
    return output;
  } finally {
    if (credential) { credential.userName = ''; credential.password = ''; }
    if (identity) { identity.userName = ''; identity.password = ''; identity.applicationCode = ''; }
  }
}

const result = await main();
process.stdout.write(`${JSON.stringify(result)}\n`);
