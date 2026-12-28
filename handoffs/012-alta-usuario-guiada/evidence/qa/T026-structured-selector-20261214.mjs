import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { samePathname } from '../../../../tools/faro-qa-runner/src/path-matcher.mjs';

const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url)));
const output=resolve(root,'handoffs/012-alta-usuario-guiada/evidence/qa/restricted/T026-structured-selector-20261214.json');
const api='/api/RAG-MarVirtual/user-registration/v1';
const searchPath='/api/RAG-MarVirtual/application-selector/v1/search';
const chatPath='/api/RAG-MarVirtual/chat';
const paths={open:`${api}/open`,capture:`${api}/capture`,roles:`${api}/roles`,cancel:`${api}/cancel`,search:searchPath,chat:chatPath};
const guid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(v);
const safe={schemaVersion:1,caseId:'SPEC012 T026 TP-012-04 structured Application and Role selector QA',state:'RUNNING',startedAt:new Date().toISOString(),environment:'DEV localhost:4200',fixture:'one synthetic email operation; no account Confirm',noConfirm:true,noSql:true,stages:[],counts:{selectorRequests:0,generalChatRequests:0}};
let persisted=false;
let operation=null;
let cancelAttempted=false;
const persist=async()=>{await mkdir(resolve(root,'handoffs/012-alta-usuario-guiada/evidence/qa/restricted'),{recursive:true});await writeFile(output,JSON.stringify(safe,null,2)+'\n',persisted?{}:{flag:'wx'});persisted=true;};
const waitResponse=(page,path)=>page.waitForResponse(r=>r.request().method()==='POST'&&samePathname(new URL(r.url()).pathname,path),{timeout:20000});
const responseBody=async response=>{try{return await response.json()}catch{return null}};
const currentUserState=async page=>page.evaluate(()=>{const c=window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));const s=c?.userRegistration?.snapshot?.();return s?{operationId:s.operationId,conversationId:s.conversationId,viewId:s.viewId,revision:s.revision,status:s.status,currentStep:s.currentStep,targetApplicationId:s.targetApplicationId,targetRoleId:s.targetRoleId,applicationCode:s.applicationCode,roleName:s.roleName}:null;});

