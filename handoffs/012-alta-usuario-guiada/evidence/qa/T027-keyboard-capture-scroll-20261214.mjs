import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { samePathname } from '../../../../tools/faro-qa-runner/src/path-matcher.mjs';

const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url)));
const qaDir=resolve(root,'handoffs/012-alta-usuario-guiada/evidence/qa');
const restricted=resolve(qaDir,'restricted');
const output=resolve(restricted,'T027-keyboard-capture-scroll-20261214.json');
const screenshots={desktop:resolve(qaDir,'T027-capture-keyboard-desktop-1440x900.png'),mobile:resolve(qaDir,'T027-capture-keyboard-mobile-390x844.png')};
const base='/api/RAG-MarVirtual/user-registration/v1';
const paths={open:`${base}/open`,cancel:`${base}/cancel`};
const guid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(v);
const safe={schemaVersion:1,caseId:'SPEC012 T027 TP-012-12 keyboard focus and capture panel responsive QA',state:'CLAIMED_NO_OPEN',claimedAt:new Date().toISOString(),environment:'DEV localhost:4200',viewports:[{width:1440,height:900},{width:390,height:844}],scope:'one temporary user-registration Open then one exact Cancel; no capture, Confirm or SQL',componentsChanged:['features/access-admin/components/entity-relationships/entity-relationships.component.ts','.html','features/access-admin/pages/access-admin-page.ts','.html','features/access-admin/services/access-admin-chat.service.ts','models/access-admin-chat.models.ts','user-registration.models.ts','user-registration-api.service.ts','user-registration-flow.ts','user-registration-error-message.ts'],priorEvidenceReused:{userNameTooLong:'T026 TP-012-03 retest PASS_FOCAL_QA; no retest',autoScroll:'T027 auto-scroll post-fix retest PASS_FOCAL_QA; no query repeated'},stages:[]};
let persisted=false,operation=null,pageRef=null,cancelAttempted=false;
const persist=async()=>{await mkdir(restricted,{recursive:true});await writeFile(output,JSON.stringify(safe,null,2)+'\n',persisted?{}:{flag:'wx'});persisted=true;};
const waitResponse=(page,path)=>page.waitForResponse(r=>r.request().method()==='POST'&&samePathname(new URL(r.url()).pathname,path),{timeout:25000});
const body=async r=>{try{return await r.json()}catch{return null}};
const snapshot=page=>page.evaluate(()=>{const c=window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));const s=c?.userRegistration?.snapshot?.();return s?{operationId:s.operationId,conversationId:s.conversationId,viewId:s.viewId,revision:s.revision,status:s.status,currentStep:s.currentStep}:null;});
const metrics=page=>page.evaluate(()=>{const chat=document.querySelector('.ai-chat');const footer=document.querySelector('.ai-chat')?.parentElement?.querySelector('.card-footer');const input=document.querySelector('input[name="question"]');const cancel=[...document.querySelectorAll('button')].find(x=>x.textContent?.trim()==='Cancelar');const turns=chat?[...chat.querySelectorAll('.ai-msg')]:[];const last=turns.at(-1);const cr=chat?.getBoundingClientRect(),lr=last?.getBoundingClientRect(),fr=footer?.getBoundingClientRect(),ir=input?.getBoundingClientRect(),br=cancel?.getBoundingClientRect();const active=document.activeElement;return{viewport:{width:innerWidth,height:innerHeight},chat:chat&&cr?{clientHeight:chat.clientHeight,scrollHeight:chat.scrollHeight,scrollTop:chat.scrollTop,maxScroll:Math.max(0,chat.scrollHeight-chat.clientHeight),bottomGap:Math.max(0,chat.scrollHeight-chat.clientHeight-chat.scrollTop),overflowY:getComputedStyle(chat).overflowY}:null,lastTurn:lr&&cr?{visible:lr.bottom>cr.top&&lr.top<cr.bottom,tailVisible:lr.bottom<=cr.bottom+1,bottom:Math.round(lr.bottom),chatBottom:Math.round(cr.bottom)}:null,composer:fr?{visible:fr.bottom>0&&fr.top<innerHeight,withinViewport:fr.top>=0&&fr.bottom<=innerHeight+1,top:Math.round(fr.top),bottom:Math.round(fr.bottom)}:null,input:ir?{visible:ir.bottom>0&&ir.top<innerHeight,withinViewport:ir.top>=0&&ir.bottom<=innerHeight+1,ariaLabel:input.getAttribute('aria-label'),focused:active===input,focusVisible:active===input&&input.matches(':focus-visible'),top:Math.round(ir.top),bottom:Math.round(ir.bottom)}:null,cancel:br?{visible:br.bottom>0&&br.top<innerHeight,withinViewport:br.top>=0&&br.bottom<=innerHeight+1,focused:active===cancel,focusVisible:active===cancel&&cancel.matches(':focus-visible')}:null,lastTurnTextLength:last?.textContent?.trim().length??0};});
const focusedElement=page=>page.evaluate(()=>{const e=document.activeElement;if(!e)return null;return{tag:e.tagName,ariaLabel:e.getAttribute('aria-label'),text:(e.textContent??'').trim().slice(0,60),placeholder:e.getAttribute('placeholder'),focusVisible:e.matches(':focus-visible'),cancel:e.tagName==='BUTTON'&&e.textContent?.trim()==='Cancelar',composer:e instanceof HTMLInputElement&&e.name==='question'};});
const correlationMatches=(a,b)=>!!a&&!!b&&a.operationId?.toLowerCase()===b.operationId?.toLowerCase()&&a.conversationId?.toLowerCase()===b.conversationId?.toLowerCase()&&a.viewId?.toLowerCase()===b.viewId?.toLowerCase();

