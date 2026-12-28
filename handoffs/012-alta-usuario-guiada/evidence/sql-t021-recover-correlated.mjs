import { spawnSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const expectedEmail = 'spec012-f08f82d56a374a63975c814309d8d391@example.invalid';
const { password } = await readDatabaseCredential(new URL('../../../.secrets/Credenciales.env', import.meta.url), 'DB-DEV');
const sql = `SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev'
BEGIN RAISERROR('PREFLIGHT_IDENTITY_MISMATCH',16,1); RETURN; END;
SELECT OperationId,ConversationId,ViewId,Revision,Status,CurrentStep,Email,ResultUserId
FROM MARVIRTUAL.UserRegistrationOperations
WHERE Email=N'${expectedEmail.replaceAll("'", "''")}' AND Status='PENDING';`;
const env = { ...process.env, SQLCMDPASSWORD: password };
const result = spawnSync('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',sql],
  { env, encoding:'utf8', windowsHide:true, timeout:45000, maxBuffer:1024*1024 });
env.SQLCMDPASSWORD = '';
delete env.SQLCMDPASSWORD;
if (result.error || result.status !== 0) {
  console.log(JSON.stringify({ state:'BLOCKED', exitCode:result.status ?? null, error:result.error?.code ?? 'SQLCMD_FAILED' }));
  process.exitCode = 1;
} else {
  const rows = String(result.stdout ?? '').split(/\r?\n/).map(s=>s.trim()).filter(s=>s.startsWith('(') ? false : /^[0-9a-f-]{36}\|/i.test(s));
  console.log(JSON.stringify({ state:rows.length === 1 ? 'CORRELATED' : rows.length ? 'AMBIGUOUS' : 'NONE', rowCount:rows.length, rows }));
}
