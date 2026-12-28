import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const marker = randomUUID().replaceAll('-', '').toUpperCase();
const userId = randomUUID();
const query = `SET NOCOUNT ON; SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51590,'DB_CONTEXT_MISMATCH',1;
DECLARE @Marker NVARCHAR(32)=N'${marker}',@UserId UNIQUEIDENTIFIER='${userId}',@ApplicationId UNIQUEIDENTIFIER,@RoleId INT,@ScreenId INT,@Now DATETIME2=SYSUTCDATETIME();
IF EXISTS(SELECT 1 FROM security.Applications WHERE Code=N'Q15I_'+@Marker OR Name=N'QA SPEC015 inactive '+@Marker) OR EXISTS(SELECT 1 FROM security.Users WHERE UserName=N'qa15i_'+@Marker OR Email=N'spec015i_'+@Marker+N'@example.invalid') THROW 51601,'FIXTURE_MARKER_COLLISION',1;
BEGIN TRY BEGIN TRANSACTION;
INSERT security.Applications(Code,Name,IsActive) VALUES(N'Q15I_'+@Marker,N'QA SPEC015 inactive '+@Marker,0); SET @ApplicationId=CONVERT(UNIQUEIDENTIFIER,(SELECT Id FROM security.Applications WHERE Code=N'Q15I_'+@Marker));
INSERT security.Users(Id,UserName,Email,PasswordHash,PasswordSalt,IsActive,MustChangePass,CreatedAt,Name,Phone,CompanyId,SalesActivationStatus,EmailActivated,EmailActivatedAt,SalesActivatedAt,IsBlocked,IsDeleted)
VALUES(@UserId,N'qa15i_'+@Marker,N'spec015i_'+@Marker+N'@example.invalid',CRYPT_GEN_RANDOM(64),CRYPT_GEN_RANDOM(32),1,1,@Now,N'QA SPEC015 inactive '+@Marker,N'5550000155',NULL,1,1,@Now,@Now,0,0);
INSERT security.Roles(Name,Description,ApplicationId) VALUES(N'SPEC015I_'+@Marker,N'QA inactive application fixture',@ApplicationId); SET @RoleId=CONVERT(INT,SCOPE_IDENTITY());
INSERT security.Screens(ApplicationId,Code,Route,Title,IsActive,SortOrder,CreatedAt) VALUES(@ApplicationId,N'S15I_'+@Marker,N'/spec015/inactive/'+@Marker,N'QA inactive application screen',1,NULL,@Now); SET @ScreenId=CONVERT(INT,SCOPE_IDENTITY());
INSERT security.RoleScreens(RoleId,ScreenId,GrantedAt) VALUES(@RoleId,@ScreenId,@Now);
IF NOT EXISTS(SELECT 1 FROM security.Applications WHERE Id=@ApplicationId AND IsActive=0 AND Code=N'Q15I_'+@Marker) OR NOT EXISTS(SELECT 1 FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE rs.RoleId=@RoleId AND s.ApplicationId=@ApplicationId AND s.IsActive=1) THROW 51602,'INACTIVE_APP_FIXTURE_POSTCHECK_FAILED',1;
IF EXISTS(SELECT 1 FROM security.ApplicationUsers WHERE UserId=@UserId) OR EXISTS(SELECT 1 FROM security.UserRoles WHERE UserId=@UserId) THROW 51603,'INACTIVE_APP_FIXTURE_RELATION_EXISTS',1;
COMMIT; SELECT CONCAT(N'FIXTURE|',@Marker,N'|',CONVERT(NVARCHAR(36),@ApplicationId),N'|',CONVERT(NVARCHAR(36),@UserId),N'|',@RoleId,N'|',@ScreenId);
END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK; THROW; END CATCH;`;
const credential = await readDatabaseCredential('./secrets/Credenciales.env', 'DB-DEV');
const env = { ...process.env, SQLCMDPASSWORD: credential.password };
let output;
try { output = execFileSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-h','-1','-Q',query],{env,encoding:'utf8',windowsHide:true,timeout:30000}); }
finally { env.SQLCMDPASSWORD=''; delete env.SQLCMDPASSWORD; credential.password=''; }
const line = output.split(/\r?\n/u).map(x=>x.trim()).find(x=>x.startsWith('FIXTURE|'));
if (!line) throw new Error('INACTIVE_APP_FIXTURE_RECEIPT_MISSING');
const [,fixtureMarker,applicationId,fixtureUserId,roleId,screenId]=line.split('|');
const fixture={spec:'SPEC015',task:'T021',state:'READY_FOR_INACTIVE_APP_CASE',database:'MarVirtualDb_Dev',principal:'marvirtual_dev',marker:fixtureMarker,applicationId,userId:fixtureUserId,roleId:Number(roleId),screenId:Number(screenId),applicationCode:`Q15I_${fixtureMarker}`,roleName:`SPEC015I_${fixtureMarker}`,userEmail:`spec015i_${fixtureMarker}@example.invalid`,baseline:{applicationInactive:true,activeScreens:1,applicationUsers:0,userRoles:0},cleanup:'Only exact ApplicationId/UserId/RoleId/ScreenId and marker values; verify no external links and postcheck zero rows.'};
const target=resolve('handoffs/015-ligue-usuario-rol/evidence',`T021-inactive-app-fixture-${fixtureMarker}.json`);
await writeFile(target,`${JSON.stringify(fixture,null,2)}\n`,{flag:'wx'});
console.log(JSON.stringify({state:fixture.state,marker:fixtureMarker,applicationId,roleId:Number(roleId),screenId:Number(screenId),evidence:target}));