try{
 safe.claimedAt=new Date().toISOString();
 safe.state='CLAIMED_NO_OPEN';
 await persist();
 await runLocalQaCase({alias:'A-CHAT',allowedEndpoints:[`POST ${paths.open}`,`POST ${paths.capture}`,`POST ${paths.roles}`,`POST ${paths.cancel}`,`POST ${paths.search}`,`POST ${paths.chat}`]},async(page,session)=>{
  safe.state='RUNNING';
  safe.session={authentication:session.authentication,loginStatus:session.loginStatus,formHttpStatus:session.formHttpStatus};
  await page.setViewportSize({width:1440,height:900});
  page.on('request',request=>{try{if(request.method()!=='POST')return;const path=new URL(request.url()).pathname;if(samePathname(path,paths.search))safe.counts.selectorRequests++;if(samePathname(path,paths.chat))safe.counts.generalChatRequests++;}catch{}});
  await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});
  await page.getByText('Asistente MarVirtualAI').waitFor({timeout:20000});
  const input=page.locator('input[name="question"]');
  const openPromise=waitResponse(page,paths.open);
  await input.fill('Da de alta un usuario');
  await page.locator('form').last().getByRole('button').last().click();
  const openResponse=await openPromise;const openJson=await responseBody(openResponse);
  await page.getByRole('heading',{name:'Capturando usuario'}).waitFor({timeout:20000});
  await page.getByText('¿Cuál es el correo del usuario?',{exact:true}).first().waitFor({timeout:20000});
  operation={operationId:openJson?.operationId,conversationId:openJson?.conversationId,viewId:openJson?.viewId,revision:openJson?.revision};
  if(!guid(operation.operationId)||!guid(operation.conversationId)||!guid(operation.viewId))throw new Error('OPEN_CORRELATION_INVALID');
  safe.stages.push('OPEN');safe.open={http:openResponse.status(),status:openJson?.status??null,currentStep:openJson?.currentStep??null,correlation:operation};await persist();

  const email=`spec012-selector-${randomUUID().replaceAll('-','')}@example.invalid`;
  const cancelCurrent=async()=>{
   if(cancelAttempted)return;
   const button=page.getByRole('button',{name:'Cancelar',exact:true});
   if(!await button.isVisible().catch(()=>false)){safe.cancel={http:null,status:'NOT_ATTEMPTED',operationMatches:false};return;}
   cancelAttempted=true;
   const pending=waitResponse(page,paths.cancel).catch(()=>null);
   await button.click();
   const response=await pending;const body=await responseBody(response);
   safe.cancel={http:response?.status()??null,status:body?.status??null,operationMatches:body?.operationId?.toLowerCase()===operation.operationId.toLowerCase()&&body?.conversationId?.toLowerCase()===operation.conversationId.toLowerCase()&&body?.viewId?.toLowerCase()===operation.viewId.toLowerCase()};
   safe.stages.push('CANCEL_ATTEMPTED_ONCE');await persist();
  };
  try{
  const emailResponsePromise=waitResponse(page,paths.capture);
  await input.fill(email);await page.locator('form').last().getByRole('button').last().click();
  const emailResponse=await emailResponsePromise;const emailBody=await responseBody(emailResponse);
  const afterEmail=await currentUserState(page);
  safe.emailCapture={http:emailResponse.status(),status:emailBody?.status??null,currentStep:afterEmail?.currentStep??null,operationMatches:afterEmail?.operationId===operation.operationId};
  if(emailResponse.status()!==200||afterEmail?.currentStep!=='APPLICATION'||afterEmail?.operationId!==operation.operationId)throw new Error('EMAIL_DID_NOT_ADVANCE_TO_APPLICATION');
  safe.stages.push('EMAIL_CAPTURED');await persist();

  const selectorPromise=waitResponse(page,paths.search);
  await input.fill('HINEBA');await page.locator('form').last().getByRole('button').last().click();
  const selectorResponse=await selectorPromise;const selectorBody=await responseBody(selectorResponse);
  const items=Array.isArray(selectorBody?.items)?selectorBody.items:[];
  const app=items.find(x=>typeof x?.code==='string'&&x.code.toUpperCase()==='HINEBA'&&guid(x.applicationId));
  await page.getByText('Selecciona la aplicación correcta por nombre y código.',{exact:true}).waitFor({timeout:20000});
  const appButton=page.getByRole('button',{name:/HINEBA.*\(HINEBA\)/u}).last();await appButton.waitFor({timeout:20000});
  safe.applicationSearch={http:selectorResponse.status(),itemsReturned:items.length,structuredMatch:!!app,code:app?.code??null,name:app?.name??null,visiblePrompt:'Selecciona la aplicación correcta por nombre y código.',visibleOption:await appButton.innerText(),notSentToGeneralChat:safe.counts.generalChatRequests===0,selectorRequests:safe.counts.selectorRequests};
  if(selectorResponse.status()!==200||!app||safe.counts.selectorRequests!==1||safe.counts.generalChatRequests!==0)throw new Error('STRUCTURED_APPLICATION_SEARCH_FAILED');
  safe.stages.push('APPLICATION_MATCH_RENDERED');await persist();

  const applicationCapturePromise=waitResponse(page,paths.capture);
  const roleListPromise=waitResponse(page,paths.roles);
  await appButton.click();
  const applicationCapture=await applicationCapturePromise;const applicationBody=await responseBody(applicationCapture);
  const rolesResponse=await roleListPromise;const rolesBody=await responseBody(rolesResponse);
  const roleItems=Array.isArray(rolesBody?.items)?rolesBody.items:[];
  const role=roleItems.find(x=>x?.name==='HINVENTAS'&&Number.isSafeInteger(x?.roleId)&&Array.isArray(x?.screens)&&x.screens.length>0);
  const applicationAfter=await currentUserState(page);
  safe.applicationSelection={http:applicationCapture.status(),responseApplicationId:applicationBody?.targetApplicationId??null,selectedApplicationId:applicationAfter?.targetApplicationId??null,selectedCode:applicationAfter?.applicationCode??null,structuredMatch:applicationAfter?.targetApplicationId?.toLowerCase()===app.applicationId.toLowerCase(),currentStep:applicationAfter?.currentStep??null,rolesHttp:rolesResponse.status(),eligibleRoleCount:roleItems.length,chosenRoleAvailable:!!role,chosenRoleScreenCount:role?.screens?.length??0};
  if(applicationCapture.status()!==200||rolesResponse.status()!==200||applicationAfter?.targetApplicationId?.toLowerCase()!==app.applicationId.toLowerCase()||applicationAfter?.currentStep!=='ROLE'||!role)throw new Error('APPLICATION_SELECTION_OR_ROLE_ELIGIBILITY_FAILED');
  safe.stages.push('APPLICATION_SELECTED_ROLE_LISTED');await persist();

  const roleButton=page.getByRole('region',{name:'Roles disponibles'}).getByRole('button',{name:/^HINVENTAS(?:\s|$)/u}).first();
  await roleButton.waitFor({timeout:20000});
  const roleVisible=await roleButton.innerText();
  const roleCapturePromise=waitResponse(page,paths.capture);
  await roleButton.click();
  const roleCapture=await roleCapturePromise;const roleCaptureBody=await responseBody(roleCapture);
  await page.waitForFunction(()=>window.ng?.getComponent?.(document.querySelector('app-access-admin-page'))?.userRegistration?.snapshot?.()?.currentStep==='NAME',{},{timeout:20000}).catch(()=>{});
  const afterRole=await currentUserState(page);
  safe.roleSelection={visibleOption:roleVisible,http:roleCapture.status(),targetRoleId:roleCaptureBody?.targetRoleId??null,selectedRoleId:afterRole?.targetRoleId??null,selectedRoleName:afterRole?.roleName??null,applicationIdMatches:afterRole?.targetApplicationId?.toLowerCase()===app.applicationId.toLowerCase(),structuredRoleMatch:afterRole?.targetRoleId===role.roleId,selectedStep:afterRole?.currentStep??null,screenCount:role.screens.length};
  if(roleCapture.status()!==200||!safe.roleSelection.structuredRoleMatch||!safe.roleSelection.applicationIdMatches||afterRole?.currentStep!=='NAME')throw new Error('STRUCTURED_ROLE_SELECTION_FAILED');
  safe.stages.push('ROLE_SELECTED');await persist();

  await cancelCurrent();
  safe.state=safe.cancel.http===200&&safe.cancel.status==='CANCELLED'&&safe.cancel.operationMatches&&safe.applicationSearch.notSentToGeneralChat&&safe.applicationSelection.structuredMatch&&safe.roleSelection.structuredRoleMatch?'PASS_FOCAL_QA':'PARTIAL';
  }finally{if(operation&&!cancelAttempted)await cancelCurrent();}
 });
}catch(error){safe.error=String(error?.message??error).replace(/[^A-Z0-9_:-]/giu,'_').slice(0,120);if(safe.state==='RUNNING')safe.state='PARTIAL';}

safe.finishedAt=new Date().toISOString();
await persist();
const bytes=await readFile(output);
console.log(JSON.stringify({state:safe.state,session:safe.session,stages:safe.stages,open:safe.open?{http:safe.open.http,status:safe.open.status,currentStep:safe.open.currentStep}:null,emailCapture:safe.emailCapture,applicationSearch:safe.applicationSearch,applicationSelection:safe.applicationSelection,roleSelection:safe.roleSelection,cancel:safe.cancel,noConfirm:true,noSql:true,evidence:output,sha256:createHash('sha256').update(bytes).digest('hex').toUpperCase(),error:safe.error??null}));
