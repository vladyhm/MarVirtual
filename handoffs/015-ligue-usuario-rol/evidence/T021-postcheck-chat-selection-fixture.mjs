import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const f=JSON.parse(await readFile(process.argv[2]??'','utf8'));
if(f.spec!=='SPEC015'||f.task!=='T021'||f.state!=='READY_FOR_CHAT_SELECTION')throw new Error('FIXTURE_OWNERSHIP_REQUIRED');
const q=`SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51590,'DB_CONTEXT_MISMATCH',1;
DECLARE @m NVARCHAR(32)=N'${f.marker}',@app UNIQUEIDENTIFIER='${f.applicationId}',@user UNIQUEIDENTIFIER='${f.userIdWithMembership}',@role INT=${f.roleId},@screen INT=${f.screenId};
SELECT CONCAT(N'POSTCHECK|',
(SELECT COUNT(*) FROM security.Applications WHERE Id=@app AND Code=N'${f.applicationCode}' AND IsActive=1),'|',
(SELECT COUNT(*) FROM security.Users WHERE Id=@user AND UserName=N'${f.userName}' AND Email=N'spec015r_'+@m+N'@example.invalid' AND IsActive=1 AND IsBlocked=0 AND IsDeleted=0 AND EmailActivated=1 AND SalesActivationStatus=1),'|',
(SELECT COUNT(*) FROM security.Roles WHERE Id=@role AND ApplicationId=@app AND Name=N'${f.roleName}'),'|',
(SELECT COUNT(*) FROM security.Screens WHERE Id=@screen AND ApplicationId=@app AND Code=N'${f.screenCode}' AND IsActive=1),'|',
(SELECT COUNT(*) FROM security.RoleScreens WHERE RoleId=@role AND ScreenId=@screen),'|',
(SELECT COUNT(*) FROM security.ApplicationUsers WHERE ApplicationId=@app AND UserId=@user AND IsActive=1),'|',
(SELECT COUNT(*) FROM security.UserRoles WHERE ApplicationId=@app AND UserId=@user AND RoleId=@role),'|',
(SELECT COUNT(*) FROM security.UserRoles WHERE UserId=@user));`;
const c=await readDatabaseCredential('./secrets/Credenciales.env','DB-DEV');const env={...process.env,SQLCMDPASSWORD:c.password};let output;
try{output=execFileSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-h','-1','-Q',q],{env,encoding:'utf8',windowsHide:true,timeout:30000});}
finally{env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;c.password='';}
const line=output.split(/\r?\n/u).map(x=>x.trim()).find(x=>x.startsWith('POSTCHECK|'));if(!line)throw new Error('POSTCHECK_RECEIPT_MISSING');
const counts=line.split('|').slice(1).map(Number);if(counts.some(x=>x!==1))throw new Error('SYNTHETIC_SAVE_POSTCHECK_FAILED');
const evidence={spec:'SPEC015',task:'T021',state:'PASS',case:'post-save SQL verification for chat selection and synthetic role assignment',database:'MarVirtualDb_Dev',principal:'marvirtual_dev',marker:f.marker,counts:{activeApplication:counts[0],eligibleUser:counts[1],role:counts[2],activeScreen:counts[3],roleScreen:counts[4],activeMembership:counts[5],assignedUserRole:counts[6],allUserRolesForFixture:counts[7]},recordedAt:new Date().toISOString()};
const target=resolve('handoffs/015-ligue-usuario-rol/evidence',`T021-postcheck-chat-fixture-${f.marker}.json`);await writeFile(target,`${JSON.stringify(evidence,null,2)}\n`,{flag:'wx'});console.log(JSON.stringify({state:'PASS',counts:evidence.counts,evidence:target}));
