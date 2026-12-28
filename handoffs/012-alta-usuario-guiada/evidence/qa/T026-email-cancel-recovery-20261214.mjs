import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const root = resolve(fileURLToPath(new URL('../../../../', import.meta.url)));
const priorPath = resolve(root, 'handoffs/012-alta-usuario-guiada/evidence/qa/restricted/T026-email-validation-cancel-20261214.json');
const output = resolve(root, 'handoffs/012-alta-usuario-guiada/evidence/qa/restricted/T026-email-cancel-recovery-20261214.json');
const prior = JSON.parse(await readFile(priorPath, 'utf8'));
const op = prior.operation;
const api = '/api/RAG-MarVirtual/user-registration/v1';
const guid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(value);
if (!op || !guid(op.operationId) || !guid(op.conversationId) || !guid(op.viewId)) throw new Error('OWN_OPERATION_CORRELATION_NOT_AVAILABLE');
const safe = { schemaVersion:1, caseId:'SPEC012 T026 email-validation operation exact recovery', startedAt:new Date().toISOString(), environment:'DEV localhost:4200', source:'prior own receipt only', status:null, cancel:null, visibleValidationMessage:'NOT_OBSERVED_IN_PRIOR_RUN', noConfirm:true };

await runLocalQaCase({ alias:'A-CHAT', allowedEndpoints:[`POST ${api}/status`,`POST ${api}/cancel`] }, async (page, session) => {
  safe.session = { authentication:session.authentication, loginStatus:session.loginStatus, formHttpStatus:session.formHttpStatus };
  await page.goto('http://localhost:4200/administracion-accesos', { waitUntil:'domcontentloaded' });
  await page.getByText('Asistente MarVirtualAI').waitFor({ timeout:20000 });
  const replies=[];
  page.on('response', async response => {
    try {
      const path=new URL(response.url()).pathname.toLowerCase();
      if(path!==`${api}/status`&&path!==`${api}/cancel`)return;
      const body=await response.json();
      replies.push({path,http:response.status(),status:body?.status??null,operationId:body?.operationId??null,conversationId:body?.conversationId??null,viewId:body?.viewId??null});
    } catch {}
  });
  const result=await page.evaluate(async({op,api})=>{
    const host=document.querySelector('app-access-admin-page');
    const component=host&&window.ng?.getComponent?.(host);
    const service=component?.userRegistrationApi;
    if(!service?.status||!service?.cancel)return {available:false};
    const current=await service.status(op.operationId);
    const same=current.operationId===op.operationId&&current.conversationId===op.conversationId&&current.viewId===op.viewId;
    if(!same||current.status!=='PENDING')return {available:true,same,status:current.status,currentStep:current.currentStep,operationId:current.operationId,conversationId:current.conversationId,viewId:current.viewId,cancel:null};
    const cancelled=await service.cancel(current);
    return {available:true,same,status:current.status,currentStep:current.currentStep,operationId:current.operationId,conversationId:current.conversationId,viewId:current.viewId,cancel:{status:cancelled.status,operationId:cancelled.operationId,conversationId:cancelled.conversationId,viewId:cancelled.viewId}};
  },{op,api});
  safe.serviceAvailable=result.available===true;
  safe.status={http:replies.find(x=>x.path===`${api}/status`)?.http??null,status:result.status??null,currentStep:result.currentStep??null,correlationMatches:result.same===true};
  if(result.cancel){
    const reply=replies.find(x=>x.path===`${api}/cancel`);
    safe.cancel={http:reply?.http??null,status:result.cancel.status,correlationMatches:result.cancel.operationId===op.operationId&&result.cancel.conversationId===op.conversationId&&result.cancel.viewId===op.viewId};
  }
});

safe.finishedAt=new Date().toISOString();
safe.state=safe.status?.http===200&&safe.status.status==='PENDING'&&safe.status.currentStep==='EMAIL'&&safe.status.correlationMatches&&safe.cancel?.http===200&&safe.cancel.status==='CANCELLED'&&safe.cancel.correlationMatches?'CANCELLED_EXACT':'PARTIAL';
await mkdir(resolve(root,'handoffs/012-alta-usuario-guiada/evidence/qa/restricted'),{recursive:true});
await writeFile(output,JSON.stringify(safe,null,2)+'\n',{flag:'wx'});
const bytes=await readFile(output);
console.log(JSON.stringify({state:safe.state,session:safe.session,status:safe.status,cancel:safe.cancel,visibleValidationMessage:safe.visibleValidationMessage,noConfirm:true,evidence:output,sha256:createHash('sha256').update(bytes).digest('hex').toUpperCase()}));
