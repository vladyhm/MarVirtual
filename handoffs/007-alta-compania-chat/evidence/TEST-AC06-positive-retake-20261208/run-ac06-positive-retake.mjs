import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { randomUUID, createHash } from 'node:crypto';
import { openDevQaSession } from '../../../../tools/faro-qa-runner/src/login-dev.mjs';
const outDir=resolve('handoffs/007-alta-compania-chat/evidence/TEST-AC06-positive-retake-20261208');
const code=`TST07_${randomUUID().replaceAll('-','').toUpperCase()}`;
const name=`QA SPEC007 RETEST 20261208 ${randomUUID().replaceAll('-','').toUpperCase()}`;
const expectedPageSha='3A67C329BE06FF6E264262B684E15B0BABFA8CA90CB8D04B56E328D50DC8F88E';
const session=await openDevQaSession({alias:'A-CHAT',allowedEndpoints:[
 'POST /api/RAG-MarVirtual/chat','POST /api/RAG-MarVirtual/company-registration/v1/view',
 'POST /api/RAG-MarVirtual/company-registration/v1/status','POST /api/RAG-MarVirtual/company-registration/v1/confirm',
 'POST /api/RAG-MarVirtual/company-registration/v1/reject'
]});
const {page,result}=session;
const record={candidateUrl:'http://localhost:4200',developerCandidateSourceSha:expectedPageSha,company:{code,name},loginStatus:result.loginStatus??null,
 stages:{plusPrepared:false,commandHttp:null,captureHttp:null,viewHttp:null,summaryMatched:false,confirmHttp:null,successVisible:false},operationId:null,
 angularResourceCount:null,mainJsSha:null,sourceShaMatch:'NOT_CHECKED',apiRuntimeDigest:'NO_DISPONIBLE',requestStatusEvents:[],cleanup:null};
