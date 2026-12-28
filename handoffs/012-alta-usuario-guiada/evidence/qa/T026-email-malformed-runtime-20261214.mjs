import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { samePathname } from '../../../../tools/faro-qa-runner/src/path-matcher.mjs';

const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url)));
const output=resolve(root,'handoffs/012-alta-usuario-guiada/evidence/qa/restricted/T026-email-malformed-runtime-20261214.json');
const api='/api/RAG-MarVirtual/user-registration/v1';
const expected={open:`${api}/open`,capture:`${api}/capture`,cancel:`${api}/cancel`};
const guid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(v);
const safe={schemaVersion:1,caseId:'SPEC012 T026 TP-012-03 malformed email runtime QA',state:'RUNNING',startedAt:new Date().toISOString(),environment:'DEV localhost:4200',expectedInputKind:'synthetic malformed email',noConfirm:true,noSql:true};
let operation=null;
let persisted=false;
const persist=async()=>{await mkdir(resolve(root,'handoffs/012-alta-usuario-guiada/evidence/qa/restricted'),{recursive:true});await writeFile(output,JSON.stringify(safe,null,2)+'\n',persisted?{}:{flag:'wx'});persisted=true;};

try{
await runLocalQaCase({alias:'A-CHAT',allowedEndpoints:[`POST ${expected.open}`,`POST ${expected.capture}`,`POST ${expected.cancel}`]},async(page,session)=>{
  safe.session={authentication:session.authentication,loginStatus:session.loginStatus,formHttpStatus:session.formHttpStatus};
  await page.setViewportSize({width:1440,height:900});
  let captureRequests=0;
  page.on('request',request=>{
    try{if(request.method()==='POST'&&samePathname(new URL(request.url()).pathname,expected.capture))captureRequests++;}catch{}
  });
  await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});
  await page.getByText('Asistente MarVirtualAI').waitFor({timeout:20000});
  const input=page.locator('input[name="question"]');
  await input.fill('Da de alta un usuario');
  const openPromise=page.waitForResponse(r=>samePathname(new URL(r.url()).pathname,expected.open)&&r.request().method()==='POST',{timeout:20000});
  await page.locator('form').last().getByRole('button').last().click();
  const openResponse=await openPromise;
  let openJson=null;try{openJson=await openResponse.json()}catch{}
  await page.getByRole('heading',{name:'Capturando usuario'}).waitFor({timeout:20000});
  const emailPrompt='¿Cuál es el correo del usuario?';
  await page.getByText(emailPrompt,{exact:true}).first().waitFor({timeout:20000});
  const openBody={...openJson,status:null,currentStep:null};
  if(guid(openBody?.operationId)&&guid(openBody?.conversationId)&&guid(openBody?.viewId))operation={operationId:openBody.operationId,conversationId:openBody.conversationId,viewId:openBody.viewId,revision:openBody.revision};
  const currentOpen=await page.evaluate(()=>{const c=window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));const s=c?.userRegistration?.snapshot?.();return s?{operationId:s.operationId,conversationId:s.conversationId,viewId:s.viewId,revision:s.revision,status:s.status,currentStep:s.currentStep}:null;});
  if(currentOpen){openBody.status=currentOpen.status;openBody.currentStep=currentOpen.currentStep;}
  if(!operation||openResponse.status()!==200||openBody?.status!=='PENDING'||openBody?.currentStep!=='EMAIL'||currentOpen?.operationId!==operation.operationId||currentOpen?.conversationId!==operation.conversationId||currentOpen?.viewId!==operation.viewId)throw new Error('OPEN_NOT_PENDING_EMAIL_OR_UNCORRELATED');
  safe.open={http:openResponse.status(),status:openBody.status,currentStep:openBody.currentStep,correlationMatches:true,operation};
  await persist();

  const capturePromise=page.waitForResponse(r=>samePathname(new URL(r.url()).pathname,expected.capture)&&r.request().method()==='POST',{timeout:15000}).catch(()=>null);
  await input.fill('not-an-email');
  await page.locator('form').last().getByRole('button').last().click();
  const captureResponse=await capturePromise;
  let visibleValidationMessage=false;
  try{await page.getByText('Escribe un correo válido de hasta 256 caracteres.',{exact:true}).last().waitFor({timeout:15000});visibleValidationMessage=true;}catch{}
  let captureJson=null;try{captureJson=await captureResponse?.json()}catch{}
  const afterCapture=await page.evaluate(()=>{const c=window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));const s=c?.userRegistration?.snapshot?.();return s?{operationId:s.operationId,conversationId:s.conversationId,viewId:s.viewId,revision:s.revision,status:s.status,currentStep:s.currentStep}:null;});
  const captureBody=captureJson?.error??captureJson;
  safe.capture={http:captureResponse?.status()??null,code:captureBody?.code??captureBody?.Code??null,message:captureBody?.message??captureBody?.Message??captureBody?.detail??captureBody?.Detail??null,visibleMessage:visibleValidationMessage?'Escribe un correo válido de hasta 256 caracteres.':null,requestCount:captureRequests,operationMatches:afterCapture?.operationId===operation.operationId&&afterCapture?.conversationId===operation.conversationId&&afterCapture?.viewId===operation.viewId,remainsInEmail:afterCapture?.status==='PENDING'&&afterCapture?.currentStep==='EMAIL'};
  safe.operation={...operation,revision:afterCapture?.revision??operation.revision};
  safe.state='CAPTURE_OBSERVED';
  await persist();
  const capturePassed=safe.capture.http===400&&safe.capture.requestCount===1&&safe.capture.visibleMessage!==null&&safe.capture.operationMatches&&safe.capture.remainsInEmail;

  const cancelPromise=page.waitForResponse(r=>samePathname(new URL(r.url()).pathname,expected.cancel)&&r.request().method()==='POST',{timeout:15000}).catch(()=>null);
  await page.getByRole('button',{name:'Cancelar',exact:true}).click();
  const cancelResponse=await cancelPromise;
  let cancelJson=null;try{cancelJson=await cancelResponse?.json()}catch{}
  safe.cancel={http:cancelResponse?.status()??null,code:cancelJson?.code??cancelJson?.Code??null,status:cancelJson?.status??cancelJson?.Status??null,operationMatches:cancelJson?.operationId?.toLowerCase()===operation.operationId.toLowerCase()&&cancelJson?.conversationId?.toLowerCase()===operation.conversationId.toLowerCase()&&cancelJson?.viewId?.toLowerCase()===operation.viewId.toLowerCase()};
  await persist();
  const cancelPassed=safe.cancel.http===200&&safe.cancel.status==='CANCELLED'&&safe.cancel.operationMatches===true;
  safe.state=capturePassed&&cancelPassed?'PASS_FOCAL_QA':'PARTIAL';
  if(!capturePassed)safe.error='CAPTURE_HTTP_OR_STATE_NOT_VERIFIED';else if(!cancelPassed)safe.error='CANCEL_NOT_TERMINAL_OR_CORRELATED';
  await persist();
});
}catch(error){safe.error=String(error?.message??error).replace(/[^A-Z0-9_:-]/giu,'_').slice(0,120);if(safe.state==='RUNNING'||safe.state==='CAPTURE_OBSERVED')safe.state='PARTIAL';}

safe.finishedAt=new Date().toISOString();
await persist();
const bytes=await readFile(output);
console.log(JSON.stringify({state:safe.state,session:safe.session,open:safe.open?{http:safe.open.http,status:safe.open.status,currentStep:safe.open.currentStep,correlationMatches:safe.open.correlationMatches}:null,capture:safe.capture,cancel:safe.cancel,noConfirm:true,noSql:true,evidence:output,sha256:createHash('sha256').update(bytes).digest('hex').toUpperCase()}));
