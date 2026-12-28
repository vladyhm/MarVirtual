import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const marker = randomUUID().replaceAll('-', '').toUpperCase();
const userId = randomUUID();
const query = `SET NOCOUNT ON; SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51590,'DB_CONTEXT_MISMATCH',1;
DECLARE @m NVARCHAR(32)=N'${marker}',@app UNIQUEIDENTIFIER,@user UNIQUEIDENTIFIER='${userId}',@role INT,@screen INT,@now DATETIME2=SYSUTCDATETIME();
IF EXISTS(SELECT 1 FROM security.Applications WHERE Code=N'Q15R_'+@m) OR EXISTS(SELECT 1 FROM security.Users WHERE UserName=N'qa15r_'+@m) THROW 51601,'FIXTURE_MARKER_COLLISION',1;
BEGIN TRY BEGIN TRANSACTION;
INSERT security.Applications(Code,Name,IsActive) VALUES(N'Q15R_'+@m,N'QA SPEC015 chat '+@m,1); SELECT @app=Id FROM security.Applications WHERE Code=N'Q15R_'+@m;
INSERT security.Users(Id,UserName,Email,PasswordHash,PasswordSalt,IsActive,MustChangePass,CreatedAt,Name,Phone,CompanyId,SalesActivationStatus,EmailActivated,EmailActivatedAt,SalesActivatedAt,IsBlocked,IsDeleted)
VALUES(@user,N'qa15r_'+@m,N'spec015r_'+@m+N'@example.invalid',CRYPT_GEN_RANDOM(64),CRYPT_GEN_RANDOM(32),1,1,@now,N'QA SPEC015 '+@m,N'5550000159',NULL,1,1,@now,@now,0,0);
INSERT security.Roles(Name,Description,ApplicationId) VALUES(N'SPEC015R_'+@m,N'QA synthetic chat selection role',@app); SET @role=CONVERT(INT,SCOPE_IDENTITY());
INSERT security.Screens(ApplicationId,Code,Route,Title,IsActive,SortOrder,CreatedAt) VALUES(@app,N'S15R_'+@m,N'/spec015/chat/'+@m,N'QA synthetic chat selection screen',1,NULL,@now); SET @screen=CONVERT(INT,SCOPE_IDENTITY());
INSERT security.RoleScreens(RoleId,ScreenId,GrantedAt) VALUES(@role,@screen,@now);
INSERT security.ApplicationUsers(ApplicationId,UserId,IsActive,JoinedAt) VALUES(@app,@user,1,@now);
IF (SELECT COUNT(*) FROM security.Applications WHERE Id=@app AND IsActive=1 AND Code=N'Q15R_'+@m)<>1 OR (SELECT COUNT(*) FROM security.Users WHERE Id=@user AND IsActive=1 AND IsBlocked=0 AND IsDeleted=0 AND EmailActivated=1 AND SalesActivationStatus=1 AND CompanyId IS NULL)<>1 OR (SELECT COUNT(*) FROM security.ApplicationUsers WHERE ApplicationId=@app AND UserId=@user AND IsActive=1)<>1 OR EXISTS(SELECT 1 FROM security.UserRoles WHERE UserId=@user) OR NOT EXISTS(SELECT 1 FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE rs.RoleId=@role AND s.Id=@screen AND s.ApplicationId=@app AND s.IsActive=1) THROW 51602,'FIXTURE_POSTCHECK_FAILED',1;
COMMIT; SELECT CONCAT(N'FIXTURE|',@m,N'|',CONVERT(NVARCHAR(36),@app),N'|',CONVERT(NVARCHAR(36),@user),N'|',@role,N'|',@screen);
END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK; THROW; END CATCH;`;
const credential = await readDatabaseCredential('./secrets/Credenciales.env', 'DB-DEV');
const env = { ...process.env, SQLCMDPASSWORD: credential.password };
let output;
try { output = execFileSync('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-h','-1','-Q',query], { env, encoding:'utf8', windowsHide:true, timeout:30000 }); }
finally { env.SQLCMDPASSWORD=''; delete env.SQLCMDPASSWORD; credential.password=''; }
const line = output.split(/\r?\n/u).map(value=>value.trim()).find(value=>value.startsWith('FIXTURE|'));
if (!line) throw new Error('FIXTURE_RECEIPT_MISSING');
const [, fixtureMarker, applicationId, fixtureUserId, roleId, screenId] = line.split('|');
const fixture = { spec:'SPEC015', task:'T021', state:'READY_FOR_CHAT_SELECTION', database:'MarVirtualDb_Dev', principal:'marvirtual_dev', marker:fixtureMarker, applicationId, applicationCode:`Q15R_${fixtureMarker}`, applicationName:`QA SPEC015 chat ${fixtureMarker}`, userIdWithMembership:fixtureUserId, userName:`qa15r_${fixtureMarker}`, roleId:Number(roleId), roleName:`SPEC015R_${fixtureMarker}`, screenId:Number(screenId), screenCode:`S15R_${fixtureMarker}`, baseline:{applications:1,users:1,roles:1,screens:1,roleScreens:1,memberships:1,userRoles:0}, credentials:'none stored; random non-loginable password hash/salt', cleanup:'Exact IDs only in FK-safe order; verify no external references and zero rows for marker after cleanup.' };
const target=resolve('handoffs/015-ligue-usuario-rol/evidence',`T021-chat-fixture-${fixtureMarker}.json`);
await writeFile(target,`${JSON.stringify(fixture,null,2)}\n`,{flag:'wx'});
console.log(JSON.stringify({state:'READY_FOR_CHAT_SELECTION',marker:fixtureMarker,applicationCode:fixture.applicationCode,recordIdsRecorded:true,evidence:target}));
