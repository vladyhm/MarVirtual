import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const root = resolve(fileURLToPath(new URL('../../../', import.meta.url)));
const evidenceDir = resolve(root, 'handoffs/011-alta-rol-guiada/evidence');
const appId = 'A22F433E-F36B-1410-89C6-007ABD9C3A9B';
const creationRequestId = randomUUID();
const name = `SPEC011QA_RACE_${randomUUID().replaceAll('-', '').slice(0, 20)}`;
const guid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const credential = await readDatabaseCredential(resolve(root, '.secrets/Credenciales.env'), 'DB-DEV');

function execute(query, label) {
  return new Promise((resolvePromise, reject) => {
    const env = { ...process.env, SQLCMDPASSWORD: credential.password };
    const child = spawn('sqlcmd', ['-S', '127.0.0.1,11433', '-U', 'marvirtual_dev', '-d', 'MarVirtualDb_Dev', '-b', '-r', '1', '-h', '-1', '-W', '-s', '|', '-Q', query], { env, windowsHide: true });
    delete env.SQLCMDPASSWORD;
    let stdout = '';
    let stderr = '';
    child.stdout.setEncoding('utf8').on('data', chunk => { stdout += chunk; });
    child.stderr.setEncoding('utf8').on('data', chunk => { stderr += chunk; });
    child.on('error', error => reject(new Error(`${label}_SPAWN_${error.code ?? 'FAILED'}`)));
    child.on('close', code => code === 0 ? resolvePromise(stdout) : reject(new Error(`${label}_SQLCMD_${code ?? 'NONE'}_${[...new Set(`${stderr}\n${stdout}`.match(/Msg\s+\d{5}/g) ?? [])].join(',') || 'NO_MSG'}`)));
  });
}

function markedLine(output, marker, fields) {
  for (const line of output.split(/\r?\n/u).map(s => s.trim())) {
    const parts = line.split('|');
    if (parts.length === fields + 1 && parts[0] === marker) return parts.slice(1);
  }
  throw new Error(`${marker}_MARKER_MISSING`);
}

const escapeSql = value => value.replaceAll("'", "''");
const setup = `
SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' THROW 51260,'T018 destination mismatch.',1;
DECLARE @Actor UNIQUEIDENTIFIER,@Elfaro UNIQUEIDENTIFIER,@App UNIQUEIDENTIFIER='${appId}',@Create UNIQUEIDENTIFIER='${creationRequestId}',@Name NVARCHAR(50)=N'${escapeSql(name)}';
SELECT TOP(1) @Elfaro=a.Id,@Actor=u.Id FROM security.Applications a JOIN security.ApplicationUsers au ON au.ApplicationId=a.Id AND au.IsActive=1 JOIN security.Users u ON u.Id=au.UserId JOIN security.UserRoles ur ON ur.ApplicationId=a.Id AND ur.UserId=u.Id JOIN security.Roles r ON r.ApplicationId=a.Id AND r.Id=ur.RoleId WHERE a.Code=N'ELFARO' AND a.IsActive=1 AND r.Name=N'FARO_ADMIN' AND u.IsActive=1 AND u.IsDeleted=0 AND u.IsBlocked=0 AND u.EmailActivated=1 AND u.SalesActivationStatus=1;
IF @Actor IS NULL OR @Elfaro IS NULL OR NOT EXISTS(SELECT 1 FROM security.Applications WHERE Id=@App AND IsActive=1) THROW 51261,'T018 fixture unavailable.',1;
IF EXISTS(SELECT 1 FROM security.Roles WHERE ApplicationId=@App AND Name=@Name) THROW 51262,'T018 synthetic name collision.',1;
DECLARE @AppText NVARCHAR(36)=CONVERT(NVARCHAR(36),@App),@Op UNIQUEIDENTIFIER,@Conversation UNIQUEIDENTIFIER,@View UNIQUEIDENTIFIER;
SELECT 'BASE|'+CONVERT(VARCHAR(12),(SELECT COUNT(*) FROM security.RoleScreens rs JOIN security.Roles r ON r.Id=rs.RoleId WHERE r.ApplicationId=@App))+'|'+CONVERT(VARCHAR(12),(SELECT COUNT(*) FROM security.UserRoles WHERE ApplicationId=@App))+'|'+CONVERT(VARCHAR(12),(SELECT COUNT(*) FROM security.ApplicationUsers WHERE ApplicationId=@App));
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='OPEN',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@CreationRequestId=@Create;
SELECT @Op=OperationId,@Conversation=ConversationId,@View=ViewId FROM MARVIRTUAL.RoleRegistrationOperations WHERE CreationRequestId=@Create AND OperatorUserId=@Actor AND OperatorApplicationId=@Elfaro;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CAPTURE',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@Op,@ConversationId=@Conversation,@ViewId=@View,@ExpectedRevision=1,@Field='APPLICATION',@Value=@AppText;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CAPTURE',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@Op,@ConversationId=@Conversation,@ViewId=@View,@ExpectedRevision=2,@Field='NAME',@Value=@Name;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CAPTURE',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@Op,@ConversationId=@Conversation,@ViewId=@View,@ExpectedRevision=3,@Field='DESCRIPTION',@Value=NULL;
SELECT 'OP|'+CONVERT(VARCHAR(36),@Op)+'|'+CONVERT(VARCHAR(36),@Conversation)+'|'+CONVERT(VARCHAR(36),@View);
`;

