import { writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../../..');
const evidence=resolve(root,'handoffs/011-alta-rol-guiada/evidence');
const allowedEndpoints=[
 'POST /api/RAG-MarVirtual/application-selector/v1/search',
 'POST /api/RAG-MarVirtual/role-registration/v1/open',
 'POST /api/RAG-MarVirtual/role-registration/v1/capture',
 'POST /api/RAG-MarVirtual/role-registration/v1/cancel',
];
const result=await runLocalQaCase({alias:'A-CHAT',allowedEndpoints},async(page,session)=>{
 await page.setViewportSize({width:1440,height:900});
 await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded',timeout:20000});
 await page.getByRole('button',{name:'Dar de alta un rol'}).click();
 const aside=page.getByRole('complementary',{name:'Captura de rol'});
 await aside.waitFor({state:'visible',timeout:15000});
 const input=page.locator('.ai-main-card input[name="question"]');
 const namePrompt=aside.getByText('¿Cuál es el nombre del rol?',{exact:true}).first();
 if(!await namePrompt.isVisible().catch(()=>false)){
  await page.locator('input[name="question"][placeholder="¿En qué aplicación? Escribe para buscar y selecciona una coincidencia."]').waitFor({state:'visible',timeout:15000});
  await input.fill('1111'); await page.locator('.ai-main-card button[type="submit"]').click();
  await namePrompt.waitFor({state:'visible',timeout:15000});
 }
 await input.fill('SPEC011QA_VISUAL_REVIEW'); await page.locator('.ai-main-card button[type="submit"]').click();
 await aside.getByText('¿Qué descripción tendrá? (Opcional)',{exact:true}).first().waitFor({state:'visible',timeout:15000});
 await input.fill('Revisión visual de resumen, chat y composer.'); await page.locator('.ai-main-card button[type="submit"]').click();
 const summary=page.locator('section[aria-label="Resumen del rol"]');
 await summary.waitFor({state:'visible',timeout:15000});
 const readStyles=async()=>page.evaluate(()=>{
  const by=(selector)=>{
   const e=document.querySelector(selector);
   if(!e)return null;
   const c=getComputedStyle(e),r=e.getBoundingClientRect();
   return {tag:e.tagName,className:typeof e.className==='string'?e.className:'',color:c.color,backgroundColor:c.backgroundColor,borderColor:c.borderColor,borderRadius:c.borderRadius,fontFamily:c.fontFamily,fontSize:c.fontSize,fontWeight:c.fontWeight,lineHeight:c.lineHeight,boxShadow:c.boxShadow,display:c.display,position:c.position,rect:{x:Math.round(r.x),y:Math.round(r.y),width:Math.round(r.width),height:Math.round(r.height)}};
  };
  return {viewport:{width:innerWidth,height:innerHeight},summary:by('section[aria-label="Resumen del rol"]'),chat:by('.ai-main-card .ai-chat'),composer:by('.ai-main-card form'),composerInput:by('.ai-main-card input[name="question"]'),sendButton:by('.ai-main-card button[type="submit"]'),headerAlert:by('.ai-main-card [role="alert"]'),timeline:by('aside[aria-label="Captura de rol"] .company-guided-capture')};
 });
 const desktop=await readStyles();
 await page.screenshot({path:resolve(evidence,'T021-review-1440.png'),fullPage:false});
 await page.setViewportSize({width:390,height:844}); await page.waitForTimeout(250);
 const mobile=await readStyles();
 await page.screenshot({path:resolve(evidence,'T021-review-390.png'),fullPage:false});
 const summaryText=(await summary.innerText()).replace(/\s+/gu,' ').trim();
 const composerVisible=await input.isVisible();
 const composerButtonVisible=await page.locator('.ai-main-card button[type="submit"]').isVisible();
 await aside.getByRole('button',{name:'Cancelar'}).click();
 await aside.waitFor({state:'hidden',timeout:15000});
 return {session,summaryText,desktop,mobile,composerVisible,composerButtonVisible,cancelled:true};
});
const safe={dateUtc:new Date().toISOString(),caseId:'TP-011-11-REVIEW',candidateSha256:'1020A11528F0B41D9570D1E0AEC93125A625D6160969D4D5AB9E2C6169B1E93D',loginStatus:result.session.loginStatus,authentication:result.session.authentication,summaryMatched:result.summaryText.includes('SPEC011QA_VISUAL_REVIEW')&&result.summaryText.includes('Revisión visual de resumen, chat y composer.'),summaryText:result.summaryText,desktop:result.desktop,mobile:result.mobile,composerVisible:result.composerVisible,composerButtonVisible:result.composerButtonVisible,cancelledBeforeSave:result.cancelled,cleanup:result.session.cleanup};
await writeFile(resolve(evidence,'T021-review-styles.json'),JSON.stringify(safe,null,2)+'\n',{flag:'wx'});
process.stdout.write(`T021_REVIEW=${safe.summaryMatched?'PASS':'FAIL'} COMPOSER=${safe.composerVisible}/${safe.composerButtonVisible} CANCELLED=${safe.cancelledBeforeSave} LOGIN=${safe.loginStatus} CLEANUP=${safe.cleanup.contextClearStatus}/${safe.cleanup.logoutStatus} BROWSER_CLOSED=${safe.cleanup.browserClosed}\n`);
