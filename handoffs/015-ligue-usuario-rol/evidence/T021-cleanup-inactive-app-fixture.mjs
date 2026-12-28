import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const f=JSON.parse(await readFile(process.argv[2],'utf8'));
if(f.spec!=='SPEC015'||f.task!=='T021'||f.state!=='READY_FOR_INACTIVE_APP_CASE')throw new Error('FIXTURE_NOT_OWNED');
const q=`SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51590,'DB_CONTEXT_MISMATCH',1;
DECLARE @app UNIQUEIDENTIFIER='${f.applicationId}',@u UNIQUEIDENTIFIER='${f.userId}',@r INT=${f.roleId},@s INT=${f.screenId};
IF (SELECT COUNT(*) FROM security.Applications WHERE Id=@app AND Code=N'${f.applicationCode}' AND IsActive=0)<>1 OR (SELECT COUNT(*) FROM security.Users WHERE Id=@u AND UserName=N'qa15i_${f.marker}')<>1 OR (SELECT COUNT(*) FROM security.Roles WHERE Id=@r AND ApplicationId=@app AND Name=N'${f.roleName}')<>1 OR (SELECT COUNT(*) FROM security.Screens WHERE Id=@s AND ApplicationId=@app AND Code=N'S15I_${f.marker}')<>1 OR (SELECT COUNT(*) FROM security.RoleScreens WHERE RoleId=@r AND ScreenId=@s)<>1 THROW 51620,'FIXTURE_BASELINE_MISMATCH',1;
IF EXISTS(SELECT 1 FROM security.ApplicationUsers WHERE ApplicationId=@app OR UserId=@u) OR EXISTS(SELECT 1 FROM security.UserRoles WHERE ApplicationId=@app OR UserId=@u OR RoleId=@r) THROW 51621,'FIXTURE_HAS_UNEXPECTED_LINKS',1;
BEGIN TRY BEGIN TRANSACTION; DELETE security.RoleScreens WHERE RoleId=@r AND ScreenId=@s; DELETE security.Screens WHERE Id=@s AND ApplicationId=@app AND Code=N'S15I_${f.marker}'; DELETE security.Roles WHERE Id=@r AND ApplicationId=@app AND Name=N'${f.roleName}'; DELETE security.Applications WHERE Id=@app AND Code=N'${f.applicationCode}' AND IsActive=0; DELETE security.Users WHERE Id=@u AND UserName=N'qa15i_${f.marker}' AND Email=N'spec015i_${f.marker}@example.invalid'; IF EXISTS(SELECT 1 FROM security.Applications WHERE Id=@app) OR EXISTS(SELECT 1 FROM security.Users WHERE Id=@u) OR EXISTS(SELECT 1 FROM security.Roles WHERE Id=@r) OR EXISTS(SELECT 1 FROM security.Screens WHERE Id=@s) OR EXISTS(SELECT 1 FROM security.RoleScreens WHERE RoleId=@r) THROW 51622,'FIXTURE_CLEANUP_POSTCHECK_FAILED',1; COMMIT; SELECT N'CLEANUP|PASS'; END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK; THROW; END CATCH;`;
const c=await readDatabaseCredential('./secrets/Credenciales.env','DB-DEV');const env={...process.env,SQLCMDPASSWORD:c.password};let output;
try{output=execFileSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-h','-1','-Q',q],{env,encoding:'utf8',windowsHide:true,timeout:30000});}
finally{env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;c.password='';}
if(!output.includes('CLEANUP|PASS'))throw new Error('INACTIVE_FIXTURE_CLEANUP_NOT_CONFIRMED');
const result={spec:'SPEC015',task:'T021',state:'PASS',case:'exact inactive application fixture cleanup',database:'MarVirtualDb_Dev',principal:'marvirtual_dev',marker:f.marker,deleted:{application:1,user:1,role:1,screen:1,roleScreen:1},postcheck:'zero rows remain for exact IDs and marker',recordedAt:new Date().toISOString()};
const target=resolve('handoffs/015-ligue-usuario-rol/evidence',`T021-inactive-app-cleanup-${f.marker}.json`);await writeFile(target,`${JSON.stringify(result,null,2)}\n`,{flag:'wx'});console.log(JSON.stringify({state:result.state,deleted:result.deleted,evidence:target}));
