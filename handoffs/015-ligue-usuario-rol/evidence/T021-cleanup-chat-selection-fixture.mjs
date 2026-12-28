import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const f=JSON.parse(await readFile(process.argv[2]??'','utf8'));
if(f.spec!=='SPEC015'||f.task!=='T021'||f.state!=='READY_FOR_CHAT_SELECTION'||!/^[A-F0-9]{32}$/u.test(f.marker))throw new Error('FIXTURE_OWNERSHIP_REQUIRED');
const q=`SET NOCOUNT ON; SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51590,'DB_CONTEXT_MISMATCH',1;
DECLARE @m NVARCHAR(32)=N'${f.marker}',@app UNIQUEIDENTIFIER='${f.applicationId}',@user UNIQUEIDENTIFIER='${f.userIdWithMembership}',@role INT=${f.roleId},@screen INT=${f.screenId};
IF (SELECT COUNT(*) FROM security.Applications WHERE Id=@app AND Code=N'${f.applicationCode}' AND Name=N'${f.applicationName}')<>1 OR (SELECT COUNT(*) FROM security.Users WHERE Id=@user AND UserName=N'${f.userName}' AND Email=N'spec015r_'+@m+N'@example.invalid')<>1 OR (SELECT COUNT(*) FROM security.Roles WHERE Id=@role AND Name=N'${f.roleName}' AND ApplicationId=@app)<>1 OR (SELECT COUNT(*) FROM security.Screens WHERE Id=@screen AND Code=N'${f.screenCode}' AND ApplicationId=@app)<>1 THROW 51680,'FIXTURE_COUNTS_UNEXPECTED',1;
IF EXISTS(SELECT 1 FROM security.ApplicationUsers WHERE ApplicationId=@app AND UserId<>@user) OR EXISTS(SELECT 1 FROM security.UserRoles WHERE (UserId=@user AND (RoleId<>@role OR ApplicationId<>@app)) OR (RoleId=@role AND (UserId<>@user OR ApplicationId<>@app))) OR EXISTS(SELECT 1 FROM security.RoleScreens WHERE (ScreenId=@screen AND RoleId<>@role) OR (RoleId=@role AND ScreenId<>@screen)) OR EXISTS(SELECT 1 FROM security.Roles WHERE ApplicationId=@app AND Id<>@role) OR EXISTS(SELECT 1 FROM security.Screens WHERE ApplicationId=@app AND Id<>@screen) THROW 51681,'FIXTURE_EXTERNAL_REFERENCE',1;
IF (SELECT COUNT(*) FROM security.ApplicationUsers WHERE ApplicationId=@app AND UserId=@user)<>1 OR (SELECT COUNT(*) FROM security.UserRoles WHERE UserId=@user AND RoleId=@role) NOT IN(0,1) OR (SELECT COUNT(*) FROM security.RoleScreens WHERE RoleId=@role AND ScreenId=@screen)<>1 THROW 51682,'FIXTURE_RELATION_COUNTS_UNEXPECTED',1;
BEGIN TRY BEGIN TRANSACTION;
DELETE security.UserRoles WHERE UserId=@user AND RoleId=@role AND ApplicationId=@app;
DELETE security.ApplicationUsers WHERE ApplicationId=@app AND UserId=@user;
DELETE security.RoleScreens WHERE RoleId=@role AND ScreenId=@screen;
DELETE security.Screens WHERE Id=@screen AND ApplicationId=@app AND Code=N'${f.screenCode}';
DELETE security.Roles WHERE Id=@role AND ApplicationId=@app AND Name=N'${f.roleName}';
DELETE security.Users WHERE Id=@user AND UserName=N'${f.userName}' AND Email=N'spec015r_'+@m+N'@example.invalid';
DELETE security.Applications WHERE Id=@app AND Code=N'${f.applicationCode}' AND Name=N'${f.applicationName}';
IF EXISTS(SELECT 1 FROM security.Applications WHERE Id=@app OR Code=N'${f.applicationCode}') OR EXISTS(SELECT 1 FROM security.Users WHERE Id=@user OR UserName=N'${f.userName}' OR Email=N'spec015r_'+@m+N'@example.invalid') OR EXISTS(SELECT 1 FROM security.ApplicationUsers WHERE UserId=@user OR ApplicationId=@app) OR EXISTS(SELECT 1 FROM security.UserRoles WHERE UserId=@user OR RoleId=@role) OR EXISTS(SELECT 1 FROM security.Roles WHERE Id=@role OR Name=N'${f.roleName}') OR EXISTS(SELECT 1 FROM security.Screens WHERE Id=@screen OR Code=N'${f.screenCode}') OR EXISTS(SELECT 1 FROM security.RoleScreens WHERE RoleId=@role OR ScreenId=@screen) THROW 51683,'FIXTURE_CLEANUP_POSTCHECK_FAILED',1;
COMMIT; SELECT N'CLEANUP|PASS'; END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK; THROW; END CATCH;`;
const c=await readDatabaseCredential('./secrets/Credenciales.env','DB-DEV');const env={...process.env,SQLCMDPASSWORD:c.password};let output;
try{output=execFileSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-h','-1','-Q',q],{env,encoding:'utf8',windowsHide:true,timeout:30000});}
finally{env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;c.password='';}
if(!output.includes('CLEANUP|PASS'))throw new Error('FIXTURE_CLEANUP_NOT_CONFIRMED');
const evidence={spec:'SPEC015',task:'T021',state:'PASS',action:'exact cleanup of synthetic application and user-role fixture',database:'MarVirtualDb_Dev',principal:'marvirtual_dev',marker:f.marker,deleted:{userRoles:1,applicationUsers:1,roleScreens:1,screens:1,roles:1,users:1,applications:1},postcheck:'zero rows remain for exact IDs, marker, and dependent relationships',recordedAt:new Date().toISOString()};
const target=resolve('handoffs/015-ligue-usuario-rol/evidence',`T021-cleanup-chat-fixture-${f.marker}.json`);await writeFile(target,`${JSON.stringify(evidence,null,2)}\n`,{flag:'wx'});console.log(JSON.stringify({state:'PASS',deleted:evidence.deleted,evidence:target}));
