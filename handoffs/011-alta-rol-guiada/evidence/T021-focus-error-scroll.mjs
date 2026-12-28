import { writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { localPreflight, runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'../../..');
const evidence=resolve(root,'handoffs/011-alta-rol-guiada/evidence');
const api='/api/RAG-MarVirtual';
const route=(name)=>`${api}/role-registration/v1/${name}`;
const allowedEndpoints=[
 `POST ${api}/application-selector/v1/search`,
 ...['open','capture','cancel'].map(name=>`POST ${route(name)}`),
];
const statusOf=n=>Number.isInteger(n)&&n>=100&&n<=599?n:null;
const safeCode=x=>typeof x==='string'&&/^[A-Z][A-Z0-9_]{0,63}$/u.test(x)?x:null;
const guid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(x);

const preflight=await localPreflight();
const result={dateUtc:new Date().toISOString(),caseId:'TP-011-11-FOCUS-ERROR-SCROLL',candidateSha256:'1020A11528F0B41D9570D1E0AEC93125A625D6160969D4D5AB9E2C6169B1E93D',preflight:{http:statusOf(preflight.http),formVisible:preflight.formVisible===true,error:typeof preflight.error==='string'?preflight.error:null},login:null,openStatus:null,selectorStatus:null,applicationSelected:false,invalidName:{attempted:false,errorVisible:false,ariaInvalid:null,visibleMessage:null,captureRequestCountDelta:null},recovery:{attempted:false,reviewReached:false},focusDesktop:null,mobileScroll:null,cancel:{attempted:false,status:null,state:null,sameOperation:null},confirmRequestCount:0,cleanup:null};
await writeFile(resolve(evidence,'T021-focus-error-scroll-preflight.json'),JSON.stringify(result.preflight,null,2)+'\n',{flag:'wx'});
if(result.preflight.http===200&&result.preflight.formVisible){
 const run=await runLocalQaCase({alias:'A-CHAT',allowedEndpoints},async(page,session)=>{
  result.login={status:statusOf(session.loginStatus),authentication:session.authentication,stage:session.stage};
  if(session.loginStatus!==200||session.authentication!=='AUTHENTICATED')return;
  await page.setViewportSize({width:1440,height:900});
  await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded',timeout:20000});
  const reqCounts={open:0,selector:0,capture:0,cancel:0,confirm:0};
  page.on('request',req=>{const u=new URL(req.url());if(req.method()!=='POST')return;const p=u.pathname.toLowerCase();if(p===route('open').toLowerCase())reqCounts.open++;else if(p===`${api}/application-selector/v1/search`.toLowerCase())reqCounts.selector++;else if(p===route('capture').toLowerCase())reqCounts.capture++;else if(p===route('cancel').toLowerCase())reqCounts.cancel++;else if(p===route('confirm').toLowerCase())reqCounts.confirm++;});
  let opened=null;
  const aside=page.getByRole('complementary',{name:'Captura de rol'});
  try{
   const openWait=page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname.toLowerCase()===route('open').toLowerCase(),{timeout:20000});
   await page.getByRole('button',{name:'Dar de alta un rol',exact:true}).click();
   const open=await openWait;result.openStatus=statusOf(open.status());
   if(!open.ok())return;
   const body=await open.json();
   const requestBody=open.request().postDataJSON();
   opened={operationId:body?.operationId,conversationId:body?.conversationId,viewId:body?.viewId,creationRequestId:requestBody?.creationRequestId};
   if(!guid(opened.operationId)||!guid(opened.conversationId)||!guid(opened.viewId)||!guid(opened.creationRequestId))throw new Error('OPEN_CORRELATION_INVALID');
   await aside.waitFor({state:'visible',timeout:12000});
   const input=page.locator('.ai-main-card input[name="question"]');
   const appSearch=page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname.toLowerCase()===`${api}/application-selector/v1/search`.toLowerCase(),{timeout:15000});
   await input.fill('1111');await page.getByRole('button',{name:'Buscar aplicación'}).click();
   const searchResponse=await appSearch;result.selectorStatus=statusOf(searchResponse.status());
   let items=[];try{const payload=await searchResponse.json();items=Array.isArray(payload?.items)?payload.items:[]}catch{}
   const selected=items.find(x=>typeof x?.applicationId==='string'&&x.name==='11'&&x.code==='1111');
   if(result.selectorStatus!==200||!selected){result.applicationOptionFound=!!selected;return;}
   const selectWait=page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname.toLowerCase()===route('capture').toLowerCase(),{timeout:15000});
   await aside.getByRole('button',{name:'11 (1111)',exact:true}).click();
   const selectedResponse=await selectWait;result.applicationSelected=statusOf(selectedResponse.status())===200;
   let selectedState=null;try{selectedState=await selectedResponse.json()}catch{}
   const applicationIdMatches=selectedState?.targetApplicationId?.toLowerCase()===selected.applicationId.toLowerCase();
   if(!result.applicationSelected||!applicationIdMatches){result.applicationIdMatches=applicationIdMatches;return;}
   const namePrompt=aside.getByText('¿Cuál es el nombre del rol?',{exact:true}).first();await namePrompt.waitFor({state:'visible',timeout:12000});
   const beforeCapture=reqCounts.capture;
   result.invalidName.attempted=true;
   await input.fill('N'.repeat(51));
   await page.getByRole('button',{name:'Capturar dato del rol'}).click();
   await page.waitForTimeout(150);
   const invalidState=await page.evaluate(()=>{
    const input=document.querySelector('.ai-main-card input[name="question"]');
    const error=document.querySelector('aside[aria-label="Captura de rol"] [role="alert"]');
    return{ariaInvalid:input?.getAttribute('aria-invalid')??null,message:error?.textContent?.replace(/\s+/gu,' ').trim()??null};
   });
   result.invalidName={attempted:true,errorVisible:typeof invalidState.message==='string'&&invalidState.message.includes('50'),ariaInvalid:invalidState.ariaInvalid,visibleMessage:invalidState.message,captureRequestCountDelta:reqCounts.capture-beforeCapture};
   await page.screenshot({path:resolve(evidence,'T021-name-error-1440.png'),fullPage:false});
   if(!result.invalidName.errorVisible)return;
   result.recovery.attempted=true;
   await input.fill('SPEC011QA_FOCUS_SCROLL');await page.getByRole('button',{name:'Capturar dato del rol'}).click();
   await aside.getByText('¿Qué descripción tendrá? (Opcional)',{exact:true}).first().waitFor({state:'visible',timeout:15000});
   await aside.getByRole('button',{name:'Omitir descripción'}).click();
   await page.locator('section[aria-label="Resumen del rol"]').waitFor({state:'visible',timeout:15000});
   result.recovery.reviewReached=true;
   await page.setViewportSize({width:1440,height:900});
   await input.evaluate(e=>e.blur());await page.evaluate(()=>document.body.focus());
   let focusResult=null;
   for(let i=0;i<24;i++){
    await page.keyboard.press('Tab');
    focusResult=await page.evaluate(()=>{const e=document.querySelector('.ai-main-card input[name="question"]');return{active:document.activeElement===e,focusVisible:e?.matches(':focus-visible')??false};});
    if(focusResult.active)break;
   }
   result.focusDesktop=focusResult;
   await page.setViewportSize({width:390,height:844});
   const before=await page.evaluate(()=>({scrollY:window.scrollY,rect:(()=>{const r=document.querySelector('.ai-main-card input[name="question"]')?.getBoundingClientRect();return r?{top:Math.round(r.top),bottom:Math.round(r.bottom)}:null;})()}));
   await input.evaluate(e=>e.scrollIntoView({block:'end',inline:'nearest',behavior:'instant'}));
   await input.focus();
   result.mobileScroll=await page.evaluate(before=>{const e=document.querySelector('.ai-main-card input[name="question"]');const r=e?.getBoundingClientRect();return{viewport:{width:innerWidth,height:innerHeight},before,after:{scrollY:window.scrollY,top:r?Math.round(r.top):null,bottom:r?Math.round(r.bottom):null,active:document.activeElement===e,focusVisible:e?.matches(':focus-visible')??false},visible:!!r&&r.top>=0&&r.bottom<=innerHeight};},before);
   await page.screenshot({path:resolve(evidence,'T021-composer-mobile-focused.png'),fullPage:false});
  }finally{
   result.confirmRequestCount=reqCounts.confirm;
   if(opened){
    result.cancel.attempted=true;
    try{
     const cancelWait=page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname.toLowerCase()===route('cancel').toLowerCase(),{timeout:15000});
     await aside.getByRole('button',{name:'Cancelar',exact:true}).click({timeout:10000});
     const response=await cancelWait;result.cancel.status=statusOf(response.status());let c=null;try{c=await response.json()}catch{}
     result.cancel.state=['CANCELLED','COMMITTED','EXPIRED','PENDING'].includes(c?.status)?c.status:'UNKNOWN';
     result.cancel.sameOperation=c?.operationId?.toLowerCase()===opened.operationId.toLowerCase()&&c?.conversationId?.toLowerCase()===opened.conversationId.toLowerCase()&&c?.viewId?.toLowerCase()===opened.viewId.toLowerCase();
     opened.operationId='';opened.conversationId='';opened.viewId='';opened.creationRequestId='';
    }catch{result.cancel.failure='CANCEL_NOT_VERIFIED';}
   }
  }
  return{session};
 });
 result.cleanup={logoutStatus:run.session?.cleanup?.logoutStatus??null,contextClearStatus:run.session?.cleanup?.contextClearStatus??null,browserClosed:run.session?.cleanup?.browserClosed===true};
}
result.requestCountsSummary='One UI Open attempt maximum; role API capture count is omitted from receipt except invalid-input delta; confirm requests are counted only as a safety assertion.';
await writeFile(resolve(evidence,'T021-focus-error-scroll.json'),JSON.stringify(result,null,2)+'\n',{flag:'wx'});
process.stdout.write(`T021_FOCAL PREFLIGHT=${result.preflight.http}/${result.preflight.formVisible} LOGIN=${result.login?.status??'NONE'} OPEN=${result.openStatus??'NONE'} SELECT=${result.selectorStatus??'NONE'}/${result.applicationSelected} ERROR=${result.invalidName.errorVisible}/${result.invalidName.ariaInvalid}/CAPTURE_DELTA=${result.invalidName.captureRequestCountDelta} REVIEW=${result.recovery.reviewReached} FOCUS=${result.focusDesktop?.focusVisible??'NA'} MOBILE_SCROLL=${result.mobileScroll?.visible??'NA'} CANCEL=${result.cancel.status??'NONE'}/${result.cancel.state??result.cancel.failure??'NA'}/${result.cancel.sameOperation??'NA'} CONFIRM=${result.confirmRequestCount} CLEANUP=${result.cleanup?.logoutStatus??'NA'}/${result.cleanup?.contextClearStatus??'NA'}\n`);
