import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url)));
const evidenceDir=resolve(root,'handoffs/012-alta-usuario-guiada/evidence/dev');
const out=resolve(evidenceDir,'T025-recover-ui-open-result.json');
const api='/api/RAG-MarVirtual/user-registration/v1';
const allowedEndpoints=[`POST ${api}/cancel`,`POST ${api}/status`];
const safe={schemaVersion:1,caseId:'T025 recuperación correlacionada de Open tras harness abortado',state:'RUNNING',windowStartUtc:'2026-12-14T04:30:50Z',basis:'T024 confirmó que su último Open fue 04:30:46.792Z y no hubo Open posterior; solo candidato PENDING EMAIL dentro de ventana.'};
async function sql(text){const{password}=await readDatabaseCredential(new URL('../../../../.secrets/Credenciales.env',import.meta.url),'DB-DEV');const env={...process.env,SQLCMDPASSWORD:password};const r=spawnSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',text],{env,encoding:'utf8',windowsHide:true,timeout:45000,maxBuffer:1024*1024});env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;if(r.error||r.status!==0)return{ok:false,code:r.error?.code??'SQLCMD_FAILED'};return{ok:true,stdout:String(r.stdout??'')};}
async function selectOwn(){const q=`SET NOCOUNT ON;IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T025 SQL identity mismatch.',1;
SELECT CONVERT(NVARCHAR(36),OperationId),CONVERT(NVARCHAR(36),ConversationId),CONVERT(NVARCHAR(36),ViewId),Revision,Status,CurrentStep FROM MARVIRTUAL.UserRegistrationOperations
WHERE CreatedAtUtc>='2026-12-14T04:30:50' AND Status='PENDING' AND CurrentStep='EMAIL' AND Email IS NULL AND TargetApplicationId IS NULL AND TargetRoleId IS NULL ORDER BY CreatedAtUtc;`;
 const r=await sql(q);if(!r.ok)throw new Error(`RECOVERY_SQL_${r.code}`);return String(r.stdout).split(/\r?\n/u).map(x=>x.trim()).filter(x=>/^[0-9a-f-]{36}\|[0-9a-f-]{36}\|[0-9a-f-]{36}\|\d+\|PENDING\|EMAIL$/iu.test(x)).map(x=>{const[a,b,c,d,e,f]=x.split('|');return{operationId:a,conversationId:b,viewId:c,revision:Number(d),status:e,currentStep:f};});}
async function call(page,path,body,bearer){return page.evaluate(async({path,body,bearer})=>{const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:bearer},body:JSON.stringify(body),cache:'no-store'});let j=null;try{j=await r.json()}catch{}return{status:r.status,body:j}}, {path,body,bearer});}
const found=await selectOwn();safe.candidateCount=found.length;
if(found.length!==1){safe.state='STOPPED_AMBIGUOUS_CANDIDATE';safe.cleanup='NOT_ATTEMPTED';}
else{
 const op=found[0];safe.operation={...op};let bearer='';let cancelResult=null;
 await runLocalQaCase({alias:'A-CHAT',allowedEndpoints},async(page,session)=>{
  safe.session={authentication:session.authentication,loginStatus:session.loginStatus};page.on('request',request=>{if(!bearer&&request.url().startsWith('http://localhost:4200/api/'))bearer=request.headers()['authorization']??'';});
  await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});await page.getByText('Asistente MarVirtualAI').waitFor({timeout:20000});
  const deadline=Date.now()+10000;while(!bearer&&Date.now()<deadline)await new Promise(r=>setTimeout(r,100));if(!/^Bearer\s+\S+$/u.test(bearer))throw new Error('AUTH_BEARER_NOT_OBSERVED');
  const body={operationId:op.operationId,conversationId:op.conversationId,viewId:op.viewId,revision:op.revision};
  const r=await call(page,`${api}/cancel`,body,bearer);cancelResult={http:r.status,state:r.body?.status??null,operationId:r.body?.operationId??null};
 });
 safe.cancel=cancelResult;
 const check=await sql(`SET NOCOUNT ON;IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T025 SQL identity mismatch.',1;
 SELECT Status,CurrentStep,CASE WHEN ResultUserId IS NULL THEN 0 ELSE 1 END,CASE WHEN Email IS NULL THEN 0 ELSE 1 END FROM MARVIRTUAL.UserRegistrationOperations WHERE OperationId='${op.operationId}' AND ConversationId='${op.conversationId}' AND ViewId='${op.viewId}';`);
 if(!check.ok)throw new Error(`RECOVERY_POSTCHECK_${check.code}`);const row=String(check.stdout).split(/\r?\n/u).map(x=>x.trim()).find(x=>/^(PENDING|CANCELLED|COMMITTED|EXPIRED)\|/u.test(x))?.split('|')??[];
 safe.postcheck={status:row[0]??null,currentStep:row[1]??null,hasResultUser:row[2]==='1',hasEmail:row[3]==='1'};
 safe.state=cancelResult?.http===200&&cancelResult.state==='CANCELLED'&&cancelResult.operationId===op.operationId&&row[0]==='CANCELLED'&&row[2]==='0'&&row[3]==='0'?'RECOVERED_AND_CANCELLED_EXACTLY':'RECOVERY_UNVERIFIED';
}
safe.completedAt=new Date().toISOString();await mkdir(evidenceDir,{recursive:true});await writeFile(out,`${JSON.stringify(safe,null,2)}\n`,{flag:'wx'});const digest=createHash('sha256').update(await readFile(out)).digest('hex').toUpperCase();console.log(JSON.stringify({state:safe.state,candidateCount:safe.candidateCount,cancelHttp:safe.cancel?.http??null,postcheck:safe.postcheck??null,evidence:out,sha256:digest}));if(safe.state==='RECOVERY_UNVERIFIED'||safe.state==='STOPPED_AMBIGUOUS_CANDIDATE')process.exitCode=1;
