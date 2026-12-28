import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const f=JSON.parse(await readFile(process.argv[2]??'','utf8'));
if(f.spec!=='SPEC015'||f.state!=='READY_FOR_CHAT_SELECTION')throw new Error('FIXTURE_NOT_READY');
const endpoint='/api/RAG-MarVirtual/chat';
const result=await runLocalQaCase({alias:'A-CHAT',headless:true,allowedEndpoints:[`POST ${endpoint}`]},async(page,session)=>{
 if(session.authentication!=='AUTHENTICATED'||session.loginStatus!==200)throw new Error('LOGIN_NOT_VERIFIED');
 await page.waitForURL(/administracion-accesos/u,{timeout:20000});const input=page.locator('input[name="question"]');
 const ask=async question=>{const p=page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname===endpoint);await input.fill(question);await page.getByRole('button',{name:'Enviar consulta'}).click();const r=await p;if(r.status()!==200)throw new Error(`CHAT_HTTP_${r.status()}`);return r.json();};
 const collect=(p,type)=>[...(p?.selectableContent?.items??[]),...(p?.selectableContent?.groups??[]).flatMap(g=>g.items??[])].flat().map(x=>x?.entity).filter(e=>e?.entityType===type).map(e=>({entityType:e.entityType,entityId:e.entityId,displayLabel:e.displayLabel,insertionText:e.insertionText}));
 const user=await ask(`¿Qué usuarios están habilitados en esta aplicación ${f.applicationName}?`);
 const roles=await ask(`roles de la aplicación ${f.applicationName}`);
 const dom=await page.locator('[data-selectable-entity]').evaluateAll(nodes=>nodes.map(node=>({type:node.getAttribute('data-selectable-entity'),id:node.getAttribute('data-entity-id'),text:node.textContent?.trim()})));
 return {loginStatus:session.loginStatus,user:{intent:user.intent,answer:user.answer,presentationKind:user.presentation?.kind??null,selectionVersion:user.presentation?.selectionVersion??null,heading:user.presentation?.heading??null,items:user.presentation?.items?.length??0,selectable:!!user.presentation?.selectableContent,selectableItemCount:user.presentation?.selectableContent?.items?.length??0,selectableGroupCount:user.presentation?.selectableContent?.groups?.length??0,references:collect(user.presentation,'USER')},roles:{intent:roles.intent,answer:roles.answer,presentationKind:roles.presentation?.kind??null,selectionVersion:roles.presentation?.selectionVersion??null,heading:roles.presentation?.heading??null,items:roles.presentation?.items?.length??0,selectable:!!roles.presentation?.selectableContent,selectableItemCount:roles.presentation?.selectableContent?.items?.length??0,selectableGroupCount:roles.presentation?.selectableContent?.groups?.length??0,references:collect(roles.presentation,'ROLE')},dom};
});
const evidence={spec:'SPEC015',task:'T021',state:'READ_ONLY_CHAT_DIAGNOSTIC',fixtureMarker:f.marker,candidate:'Angular localhost:4200 + Mantarraya DEV',...result,recordedAt:new Date().toISOString()};
const target=resolve('handoffs/015-ligue-usuario-rol/evidence',`T021-chat-diagnostic-${f.marker}-dom.json`);await writeFile(target,`${JSON.stringify(evidence,null,2)}\n`,{flag:'wx'});console.log(JSON.stringify({userIntent:evidence.user?.intent,userSelectionVersion:evidence.user?.selectionVersion,userRefs:evidence.user?.references,userButtons:evidence.dom?.filter(x=>x.type==='USER').length,roleIntent:evidence.roles?.intent,roleSelectionVersion:evidence.roles?.selectionVersion,roleRefs:evidence.roles?.references,roleButtons:evidence.dom?.filter(x=>x.type==='ROLE').length,evidence:target}));
