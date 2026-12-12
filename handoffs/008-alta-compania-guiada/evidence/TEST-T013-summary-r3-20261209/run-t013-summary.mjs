import { access, mkdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { addOperationEvent, safeCheckpointPayload, safeCorrelationFromHeaders, writeOperationCheckpoint } from '../../../../tools/faro-qa-runner/src/operation-checkpoints.mjs';
const out=dirname(fileURLToPath(import.meta.url)); await mkdir(out,{recursive:true});
try { await access(resolve(out,'result.json')); process.stderr.write('RUN_ALREADY_RECORDED\n'); process.exit(3); }
catch(e) { if(e?.code!=='ENOENT') throw e; }
const result={schemaVersion:1,task:'T013 summary focal retest; synthetic unique code; Name and Code once; no save',observedAt:new Date().toISOString(),environment:'Faro Angular localhost:4200 through Mantarraya DEV',candidateAttribution:'observado en DEV; imagen exacta no verificada',authentication:null,conversation:{syntheticIntent:true,createdByPlus:'NOT_OBSERVED',exactCommandPostCount:null,exactCommandBubbleCount:null},operations:[],checks:{},stopReason:null,cleanup:null,checkpoint:'run-start'};
const paths={chat:'/api/rag-marvirtual/chat',list:'/api/rag-marvirtual/conversations/list',view:'/api/rag-marvirtual/company-registration/v1/view',capture:'/api/rag-marvirtual/company-registration/v1/capture'};
const allow=Object.entries(paths).map(([k,p])=>`POST ${p}`);
const path=req=>{try{return new URL(req.url()).pathname.toLowerCase()}catch{return ''}};
const safeCode=(v)=>typeof v==='string'&&/^[A-Z0-9_]{1,48}$/.test(v)?v:null;
const safeCorrelation=response=>safeCorrelationFromHeaders(response.headers());
const safeApiResult=async response=>{const rec={status:response.status(),errorCode:null,correlationId:safeCorrelation(response)};try{const b=await response.json();rec.errorCode=safeCode(b?.code??b?.errorCode??b?.error?.code??b?.snapshot?.errors?.[0]?.code); if(b&&typeof b==='object'){for(const k of Object.keys(b))b[k]=null}}catch{}return rec};
let checkpointSequence=0;
const writeCheckpoint=async(stage)=>{
 result.checkpoint=stage;
 return writeOperationCheckpoint(out,++checkpointSequence,{
  checkpoint:stage,
  authentication:result.authentication?{...result.authentication}:null,
  conversation:{...result.conversation},
  operations:result.operations.map(event=>({...event})),
  checks:Object.fromEntries(Object.entries(result.checks).map(([group,values])=>[group,{...values}])),
  stopReason:result.stopReason,
  cleanup:result.cleanup?{...result.cleanup}:null,
 });
};
let session;
try {
 session=await runLocalQaCase({alias:'A-CHAT',allowedEndpoints:allow},async(page,login)=>{
  result.authentication={authentication:login.authentication,loginStatus:login.loginStatus,myScreensStatus:login.myScreensStatus,historyStatus:login.historyStatus,authorization:login.authorization};
   await writeCheckpoint('authenticated');
  const requests=[];
   page.on('request',req=>{const p=path(req); if(p.startsWith('/api/')){let exact=null;let operation=null;let endpoint=null;let field=null;if(p===paths.chat){operation='chat';endpoint='chat';try{exact=req.postDataJSON()?.question==='Dar de alta una compañía'}catch{exact=false}}else if(p===paths.list){operation='list';endpoint='list'}else if(p===paths.view){operation='view';endpoint='view'}else if(p===paths.capture){endpoint='capture';try{const candidate=req.postDataJSON()?.field;if(candidate==='name'||candidate==='code')field=candidate}catch{}operation=field==='name'?'capture-name':field==='code'?'capture-code':'capture'}requests.push({path:p,exactCommand:exact});if(operation){addOperationEvent(result.operations,{operation,phase:'request-observed',endpoint,field,exactCommand:exact});if(p===paths.chat){result.conversation.exactCommandPostCount=requests.filter(r=>r.path===paths.chat&&r.exactCommand===true).length;result.conversation.createdByPlus=result.conversation.exactCommandPostCount>0}}}});
  await page.setViewportSize({width:1440,height:900});
  await page.waitForSelector('app-entity-relationships');
  const beforeMessages=await page.locator('.ai-chat .ai-msg').count();
  if(beforeMessages!==0)throw new Error('NEW_SESSION_CHAT_NOT_EMPTY');
   await writeCheckpoint('home-ready');
   const chatWait=page.waitForResponse(r=>{const req=r.request();if(path(req)!==paths.chat)return false;try{return req.postDataJSON()?.question==='Dar de alta una compañía'}catch{return false}},{timeout:25000});
   const viewWait=page.waitForResponse(r=>path(r.request())===paths.view,{timeout:25000});
   addOperationEvent(result.operations,{operation:'plus-click',phase:'started'});
   await writeCheckpoint('before-plus');
  await page.locator('button[aria-label="Dar de alta una compañía"]').click();
   addOperationEvent(result.operations,{operation:'plus-click',phase:'returned'});
   await writeCheckpoint('after-plus');
   const chatResponse=await chatWait; const chatResult=await safeApiResult(chatResponse);
   addOperationEvent(result.operations,{operation:'chat',phase:'response-observed',endpoint:'chat',status:chatResult.status,errorCode:chatResult.errorCode,correlationId:chatResult.correlationId});
   await writeCheckpoint('after-chat');
   if(chatResponse.status()!==200){result.stopReason='CHAT_COMMAND_NOT_200';return result}
   const view=await viewWait; const viewResult=await safeApiResult(view); result.operations.push({operation:'view',phase:'response-observed',endpoint:'view',...viewResult});
   await writeCheckpoint('after-view');
   if(view.status()!==200){result.stopReason='VIEW_NOT_200';return result}
  await page.locator('section[aria-label="Seguimiento de captura de compañía"]').waitFor({state:'visible'});
  await page.getByText('¿Cómo se llama la compañía?',{exact:true}).waitFor({state:'visible'});
  const commandBubbles=await page.locator('.ai-chat .ai-msg').evaluateAll(nodes=>nodes.filter(n=>n.textContent?.trim()==='Dar de alta una compañía').length);
  result.conversation.exactCommandBubbleCount=commandBubbles;
  const afterOpen=await page.evaluate(()=>({entitiesVisible:!!document.querySelector('app-entity-relationships'),historyHidden:!document.querySelector('aside[aria-label="Conversaciones recientes"]'),alert:(()=>{const e=document.querySelector('.ai-main-card .card-header [role="alert"]');return e?{classes:[...e.classList],role:e.getAttribute('role')}:null})(),progressText:document.querySelector('aside[aria-label="Captura de compañía"]')?.innerText??'',timeline:[...document.querySelectorAll('section[aria-label="Seguimiento de captura de compañía"] .border-circle')].map(e=>({complete:e.classList.contains('company-step-complete'),fill:getComputedStyle(e,'::before').backgroundColor})),chatQuestion:document.querySelector('.ai-chat')?.innerText.includes('¿Cómo se llama la compañía?')??false}));
  await page.screenshot({path:resolve(out,'01-open-name-pending.png'),fullPage:false,animations:'disabled'});
  await page.locator('input[name="question"]').fill('MALIBU');
  const nameWait=page.waitForResponse(r=>path(r.request())===paths.capture,{timeout:25000});
   addOperationEvent(result.operations,{operation:'capture-name',phase:'started',endpoint:'capture',field:'name'});
   await writeCheckpoint('before-name-submit');
  await page.locator('.ai-main-card form button[type="submit"]').click();
   addOperationEvent(result.operations,{operation:'capture-name',phase:'returned',field:'name'});
   await writeCheckpoint('after-name-submit');
   const nameResponse=await nameWait; const nameResult=await safeApiResult(nameResponse); result.operations.push({operation:'capture-name',phase:'response-observed',endpoint:'capture',field:'name',...nameResult});
   await writeCheckpoint('after-name-response');
   if(nameResponse.status()!==200){result.stopReason='NAME_CAPTURE_NOT_200';return result}
  await page.getByText('¿Cuál es el código?',{exact:true}).waitFor({state:'visible',timeout:8000}).catch(()=>undefined);
  const afterName=await page.evaluate(()=>({progressText:document.querySelector('aside[aria-label="Captura de compañía"]')?.innerText??'',alert:(()=>{const e=document.querySelector('.ai-main-card .card-header [role="alert"]');return e?{classes:[...e.classList],text:e.textContent?.trim()}:null})(),dangerCount:document.querySelectorAll('aside[aria-label="Captura de compañía"] .alert-danger[role="alert"]').length,genericProgressPresent:document.querySelector('aside[aria-label="Captura de compañía"]')?.innerText.includes('Falta un dato obligatorio; complétalo.')??false,timeline:[...document.querySelectorAll('section[aria-label="Seguimiento de captura de compañía"] .border-circle')].map(e=>({complete:e.classList.contains('company-step-complete'),fill:getComputedStyle(e,'::before').backgroundColor})),chatText:document.querySelector('.ai-chat')?.innerText??'',queryEndpointVisible:false}));
  const codePromptPresent=afterName.chatText.includes('¿Cuál es el código?');
  const questionNotDuplicatedInPanel=!(afterName.progressText.includes('¿Cuál es el código?'));
  const nameAppearsInChat=afterName.chatText.includes('MALIBU');
  const noNonFlowApi=requests.every(r=>[paths.chat,paths.list,paths.view,paths.capture].includes(r.path));
  await page.screenshot({path:resolve(out,'02-name-accepted.png'),fullPage:false,animations:'disabled'});
  result.checks.afterName={timelineNameGreenCodePending:afterName.timeline.length===2&&afterName.timeline[0].complete&&!afterName.timeline[1].complete,successAlert:afterName.alert?.classes.includes('alert-success'),dangerAlertAbsent:afterName.dangerCount===0,genericProgressAbsent:!afterName.genericProgressPresent,codeQuestionInChat:codePromptPresent,nameResponseInChat:nameAppearsInChat,panelDoesNotDuplicateQuestion:questionNotDuplicatedInPanel};
  result.checks.newConversationCommand={oneExactPost:result.conversation.exactCommandPostCount===1,oneVisibleBubble:commandBubbles===1};
  result.checks.noSearchRequestsDuringRegistration=noNonFlowApi;
   await writeCheckpoint('after-name-ui');
  if(!codePromptPresent||!afterName.timeline[0].complete||afterName.timeline[1].complete){result.stopReason='NAME_STEP_UI_NOT_READY';return result}
  await page.locator('input[name="question"]').fill('QA8L3DCDUQF5B');
  const codeWait=page.waitForResponse(r=>path(r.request())===paths.capture,{timeout:25000});
   addOperationEvent(result.operations,{operation:'capture-code',phase:'started',endpoint:'capture',field:'code'});
   await writeCheckpoint('before-code-submit');
  await page.locator('.ai-main-card form button[type="submit"]').click();
   addOperationEvent(result.operations,{operation:'capture-code',phase:'returned',field:'code'});
   await writeCheckpoint('after-code-submit');
   const codeResponse=await codeWait; const codeResult=await safeApiResult(codeResponse); result.operations.push({operation:'capture-code',phase:'response-observed',endpoint:'capture',field:'code',...codeResult});
   await writeCheckpoint('after-code-response');
   if(codeResponse.status()!==200){result.stopReason='CODE_CAPTURE_NOT_200';return result}
  await page.locator('section[aria-label="Resumen de compañía"]').waitFor({state:'visible',timeout:10000}).catch(()=>undefined);
  const summary=await page.evaluate(()=>({visible:!!document.querySelector('section[aria-label="Resumen de compañía"]'),progressText:document.querySelector('aside[aria-label="Captura de compañía"]')?.innerText??'',summaryText:document.querySelector('section[aria-label="Resumen de compañía"]')?.innerText??'',saveEnabled:!![...document.querySelectorAll('section[aria-label="Resumen de compañía"] button')].find(b=>b.textContent?.trim()==='Guardar'&&!b.disabled),timeline:[...document.querySelectorAll('section[aria-label="Seguimiento de captura de compañía"] .border-circle')].map(e=>({complete:e.classList.contains('company-step-complete'),fill:getComputedStyle(e,'::before').backgroundColor})),chatText:document.querySelector('.ai-chat')?.innerText??'',genericProgressPresent:document.querySelector('aside[aria-label="Captura de compañía"]')?.innerText.includes('Falta un dato obligatorio; complétalo.')??false,alert:(()=>{const e=document.querySelector('.ai-main-card .card-header [role="alert"]');return e?{classes:[...e.classList],text:e.textContent?.trim()}:null})()}));
  await page.screenshot({path:resolve(out,'03-code-summary-state.png'),fullPage:false,animations:'disabled'});
  result.checks.afterCode={summaryVisible:summary.visible,saveEnabled:summary.saveEnabled,summaryHasSyntheticValues:summary.summaryText.includes('MALIBU')&&summary.summaryText.includes('QA8L3DCDUQF5B'),timelineBothGreen:summary.timeline.length===2&&summary.timeline.every(x=>x.complete),codeResponseInChat:summary.chatText.includes('QA8L3DCDUQF5B'),panelDoesNotDuplicateCodeQuestion:!summary.progressText.includes('¿Cuál es el código?'),genericProgressAbsent:!summary.genericProgressPresent,successAlertRetained:summary.alert?.classes.includes('alert-success')};
  result.stopReason=summary.visible&&summary.saveEnabled?'SUMMARY_READY_STOPPED_BEFORE_SAVE':'SUMMARY_NOT_READY';
   await writeCheckpoint('after-code-ui');
  return result;
 });
 result.cleanup={performedByRunLocalQaCase:true};
 } catch(e){result.stopReason=e?.message==='NEW_SESSION_CHAT_NOT_EMPTY'?'NEW_SESSION_CHAT_NOT_EMPTY':'RUN_FAILED_SANITIZED';result.cleanup={performedByRunLocalQaCase:true};try{await writeCheckpoint('run-failed')}catch{result.stopReason='CHECKPOINT_WRITE_FAILED'}}
result.finalAt=new Date().toISOString();
 const finalRecord={task:result.task,observedAt:result.observedAt,environment:result.environment,candidateAttribution:result.candidateAttribution,...safeCheckpointPayload(result),finalAt:result.finalAt};
 await writeFile(resolve(out,'result.json'),JSON.stringify(finalRecord,null,2)+'\n',{flag:'wx'});
 process.stdout.write(JSON.stringify({authentication:finalRecord.authentication,conversation:finalRecord.conversation,operations:finalRecord.operations,checks:finalRecord.checks,stopReason:finalRecord.stopReason,evidence:resolve(out,'result.json')},null,2)+'\n');
