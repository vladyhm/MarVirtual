import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { runLocalQaCase } from '../../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const dir=resolve('handoffs/010-alta-pantalla-guiada/evidence/T019-AC010-05-server-boundaries-20261212/attempt-16');
const resultPath=resolve(dir,'result.json');
const privateCorrelationPath=resolve(tmpdir(),'spec010-t019-ui-route-attempt-16-correlation.json');
const execFileAsync=promisify(execFile);
const apiBase='/api/RAG-MarVirtual';
const appCode='HINEBA';
const suffix=randomUUID().replaceAll('-','').toLowerCase();
const code=`QA010_${suffix.toUpperCase()}`;
const route=`/__qa/spec010/t014/${suffix}`;
const title120=`T019 ${suffix} ${'t'.repeat(120-6-suffix.length)}`;
const title121=`${title120}t`;
const sortInvalid='first';
const sortValid='42';
const allowedEndpoints=[
  `POST ${apiBase}/application-selector/v1/search`,
  ...['open','capture','cancel'].map(action=>`POST ${apiBase}/screen-registration/v1/${action}`),
];
const sha256=value=>createHash('sha256').update(value,'utf8').digest('hex');
const result={case:'T019 / AC-010-05 — prueba Route desde la interfaz real',observedAt:new Date().toISOString(),runtimeImageIdentity:'NOT_OBSERVED',fixture:{codeLength:code.length,codeSha256:sha256(code),routeLength:route.length,routeSha256:sha256(route),title120Length:title120.length,title120Sha256:sha256(title120),title121Length:title121.length,title121Sha256:sha256(title121),sortValidType:'integer-string'},preflight:'NOT_RUN',baseline:'NOT_RUN',phases:[],endpoints:[],requests:[],responses:[],validations:[],accepted:[],chatRequestCount:0,cancel:'NOT_RUN',postcheck:'NOT_RUN',outcome:'BLOCKED_BEFORE_OPEN'};
const isGuid=value=>typeof value==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
const safeId=value=>isGuid(value)?`${value.slice(0,8)}-…-${value.slice(-12)}`:'INVALID';
let credential,childEnv,appId,ids,cancelAttempted=false,currentSnapshot;

