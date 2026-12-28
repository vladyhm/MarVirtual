import { spawnSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const { password } = await readDatabaseCredential(new URL('../../../.secrets/Credenciales.env', import.meta.url), 'DB-DEV');
const query = `SET NOCOUNT ON;
SELECT DB_NAME() AS DatabaseName, USER_NAME() AS DatabaseUser,
       HAS_PERMS_BY_NAME(DB_NAME(), 'DATABASE', 'CREATE PROCEDURE') AS CanCreateProcedure,
       HAS_PERMS_BY_NAME('MARVIRTUAL', 'SCHEMA', 'ALTER') AS CanAlterMarvirtualSchema,
       CASE WHEN SCHEMA_ID('MARVIRTUAL') IS NULL THEN 0 ELSE 1 END AS MarvirtualSchemaExists,
       CASE WHEN OBJECT_ID(N'MARVIRTUAL.CompanyApplicationLink_v1',N'P') IS NULL THEN 0 ELSE 1 END AS ProcedureExists;`;
const env = { ...process.env, SQLCMDPASSWORD: password };
const result = spawnSync('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-s','|','-Q',query],
  { env, encoding:'utf8', windowsHide:true, timeout:30000, maxBuffer:1024*1024 });
env.SQLCMDPASSWORD=''; delete env.SQLCMDPASSWORD;
if (result.error || result.status !== 0) {
  console.log(JSON.stringify({ state:'BLOCKED', exitCode:result.status ?? null, error:result.error?.code ?? 'SQLCMD_FAILED' }));
  process.exitCode=1;
} else {
  const lines = String(result.stdout ?? '').split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const identity = lines.find((line) => line.includes('MarVirtualDb_Dev') && line.includes('marvirtual_dev')) ?? null;
  const values = identity?.split('|').map((value) => value.trim()) ?? [];
  const permissions = values.length >= 6 && values[2] === '1' && values[3] === '1';
  console.log(JSON.stringify({ state: identity && permissions ? 'PASS' : 'INSUFFICIENT', identity: identity ? values.slice(0, 2).join('|') : null, permissions: permissions ? 'CREATE_PROCEDURE_AND_SCHEMA_ALTER' : 'MISSING_REQUIRED_PERMISSION', schemaExists: values[4] === '1', procedureExists: values[5] === '1', exitCode:result.status }));
}
