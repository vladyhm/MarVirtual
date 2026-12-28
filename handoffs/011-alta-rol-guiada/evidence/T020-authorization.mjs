import { writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../../..');
const endpoints=['POST /api/RAG-MarVirtual/role-registration/v1/open','POST /api/RAG-MarVirtual/role-registration/v1/cancel'];
const check=async alias=>runLocalQaCase({alias,allowedEndpoints:endpoints},async page=>{
 await page.goto('http://localhost:4200/login',{waitUntil:'domcontentloaded'});
 const response=await page.evaluate(async()=>fetch('/api/RAG-MarVirtual/role-registration/v1/open',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({creationRequestId:crypto.randomUUID()})}));
 let body=null; try{body=await response.json();}catch{}
 let cancelStatus=null;
 if(response.ok && body?.operationId && body?.conversationId && body?.viewId){
  const cancelled=await page.evaluate(async ids=>fetch('/api/RAG-MarVirtual/role-registration/v1/cancel',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(ids)}),{operationId:body.operationId,conversationId:body.conversationId,viewId:body.viewId});
  cancelStatus=cancelled.status;
 }
 return {status:response.status(),code:typeof body?.code==='string'?body.code:'NONE',cancelStatus};
});
const results=[];
for(const alias of ['A-SIN-CHAT','A-MFRIOS']){
 try{const result=await check(alias);results.push({alias,...result});}
 catch{results.push({alias,error:'RUNNER_FAILED'});}
}
const safe={dateUtc:new Date().toISOString(),caseId:'AC-011-08',candidateSha256:'1020A11528F0B41D9570D1E0AEC93125A625D6160969D4D5AB9E2C6169B1E93D',results:results.map(({alias,status,code,error,cancelStatus,qaSession})=>({alias,status,code,error,cancelStatus,loginStatus:qaSession?.loginStatus,authentication:qaSession?.authentication,cleanup:qaSession?.cleanup}))};
process.stdout.write(`T020_NEGATIVE=${results.map(x=>`${x.alias}:${x.status??x.error}:CANCEL=${x.cancelStatus??'NA'}`).join(',')}\n`);
await writeFile(resolve(root,'handoffs/011-alta-rol-guiada/evidence/T020-authorization.json'),JSON.stringify(safe,null,2)+'\n',{flag:'wx'});