async function cancelExact(){
 if(!operation||cancelAttempted||!pageRef)return;
 const current=await snapshot(pageRef);
 if(!correlationMatches(operation,current)||current?.status!=='PENDING'){safe.cancel={attempted:false,reason:'NO_MATCHING_PENDING_OPERATION'};await persist();return;}
 const button=pageRef.getByRole('button',{name:'Cancelar',exact:true});
 if(!await button.isVisible().catch(()=>false)){safe.cancel={attempted:false,reason:'CANCEL_NOT_VISIBLE'};await persist();return;}
 cancelAttempted=true;const responsePromise=waitResponse(pageRef,paths.cancel).catch(()=>null);await button.click();const response=await responsePromise;const result=await body(response);
 safe.cancel={http:response?.status()??null,status:result?.status??result?.Status??null,operationMatches:correlationMatches(operation,result)};safe.stages.push('CANCEL_ATTEMPTED_ONCE');await persist();
}

try{
 await persist();
 await runLocalQaCase({alias:'A-CHAT',allowedEndpoints:[`POST ${paths.open}`,`POST ${paths.cancel}`,'POST /api/Auth/login','GET /api/Auth/my-screens','POST /api/Auth/logout']},async(page,session)=>{
  pageRef=page;safe.session={authentication:session.authentication,loginStatus:session.loginStatus,formHttpStatus:session.formHttpStatus};
  await page.setViewportSize({width:1440,height:900});await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});await page.getByText('Asistente MarVirtualAI').waitFor({timeout:20000});
  const input=page.locator('input[name="question"]');const openPromise=waitResponse(page,paths.open);await input.fill('Da de alta un usuario');await page.locator('form').last().getByRole('button').last().click();const openResponse=await openPromise;const opened=await body(openResponse);
  await page.getByRole('heading',{name:'Capturando usuario'}).waitFor({timeout:20000});await page.getByText('¿Cuál es el correo del usuario?',{exact:true}).first().waitFor({timeout:20000});
  operation={operationId:opened?.operationId,conversationId:opened?.conversationId,viewId:opened?.viewId,revision:opened?.revision};const openedState=await snapshot(page);
  if(openResponse.status()!==200||!guid(operation.operationId)||!guid(operation.conversationId)||!guid(operation.viewId)||opened?.status!=='PENDING'||opened?.currentStep!=='EMAIL'||!correlationMatches(operation,openedState))throw new Error('OPEN_NOT_CORRELATED_PENDING_EMAIL');
  safe.state='OPEN_PENDING_EMAIL';safe.open={http:openResponse.status(),status:opened.status,currentStep:opened.currentStep,correlation:operation};safe.stages.push('OPEN_PENDING_EMAIL');await persist();
  await page.waitForTimeout(250);safe.desktop=await metrics(page);safe.promptVisibleAtDesktop=await page.getByText('¿Cuál es el correo del usuario?',{exact:true}).first().isVisible().catch(()=>false);await page.locator('section[aria-label="Asistente MarVirtualAI"]').screenshot({path:screenshots.desktop});
  // Keyboard navigation reaches the real Cancel control and then the composer without activation.
  await page.evaluate(()=>document.activeElement?.blur());let cancelTab=null,composerTab=null;const tabTrace=[];
  for(let i=0;i<90;i++){await page.keyboard.press('Tab');const f=await focusedElement(page);if(f)tabTrace.push(f.cancel?'Cancelar':f.composer?'Composer':f.ariaLabel??f.placeholder??f.tag);if(f?.cancel){cancelTab={index:i+1,focusVisible:f.focusVisible};break;}}
  for(let i=0;i<90&&!composerTab;i++){await page.keyboard.press('Tab');const f=await focusedElement(page);if(f?.composer)composerTab={focusVisible:f.focusVisible};}
  safe.keyboard={reachedCancel:!!cancelTab,cancel:cancelTab,reachedComposer:!!composerTab,composer:composerTab,visitedCount:tabTrace.length,trace:tabTrace.slice(-20)};
  await page.setViewportSize({width:390,height:844});await page.waitForTimeout(350);safe.mobile=await metrics(page);await page.locator('section[aria-label="Asistente MarVirtualAI"]').screenshot({path:screenshots.mobile});
  const afterResizeFocus=await focusedElement(page);safe.mobile.focusAfterKeyboardNavigation={isCancel:afterResizeFocus?.cancel??false,isComposer:afterResizeFocus?.composer??false,focusVisible:afterResizeFocus?.focusVisible??false};
  safe.promptVisibleAtMobile=await page.getByText('¿Cuál es el correo del usuario?',{exact:true}).first().isVisible().catch(()=>false);
  await cancelExact();
  safe.state=safe.cancel?.http===200&&safe.cancel.status==='CANCELLED'&&safe.cancel.operationMatches&&safe.promptVisibleAtDesktop&&safe.promptVisibleAtMobile&&safe.keyboard.reachedCancel&&safe.keyboard.reachedComposer&&safe.desktop?.composer?.visible&&safe.mobile?.composer?.visible&&safe.desktop?.lastTurn?.tailVisible&&safe.mobile?.lastTurn?.tailVisible?'PASS_FOCAL_QA':'PARTIAL';
 });
}catch(error){safe.error=String(error?.message??error).replace(/[^A-Z0-9_:-]/giu,'_').slice(0,120);if(safe.state==='CLAIMED_NO_OPEN')safe.state='BLOCKED_BEFORE_OPEN';else if(safe.state!=='PASS_FOCAL_QA')safe.state='PARTIAL';}
finally{if(operation&&!cancelAttempted)try{await cancelExact();}catch{}}
safe.screenshots={desktop:'evidence/qa/T027-capture-keyboard-desktop-1440x900.png',mobile:'evidence/qa/T027-capture-keyboard-mobile-390x844.png'};safe.finishedAt=new Date().toISOString();await persist();
const bytes=await readFile(output);const hashes={receipt:createHash('sha256').update(bytes).digest('hex').toUpperCase()};for(const [k,p]of Object.entries(screenshots))hashes[k]=createHash('sha256').update(await readFile(p)).digest('hex').toUpperCase();
console.log(JSON.stringify({state:safe.state,session:safe.session,open:safe.open?{http:safe.open.http,status:safe.open.status,currentStep:safe.open.currentStep}:null,desktop:safe.desktop,mobile:safe.mobile,keyboard:safe.keyboard,promptVisible:{desktop:safe.promptVisibleAtDesktop,mobile:safe.promptVisibleAtMobile},cancel:safe.cancel,stages:safe.stages,screenshots:safe.screenshots,hashes,error:safe.error??null}));
