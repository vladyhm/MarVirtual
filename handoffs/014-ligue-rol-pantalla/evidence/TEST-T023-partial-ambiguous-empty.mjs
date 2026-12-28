import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const root=resolve('handoffs/014-ligue-rol-pantalla/evidence'),base='/api/RAG-MarVirtual/role-screen-link/v1',requests=[];
const allowedEndpoints=['GET /api/RAG-MarVirtual/catalog/summary',...['roles/search','screens/search','status'].map(p=>`POST ${base}/${p}`)];
const result=await runLocalQaCase({alias:'A-CHAT',headless:true,allowedEndpoints},async page=>{
 page.on('response',async r=>{const p=new URL(r.url()).pathname.toLowerCase();if(!p.startsWith(base.toLowerCase()))return;const x={path:p.slice(base.length),status:r.status()};try{const b=await r.json();x.count=Array.isArray(b.items)?b.items.length:null;x.state=b.state??null;}catch{}requests.push(x)});
 await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});
 await page.getByRole('button',{name:'Vincular rol con pantalla'}).click();
 const input=page.locator('input[name="question"]'),submit=page.locator('form button[type="submit"]');
 await page.waitForFunction(()=>document.querySelector('form button[type="submit"]')?.getAttribute('aria-label')==='Buscar rol',{timeout:12000});
 const rolePrompt=await submit.getAttribute('aria-label')==='Buscar rol';
 const search=async(query,path)=>{await input.fill(query);const expected=`${base}/${path}`.toLowerCase();const response=page.waitForResponse(r=>new URL(r.url()).pathname.toLowerCase()===expected,{timeout:25000});await submit.click();const r=await response;await page.waitForTimeout(300);return r.status()};
 const emptyRoleHttp=await search('SPEC014_NO_MATCH_8C21A4','roles/search');
 const emptyRoleAlert=(await page.getByRole('alert').allTextContents()).map(t=>t.trim()).find(t=>/no hay roles elegibles coincidentes/i.test(t))??null;
 const emptyRoleOptions=await page.getByRole('region',{name:'Roles encontrados'}).getByRole('button').count().catch(()=>0);
 const ambiguousHttp=await search('Admin','roles/search');
 const ambiguousButtons=page.getByRole('region',{name:'Roles encontrados'}).getByRole('button');
 const ambiguousCount=await ambiguousButtons.count();
 let partialRoleOnly=false,screenPrompt=false,emptyScreenHttp=null,emptyScreenAlert=null,emptyScreenOptions=null;
 if(ambiguousCount>1){await ambiguousButtons.first().click();await page.waitForFunction(()=>document.querySelector('form button[type="submit"]')?.getAttribute('aria-label')==='Buscar pantalla',{timeout:12000});screenPrompt=await submit.getAttribute('aria-label')==='Buscar pantalla';partialRoleOnly=await page.getByText('Pendiente').count()>=1;emptyScreenHttp=await search('SPEC014_NO_SCREEN_8C21A4','screens/search');emptyScreenAlert=(await page.getByRole('alert').allTextContents()).map(t=>t.trim()).find(t=>/no hay pantallas activas coincidentes/i.test(t))??null;emptyScreenOptions=await page.getByRole('region',{name:'Pantallas encontradas'}).getByRole('button').count().catch(()=>0);}
 await page.getByRole('button',{name:'Cancelar'}).click();
 return {case:'TP-014-03 partial, ambiguous, empty searches',rolePrompt,emptyRoleHttp,emptyRoleAlert,emptyRoleOptions,ambiguousHttp,ambiguousCount,partialRoleOnly,screenPrompt,emptyScreenHttp,emptyScreenAlert,emptyScreenOptions,requests,saveRequests:requests.filter(x=>x.path==='/save')};
});
const record={spec:'014',testerIndependent:true,environment:'Faro DEV localhost:4200 -> API proxy/tunnel',...result,completedAt:new Date().toISOString(),businessWrites:0,secretValuesRecorded:false};
await writeFile(resolve(root,'TEST-T023-partial-ambiguous-empty-result-r4.json'),`${JSON.stringify(record,null,2)}\n`,{flag:'wx'});process.stdout.write(`${JSON.stringify(record)}\n`);
if(!record.rolePrompt||record.emptyRoleHttp!==200||record.emptyRoleOptions!==0||record.ambiguousHttp!==200||record.ambiguousCount<2||!record.screenPrompt||record.emptyScreenHttp!==200||record.emptyScreenOptions!==0||record.saveRequests.length)process.exitCode=1;
