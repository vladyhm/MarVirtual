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
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51440,'SPEC014 T009 context mismatch.',1;
DECLARE @AppA UNIQUEIDENTIFIER,@AppB UNIQUEIDENTIFIER,@RoleId INT,@ScreenA INT,@ScreenInactive INT,@ScreenB INT,@EligibleCount INT=0,@CrossStatus VARCHAR(24)='UNEXPECTED',@InactiveStatus VARCHAR(24)='UNEXPECTED',@CrossSave VARCHAR(24)='UNEXPECTED',@InactiveSave VARCHAR(24)='UNEXPECTED',@EdgeCount INT=0,@EdgesDeleted INT=0,@CleanupCount INT=0;
SELECT @AppA=Id FROM security.Applications WHERE Code=N'ELFARO' AND IsActive=1;
SELECT TOP(1) @AppB=Id FROM security.Applications WHERE IsActive=1 AND Id<>@AppA ORDER BY Code;
IF @AppA IS NULL OR @AppB IS NULL THROW 51441,'SPEC014 T009 applications unavailable.',1;
IF EXISTS(SELECT 1 FROM security.Roles WHERE Name=N'SPEC014_N_${marker}') OR EXISTS(SELECT 1 FROM security.Screens WHERE Code IN(N'SPEC014_N_${marker}_A',N'SPEC014_N_${marker}_I',N'SPEC014_N_${marker}_B')) THROW 51442,'SPEC014 T009 marker collision.',1;
BEGIN TRANSACTION;
INSERT security.Roles(ApplicationId,Name,Description) VALUES(@AppA,N'SPEC014_N_${marker}',N'Synthetic SPEC014 validation'); SET @RoleId=CONVERT(INT,SCOPE_IDENTITY());
INSERT security.Screens(ApplicationId,Code,Route,Title,IsActive) VALUES(@AppA,N'SPEC014_N_${marker}_A',N'/spec014-n/${marker}/a',N'SPEC014 eligible ${marker}',1); SET @ScreenA=CONVERT(INT,SCOPE_IDENTITY());
INSERT security.Screens(ApplicationId,Code,Route,Title,IsActive) VALUES(@AppA,N'SPEC014_N_${marker}_I',N'/spec014-n/${marker}/i',N'SPEC014 inactive ${marker}',0); SET @ScreenInactive=CONVERT(INT,SCOPE_IDENTITY());
INSERT security.Screens(ApplicationId,Code,Route,Title,IsActive) VALUES(@AppB,N'SPEC014_N_${marker}_B',N'/spec014-n/${marker}/b',N'SPEC014 cross-app ${marker}',1); SET @ScreenB=CONVERT(INT,SCOPE_IDENTITY());
COMMIT TRANSACTION;
DECLARE @Eligible TABLE(ScreenId INT,Code NVARCHAR(160),Title NVARCHAR(240),Route NVARCHAR(400),ApplicationId UNIQUEIDENTIFIER,ApplicationName NVARCHAR(100),ApplicationCode NVARCHAR(50));
INSERT @Eligible EXEC MARVIRTUAL.RoleScreenLink_v1 @Action='SEARCH_SCREENS',@Query=N'SPEC014_N_${marker}',@RoleId=@RoleId;
SELECT @EligibleCount=COUNT(*) FROM @Eligible WHERE ScreenId=@ScreenA AND ApplicationId=@AppA;
DECLARE @StatusResult TABLE(State VARCHAR(24),RoleId INT,ScreenId INT,ApplicationId UNIQUEIDENTIFIER);
BEGIN TRY INSERT @StatusResult EXEC MARVIRTUAL.RoleScreenLink_v1 @Action='STATUS',@RoleId=@RoleId,@ScreenId=@ScreenB; END TRY BEGIN CATCH SET @CrossStatus=CASE WHEN ERROR_NUMBER()=51301 THEN 'ENTITY_NOT_ELIGIBLE' ELSE 'OTHER_REJECTION' END; END CATCH;
BEGIN TRY INSERT @StatusResult EXEC MARVIRTUAL.RoleScreenLink_v1 @Action='STATUS',@RoleId=@RoleId,@ScreenId=@ScreenInactive; END TRY BEGIN CATCH SET @InactiveStatus=CASE WHEN ERROR_NUMBER()=51301 THEN 'ENTITY_NOT_ELIGIBLE' ELSE 'OTHER_REJECTION' END; END CATCH;
BEGIN TRY EXEC MARVIRTUAL.RoleScreenLink_v1 @Action='SAVE',@RoleId=@RoleId,@ScreenId=@ScreenB; END TRY BEGIN CATCH SET @CrossSave=CASE WHEN ERROR_NUMBER()=51301 THEN 'ENTITY_NOT_ELIGIBLE' ELSE 'OTHER_REJECTION' END; END CATCH;
BEGIN TRY EXEC MARVIRTUAL.RoleScreenLink_v1 @Action='SAVE',@RoleId=@RoleId,@ScreenId=@ScreenInactive; END TRY BEGIN CATCH SET @InactiveSave=CASE WHEN ERROR_NUMBER()=51301 THEN 'ENTITY_NOT_ELIGIBLE' ELSE 'OTHER_REJECTION' END; END CATCH;
SELECT @EdgeCount=COUNT(*) FROM security.RoleScreens WHERE RoleId=@RoleId OR ScreenId IN(@ScreenA,@ScreenInactive,@ScreenB);
BEGIN TRANSACTION;
DELETE FROM security.RoleScreens WHERE RoleId=@RoleId OR ScreenId IN(@ScreenA,@ScreenInactive,@ScreenB);
SET @EdgesDeleted=@@ROWCOUNT;
DELETE FROM security.Screens WHERE (Id=@ScreenA AND ApplicationId=@AppA AND Code=N'SPEC014_N_${marker}_A' AND Route=N'/spec014-n/${marker}/a') OR (Id=@ScreenInactive AND ApplicationId=@AppA AND Code=N'SPEC014_N_${marker}_I' AND Route=N'/spec014-n/${marker}/i') OR (Id=@ScreenB AND ApplicationId=@AppB AND Code=N'SPEC014_N_${marker}_B' AND Route=N'/spec014-n/${marker}/b');
SET @CleanupCount=@@ROWCOUNT;
DELETE FROM security.Roles WHERE Id=@RoleId AND ApplicationId=@AppA AND Name=N'SPEC014_N_${marker}';
SET @CleanupCount=@CleanupCount+@@ROWCOUNT;
IF @CleanupCount<>4 THROW 51444,'SPEC014 T009 exact cleanup failed.',1;
COMMIT TRANSACTION;
IF EXISTS(SELECT 1 FROM security.Roles WHERE Id=@RoleId) OR EXISTS(SELECT 1 FROM security.Screens WHERE Id IN(@ScreenA,@ScreenInactive,@ScreenB)) OR EXISTS(SELECT 1 FROM security.RoleScreens WHERE RoleId=@RoleId OR ScreenId IN(@ScreenA,@ScreenInactive,@ScreenB)) THROW 51445,'SPEC014 T009 cleanup postcheck failed.',1;
SELECT 'SPEC014_T009|'+CONVERT(VARCHAR(10),@EligibleCount)+'|'+@CrossStatus+'|'+@InactiveStatus+'|'+@CrossSave+'|'+@InactiveSave+'|'+CONVERT(VARCHAR(10),@EdgeCount)+'|'+CONVERT(VARCHAR(10),@EdgesDeleted)+'|'+CONVERT(VARCHAR(10),@CleanupCount);`;
try {
  const {stdout}=await execFile('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-r1','-W','-h','-1','-s','|','-t','60','-Q',query],{env,windowsHide:true,encoding:'utf8',timeout:80000,maxBuffer:1024*1024});
  const line=String(stdout).split(/\r?\n/u).map(value=>value.trim()).find(value=>/^SPEC014_T009\|\d+\|[A-Z_]+\|[A-Z_]+\|[A-Z_]+\|[A-Z_]+\|\d+\|\d+\|\d+$/u.test(value));
  if(!line) throw new Error('RESULT_UNVERIFIED');
  const [,eligible,crossStatus,inactiveStatus,crossSave,inactiveSave,edges,edgesDeleted,cleanup]=line.split('|');
  const pass=eligible==='1'&&crossStatus==='ENTITY_NOT_ELIGIBLE'&&inactiveStatus==='ENTITY_NOT_ELIGIBLE'&&crossSave==='ENTITY_NOT_ELIGIBLE'&&inactiveSave==='ENTITY_NOT_ELIGIBLE'&&edges==='0'&&edgesDeleted==='0'&&cleanup==='4';
  const record={state:pass?'PASS':'FAIL',scope:'Tester independent SQL DEV SP cross-application and inactive-screen validation with synthetic fixture; exact cleanup',eligibleSameApplicationScreens:Number(eligible),crossApplicationStatus:crossStatus,inactiveScreenStatus:inactiveStatus,crossApplicationSave:crossSave,inactiveScreenSave:inactiveSave,relationshipRowsBeforeCleanup:Number(edges),unexpectedFixtureEdgesDeleted:Number(edgesDeleted),syntheticCatalogRowsInserted:4,syntheticCatalogRowsDeleted:Number(cleanup),marker,completedAt:new Date().toISOString()};
  await writeFile(resolve(root,'TEST-T022-server-validation-result.json'),`${JSON.stringify(record,null,2)}\n`,{flag:'wx'});
  process.stdout.write(JSON.stringify(record)+'\n');
  if(!pass) process.exitCode=1;
}catch(error){process.stderr.write(error.message==='RESULT_UNVERIFIED'?'RESULT_UNVERIFIED\n':'SQLCMD_FAILED\n');process.exitCode=1;}
finally{credential.userName='';credential.password='';env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;}

