import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { randomUUID, createHash } from 'node:crypto';
import { openDevQaSession } from '../../../../tools/faro-qa-runner/src/login-dev.mjs';
const outDir=resolve('handoffs/007-alta-compania-chat/evidence/TEST-AC06-positive-render-20261208');
const code=`TST07_${randomUUID().replaceAll('-','').toUpperCase()}`;
const name=`QA SPEC007 RENDER 20261208 ${randomUUID().replaceAll('-','').toUpperCase()}`;
const expectedSourceSha='3A67C329BE06FF6E264262B684E15B0BABFA8CA90CB8D04B56E328D50DC8F88E';
const session=await openDevQaSession({alias:'A-CHAT',allowedEndpoints:[
 'POST /api/RAG-MarVirtual/chat','POST /api/RAG-MarVirtual/company-registration/v1/view',
 'POST /api/RAG-MarVirtual/company-registration/v1/status','POST /api/RAG-MarVirtual/company-registration/v1/confirm',
 'POST /api/RAG-MarVirtual/company-registration/v1/reject'
]});
const {page,result}=session;
const rec={candidateUrl:'http://localhost:4200',sourceSha:expectedSourceSha,sourceShaMatch:'NOT_CHECKED',angularResourceCount:null,mainJsSha:null,
 loginStatus:result.loginStatus??null,stages:{plusPrepared:false,plusNoSendVerified:false,commandHttp:null,captureHttp:null,viewHttp:null,summaryMatched:false,confirmHttp:null,successVisible:false},
 company:{code,name},operationId:null,apiRuntimeDigest:'NO_DISPONIBLE',requestStatusEvents:[],cleanup:null};