let operationId = null;
let resultRoleId = null;
let cleanupQuery = '';
try {
  const setupOutput = await execute(setup, 'SETUP');
  const [baselineRoleScreens, baselineUserRoles, baselineApplicationUsers] = markedLine(setupOutput, 'BASE', 3).map(Number);
  [operationId] = markedLine(setupOutput, 'OP', 3);
  if (!guid.test(operationId) || [baselineRoleScreens, baselineUserRoles, baselineApplicationUsers].some(n => !Number.isInteger(n))) throw new Error('SETUP_MARKER_INVALID');

  const confirmQuery = `SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' THROW 51263,'T018 destination mismatch.',1; DECLARE @Actor UNIQUEIDENTIFIER=(SELECT Id FROM security.Users WHERE Email=N'vladyhm@gmail.com'),@Elfaro UNIQUEIDENTIFIER=(SELECT Id FROM security.Applications WHERE Code=N'ELFARO' AND IsActive=1),@Op UNIQUEIDENTIFIER='${operationId}',@App UNIQUEIDENTIFIER='${appId}'; EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CONFIRM',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@Op,@ExpectedRevision=4; SELECT 'RESULT|'+o.Status+'|'+CONVERT(VARCHAR(20),o.ResultRoleId)+'|'+CONVERT(VARCHAR(12),(SELECT COUNT(*) FROM security.Roles r WHERE r.ApplicationId=@App AND r.Name=N'${escapeSql(name)}'))+'|'+CONVERT(VARCHAR(12),(SELECT COUNT(*) FROM security.RoleScreens rs JOIN security.Roles r ON r.Id=rs.RoleId WHERE r.ApplicationId=@App))+'|'+CONVERT(VARCHAR(12),(SELECT COUNT(*) FROM security.UserRoles WHERE ApplicationId=@App))+'|'+CONVERT(VARCHAR(12),(SELECT COUNT(*) FROM security.ApplicationUsers WHERE ApplicationId=@App)) FROM MARVIRTUAL.RoleRegistrationOperations o WHERE o.OperationId=@Op;`;
  const outputs = await Promise.all([execute(confirmQuery, 'CONFIRM_A'), execute(confirmQuery, 'CONFIRM_B')]);
  const results = outputs.map(output => markedLine(output, 'RESULT', 6));
  if (results.some(row => row[0] !== 'COMMITTED' || !/^\d+$/u.test(row[1]) || row[2] !== '1' || Number(row[3]) !== baselineRoleScreens || Number(row[4]) !== baselineUserRoles || Number(row[5]) !== baselineApplicationUsers)) throw new Error('CONCURRENCY_ASSERTION_FAILED');
  resultRoleId = Number(results[0][1]);
  if (Number(results[1][1]) !== resultRoleId) throw new Error('CONCURRENT_REPLAY_ID_MISMATCH');

  cleanupQuery = `SET NOCOUNT ON; SET XACT_ABORT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' THROW 51264,'T018 cleanup destination mismatch.',1; DECLARE @Actor UNIQUEIDENTIFIER=(SELECT Id FROM security.Users WHERE Email=N'vladyhm@gmail.com'),@Op UNIQUEIDENTIFIER='${operationId}',@App UNIQUEIDENTIFIER='${appId}',@Role INT=${resultRoleId},@Name NVARCHAR(50)=N'${escapeSql(name)}'; IF (SELECT COUNT(*) FROM MARVIRTUAL.RoleRegistrationOperations WHERE OperationId=@Op AND Status='COMMITTED' AND ResultRoleId=@Role AND Name=@Name AND TargetApplicationId=@App AND OperatorUserId=@Actor)<>1 THROW 51265,'T018 cleanup correlation mismatch.',1; IF EXISTS(SELECT 1 FROM security.RoleScreens WHERE RoleId=@Role) OR EXISTS(SELECT 1 FROM security.UserRoles WHERE RoleId=@Role) THROW 51266,'T018 cleanup blocked by assignments.',1; BEGIN TRANSACTION; DELETE MARVIRTUAL.RoleRegistrationOperations WHERE OperationId=@Op; IF @@ROWCOUNT<>1 THROW 51267,'T018 cleanup op mismatch.',1; DELETE security.Roles WHERE Id=@Role AND ApplicationId=@App AND Name=@Name; IF @@ROWCOUNT<>1 THROW 51268,'T018 cleanup role mismatch.',1; IF EXISTS(SELECT 1 FROM security.Roles WHERE Id=@Role) OR EXISTS(SELECT 1 FROM MARVIRTUAL.RoleRegistrationOperations WHERE OperationId=@Op) THROW 51269,'T018 cleanup verification failed.',1; COMMIT; SELECT 'CLEANUP|0';`;
  const cleanupOutput = await execute(cleanupQuery, 'CLEANUP');
  markedLine(cleanupOutput, 'CLEANUP', 1);
  const safe = { dateUtc: new Date().toISOString(), caseId: 'AC-011-08', candidateSha256: '1020A11528F0B41D9570D1E0AEC93125A625D6160969D4D5AB9E2C6169B1E93D', applicationId: appId, syntheticName: name, concurrentConfirmations: 2, statuses: results.map(row => row[0]), sameIdentityResult: Number(results[0][1]) === Number(results[1][1]), exactRoleCount: Number(results[0][2]), assignmentsBefore: { roleScreens: baselineRoleScreens, userRoles: baselineUserRoles, applicationUsers: baselineApplicationUsers }, assignmentsAfter: { roleScreens: Number(results[0][3]), userRoles: Number(results[0][4]), applicationUsers: Number(results[0][5]) }, cleanup: 'PASS' };
  await writeFile(resolve(evidenceDir, 'T018-concurrency.json'), `${JSON.stringify(safe, null, 2)}\n`, { flag: 'wx' });
  process.stdout.write('T018_CONCURRENCY=PASS CONFIRM_CALLS=2 SAME_ROLE_ID=true ROLE_COUNT=1 ASSIGNMENTS_UNCHANGED CLEANUP=PASS\n');
} catch (error) {
  const message = error instanceof Error ? error.message.replace(/[^A-Z0-9_,-]/giu, '').slice(0, 120) : 'UNKNOWN';
  process.stderr.write(`T018_CONCURRENCY=FAILED STAGE=${message}\n`);
  process.exitCode = 1;
} finally {
  credential.password = '';
  if (operationId && resultRoleId === null) {
    // A failed race must never leave a synthetic pending/committed fixture behind.
    try {
      const fallback = `SET NOCOUNT ON; SET XACT_ABORT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' THROW 51270,'T018 cleanup destination mismatch.',1; DECLARE @Actor UNIQUEIDENTIFIER=(SELECT Id FROM security.Users WHERE Email=N'vladyhm@gmail.com'),@Op UNIQUEIDENTIFIER='${operationId}',@Role INT=(SELECT ResultRoleId FROM MARVIRTUAL.RoleRegistrationOperations WHERE OperationId='${operationId}' AND OperatorUserId=(SELECT Id FROM security.Users WHERE Email=N'vladyhm@gmail.com')),@App UNIQUEIDENTIFIER='${appId}'; IF @Role IS NOT NULL AND (EXISTS(SELECT 1 FROM security.RoleScreens WHERE RoleId=@Role) OR EXISTS(SELECT 1 FROM security.UserRoles WHERE RoleId=@Role)) THROW 51271,'T018 cleanup blocked by assignments.',1; BEGIN TRANSACTION; DELETE MARVIRTUAL.RoleRegistrationOperations WHERE OperationId=@Op AND OperatorUserId=@Actor; DELETE security.Roles WHERE Id=@Role AND ApplicationId=@App AND Name=N'${escapeSql(name)}'; COMMIT;`;
      await execute(fallback, 'SAFE_CLEANUP');
      process.stderr.write('T018_SAFE_CLEANUP=PASS\n');
    } catch (cleanupError) {
      process.stderr.write(`T018_SAFE_CLEANUP=BLOCKED STAGE=${cleanupError instanceof Error ? cleanupError.message.replace(/[^A-Z0-9_,-]/giu, '').slice(0, 100) : 'UNKNOWN'}\n`);
    }
  }
}
