import { promisify } from 'node:util';
import { execFile as execFileCallback } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDatabaseCredential, readIdentity } from './secret-reader.mjs';

const execFile = promisify(execFileCallback);
const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const secretPath = resolve(repoRoot, '.secrets/Credenciales.env');
const evidenceRoot = resolve(repoRoot, 'handoffs/009-alta-aplicacion-guiada/evidence');
const sqlcmdPath = 'sqlcmd.exe';
const safeUserName = /^[A-Za-z0-9@._+-]+$/u;
const allowedExecFileCodes = new Set(['ETIMEDOUT','ENOENT','EACCES','EMFILE','ENFILE','ECONNRESET','ECONNREFUSED','EPIPE']);

const preflightQuery = `SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev'
BEGIN SELECT 'T016_PREFLIGHT|FAIL|DB_CONTEXT'; RETURN; END;
IF HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_GuidedConversationLifecycle',N'OBJECT',N'EXECUTE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_ApplicationRegistration',N'OBJECT',N'EXECUTE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatConversations',N'OBJECT',N'INSERT')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatConversations',N'OBJECT',N'DELETE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatMessages',N'OBJECT',N'INSERT')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ApplicationRegistrationViews',N'OBJECT',N'DELETE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.GuidedConversationLifecycle',N'OBJECT',N'DELETE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.GuidedConversationCancellations',N'OBJECT',N'DELETE')<>1
BEGIN SELECT 'T016_PREFLIGHT|FAIL|PERMISSIONS'; RETURN; END;
SELECT 'T016_PREFLIGHT|PASS|'+DB_NAME()+'|'+USER_NAME()+'|'+SUSER_SNAME();`;

async function sqlcmd(args, password) {
  const childEnv = { ...process.env, SQLCMDPASSWORD: password };
  try {
    const { stdout } = await execFile(sqlcmdPath, args, {
      env: childEnv,
      windowsHide: true,
      timeout: 60000,
      maxBuffer: 1024 * 1024,
      encoding: 'utf8',
    });
    return String(stdout).split(/\r?\n/u).map(line => line.trim()).filter(Boolean);
  } finally {
    childEnv.SQLCMDPASSWORD = '';
    delete childEnv.SQLCMDPASSWORD;
  }
}

function baseArgs(userName) {
  return ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-r1','-W','-h','-1','-s','|','-t','45','-v',`QaUserName=${userName}`];
}

export function safeSqlError(error) {
  const execFileCode = typeof error?.code === 'string' && allowedExecFileCodes.has(error.code) ? error.code : null;
  const exitCode = Number.isInteger(error?.status) && error.status >= 0 && error.status <= 255
    ? error.status
    : Number.isInteger(error?.code) && error.code >= 0 && error.code <= 255 ? error.code : null;
  const diagnosticText = [error?.stderr, error?.stdout].filter(value => typeof value === 'string').join('\n');
  const sqlErrorNumbers = [...new Set([...diagnosticText.matchAll(/\bMsg\s+(\d{1,5})\s*,\s*Level\s+\d+\b/giu)].map(match => Number(match[1])))];
  const failureCode = execFileCode === 'ETIMEDOUT' ? 'SQL_TIMEOUT'
    : ['ENOENT','EACCES','EMFILE','ENFILE'].includes(execFileCode) ? 'SQLCMD_START_FAILED'
    : exitCode !== null ? 'SQLCMD_NONZERO'
    : execFileCode ? 'SQLCMD_PROCESS_FAILED' : 'SQLCMD_FAILED';
  return {
    code: failureCode,
    execFileCode,
    exitCode,
    sqlErrorNumber: sqlErrorNumbers.length === 1 ? sqlErrorNumbers[0] : null,
  };
}

