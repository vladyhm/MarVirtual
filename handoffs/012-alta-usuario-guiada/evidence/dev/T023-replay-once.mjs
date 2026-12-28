import { randomBytes, randomUUID, createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url)));
const dir=resolve(root,'handoffs/012-alta-usuario-guiada/evidence/dev');
const out=resolve(dir,'T023-replay-once-result.json');
const api='/api/RAG-MarVirtual/user-registration/v1';
const email=`spec012-t023-replay-${randomUUID().replaceAll('-','')}@example.invalid`;
const name='SPEC012 T023 Synthetic Replay';
const phone=`555${String(randomBytes(5).readUInt32BE(0)%10000000).padStart(7,'0')}`;
let password=`${randomBytes(24).toString('base64url')}A1!`;
let opened=null, firstBody=null, firstResult=null, replayResult=null, statusResult=null, role=null, fixtureUserId=null;
let nonConfirmPasswordLeak=false, chatPasswordLeak=false;
const safe={schemaVersion:1,caseId:'T023 / TP-012-09 exact Confirm replay and Status',candidateApiSha256:'FDC76F42F45E8863191338AAEFB290470EF933324C5327D267A9624847F545F2',state:'RUNNING',fixture:'synthetic-new-user',emailLength:email.length,passwordHandling:'in-memory only; no secret stored',events:[]};
const guid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(v);
const q=v=>`N'${String(v).replaceAll("'","''")}'`;
const matchesApiPath=(path,suffix)=>typeof path==='string'&&path.toLowerCase()===`${api.toLowerCase()}/${suffix.toLowerCase()}`;
const persist=async()=>{await mkdir(dir,{recursive:true});await writeFile(out,JSON.stringify(safe,null,2)+'\n');};
async function sql(text){const{password:dbpw}=await readDatabaseCredential(new URL('../../../../.secrets/Credenciales.env',import.meta.url),'DB-DEV');const env={...process.env,SQLCMDPASSWORD:dbpw};const r=spawnSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',text],{env,encoding:'utf8',windowsHide:true,timeout:45000,maxBuffer:1024*1024});env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;return r.error||r.status!==0?{ok:false,error:r.error?.code??'SQLCMD_FAILED'}:{ok:true,out:String(r.stdout??'')};}
function rows(value){return value.replaceAll('\r','').split('\n').map(x=>x.trim()).filter(Boolean);}
const sourceText=await readFile(fileURLToPath(import.meta.url),'utf8');
safe.harnessPreflight={
 confirmPath:matchesApiPath('/api/RAG-MarVirtual/user-registration/v1/confirm','confirm'),
 statusPath:matchesApiPath('/api/RAG-MarVirtual/user-registration/v1/status','status'),
 confirmRequestListener:sourceText.includes("matchesApiPath(new URL(request.url()).pathname,'confirm')"),
 confirmResponseWaiters:(sourceText.match(/waitForResponse\(r=>matchesApiPath\(new URL\(r\.url\(\)\)\.pathname,'confirm'\)/gu)??[]).length===2,
 statusResponseWaiter:sourceText.includes("waitForResponse(r=>matchesApiPath(new URL(r.url()).pathname,'status')"),
 confirmResponseListener:sourceText.includes("matchesApiPath(new URL(response.url()).pathname,'confirm')"),
};
if(Object.values(safe.harnessPreflight).some(v=>v!==true))throw new Error('CASE_SENSITIVE_ROUTE_PREFLIGHT_FAILED');
async function cleanupFixture(userId){
 if(!userId||!role)return{state:'NO_EXACT_FIXTURE_ID'};
 const del=await sql(`SET NOCOUNT ON;SET XACT_ABORT ON;IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51530,'IDENTITY_MISMATCH',1;DECLARE @uid UNIQUEIDENTIFIER=${q(userId)},@app UNIQUEIDENTIFIER,@rid INT;BEGIN TRY BEGIN TRANSACTION;SELECT @app=Id FROM security.Applications WHERE Code=N'HINEBA' AND IsActive=1;SELECT @rid=Id FROM security.Roles WHERE ApplicationId=@app AND Name=${q(role.name)};IF @app IS NULL OR @rid IS NULL THROW 51531,'FIXTURE_TARGET_MISSING',1;IF (SELECT COUNT(*) FROM security.Users WHERE Id=@uid AND Email=${q(email)} AND UserName=${q(email)} AND Name=${q(name)} AND Phone=${q(phone)} AND CompanyId IS NULL AND IsActive=1 AND EmailActivated=1 AND SalesActivationStatus=1)<>1 THROW 51532,'FIXTURE_USER_GUARD',1;IF (SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId=@uid AND ApplicationId=@app)<>1 OR (SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId=@uid)<>1 THROW 51533,'FIXTURE_MEMBERSHIP_GUARD',1;IF (SELECT COUNT(*) FROM security.UserRoles WHERE UserId=@uid AND RoleId=@rid)<>1 OR (SELECT COUNT(*) FROM security.UserRoles WHERE UserId=@uid)<>1 THROW 51534,'FIXTURE_ROLE_GUARD',1;DELETE FROM security.UserRoles WHERE UserId=@uid AND RoleId=@rid;IF @@ROWCOUNT<>1 THROW 51535,'FIXTURE_ROLE_DELETE',1;DELETE FROM security.ApplicationUsers WHERE UserId=@uid AND ApplicationId=@app;IF @@ROWCOUNT<>1 THROW 51536,'FIXTURE_MEMBERSHIP_DELETE',1;DELETE FROM security.RefreshTokens WHERE UserId=@uid;DELETE FROM security.Users WHERE Id=@uid AND Email=${q(email)} AND UserName=${q(email)} AND Name=${q(name)} AND Phone=${q(phone)};IF @@ROWCOUNT<>1 THROW 51537,'FIXTURE_USER_DELETE',1;COMMIT;SELECT 'CLEANED';END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK;THROW;END CATCH;`);
 if(!del.ok||!rows(del.out).includes('CLEANED'))return{state:'CLEANUP_FAILED',error:del.error??'GUARD_REJECTED'};
 const post=await sql(`SET NOCOUNT ON;IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51530,'IDENTITY_MISMATCH',1;DECLARE @uid UNIQUEIDENTIFIER=${q(userId)};SELECT (SELECT COUNT(*) FROM security.Users WHERE Id=@uid OR Email=${q(email)} OR UserName=${q(email)}), (SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId=@uid), (SELECT COUNT(*) FROM security.UserRoles WHERE UserId=@uid), (SELECT COUNT(*) FROM security.RefreshTokens WHERE UserId=@uid);`);
 const line=post.ok?rows(post.out).find(x=>/^\d+\|\d+\|\d+\|\d+$/u.test(x)):null;const counts=line?.split('|').map(Number)??null;
 return{state:counts?.every(n=>n===0)?'CLEANED_EXACT_POSTCHECK_ZERO':'POSTCHECK_NOT_ZERO',postCleanup:counts};
}
const allowed=[...['open','capture','roles','view','confirm','status','cancel'].map(x=>`POST ${api}/${x}`),'POST /api/RAG-MarVirtual/chat','POST /api/RAG-MarVirtual/application-selector/v1/search','POST /api/Auth/login','GET /api/Auth/my-screens','POST /api/Auth/logout'];

try{
 const pre=await sql(`SET NOCOUNT ON;IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51530,'IDENTITY_MISMATCH',1;SELECT (SELECT COUNT(*) FROM security.Users WHERE Email=${q(email)} OR UserName=${q(email)}), (SELECT COUNT(*) FROM security.Applications WHERE Code=N'HINEBA' AND IsActive=1);`);
 if(!pre.ok)throw new Error('SQL_PREFLIGHT_FAILED');
 const preline=rows(pre.out).find(x=>/^\d+\|\d+$/u.test(x));
 if(!preline||preline!=='0|1')throw new Error('FIXTURE_PREFLIGHT_NOT_ISOLATED');
 safe.preflight={database:'MarVirtualDb_Dev',principal:'marvirtual_dev',state:'PASS',syntheticEmailRows:0,appActive:true};
 await persist();
 await runLocalQaCase({alias:'A-CHAT',allowedEndpoints:allowed},async(page,session)=>{
   safe.authentication=session.authentication;safe.loginStatus=session.loginStatus;await page.setViewportSize({width:1440,height:900});
   const input=page.locator('input[name="question"]');
   const send=async value=>{await input.fill(value);await page.locator('form').last().getByRole('button').last().click();};
   const waitPrompt=text=>page.waitForFunction(expected=>document.querySelector('input[name="question"]')?.getAttribute('placeholder')===expected,text,{timeout:20000});
   page.on('request',request=>{try{const url=new URL(request.url());const body=request.postData()??'';if(body.includes(password)){if(url.pathname.toLowerCase()===`/api/rag-marvirtual/chat`)chatPasswordLeak=true;else if(!url.pathname.toLowerCase().endsWith('/confirm'))nonConfirmPasswordLeak=true;}}catch{}});
   page.on('response',async response=>{try{const url=new URL(response.url());const path=url.pathname.toLowerCase();if(!path.startsWith(`${api.toLowerCase()}/`))return;safe.events.push({endpoint:path.slice(api.length+1),http:response.status()});if(path.endsWith('/open')&&response.status()>=200&&response.status()<300){const body=await response.json();opened={operationId:body.operationId,conversationId:body.conversationId,viewId:body.viewId,revision:body.revision};}}catch{}});
   page.on('request',request=>{try{if(!matchesApiPath(new URL(request.url()).pathname,'confirm')||request.method()!=='POST')return;const body=request.postDataJSON();if(!firstBody)firstBody=body;else safe.replaySameRequestBody=JSON.stringify(firstBody)===JSON.stringify(body);safe.confirmOperationIds=[...(safe.confirmOperationIds??[]),guid(body.operationId)?body.operationId:null];}catch{safe.confirmRequestCapture='UNPARSED';}});
   page.on('response',async response=>{try{if(!matchesApiPath(new URL(response.url()).pathname,'confirm'))return;const body=await response.json();const parsed={http:response.status(),status:body?.status??null,resultUserId:guid(body?.resultUserId)?body.resultUserId:null};if(!firstResult)firstResult=parsed;else replayResult=parsed;}catch{}});
   try{
     await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});await page.getByText('Asistente MarVirtualAI').waitFor({timeout:20000});
     await send('Da de alta un usuario');await page.getByRole('heading',{name:'Capturando usuario'}).waitFor();await waitPrompt('¿Cuál es el correo del usuario?');
     await send(email);await waitPrompt('¿A qué aplicación tendrá acceso? Escribe para buscar y selecciona una coincidencia.');
     await send('HINEBA');const appButton=page.getByRole('button',{name:/HINEBA.*\(HINEBA\)/u}).last();await appButton.waitFor({timeout:20000});await appButton.click();
     const region=page.getByRole('region',{name:'Roles disponibles'});await region.waitFor({timeout:20000});const roleButtons=region.getByRole('button');
     for(let i=0;i<await roleButtons.count();i++){const b=roleButtons.nth(i);const text=(await b.innerText()).trim();const screenText=await b.locator('small').innerText().catch(()=>text);const n=Number(screenText.match(/(\d+)\s*pantallas?\s+activas?/iu)?.[1]??0);if(n>0){role={index:i,name:text.split(/\r?\n/u)[0].split(' · ')[0].trim(),activeScreens:n};break;}}
     if(!role)throw new Error('NO_ELIGIBLE_ROLE');safe.role={name:role.name,activeScreens:role.activeScreens};await roleButtons.nth(role.index).click();
     await waitPrompt('¿Cuál es el nombre de la cuenta nueva?');await send(name);await waitPrompt('¿Cuál es el teléfono de la cuenta nueva?');await send(phone);
     await page.getByRole('region',{name:'Resumen del usuario'}).waitFor({timeout:20000});
     const passInput=page.locator('input[name="question"][type="password"]');await passInput.waitFor({timeout:20000});safe.passwordFieldMasked=await passInput.getAttribute('type')==='password';
     await send(password);await page.getByText(/Contraseña capturada de forma segura\./u).waitFor({timeout:20000});safe.passwordAbsentFromVisibleTranscript=!(await page.locator('body').innerText()).includes(password);
     const preConfirmSnapshot=await page.evaluate(()=>{const c=window.ng.getComponent(document.querySelector('app-access-admin-page'));return c.userRegistration.snapshot();});
     if(!opened||!guid(opened.operationId)||!guid(opened.conversationId)||!guid(opened.viewId))throw new Error('OPEN_CORRELATION_MISSING');
     safe.operation={...opened};
     const firstConfirmResponse=page.waitForResponse(r=>matchesApiPath(new URL(r.url()).pathname,'confirm')&&r.request().method()==='POST',{timeout:30000});
     await page.getByRole('button',{name:'Guardar',exact:true}).click();
     const firstResponse=await firstConfirmResponse;const firstBodyJson=await firstResponse.json();firstResult={http:firstResponse.status(),status:firstBodyJson?.status??null,resultUserId:guid(firstBodyJson?.resultUserId)?firstBodyJson.resultUserId:null};safe.firstConfirm=firstResult;const userId=firstResult.resultUserId;if(firstResult.http!==200||firstResult.status!=='COMMITTED'||!guid(userId))throw new Error('FIRST_CONFIRM_NOT_COMMITTED');fixtureUserId=userId;
     safe.firstConfirmResultUserPresent=true;
     const replayResponse=page.waitForResponse(r=>matchesApiPath(new URL(r.url()).pathname,'confirm')&&r.request().method()==='POST',{timeout:30000});
     const replayBody=await page.evaluate(async({snapshot,pw})=>{const c=window.ng.getComponent(document.querySelector('app-access-admin-page'));const s=await c.userRegistrationApi.confirm(snapshot,pw);return{status:s.status,resultUserId:s.resultUserId};},{snapshot:preConfirmSnapshot,pw:password});
     const replayHttp=await replayResponse;replayResult={http:replayHttp.status(),status:replayBody.status,resultUserId:replayBody.resultUserId};
     safe.replayResponse={http:replayResult.http,status:replayResult.status,sameResultUser:replayResult.resultUserId===userId};
     const statusResponse=page.waitForResponse(r=>matchesApiPath(new URL(r.url()).pathname,'status')&&r.request().method()==='POST',{timeout:30000});
     const statusBody=await page.evaluate(async operationId=>{const c=window.ng.getComponent(document.querySelector('app-access-admin-page'));const s=await c.userRegistrationApi.status(operationId);return{status:s.status,resultUserId:s.resultUserId};},opened.operationId);const statusHttp=await statusResponse;statusResult={http:statusHttp.status(),status:statusBody.status,resultUserId:statusBody.resultUserId};
     safe.statusResponse={http:statusResult.http,status:statusResult.status,sameResultUser:statusResult.resultUserId===userId};
     safe.confirmCount=safe.confirmOperationIds?.length??0;safe.operationIdsMatch=safe.confirmOperationIds?.length===2&&safe.confirmOperationIds.every(id=>id===opened.operationId);
     safe.chatPasswordLeak=chatPasswordLeak;safe.nonConfirmPasswordLeak=nonConfirmPasswordLeak;
     safe.passwordSecretCleared=true;password='';firstBody=null;
     const check=await sql(`SET NOCOUNT ON;IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51530,'IDENTITY_MISMATCH',1;DECLARE @uid UNIQUEIDENTIFIER=${q(userId)};SELECT (SELECT COUNT(*) FROM security.Users WHERE Id=@uid AND Email=${q(email)} AND UserName=${q(email)} AND Name=${q(name)} AND Phone=${q(phone)} AND CompanyId IS NULL AND IsActive=1 AND EmailActivated=1 AND SalesActivationStatus=1), (SELECT COUNT(*) FROM security.ApplicationUsers au JOIN security.Applications a ON a.Id=au.ApplicationId WHERE au.UserId=@uid AND a.Code=N'HINEBA'), (SELECT COUNT(*) FROM security.UserRoles ur JOIN security.Roles r ON r.Id=ur.RoleId JOIN security.Applications a ON a.Id=r.ApplicationId WHERE ur.UserId=@uid AND r.Name=${q(role.name)} AND a.Code=N'HINEBA'), (SELECT COUNT(*) FROM security.UserRoles WHERE UserId=@uid);`);
     if(!check.ok)throw new Error('COMMITTED_POSTCHECK_FAILED');const line=rows(check.out).find(x=>/^\d+\|\d+\|\d+\|\d+$/u.test(x));const counts=line?.split('|').map(Number);safe.committedPostcheck={userRows:counts?.[0]??null,appMemberships:counts?.[1]??null,expectedRoleRows:counts?.[2]??null,allRoleRows:counts?.[3]??null};
     safe.primaryFlowPass=counts?.[0]===1&&counts?.[1]===1&&counts?.[2]===1&&counts?.[3]===1;
     safe.replayPass=safe.replayResponse.http===200&&safe.replayResponse.status==='COMMITTED'&&safe.replayResponse.sameResultUser&&safe.statusResponse.http===200&&safe.statusResponse.status==='COMMITTED'&&safe.statusResponse.sameResultUser&&safe.confirmCount===2&&safe.operationIdsMatch&&safe.replaySameRequestBody===true&&safe.primaryFlowPass&&safe.passwordFieldMasked&&safe.passwordAbsentFromVisibleTranscript&&!chatPasswordLeak&&!nonConfirmPasswordLeak;
     safe.state='CASE_ASSERTIONS_COMPLETE';
   }catch(e){safe.failureCode=/^[A-Z0-9_:-]{1,80}$/u.test(String(e?.message??''))?String(e.message):'T023_SANITIZED_FAILURE';throw e;}
   finally{
     try{
       if(!fixtureUserId){const recovery=await sql(`SET NOCOUNT ON;IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51530,'IDENTITY_MISMATCH',1;SELECT COUNT(*),COALESCE(CONVERT(NVARCHAR(36),MAX(Id)),N'') FROM security.Users WHERE Email=${q(email)} AND UserName=${q(email)} AND Name=${q(name)} AND Phone=${q(phone)} AND CompanyId IS NULL;`);const row=recovery.ok?rows(recovery.out).find(x=>/^\d+\|/u.test(x))?.split('|'):null;if(row?.[0]==='1'&&guid(row[1]))fixtureUserId=row[1];}
       if(fixtureUserId){safe.cleanup=await cleanupFixture(fixtureUserId);}
       else if(opened?.operationId){safe.cancelRecovery=await page.evaluate(async operationId=>{const c=window.ng.getComponent(document.querySelector('app-access-admin-page'));const before=c.userRegistration.snapshot();if(!before||before.operationId.toLowerCase()!==operationId.toLowerCase())return{state:'NO_MATCHING_FLOW_SNAPSHOT'};const latest=await c.userRegistration.status();if(!latest||latest.operationId.toLowerCase()!==operationId.toLowerCase())return{state:'STATUS_UNRECOVERED'};if(latest.status!=='PENDING')return{state:latest.status};const result=await c.userRegistration.cancel();return{state:result?.status??'CANCEL_UNCONFIRMED',sameOperation:result?.operationId?.toLowerCase()===operationId.toLowerCase()};},opened.operationId);}
     }catch{safe.cleanup??={state:'RECOVERY_UNVERIFIED'};}
     safe.passwordSecretCleared=true;password='';firstBody=null;
   }
 });
 safe.state=safe.replayPass&&safe.cleanup?.state==='CLEANED_EXACT_POSTCHECK_ZERO'?'PASS_FOCAL_DEV':'PARTIAL';
}catch(e){safe.state='PARTIAL';safe.failureCode=/^[A-Z0-9_:-]{1,80}$/u.test(String(e?.message??''))?String(e.message):safe.failureCode??'T023_SANITIZED_FAILURE';}
safe.passwordSecretCleared=typeof password==='string'&&password.length===0;password='';firstBody=null;safe.completedAt=new Date().toISOString();await persist();
console.log(JSON.stringify({state:safe.state,failureCode:safe.failureCode??null,replay:safe.replayResponse??null,status:safe.statusResponse??null,confirmCount:safe.confirmCount??null,operationIdsMatch:safe.operationIdsMatch??null,cleanup:safe.cleanup??null,postCleanup:safe.postCleanup??null,evidence:out,sha256:createHash('sha256').update(await readFile(out)).digest('hex').toUpperCase()}));
if(safe.state!=='PASS_FOCAL_DEV')process.exitCode=1;
