import { execFileSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const query = `SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51590,'DB_CONTEXT_MISMATCH',1;
DECLARE @app UNIQUEIDENTIFIER,@role INT;
SELECT @app=Id FROM security.Applications WHERE Code=N'RUTTO' AND IsActive=1;
SELECT @role=Id FROM security.Roles WHERE ApplicationId=@app AND Name=N'Administrador';
IF @app IS NULL OR @role IS NULL THROW 51690,'RUTTO_LOGIN_ROLE_NOT_FOUND',1;
SELECT CONCAT(N'PREFLIGHT|',
  (SELECT COUNT(*) FROM security.Applications WHERE Id=@app AND IsActive=1),N'|',
  (SELECT COUNT(*) FROM security.Roles WHERE Id=@role AND ApplicationId=@app),N'|',
  (SELECT COUNT(DISTINCT s.Id) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId AND s.ApplicationId=@app AND s.IsActive=1 WHERE rs.RoleId=@role),N'|',
  (SELECT COUNT(*) FROM security.Screens s WHERE s.ApplicationId=@app AND s.IsActive=1 AND NOT EXISTS(SELECT 1 FROM security.RoleScreens rs WHERE rs.RoleId=@role AND rs.ScreenId=s.Id)),N'|',
  (SELECT COUNT(*) FROM security.CompanyApplications ca JOIN security.GeneralCompanies c ON c.Id=ca.GeneralCompanyId WHERE ca.ApplicationId=@app AND ca.IsActive=1 AND c.IsActive=1));`;
const credential = await readDatabaseCredential('./secrets/Credenciales.env', 'DB-DEV');
const env = { ...process.env, SQLCMDPASSWORD: credential.password };
let output;
try {
  output = execFileSync('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-h','-1','-Q',query], { env, encoding:'utf8', windowsHide:true, timeout:30000 });
} finally {
  env.SQLCMDPASSWORD=''; delete env.SQLCMDPASSWORD; credential.password='';
}
const line = output.split(/\r?\n/u).map(x=>x.trim()).find(x=>x.startsWith('PREFLIGHT|'));
if (!line) throw new Error('PREFLIGHT_RECEIPT_MISSING');
const [, appCount, adminRoleCount, activeScreensOnAdmin, activeScreensOutsideAdmin, activeCompanyLinks] = line.split('|').map(Number);
const result = {
  spec:'SPEC015', task:'T020', case:'read-only RUTTO client and role screen-access preflight',
  database:'MarVirtualDb_Dev', principal:'marvirtual_dev',
  result: appCount===1 && adminRoleCount===1 && activeScreensOnAdmin>0 && activeCompanyLinks>0 ? 'READY_FOR_SYNTHETIC_LOGIN' : 'BLOCKED',
  activeApplicationCount:appCount, administratorRoleCount:adminRoleCount,
  activeScreensGrantedToAdministrator:activeScreensOnAdmin,
  activeScreensOutsideAdministrator:activeScreensOutsideAdmin,
  activeCompanyApplicationLinks:activeCompanyLinks,
  credentialOrConfigurationValuesEmitted:false,
  recordedAt:new Date().toISOString(),
};
const target = resolve('handoffs/015-ligue-usuario-rol/evidence','T020-rutto-screen-access-preflight.json');
await writeFile(target, `${JSON.stringify(result,null,2)}\n`, { flag:'w' });
console.log(JSON.stringify({ ...result, evidence:target }));
