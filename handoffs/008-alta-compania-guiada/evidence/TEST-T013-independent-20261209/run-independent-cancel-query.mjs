import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
const out = dirname(fileURLToPath(import.meta.url));
await mkdir(out, {recursive:true});
const result={schemaVersion:1,task:'T013 independent cancel/query only',observedAt:new Date().toISOString(),environment:'localhost:4200 + Mantarraya DEV proxy; image exact not verified',attribution:'observado en DEV; imagen exacta no verificada',preflight:{http:200,formVisible:true},login:null,checks:{},events:[],cleanup:null};
const allow=['POST /api/rag-marvirtual/chat','POST /api/rag-marvirtual/conversations/list','POST /api/rag-marvirtual/company-registration/v1/view','POST /api/rag-marvirtual/company-registration/v1/reject'];
const path=req=>{try{return new URL(req.url()).pathname.toLowerCase()}catch{return ''}};
let session;
try {
 session=await runLocalQaCase({alias:'A-CHAT',allowedEndpoints:allow},async(page,login)=>{
  result.login={authentication:login.authentication,loginStatus:login.loginStatus,myScreensStatus:login.myScreensStatus,historyStatus:login.historyStatus,authorization:login.authorization};
  const requests=[];
  page.on('request',req=>{const p=path(req);if(p.startsWith('/api/')){let exact=null;if(p==='/api/rag-marvirtual/chat'){try{exact=req.postDataJSON()?.question==='Dar de alta una compañía'}catch{exact=false}}requests.push({method:req.method(),path:p,exactCommand:exact})}});
  page.on('response',res=>{const p=path(res.request());if(p.startsWith('/api/'))result.events.push({method:res.request().method(),path:p.replace('/api/rag-marvirtual/',''),status:res.status()})});
  await page.setViewportSize({width:1440,height:900});
  await page.waitForSelector('app-entity-relationships');
  const beforeMessages=await page.locator('.ai-chat .ai-msg').count();
  if(beforeMessages!==0) throw new Error('PRECONDITION_CHAT_NOT_EMPTY');
  const viewWait=page.waitForResponse(r=>path(r.request())==='/api/rag-marvirtual/company-registration/v1/view',{timeout:25000});
  await page.locator('button[aria-label="Dar de alta una compañía"]').click();
  const view=await viewWait;
  await page.locator('section[aria-label="Seguimiento de captura de compañía"]').waitFor({state:'visible'});
  const desktop=await page.evaluate(()=>({w:document.documentElement.clientWidth,sw:document.documentElement.scrollWidth,entitiesVisible:!!document.querySelector('app-entity-relationships'),historyListHidden:!document.querySelector('aside[aria-label="Conversaciones recientes"]'),asideLabel:document.querySelector('aside')?.getAttribute('aria-label'),timeline:[...document.querySelectorAll('section[aria-label="Seguimiento de captura de compañía"] .border-circle')].map(el=>({text:el.textContent?.trim(),complete:el.classList.contains('company-step-complete'),circle:getComputedStyle(el,'::before').backgroundColor})),alert:(()=>{const e=document.querySelector('.ai-main-card .card-header [role="alert"]');return e?{classes:[...e.classList],text:e.textContent?.trim()}:null})(),chatText:document.querySelector('.ai-chat')?.innerText??''}));
  const exactCommandCount=requests.filter(x=>x.path==='/api/rag-marvirtual/chat'&&x.exactCommand===true).length;
  const commandBubbleCount=await page.locator('.ai-chat .ai-msg').filter({hasText:'Dar de alta una compañía'}).count();
  await page.screenshot({path:resolve(out,'01-name-active.png'),fullPage:false,animations:'disabled'});
  const mobile={};
  await page.setViewportSize({width:390,height:844}); await page.waitForTimeout(250);
  Object.assign(mobile,await page.evaluate(()=>({w:document.documentElement.clientWidth,sw:document.documentElement.scrollWidth,entitiesVisible:!!document.querySelector('app-entity-relationships'),alert:(()=>{const e=document.querySelector('.ai-main-card .card-header [role="alert"]');return e?{classes:[...e.classList],text:e.textContent?.trim()}:null})()})));
  await page.screenshot({path:resolve(out,'02-mobile-name-active.png'),fullPage:false,animations:'disabled'});
  await page.setViewportSize({width:1440,height:900});
  const rejectWait=page.waitForResponse(r=>path(r.request())==='/api/rag-marvirtual/company-registration/v1/reject',{timeout:25000});
  await page.getByRole('button',{name:'Cancelar'}).click();
  const reject=await rejectWait;
  await page.waitForFunction(()=>!document.querySelector('section[aria-label="Seguimiento de captura de compañía"]'));
  const afterCancel=await page.evaluate(()=>({historyVisible:!!document.querySelector('aside[aria-label="Conversaciones recientes"]'),entitiesVisible:!!document.querySelector('app-entity-relationships'),alert:(()=>{const e=document.querySelector('.ai-main-card .card-header [role="alert"]');return e?{classes:[...e.classList],text:e.textContent?.trim()}:null})()}));
  await page.locator('input[name="question"]').fill('lista las aplicaciones');
  const queryWait=page.waitForResponse(r=>path(r.request())==='/api/rag-marvirtual/chat',{timeout:25000});
  await page.locator('.ai-main-card form button[type="submit"]').click();
  const query=await queryWait;
  await page.waitForTimeout(350);
  result.checks={
   'AC-008-01/21 plus new synthetic conversation':{status:view.status()===200&&exactCommandCount===1?'PARTIAL':'FAIL',viewHttp:view.status(),oneExactCommandRequest:exactCommandCount===1,commandMessagesVisible:commandBubbleCount,duplicateCommandVisual:commandBubbleCount>1,entitiesRemainVisible:desktop.entitiesVisible&&mobile.entitiesVisible,historyHiddenDuringCapture:desktop.historyListHidden,activeInfoClass:desktop.alert?.classes.includes('alert-success'),nameCodePending:desktop.timeline.length===2&&desktop.timeline.every(x=>!x.complete),mobileNoPageOverflow:mobile.sw===mobile.w,limitation:'el registro de la conversación creada al cancelar permanece; la retención final tiene una decisión PO pendiente'},
   'AC-008-11 cancel at Name':{status:reject.status()===200&&afterCancel.historyVisible&&afterCancel.alert?.classes.includes('alert-info')?'PARTIAL':'FAIL',rejectHttp:reject.status(),historyRestored:afterCancel.historyVisible,infoRestored:afterCancel.alert?.classes.includes('alert-info'),entitiesStillVisible:afterCancel.entitiesVisible,noCaptureBeforeCancel:!requests.some(x=>x.path.endsWith('/capture')),noConfirmBeforeCancel:!requests.some(x=>x.path.endsWith('/confirm'))},
   'AC-008-13 read-only query after exit':{status:query.status()===200?'PARTIAL':'FAIL',chatHttp:query.status(),inputWasCanonicalSyntheticReadQuery:true}
  };
  result.initialState=desktop; result.mobileState=mobile; result.afterCancel=afterCancel;
  result.exactCommandCount=exactCommandCount;result.commandMessagesVisible=commandBubbleCount;
  result.eventSummary=result.events.map(x=>({method:x.method,path:x.path,status:x.status}));
  return result;
 });
 result.cleanup=session.cleanup;
} catch(e){ result.error=e?.message==='PRECONDITION_CHAT_NOT_EMPTY'?'PRECONDITION_CHAT_NOT_EMPTY':'RUN_FAILED_SANITIZED'; result.cleanup=session?.cleanup??null; }
await writeFile(resolve(out,'result.json'),JSON.stringify(result,null,2)+'\n',{flag:'wx'});
process.stdout.write(JSON.stringify({login:result.login,checks:result.checks,error:result.error,cleanup:result.cleanup,evidence:resolve(out,'result.json')},null,2)+'\n');
