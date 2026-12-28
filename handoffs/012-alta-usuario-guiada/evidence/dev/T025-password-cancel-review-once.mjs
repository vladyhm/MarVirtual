import { randomBytes, randomUUID, createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url)));
const dir=resolve(root,'handoffs/012-alta-usuario-guiada/evidence/dev');
const out=resolve(dir,'T025-password-cancel-review-once-result.json');
const api='/api/RAG-MarVirtual/user-registration/v1';
const email=`spec012-t025-password-${randomUUID().replaceAll('-','')}@example.invalid`;
const name='SPEC012 T025 Password Cancel';
const phone=`555${String(randomBytes(5).readUInt32BE(0)%10000000).padStart(7,'0')}`;
let secret=`${randomBytes(24).toString('base64url')}aA1!`;
let operation=null, role=null, cancelResponse=null, cancelRequest=null, fixtureUserId=null;
let anyRequestContainsSecret=false, chatRequestContainsSecret=false, unexpectedRequestContainsSecret=false, confirmRequestCount=0;
const safe={schemaVersion:1,caseId:'T025 / TP-012-13 masked password capture then Cancel before Guardar',candidateApiSha256:'FDC76F42F45E8863191338AAEFB290470EF933324C5327D267A9624847F545F2',startedAt:new Date().toISOString(),state:'RUNNING',fixture:'synthetic-new-user',secretHandling:'random secret in memory only; no secret content persisted or printed'};
const q=v=>`N'${String(v).replaceAll("'","''")}'`;
const guid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(v);
const matchesPath=(path,suffix)=>typeof path==='string'&&path.toLowerCase()===`${api.toLowerCase()}/${suffix.toLowerCase()}`;
const rows=s=>String(s).replaceAll('\r','').split('\n').map(x=>x.trim()).filter(Boolean);
const persist=async()=>{await mkdir(dir,{recursive:true});await writeFile(out,JSON.stringify(safe,null,2)+'\n');};
async function sql(text){const{password:dbpw}=await readDatabaseCredential(new URL('../../../../.secrets/Credenciales.env',import.meta.url),'DB-DEV');const env={...process.env,SQLCMDPASSWORD:dbpw};const r=spawnSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',text],{env,encoding:'utf8',windowsHide:true,timeout:45000,maxBuffer:1024*1024});env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;return r.error||r.status!==0?{ok:false,code:r.error?.code??'SQLCMD_FAILED'}:{ok:true,out:String(r.stdout??'')};}
async function postcheck(){
 if(!operation)return{state:'NO_OPERATION_CORRELATION'};
 const result=await sql(`SET NOCOUNT ON;IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51530,'IDENTITY_MISMATCH',1;SELECT Status,CurrentStep,CASE WHEN ResultUserId IS NULL THEN 0 ELSE 1 END FROM MARVIRTUAL.UserRegistrationOperations WHERE OperationId='${operation.operationId}' AND ConversationId='${operation.conversationId}' AND ViewId='${operation.viewId}';SELECT COUNT(*) FROM security.Users WHERE Email=${q(email)} OR UserName=${q(email)};SELECT COUNT(*) FROM security.ApplicationUsers au JOIN security.Users u ON u.Id=au.UserId WHERE u.Email=${q(email)} OR u.UserName=${q(email)};SELECT COUNT(*) FROM security.UserRoles ur JOIN security.Users u ON u.Id=ur.UserId WHERE u.Email=${q(email)} OR u.UserName=${q(email)};`);
 if(!result.ok)return{state:'SQL_POSTCHECK_FAILED',error:result.code};
 const list=rows(result.out);const opRow=list.find(x=>/^(PENDING|CANCELLED|COMMITTED|EXPIRED)\|/u.test(x))?.split('|')??[];const counts=list.filter(x=>/^\d+$/u.test(x)).map(Number);
 return{state:opRow[0]==='CANCELLED'&&opRow[2]==='0'&&counts.length===3&&counts.every(n=>n===0)?'CANCELLED_EXACT_ZERO_POSTCHECK':'NOT_CLEAN',operationStatus:opRow[0]??null,stage:opRow[1]??null,hasResultUser:opRow[2]==='1',syntheticUsers:counts[0]??null,applicationMemberships:counts[1]??null,userRoles:counts[2]??null};
}

try{
 const pre=await sql(`SET NOCOUNT ON;IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51530,'IDENTITY_MISMATCH',1;SELECT (SELECT COUNT(*) FROM security.Users WHERE Email=${q(email)} OR UserName=${q(email)}), (SELECT COUNT(*) FROM security.Applications WHERE Code=N'HINEBA' AND IsActive=1);`);
 const preline=pre.ok?rows(pre.out).find(x=>/^\d+\|\d+$/u.test(x)):null;
 if(!preline||preline!=='0|1')throw new Error('PREFLIGHT_NOT_ISOLATED');
 safe.preflight={database:'MarVirtualDb_Dev',principal:'marvirtual_dev',state:'PASS',syntheticEmailRows:0,applicationActive:true};
 await runLocalQaCase({alias:'A-CHAT',allowedEndpoints:[...['open','capture','roles','view','status','cancel'].map(x=>`POST ${api}/${x}`),'POST /api/RAG-MarVirtual/chat','POST /api/RAG-MarVirtual/application-selector/v1/search','POST /api/Auth/login','GET /api/Auth/my-screens','POST /api/Auth/logout']},async(page,session)=>{
   safe.authentication=session.authentication;safe.loginStatus=session.loginStatus;await page.setViewportSize({width:1440,height:900});
   const input=page.locator('input[name="question"]');
   const send=async value=>{await input.fill(value);await page.locator('form').last().getByRole('button').last().click();};
   const waitPrompt=text=>page.waitForFunction(expected=>document.querySelector('input[name="question"]')?.getAttribute('placeholder')===expected,text,{timeout:20000});
   page.on('request',request=>{try{const url=new URL(request.url());if(request.method()!=='POST')return;const body=request.postData()??'';if(body.includes(secret)){anyRequestContainsSecret=true;const path=url.pathname.toLowerCase();if(path==='/api/rag-marvirtual/chat')chatRequestContainsSecret=true;else unexpectedRequestContainsSecret=true;}if(matchesPath(url.pathname,'confirm'))confirmRequestCount++;if(matchesPath(url.pathname,'cancel')){const payload=request.postDataJSON();cancelRequest={operationId:payload?.operationId??null,conversationId:payload?.conversationId??null,viewId:payload?.viewId??null,revision:payload?.revision??null};}}catch{}});
   page.on('response',async response=>{try{const url=new URL(response.url());if(matchesPath(url.pathname,'open')&&response.status()>=200&&response.status()<300){const body=await response.json();if(guid(body?.operationId)&&guid(body?.conversationId)&&guid(body?.viewId)&&Number.isInteger(body?.revision))operation={operationId:body.operationId,conversationId:body.conversationId,viewId:body.viewId,revision:body.revision};}if(matchesPath(url.pathname,'cancel')){const body=await response.json();cancelResponse={http:response.status(),status:body?.status??null,operationId:body?.operationId??null};}}catch{}});
   try{
     await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});await page.getByText('Asistente MarVirtualAI').waitFor({timeout:20000});
     await send('Da de alta un usuario');await page.getByRole('heading',{name:'Capturando usuario'}).waitFor({timeout:20000});await waitPrompt('¿Cuál es el correo del usuario?');
     await send(email);await waitPrompt('¿A qué aplicación tendrá acceso? Escribe para buscar y selecciona una coincidencia.');
     await send('HINEBA');const appButton=page.getByRole('button',{name:/HINEBA.*\(HINEBA\)/u}).last();await appButton.waitFor({timeout:20000});await appButton.click();
     const region=page.getByRole('region',{name:'Roles disponibles'});await region.waitFor({timeout:20000});const buttons=region.getByRole('button');
     for(let i=0;i<await buttons.count();i++){const b=buttons.nth(i);const label=(await b.innerText()).trim();const screen=await b.locator('small').innerText().catch(()=>label);const n=Number(screen.match(/(\d+)\s*pantallas?\s+activas?/iu)?.[1]??0);if(n>0){role={index:i,name:label.split(/\r?\n/u)[0].split(' · ')[0].trim(),activeScreens:n};break;}}
     if(!role)throw new Error('NO_ACTIVE_ROLE');safe.role={name:role.name,activeScreens:role.activeScreens};await buttons.nth(role.index).click();
     await waitPrompt('¿Cuál es el nombre de la cuenta nueva?');await send(name);await waitPrompt('¿Cuál es el teléfono de la cuenta nueva?');await send(phone);
     await page.getByRole('region',{name:'Resumen del usuario'}).waitFor({timeout:20000});
     if(!operation||!guid(operation.operationId)||!guid(operation.conversationId)||!guid(operation.viewId))throw new Error('OPEN_CORRELATION_MISSING');
     const before=await page.evaluate(()=>{const c=window.ng.getComponent(document.querySelector('app-access-admin-page'));const s=c.userRegistration.snapshot();return{operationId:s.operationId,conversationId:s.conversationId,viewId:s.viewId,revision:s.revision,status:s.status,currentStep:s.currentStep};});
     if(before.operationId.toLowerCase()!==operation.operationId.toLowerCase()||before.status!=='PENDING'||before.currentStep!=='REVIEW')throw new Error('REVIEW_STATE_MISMATCH');
     operation={...before};safe.operation={...operation};
     const maskedInput=page.locator('input[name="question"][type="password"]');await maskedInput.waitFor({timeout:15000});safe.passwordMasked=await maskedInput.getAttribute('type')==='password';
     const postsBefore=confirmRequestCount;await send(secret);await page.getByText('Contraseña capturada de forma segura. Revisa el resumen antes de Guardar.',{exact:true}).waitFor({timeout:20000});
     const disclosure=await page.evaluate(secretValue=>{const c=window.ng.getComponent(document.querySelector('app-access-admin-page'));const turns=c.userRegistrationChatTurns();const body=document.body.innerText;const dom=document.body.textContent??'';return{passwordInChatTurns:turns.some(t=>String(t.content??'').includes(secretValue)),passwordInRenderedText:body.includes(secretValue)||dom.includes(secretValue),passwordRetainedOnlyInSensitiveControl:c.userPassword()===secretValue,inputCleared:document.querySelector('input[name="question"]')?.value==='',masked:document.querySelector('input[name="question"]')?.getAttribute('type')==='password'};},secret);
     safe.passwordCapture={masked:disclosure.masked,acknowledgementVisible:true,passwordInChatTurns:disclosure.passwordInChatTurns,passwordInRenderedText:disclosure.passwordInRenderedText,passwordRetainedOnlyInSensitiveControl:disclosure.passwordRetainedOnlyInSensitiveControl,inputCleared:disclosure.inputCleared,anyRequestContainsSecret,chatRequestContainsSecret,unexpectedRequestContainsSecret,confirmRequestsBeforeCancel:confirmRequestCount-postsBefore};
     if(!safe.passwordCapture.masked||safe.passwordCapture.passwordInChatTurns||safe.passwordCapture.passwordInRenderedText||!safe.passwordCapture.passwordRetainedOnlyInSensitiveControl||!safe.passwordCapture.inputCleared||anyRequestContainsSecret||confirmRequestCount!==postsBefore)throw new Error('PASSWORD_CAPTURE_DISCLOSURE_GUARD_FAILED');
     safe.cancelRequested=true;
     const cancelWait=page.waitForResponse(r=>matchesPath(new URL(r.url()).pathname,'cancel')&&r.request().method()==='POST',{timeout:20000});
     await page.getByRole('button',{name:'Cancelar',exact:true}).click();
     const cancelResp=await cancelWait;if(!cancelResponse){const b=await cancelResp.json();cancelResponse={http:cancelResp.status(),status:b?.status??null,operationId:b?.operationId??null};}
     await page.getByText('Se canceló el alta del usuario.',{exact:true}).waitFor({timeout:15000});
     safe.cancel={http:cancelResponse.http,status:cancelResponse.status,sameOperation:cancelRequest?.operationId?.toLowerCase()===operation.operationId.toLowerCase()&&cancelRequest?.conversationId?.toLowerCase()===operation.conversationId.toLowerCase()&&cancelRequest?.viewId?.toLowerCase()===operation.viewId.toLowerCase()&&(!cancelResponse.operationId||cancelResponse.operationId.toLowerCase()===operation.operationId.toLowerCase())};
     safe.passwordClearedAfterCancel=await page.evaluate(()=>{const c=window.ng.getComponent(document.querySelector('app-access-admin-page'));return c.userPassword()===''&&!c.userRegistrationActive();});
     if(safe.cancel.http!==200||safe.cancel.status!=='CANCELLED'||!safe.cancel.sameOperation||!safe.passwordClearedAfterCancel)throw new Error('CANCEL_NOT_EXACT_OR_SECRET_RETAINED');
   }catch(e){safe.failureCode=/^[A-Z0-9_:-]{1,80}$/u.test(String(e?.message??''))?String(e.message):'SANITIZED_FAILURE';throw e;}
   finally{
     try{
       const recoveryCancelResponse=page.waitForResponse(r=>matchesPath(new URL(r.url()).pathname,'cancel')&&r.request().method()==='POST',{timeout:10000}).catch(()=>null);
       const state=await page.evaluate(async({opId,expectedEmail})=>{const c=window.ng.getComponent(document.querySelector('app-access-admin-page'));const s=c.userRegistration.snapshot();if(!s)return{state:'NO_ACTIVE_SNAPSHOT'};if(opId&&s.operationId.toLowerCase()!==opId.toLowerCase())return{state:'CORRELATION_MISMATCH'};if(s.email&&s.email.toLowerCase()!==expectedEmail.toLowerCase())return{state:'EMAIL_MISMATCH'};const correlation={operationId:s.operationId,conversationId:s.conversationId,viewId:s.viewId,revision:s.revision};if(['CANCELLED','EXPIRED','COMMITTED'].includes(s.status))return{state:s.status,correlation};await c.cancelUserRegistration();const current=c.userRegistration.snapshot();return{state:current?.status??'TERMINAL_VIEW',correlation,cancelTriggered:true};},{opId:operation?.operationId??null,expectedEmail:email});
       if(!operation&&state.correlation&&guid(state.correlation.operationId)&&guid(state.correlation.conversationId)&&guid(state.correlation.viewId)){operation=state.correlation;safe.operation={...operation};}
       safe.finallyRecovery={state:state.state,result:state.result??null};
       if(state.cancelTriggered){const resp=await recoveryCancelResponse;if(resp&&!cancelResponse){const body=await resp.json().catch(()=>null);cancelResponse={http:resp.status(),status:body?.status??null,operationId:body?.operationId??null};}safe.finallyCancel={http:cancelResponse?.http??null,status:cancelResponse?.status??null,sameOperation:cancelRequest?.operationId?.toLowerCase()===operation?.operationId?.toLowerCase()&&cancelRequest?.conversationId?.toLowerCase()===operation?.conversationId?.toLowerCase()&&cancelRequest?.viewId?.toLowerCase()===operation?.viewId?.toLowerCase()&&(!cancelResponse?.operationId||cancelResponse.operationId.toLowerCase()===operation?.operationId?.toLowerCase())};}
     }catch{safe.finallyRecovery??={state:'RECOVERY_UNVERIFIED'};}
     try{const c=await page.evaluate(()=>{const c=window.ng.getComponent(document.querySelector('app-access-admin-page'));return c.userPassword()==='';});safe.passwordClearedInFinally=c;}catch{safe.passwordClearedInFinally=false;}
     secret='';
   }
 });
 safe.sqlPostcheck=await postcheck();
 safe.cleanup={state:safe.cancel?.status==='CANCELLED'&&safe.cancel?.sameOperation&&safe.sqlPostcheck.state==='CANCELLED_EXACT_ZERO_POSTCHECK'&&safe.passwordClearedAfterCancel===true?'CANCELLED_EXACT_POSTCHECK_ZERO':'PARTIAL',...safe.sqlPostcheck};
 safe.state=safe.cleanup.state==='CANCELLED_EXACT_POSTCHECK_ZERO'&&safe.passwordCapture?.masked&&safe.passwordCapture.passwordInChatTurns===false&&safe.passwordCapture.passwordInRenderedText===false&&safe.passwordCapture.passwordRetainedOnlyInSensitiveControl&&safe.passwordCapture.inputCleared&&safe.passwordCapture.anyRequestContainsSecret===false&&safe.passwordClearedAfterCancel&&safe.passwordClearedInFinally&&confirmRequestCount===0?'PASS_FOCAL_DEV':'PARTIAL';
}catch(e){safe.state='PARTIAL';safe.failureCode=/^[A-Z0-9_:-]{1,80}$/u.test(String(e?.message??''))?String(e.message):safe.failureCode??'T025_SANITIZED_FAILURE';if(operation){try{safe.sqlPostcheck=await postcheck();}catch{safe.sqlPostcheck={state:'POSTCHECK_UNVERIFIED'};}}}
secret='';safe.secretCleared=true;safe.completedAt=new Date().toISOString();await persist();
console.log(JSON.stringify({state:safe.state,failureCode:safe.failureCode??null,passwordCapture:safe.passwordCapture??null,cancel:safe.cancel??null,cleanup:safe.cleanup??safe.sqlPostcheck??null,evidence:out,sha256:createHash('sha256').update(await readFile(out)).digest('hex').toUpperCase()}));
if(safe.state!=='PASS_FOCAL_DEV')process.exitCode=1;
