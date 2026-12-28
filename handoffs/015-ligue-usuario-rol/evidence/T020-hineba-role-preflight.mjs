import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const query = `SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51590,'DB_CONTEXT_MISMATCH',1; SELECT r.Id AS RoleId,r.Name AS RoleName,a.Id AS ApplicationId,a.Code AS ApplicationCode,a.Name AS ApplicationName,COUNT(DISTINCT CASE WHEN s.IsActive=1 AND s.ApplicationId=a.Id THEN s.Id END) AS RoleActiveScreens,(SELECT COUNT(*) FROM security.Screens x WHERE x.ApplicationId=a.Id AND x.IsActive=1 AND NOT EXISTS(SELECT 1 FROM security.RoleScreens z WHERE z.RoleId=r.Id AND z.ScreenId=x.Id)) AS ActiveScreensOutsideRole,STRING_AGG(CASE WHEN s.IsActive=1 THEN CONCAT(s.Id,N'~',s.Code,N'~',s.Route) END,N'|') AS AllowedScreens FROM security.Roles r JOIN security.Applications a ON a.Id=r.ApplicationId LEFT JOIN security.RoleScreens rs ON rs.RoleId=r.Id LEFT JOIN security.Screens s ON s.Id=rs.ScreenId WHERE a.Code=N'HINEBA' AND a.IsActive=1 GROUP BY r.Id,r.Name,a.Id,a.Code,a.Name ORDER BY RoleActiveScreens DESC,r.Name,r.Id;`;
const credential = await readDatabaseCredential('./secrets/Credenciales.env', 'DB-DEV');
const env = { ...process.env, SQLCMDPASSWORD: credential.password };
let output;
try {
  output = execFileSync('sqlcmd.exe', ['-S', '127.0.0.1,11433', '-U', 'marvirtual_dev', '-d', 'MarVirtualDb_Dev', '-b', '-W', '-s', '|', '-h', '-1', '-Q', query], { env, encoding: 'utf8', windowsHide: true, timeout: 30000 });
} finally { env.SQLCMDPASSWORD = ''; delete env.SQLCMDPASSWORD; credential.password = ''; }
const rows = output.split(/\r?\n/u).map(line => line.trim()).filter(line => /^\d+\|/.test(line));
if (!rows.length) throw new Error('NO_HINEBA_ROLE_ROWS');
const evidence = { spec: 'SPEC015', task: 'T020', state: 'READ_ONLY_PREFLIGHT', database: 'MarVirtualDb_Dev', principal: 'marvirtual_dev', applicationFilter: 'HINEBA active only', rows, recordedAt: new Date().toISOString() };
const target = resolve('handoffs/015-ligue-usuario-rol/evidence', 'T020-hineba-role-preflight.json');
await writeFile(target, `${JSON.stringify(evidence, null, 2)}\n`, { flag: 'wx' });
console.log(JSON.stringify({ state: 'READ_ONLY_PREFLIGHT', rows, evidence: target }));
