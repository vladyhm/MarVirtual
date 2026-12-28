import { spawnSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const userId='F104906E-4AC4-4228-9AE3-6E46C81849AA';
const email='spec012-t023-fe018cbc88ad4b92bbc72aab7251e0ac@example.invalid';
const accountName='SPEC012 T023 Synthetic';
const sql=`SET NOCOUNT ON; SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51440,'T023 cleanup identity mismatch.',1;
DECLARE @UserId UNIQUEIDENTIFIER=N'${userId}',@Email NVARCHAR(256)=N'${email}',@Name NVARCHAR(256)=N'${accountName}',@AppId UNIQUEIDENTIFIER;
BEGIN TRY
 BEGIN TRANSACTION;
 SELECT @AppId=Id FROM security.Applications WHERE Code=N'HINEBA' AND IsActive=1;
 IF @AppId IS NULL THROW 51441,'T023 HINEBA app missing.',1;
 IF (SELECT COUNT(*) FROM security.Users WHERE Id=@UserId AND Email=@Email AND UserName=@Email AND Name=@Name AND CompanyId IS NULL AND IsActive=1 AND EmailActivated=1 AND EmailActivatedAt IS NOT NULL AND SalesActivationStatus=1 AND DATALENGTH(PasswordHash)=32 AND DATALENGTH(PasswordSalt)=16)<>1 THROW 51442,'T023 exact synthetic account guard failed.',1;
 IF (SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId=@UserId AND ApplicationId=@AppId)<>1 OR (SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId=@UserId)<>1 THROW 51443,'T023 HINEBA membership guard failed.',1;
 IF (SELECT COUNT(*) FROM security.UserRoles WHERE UserId=@UserId)<>1 OR (SELECT COUNT(*) FROM security.UserRoles ur JOIN security.Roles r ON r.Id=ur.RoleId WHERE ur.UserId=@UserId AND r.Name=N'HINADMIN' AND r.ApplicationId=@AppId)<>1 THROW 51444,'T023 role guard failed.',1;
 IF EXISTS(SELECT 1 FROM security.UserRoles ur JOIN security.Roles r ON r.Id=ur.RoleId JOIN security.Applications a ON a.Id=r.ApplicationId WHERE ur.UserId=@UserId AND a.Code<>N'HINEBA') THROW 51445,'T023 cross-application role guard failed.',1;
 DELETE FROM security.UserRoles WHERE UserId=@UserId;
 IF @@ROWCOUNT<>1 THROW 51446,'T023 role cleanup count mismatch.',1;
 DELETE FROM security.ApplicationUsers WHERE UserId=@UserId AND ApplicationId=@AppId;
 IF @@ROWCOUNT<>1 THROW 51447,'T023 membership cleanup count mismatch.',1;
 DELETE FROM security.RefreshTokens WHERE UserId=@UserId;
 DELETE FROM security.Users WHERE Id=@UserId AND Email=@Email AND UserName=@Email AND Name=@Name;
 IF @@ROWCOUNT<>1 THROW 51448,'T023 user cleanup count mismatch.',1;
 COMMIT TRANSACTION;
 SELECT 'CLEANED' AS CleanupState;
END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK TRANSACTION; THROW; END CATCH;`;
const post=`SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51440,'T023 postcheck identity mismatch.',1;
DECLARE @UserId UNIQUEIDENTIFIER=N'${userId}';
SELECT (SELECT COUNT(*) FROM security.Users WHERE Id=@UserId) AS UserRows,
 (SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId=@UserId) AS MembershipRows,
 (SELECT COUNT(*) FROM security.UserRoles WHERE UserId=@UserId) AS RoleRows,
 (SELECT COUNT(*) FROM security.RefreshTokens WHERE UserId=@UserId) AS RefreshTokenRows;`;
const {password}=await readDatabaseCredential(new URL('../../../../.secrets/Credenciales.env',import.meta.url),'DB-DEV');
const env={...process.env,SQLCMDPASSWORD:password};
const run=script=>spawnSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',script],{env,encoding:'utf8',windowsHide:true,timeout:45000,maxBuffer:1024*1024});
const result=run(sql);
env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;
const status={state:'BLOCKED',cleanupExitCode:result.status??null,cleanupSqlErrorNumber:Number(`${result.stdout??''}\n${result.stderr??''}`.match(/Msg\s+(\d+)/iu)?.[1]??0)||null,cleanup:'NOT_CONFIRMED',postcheck:null,completedAt:new Date().toISOString()};
if(!result.error&&result.status===0&&String(result.stdout??'').split(/\r?\n/u).some(x=>x.trim()==='CLEANED')) {
 status.cleanup='TRANSACTION_COMMITTED';
 const check=run(post);
 if(!check.error&&check.status===0) {
  const row=String(check.stdout??'').split(/\r?\n/u).map(x=>x.trim()).find(x=>/^\d+\|/u.test(x));
  if(row) {
   const [userRows,membershipRows,roleRows,refreshTokenRows]=row.split('|').map(Number);
   status.postcheck={userRows,membershipRows,roleRows,refreshTokenRows};
   status.state=[userRows,membershipRows,roleRows,refreshTokenRows].every(n=>n===0)?'CLEANED':'RESIDUAL_DETECTED';
  } else status.state='CLEANED_POSTCHECK_RESULT_MISSING';
 } else {status.state='CLEANED_POSTCHECK_FAILED';status.postcheckSqlErrorNumber=Number(`${check.stdout??''}\n${check.stderr??''}`.match(/Msg\s+(\d+)/iu)?.[1]??0)||null;}
}
const path=resolve('handoffs/012-alta-usuario-guiada/evidence/dev/T023-cleanup-first-confirm-result.json');
await writeFile(path,`${JSON.stringify(status,null,2)}\n`,{flag:'wx'});
console.log(JSON.stringify({state:status.state,cleanup:status.cleanup,postcheck:status.postcheck,evidence:path}));
if(status.state!=='CLEANED') process.exitCode=1;
