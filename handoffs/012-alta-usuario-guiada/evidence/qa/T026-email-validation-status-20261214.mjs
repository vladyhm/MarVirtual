import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url)));
const priorPath=resolve(root,'handoffs/012-alta-usuario-guiada/evidence/qa/restricted/T026-email-validation-retest-20261214.json');
const output=resolve(root,'handoffs/012-alta-usuario-guiada/evidence/qa/restricted/T026-email-validation-status-20261214.json');
const prior=JSON.parse(await readFile(priorPath,'utf8'));
const op=prior.operation;
const api='/api/RAG-MarVirtual/user-registration/v1';
const guid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(v);
if(!op||!guid(op.operationId)||!guid(op.conversationId)||!guid(op.viewId))throw new Error('OWN_OPERATION_CORRELATION_MISSING');
const safe={schemaVersion:1,caseId:'SPEC012 T026 TP-012-03 exact Status read only',startedAt:new Date().toISOString(),noOpen:true,noCapture:true,noCancel:true,noSql:true};

await runLocalQaCase({alias:'A-CHAT',allowedEndpoints:[`POST ${api}/status`]},async(page,session)=>{
  safe.session={authentication:session.authentication,loginStatus:session.loginStatus,formHttpStatus:session.formHttpStatus};
  await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});
  await page.getByText('Asistente MarVirtualAI').waitFor({timeout:20000});
  const statusResponses=[];
  page.on('response',async response=>{
    try{
      if(new URL(response.url()).pathname.toLowerCase()!==`${api}/status`)return;
      const body=await response.json();
      statusResponses.push({http:response.status(),status:body?.status??null,operationId:body?.operationId??null,conversationId:body?.conversationId??null,viewId:body?.viewId??null,currentStep:body?.currentStep??null});
    }catch{}
  });
  const result=await page.evaluate(async operationId=>{
    const host=document.querySelector('app-access-admin-page');
    const component=host&&window.ng?.getComponent?.(host);
    const service=component?.userRegistrationApi;
    if(!service?.status)return{available:false};
    const snapshot=await service.status(operationId);
    return{available:true,status:snapshot.status,currentStep:snapshot.currentStep,operationId:snapshot.operationId,conversationId:snapshot.conversationId,viewId:snapshot.viewId};
  },op.operationId);
  const response=statusResponses.at(-1)??null;
  safe.status={http:response?.http??null,status:result.status??null,currentStep:result.currentStep??null,serviceAvailable:result.available===true,operationIdMatches:result.operationId===op.operationId,conversationIdMatches:result.conversationId===op.conversationId,viewIdMatches:result.viewId===op.viewId,fullCorrelationMatches:result.operationId===op.operationId&&result.conversationId===op.conversationId&&result.viewId===op.viewId};
});

safe.finishedAt=new Date().toISOString();
safe.state=safe.status?.serviceAvailable&&safe.status.fullCorrelationMatches&&['PENDING','CANCELLED','COMMITTED','EXPIRED'].includes(safe.status.status)?'STATUS_OBSERVED':'UNKNOWN';
await mkdir(resolve(root,'handoffs/012-alta-usuario-guiada/evidence/qa/restricted'),{recursive:true});
await writeFile(output,JSON.stringify(safe,null,2)+'\n',{flag:'wx'});
const bytes=await readFile(output);
console.log(JSON.stringify({state:safe.state,session:safe.session,status:safe.status,noOpen:true,noCapture:true,noCancel:true,noSql:true,evidence:output,sha256:createHash('sha256').update(bytes).digest('hex').toUpperCase()}));
