import { writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { localPreflight, runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'../../..');
const evidence=resolve(root,'handoffs/011-alta-rol-guiada/evidence');
const openPath='/api/RAG-MarVirtual/role-registration/v1/open';
const cancelPath='/api/RAG-MarVirtual/role-registration/v1/cancel';
const originalFetch=globalThis.fetch;
// login-dev.mjs runs optional negative-route probes through Node fetch. Keep this
// case restricted to the approved browser UI flow and the one allowed route.
globalThis.fetch=async(input,init)=>{
 const target=new URL(typeof input==='string'?input:input instanceof URL?input.href:input.url,'http://localhost:4200');
 if(target.pathname.toLowerCase()!==openPath.toLowerCase())throw new Error('T020_SCOPE_BLOCKED');
 return originalFetch(input,init);
};
const allowedEndpoints=[`POST ${openPath}`,`POST ${cancelPath}`];
const statusOf=s=>Number.isInteger(s)&&s>=100&&s<=599?s:null;
const safeCode=v=>typeof v==='string'&&/^[A-Z0-9_]{1,64}$/u.test(v)?v:'NONE';
const preflight=await localPreflight();
const preflightSafe={dateUtc:new Date().toISOString(),caseId:'AC-011-08',preflight:{http:statusOf(preflight.http),formVisible:preflight.formVisible===true,error:typeof preflight.error==='string'&&/^[A-Z0-9_]{1,64}$/u.test(preflight.error)?preflight.error:null},scope:'A-SIN-CHAT/A-MFRIOS via normal Faro UI; POST role-registration/v1/open; cancel only same operation if open returns 2xx'};
await writeFile(resolve(evidence,'T020-corrected-final-preflight.json'),JSON.stringify(preflightSafe,null,2)+'\n',{flag:'wx'});
const results=[];
try{
 for(const alias of ['A-SIN-CHAT']){
  const preparedPath=resolve(evidence,`T020-corrected-final-${alias}-prepared.json`);
  const finalPath=resolve(evidence,`T020-corrected-final-${alias}-result.json`);
  try{
   const value=await runLocalQaCase({alias,allowedEndpoints},async(page,session)=>{
    const login={status:statusOf(session.loginStatus),authentication:session.authentication,stage:session.stage};
    const prepared={dateUtc:new Date().toISOString(),caseId:'AC-011-08',alias,preflight:preflightSafe.preflight,login,stage:'PRE_REQUEST_GATE',requestSent:false,route:'POST role-registration/v1/open'};
    await writeFile(preparedPath,JSON.stringify(prepared,null,2)+'\n',{flag:'wx'});
    process.stdout.write(`T020_PREPARED alias=${alias} PREFLIGHT=${preflightSafe.preflight.http}/${preflightSafe.preflight.formVisible} LOGIN=${login.status??'NONE'} AUTH=${login.authentication} STAGE=${login.stage}\n`);
    if(preflight.http!==200||preflight.formVisible!==true||session.loginStatus!==200||session.authentication!=='AUTHENTICATED')return{alias,stage:'PRE_REQUEST_GATE',requestSent:false,status:null,code:'NONE',cancel:null,session};
    const responsePromise=page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname.toLowerCase()===openPath.toLowerCase(),{timeout:20000});
    await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded',timeout:15000});
    const start=page.getByRole('button',{name:'Dar de alta un rol'});
    if(!await start.isVisible().catch(()=>false))return{alias,stage:'ROLE_START_NOT_VISIBLE',requestSent:false,status:null,code:'NONE',cancel:null,session};
    await start.click();
    const response=await responsePromise;
    let body=null;try{body=await response.json()}catch{}
    const status=statusOf(response.status());
    const code=safeCode(body?.code);
    let cancel=null;
    if(status>=200&&status<300){
     const op=typeof body?.operationId==='string'?body.operationId:null;
     const conv=typeof body?.conversationId==='string'?body.conversationId:null;
     const view=typeof body?.viewId==='string'?body.viewId:null;
     if(op&&conv&&view){
      const aside=page.getByRole('complementary',{name:'Captura de rol'});
      await aside.waitFor({state:'visible',timeout:10000});
      const cancelPromise=page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname.toLowerCase()===cancelPath.toLowerCase(),{timeout:15000});
      await aside.getByRole('button',{name:'Cancelar',exact:true}).click();
      const cancelResponse=await cancelPromise;let cancelBody=null;try{cancelBody=await cancelResponse.json()}catch{}
      cancel={status:statusOf(cancelResponse.status()),code:safeCode(cancelBody?.code),state:['CANCELLED','COMMITTED','EXPIRED','PENDING'].includes(cancelBody?.status)?cancelBody.status:'UNKNOWN',sameOperation:cancelBody?.operationId?.toLowerCase()===op.toLowerCase()&&cancelBody?.conversationId?.toLowerCase()===conv.toLowerCase()&&cancelBody?.viewId?.toLowerCase()===view.toLowerCase()};
     } else cancel={status:null,code:'OPEN_RESPONSE_MISSING_CORRELATION',state:'UNVERIFIED',sameOperation:false};
    }
    return{alias,stage:'ROLE_OPEN_RESPONSE',requestSent:true,status,code,cancel,session};
   });
   results.push({alias,stage:value.stage,requestSent:value.requestSent,status:value.status,code:value.code,cancel:value.cancel,login:{status:value.session?.loginStatus??null,authentication:value.session?.authentication??'NOT_VERIFIED'},cleanup:value.session?.cleanup??null});
  }catch(error){
   const d=error?.result;
   results.push({alias,stage:typeof d?.stage==='string'?d.stage:'RUNNER_ERROR',requestSent:false,status:null,code:['QA_CASE_SETUP_FAILED','LOGIN_DEV_FAILED','T020_SCOPE_BLOCKED'].includes(error?.message)?error.message:'SANITIZED_ERROR',login:{status:statusOf(d?.loginStatus),authentication:['AUTHENTICATED','REJECTED','UNVERIFIED','NOT_VERIFIED'].includes(d?.authentication)?d.authentication:'NOT_VERIFIED'},cleanup:{contextClearStatus:statusOf(d?.cleanup?.contextClearStatus),logoutStatus:statusOf(d?.cleanup?.logoutStatus),browserClosed:d?.cleanup?.browserClosed===true}});
  }
 }
}finally{globalThis.fetch=originalFetch;}
for(const result of results){
 const preparedPath=resolve(evidence,`T020-corrected-final-${result.alias}-prepared.json`);
 const finalPath=resolve(evidence,`T020-corrected-final-${result.alias}-result.json`);
 const receipt={dateUtc:new Date().toISOString(),caseId:'AC-011-08',alias:result.alias,candidateSha256:'1020A11528F0B41D9570D1E0AEC93125A625D6160969D4D5AB9E2C6169B1E93D',preflight:preflightSafe.preflight,login:result.login,stage:result.stage,requestSent:result.requestSent,route:'POST role-registration/v1/open',status:result.status,code:result.code,cancel:result.cancel,cleanup:result.cleanup,scope:'No confirm, SQL, alternate API, permission changes or Role creation'};
 await writeFile(finalPath,JSON.stringify(receipt,null,2)+'\n',{flag:'wx'});
}
process.stdout.write(`T020_CORRECTED PREFLIGHT=${preflightSafe.preflight.http}/${preflightSafe.preflight.formVisible} ${results.map(x=>`${x.alias}:${x.stage}:LOGIN=${x.login.status}:SENT=${x.requestSent}:HTTP=${x.status??'NONE'}:CANCEL=${x.cancel?.status??'NA'}:${x.cleanup?.contextClearStatus??'NA'}/${x.cleanup?.logoutStatus??'NA'}`).join(' ')}\n`);
