import { spawnSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const email = 'spec012-5948e088f7c649ffa83dcd5aab0e0009@example.invalid';
const userId = 'c06393ab-cbb4-49b9-ae56-ef0249bd088f';
const sql = `SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev'
BEGIN RAISERROR('PREFLIGHT_IDENTITY_MISMATCH',16,1); RETURN; END;
DECLARE @UserId UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,N'${userId}'),@Email NVARCHAR(256)=N'${email}';
SELECT (SELECT COUNT(*) FROM security.Users WHERE Email=@Email) AS EmailRows,
       u.Id AS UserId,u.UserName,u.Name,u.Phone,u.CompanyId,u.IsActive,u.EmailActivated,u.EmailActivatedAt,u.SalesActivationStatus,
       DATALENGTH(u.PasswordHash) AS PasswordHashBytes,DATALENGTH(u.PasswordSalt) AS PasswordSaltBytes,
       (SELECT COUNT(*) FROM security.ApplicationUsers au WHERE au.UserId=u.Id) AS MembershipRows,
       (SELECT COUNT(*) FROM security.ApplicationUsers au JOIN security.Applications a ON a.Id=au.ApplicationId WHERE au.UserId=u.Id AND a.Code=N'HINEBA') AS HinebaMembershipRows,
       (SELECT COUNT(*) FROM security.UserRoles ur JOIN security.Roles r ON r.Id=ur.RoleId WHERE ur.UserId=u.Id) AS RoleRows,
       (SELECT COUNT(*) FROM security.UserRoles ur JOIN security.Roles r ON r.Id=ur.RoleId JOIN security.Applications a ON a.Id=r.ApplicationId WHERE ur.UserId=u.Id AND a.Code=N'HINEBA' AND r.Name=N'HINVENTAS') AS ExpectedRoleRows,
       (SELECT COUNT(*) FROM security.UserRoles ur JOIN security.Roles r ON r.Id=ur.RoleId JOIN security.Applications a ON a.Id=r.ApplicationId WHERE ur.UserId=u.Id AND a.Code<>N'HINEBA') AS OtherApplicationRoleRows
FROM security.Users u WHERE u.Id=@UserId AND u.Email=@Email;`;
const { password } = await readDatabaseCredential(new URL('../../../.secrets/Credenciales.env', import.meta.url), 'DB-DEV');
const env = { ...process.env, SQLCMDPASSWORD: password };
const result = spawnSync('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',sql],
  { env, encoding:'utf8', windowsHide:true, timeout:45000, maxBuffer:1024*1024 });
env.SQLCMDPASSWORD = '';
delete env.SQLCMDPASSWORD;
if (result.error || result.status !== 0) {
  console.log(JSON.stringify({ state:'BLOCKED', exitCode:result.status ?? null, error:result.error?.code ?? 'SQLCMD_FAILED' }));
  process.exitCode = 1;
} else {
  const rows = String(result.stdout ?? '').split(/\r?\n/).map(s=>s.trim()).filter(s=>/^\d+\|[0-9a-f-]{36}\|/i.test(s));
  console.log(JSON.stringify({ state:rows.length===1?'PASS':rows.length?'AMBIGUOUS':'NOT_FOUND', rowCount:rows.length, rows }));
}
