import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { samePathname } from '../../../../tools/faro-qa-runner/src/path-matcher.mjs';

const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url)));
const journalPath=resolve(root,'handoffs/012-alta-usuario-guiada/evidence/dev/restricted/T026-independent-preflight-2d47857d7c354cd6849062ebff53de35.jsonl');
const output=resolve(root,'handoffs/012-alta-usuario-guiada/evidence/qa/restricted/T026-existing-reuse-conflict-20261214.json');
const api='/api/RAG-MarVirtual/user-registration/v1';
const paths={open:`${api}/open`,capture:`${api}/capture`,roles:`${api}/roles`,confirm:`${api}/confirm`,status:`${api}/status`,cancel:`${api}/cancel`,search:'/api/RAG-MarVirtual/application-selector/v1/search',chat:'/api/RAG-MarVirtual/chat'};
const guid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(v);
const rows=(await readFile(journalPath,'utf8')).trim().split(/\r?\n/u).map(x=>JSON.parse(x));
const fx=rows.findLast(x=>x.stage==='fixture-recovery-pks'&&x.state==='PASS_EXACT')?.account;
if(!fx||!guid(fx.userId)||!guid(fx.applicationId)||fx.applicationCode!=='HINEBA'||fx.priorRoleName!=='HINADMIN'||fx.secondRoleName!=='HINVENTAS'||fx.membershipCount!==1||fx.userRoleCount!==1||fx.email===fx.userName||!/^spec012-t026-qa-reuse-[0-9a-f]{32}@example\.invalid$/iu.test(fx.email)||!/^qa-t026-[0-9a-f]{32}@example\.invalid$/iu.test(fx.userName))throw new Error('EXACT_NEW_FIXTURE_GUARD_FAILED');
const emailA=fx.email,emailB=fx.userName;
const safe={schemaVersion:1,caseId:'SPEC012 T026 TP-012-02/09 existing-account reuse replay and UserName conflict QA',state:'CLAIMED_NO_OPEN',claimedAt:new Date().toISOString(),environment:'DEV localhost:4200',fixtureJournal:'evidence/dev/restricted/T026-independent-preflight-2d47857d7c354cd6849062ebff53de35.jsonl',fixtureState:'PASS_EXACT',fixture:{accountId:fx.userId,applicationId:fx.applicationId,applicationCode:fx.applicationCode,previousRole:fx.priorRoleName,targetRole:fx.secondRoleName,emailUserNameDistinct:true,initialMemberships:fx.membershipCount,initialRoles:fx.userRoleCount},noSql:true,noPasswordCapture:true,confirmCount:0,stages:[],counts:{confirmRequests:0,chatRequests:0,applicationSelectorRequests:0}};
let persisted=false;
let current=null;
let currentPage=null;
let cancelAttempted=false;
let firstConfirmBody=null;
let firstConfirmResponse=null;
let replayBodySame=null;
let statusCalls=0;
const persist=async()=>{await mkdir(resolve(root,'handoffs/012-alta-usuario-guiada/evidence/qa/restricted'),{recursive:true});await writeFile(output,JSON.stringify(safe,null,2)+'\n',persisted?{}:{flag:'wx'});persisted=true;};
const waitResponse=(page,path,method='POST',timeout=25000)=>page.waitForResponse(r=>r.request().method()===method&&samePathname(new URL(r.url()).pathname,path),{timeout});
const json=async r=>{try{return await r.json()}catch{return null}};
const componentSnapshot=page=>page.evaluate(()=>{const c=window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));return c?{snapshot:c.userRegistration.snapshot(),notice:c.userRegistration.notice(),inputError:c.userRegistrationInputError(),prompt:document.querySelector('input[name="question"]')?.getAttribute('placeholder')??null,passwordInputs:document.querySelectorAll('input[type="password"]').length}:null;});
const compareCorrelation=(a,b)=>!!a&&!!b&&a.operationId?.toLowerCase()===b.operationId?.toLowerCase()&&a.conversationId?.toLowerCase()===b.conversationId?.toLowerCase()&&a.viewId?.toLowerCase()===b.viewId?.toLowerCase();

