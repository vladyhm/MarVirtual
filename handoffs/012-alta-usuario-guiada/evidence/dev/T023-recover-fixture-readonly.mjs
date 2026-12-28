import { spawnSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const emailExact='spec012-t023-fe018cbc88ad4b92bbc72aab7251e0ac@example.invalid';
const sql=`SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51430,'T023 recovery identity mismatch.',1;
DECLARE @Email NVARCHAR(256)=N'${emailExact}',@Name NVARCHAR(256)=N'SPEC012 T023 Synthetic';
WITH Candidate AS (
 SELECT u.Id,u.Email,u.UserName,u.Name,u.Phone,u.CompanyId,u.IsActive,u.EmailActivated,u.EmailActivatedAt,u.SalesActivationStatus,DATALENGTH(u.PasswordHash) AS PasswordHashLength,DATALENGTH(u.PasswordSalt) AS PasswordSaltLength
 FROM security.Users u WHERE u.Email=@Email AND u.UserName=u.Email AND u.Name=@Name
)
SELECT COUNT(*) AS ExactMarkerRows,COALESCE(CONVERT(NVARCHAR(36),(SELECT TOP(1) Id FROM Candidate)),N'') AS UserId,
 COALESCE((SELECT TOP(1) Email FROM Candidate),N'') AS SyntheticEmail,
 COALESCE((SELECT TOP(1) CONCAT(IIF(IsActive=1 AND EmailActivated=1 AND EmailActivatedAt IS NOT NULL AND SalesActivationStatus=1 AND CompanyId IS NULL,1,0),',',PasswordHashLength,',',PasswordSaltLength) FROM Candidate),N'') AS ProfileSecretSafeSummary,
 (SELECT COUNT(*) FROM Candidate c JOIN security.ApplicationUsers au ON au.UserId=c.Id JOIN security.Applications a ON a.Id=au.ApplicationId WHERE a.Code=N'HINEBA') AS HinebaMembershipRows,
 (SELECT COUNT(*) FROM Candidate c JOIN security.UserRoles ur ON ur.UserId=c.Id) AS RoleRows,
 (SELECT COUNT(*) FROM Candidate c JOIN security.UserRoles ur ON ur.UserId=c.Id JOIN security.Roles r ON r.Id=ur.RoleId JOIN security.Applications a ON a.Id=r.ApplicationId WHERE a.Code<>N'HINEBA') AS OtherApplicationRoleRows,
 COALESCE((SELECT TOP(1) r.Name FROM Candidate c JOIN security.UserRoles ur ON ur.UserId=c.Id JOIN security.Roles r ON r.Id=ur.RoleId),N'') AS RoleName
FROM Candidate;`;
const {password}=await readDatabaseCredential(new URL('../../../../.secrets/Credenciales.env',import.meta.url),'DB-DEV');
const env={...process.env,SQLCMDPASSWORD:password};
const result=spawnSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',sql],{env,encoding:'utf8',windowsHide:true,timeout:30000,maxBuffer:1024*1024});
env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;
if(result.error||result.status!==0){const err=`${result.stdout??''}\n${result.stderr??''}`;console.log(JSON.stringify({state:'BLOCKED',exitCode:result.status??null,error:result.error?.code??'SQLCMD_FAILED',sqlErrorNumber:Number(err.match(/Msg\s+(\d+)/iu)?.[1]??0)||null}));process.exitCode=1;}
else {
 const row=String(result.stdout??'').split(/\r?\n/u).map(x=>x.trim()).find(x=>/^\d+\|/u.test(x));
 if(!row){console.log(JSON.stringify({state:'RESULT_MISSING'}));process.exitCode=1;}
 else {
  const [count,userId,email,profileSafeSummary,hinebaMembershipRows,roleRows,otherApplicationRoleRows,roleName]=row.split('|');
  const [activationProfileMatch,hashLength,saltLength]=String(profileSafeSummary).split(',').map(Number);
  const record={state:Number(count)===0?'NO_FIXTURE_FOUND':Number(count)===1?'ONE_MARKED_FIXTURE':'AMBIGUOUS_MARKED_FIXTURES',exactMarkerRows:Number(count),userId,email,activationProfileMatch:Boolean(activationProfileMatch),hashLength,saltLength,hinebaMembershipRows:Number(hinebaMembershipRows),roleRows:Number(roleRows),otherApplicationRoleRows:Number(otherApplicationRoleRows),roleName:roleName||null,queriedAt:new Date().toISOString()};
  const path=resolve('handoffs/012-alta-usuario-guiada/evidence/dev/T023-recovery-after-confirm-readonly.json');
  await writeFile(path,`${JSON.stringify(record,null,2)}\n`,{flag:'wx'});
  console.log(JSON.stringify({state:record.state,exactMarkerRows:record.exactMarkerRows,userId:record.userId,evidence:path}));
 }
}
