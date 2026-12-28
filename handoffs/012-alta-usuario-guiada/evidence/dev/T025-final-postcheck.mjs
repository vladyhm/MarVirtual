import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';
const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url)));
const out=resolve(root,'handoffs/012-alta-usuario-guiada/evidence/dev/T025-final-postcheck-result.json');
const{password}=await readDatabaseCredential(new URL('../../../../.secrets/Credenciales.env',import.meta.url),'DB-DEV');
const sql=`SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T025 SQL identity mismatch.',1;
SELECT (SELECT COUNT(*) FROM security.Users WHERE Email LIKE N'spec012-t025-%@example.invalid' OR UserName LIKE N'spec012-t025-%@example.invalid') AS SyntheticUsers,
       (SELECT COUNT(*) FROM security.ApplicationUsers au JOIN security.Users u ON u.Id=au.UserId WHERE u.Email LIKE N'spec012-t025-%@example.invalid' OR u.UserName LIKE N'spec012-t025-%@example.invalid') AS Memberships,
       (SELECT COUNT(*) FROM security.UserRoles ur JOIN security.Users u ON u.Id=ur.UserId WHERE u.Email LIKE N'spec012-t025-%@example.invalid' OR u.UserName LIKE N'spec012-t025-%@example.invalid') AS RoleGrants,
       (SELECT COUNT(*) FROM MARVIRTUAL.UserRegistrationOperations WHERE Status='PENDING' AND Email LIKE N'spec012-t025-%@example.invalid') AS PendingOwnEmailOperations;`;
const env={...process.env,SQLCMDPASSWORD:password};const r=spawnSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',sql],{env,encoding:'utf8',windowsHide:true,timeout:45000,maxBuffer:1024*1024});env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;
if(r.error||r.status!==0){console.log(JSON.stringify({state:'BLOCKED',error:r.error?.code??'SQLCMD_FAILED'}));process.exitCode=1;}else{
 const line=String(r.stdout??'').split(/\r?\n/u).map(x=>x.trim()).find(x=>/^\d+\|\d+\|\d+\|\d+$/u.test(x));const counts=line?.split('|').map(Number)??[];const data={schemaVersion:1,caseId:'T025 final exact synthetic namespace postcheck',state:counts.length===4&&counts.every(x=>x===0)?'PASS_ZERO_RESIDUALS':'MISMATCH',identity:{database:'MarVirtualDb_Dev',principal:'marvirtual_dev'},counts:counts.length===4?{syntheticUsers:counts[0],memberships:counts[1],roleGrants:counts[2],pendingOwnEmailOperations:counts[3]}:null};await writeFile(out,`${JSON.stringify(data,null,2)}\n`,{flag:'wx'});const digest=createHash('sha256').update(await readFile(out)).digest('hex').toUpperCase();console.log(JSON.stringify({state:data.state,counts:data.counts,evidence:out,sha256:digest}));if(data.state!=='PASS_ZERO_RESIDUALS')process.exitCode=1;
}