async function cancelExact(page,phase){
 if(cancelAttempted)return;
 const state=await componentSnapshot(page);
 if(!compareCorrelation(current,state?.snapshot)||state?.snapshot?.status!=='PENDING'){safe[`${phase}Cancel`]={attempted:false,reason:'NO_MATCHING_PENDING_OPERATION'};await persist();return;}
 const button=page.getByRole('button',{name:'Cancelar',exact:true});
 if(!await button.isVisible().catch(()=>false)){safe[`${phase}Cancel`]={attempted:false,reason:'CANCEL_BUTTON_NOT_VISIBLE'};await persist();return;}
 cancelAttempted=true;
 const responsePromise=waitResponse(page,paths.cancel).catch(()=>null);
 await button.click();
 const response=await responsePromise,body=await json(response);
 safe[`${phase}Cancel`]={attempted:true,http:response?.status()??null,status:body?.status??body?.Status??null,correlationMatches:compareCorrelation(current,body)};
 safe.stages.push(`${phase}_CANCELLED`);await persist();
}

try{
 await persist();
 await runLocalQaCase({alias:'A-CHAT',allowedEndpoints:[...Object.entries(paths).filter(([k])=>k!=='search'&&k!=='chat').map(([,p])=>`POST ${p}`),`POST ${paths.search}`,`POST ${paths.chat}`,'POST /api/Auth/login','GET /api/Auth/my-screens','POST /api/Auth/logout']},async(page,session)=>{
  currentPage=page;safe.session={authentication:session.authentication,loginStatus:session.loginStatus,formHttpStatus:session.formHttpStatus};
  await page.setViewportSize({width:1440,height:900});
  page.on('request',request=>{try{if(request.method()!=='POST')return;const path=new URL(request.url()).pathname;if(samePathname(path,paths.confirm)){safe.counts.confirmRequests++;const body=request.postDataJSON();if(!firstConfirmBody)firstConfirmBody=body;else replayBodySame=JSON.stringify(firstConfirmBody)===JSON.stringify(body);}if(samePathname(path,paths.chat))safe.counts.chatRequests++;if(samePathname(path,paths.search))safe.counts.applicationSelectorRequests++;}catch{}});
  await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});await page.getByText('Asistente MarVirtualAI').waitFor({timeout:20000});
  const input=page.locator('input[name="question"]');const send=async value=>{await input.fill(value);await page.locator('form').last().getByRole('button').last().click();};
  const waitPrompt=expected=>page.waitForFunction(value=>document.querySelector('input[name="question"]')?.getAttribute('placeholder')===value,expected,{timeout:20000});
  const begin=async phase=>{
   cancelAttempted=false;
   const responsePromise=waitResponse(page,paths.open);
   await send('Da de alta un usuario');await page.getByRole('heading',{name:'Capturando usuario'}).waitFor({timeout:20000});
   await page.getByText('¿Cuál es el correo del usuario?',{exact:true}).first().waitFor({timeout:20000});
   const response=await responsePromise,body=await json(response);
   current={operationId:body?.operationId,conversationId:body?.conversationId,viewId:body?.viewId,revision:body?.revision};
   if(response.status()!==200||!guid(current.operationId)||!guid(current.conversationId)||!guid(current.viewId)||body?.status!=='PENDING'||body?.currentStep!=='EMAIL')throw new Error(`${phase}_OPEN_INVALID`);
   safe[`${phase}Open`]={http:response.status(),status:body.status,currentStep:body.currentStep,correlation:current};safe.stages.push(`${phase}_OPEN`);await persist();
  };
  const chooseAppAndRole=async phase=>{
   const appQuery=waitResponse(page,paths.search);await send('HINEBA');const search=await appQuery,searchBody=await json(search);const apps=Array.isArray(searchBody?.items)?searchBody.items:[];
   const app=apps.find(x=>x?.code==='HINEBA'&&guid(x.applicationId));const appButton=page.getByRole('button',{name:/HINEBA.*\(HINEBA\)/u}).last();await appButton.waitFor({timeout:20000});
   safe[`${phase}Selector`]={http:search.status(),resultCount:apps.length,structuredAppFound:!!app,visibleOption:(await appButton.innerText()).trim(),sentToGeneralChat:safe.counts.chatRequests>0};
   if(search.status()!==200||!app||safe.counts.chatRequests!==0)throw new Error(`${phase}_APP_SELECTOR_INVALID`);
   const capturePromise=waitResponse(page,paths.capture),rolesPromise=waitResponse(page,paths.roles);await appButton.click();const cap=await capturePromise,capBody=await json(cap),rolesRes=await rolesPromise,rolesBody=await json(rolesRes);
   const roleItems=Array.isArray(rolesBody?.items)?rolesBody.items:[];const role=roleItems.find(x=>x?.name==='HINVENTAS'&&Number.isSafeInteger(x?.roleId)&&Array.isArray(x?.screens)&&x.screens.length>0);
   const appState=await componentSnapshot(page);safe[`${phase}Application`]={http:cap.status(),responseApplicationMatches:capBody?.targetApplicationId?.toLowerCase()===app.applicationId.toLowerCase(),selectedApplicationMatches:appState?.snapshot?.targetApplicationId?.toLowerCase()===app.applicationId.toLowerCase(),step:appState?.snapshot?.currentStep,rolesHttp:rolesRes.status(),eligibleRoleCount:roleItems.length,targetRoleAvailable:!!role,targetRoleScreens:role?.screens?.length??0};
   if(cap.status()!==200||rolesRes.status()!==200||!safe[`${phase}Application`].responseApplicationMatches||!safe[`${phase}Application`].selectedApplicationMatches||appState?.snapshot?.currentStep!=='ROLE'||!role)throw new Error(`${phase}_APPLICATION_OR_ROLE_INVALID`);
   const roleButton=page.getByRole('region',{name:'Roles disponibles'}).getByRole('button',{name:/^HINVENTAS(?:\s|$)/u}).first();await roleButton.waitFor({timeout:20000});
   const roleCapture=waitResponse(page,paths.capture);await roleButton.click();const rc=await roleCapture;const rcBody=await json(rc);const snap=await componentSnapshot(page);
   safe[`${phase}Role`]={http:rc.status(),targetRoleMatches:rcBody?.targetRoleId===role.roleId&&snap?.snapshot?.targetRoleId===role.roleId,selectedRole:snap?.snapshot?.roleName,step:snap?.snapshot?.currentStep,screens:snap?.snapshot?.screens?.length??0,existingUser:snap?.snapshot?.existingUser};
   if(rc.status()!==200||!safe[`${phase}Role`].targetRoleMatches||snap?.snapshot?.currentStep!=='REVIEW')throw new Error(`${phase}_ROLE_SELECTION_INVALID`);
   return {app,role,snapshot:snap.snapshot};
  };

  // Existing account: select existing HINEBA account and add one role.
  await begin('reuse');
  let emailCapturePromise=waitResponse(page,paths.capture);await send(emailA);let emailCapture=await emailCapturePromise;let emailBody=await json(emailCapture);let snap=await componentSnapshot(page);
  safe.reuseEmail={http:emailCapture.status(),acceptedExisting:emailCapture.status()===200&&snap?.snapshot?.existingUser===true,step:snap?.snapshot?.currentStep};
  if(emailCapture.status()!==200||snap?.snapshot?.existingUser!==true||snap?.snapshot?.currentStep!=='APPLICATION')throw new Error('EMAIL_A_NOT_REUSED');
  await waitPrompt('¿A qué aplicación tendrá acceso? Escribe para buscar y selecciona una coincidencia.');
  const selected=await chooseAppAndRole('reuse');
  const review=page.getByRole('region',{name:'Resumen del usuario'});await review.waitFor({timeout:20000});const reviewText=await review.innerText();
  const prompt=(await page.locator('input[name="question"]').getAttribute('placeholder')??'').toLowerCase();
  safe.reuseReview={existingUser:reviewText.includes('cuenta existente; se reutilizará'),emailMatches:reviewText.includes(emailA),applicationMatches:reviewText.includes('HINEBA'),roleMatches:reviewText.includes('HINVENTAS'),preservationCopy:reviewText.includes('Se conservarán los datos y roles anteriores'),priorRoleFromFixture:fx.priorRoleName,priorRolePreservedByCopy:reviewText.includes('roles anteriores'),nameNotRequested:!reviewText.includes('Nombre:'),phoneNotRequested:!reviewText.includes('Teléfono:'),passwordNotRequested:!reviewText.includes('Contraseña:')&& !prompt.includes('contraseña')&&await page.locator('input[type="password"]').count()===0,screensGranted:selected.snapshot.screens.length,canConfirm:selected.snapshot.canConfirm};
  if(!Object.entries(safe.reuseReview).filter(([k])=>k!=='priorRoleFromFixture').every(([,v])=>typeof v==='boolean'?v:true)||!safe.reuseReview.canConfirm)throw new Error('EXISTING_ACCOUNT_REVIEW_INVALID');
  const preConfirmSnapshot=selected.snapshot;
  const confirmResponsePromise=waitResponse(page,paths.confirm, 'POST',35000).catch(()=>null);
  await page.getByRole('button',{name:'Guardar',exact:true}).click();safe.confirmCount++;
  const confirmResponse=await confirmResponsePromise;let confirmJson=confirmResponse?await json(confirmResponse):null;
  if(!confirmResponse){
   const status=await page.evaluate(async id=>{const c=window.ng.getComponent(document.querySelector('app-access-admin-page'));const s=await c.userRegistration.status();return s?{operationId:s.operationId,status:s.status,resultUserId:s.resultUserId}:null;},current.operationId);
   statusCalls++;safe.reuseRecoveryStatus={statusCalls,status};
   if(status?.operationId?.toLowerCase()!==current.operationId.toLowerCase()||status.status!=='COMMITTED')throw new Error('REUSE_CONFIRM_UNCERTAIN_NOT_COMMITTED');
   confirmJson={status:status.status,resultUserId:status.resultUserId};
  }
  firstConfirmResponse={http:confirmResponse?.status()??null,status:confirmJson?.status??null,resultUserId:confirmJson?.resultUserId??null};
  safe.reuseConfirm={...firstConfirmResponse,resultMatchesFixture:firstConfirmResponse.resultUserId?.toLowerCase()===fx.userId.toLowerCase(),passwordWasNull:firstConfirmBody?.password===null,operationIdMatches:current.operationId?.toLowerCase()===firstConfirmBody?.operationId?.toLowerCase()};
  if((confirmResponse&&confirmResponse.status()!==200)||firstConfirmResponse.status!=='COMMITTED'||!safe.reuseConfirm.resultMatchesFixture||!safe.reuseConfirm.passwordWasNull||!safe.reuseConfirm.operationIdMatches)throw new Error('REUSE_CONFIRM_NOT_COMMITTED_FOR_EXISTING_USER');
  const status1=await page.evaluate(async id=>{const c=window.ng.getComponent(document.querySelector('app-access-admin-page'));const s=await c.userRegistrationApi.status(id);return s?{operationId:s.operationId,status:s.status,resultUserId:s.resultUserId}:null;},current.operationId);statusCalls++;
  safe.reuseStatus={http:200,status:status1?.status,resultMatchesFixture:status1?.resultUserId?.toLowerCase()===fx.userId.toLowerCase(),operationMatches:status1?.operationId?.toLowerCase()===current.operationId.toLowerCase()};
  if(!safe.reuseStatus.resultMatchesFixture||status1?.status!=='COMMITTED'||!safe.reuseStatus.operationMatches)throw new Error('REUSE_STATUS_MISMATCH');
  safe.reuseStatus.totalStatusCalls=statusCalls;
  const replayResponsePromise=waitResponse(page,paths.confirm,'POST',35000);
  const replay=await page.evaluate(async({snapshot})=>{const c=window.ng.getComponent(document.querySelector('app-access-admin-page'));const s=await c.userRegistrationApi.confirm(snapshot,null);return{operationId:s.operationId,status:s.status,resultUserId:s.resultUserId};},{snapshot:preConfirmSnapshot});
  const replayResponse=await replayResponsePromise;
  safe.replay={http:replayResponse.status(),status:replay.status,resultMatchesFixture:replay.resultUserId?.toLowerCase()===fx.userId.toLowerCase(),operationMatches:replay.operationId?.toLowerCase()===current.operationId.toLowerCase(),sameBody:replayBodySame===true,sameOperationId:current.operationId?.toLowerCase()===firstConfirmBody?.operationId?.toLowerCase()};
  safe.confirmCount++;
  if(replayResponse.status()!==200||replay.status!=='COMMITTED'||!safe.replay.resultMatchesFixture||!safe.replay.operationMatches||!safe.replay.sameBody||!safe.replay.sameOperationId)throw new Error('REPLAY_NOT_IDEMPOTENT');
  const status2=await page.evaluate(async id=>{const c=window.ng.getComponent(document.querySelector('app-access-admin-page'));const s=await c.userRegistrationApi.status(id);return s?{operationId:s.operationId,status:s.status,resultUserId:s.resultUserId}:null;},current.operationId);statusCalls++;
  safe.replayStatus={status:status2?.status,resultMatchesFixture:status2?.resultUserId?.toLowerCase()===fx.userId.toLowerCase(),operationMatches:status2?.operationId?.toLowerCase()===current.operationId.toLowerCase(),totalStatusCalls:statusCalls};
  if(status2?.status!=='COMMITTED'||!safe.replayStatus.resultMatchesFixture||!safe.replayStatus.operationMatches)throw new Error('REPLAY_STATUS_MISMATCH');
  safe.stages.push('EXISTING_REUSE_CONFIRMED_AND_REPLAYED');await persist();
  current=null;

  // Email B is a distinct, valid UserName already owned by Email A; capture must reject it before account creation.
  await begin('conflict');
  const conflictCapturePromise=waitResponse(page,paths.capture);
  await send(emailB);const conflictResponse=await conflictCapturePromise;const conflictBody=await json(conflictResponse);const conflictState=await componentSnapshot(page);
  await page.waitForTimeout(250);
  const alertTexts=await page.locator('[role="alert"], [role="status"]').allTextContents();
  const visible=alertTexts.map(x=>x.trim()).find(x=>x.length>0)??null;
  safe.usernameConflict={http:conflictResponse.status(),code:conflictBody?.code??conflictBody?.Code??conflictBody?.error?.code??conflictBody?.error?.Code??null,apiMessage:conflictBody?.message??conflictBody?.Message??conflictBody?.error?.message??conflictBody?.error?.Message??null,visibleMessage:visible,step:conflictState?.snapshot?.currentStep??null,status:conflictState?.snapshot?.status??null,existingUser:conflictState?.snapshot?.existingUser,correlationMatches:compareCorrelation(current,conflictState?.snapshot),noTargetAccountConfirmed:false};
  if(conflictResponse.status()!==409||safe.usernameConflict.code!=='USERNAME_CONFLICT'||safe.usernameConflict.step!=='EMAIL'||safe.usernameConflict.status!=='PENDING'||visible!=='El correo ya está asociado a otro nombre de usuario; corrígelo o cancela.'||!safe.usernameConflict.correlationMatches)throw new Error('USERNAME_CONFLICT_NOT_REJECTED_AT_EMAIL');
  await cancelExact(page,'conflict');
  safe.usernameConflict.cancelPass=safe.conflictCancel?.http===200&&safe.conflictCancel.status==='CANCELLED'&&safe.conflictCancel.correlationMatches;
  if(!safe.usernameConflict.cancelPass)throw new Error('USERNAME_CONFLICT_CANCEL_FAILED');
  current=null;
  safe.state=safe.reuseConfirm?.status==='COMMITTED'&&safe.reuseStatus?.status==='COMMITTED'&&safe.replay?.status==='COMMITTED'&&safe.replayStatus?.status==='COMMITTED'&&safe.usernameConflict.cancelPass?'PASS_FOCAL_QA':'PARTIAL';
 });
}catch(error){safe.error=String(error?.message??error).replace(/[^A-Z0-9_:-]/giu,'_').slice(0,140);if(safe.state!=='PASS_FOCAL_QA')safe.state='PARTIAL';}
finally{
 if(current&&currentPage){
  try{
   const state=await componentSnapshot(currentPage);
   if(compareCorrelation(current,state?.snapshot)&&state.snapshot.status==='PENDING')await cancelExact(currentPage,'recovery');
  }catch{}
 }
}
safe.finishedAt=new Date().toISOString();await persist();
const bytes=await readFile(output);
console.log(JSON.stringify({state:safe.state,session:safe.session,fixture:{state:safe.fixtureState,emailUserNameDistinct:safe.fixture.emailUserNameDistinct,applicationCode:safe.fixture.applicationCode,previousRole:safe.fixture.previousRole,targetRole:safe.fixture.targetRole},reuseEmail:safe.reuseEmail,reuseReview:safe.reuseReview,reuseConfirm:safe.reuseConfirm,reuseStatus:safe.reuseStatus,replay:safe.replay,replayStatus:safe.replayStatus,usernameConflict:safe.usernameConflict,conflictCancel:safe.conflictCancel,recoveryCancel:safe.recoveryCancel,confirmCount:safe.confirmCount,statusCalls,evidence:output,sha256:createHash('sha256').update(bytes).digest('hex').toUpperCase(),error:safe.error??null}));
