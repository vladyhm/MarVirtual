import { spawnSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const { password } = await readDatabaseCredential(new URL('../../../../.secrets/Credenciales.env', import.meta.url), 'DB-DEV');
const sql = `SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T024 SQL identity mismatch.',1;
SELECT a.Code AS ApplicationCode, CONVERT(NVARCHAR(36),a.Id) AS ApplicationId,
       r.Id AS RoleId, r.Name AS RoleName,
       COUNT(DISTINCT CASE WHEN s.IsActive=1 AND s.ApplicationId=a.Id THEN s.Id END) AS ActiveScreens
FROM security.Applications a
JOIN security.Roles r ON r.ApplicationId=a.Id
LEFT JOIN security.RoleScreens rs ON rs.RoleId=r.Id
LEFT JOIN security.Screens s ON s.Id=rs.ScreenId
WHERE a.IsActive=1
GROUP BY a.Code,a.Id,r.Id,r.Name
ORDER BY a.Code,r.Name;`;
const env = { ...process.env, SQLCMDPASSWORD: password };
const result = spawnSync('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',sql],
  { env, encoding:'utf8', windowsHide:true, timeout:45000, maxBuffer:1024*1024 });
env.SQLCMDPASSWORD = '';
delete env.SQLCMDPASSWORD;
if (result.error || result.status !== 0) {
  console.log(JSON.stringify({ state:'BLOCKED', exitCode:result.status ?? null, error:result.error?.code ?? 'SQLCMD_FAILED' }));
  process.exitCode = 1;
} else {
  const rows = String(result.stdout ?? '').split(/\r?\n/u).map(s=>s.trim()).filter(s=>/^[A-Z0-9_]+\|[0-9a-f-]{36}\|\d+\|/i.test(s));
  const parsed=rows.map(row=>{const [applicationCode,applicationId,roleId,roleName,activeScreens]=row.split('|');return {applicationCode,applicationId,roleId:Number(roleId),roleName,activeScreens:Number(activeScreens)};});
  console.log(JSON.stringify({ state:'PASS',database:'MarVirtualDb_Dev',principal:'marvirtual_dev',rows:parsed }));
}
