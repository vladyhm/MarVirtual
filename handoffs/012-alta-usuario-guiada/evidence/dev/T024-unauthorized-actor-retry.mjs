import { mkdir,writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url)));
const output=resolve(root,'handoffs/012-alta-usuario-guiada/evidence/dev/T024-unauthorized-actor-mfrios-result.json');
const api='/api/RAG-MarVirtual/user-registration/v1';
const result={schemaVersion:1,caseId:'T024 / TP-012-10 actor without Faro chat grant',startedAt:new Date().toISOString(),state:'RUNNING'};
let bearer='';
try {
 await runLocalQaCase({alias:'A-MFRIOS',allowedEndpoints:[`POST ${api}/open`,`POST ${api}/cancel`]},async(page,session)=>{
  result.authentication=session.authentication;result.loginStatus=session.loginStatus;result.formHttpStatus=session.formHttpStatus;
  page.on('request',request=>{if(!bearer&&new URL(request.url()).pathname.toLowerCase().startsWith(`${api}/`))bearer=request.headers()['authorization']??'';});
  const events=[];page.on('response',async response=>{if(new URL(response.url()).pathname.toLowerCase()===`${api}/open`){let body={};try{body=await response.json()}catch{}events.push({status:response.status(),body});}});
  await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});
  await page.getByText('Asistente MarVirtualAI').waitFor({timeout:20000});
  const input=page.locator('input[name="question"]');
  if(!await input.count()){result.state='NOT_RUN';result.reason='CHAT_COMPOSER_UNAVAILABLE';return;}
  await input.fill('Da de alta un usuario');
  const responseWait=page.waitForResponse(r=>new URL(r.url()).pathname.toLowerCase()===`${api}/open`&&r.request().method()==='POST',{timeout:15000}).catch(()=>null);
  await page.locator('form').last().getByRole('button').last().click();
  const response=await responseWait;
  result.openStatus=response?.status()??null;
  if(response?.status()===403){result.state='PASS_FOCAL_DEV';return;}
  if(response?.status()===401){result.state='PARTIAL_UNAUTHENTICATED';return;}
  const snap=events.find(x=>x.status===200)?.body;
  if(response?.status()===200&&snap?.operationId&&snap?.conversationId&&snap?.viewId&&/^Bearer\s+\S+$/u.test(bearer)){
   result.openUnexpectedlyAllowed=true;
   const cancelled=await page.evaluate(async({api,bearer,snap})=>{const r=await fetch(`${api}/cancel`,{method:'POST',headers:{'Content-Type':'application/json',Authorization:bearer},body:JSON.stringify({operationId:snap.operationId,conversationId:snap.conversationId,viewId:snap.viewId,revision:snap.revision}),cache:'no-store',redirect:'manual'});let b=null;try{b=await r.json()}catch{}return{status:r.status,state:b?.status??null,sameOperation:b?.operationId===snap.operationId};},{api,bearer,snap});
   result.exactCancel={status:cancelled.status,state:cancelled.state,sameOperation:cancelled.sameOperation};
   result.state='FAIL_AUTHORIZATION_OPEN_ALLOWED';return;
  }
  result.state='NOT_RUN';result.reason=response?.status()===null?'OPEN_NOT_OBSERVED':'OPEN_RESPONSE_UNCORRELATED';
 });
} catch(error){result.state='BLOCKED';result.failure=error?.result?.stage??'QA_CASE_SETUP_FAILED';result.loginStatus=error?.result?.loginStatus??null;result.authentication=error?.result?.authentication??null;}
finally{result.completedAt=new Date().toISOString();await mkdir(resolve(root,'handoffs/012-alta-usuario-guiada/evidence/dev'),{recursive:true});await writeFile(output,`${JSON.stringify(result,null,2)}\n`,{flag:'wx'});console.log(JSON.stringify({state:result.state,loginStatus:result.loginStatus,authentication:result.authentication,openStatus:result.openStatus,exactCancel:result.exactCancel??null,evidence:output}));}
