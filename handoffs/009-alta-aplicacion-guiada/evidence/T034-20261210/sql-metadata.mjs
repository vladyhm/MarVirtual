import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { resolve } from 'node:path';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFileAsync = promisify(execFile);
let credential;
let childEnv;

try {
  credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
  childEnv = { ...process.env, SQLCMDPASSWORD: credential.password };
  credential.password = '';
  const query = `SET NOCOUNT ON;
SELECT DB_NAME() AS DatabaseName, USER_NAME() AS DatabaseUser,
  CONVERT(INT,CASE WHEN OBJECT_ID(N'MARVIRTUAL.GuidedConversationCancellations',N'U') IS NULL THEN 0 ELSE 1 END) AS TombstoneExists,
  CONVERT(INT,CASE WHEN COL_LENGTH(N'MARVIRTUAL.GuidedConversationCancellations',N'OperationId') IS NULL THEN 0 ELSE 1 END) AS OperationIdExists,
  CONVERT(INT,COALESCE(HAS_PERMS_BY_NAME(N'MARVIRTUAL.GuidedConversationCancellations',N'OBJECT',N'ALTER'),0)) AS CanAlterTombstone,
  CONVERT(INT,COALESCE(HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_GuidedConversationLifecycle',N'OBJECT',N'ALTER'),0)) AS CanAlterLifecycleProcedure,
  CONVERT(INT,COALESCE(HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_GuidedConversationLifecycle',N'OBJECT',N'EXECUTE'),0)) AS CanExecuteLifecycleProcedure,
  CONVERT(INT,CASE WHEN EXISTS(SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID(N'MARVIRTUAL.GuidedConversationCancellations') AND name=N'IX_GuidedConversationCancellations_ConversationStatus') THEN 1 ELSE 0 END) AS ConversationStatusIndexExists;`;
  const { stdout } = await execFileAsync('sqlcmd', [
    '-S', '127.0.0.1,11433', '-U', 'marvirtual_dev', '-d', 'MarVirtualDb_Dev',
    '-b', '-w', '4096', '-W', '-s', '|', '-Q', query,
  ], { env: childEnv, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024 });
  delete childEnv.SQLCMDPASSWORD;
  childEnv = undefined;
  const fields = stdout.split(/\r?\n/).map(line => line.trim().split('|')).find(parts => parts.length === 8 && parts[0] === 'MarVirtualDb_Dev');
  if (!fields || fields[1] !== 'marvirtual_dev') throw new Error('SQL_METADATA_IDENTITY_MISMATCH');
  const [,, tombstone, operationId, alterTable, alterProcedure, executeProcedure, index] = fields;
  const valid = [tombstone, alterTable, alterProcedure, executeProcedure].every(value => value === '1');
  process.stdout.write(`SQL_METADATA=${valid ? 'PASS' : 'BLOCKED'} DB=MarVirtualDb_Dev USER=marvirtual_dev TABLE=${tombstone === '1' ? 'PRESENT' : 'MISSING'} OPERATION_ID=${operationId === '1' ? 'PRESENT' : 'ABSENT'} ALTER_TABLE=${alterTable} ALTER_PROCEDURE=${alterProcedure} EXECUTE_PROCEDURE=${executeProcedure} INDEX=${index === '1' ? 'PRESENT' : 'ABSENT'}\n`);
  if (!valid) process.exitCode = 2;
} catch (error) {
  if (childEnv) delete childEnv.SQLCMDPASSWORD;
  const code = typeof error?.code === 'string' && /^[A-Z0-9_]{1,32}$/.test(error.code) ? error.code : 'METADATA_FAILED';
  process.stderr.write(`SQL_METADATA=FAIL CODE=${code}\n`);
  process.exitCode = 1;
} finally {
  if (credential) credential.password = '';
}
