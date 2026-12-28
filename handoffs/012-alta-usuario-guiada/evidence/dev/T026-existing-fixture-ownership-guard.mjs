import { spawnSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';
const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url)));
const dir=resolve(root,'handoffs/012-alta-usuario-guiada/evidence/dev/restricted');
const recovery=JSON.parse(await readFile(resolve(dir,'T026-existing-fixture-recovery-retry.json'),'utf8'));
if(recovery.state!=='ONE_COMPLETE_FIXTURE'||!recovery.account)throw new Error('Exact complete recovery absent; guard query refused.');
const a=recovery.account, q=v=>`N'${String(v).replaceAll("'","''")}'`;
const sql=`SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T026 cleanup guard identity mismatch.',1;
DECLARE @UserId UNIQUEIDENTIFIER=${q(a.userId)},@Email NVARCHAR(256)=${q(a.email)},@AppId UNIQUEIDENTIFIER=${q(a.applicationId)},@RoleId INT=${a.previousRoleId};
SELECT CONCAT(N'GUARD|',
CONVERT(NVARCHAR(12),(SELECT COUNT(*) FROM security.Users WHERE Id=@UserId AND UserName=@Email AND Email=@Email AND CompanyId IS NULL AND IsActive=1 AND EmailActivated=1 AND EmailActivatedAt IS NOT NULL AND SalesActivationStatus=1 AND IsBlocked=0 AND IsDeleted=0 AND BlockedByUserId IS NULL AND DeletedByUserId IS NULL AND SalesActivatedByUserId IS NULL AND DATALENGTH(PasswordHash)=32 AND DATALENGTH(PasswordSalt)=16)),N'|',
CONVERT(NVARCHAR(12),(SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId=@UserId AND ApplicationId=@AppId AND IsActive=1)),N'|',
CONVERT(NVARCHAR(12),(SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId=@UserId)),N'|',
CONVERT(NVARCHAR(12),(SELECT COUNT(*) FROM security.UserRoles WHERE UserId=@UserId AND ApplicationId=@AppId)),N'|',
CONVERT(NVARCHAR(12),(SELECT COUNT(*) FROM security.UserRoles ur JOIN security.Roles r ON r.Id=ur.RoleId WHERE ur.UserId=@UserId AND ur.ApplicationId=@AppId AND r.Id=@RoleId AND r.Name=N'HINADMIN')),N'|',
CONVERT(NVARCHAR(12),(SELECT COUNT(*) FROM security.DeviceRegistrations WHERE UserId=@UserId)),N'|',
CONVERT(NVARCHAR(12),(SELECT COUNT(*) FROM security.GoogleLoginInvitations WHERE UserId=@UserId)),N'|',
CONVERT(NVARCHAR(12),(SELECT COUNT(*) FROM security.PasswordRecoveryCodes WHERE UserId=@UserId)),N'|',
CONVERT(NVARCHAR(12),(SELECT COUNT(*) FROM security.RefreshTokens WHERE UserId=@UserId)),N'|',
CONVERT(NVARCHAR(12),(SELECT COUNT(*) FROM security.UserExternalIdentities WHERE UserId=@UserId)),N'|',
CONVERT(NVARCHAR(12),(SELECT COUNT(*) FROM MARVIRTUAL.ChatConversationContext WHERE OwnerUserId=@UserId)),N'|',
CONVERT(NVARCHAR(12),(SELECT COUNT(*) FROM MARVIRTUAL.ChatConversations WHERE OwnerUserId=@UserId)),N'|',
CONVERT(NVARCHAR(12),(SELECT COUNT(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE UserId=@UserId)),N'|',
CONVERT(NVARCHAR(12),(SELECT COUNT(*) FROM security.Users WHERE BlockedByUserId=@UserId OR DeletedByUserId=@UserId OR SalesActivatedByUserId=@UserId)));`;
const {password}=await readDatabaseCredential(new URL('../../../../.secrets/Credenciales.env',import.meta.url),'DB-DEV');const env={...process.env,SQLCMDPASSWORD:password};
const r=spawnSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',sql],{env,encoding:'utf8',windowsHide:true,timeout:45000,maxBuffer:1024*1024});env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;
const line=r.error||r.status!==0?'':String(r.stdout??'').split(/\r?\n/u).map(x=>x.trim()).find(x=>x.startsWith('GUARD|'))??'';const values=line.split('|').slice(1).map(Number);
const expected=[1,1,1,1,1,0,0,0,0,0,0,0,0,0];const ok=values.length===expected.length&&values.every((v,i)=>v===expected[i]);
const result={schemaVersion:1,caseId:'SPEC012 T026 existing-account exact cleanup guards',state:r.error||r.status!==0?'BLOCKED':ok?'PASS':'FAIL',checkedAt:new Date().toISOString(),database:'MarVirtualDb_Dev',principal:'marvirtual_dev',applicationCode:'HINEBA',guardSummary:ok?{exactUserProfile:1,membershipRows:1,totalMemberships:1,roleRows:1,priorHINADMIN:1,deviceRegistrations:0,googleInvitations:0,recoveryCodes:0,refreshTokens:0,externalIdentities:0,chatContextRefs:0,chatConversationRefs:0,screenRegistrationRefs:0,selfRefs:0}:null,error:ok?null:(r.error?.code??(r.status===0?'CLEANUP_GUARD_MISMATCH':'SQLCMD_FAILED'))};
const out=resolve(dir,'T026-existing-fixture-ownership-guard.json');await writeFile(out,JSON.stringify(result,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({state:result.state,guardSummary:result.guardSummary,evidence:out,error:result.error}));if(!ok)process.exitCode=1;
