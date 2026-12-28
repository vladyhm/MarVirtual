import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';
const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url)));
const out=resolve(root,'handoffs/012-alta-usuario-guiada/evidence/dev/T025-recovery-readonly-result.json');
const {password}=await readDatabaseCredential(new URL('../../../../.secrets/Credenciales.env',import.meta.url),'DB-DEV');
const sql=`SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T025 SQL identity mismatch.',1;
SELECT CONVERT(NVARCHAR(36),OperationId),CONVERT(NVARCHAR(36),ConversationId),CONVERT(NVARCHAR(36),ViewId),Revision,Status,CurrentStep,CASE WHEN ResultUserId IS NULL THEN 0 ELSE 1 END,CASE WHEN TargetRoleId IS NULL THEN 0 ELSE 1 END
FROM MARVIRTUAL.UserRegistrationOperations WHERE Email LIKE N'spec012-t025-%@example.invalid' ORDER BY CreatedAtUtc;`;
const env={...process.env,SQLCMDPASSWORD:password};const r=spawnSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',sql],{env,encoding:'utf8',windowsHide:true,timeout:45000,maxBuffer:1024*1024});env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;
if(r.error||r.status!==0){console.log(JSON.stringify({state:'BLOCKED',error:r.error?.code??'SQLCMD_FAILED'}));process.exitCode=1;}else{
 const rows=String(r.stdout??'').split(/\r?\n/u).map(x=>x.trim()).filter(x=>/^[0-9a-f-]{36}\|[0-9a-f-]{36}\|[0-9a-f-]{36}\|\d+\|(PENDING|CANCELLED|COMMITTED|EXPIRED)\|/iu.test(x)).map(x=>{const[a,b,c,d,e,f,g,h]=x.split('|');return{operationId:a,conversationId:b,viewId:c,revision:Number(d),status:e,currentStep:f,hasResultUser:g==='1',hasTargetRole:h==='1'};});
 const data={schemaVersion:1,caseId:'T025 recovery read-only exact own synthetic prefix',state:'PASS',identity:{database:'MarVirtualDb_Dev',principal:'marvirtual_dev'},rows};await writeFile(out,`${JSON.stringify(data,null,2)}\n`,{flag:'wx'});const digest=createHash('sha256').update(await readFile(out)).digest('hex').toUpperCase();console.log(JSON.stringify({state:'PASS',rowCount:rows.length,statuses:rows.map(x=>({status:x.status,currentStep:x.currentStep,hasResultUser:x.hasResultUser,hasTargetRole:x.hasTargetRole})),evidence:out,sha256:digest}));
}