async function saveReceipt(){result.helperSha256=createHash('sha256').update(await readFile(fileURLToPath(import.meta.url))).digest('hex');await writeFile(resultPath,`${JSON.stringify(result,null,2)}\n`);}
async function sql(query){
  if(!credential){credential=await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'),'DB-DEV');childEnv={...process.env,SQLCMDPASSWORD:credential.password};credential.password='';}
  const {stdout}=await execFileAsync('sqlcmd',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','4096','-W','-s','|','-Q',query],{env:childEnv,windowsHide:true,encoding:'utf8',timeout:30000,maxBuffer:1024*1024});
  return stdout.split(/\r?\n/u).map(line=>line.trim()).filter(Boolean);
}
async function preflight(){
  const script=resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs');
  const {stdout}=await execFileAsync(process.execPath,[script],{windowsHide:true,encoding:'utf8',timeout:45000,maxBuffer:1024*1024});
  result.preflight=stdout.split(/\r?\n/u).map(x=>x.trim()).find(x=>x.startsWith('SQL_PREFLIGHT='))??'SQL_PREFLIGHT=NO_RESULT';
  if(result.preflight!=='SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0')throw new Error('SQL_PREFLIGHT_FAILED');
}
async function baseline(){
  const query=`SET NOCOUNT ON; DECLARE @N bigint=(SELECT COUNT_BIG(*) FROM security.Applications WHERE Code=N'${appCode}' AND IsActive=1); DECLARE @App uniqueidentifier=(SELECT Id FROM security.Applications WHERE Code=N'${appCode}' AND IsActive=1); SELECT CONCAT(N'APP|',@N,N'|',COALESCE(CONVERT(varchar(36),@App),N'')); SELECT CONCAT(N'CODE_SCREEN|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Code=N'${code}')); SELECT CONCAT(N'CODE_OP|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE TargetApplicationId=@App AND Code=N'${code}')); SELECT CONCAT(N'ROUTE_SCREEN|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Route=N'${route}')); SELECT CONCAT(N'ROUTE_OP|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE TargetApplicationId=@App AND Route=N'${route}')); SELECT CONCAT(N'DELETE_PERMS|',COALESCE(HAS_PERMS_BY_NAME(N'MARVIRTUAL.ScreenRegistrationOperations',N'OBJECT',N'DELETE'),0),N'|',COALESCE(HAS_PERMS_BY_NAME(N'security.Screens',N'OBJECT',N'DELETE'),0));`;
  const lines=await sql(query),row=key=>lines.find(x=>x.startsWith(`${key}|`))?.split('|')??[];const app=row('APP'),perms=row('DELETE_PERMS');
  if(app[1]!=='1'||!isGuid(app[2])||row('CODE_SCREEN')[1]!=='0'||row('CODE_OP')[1]!=='0'||row('ROUTE_SCREEN')[1]!=='0'||row('ROUTE_OP')[1]!=='0'||perms[1]!=='1'||perms[2]!=='1')throw new Error('EXACT_BASELINE_FAILED');
  appId=app[2];result.baseline={application:appCode,applicationId:safeId(appId),activeCount:1,fixtureScreenCount:0,fixtureOperationCount:0,exactDeletePermissions:true};
}
function actionFromPath(path){
  if(path.toLowerCase()===`${apiBase}/application-selector/v1/search`.toLowerCase())return 'application-search';
  return path.match(/\/screen-registration\/v1\/(open|capture|cancel)$/iu)?.[1]?.toLowerCase()??null;
}
function responseFor(page,action){const path=action==='application-search'?`${apiBase}/application-selector/v1/search`:`${apiBase}/screen-registration/v1/${action}`;return page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname.toLowerCase()===path.toLowerCase(),{timeout:30000});}
function projectBody(body){
  if(!body||typeof body!=='object')return {jsonObject:false};
  const type=value=>value===null?'null':Array.isArray(value)?'array':typeof value;
  return {jsonObject:true,keys:Object.keys(body).sort(),types:Object.fromEntries(Object.keys(body).sort().map(k=>[k,type(body[k])])),status:typeof body.status==='string'?body.status:null,revision:Number.isInteger(body.revision)?body.revision:null,currentStep:typeof body.currentStep==='string'?body.currentStep:null,codeLength:typeof body.code==='string'?body.code.length:null,codeMatches:body.code===code,routeLength:typeof body.route==='string'?body.route.length:null,routeMatches:body.route===route,targetApplicationIdMatches:typeof body.targetApplicationId==='string'&&body.targetApplicationId.toLowerCase()===appId?.toLowerCase()};
}
function projectRequest(request){
  let payload=null;try{payload=request.postDataJSON();}catch{}
  const value=payload?.value;
  return {method:request.method(),path:new URL(request.url()).pathname,keys:payload&&typeof payload==='object'?Object.keys(payload).sort():[],types:payload&&typeof payload==='object'?Object.fromEntries(Object.keys(payload).sort().map(k=>[k,payload[k]===null?'null':Array.isArray(payload[k])?'array':typeof payload[k]])):{},field:typeof payload?.field==='string'?payload.field:null,revision:Number.isInteger(payload?.revision)?payload.revision:null,valueLength:typeof value==='string'?value.length:null,valueSha256:typeof value==='string'?sha256(value):null};
}
function projectError(body,badValue){
  const e=body?.error&&typeof body.error==='object'?body.error:body;let message=typeof e?.message==='string'?e.message.slice(0,220):null;if(message&&badValue)message=message.replaceAll(badValue,'[valor omitido]');
  return {keys:body&&typeof body==='object'?Object.keys(body).sort():[],types:body&&typeof body==='object'?Object.fromEntries(Object.keys(body).sort().map(k=>[k,body[k]===null?'null':typeof body[k]])):{},code:typeof e?.code==='string'&&/^[A-Z0-9_]{1,64}$/u.test(e.code)?e.code:null,field:typeof e?.field==='string'&&/^[A-Za-z_]{1,32}$/u.test(e.field)?e.field:null,message};
}
async function observeResponse(response,badValue=null){let body=null;try{body=await response.json();}catch{}const req=projectRequest(response.request());const event={method:req.method,path:req.path,status:response.status(),request:{keys:req.keys,types:req.types,field:req.field,revision:req.revision,valueLength:req.valueLength,valueSha256:req.valueSha256},response:response.ok()?projectBody(body):projectError(body,badValue)};result.responses.push(event);await saveReceipt();return body;}
async function captureUi(page,value,badValue=null){
  const pending=responseFor(page,'capture');await page.locator('input[name="question"]').fill(value);await page.getByRole('button',{name:'Capturar dato de pantalla'}).click();const response=await pending;result.endpoints??=[];result.endpoints.push({action:'capture',status:response.status()});const body=await observeResponse(response,badValue);return {response,body};
}
async function searchUi(page){const pending=responseFor(page,'application-search');await page.locator('input[name="question"]').fill(appCode);await page.getByRole('button',{name:'Buscar aplicación'}).click();const response=await pending;result.responses.push({method:'POST',path:new URL(response.url()).pathname,status:response.status(),request:{queryLength:appCode.length,querySha256:sha256(appCode)},response:{status:response.status()}});if(!response.ok())throw new Error(`SEARCH_HTTP_${response.status()}`);await page.getByRole('button',{name:'HINEBA (HINEBA)',exact:true}).waitFor({state:'visible',timeout:15000});const selectPending=responseFor(page,'capture');await page.getByRole('button',{name:'HINEBA (HINEBA)',exact:true}).click();const selectResponse=await selectPending;result.endpoints.push({action:'select-application',status:selectResponse.status()});const body=await observeResponse(selectResponse);if(!selectResponse.ok()||body?.targetApplicationId?.toLowerCase()!==appId.toLowerCase()||body?.status!=='PENDING')throw new Error('APPLICATION_SELECTION_MISMATCH');currentSnapshot=body;result.phases.push('APPLICATION_SELECTED');}
async function cancelAndPostcheck(page){
  if(cancelAttempted)return;if(!ids||!Object.values(ids).every(isGuid))throw new Error('CANCEL_CORRELATION_UNAVAILABLE');cancelAttempted=true;
  const pending=responseFor(page,'cancel');await page.getByRole('button',{name:'Cancelar'}).click();const response=await pending;const body=await observeResponse(response);result.endpoints.push({action:'cancel',status:response.status()});result.cancel={httpStatus:response.status(),status:body?.status??null,operationIdMatches:body?.operationId?.toLowerCase()===ids.operationId.toLowerCase(),resultScreenIdNull:body?.resultScreenId==null};await saveReceipt();if(response.status()!==200||body?.status!=='CANCELLED'||body?.operationId?.toLowerCase()!==ids.operationId.toLowerCase()||body?.resultScreenId!=null)throw new Error('CANCEL_NOT_CORRELATED');
  const query=`SET NOCOUNT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'); SELECT CONCAT(N'POSTCHECK|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App AND Status='CANCELLED' AND ResultScreenId IS NULL),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND (Code=N'${code}' OR Route=N'${route}')),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE s.ApplicationId=@App AND (s.Code=N'${code}' OR s.Route=N'${route}')),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conv),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conv));`;
  const lines=await sql(query);result.postcheck=lines.find(x=>x.startsWith('POSTCHECK|'))??'NO_POSTCHECK_ROW';result.postcheckPass=result.postcheck==='POSTCHECK|1|1|0|0|0|0';if(!result.postcheckPass)throw new Error('CANCEL_POSTCHECK_FAILED');
}

await mkdir(dir,{recursive:true});
try{
  if(await import('node:fs/promises').then(({access})=>access(privateCorrelationPath).then(()=>true).catch(()=>false)))throw new Error('PRIVATE_CORRELATION_FILE_EXISTS');
  await preflight();result.phases.push('SQL_PREFLIGHT_PASS');await saveReceipt();await baseline();result.phases.push('EXACT_BASELINE_PASS');await saveReceipt();
  await runLocalQaCase({alias:'A-CHAT',headless:true,allowedEndpoints},async(page,session)=>{
    try{
      if(session.authentication!=='AUTHENTICATED'||session.authorization!=='HISTORY_ALLOWED'||session.routePath!=='/administracion-accesos')throw new Error('A_CHAT_SESSION_NOT_VERIFIED');result.login={status:session.loginStatus??null,authorization:session.authorization,routePath:session.routePath};await page.setViewportSize({width:1440,height:900});await page.getByRole('button',{name:'Dar de alta una pantalla'}).waitFor({state:'visible'});
      page.on('request',request=>{try{const path=new URL(request.url()).pathname;if(request.method()==='POST'&&path.toLowerCase()===`${apiBase}/chat`.toLowerCase())result.chatRequestCount++;}catch{}});
      const openPending=responseFor(page,'open');await page.getByRole('button',{name:'Dar de alta una pantalla'}).click();const openResponse=await openPending;const openBody=await openResponse.json();const openRequest=openResponse.request();const openPayload=openRequest.postDataJSON();ids={creationRequestId:openPayload?.creationRequestId,operationId:openBody?.operationId,conversationId:openBody?.conversationId,viewId:openBody?.viewId};result.endpoints.push({action:'open',status:openResponse.status()});if(!openResponse.ok()||!Object.values(ids).every(isGuid)||openBody?.status!=='PENDING'||openBody?.currentStep!=='APPLICATION')throw new Error('OPEN_CORRELATION_OR_STATE_INVALID');currentSnapshot=openBody;result.ids=Object.fromEntries(Object.entries(ids).map(([k,v])=>[k,safeId(v)]));result.responses.push({method:'POST',path:new URL(openResponse.url()).pathname,status:openResponse.status(),request:{keys:Object.keys(openPayload??{}).sort(),types:Object.fromEntries(Object.entries(openPayload??{}).map(([k,v])=>[k,v===null?'null':typeof v])),creationRequestId:safeId(openPayload?.creationRequestId)},response:projectBody(openBody)});await writeFile(privateCorrelationPath,JSON.stringify({ids,appId,code,route}),{flag:'wx'});result.phases.push('OPEN_CORRELATED');await saveReceipt();
      await searchUi(page);
      const codeResult=await captureUi(page,code);if(!codeResult.response.ok()||codeResult.body?.currentStep!=='ROUTE'||codeResult.body?.status!=='PENDING')throw new Error('CODE_SETUP_NOT_ACCEPTED');currentSnapshot=codeResult.body;result.phases.push('CODE_ACCEPTED');
      const routeResult=await captureUi(page,route,route);
      if(!routeResult.response.ok()){
        result.routeFailure={httpStatus:routeResult.response.status(),error:projectError(routeResult.body,route)};
        result.outcome='FAIL_FOCAL_UI_ROUTE_RUNTIME';
      }else{
        currentSnapshot=routeResult.body;if(routeResult.body?.currentStep!=='TITLE_OPTIONAL'||routeResult.body?.route!==route)throw new Error('ROUTE_UI_STATE_MISMATCH');result.phases.push('ROUTE_ACCEPTED_UI');
        await page.locator('input[name="question"]').fill(title121);await page.getByRole('button',{name:'Capturar dato de pantalla'}).click();const titleError=(await page.locator('aside[aria-label="Captura de pantalla"] [role="alert"]').innerText().catch(()=>''));result.validations.push({field:'title',length:121,sha256:sha256(title121),networkRequest:false,messageLength:titleError.length,messageSha256:sha256(titleError)});if(!titleError.toLocaleLowerCase('es-MX').includes('120'))throw new Error('TITLE121_UI_MESSAGE_MISSING');
        const goodTitle=await captureUi(page,title120);if(!goodTitle.response.ok()||goodTitle.body?.currentStep!=='SORT_ORDER_OPTIONAL')throw new Error('TITLE120_NOT_ACCEPTED');currentSnapshot=goodTitle.body;result.accepted.push({field:'title',length:120,sha256:sha256(title120),currentStep:currentSnapshot.currentStep});
        await page.locator('input[name="question"]').fill(sortInvalid);await page.getByRole('button',{name:'Capturar dato de pantalla'}).click();const sortError=(await page.locator('aside[aria-label="Captura de pantalla"] [role="alert"]').innerText().catch(()=>''));result.validations.push({field:'sortOrder',valueType:'non-integer-string',valueSha256:sha256(sortInvalid),networkRequest:false,messageLength:sortError.length,messageSha256:sha256(sortError)});if(!sortError.toLocaleLowerCase('es-MX').includes('entero'))throw new Error('SORT_INVALID_UI_MESSAGE_MISSING');
        const goodSort=await captureUi(page,sortValid);if(!goodSort.response.ok()||goodSort.body?.currentStep!=='REVIEW'||goodSort.body?.sortOrder!==42)throw new Error('SORT_INTEGER_NOT_ACCEPTED');currentSnapshot=goodSort.body;result.accepted.push({field:'sortOrder',valueType:'integer-string',valueSha256:sha256(sortValid),currentStep:currentSnapshot.currentStep,sortOrder:currentSnapshot.sortOrder});result.outcome='PASS_FOCAL_ROUTE_TITLE_SORT_UI';
      }
      if(result.chatRequestCount)throw new Error('UNEXPECTED_CHAT_REQUEST');await cancelAndPostcheck(page);result.phases.push('CANCEL_POSTCHECK_PASS');await saveReceipt();
    }finally{
      if(ids&&Object.values(ids).every(isGuid)&&!cancelAttempted){try{await cancelAndPostcheck(page);result.phases.push('CALLBACK_FINALLY_CANCEL_POSTCHECK_PASS');await saveReceipt();}catch{result.phases.push('CALLBACK_FINALLY_CANCEL_POSTCHECK_FAILED');await saveReceipt();}}
      if(result.postcheckPass)await import('node:fs/promises').then(({unlink})=>unlink(privateCorrelationPath).catch(()=>undefined));
    }
  });
}catch(error){result.failure=/^[A-Z0-9_]{1,80}$/u.test(String(error?.message??''))?error.message:'UNCLASSIFIED_FAILURE';if(result.outcome==='BLOCKED_BEFORE_OPEN')result.outcome='PARTIAL';}
finally{if(childEnv)delete childEnv.SQLCMDPASSWORD;childEnv=undefined;if(credential)credential.password='';await saveReceipt().catch(()=>undefined);process.stdout.write(`${JSON.stringify({preflight:result.preflight,baseline:result.baseline,phases:result.phases,requests:result.requests,responses:result.responses,routeFailure:result.routeFailure??null,validations:result.validations,accepted:result.accepted,endpoints:result.endpoints,cancel:result.cancel,postcheck:result.postcheck,outcome:result.outcome,failure:result.failure??null})}\n`);}
