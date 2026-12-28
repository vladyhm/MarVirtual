import { spawnSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const { password } = await readDatabaseCredential(new URL('../../../.secrets/Credenciales.env', import.meta.url), 'DB-DEV');
const sql = `SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev'
BEGIN RAISERROR('PREFLIGHT_IDENTITY_MISMATCH',16,1); RETURN; END;
SELECT a.Code AS ApplicationCode,r.Id AS RoleId,r.Name AS RoleName,
       COUNT(DISTINCT s.Id) AS ActiveScreens,
       (SELECT COUNT(*) FROM security.Screens s2 WHERE s2.ApplicationId=a.Id AND s2.IsActive=1
          AND NOT EXISTS(SELECT 1 FROM security.RoleScreens rs2 WHERE rs2.RoleId=r.Id AND rs2.ScreenId=s2.Id)) AS UnassignedActiveScreens
FROM security.Applications a JOIN security.Roles r ON r.ApplicationId=a.Id
JOIN security.RoleScreens rs ON rs.RoleId=r.Id
JOIN security.Screens s ON s.Id=rs.ScreenId AND s.ApplicationId=a.Id AND s.IsActive=1
WHERE a.IsActive=1
GROUP BY a.Id,a.Code,r.Id,r.Name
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
  const rows = String(result.stdout ?? '').split(/\r?\n/).map(s=>s.trim()).filter(s=>/^\w+\|\d+\|/.test(s));
  console.log(JSON.stringify({ state:'PASS', rowCount:rows.length, rows }));
}
