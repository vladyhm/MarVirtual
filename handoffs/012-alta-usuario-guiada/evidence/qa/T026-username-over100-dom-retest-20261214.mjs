import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { samePathname } from '../../../../tools/faro-qa-runner/src/path-matcher.mjs';

const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url)));
const output=resolve(root,'handoffs/012-alta-usuario-guiada/evidence/qa/restricted/T026-username-over100-dom-retest-20261214.json');
const api='/api/RAG-MarVirtual/user-registration/v1';
const paths={open:`${api}/open`,capture:`${api}/capture`,cancel:`${api}/cancel`};
const guid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(v);
const randomHex=randomUUID().replaceAll('-','').toLowerCase().repeat(2).slice(0,62);
const local=`qa${randomHex}`;
const domain=`${'d'.repeat(40)}.example.invalid`;
const email=`${local}@${domain}`;
const emailValid=email.length<=256&&local.length===64&&domain.split('.').every(label=>label.length>0&&label.length<=63&&/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/iu.test(label))&&email.split('@').length===2;
if(!emailValid||email.length<=100)throw new Error('SYNTHETIC_EMAIL_SHAPE_INVALID');
const safe={schemaVersion:1,caseId:'SPEC012 T026 TP-012-03 UserName over 100 QA',state:'CLAIMED_NO_OPEN',startedAt:new Date().toISOString(),environment:'DEV localhost:4200',syntheticEmailShape:{localLength:local.length,domainLabelLengths:domain.split('.').map(x=>x.length),totalLength:email.length,within256:email.length<=256,exceedsUserName100:email.length>100},noConfirm:true,noSql:true};
let persisted=false,operation=null,cancelAttempted=false;
const persist=async()=>{await mkdir(resolve(root,'handoffs/012-alta-usuario-guiada/evidence/qa/restricted'),{recursive:true});await writeFile(output,JSON.stringify(safe,null,2)+'\n',persisted?{}:{flag:'wx'});persisted=true;};
const waitResponse=(page,path)=>page.waitForResponse(r=>r.request().method()==='POST'&&samePathname(new URL(r.url()).pathname,path),{timeout:20000});
const bodyOf=async response=>{try{return await response.json()}catch{return null}};
const stateOf=page=>page.evaluate(()=>{const c=window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));const s=c?.userRegistration?.snapshot?.();return s?{operationId:s.operationId,conversationId:s.conversationId,viewId:s.viewId,revision:s.revision,status:s.status,currentStep:s.currentStep}:null;});

try{
 await persist();
 await runLocalQaCase({alias:'A-CHAT',allowedEndpoints:[`POST ${paths.open}`,`POST ${paths.capture}`,`POST ${paths.cancel}`]},async(page,session)=>{
  safe.session={authentication:session.authentication,loginStatus:session.loginStatus,formHttpStatus:session.formHttpStatus};
  await page.setViewportSize({width:1440,height:900});
  await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});
  await page.getByText('Asistente MarVirtualAI').waitFor({timeout:20000});
  const input=page.locator('input[name="question"]');
  const openPromise=waitResponse(page,paths.open);
  await input.fill('Da de alta un usuario');await page.locator('form').last().getByRole('button').last().click();
  const openResponse=await openPromise;const openBody=await bodyOf(openResponse);
  await page.getByRole('heading',{name:'Capturando usuario'}).waitFor({timeout:20000});
  await page.getByText('¿Cuál es el correo del usuario?',{exact:true}).first().waitFor({timeout:20000});
  operation={operationId:openBody?.operationId,conversationId:openBody?.conversationId,viewId:openBody?.viewId,revision:openBody?.revision};
  const opened=await stateOf(page);
  if(!guid(operation.operationId)||!guid(operation.conversationId)||!guid(operation.viewId)||openResponse.status()!==200||opened?.status!=='PENDING'||opened?.currentStep!=='EMAIL'||opened.operationId!==operation.operationId||opened.conversationId!==operation.conversationId||opened.viewId!==operation.viewId)throw new Error('OPEN_NOT_PENDING_EMAIL_OR_UNCORRELATED');
  safe.state='OPEN_PENDING_EMAIL';safe.open={http:openResponse.status(),status:opened.status,currentStep:opened.currentStep,operation};await persist();

  const cancelCurrent=async()=>{
   if(cancelAttempted)return;
   const button=page.getByRole('button',{name:'Cancelar',exact:true});
   if(!await button.isVisible().catch(()=>false)){safe.cancel={http:null,status:'NOT_ATTEMPTED',operationMatches:false};return;}
   cancelAttempted=true;const pending=waitResponse(page,paths.cancel).catch(()=>null);await button.click();const response=await pending;const body=await bodyOf(response);
   safe.cancel={http:response?.status()??null,status:body?.status??body?.Status??null,operationMatches:body?.operationId?.toLowerCase()===operation.operationId.toLowerCase()&&body?.conversationId?.toLowerCase()===operation.conversationId.toLowerCase()&&body?.viewId?.toLowerCase()===operation.viewId.toLowerCase()};
   await persist();
  };

  try{
   const capturePromise=waitResponse(page,paths.capture).catch(()=>null);
   await input.fill(email);await page.locator('form').last().getByRole('button').last().click();
   const captureResponse=await capturePromise;const captureBody=await bodyOf(captureResponse);
   let visibleMessage=null;try{const status=page.locator('[role="status"]');await status.last().waitFor({state:'visible',timeout:15000});visibleMessage=(await status.last().innerText()).trim();}catch{}
   const expected='El correo excede el máximo de 100 caracteres permitido para el nombre de usuario.';
   const visible=visibleMessage===expected;
   const after=await stateOf(page);
   safe.capture={http:captureResponse?.status()??null,code:captureBody?.code??captureBody?.Code??captureBody?.error?.code??captureBody?.error?.Code??null,message:captureBody?.message??captureBody?.Message??captureBody?.error?.message??captureBody?.error?.Message??captureBody?.detail??captureBody?.Detail??null,visibleMessage,operationMatches:after?.operationId===operation.operationId&&after?.conversationId===operation.conversationId&&after?.viewId===operation.viewId,remainsInEmail:after?.status==='PENDING'&&after?.currentStep==='EMAIL'};
   safe.state='CAPTURE_OBSERVED';await persist();
  }finally{await cancelCurrent();}

  safe.state=safe.capture?.http===400&&safe.capture?.code==='USERNAME_TOO_LONG'&&safe.capture.visibleMessage==='El correo excede el máximo de 100 caracteres permitido para el nombre de usuario.'&&safe.capture.operationMatches&&safe.capture.remainsInEmail&&safe.cancel?.http===200&&safe.cancel.status==='CANCELLED'&&safe.cancel.operationMatches?'PASS_FOCAL_QA':'PARTIAL';
 });
}catch(error){safe.error=String(error?.message??error).replace(/[^A-Z0-9_:-]/giu,'_').slice(0,120);if(safe.state!=='PASS_FOCAL_QA')safe.state='PARTIAL';}

safe.finishedAt=new Date().toISOString();await persist();
const bytes=await readFile(output);
console.log(JSON.stringify({state:safe.state,session:safe.session,syntheticEmailShape:safe.syntheticEmailShape,open:safe.open?{http:safe.open.http,status:safe.open.status,currentStep:safe.open.currentStep}:null,capture:safe.capture,cancel:safe.cancel,noConfirm:true,noSql:true,evidence:output,sha256:createHash('sha256').update(bytes).digest('hex').toUpperCase(),error:safe.error??null}));