export async function openT016HttpSqlSession() {
  const [credential, identity] = await Promise.all([
    readDatabaseCredential(secretPath, 'DB-DEV'),
    readIdentity(secretPath, 'A-CHAT'),
  ]);
  if (credential.userName !== 'marvirtual_dev' || !identity.userName || !safeUserName.test(identity.userName) || identity.applicationCode !== 'ELFARO') {
    credential.password = '';
    identity.password = '';
    throw new Error('T016_IDENTITY_GUARD_FAILED');
  }

  const session = {
    userName: identity.userName,
    async preflight() {
      try {
        const lines = await sqlcmd([...baseArgs(identity.userName), '-Q', preflightQuery], credential.password);
        const marker = lines.find(line => /^T016_PREFLIGHT\|(?:PASS\|MarVirtualDb_Dev\|marvirtual_dev\|marvirtual_dev|FAIL\|[A-Z_]+)$/u.test(line));
        if (marker === 'T016_PREFLIGHT|PASS|MarVirtualDb_Dev|marvirtual_dev|marvirtual_dev') return { state: 'PASS' };
        return { state: 'BLOCKED', code: marker?.split('|')[2] ?? 'PREFLIGHT_RESULT_UNEXPECTED' };
      } catch (error) {
        return { state: 'BLOCKED', ...safeSqlError(error) };
      }
    },
    async setup() {
      const file = resolve(evidenceRoot, 'T016-HTTP-fixture-setup-20261210.sql');
      try {
        const lines = await sqlcmd([...baseArgs(identity.userName), '-i', file], credential.password);
        const ready = lines.find(line => /^T016_FIXTURE_READY\|[0-9a-fA-F-]{36}\|[0-9a-fA-F-]{36}\|[0-9a-fA-F-]{36}\|[0-9]+\|[^|]+\|[^|]+\|[0-9]+$/u.test(line));
        if (ready) {
          const [, conversationId, viewId, operationId, revision, name, code, messageCount] = ready.split('|');
          return { state: 'READY', fixture: { conversationId, viewId, operationId, revision: Number(revision), name, code, messageCount: Number(messageCount) } };
        }
        const marker = lines.find(line => /^T016_(?:BLOCKED\|[A-Z_]+|FIXTURE_FAIL\|[A-Z0-9_]+\|RESET=(?:CLEAN|INCOMPLETE))$/u.test(line));
        return { state: 'BLOCKED', code: marker?.split('|')[1] ?? 'SETUP_RESULT_UNEXPECTED', reset: marker?.endsWith('|RESET=CLEAN') ? 'PASS' : marker?.endsWith('|RESET=INCOMPLETE') ? 'FAIL' : 'NOT_APPLICABLE' };
      } catch (error) {
        return { state: 'BLOCKED', ...safeSqlError(error) };
      }
    },
    async lookup() {
      const file = resolve(evidenceRoot, 'T016-HTTP-fixture-lookup-20261210.sql');
      try {
        const lines = await sqlcmd([...baseArgs(identity.userName), '-i', file], credential.password);
        const countLine = lines.find(line => /^T016_CANDIDATES\|\d+$/u.test(line));
        if (!countLine) return { state: 'LOOKUP_BLOCKED', code: lines.find(line => /^T016_LOOKUP_BLOCKED\|[A-Z_]+$/u.test(line))?.split('|')[1] ?? 'LOOKUP_RESULT_UNEXPECTED' };
        const candidateCount = Number(countLine.split('|')[1]);
        if (candidateCount !== 1) return { state: 'LOOKUP_COMPLETE', candidateCount };
        const candidate = lines.find(line => /^T016_CANDIDATE\|[0-9a-fA-F-]{36}\|[0-9a-fA-F-]{36}\|[0-9a-fA-F-]{36}\|\d\|[01]$/u.test(line));
        if (!candidate) return { state: 'LOOKUP_BLOCKED', code: 'CANDIDATE_RESULT_UNEXPECTED' };
        const [, conversationId, viewId, operationId, messageCount, applicationExists] = candidate.split('|');
        return { state: 'LOOKUP_COMPLETE', candidateCount, fixture: { conversationId, viewId, operationId, messageCount: Number(messageCount), applicationExists: applicationExists === '1' } };
      } catch (error) {
        return { state: 'LOOKUP_BLOCKED', ...safeSqlError(error) };
      }
    },
    async aggregateWindow() {
      const query = `SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev'
BEGIN SELECT 'T016_WINDOW|BLOCKED|DB_CONTEXT'; RETURN; END;
DECLARE @ActorUserId UNIQUEIDENTIFIER,@ActorApplicationId UNIQUEIDENTIFIER;
SELECT @ActorUserId=u.Id FROM security.Users u JOIN security.ApplicationUsers au ON au.UserId=u.Id JOIN security.Applications a ON a.Id=au.ApplicationId
WHERE u.UserName=N'$(QaUserName)' AND a.Code=N'ELFARO' AND au.IsActive=1;
SELECT @ActorApplicationId=Id FROM security.Applications WHERE Code=N'ELFARO' AND IsActive=1;
IF @ActorUserId IS NULL OR @ActorApplicationId IS NULL BEGIN SELECT 'T016_WINDOW|BLOCKED|ACTOR_NOT_FOUND'; RETURN; END;
BEGIN TRY EXEC MARVIRTUAL.Chat_AssertFaroAdmin @ActorUserId,@ActorApplicationId; END TRY BEGIN CATCH SELECT 'T016_WINDOW|BLOCKED|ACTOR_GATE'; RETURN; END CATCH;
DECLARE @BaseUtc DATETIME2(7)=DATEADD(DAY,-3,SYSUTCDATETIME()),@FromUtc DATETIME2(7),@ToUtc DATETIME2(7);
SET @FromUtc=DATEADD(HOUR,-6,@BaseUtc); SET @ToUtc=DATEADD(HOUR,6,@BaseUtc);
DECLARE @Scope TABLE(ConversationId UNIQUEIDENTIFIER PRIMARY KEY);
INSERT @Scope SELECT ConversationId FROM MARVIRTUAL.GuidedConversationLifecycle
WHERE OperatorUserId=@ActorUserId AND OperatorApplicationId=@ActorApplicationId AND FlowKind='APPLICATION_REGISTRATION'
  AND CreatedAtUtc>=@FromUtc AND CreatedAtUtc<=@ToUtc;
DECLARE @Lifecycle INT=(SELECT COUNT(*) FROM @Scope);
DECLARE @Conversations INT=(SELECT COUNT(*) FROM @Scope s JOIN MARVIRTUAL.ChatConversations c ON c.ConversationId=s.ConversationId AND c.OwnerUserId=@ActorUserId AND c.OwnerApplicationId=@ActorApplicationId);
DECLARE @Messages INT=(SELECT COUNT(*) FROM @Scope s JOIN MARVIRTUAL.ChatMessages m ON m.ConversationId=s.ConversationId);
DECLARE @Views INT=(SELECT COUNT(*) FROM @Scope s JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ConversationId=s.ConversationId AND v.OperatorUserId=@ActorUserId AND v.OperatorApplicationId=@ActorApplicationId);
DECLARE @Operations INT=(SELECT COUNT(*) FROM @Scope s JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ConversationId=s.ConversationId JOIN MARVIRTUAL.ApplicationRegistrationOperations o ON o.ViewId=v.ViewId);
DECLARE @Applications INT=(SELECT COUNT(*) FROM security.Applications WHERE Code LIKE N'S9T016HTTP%');
SELECT 'T016_WINDOW|COUNTS|LIFECYCLE='+CONVERT(VARCHAR(10),@Lifecycle)+'|CONVERSATIONS='+CONVERT(VARCHAR(10),@Conversations)
 +'|MESSAGES='+CONVERT(VARCHAR(10),@Messages)+'|VIEWS='+CONVERT(VARCHAR(10),@Views)+'|OPERATIONS='+CONVERT(VARCHAR(10),@Operations)+'|APPLICATIONS='+CONVERT(VARCHAR(10),@Applications);`;
      try {
        const lines = await sqlcmd([...baseArgs(identity.userName), '-Q', query], credential.password);
        const match = lines.find(line => /^T016_WINDOW\|COUNTS\|LIFECYCLE=\d+\|CONVERSATIONS=\d+\|MESSAGES=\d+\|VIEWS=\d+\|OPERATIONS=\d+\|APPLICATIONS=\d+$/u.test(line));
        if (!match) return { state: 'AGGREGATE_BLOCKED', code: lines.find(line => /^T016_WINDOW\|BLOCKED\|[A-Z_]+$/u.test(line))?.split('|')[2] ?? 'AGGREGATE_RESULT_UNEXPECTED' };
        const counts = Object.fromEntries(match.split('|').slice(2).map(part => { const [key, value] = part.split('='); return [key.toLowerCase(), Number(value)]; }));
        return { state: 'AGGREGATE_COMPLETE', counts, allZero: Object.values(counts).every(count => count === 0) };
      } catch (error) {
        return { state: 'AGGREGATE_BLOCKED', ...safeSqlError(error) };
      }
    },
    async reset(fixture) {
      const file = resolve(evidenceRoot, 'T016-HTTP-fixture-reset-20261210.sql');
      if (!fixture || !/^[0-9a-fA-F-]{36}$/u.test(fixture.conversationId) || !Number.isSafeInteger(fixture.messageCount)) return { state: 'RESET_BLOCKED', code: 'FIXTURE_ARGUMENT_INVALID' };
      try {
        const lines = await sqlcmd([...baseArgs(identity.userName), '-v', `ConversationId=${fixture.conversationId}`, '-v', `ExpectedMessageCount=${fixture.messageCount}`, '-i', file], credential.password);
        const passed = lines.find(line => /^T016_RESET\|PASS\|DRAFT=[01]\|HISTORY=[01]\|APP_ABSENT_BEFORE=[01]\|APP_ABSENT_AFTER=1\|APP_ROWS_DELETED=0$/u.test(line));
        if (passed) {
          return {
            state: 'RESET_PASS',
            draftPreserved: passed.includes('|DRAFT=1|'),
            historyPreserved: passed.includes('|HISTORY=1|'),
            applicationAbsentBeforeReset: passed.includes('|APP_ABSENT_BEFORE=1|'),
            applicationAbsentAfterReset: passed.endsWith('|APP_ROWS_DELETED=0'),
            appRowsDeleted: 0,
          };
        }
        const marker = lines.find(line => /^T016_RESET_(?:BLOCKED\|[A-Z_]+|FAIL\|CODE=[A-Z0-9_]+)$/u.test(line));
        return { state: 'RESET_BLOCKED', code: marker?.split('|').at(-1)?.replace(/^CODE=/u, '') ?? 'RESET_RESULT_UNEXPECTED' };
      } catch (error) {
        return { state: 'RESET_UNVERIFIED', ...safeSqlError(error) };
      }
    },
    close() {
      credential.userName = '';
      credential.password = '';
      identity.userName = '';
      identity.password = '';
      identity.applicationCode = '';
    },
  };
  return session;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let session;
  try {
    session = await openT016HttpSqlSession();
    const result = process.argv.includes('--lookup') ? await session.lookup()
      : process.argv.includes('--aggregate-window') ? await session.aggregateWindow()
      : await session.preflight();
    const safe = {
      state: result.state,
      code: result.code ?? null,
      ...(result.execFileCode !== undefined ? { execFileCode: result.execFileCode } : {}),
      ...(result.exitCode !== undefined ? { exitCode: result.exitCode } : {}),
      ...(result.sqlErrorNumber !== undefined ? { sqlErrorNumber: result.sqlErrorNumber } : {}),
    };
    if (Object.hasOwn(result, 'candidateCount')) safe.candidateCount = result.candidateCount;
    if (result.counts) { safe.counts = result.counts; safe.allZero = result.allZero; }
    process.stdout.write(`${JSON.stringify(safe)}\n`);
    if (!['PASS','LOOKUP_COMPLETE','AGGREGATE_COMPLETE'].includes(result.state)) process.exitCode = 1;
  } catch (error) {
    const code = ['DATABASE_ALIAS_INVALID','DATABASE_SECTION_NOT_FOUND','DATABASE_SECTION_NOT_UNIQUE','DATABASE_DUPLICATE_FIELD','DATABASE_FIELDS_INVALID','SECRET_READER_FAILED','IDENTITY_ALIAS_INVALID','SECRET_IDENTITY_NOT_FOUND','SECRET_IDENTITY_NOT_UNIQUE','SECRET_FIELDS_INVALID','T016_IDENTITY_GUARD_FAILED'].includes(error.message)
      ? error.message
      : 'SANITIZED_FAILURE';
    process.stdout.write(`${JSON.stringify({ state: 'BLOCKED', code })}\n`);
    process.exitCode = 1;
  } finally {
    session?.close();
  }
}
