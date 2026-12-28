import { promisify } from 'node:util';
import { execFile as execFileCallback } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFile=promisify(execFileCallback),root=resolve('handoffs/014-ligue-rol-pantalla/evidence');
const marker=randomUUID().replaceAll('-','').slice(0,8).toUpperCase();
const credential=await readDatabaseCredential('secrets/Credenciales.env','DB-DEV'),env={...process.env,SQLCMDPASSWORD:credential.password};
const query=`SET NOCOUNT ON; SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51450,'SPEC014 T019 context mismatch.',1;
DECLARE @AppId UNIQUEIDENTIFIER,@RoleId INT=NULL,@ScreenId INT=NULL,@Marker VARCHAR(8)='${marker}',@BeforeCount INT,@CleanupCount INT;
SELECT @AppId=Id FROM security.Applications WHERE Code=N'ELFARO' AND IsActive=1;
IF @AppId IS NULL THROW 51451,'SPEC014 T019 application unavailable.',1;
BEGIN TRY
 BEGIN TRANSACTION;
 INSERT security.Roles(ApplicationId,Name,Description) VALUES(@AppId,N'SPEC014_D_${marker}',N'Synthetic SPEC014 idempotency fixture'); SET @RoleId=CONVERT(INT,SCOPE_IDENTITY());
 INSERT security.Screens(ApplicationId,Code,Route,Title,IsActive) VALUES(@AppId,N'SPEC014_D_${marker}',N'/spec014-d/${marker}',N'SPEC014 idempotency ${marker}',1); SET @ScreenId=CONVERT(INT,SCOPE_IDENTITY());
 COMMIT TRANSACTION;
 EXEC MARVIRTUAL.RoleScreenLink_v1 @Action='SAVE',@RoleId=@RoleId,@ScreenId=@ScreenId;
 EXEC MARVIRTUAL.RoleScreenLink_v1 @Action='SAVE',@RoleId=@RoleId,@ScreenId=@ScreenId;
 SELECT @BeforeCount=COUNT(*) FROM security.RoleScreens WHERE RoleId=@RoleId AND ScreenId=@ScreenId;
 IF @BeforeCount<>1 THROW 51452,'SPEC014 T019 duplicate count differs.',1;
 BEGIN TRANSACTION;
 DELETE FROM security.RoleScreens WHERE RoleId=@RoleId AND ScreenId=@ScreenId;
 DELETE FROM security.Screens WHERE Id=@ScreenId AND ApplicationId=@AppId AND Code=N'SPEC014_D_${marker}' AND Route=N'/spec014-d/${marker}';
 SET @CleanupCount=@@ROWCOUNT;
 DELETE FROM security.Roles WHERE Id=@RoleId AND ApplicationId=@AppId AND Name=N'SPEC014_D_${marker}';
 SET @CleanupCount=@CleanupCount+@@ROWCOUNT;
 IF @CleanupCount<>2 THROW 51453,'SPEC014 T019 exact cleanup mismatch.',1;
 COMMIT TRANSACTION;
 IF EXISTS(SELECT 1 FROM security.RoleScreens WHERE RoleId=@RoleId OR ScreenId=@ScreenId) OR EXISTS(SELECT 1 FROM security.Roles WHERE Id=@RoleId) OR EXISTS(SELECT 1 FROM security.Screens WHERE Id=@ScreenId) THROW 51454,'SPEC014 T019 cleanup postcheck failed.',1;
 SELECT 'SPEC014_T019_IDEMPOTENCY|'+CONVERT(VARCHAR(10),@BeforeCount)+'|'+CONVERT(VARCHAR(10),@CleanupCount);
END TRY
BEGIN CATCH
 IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
 IF @RoleId IS NOT NULL AND @ScreenId IS NOT NULL
 BEGIN TRY
   BEGIN TRANSACTION;
   DELETE FROM security.RoleScreens WHERE RoleId=@RoleId AND ScreenId=@ScreenId;
   DELETE FROM security.Screens WHERE Id=@ScreenId AND ApplicationId=@AppId AND Code=N'SPEC014_D_${marker}' AND Route=N'/spec014-d/${marker}';
   DELETE FROM security.Roles WHERE Id=@RoleId AND ApplicationId=@AppId AND Name=N'SPEC014_D_${marker}';
   COMMIT TRANSACTION;
 END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK TRANSACTION; END CATCH;
 THROW;
END CATCH;`;
try {
  const {stdout}=await execFile('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-r1','-W','-h','-1','-s','|','-t','60','-Q',query],{env,windowsHide:true,encoding:'utf8',timeout:80000,maxBuffer:1024*1024});
  const lines=String(stdout).split(/\r?\n/u).map(value=>value.trim()).filter(Boolean);
  const saves=lines.filter(line=>/^(?:CREATED|ALREADY_LINKED)\|[1-9]\d*\|[1-9]\d*\|[0-9a-fA-F-]{36}$/u.test(line)).map(line=>line.split('|')[0]);
  const summary=lines.find(line=>/^SPEC014_T019_IDEMPOTENCY\|\d+\|\d+$/u.test(line));
  const pass=saves.length===2&&saves[0]==='CREATED'&&saves[1]==='ALREADY_LINKED'&&summary==='SPEC014_T019_IDEMPOTENCY|1|2';
  const record={state:pass?'PASS':'FAIL',scope:'Tester independent SQL DEV procedure sequential replay; exact synthetic cleanup',saveStates:saves,remainingRelationCount:summary?Number(summary.split('|')[1]):null,syntheticCatalogRowsCleaned:summary?Number(summary.split('|')[2]):null,marker,writesPerSave:1,concurrent:false,completedAt:new Date().toISOString()};
  await writeFile(resolve(root,'TEST-T022-idempotency-result.json'),`${JSON.stringify(record,null,2)}\n`,{flag:'wx'});
  process.stdout.write(JSON.stringify(record)+'\n');
  if(!pass) process.exitCode=1;
}catch{process.stderr.write('SQLCMD_FAILED_OR_FIXTURE_CLEANED\n');process.exitCode=1;}
finally{credential.userName='';credential.password='';env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;}

