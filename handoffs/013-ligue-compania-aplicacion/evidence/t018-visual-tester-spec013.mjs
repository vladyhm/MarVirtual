import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const here=dirname(fileURLToPath(import.meta.url));
const attempt=process.env.SPEC013_ATTEMPT??'attempt02';
const reportPath=resolve(here,`T018-visual-${attempt}.json`);
const result={caseId:'TP-013-09',producer:'Tester',state:'NOT_RUN',url:'http://localhost:4200/administracion-accesos',observations:[]};
const allowedEndpoints=['GET /api/RAG-MarVirtual/catalog/summary','POST /api/RAG-MarVirtual/conversations/list','POST /api/RAG-MarVirtual/context/clear'];
const rgb=value=>{const s=String(value??'').replace('#','').trim();if(!/^[0-9a-f]{6}$/i.test(s))return null;return `rgb(${s.match(/.{2}/g).map(v=>parseInt(v,16)).join(', ')})`;};
try{
 const session=await runLocalQaCase({alias:'A-CHAT',allowedEndpoints},async page=>{
  await page.goto(result.url,{waitUntil:'domcontentloaded'});
  await page.getByRole('heading',{name:'Asistente para acceso a los sistemas'}).waitFor();
  await page.waitForLoadState('networkidle',{timeout:10000}).catch(()=>undefined);
  await page.evaluate(()=>document.fonts.ready);
  await mkdir(resolve(here,'screenshots'),{recursive:true});
  for(const viewport of [{name:'desktop',width:1440,height:900},{name:'mobile',width:390,height:844}]){
   await page.setViewportSize({width:viewport.width,height:viewport.height});
   const idle=page.getByRole('button',{name:'Vincular compañía con aplicación'});
   await idle.waitFor({state:'visible'});await page.keyboard.press('Tab');await idle.focus();
   const before=await idle.evaluate(el=>{const s=getComputedStyle(el),r=el.getBoundingClientRect(),c=el.closest('.entity-card').getBoundingClientRect();return{width:r.width,height:r.height,bg:s.backgroundColor,color:s.color,font:s.fontFamily,fontSize:s.fontSize,outline:s.outlineStyle,outlineWidth:s.outlineWidth,focus:el.matches(':focus-visible'),centerX:r.left+r.width/2,centerY:r.top+r.height/2,companyRight:c.right,companyY:c.top+c.height/2};});
   await page.keyboard.press('Enter');await page.getByRole('heading',{name:'Capturando vínculo'}).waitFor();
   const active=page.getByRole('button',{name:'Vinculando compañía y aplicación'});await active.waitFor();
   const after=await active.evaluate(el=>{const s=getComputedStyle(el),r=el.getBoundingClientRect(),c=el.closest('.entity-card').getBoundingClientRect(),root=getComputedStyle(document.documentElement);return{className:el.className,width:r.width,height:r.height,bg:s.backgroundColor,color:s.color,font:s.fontFamily,fontSize:s.fontSize,centerX:r.left+r.width/2,centerY:r.top+r.height/2,companyRight:c.right,companyY:c.top+c.height/2,warning:root.getPropertyValue('--bs-warning').trim(),navy:root.getPropertyValue('--faro-navy').trim()};});
   const alert=page.getByRole('alert').first();await alert.waitFor({state:'visible'});
   const info=await alert.evaluate(el=>{const s=getComputedStyle(el),surface=el.closest('.company-registration-visual-surface'),t=surface?getComputedStyle(surface):null;return{className:el.className,bg:s.backgroundColor,color:s.color,info:t?.getPropertyValue('--info').trim(),surface:t?.getPropertyValue('--info-transparent').trim(),text:el.innerText};});
   const pass=before.focus&&before.outline==='solid'&&parseFloat(before.outlineWidth)>=2&&before.width===after.width&&before.height===after.height&&Math.abs(before.centerX-before.companyRight)<=1&&Math.abs(after.centerX-after.companyRight)<=1&&Math.abs(before.centerY-before.companyY)<=1&&Math.abs(after.centerY-after.companyY)<=1&&after.bg===rgb(after.warning)&&after.color===rgb(after.navy)&&after.className.includes('bg-warning')&&info.className.includes('alert-info')&&info.bg===rgb(info.surface)&&info.color===rgb(info.info);
   result.observations.push({viewport,pass,before,after,info});
   await page.screenshot({path:resolve(here,'screenshots',`T018-visual-${attempt}-${viewport.name}.png`),fullPage:true});
   await page.getByRole('button',{name:'Cancelar',exact:true}).click();
   await page.getByRole('heading',{name:'Capturando vínculo'}).waitFor({state:'detached'});
  }
  return{routePath:new URL(page.url()).pathname};
 });
 result.authentication=session.authentication;result.authorization=session.authorization;result.cleanup=session.cleanup;
 result.state=result.observations.length===2&&result.observations.every(x=>x.pass)?'PASS_QA_FOCAL':'FAIL_QA';
}catch(e){result.state='FAIL_QA';result.failureCode=String(e?.message??'VISUAL_FAILED').replace(/[^A-Z0-9_:-]/gi,'_').slice(0,100);}
result.completedAt=new Date().toISOString();await writeFile(reportPath,`${JSON.stringify(result,null,2)}\n`,{flag:'wx'});
console.log(JSON.stringify({state:result.state,caseId:result.caseId,viewports:result.observations.map(x=>x.viewport.name),pass:result.observations.map(x=>x.pass),reportPath}));
if(result.state!=='PASS_QA_FOCAL')process.exitCode=1;
