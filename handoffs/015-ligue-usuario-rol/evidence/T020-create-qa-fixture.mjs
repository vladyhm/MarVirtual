import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';
import { execFileSync } from 'node:child_process';

const marker = randomUUID().replaceAll('-', '').toUpperCase();
const now = new Date().toISOString();
const query = `
SET NOCOUNT ON; SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51590,'DB_CONTEXT_MISMATCH',1;
DECLARE @Marker NVARCHAR(32)=N'${marker}',@ApplicationId UNIQUEIDENTIFIER,@ApplicationCode NVARCHAR(50),@UserId1 UNIQUEIDENTIFIER=NEWID(),@UserId2 UNIQUEIDENTIFIER=NEWID(),@RoleId INT,@ScreenId INT,@Now DATETIME2=SYSUTCDATETIME();
SELECT TOP(1) @ApplicationId=Id,@ApplicationCode=Code FROM security.Applications WHERE IsActive=1 ORDER BY Code,Id;
IF @ApplicationId IS NULL THROW 51600,'NO_ACTIVE_APPLICATION',1;
IF EXISTS(SELECT 1 FROM security.Users WHERE UserName=N'qa015_'+@Marker OR Email=N'spec015_'+@Marker+N'@example.invalid') OR EXISTS(SELECT 1 FROM security.Roles WHERE Name=N'SPEC015_'+@Marker) OR EXISTS(SELECT 1 FROM security.Screens WHERE Code=N'S15_'+@Marker OR Route=N'/spec015/'+@Marker) THROW 51601,'FIXTURE_MARKER_COLLISION',1;
BEGIN TRY
 BEGIN TRANSACTION;
 INSERT security.Users(Id,UserName,Email,PasswordHash,PasswordSalt,IsActive,MustChangePass,CreatedAt,Name,Phone,CompanyId,SalesActivationStatus,EmailActivated,EmailActivatedAt,SalesActivatedAt,IsBlocked,IsDeleted)
 VALUES(@UserId1,N'qa015_'+@Marker,N'spec015_'+@Marker+N'@example.invalid',CRYPT_GEN_RANDOM(64),CRYPT_GEN_RANDOM(32),1,1,@Now,N'QA SPEC015 '+@Marker,N'5550000151',NULL,1,1,@Now,@Now,0,0),
       (@UserId2,N'qa015b_'+@Marker,N'spec015b_'+@Marker+N'@example.invalid',CRYPT_GEN_RANDOM(64),CRYPT_GEN_RANDOM(32),1,1,@Now,N'QA SPEC015 B '+@Marker,N'5550000152',NULL,1,1,@Now,@Now,0,0);
 INSERT security.Roles(Name,Description,ApplicationId) VALUES(N'SPEC015_'+@Marker,N'Fixture sintética SPEC015',@ApplicationId);
 SET @RoleId=CONVERT(INT,SCOPE_IDENTITY());
 INSERT security.Screens(ApplicationId,Code,Route,Title,IsActive,SortOrder,CreatedAt) VALUES(@ApplicationId,N'S15_'+@Marker,N'/spec015/'+@Marker,N'Pantalla sintética SPEC015',1,NULL,@Now);
 SET @ScreenId=CONVERT(INT,SCOPE_IDENTITY());
 INSERT security.RoleScreens(RoleId,ScreenId,GrantedAt) VALUES(@RoleId,@ScreenId,@Now);
 INSERT security.ApplicationUsers(ApplicationId,UserId,IsActive,JoinedAt) VALUES(@ApplicationId,@UserId1,1,@Now);
 IF (SELECT COUNT(*) FROM security.Users WHERE Id IN(@UserId1,@UserId2) AND IsActive=1 AND IsBlocked=0 AND IsDeleted=0 AND EmailActivated=1 AND SalesActivationStatus=1 AND CompanyId IS NULL)<>2 THROW 51602,'FIXTURE_USER_POSTCHECK_FAILED',1;
 IF (SELECT COUNT(*) FROM security.ApplicationUsers WHERE ApplicationId=@ApplicationId AND UserId=@UserId1 AND IsActive=1)<>1 OR EXISTS(SELECT 1 FROM security.ApplicationUsers WHERE UserId=@UserId2) THROW 51603,'FIXTURE_MEMBERSHIP_BASELINE_FAILED',1;
 IF EXISTS(SELECT 1 FROM security.UserRoles WHERE UserId IN(@UserId1,@UserId2)) THROW 51604,'FIXTURE_ROLE_BASELINE_FAILED',1;
 IF NOT EXISTS(SELECT 1 FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE rs.RoleId=@RoleId AND s.Id=@ScreenId AND s.ApplicationId=@ApplicationId AND s.IsActive=1) THROW 51605,'FIXTURE_ROLE_SCREEN_POSTCHECK_FAILED',1;
 COMMIT;
 SELECT CONCAT(N'FIXTURE|',@Marker,N'|',CONVERT(NVARCHAR(36),@UserId1),N'|',CONVERT(NVARCHAR(36),@UserId2),N'|',@RoleId,N'|',@ScreenId,N'|',CONVERT(NVARCHAR(36),@ApplicationId),N'|',@ApplicationCode) AS Result;
END TRY
BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK; THROW; END CATCH;
`;
const credential = await readDatabaseCredential('./secrets/Credenciales.env', 'DB-DEV');
const env = { ...process.env, SQLCMDPASSWORD: credential.password };
let output;
try {
  output = execFileSync('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-h','-1','-Q',query], { env, encoding:'utf8', windowsHide:true, timeout:30000 });
} finally { env.SQLCMDPASSWORD=''; delete env.SQLCMDPASSWORD; credential.password=''; }
const line = output.split(/\r?\n/u).map(x=>x.trim()).find(x=>x.startsWith('FIXTURE|'));
if (!line) throw new Error('FIXTURE_RECEIPT_MISSING');
const [, fixtureMarker, userIdWithMembership, userIdWithoutMembership, roleId, screenId, applicationId, applicationCode] = line.split('|');
const receipt = {
  spec: 'SPEC015', task: 'T020', state: 'READY_FOR_TP015_01_02', createdAt: now,
  database: 'MarVirtualDb_Dev', principal: 'marvirtual_dev', marker: fixtureMarker,
  applicationId, applicationCode, userIdWithMembership, userIdWithoutMembership,
  roleId: Number(roleId), screenId: Number(screenId),
  roleName: `SPEC015_${fixtureMarker}`, screenCode: `S15_${fixtureMarker}`,
  baseline: { users: 2, roles: 1, screens: 1, roleScreens: 1, memberships: 1, userRoles: 0 },
  credentials: 'none stored or returned; database hashes are random non-loginable fixture values',
  cleanup: 'Only exact IDs in this receipt; require final counts and no external references; delete UserRoles, ApplicationUsers, RoleScreens, Screens, Roles, Users in FK-safe order.'
};
const target = resolve('handoffs/015-ligue-usuario-rol/evidence', `T020-fixture-${fixtureMarker}.json`);
await mkdir(dirname(target), { recursive: true });
await writeFile(target, `${JSON.stringify(receipt, null, 2)}\n`, { flag: 'wx' });
console.log(JSON.stringify({ fixture: fixtureMarker, applicationCode, userIdsRecorded: true, roleId: Number(roleId), screenId: Number(screenId), evidence: target }));