const routeInfo=resp=>{const u=new URL(resp.url());return resp.request().method()==='POST'&&u.origin==='http://localhost:4200'?u.pathname.toLowerCase():null;};
page.on('response',resp=>{const path=routeInfo(resp);if(path&&(path==='/api/rag-marvirtual/chat'||path.includes('/company-registration/v1/')))record.requestStatusEvents.push({path,status:resp.status()});});
const response=path=>page.waitForResponse(resp=>routeInfo(resp)===path,{timeout:60000});
try{
 if(result.authentication!=='AUTHENTICATED'||result.routePath!=='/administracion-accesos')throw new Error('LOGIN_OR_CHAT_NOT_CONFIRMED');
 const scripts=await page.evaluate(()=>performance.getEntriesByType('resource').filter(e=>e.initiatorType==='script').map(e=>e.name));
 await page.waitForTimeout(2500);
 const lazyScripts=await page.evaluate(()=>performance.getEntriesByType('resource').filter(e=>e.initiatorType==='script').map(e=>e.name));
 const scriptUrls=[...new Set([...scripts,...lazyScripts])].filter(u=>u.startsWith('http://localhost:4200/')||u.startsWith('/'));
 record.angularResourceCount=scriptUrls.length;
 const mainUrl=scriptUrls.find(u=>new URL(u,'http://localhost:4200').pathname==='/main.js');
 if(mainUrl){const bytes=Buffer.from(await (await fetch(new URL(mainUrl,'http://localhost:4200'))).arrayBuffer());record.mainJsSha=createHash('sha256').update(bytes).digest('hex').toUpperCase();}
 for(const sourceUrl of scriptUrls){
  try{const raw=await (await fetch(new URL(sourceUrl,'http://localhost:4200'))).text();const match=raw.match(/sourceMappingURL=data:application\/json(?:;charset=[^;,]+)?;base64,([A-Za-z0-9+/=]+)/u);if(!match)continue;const map=JSON.parse(Buffer.from(match[1],'base64').toString('utf8'));const i=(map.sources??[]).findIndex(s=>/access-admin-page\.ts(?:\?|$)/u.test(s));if(i>=0&&typeof map.sourcesContent?.[i]==='string'){const digest=createHash('sha256').update(map.sourcesContent[i],'utf8').digest('hex').toUpperCase();record.sourceShaMatch=digest===expectedPageSha?'MATCH':`DIFF:${digest}`;break;}}
  catch{}
 }
 const input=page.getByRole('textbox',{name:'Consulta para el asistente'});
 if((await input.inputValue())!=='')throw new Error('CHAT_DRAFT_NOT_EMPTY');
 const plus=page.getByRole('button',{name:'Dar de alta una compañía'});
 if(await plus.count()!==1)throw new Error('COMPANY_PLUS_NOT_UNIQUE');
 await plus.click();
 if((await input.inputValue())!=='Dar de alta una compañía')throw new Error('PLUS_COMMAND_NOT_PREPARED');
 record.stages.plusPrepared=true;
 let r= response('/api/rag-marvirtual/chat'); await page.getByRole('button',{name:'Enviar consulta'}).click(); let chatResp=await r;record.stages.commandHttp=chatResp.status();
 let assistant=page.locator('.ai-assistant-message').last(); await assistant.waitFor({state:'visible',timeout:60000});
 const prompt=await assistant.innerText(); if(!/c[oó]digo/iu.test(prompt)||!/nombre/iu.test(prompt))throw new Error('FIELD_PROMPT_NOT_OBSERVED');
 await input.fill(`Código: ${code} | Nombre: ${name}`);
 const chatWait=response('/api/rag-marvirtual/chat'); const viewWait=response('/api/rag-marvirtual/company-registration/v1/view');
 await page.getByRole('button',{name:'Enviar consulta'}).click(); chatResp=await chatWait;record.stages.captureHttp=chatResp.status();const viewResp=await viewWait.catch(()=>null);record.stages.viewHttp=viewResp?.status()??null;
 const summary=page.locator('app-company-registration-summary');await summary.waitFor({state:'visible',timeout:60000});
 const summaryText=await summary.innerText();record.stages.summaryMatched=summaryText.includes(code)&&summaryText.includes(name)&&summaryText.includes('¿Confirmas el alta?');
 if(!record.stages.summaryMatched)throw new Error('SUMMARY_NOT_EXACT');
 const accept=page.getByRole('button',{name:'Aceptar alta'});if(await accept.count()!==1||!await accept.isEnabled())throw new Error('ACCEPT_NOT_ENABLED_UNIQUE');
 const confirmWait=response('/api/rag-marvirtual/company-registration/v1/confirm');await accept.click();const confirmResp=await confirmWait;record.stages.confirmHttp=confirmResp.status();
 const success=page.getByText(`Compañía ${name} (${code}) registrada. No se asignaron aplicaciones ni accesos.`,{exact:true});await success.waitFor({state:'visible',timeout:60000});record.stages.successVisible=true;
 record.operationId=await page.evaluate(()=>{const el=document.querySelector('app-access-admin-page');const c=window.ng?.getComponent?.(el);const s=c?.registration?.snapshot?.();return s?.state==='COMMITTED'&&typeof s?.operationId==='string'?s.operationId:null;});
 record.finalStatus=record.stages.confirmHttp===200&&record.stages.successVisible&&!!record.operationId?'COMMITTED_SUCCESS':'SUCCESS_RESULT_INCOMPLETE';
}catch(e){record.stageError=String(e?.message??'SANITIZED_ERROR');record.finalStatus='INCOMPLETE_NO_RETRY';}
finally{await session.close();record.cleanup={contextClearStatus:result.cleanup.contextClearStatus??null,logoutStatus:result.cleanup.logoutStatus??null,browserClosed:result.cleanup.browserClosed};}
await writeFile(resolve(outDir,'result.json'),JSON.stringify(record,null,2)+'\n',{flag:'wx'});
process.stdout.write(JSON.stringify({finalStatus:record.finalStatus,code,name,loginStatus:record.loginStatus,stages:record.stages,operationId:record.operationId,sourceShaMatch:record.sourceShaMatch,mainJsSha:record.mainJsSha,angularResourceCount:record.angularResourceCount,apiRuntimeDigest:record.apiRuntimeDigest,cleanup:record.cleanup,stageError:record.stageError??null})+'\n');
