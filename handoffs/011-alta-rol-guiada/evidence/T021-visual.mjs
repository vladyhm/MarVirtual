import { writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../../..');
const evidence=resolve(root,'handoffs/011-alta-rol-guiada/evidence');
const allowedEndpoints=[
 'POST /api/RAG-MarVirtual/application-selector/v1/search',
 'POST /api/RAG-MarVirtual/screen-registration/v1/open',
 'POST /api/RAG-MarVirtual/screen-registration/v1/capture',
 'POST /api/RAG-MarVirtual/screen-registration/v1/cancel',
 'POST /api/RAG-MarVirtual/role-registration/v1/open',
 'POST /api/RAG-MarVirtual/role-registration/v1/capture',
 'POST /api/RAG-MarVirtual/role-registration/v1/cancel',
];
const result=await runLocalQaCase({alias:'A-CHAT',allowedEndpoints},async(page,session)=>{
 const captures=[];
 await page.setViewportSize({width:1440,height:900});
 await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded',timeout:20000});
 async function capture(flow,desktopName,mobileName,triggerName,asideName){
  await page.getByRole('button',{name:triggerName}).click();
  const aside=page.getByRole('complementary',{name:asideName});
  await aside.waitFor({state:'visible',timeout:15000});
  const prompt=page.locator('.ai-main-card input[name="question"]');
  const statePrompt=flow==='screen'?'¿En qué aplicación? Escribe para buscar y selecciona una coincidencia.':'¿En qué aplicación? Escribe para buscar y selecciona una coincidencia.';
  if(await page.locator(`input[name="question"][placeholder="${statePrompt}"]`).isVisible().catch(()=>false)){
   await prompt.fill('1111'); await page.locator('.ai-main-card button[type="submit"]').click();
   const option=aside.getByRole('button',{name:'11 (1111)',exact:true});
   if(await option.isVisible().catch(()=>false)) await option.click();
  }
  await page.waitForTimeout(300);
  const desktop=await aside.screenshot({path:resolve(evidence,desktopName)});
  await page.setViewportSize({width:390,height:844}); await page.waitForTimeout(250);
  await aside.screenshot({path:resolve(evidence,mobileName)});
  captures.push({flow,desktop:desktopName,mobile:mobileName,viewportDesktop:'1440x900',viewportMobile:'390x844',panelVisible:await aside.isVisible()});
  await aside.getByRole('button',{name:'Cancelar'}).click();
  await aside.waitFor({state:'hidden',timeout:15000});
 }
 await capture('screen','T021-screen-1440.png','T021-screen-390.png','Dar de alta una pantalla','Captura de pantalla');
 await page.setViewportSize({width:1440,height:900});
 await capture('role','T021-role-1440.png','T021-role-390.png','Dar de alta un rol','Captura de rol');
 return {session,captures};
});
const safe={dateUtc:new Date().toISOString(),caseId:'TP-011-11',candidateSha256:'1020A11528F0B41D9570D1E0AEC93125A625D6160969D4D5AB9E2C6169B1E93D',authentication:result.session.authentication,loginStatus:result.session.loginStatus,captures:result.captures,cancelledBoth:true,cleanup:result.session.cleanup};
await writeFile(resolve(evidence,'T021-visual.json'),JSON.stringify(safe,null,2)+'\n',{flag:'wx'});
process.stdout.write(`T021_VISUAL=${safe.captures.length===2?'CAPTURED':'INCOMPLETE'} LOGIN=${safe.loginStatus} CANCELLED=${safe.cancelledBoth} CLEANUP=${safe.cleanup.contextClearStatus}/${safe.cleanup.logoutStatus} BROWSER_CLOSED=${safe.cleanup.browserClosed}\n`);
