import { spawnSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const { password } = await readDatabaseCredential(new URL('../../../.secrets/Credenciales.env', import.meta.url), 'DB-DEV');
const query = `SET NOCOUNT ON;
SELECT 'COMPANY' AS EntityType, CONVERT(varchar(36),Id) AS Id, Name, Code, IsActive
FROM security.GeneralCompanies WHERE Name LIKE N'%Transportes El Minero%'
UNION ALL
SELECT 'APPLICATION', CONVERT(varchar(36),Id), Name, Code, IsActive
FROM security.Applications WHERE Name LIKE N'%RUTTO WEB%' OR Code=N'RUTTO';`;
const env = { ...process.env, SQLCMDPASSWORD: password };
const result = spawnSync('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-s','|','-Q',query],
  { env, encoding:'utf8', windowsHide:true, timeout:30000, maxBuffer:1024*1024 });
env.SQLCMDPASSWORD=''; delete env.SQLCMDPASSWORD;
if (result.error || result.status !== 0) {
  console.log(JSON.stringify({ state:'BLOCKED', exitCode:result.status ?? null, error:result.error?.code ?? 'SQLCMD_FAILED' }));
  process.exitCode=1;
} else {
  console.log(JSON.stringify({ state:'PASS', output:String(result.stdout ?? '').trim(), exitCode:result.status }));
}
