import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { openDevQaSession } from '../../../../tools/faro-qa-runner/src/login-dev.mjs';
const outDir=resolve('handoffs/007-alta-compania-chat/evidence/TEST-AC06-positive-dimensions-20261208');
const code=`TST07_${randomUUID().replaceAll('-','').toUpperCase()}`;
const name=`QA SPEC007 DIMENSIONS 20261208 ${randomUUID().replaceAll('-','').toUpperCase()}`;
const session=await openDevQaSession({alias:'A-CHAT',allowedEndpoints:[
 'POST /api/RAG-MarVirtual/chat','POST /api/RAG-MarVirtual/company-registration/v1/view',
 'POST /api/RAG-MarVirtual/company-registration/v1/status','POST /api/RAG-MarVirtual/company-registration/v1/confirm',
 'POST /api/RAG-MarVirtual/company-registration/v1/reject'
]});
const {page,result}=session;
const rec={candidateUrl:'http://localhost:4200',alias:'A-CHAT',authentication:result.authentication??'NOT_RECORDED',loginStatus:result.loginStatus??null,
 myScreensStatus:result.myScreensStatus??null,myScreensCount:result.myScreensCount??null,routePath:result.routePath??null,historyStatus:result.historyStatus??null,authorization:result.authorization??'NOT_RECORDED',
 company:{code,name},stages:{preconditionConfirmed:false,plusClicked:false,plusPrepared:false,plusNoSendVerified:false,commandHttp:null,captureHttp:null,viewHttp:null,summaryMatched:false,confirmHttp:null,successVisible:false},operationId:null,apiRuntimeDigest:'NO_DISPONIBLE',requestStatusEvents:[],cleanup:null};
const toPath=resp=>{const u=new URL(resp.url());return resp.request().method()==='POST'&&u.origin==='http://localhost:4200'?u.pathname.toLowerCase():null;};
page.on('response',resp=>{const path=toPath(resp);if(path&&(path==='/api/rag-marvirtual/chat'||path.includes('/company-registration/v1/')))rec.requestStatusEvents.push({path,status:resp.status()});});
const waitResp=path=>page.waitForResponse(resp=>toPath(resp)===path,{timeout:60000});
try{
 const pre=rec.authentication==='AUTHENTICATED'&&rec.loginStatus===200&&rec.myScreensStatus===200&&Number(rec.myScreensCount)>0&&rec.routePath==='/administracion-accesos'&&rec.historyStatus===200&&rec.authorization==='HISTORY_ALLOWED';
 if(!pre)throw new Error('PRECONDITION_NOT_CONFIRMED');
 rec.stages.preconditionConfirmed=true;
 const input=page.getByRole('textbox',{name:'Consulta para el asistente'});if((await input.inputValue())!=='')throw new Error('CHAT_DRAFT_NOT_EMPTY');
 const plus=page.getByRole('button',{name:'Dar de alta una compañía'});if(await plus.count()!==1)throw new Error('COMPANY_PLUS_NOT_UNIQUE');
 await plus.click();rec.stages.plusClicked=true;
 await page.waitForFunction(()=>document.querySelector('input[aria-label="Consulta para el asistente"]')?.value==='Dar de alta una compañía',{timeout:2500}).catch(()=>null);
 if((await input.inputValue())!=='Dar de alta una compañía')throw new Error('PLUS_COMMAND_NOT_PREPARED_AFTER_RENDER');
 rec.stages.plusPrepared=true;rec.stages.plusNoSendVerified=rec.requestStatusEvents.length===0;if(!rec.stages.plusNoSendVerified)throw new Error('UNEXPECTED_REQUEST_ON_PLUS');
 let w=waitResp('/api/rag-marvirtual/chat');await page.getByRole('button',{name:'Enviar consulta'}).click();let resp=await w;rec.stages.commandHttp=resp.status();
 const first=page.locator('.ai-assistant-message').last();await first.waitFor({state:'visible',timeout:60000});const prompt=await first.innerText();if(!/c[oó]digo/iu.test(prompt)||!/nombre/iu.test(prompt))throw new Error('FIELD_PROMPT_NOT_OBSERVED');
 await input.fill(`Código: ${code} | Nombre: ${name}`);
 w=waitResp('/api/rag-marvirtual/chat');const viewWait=waitResp('/api/rag-marvirtual/company-registration/v1/view');await page.getByRole('button',{name:'Enviar consulta'}).click();resp=await w;rec.stages.captureHttp=resp.status();const view=await viewWait.catch(()=>null);rec.stages.viewHttp=view?.status()??null;
 const summary=page.locator('app-company-registration-summary');await summary.waitFor({state:'visible',timeout:60000});const text=await summary.innerText();rec.stages.summaryMatched=text.includes(code)&&text.includes(name)&&text.includes('¿Confirmas el alta?');if(!rec.stages.summaryMatched)throw new Error('SUMMARY_NOT_EXACT');
 const accept=page.getByRole('button',{name:'Aceptar alta'});if(await accept.count()!==1||!await accept.isEnabled())throw new Error('ACCEPT_NOT_ENABLED_UNIQUE');
 w=waitResp('/api/rag-marvirtual/company-registration/v1/confirm');await accept.click();resp=await w;rec.stages.confirmHttp=resp.status();
 await page.getByText(`Compañía ${name} (${code}) registrada. No se asignaron aplicaciones ni accesos.`,{exact:true}).waitFor({state:'visible',timeout:60000});rec.stages.successVisible=true;
 rec.operationId=await page.evaluate(()=>{const el=document.querySelector('app-access-admin-page');const c=window.ng?.getComponent?.(el);const s=c?.registration?.snapshot?.();return s?.state==='COMMITTED'&&typeof s?.operationId==='string'?s.operationId:null;});
 rec.finalStatus=rec.stages.confirmHttp===200&&rec.stages.successVisible&&rec.operationId?'COMMITTED_SUCCESS':'COMMIT_RESULT_INCOMPLETE';
}catch(e){rec.stageError=String(e?.message??'SANITIZED_ERROR');rec.finalStatus=rec.stageError==='PRECONDITION_NOT_CONFIRMED'?'BLOCKED_PRECONDITION_NO_CLICK':'INCOMPLETE_NO_RETRY';}
finally{await session.close();rec.cleanup={contextClearStatus:result.cleanup.contextClearStatus??null,logoutStatus:result.cleanup.logoutStatus??null,browserClosed:result.cleanup.browserClosed};}
await writeFile(resolve(outDir,'result.json'),JSON.stringify(rec,null,2)+'\n',{flag:'wx'});
process.stdout.write(JSON.stringify({finalStatus:rec.finalStatus,authentication:rec.authentication,loginStatus:rec.loginStatus,myScreensStatus:rec.myScreensStatus,myScreensCount:rec.myScreensCount,routePath:rec.routePath,historyStatus:rec.historyStatus,authorization:rec.authorization,companyCode:rec.company.code,stages:rec.stages,operationId:rec.operationId,apiRuntimeDigest:rec.apiRuntimeDigest,cleanup:rec.cleanup,stageError:rec.stageError??null})+'\n');
