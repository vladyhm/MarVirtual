import { writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { localPreflight, runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'../../..');
const evidence=resolve(root,'handoffs/011-alta-rol-guiada/evidence');
const candidateSha256='1020A11528F0B41D9570D1E0AEC93125A625D6160969D4D5AB9E2C6169B1E93D';
const allowedEndpoints=[
 'POST /api/RAG-MarVirtual/role-registration/v1/open',
 'POST /api/RAG-MarVirtual/role-registration/v1/cancel',
];
const preflight=await localPreflight();
const http=value=>Number.isInteger(value)&&value>=100&&value<=599?value:null;
const safePreflight={http:http(preflight.http),formVisible:preflight.formVisible===true,error:typeof preflight.error==='string'&&/^[A-Z0-9_]{1,64}$/u.test(preflight.error)?preflight.error:null};
const preflightReceipt={dateUtc:new Date().toISOString(),caseId:'AC-011-08',candidateSha256,preflight:safePreflight,scope:'Únicamente helper integrado roleRegistrationAuthorizationProbe: POST /open y cancel correlacionado si /open responde 2xx; sin confirmación.'};
await writeFile(resolve(evidence,'T020a-bearer-preflight.json'),JSON.stringify(preflightReceipt,null,2)+'\n',{flag:'wx'});
const results=[];
for(const alias of ['A-SIN-CHAT','A-MFRIOS']){
 if(safePreflight.http!==200||!safePreflight.formVisible){
  results.push({alias,stage:'preflight',loginStatus:null,authentication:'NOT_RUN',formHttpStatus:safePreflight.http,probe:null,cleanup:null});
  continue;
 }
 try{
  const value=await runLocalQaCase({alias,allowedEndpoints,roleRegistrationAuthorizationProbe:true},async(_page,session)=>({session}));
  const s=value.session;
  results.push({alias,stage:typeof s?.stage==='string'?s.stage:'unknown',loginStatus:http(s?.loginStatus),authentication:['AUTHENTICATED','REJECTED','UNVERIFIED','NOT_VERIFIED'].includes(s?.authentication)?s.authentication:'NOT_VERIFIED',formHttpStatus:http(s?.formHttpStatus),probe:s?.roleRegistrationAuthorizationProbeResult??null,cleanup:{logoutStatus:http(s?.cleanup?.logoutStatus),contextClearStatus:http(s?.cleanup?.contextClearStatus),browserClosed:s?.cleanup?.browserClosed===true}});
 }catch(error){
  const s=error?.result;
  results.push({alias,stage:typeof s?.stage==='string'?s.stage:'runner-error',loginStatus:http(s?.loginStatus),authentication:['AUTHENTICATED','REJECTED','UNVERIFIED','NOT_VERIFIED'].includes(s?.authentication)?s.authentication:'NOT_VERIFIED',formHttpStatus:http(s?.formDiagnostics?.httpStatus),failureCode:['QA_CASE_SETUP_FAILED','LOGIN_DEV_FAILED','SESSION_NOT_AUTHENTICATED'].includes(error?.message)?error.message:'SANITIZED_ERROR',probe:s?.roleRegistrationAuthorizationProbe??null,cleanup:{logoutStatus:http(s?.cleanup?.logoutStatus),contextClearStatus:http(s?.cleanup?.contextClearStatus),browserClosed:s?.cleanup?.browserClosed===true}});
 }
 const receipt={dateUtc:new Date().toISOString(),caseId:'AC-011-08',candidateSha256,preflight:safePreflight,...results.at(-1),scope:'No token, credentials, operation IDs, confirm, SQL or permission changes.'};
 await writeFile(resolve(evidence,`T020a-bearer-${alias}.json`),JSON.stringify(receipt,null,2)+'\n',{flag:'wx'});
}
process.stdout.write(`T020A_PREFLIGHT=${safePreflight.http}/${safePreflight.formVisible} ${results.map(r=>`${r.alias}:${r.stage}:LOGIN=${r.loginStatus??'NONE'}:${r.authentication}:OPEN=${r.probe?.status??'NOT_RUN'}:${r.probe?.code??'NONE'}:CANCEL=${r.probe?.cancelStatus??'NA'}/${r.probe?.cancelState??'NA'}:${r.probe?.cancelSameOperation??'NA'}:CLEANUP=${r.cleanup?.contextClearStatus??'NA'}/${r.cleanup?.logoutStatus??'NA'}`).join(' ')}\n`);
