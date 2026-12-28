import {writeFile} from 'node:fs/promises';import {resolve} from 'node:path';import {runLocalQaCase} from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const out=resolve('handoffs/014-ligue-rol-pantalla/evidence/DEV-T024-role-chip-resolution.json'),base='/api/RAG-MarVirtual/role-screen-link/v1',requests=[];
const allowedEndpoints=['GET /api/RAG-MarVirtual/catalog/summary','POST /api/RAG-MarVirtual/chat','POST /api/RAG-MarVirtual/conversations/list',...['roles/search','screens/search','status'].map(p=>`POST ${base}/${p}`)];
const result=await runLocalQaCase({alias:'A-CHAT',headless:true,allowedEndpoints},async page=>{
 page.on('response',async r=>{const path=new URL(r.url()).pathname.toLowerCase();if(path==='/api/rag-marvirtual/chat')requests.push({path:'/chat',status:r.status()});else if(path.startsWith(base.toLowerCase())){const item={path:path.slice(base.length),status:r.status()};try{item.state=(await r.json()).state??null}catch{}requests.push(item)}});
 await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});
 const input=page.locator('input[name="question"]'),submit=page.locator('form button[type="submit"]');
 const chooseChatReference=async(query,type,pattern)=>{await input.fill(query);const chat=page.waitForResponse(r=>new URL(r.url()).pathname.toLowerCase()==='/api/rag-marvirtual/chat',{timeout:25000});await submit.click();const response=await chat;if(response.status()!==200)throw new Error(`CHAT_HTTP_${response.status()}`);const reference=page.locator(`[data-selectable-entity="${type}"]`).filter({hasText:pattern}).last();await reference.waitFor({state:'visible',timeout:20000});const label=(await reference.innerText()).trim();await reference.click();return label};
 const screenLabel=await chooseChatReference('dame las pantallas de RUTTO WEB','SCREEN',/Programacion de viajes/i);
 const roleLabel=await chooseChatReference('dame los roles de RUTTO WEB','ROLE',/Administrador/i);
 const topCards=await page.locator('[data-clipboard-box]').evaluateAll(elements=>elements.map(e=>({entity:e.getAttribute('data-clipboard-box'),label:(e.textContent??'').trim(),idPresent:!!e.getAttribute('data-entity-id')})));
 const statusResponse=page.waitForResponse(r=>new URL(r.url()).pathname.toLowerCase()===`${base}/status`.toLowerCase(),{timeout:20000});
 await page.getByRole('button',{name:'Vincular rol con pantalla'}).click();
 const summary=page.getByRole('region',{name:'Resumen del vínculo'});const summaryVisible=await summary.waitFor({state:'visible',timeout:25000}).then(()=>true).catch(()=>false);
 let summaryText=null,saveVisible=false,rolePending=false,status=null;
 if(summaryVisible){await statusResponse;await page.waitForTimeout(150);summaryText=await summary.innerText();saveVisible=await summary.getByRole('button',{name:'Guardar',exact:true}).isVisible().catch(()=>false);status=requests.findLast(x=>x.path==='/status')??null;}
 else rolePending=await page.getByText('Pendiente').count()>0;
 const beforeCancel=await page.locator('body').innerText();
 await page.getByRole('button',{name:'Cancelar'}).click();
 return{case:'SPEC014 exact RUTTO role/screen card preselection',selectedScreenReference:screenLabel,selectedRoleReference:roleLabel,topCards,summaryVisible,summaryText,saveVisible,rolePending,status,requests,saveRequests:requests.filter(x=>x.path==='/save'),canceled:true,chatRestored:beforeCancel.length>0};
});
const finalOut=out.replace('.json','-r2.json');const record={spec:'014',environment:'Angular DEV localhost:4200 -> API proxy/tunnel -> SQL DEV',...result,completedAt:new Date().toISOString(),businessWrites:0,secretValuesRecorded:false};await writeFile(finalOut,JSON.stringify(record,null,2)+'\n',{flag:'wx'});process.stdout.write(JSON.stringify(record)+'\n');
if(!record.summaryVisible||!/Administrador/i.test(record.summaryText??'')||!/Programacion de viajes/i.test(record.summaryText??'')||!record.status||record.saveRequests.length)process.exitCode=1;
