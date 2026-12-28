import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';
const f=JSON.parse(await readFile(process.argv[2],'utf8'));
const q=`SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51590,'DB_CONTEXT_MISMATCH',1;
DECLARE @u1 UNIQUEIDENTIFIER='${f.userIdWithMembership}',@u2 UNIQUEIDENTIFIER='${f.userIdWithoutMembership}',@app UNIQUEIDENTIFIER='${f.applicationId}',@roleId INT=${f.roleId},@screenId INT=${f.screenId};
DECLARE @u int=(SELECT COUNT(*) FROM security.Users WHERE Id IN(@u1,@u2)),@m int=(SELECT COUNT(*) FROM security.ApplicationUsers WHERE ApplicationId=@app AND UserId=@u1 AND IsActive=1),@m2 int=(SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId=@u2),@ur int=(SELECT COUNT(*) FROM security.UserRoles WHERE UserId IN(@u1,@u2)),@roles int=(SELECT COUNT(*) FROM security.Roles WHERE Id=@roleId),@screens int=(SELECT COUNT(*) FROM security.Screens WHERE Id=@screenId),@rs int=(SELECT COUNT(*) FROM security.RoleScreens WHERE RoleId=@roleId AND ScreenId=@screenId);
IF @u<>2 OR @m<>1 OR @m2<>0 OR @ur<>0 OR @roles<>1 OR @screens<>1 OR @rs<>1 THROW 51611,'CANCEL_POSTCHECK_FAILED',1;
SELECT CONCAT(N'CANCEL_POSTCHECK|',@u,N'|',@m,N'|',@m2,N'|',@ur,N'|',@roles,N'|',@screens,N'|',@rs);`;
const c=await readDatabaseCredential('./secrets/Credenciales.env','DB-DEV'); const env={...process.env,SQLCMDPASSWORD:c.password}; let out;
try{out=execFileSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-h','-1','-Q',q],{env,encoding:'utf8',windowsHide:true,timeout:30000});}finally{env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;c.password='';}
const line=out.split(/\r?\n/u).map(x=>x.trim()).find(x=>x.startsWith('CANCEL_POSTCHECK|'));if(!line)throw new Error('CANCEL_POSTCHECK_RECEIPT_MISSING');
const [,users,existingMembership,missingUserMembership,userRoles,roles,screens,roleScreens]=line.split('|').map(Number);
const evidence={spec:'SPEC015',task:'T018',fixture:f.marker,state:'PASS',database:'MarVirtualDb_Dev',principal:'marvirtual_dev',counts:{users,existingMembership,missingUserMembership,userRoles,roles,screens,roleScreens},createdAt:new Date().toISOString()};
const target=resolve('handoffs/015-ligue-usuario-rol/evidence',`T018-cancel-postcheck-${f.marker}.json`);await writeFile(target,`${JSON.stringify(evidence,null,2)}\n`,{flag:'wx'});console.log(JSON.stringify({state:'PASS',counts:evidence.counts,evidence:target}));