const toPath=resp=>{const u=new URL(resp.url());return resp.request().method()==='POST'&&u.origin==='http://localhost:4200'?u.pathname.toLowerCase():null;};
page.on('response',resp=>{const path=toPath(resp);if(path&&(path==='/api/rag-marvirtual/chat'||path.includes('/company-registration/v1/')))rec.requestStatusEvents.push({path,status:resp.status()});});
const waitResp=path=>page.waitForResponse(resp=>toPath(resp)===path,{timeout:60000});
try{
 if(result.authentication!=='AUTHENTICATED'||result.routePath!=='/administracion-accesos')throw new Error('LOGIN_OR_CHAT_NOT_CONFIRMED');
 await page.waitForTimeout(1200);
 const urls=await page.evaluate(()=>performance.getEntriesByType('resource').filter(e=>e.initiatorType==='script').map(e=>e.name));
 rec.angularResourceCount=urls.length;
 const mainUrl=urls.find(u=>new URL(u,'http://localhost:4200').pathname==='/main.js');
 if(mainUrl)rec.mainJsSha=createHash('sha256').update(Buffer.from(await(await fetch(new URL(mainUrl,'http://localhost:4200'))).arrayBuffer())).digest('hex').toUpperCase();
 for(const sourceUrl of urls){try{const raw=await(await fetch(new URL(sourceUrl,'http://localhost:4200'))).text();const mapMatch=raw.match(/sourceMappingURL=data:application\/json(?:;charset=[^;,]+)?;base64,([A-Za-z0-9+/=]+)/u);if(!mapMatch)continue;const map=JSON.parse(Buffer.from(mapMatch[1],'base64').toString('utf8'));const i=(map.sources??[]).findIndex(s=>/access-admin-page\.ts(?:\?|$)/u.test(s));if(i>=0&&typeof map.sourcesContent?.[i]==='string'){rec.sourceShaMatch=createHash('sha256').update(map.sourcesContent[i],'utf8').digest('hex').toUpperCase()===expectedSourceSha?'MATCH':'MISMATCH';break;}}catch{}}
 const input=page.getByRole('textbox',{name:'Consulta para el asistente'});if((await input.inputValue())!=='')throw new Error('CHAT_DRAFT_NOT_EMPTY');
 const plus=page.getByRole('button',{name:'Dar de alta una compañía'});if(await plus.count()!==1)throw new Error('COMPANY_PLUS_NOT_UNIQUE');
 await plus.click();
 await page.waitForFunction(()=>document.querySelector('input[aria-label="Consulta para el asistente"]')?.value==='Dar de alta una compañía',{timeout:2500}).catch(()=>null);
 if((await input.inputValue())!=='Dar de alta una compañía')throw new Error('PLUS_COMMAND_NOT_PREPARED_AFTER_RENDER');
 rec.stages.plusPrepared=true;
 rec.stages.plusNoSendVerified=rec.requestStatusEvents.length===0;
 if(!rec.stages.plusNoSendVerified)throw new Error('UNEXPECTED_REQUEST_ON_PLUS');
 let chatWait=waitResp('/api/rag-marvirtual/chat');await page.getByRole('button',{name:'Enviar consulta'}).click();let chat=await chatWait;rec.stages.commandHttp=chat.status();
 let assistant=page.locator('.ai-assistant-message').last();await assistant.waitFor({state:'visible',timeout:60000});const prompt=await assistant.innerText();if(!/c[oó]digo/iu.test(prompt)||!/nombre/iu.test(prompt))throw new Error('FIELD_PROMPT_NOT_OBSERVED');
 await input.fill(`Código: ${code} | Nombre: ${name}`);
 chatWait=waitResp('/api/rag-marvirtual/chat');const viewWait=waitResp('/api/rag-marvirtual/company-registration/v1/view');await page.getByRole('button',{name:'Enviar consulta'}).click();chat=await chatWait;rec.stages.captureHttp=chat.status();const view=await viewWait.catch(()=>null);rec.stages.viewHttp=view?.status()??null;
 const summary=page.locator('app-company-registration-summary');await summary.waitFor({state:'visible',timeout:60000});const summaryText=await summary.innerText();rec.stages.summaryMatched=summaryText.includes(code)&&summaryText.includes(name)&&summaryText.includes('¿Confirmas el alta?');if(!rec.stages.summaryMatched)throw new Error('SUMMARY_NOT_EXACT');
 const accept=page.getByRole('button',{name:'Aceptar alta'});if(await accept.count()!==1||!await accept.isEnabled())throw new Error('ACCEPT_NOT_ENABLED_UNIQUE');
 const confirmWait=waitResp('/api/rag-marvirtual/company-registration/v1/confirm');await accept.click();const confirm=await confirmWait;rec.stages.confirmHttp=confirm.status();
 const success=page.getByText(`Compañía ${name} (${code}) registrada. No se asignaron aplicaciones ni accesos.`,{exact:true});await success.waitFor({state:'visible',timeout:60000});rec.stages.successVisible=true;
 rec.operationId=await page.evaluate(()=>{const el=document.querySelector('app-access-admin-page');const c=window.ng?.getComponent?.(el);const s=c?.registration?.snapshot?.();return s?.state==='COMMITTED'&&typeof s?.operationId==='string'?s.operationId:null;});
 rec.finalStatus=rec.stages.confirmHttp===200&&rec.stages.successVisible&&rec.operationId?'COMMITTED_SUCCESS':'COMMIT_RESULT_INCOMPLETE';
}catch(e){rec.stageError=String(e?.message??'SANITIZED_ERROR');rec.finalStatus='INCOMPLETE_NO_RETRY';}
finally{await session.close();rec.cleanup={contextClearStatus:result.cleanup.contextClearStatus??null,logoutStatus:result.cleanup.logoutStatus??null,browserClosed:result.cleanup.browserClosed};}
await writeFile(resolve(outDir,'result.json'),JSON.stringify(rec,null,2)+'\n',{flag:'wx'});
process.stdout.write(JSON.stringify({finalStatus:rec.finalStatus,code,name,loginStatus:rec.loginStatus,sourceShaMatch:rec.sourceShaMatch,stages:rec.stages,operationId:rec.operationId,apiRuntimeDigest:rec.apiRuntimeDigest,cleanup:rec.cleanup,stageError:rec.stageError??null})+'\n');
