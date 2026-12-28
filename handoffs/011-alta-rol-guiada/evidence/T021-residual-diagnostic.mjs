import { writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'../../..');
const evidence=resolve(root,'handoffs/011-alta-rol-guiada/evidence');
const api='/api/RAG-MarVirtual';
const allowedEndpoints=['application-selector/v1/search','screen-registration/v1/open','screen-registration/v1/capture','screen-registration/v1/cancel','role-registration/v1/open','role-registration/v1/capture','role-registration/v1/cancel'].map(x=>`POST ${api}/${x}`);
const inputSel='.ai-main-card input[name="question"]';
const submitSel='.ai-main-card button[type="submit"]';
const output={dateUtc:new Date().toISOString(),caseId:'TP-011-11-RESIDUAL',candidateSha256:'1020A11528F0B41D9570D1E0AEC93125A625D6160969D4D5AB9E2C6169B1E93D',confirmCalled:false,flows:[],negativeState:null,focusMobile:null,submitSuccess:'NOT_RUN_NO_SAVE_ALLOWED'};

const result=await runLocalQaCase({alias:'A-CHAT',allowedEndpoints},async(page,session)=>{
 await page.setViewportSize({width:1440,height:900});
 await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded',timeout:20000});
 const flow=async(kind)=>{
  const role=kind==='role';
  const trigger=role?'Dar de alta un rol':'Dar de alta una pantalla';
  const asideName=role?'Captura de rol':'Captura de pantalla';
  const capName=role?'Capturar dato del rol':'Capturar dato de pantalla';
  const app=role?'role-registration':'screen-registration';
  const aside=page.getByRole('complementary',{name:asideName});
  await page.getByRole('button',{name:trigger}).click(); await aside.waitFor({state:'visible',timeout:15000});
  let prompt=role?'¿Cuál es el nombre del rol?':'¿Cuál es el código de la pantalla?';
  if(!await aside.getByText(prompt,{exact:true}).first().isVisible().catch(()=>false)){
   await page.locator(inputSel).fill('1111'); await page.getByRole('button',{name:'Buscar aplicación'}).click();
   const option=aside.getByRole('button',{name:'11 (1111)',exact:true}); await option.waitFor({state:'visible',timeout:15000}); await option.click();
   await aside.getByText(prompt,{exact:true}).first().waitFor({state:'visible',timeout:15000});
  }
  const send=async value=>{await page.locator(inputSel).fill(value);await page.getByRole('button',{name:capName}).click();};
  if(role){
   await send('SPEC011QA_VISUAL_RESIDUAL');
   await aside.getByText('¿Qué descripción tendrá? (Opcional)',{exact:true}).first().waitFor({state:'visible',timeout:15000});
   await send('Revisión visual sin guardar.');
  } else {
   await send('SPEC011QA_VISUAL_SCREEN');
   await aside.getByText('¿Cuál es la ruta de la pantalla?',{exact:true}).first().waitFor({state:'visible',timeout:15000});
   await send('/spec011/qa-visual');
   await aside.getByText('¿Qué título tendrá la pantalla?',{exact:true}).first().waitFor({state:'visible',timeout:15000});
   await send('Revisión visual sin guardar');
  }
  const summary=page.locator(`section[aria-label="Resumen del ${role?'rol':'pantalla'}"]`); await summary.waitFor({state:'visible',timeout:15000});
  const styles=await page.evaluate(()=>{
   const read=s=>{const e=document.querySelector(s);if(!e)return null;const c=getComputedStyle(e),r=e.getBoundingClientRect();return{color:c.color,bg:c.backgroundColor,border:c.borderColor,radius:c.borderRadius,font:c.fontFamily,size:c.fontSize,weight:c.fontWeight,line:c.lineHeight,shadow:c.boxShadow,classes:typeof e.className==='string'?e.className:'',rect:{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}}};
   return{summary:read('section[aria-label^="Resumen de"]'),chat:read('.ai-main-card .ai-chat'),composer:read('.ai-main-card form'),input:read('.ai-main-card input[name="question"]'),alert:read('.ai-main-card [role="alert"]'),timeline:read('aside .company-guided-capture')};
  });
  const text=(await summary.innerText()).replace(/\s+/gu,' ').trim();
  const flowResult={kind,reviewVisible:true,summaryHasSynthetic:text.includes('SPEC011QA_VISUAL_'),styles, cancelled:false};
  await aside.getByRole('button',{name:'Cancelar',exact:true}).click(); await aside.waitFor({state:'hidden',timeout:15000}); flowResult.cancelled=true;
  output.flows.push(flowResult);
 };
 await flow('screen'); await flow('role');
 // Invalid input is isolated to this disposable operation and cancelled without saving.
 await page.getByRole('button',{name:'Dar de alta un rol'}).click();
 const aside=page.getByRole('complementary',{name:'Captura de rol'}); await aside.waitFor({state:'visible',timeout:15000});
 const namePrompt=aside.getByText('¿Cuál es el nombre del rol?',{exact:true}).first();
 if(!await namePrompt.isVisible().catch(()=>false)){await page.locator(inputSel).fill('1111');await page.getByRole('button',{name:'Buscar aplicación'}).click();await aside.getByRole('button',{name:'11 (1111)',exact:true}).click();await namePrompt.waitFor({state:'visible',timeout:15000});}
 await page.locator(inputSel).fill('R'.repeat(51)); await page.getByRole('button',{name:'Capturar dato del rol'}).click();
 await page.waitForTimeout(300);
 const errorSnapshot=await page.evaluate(()=>({text:(document.querySelector('.ai-main-card .ai-chat')?.innerText||'').slice(-1200),alerts:[...document.querySelectorAll('[role="alert"]')].map(e=>e.innerText).filter(Boolean),fieldError:[...document.querySelectorAll('[aria-invalid="true"]')].length}));
 output.negativeState={submitted51Chars:true,visibleError:!!(errorSnapshot.alerts.length||/50|largo|caracter|longitud|válid/iu.test(errorSnapshot.text)),errorSnapshot};
 // REVIEW focus and scroll geometry on mobile; no confirm/save.
 await page.locator(inputSel).fill('SPEC011QA_VISUAL_FOCUS'); await page.getByRole('button',{name:'Capturar dato del rol'}).click();
 await page.getByText('¿Qué descripción tendrá? (Opcional)',{exact:true}).first().waitFor({state:'visible',timeout:15000});
 await page.locator(inputSel).fill('Revisión de foco sin guardar.'); await page.getByRole('button',{name:'Capturar dato del rol'}).click();
 await page.locator('section[aria-label="Resumen del rol"]').waitFor({state:'visible',timeout:15000});
 await page.setViewportSize({width:390,height:844});
 const composer=page.locator(inputSel); await composer.scrollIntoViewIfNeeded(); await composer.focus();
 output.focusMobile=await page.evaluate(()=>{const e=document.querySelector('.ai-main-card input[name="question"]');const r=e?.getBoundingClientRect();return{active:e===document.activeElement,focusVisible:e?.matches(':focus-visible')??false,rect:r?{top:Math.round(r.top),bottom:Math.round(r.bottom),height:Math.round(r.height)}:null,viewport:{width:innerWidth,height:innerHeight},intersectsViewport:!!r&&r.bottom>0&&r.top<innerHeight,chatScrollTop:document.querySelector('.ai-main-card .ai-chat')?.scrollTop??null};});
 const roleAside=page.getByRole('complementary',{name:'Captura de rol'}); await roleAside.getByRole('button',{name:'Cancelar',exact:true}).click(); await roleAside.waitFor({state:'hidden',timeout:15000});
 output.session=session;
});
const safe={dateUtc:output.dateUtc,caseId:output.caseId,candidateSha256:output.candidateSha256,confirmCalled:false,flows:output.flows,negativeState:output.negativeState,focusMobile:output.focusMobile,submitSuccess:output.submitSuccess,authentication:result.session.authentication,loginStatus:result.session.loginStatus,cleanup:result.session.cleanup};
await writeFile(resolve(evidence,'T021-residual-diagnostic.json'),JSON.stringify(safe,null,2)+'\n',{flag:'wx'});
process.stdout.write(`T021_RESIDUAL flows=${safe.flows.map(f=>`${f.kind}:${f.reviewVisible&&f.cancelled?'REVIEW_CANCELLED':'INCOMPLETE'}`).join(',')} ERROR=${safe.negativeState?.visibleError?'VISIBLE':'NOT_VISIBLE'} FOCUS=${safe.focusMobile?.active}/${safe.focusMobile?.focusVisible} SCROLL=${safe.focusMobile?.intersectsViewport} SAVE=${safe.confirmCalled} CLEANUP=${safe.cleanup.contextClearStatus}/${safe.cleanup.logoutStatus}\n`);
