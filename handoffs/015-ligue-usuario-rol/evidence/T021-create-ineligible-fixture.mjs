import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const marker=randomUUID().replaceAll('-','').toUpperCase();const users=Array.from({length:6},()=>randomUUID());
const q=`SET NOCOUNT ON; SET XACT_ABORT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51590,'DB_CONTEXT_MISMATCH',1;
DECLARE @m NVARCHAR(32)=N'${marker}',@u0 UNIQUEIDENTIFIER='${users[0]}',@u1 UNIQUEIDENTIFIER='${users[1]}',@u2 UNIQUEIDENTIFIER='${users[2]}',@u3 UNIQUEIDENTIFIER='${users[3]}',@u4 UNIQUEIDENTIFIER='${users[4]}',@u5 UNIQUEIDENTIFIER='${users[5]}',@app UNIQUEIDENTIFIER,@role INT,@screen INT,@now DATETIME2=SYSUTCDATETIME();
IF EXISTS(SELECT 1 FROM security.Applications WHERE Code=N'Q15E_'+@m) OR EXISTS(SELECT 1 FROM security.Users WHERE UserName LIKE N'qa15e_'+@m+N'%') THROW 51601,'FIXTURE_MARKER_COLLISION',1;
BEGIN TRY BEGIN TRANSACTION;
INSERT security.Applications(Code,Name,IsActive) VALUES(N'Q15E_'+@m,N'QA SPEC015 eligibility '+@m,1); SELECT @app=Id FROM security.Applications WHERE Code=N'Q15E_'+@m;
INSERT security.Users(Id,UserName,Email,PasswordHash,PasswordSalt,IsActive,MustChangePass,CreatedAt,Name,Phone,CompanyId,SalesActivationStatus,EmailActivated,EmailActivatedAt,SalesActivatedAt,IsBlocked,IsDeleted)
VALUES(@u0,N'qa15e_'+@m+N'_active',N'e0_'+@m+N'@example.invalid',CRYPT_GEN_RANDOM(64),CRYPT_GEN_RANDOM(32),1,1,@now,N'QA15 eligible '+@m,N'5550000160',NULL,1,1,@now,@now,0,0),
(@u1,N'qa15e_'+@m+N'_inactive',N'e1_'+@m+N'@example.invalid',CRYPT_GEN_RANDOM(64),CRYPT_GEN_RANDOM(32),0,1,@now,N'QA15 inactive '+@m,N'5550000161',NULL,1,1,@now,@now,0,0),
(@u2,N'qa15e_'+@m+N'_blocked',N'e2_'+@m+N'@example.invalid',CRYPT_GEN_RANDOM(64),CRYPT_GEN_RANDOM(32),1,1,@now,N'QA15 blocked '+@m,N'5550000162',NULL,1,1,@now,@now,1,0),
(@u3,N'qa15e_'+@m+N'_deleted',N'e3_'+@m+N'@example.invalid',CRYPT_GEN_RANDOM(64),CRYPT_GEN_RANDOM(32),1,1,@now,N'QA15 deleted '+@m,N'5550000163',NULL,1,1,@now,@now,0,1),
(@u4,N'qa15e_'+@m+N'_email',N'e4_'+@m+N'@example.invalid',CRYPT_GEN_RANDOM(64),CRYPT_GEN_RANDOM(32),1,1,@now,N'QA15 email '+@m,N'5550000164',NULL,1,0,NULL,@now,0,0),
(@u5,N'qa15e_'+@m+N'_sales',N'e5_'+@m+N'@example.invalid',CRYPT_GEN_RANDOM(64),CRYPT_GEN_RANDOM(32),1,1,@now,N'QA15 sales '+@m,N'5550000165',NULL,0,1,@now,NULL,0,0);
INSERT security.Roles(Name,Description,ApplicationId) VALUES(N'SPEC015E_'+@m,N'QA role with no active screens',@app); SET @role=CONVERT(INT,SCOPE_IDENTITY());
INSERT security.Screens(ApplicationId,Code,Route,Title,IsActive,SortOrder,CreatedAt) VALUES(@app,N'S15E_'+@m,N'/spec015/eligibility/'+@m,N'QA inactive screen',0,NULL,@now); SET @screen=CONVERT(INT,SCOPE_IDENTITY());
INSERT security.RoleScreens(RoleId,ScreenId,GrantedAt) VALUES(@role,@screen,@now);
IF EXISTS(SELECT 1 FROM security.ApplicationUsers WHERE UserId IN(@u0,@u1,@u2,@u3,@u4,@u5)) OR EXISTS(SELECT 1 FROM security.UserRoles WHERE UserId IN(@u0,@u1,@u2,@u3,@u4,@u5)) THROW 51602,'FIXTURE_ACCESS_BASELINE_FAILED',1;
COMMIT; SELECT CONCAT(N'FIXTURE|',@m,N'|',CONVERT(NVARCHAR(36),@app),N'|',CONVERT(NVARCHAR(36),@u0),N'|',CONVERT(NVARCHAR(36),@u1),N'|',CONVERT(NVARCHAR(36),@u2),N'|',CONVERT(NVARCHAR(36),@u3),N'|',CONVERT(NVARCHAR(36),@u4),N'|',CONVERT(NVARCHAR(36),@u5),N'|',@role,N'|',@screen);
END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK; THROW; END CATCH;`;
const c=await readDatabaseCredential('./secrets/Credenciales.env','DB-DEV');const env={...process.env,SQLCMDPASSWORD:c.password};let out;
try{out=execFileSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-h','-1','-Q',q],{env,encoding:'utf8',windowsHide:true,timeout:30000});}
finally{env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;c.password='';}
const line=out.split(/\r?\n/u).map(x=>x.trim()).find(x=>x.startsWith('FIXTURE|'));if(!line)throw new Error('FIXTURE_RECEIPT_MISSING');
const [,m,applicationId,eligibleUserId,inactiveUserId,blockedUserId,deletedUserId,emailUnactivatedUserId,salesInactiveUserId,roleId,screenId]=line.split('|');
const f={spec:'SPEC015',task:'T021',state:'READY_FOR_ELIGIBILITY_CASES',database:'MarVirtualDb_Dev',principal:'marvirtual_dev',marker:m,applicationId,applicationCode:`Q15E_${m}`,eligibleUserId,users:{inactive:inactiveUserId,blocked:blockedUserId,deleted:deletedUserId,emailUnactivated:emailUnactivatedUserId,salesInactive:salesInactiveUserId},roleId:Number(roleId),roleName:`SPEC015E_${m}`,screenId:Number(screenId),screenCode:`S15E_${m}`,baseline:{users:6,applicationInactive:false,roleScreens:1,activeScreens:0,applicationUsers:0,userRoles:0},cleanup:'Exact IDs and marker only; verify no external references and postcheck zero rows.'};
const target=resolve('handoffs/015-ligue-usuario-rol/evidence',`T021-eligibility-fixture-${m}.json`);await writeFile(target,`${JSON.stringify(f,null,2)}\n`,{flag:'wx'});console.log(JSON.stringify({state:f.state,marker:m,applicationId,users:6,roleId:Number(roleId),screenId:Number(screenId),evidence:target}));
