import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { openDevQaSession } from '../../../../tools/faro-qa-runner/src/login-dev.mjs';
const outDir=resolve('handoffs/007-alta-compania-chat/evidence/TEST-AC06-positive-20261208');
const code=`TST07_${randomUUID().replaceAll('-','').toUpperCase()}`;
const name=`QA SPEC007 20261208 ${randomUUID().replaceAll('-','').toUpperCase()}`;
const session=await openDevQaSession({alias:'A-CHAT',allowedEndpoints:[
 'POST /api/RAG-MarVirtual/chat',
 'POST /api/RAG-MarVirtual/company-registration/v1/view',
 'POST /api/RAG-MarVirtual/company-registration/v1/status',
 'POST /api/RAG-MarVirtual/company-registration/v1/confirm',
 'POST /api/RAG-MarVirtual/company-registration/v1/reject',
]});
const {page,result}=session;
const record={scenario:'AC06 positive synthetic registration; one confirmation only; no reset',candidateUrl:'http://localhost:4200',loginStatus:result.loginStatus??null,angularDigest:null,stages:{plusPrepared:false,commandHttp:null,captureHttp:null,viewHttp:null,summaryMatched:false,confirmHttp:null,successVisible:false},company:{code,name},operationId:null,apiRuntimeDigest:'NO_DISPONIBLE',cleanup:null};
const watched=[];
page.on('response',resp=>{try{const u=new URL(resp.url());if(u.origin!=='http://localhost:4200')return;const p=u.pathname.toLowerCase();if(p==='/api/rag-marvirtual/chat'||p.includes('/company-registration/v1/'))watched.push({path:p,method:resp.request().method(),status:resp.status()});}catch{}});
const chatResponse=()=>page.waitForResponse(resp=>{const u=new URL(resp.url());return resp.request().method()==='POST'&&u.origin==='http://localhost:4200'&&u.pathname.toLowerCase()==='/api/rag-marvirtual/chat';},{timeout:60000});
const regResponse=action=>page.waitForResponse(resp=>{const u=new URL(resp.url());return resp.request().method()==='POST'&&u.origin==='http://localhost:4200'&&u.pathname.toLowerCase()===`/api/rag-marvirtual/company-registration/v1/${action}`;},{timeout:30000});
try{
 const assets=result.observedRuntime?.assets??[];
 record.angularDigest=assets.length?`asset-count:${assets.length}; main.js=${assets.find(x=>x.path==='/main.js')?.sha256??'NO_DISPONIBLE'}`:'NO_DISPONIBLE';
 if(result.authentication!=='AUTHENTICATED'||result.routePath!=='/administracion-accesos')throw new Error('LOGIN_OR_CHAT_NOT_CONFIRMED');
 const input=page.getByRole('textbox',{name:'Consulta para el asistente'});
 if((await input.inputValue())!=='')throw new Error('CHAT_DRAFT_NOT_EMPTY');
 const plus=page.getByRole('button',{name:'Dar de alta una compañía'});
 if(await plus.count()!==1)throw new Error('COMPANY_PLUS_NOT_UNIQUE');
 await plus.click();
 if((await input.inputValue())!=='Dar de alta una compañía')throw new Error('PLUS_COMMAND_NOT_PREPARED');
 record.stages.plusPrepared=true;
 let responseWait=chatResponse(); await page.getByRole('button',{name:'Enviar consulta'}).click();
 let chatResp=await responseWait; record.stages.commandHttp=chatResp.status();
 const assistant=page.locator('.ai-assistant-message').last(); await assistant.waitFor({state:'visible',timeout:60000});
 const ask=await assistant.innerText(); const asksFields=/c[oó]digo/iu.test(ask)&&/nombre/iu.test(ask); if(!asksFields)throw new Error('FIELD_PROMPT_NOT_OBSERVED');
 await input.fill(`Código: ${code} | Nombre: ${name}`);
 responseWait=chatResponse(); const viewWait=regResponse('view');
 await page.getByRole('button',{name:'Enviar consulta'}).click();
 chatResp=await responseWait; record.stages.captureHttp=chatResp.status();
 const viewResp=await viewWait.catch(()=>null); record.stages.viewHttp=viewResp?.status()??null;
 const summary=page.locator('app-company-registration-summary'); await summary.waitFor({state:'visible',timeout:60000});
 const summaryText=await summary.innerText(); record.stages.summaryMatched=summaryText.includes(code)&&summaryText.includes(name)&&summaryText.includes('¿Confirmas el alta?');
 if(!record.stages.summaryMatched)throw new Error('SUMMARY_NOT_EXACT');
 const accept=page.getByRole('button',{name:'Aceptar alta'}); if(await accept.count()!==1||!await accept.isEnabled())throw new Error('ACCEPT_NOT_ENABLED_UNIQUE');
 const confirmWait=regResponse('confirm'); await accept.click(); const confirmResp=await confirmWait; record.stages.confirmHttp=confirmResp.status();
 const success=page.getByText(`Compañía ${name} (${code}) registrada. No se asignaron aplicaciones ni accesos.`,{exact:true});
 await success.waitFor({state:'visible',timeout:60000}); record.stages.successVisible=true;
 record.operationId=await page.evaluate(()=>{const el=document.querySelector('app-access-admin-page');const c=window.ng?.getComponent?.(el);const s=c?.registration?.snapshot?.();return s?.state==='COMMITTED'&&typeof s?.operationId==='string'?s.operationId:null;});
 record.finalStatus=record.stages.confirmHttp===200&&record.stages.successVisible&&!!record.operationId?'COMMITTED_SUCCESS':'SUCCESS_NOT_FULLY_VERIFIED';
}catch(e){record.stageError=String(e?.message??'SANITIZED_ERROR');record.finalStatus='INCOMPLETE_NO_RETRY';}
finally{await session.close();record.cleanup={contextClearStatus:result.cleanup.contextClearStatus??null,logoutStatus:result.cleanup.logoutStatus??null,browserClosed:result.cleanup.browserClosed};}
record.httpEvents=watched; await writeFile(resolve(outDir,'result.json'),JSON.stringify(record,null,2)+'\n',{flag:'wx'});
process.stdout.write(JSON.stringify({finalStatus:record.finalStatus,code:record.company.code,name:record.company.name,loginStatus:record.loginStatus,stages:record.stages,operationId:record.operationId,apiRuntimeDigest:record.apiRuntimeDigest,cleanup:record.cleanup,stageError:record.stageError??null})+'\n');
