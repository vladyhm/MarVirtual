import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const allowedEndpoints=['GET /api/RAG-MarVirtual/catalog/summary','POST /api/RAG-MarVirtual/chat','POST /api/RAG-MarVirtual/conversations/list'];
const result=await runLocalQaCase({alias:'A-CHAT',headless:true,allowedEndpoints},async page=>{
 await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});
 const input=page.locator('input[name="question"]');await input.fill('dame los roles de RUTTO WEB');
 const responsePromise=page.waitForResponse(r=>new URL(r.url()).pathname.toLowerCase()==='/api/rag-marvirtual/chat',{timeout:30000});
 await page.locator('form button[type="submit"]').click();const response=await responsePromise;
 await page.locator('[data-selectable-entity="ROLE"]').first().waitFor({state:'visible',timeout:30000});
 const refs=await page.locator('[data-selectable-entity="ROLE"]').evaluateAll(els=>els.map(el=>({text:(el.textContent??'').trim(),id:el.getAttribute('data-entity-id'),aria:el.getAttribute('aria-label'),tag:el.tagName,disabled:el.hasAttribute('disabled')})));
 return {httpStatus:response.status(),roleReferenceCount:refs.length,refs};
});const record={spec:'014',case:'read-only diagnostic selectable role reference shape',...result,completedAt:new Date().toISOString(),secretValuesRecorded:false};await writeFile(resolve('handoffs/014-ligue-rol-pantalla/evidence/TEST-T023-inspect-chat-reference.json'),JSON.stringify(record,null,2)+'\n',{flag:'wx'});process.stdout.write(JSON.stringify(record)+'\n');
