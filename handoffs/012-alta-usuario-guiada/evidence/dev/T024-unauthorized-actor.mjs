import { mkdir,writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url)));
const output=resolve(root,'handoffs/012-alta-usuario-guiada/evidence/dev/T024-unauthorized-actor-result.json');
const endpoint='/api/RAG-MarVirtual/user-registration/v1/open';
const result={schemaVersion:1,caseId:'T024 / TP-012-10 actor without Faro chat grant',startedAt:new Date().toISOString(),state:'RUNNING'};
let bearer='';
try {
 await runLocalQaCase({alias:'A-SIN-CHAT',allowedEndpoints:[`POST ${endpoint}`]},async(page,session)=>{
  result.authentication=session.authentication;result.loginStatus=session.loginStatus;result.formHttpStatus=session.formHttpStatus;
  page.on('request',request=>{if(!bearer&&request.url().startsWith('http://localhost:4200/api/'))bearer=request.headers()['authorization']??'';});
  await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});
  const deadline=Date.now()+10000;while(!bearer&&Date.now()<deadline)await new Promise(r=>setTimeout(r,100));
  if(!/^Bearer\s+\S+$/u.test(bearer)){result.state='NOT_RUN';result.reason='AUTHORIZATION_HEADER_NOT_OBSERVED';return;}
  const response=await page.evaluate(async({endpoint,bearer,creationRequestId})=>{
   const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',Authorization:bearer},body:JSON.stringify({creationRequestId}),cache:'no-store',redirect:'manual'});
   let body=null;try{body=await r.json()}catch{}return{status:r.status,code:typeof body?.code==='string'?body.code:null,state:typeof body?.status==='string'?body.status:null,operationId:typeof body?.operationId==='string'?body.operationId:null};
  },{endpoint,bearer,creationRequestId:randomUUID()});
  result.openStatus=response.status;result.errorCode=response.code;result.openState=response.state;result.operationCreated=!!response.operationId;
  result.state=response.status===403?'PASS_FOCAL_DEV':response.status===401?'PARTIAL_UNAUTHENTICATED':'UNEXPECTED_RESPONSE';
 });
} catch(error){result.state='BLOCKED';result.failure=error?.result?.stage??'QA_CASE_SETUP_FAILED';result.loginStatus=error?.result?.loginStatus??null;result.authentication=error?.result?.authentication??null;}
finally{result.completedAt=new Date().toISOString();await mkdir(resolve(root,'handoffs/012-alta-usuario-guiada/evidence/dev'),{recursive:true});await writeFile(output,`${JSON.stringify(result,null,2)}\n`,{flag:'wx'});console.log(JSON.stringify({state:result.state,loginStatus:result.loginStatus,authentication:result.authentication,openStatus:result.openStatus,operationCreated:result.operationCreated,evidence:output}));}
