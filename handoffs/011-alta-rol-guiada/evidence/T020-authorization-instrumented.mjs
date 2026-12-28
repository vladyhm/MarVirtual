import { writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../../..');
const evidence=resolve(root,'handoffs/011-alta-rol-guiada/evidence');
const openPath='/api/RAG-MarVirtual/role-registration/v1/open';
const cancelPath='/api/RAG-MarVirtual/role-registration/v1/cancel';
const allowedEndpoints=[`POST ${openPath}`,`POST ${cancelPath}`];
const allowedFailureStages=new Set(['browser-bootstrap','browser-launch','browser-context','page-create','open-form','read-identity','submit-login','login-response','negative-authorization-probes','login-completed']);
const originalFetch=globalThis.fetch;
globalThis.fetch=async(input,init)=>{
 const target=new URL(typeof input==='string'?input:input instanceof URL?input.href:input.url, 'http://localhost:4200');
 if(target.pathname.toLowerCase()!==openPath.toLowerCase()) throw new Error('T020_SCOPE_BLOCKED');
 return originalFetch(input,init);
};
const safeDiagnostic=source=>source&&typeof source==='object'?{
 stage:allowedFailureStages.has(source.stage)?source.stage:'unknown',
 loginStatus:Number.isInteger(source.loginStatus)?source.loginStatus:null,
 authentication:['AUTHENTICATED','NOT_VERIFIED','REJECTED','UNVERIFIED'].includes(source.authentication)?source.authentication:'NOT_VERIFIED',
 formHttpStatus:Number.isInteger(source.formHttpStatus)?source.formHttpStatus:null,
 formFailureCode:typeof source.formDiagnostics?.failureCode==='string'&&/^[A-Z_]{1,64}$/.test(source.formDiagnostics.failureCode)?source.formDiagnostics.failureCode:'UNKNOWN',
 authorizationProbe:['BOTH_ENDPOINTS_DENIED','AUTHENTICATED_BUT_ENDPOINT_UNAUTHENTICATED','REQUEST_VALIDATION_FAILED','REDIRECTED','UNEXPECTED_ACCESS_GRANTED','AUTHORIZATION_NOT_VERIFIED'].includes(source.authorizationProbe?.authorization)?source.authorizationProbe.authorization:'AUTHORIZATION_NOT_VERIFIED',
 cleanup:{logoutStatus:Number.isInteger(source.cleanup?.logoutStatus)?source.cleanup.logoutStatus:null,contextClearStatus:Number.isInteger(source.cleanup?.contextClearStatus)?source.cleanup.contextClearStatus:null,browserClosed:source.cleanup?.browserClosed===true},
}:null;
const results=[];
try{
 for(const alias of ['A-SIN-CHAT','A-MFRIOS']){
  const creationRequestId=crypto.randomUUID();
  try{
   const value=await runLocalQaCase({alias,allowedEndpoints},async page=>{
    const response=await page.evaluate(async id=>{
     const r=await fetch('/api/RAG-MarVirtual/role-registration/v1/open',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({creationRequestId:id})});
     let body=null;try{body=await r.json()}catch{}
     const status=r.status;
     const code=typeof body?.code==='string'&&/^[A-Z0-9_]{1,64}$/.test(body.code)?body.code:'NONE';
     let cancelStatus=null;
     if(r.ok&&typeof body?.operationId==='string'&&typeof body?.conversationId==='string'&&typeof body?.viewId==='string'){
      const c=await fetch('/api/RAG-MarVirtual/role-registration/v1/cancel',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({operationId:body.operationId,conversationId:body.conversationId,viewId:body.viewId,revision:body.revision})});
      cancelStatus=c.status;try{await c.body?.cancel()}catch{}
     }
     try{await r.body?.cancel()}catch{}
     body=null;
     return {status,code,cancelStatus};
    },creationRequestId);
    return {stage:'role-open-endpoint',...response,session:page.url()};
   });
   results.push({alias,stage:'role-open-endpoint',status:value.status,code:value.code,cancelStatus:value.cancelStatus,runner:'SESSION_COMPLETED'});
  }catch(error){
   results.push({alias,runner:error?.message==='QA_CASE_SETUP_FAILED'?'SETUP_FAILED':'CASE_FAILED',errorCode:['QA_CASE_SETUP_FAILED','LOGIN_DEV_FAILED','T020_SCOPE_BLOCKED'].includes(error?.message)?error.message:'CASE_ERROR',diagnostic:safeDiagnostic(error?.result)});
  }
 }
}finally{globalThis.fetch=originalFetch;}
const safe={dateUtc:new Date().toISOString(),caseId:'AC-011-08',candidateSha256:'1020A11528F0B41D9570D1E0AEC93125A625D6160969D4D5AB9E2C6169B1E93D',networkScope:'solo POST role-registration/v1/open; cancel solo si open accidentalmente respondió 2xx',negativeProbeGuard:'bloqueó localmente endpoints auxiliares de login fuera de T020; sin requests externas',results};
await writeFile(resolve(evidence,'T020-authorization-instrumented.json'),JSON.stringify(safe,null,2)+'\n',{flag:'wx'});
process.stdout.write(`T020_INSTRUMENTED=${results.map(r=>`${r.alias}:${r.stage??r.diagnostic?.stage??r.runner}:${r.status??r.diagnostic?.loginStatus??r.errorCode??'NONE'}:CANCEL=${r.cancelStatus??'NA'}`).join(',')}\n`);
