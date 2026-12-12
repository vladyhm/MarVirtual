import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { runLocalQaCase } from '../../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const dir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T019-AC010-05-server-boundaries-20261212/attempt-13');
const resultPath = resolve(dir, 'result.json');
const privateCorrelationPath = resolve(tmpdir(), 'spec010-t019-title-sort-attempt-13-correlation.json');
const execFileAsync = promisify(execFile);
const apiBase = '/api/RAG-MarVirtual';
const appCode = 'HINEBA';
const suffix = randomUUID().replaceAll('-', '').toLowerCase();
const code = `QA010_${suffix.toUpperCase()}`;
const route = `/__qa/spec010/t019/${suffix}`;
const titlePrefix = `T019 ${suffix} `;
const title120 = `${titlePrefix}${'t'.repeat(120 - titlePrefix.length)}`;
const title121 = `${title120}t`;
const sortInvalid = 'first';
const sortValid = '42';
const allowedEndpoints = [
  `POST ${apiBase}/application-selector/v1/search`,
  ...['open', 'capture', 'status', 'cancel'].map(action => `POST ${apiBase}/screen-registration/v1/${action}`),
];
const sha256 = value => createHash('sha256').update(value, 'utf8').digest('hex');
const result = {
  case: 'T019 / AC-010-05 — límites Title121/120 y SortOrder inválido/entero',
  observedAt: new Date().toISOString(), runtimeImageIdentity: 'NOT_OBSERVED',
  fixture: { codeLength: code.length, codeSha256: sha256(code), routeLength: route.length, routeSha256: sha256(route), title120Length: title120.length, title120Sha256: sha256(title120), title121Length: title121.length, title121Sha256: sha256(title121), sortValidType: 'integer-string' },
  preflight: 'NOT_RUN', baseline: 'NOT_RUN', phases: [], endpoints: [], httpEvents: [],
  validations: [], accepted: [], cancel: 'NOT_RUN', postcheck: 'NOT_RUN', outcome: 'BLOCKED_BEFORE_OPEN',
};
const isGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
const safeId = value => isGuid(value) ? `${value.slice(0, 8)}-…-${value.slice(-12)}` : 'INVALID';
let credential, childEnv, appId, ids, currentSnapshot, cancelAttempted = false;

async function saveReceipt() {
  result.helperSha256 = createHash('sha256').update(await readFile(fileURLToPath(import.meta.url))).digest('hex');
  await writeFile(resultPath, `${JSON.stringify(result, null, 2)}\n`);
}
async function sql(query) {
  if (!credential) {
    credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
    childEnv = { ...process.env, SQLCMDPASSWORD: credential.password };
    credential.password = '';
  }
  const { stdout } = await execFileAsync('sqlcmd', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','4096','-W','-s','|','-Q',query], { env: childEnv, windowsHide: true, encoding:'utf8', timeout:30000, maxBuffer:1024*1024 });
  return stdout.split(/\r?\n/u).map(line => line.trim()).filter(Boolean);
}
async function preflight() {
  const proof = JSON.parse(await readFile(resolve(dir,'preflight-result.json'),'utf8'));
  const expected = 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0';
  if (proof.output !== expected || !Number.isFinite(Date.parse(proof.observedAt)) || Date.now()-Date.parse(proof.observedAt)>120000) throw new Error('EXTERNAL_PREFLIGHT_NOT_FRESH');
  result.preflight = proof.output;
}
async function baseline() {
  const query = `SET NOCOUNT ON; DECLARE @N bigint=(SELECT COUNT_BIG(*) FROM security.Applications WHERE Code=N'${appCode}' AND IsActive=1); DECLARE @App uniqueidentifier=(SELECT Id FROM security.Applications WHERE Code=N'${appCode}' AND IsActive=1); SELECT CONCAT(N'APP|',@N,N'|',COALESCE(CONVERT(varchar(36),@App),N'')); SELECT CONCAT(N'CODE|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Code=N'${code}')); SELECT CONCAT(N'CODE_OP|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE TargetApplicationId=@App AND Code=N'${code}')); SELECT CONCAT(N'ROUTE|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Route=N'${route}')); SELECT CONCAT(N'ROUTE_OP|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE TargetApplicationId=@App AND Route=N'${route}')); SELECT CONCAT(N'DELETE_PERMS|',COALESCE(HAS_PERMS_BY_NAME(N'MARVIRTUAL.ScreenRegistrationOperations',N'OBJECT',N'DELETE'),0),N'|',COALESCE(HAS_PERMS_BY_NAME(N'security.Screens',N'OBJECT',N'DELETE'),0));`;
  const lines = await sql(query), row = key => lines.find(line => line.startsWith(`${key}|`))?.split('|') ?? [];
  const app=row('APP'), perms=row('DELETE_PERMS');
  if (app[1]!=='1'||!isGuid(app[2])||row('CODE')[1]!=='0'||row('CODE_OP')[1]!=='0'||row('ROUTE')[1]!=='0'||row('ROUTE_OP')[1]!=='0'||perms[1]!=='1'||perms[2]!=='1') throw new Error('EXACT_BASELINE_FAILED');
  appId=app[2]; result.baseline={application:appCode,applicationId:safeId(appId),activeCount:1,fixtureScreenCount:0,fixtureOperationCount:0,exactDeletePermissions:true};
}
function responseFor(page, action) { const path=`${apiBase}/screen-registration/v1/${action}`.toLowerCase(); return page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname.toLowerCase()===path,{timeout:30000}); }
async function invoke(page, action, args) {
  const pending=responseFor(page,action);
  const service=page.evaluate(async ({actionName,argsValue})=>{
    try { const component=window.ng?.getComponent?.(document.querySelector('app-access-admin-page')); const api=component?.screenRegistrationApi; if(!api||typeof api[actionName]!=='function') return {state:'SERVICE_UNAVAILABLE'}; const v=await api[actionName](...argsValue); return {state:'RESOLVED',status:v?.status??null,operationId:v?.operationId??null,revision:v?.revision??null,currentStep:v?.currentStep??null,targetApplicationId:v?.targetApplicationId??null,code:v?.code??null,route:v?.route??null,title:v?.title??null,sortOrder:v?.sortOrder??null,resultScreenId:v?.resultScreenId??null}; } catch { return {state:'REJECTED'}; }
  },{actionName:action,argsValue:args});
  const response=await pending, call=await service; let body=null; try{body=await response.json();}catch{}
  return {response,call,body};
}
function projectError(body, badValue) {
  const e=body?.error&&typeof body.error==='object'?body.error:body;
  let message=typeof e?.message==='string'?e.message.slice(0,200):null;
  if(message&&badValue) message=message.replaceAll(badValue,'[valor omitido]');
  return {code:typeof e?.code==='string'&&/^[A-Z0-9_]{1,64}$/u.test(e.code)?e.code:null,field:typeof e?.field==='string'&&/^[A-Za-z_]{1,32}$/u.test(e.field)?e.field:null,message};
}
async function readStatus(page, stage) {
  const s=await invoke(page,'status',[ids.operationId]);
  result.endpoints.push({action:`status-${stage}`,status:s.response.status()});
  if(s.response.status()!==200||s.call.state!=='RESOLVED'||s.call.operationId?.toLowerCase()!==ids.operationId.toLowerCase()) throw new Error(`STATUS_${stage.toUpperCase()}_UNRESOLVED`);
  currentSnapshot=s.call;
  return s.call;
}
async function cancelAndPostcheck(page) {
  if(cancelAttempted)return;
  if(!ids||!Object.values(ids).every(isGuid)||!currentSnapshot)throw new Error('CANCEL_CORRELATION_UNAVAILABLE');
  cancelAttempted=true;
  const c=await invoke(page,'cancel',[{operationId:ids.operationId,conversationId:ids.conversationId,viewId:ids.viewId}]);
  result.endpoints.push({action:'cancel',status:c.response.status()});
  result.cancel={httpStatus:c.response.status(),callState:c.call.state,status:c.body?.status??null,operationIdMatches:c.body?.operationId?.toLowerCase()===ids.operationId.toLowerCase(),resultScreenIdNull:c.body?.resultScreenId==null};
  await saveReceipt();
  if(c.response.status()!==200||c.call.state!=='RESOLVED'||c.body?.status!=='CANCELLED'||c.body?.operationId?.toLowerCase()!==ids.operationId.toLowerCase()||c.body?.resultScreenId!=null)throw new Error('CANCEL_NOT_CORRELATED');
  const query=`SET NOCOUNT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'); SELECT CONCAT(N'POSTCHECK|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App AND Status='CANCELLED' AND ResultScreenId IS NULL),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND (Code=N'${code}' OR Route=N'${route}')),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE s.ApplicationId=@App AND (s.Code=N'${code}' OR s.Route=N'${route}')),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conv),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conv));`;
  const lines=await sql(query); result.postcheck=lines.find(line=>line.startsWith('POSTCHECK|'))??'NO_POSTCHECK_ROW'; result.postcheckPass=result.postcheck==='POSTCHECK|1|1|0|0|0|0'; if(!result.postcheckPass)throw new Error('CANCEL_POSTCHECK_FAILED');
}

await mkdir(dir,{recursive:true});
try {
  if(await import('node:fs/promises').then(({access})=>access(privateCorrelationPath).then(()=>true).catch(()=>false)))throw new Error('PRIVATE_CORRELATION_FILE_EXISTS');
  await preflight(); result.phases.push('SQL_PREFLIGHT_PASS'); await saveReceipt();
  await baseline(); result.phases.push('EXACT_BASELINE_PASS'); await saveReceipt();
  await runLocalQaCase({alias:'A-CHAT',headless:true,allowedEndpoints},async(page,session)=>{
    try {
      if(session.authentication!=='AUTHENTICATED'||session.authorization!=='HISTORY_ALLOWED'||session.routePath!=='/administracion-accesos')throw new Error('A_CHAT_SESSION_NOT_VERIFIED');
      result.login={status:session.loginStatus??null,authorization:session.authorization,routePath:session.routePath};
      await page.setViewportSize({width:1440,height:900}); await page.getByRole('button',{name:'Dar de alta una pantalla'}).waitFor({state:'visible'});
      page.on('request',r=>{try{const p=new URL(r.url()).pathname;if(r.method()==='POST'&&p.toLowerCase()===`${apiBase}/chat`.toLowerCase())result.chatRequestCount=(result.chatRequestCount??0)+1;}catch{}});
      const openPending=responseFor(page,'open'); await page.getByRole('button',{name:'Dar de alta una pantalla'}).click(); const openedResponse=await openPending; result.endpoints.push({action:'open',status:openedResponse.status()}); const opened=openedResponse.ok()?await openedResponse.json():null; const req=openedResponse.request()?.postDataJSON?.(); ids={creationRequestId:req?.creationRequestId,operationId:opened?.operationId,conversationId:opened?.conversationId,viewId:opened?.viewId}; if(!openedResponse.ok()||!Object.values(ids).every(isGuid)||opened?.status!=='PENDING'||opened?.currentStep!=='APPLICATION')throw new Error('OPEN_CORRELATION_OR_STATE_INVALID'); currentSnapshot=opened; result.ids=Object.fromEntries(Object.entries(ids).map(([k,v])=>[k,safeId(v)])); await writeFile(privateCorrelationPath,JSON.stringify({createdAt:new Date().toISOString(),ids,applicationId:appId,code,route}),{flag:'wx'}); result.phases.push('OPEN_CORRELATED'); await saveReceipt();
      const searchPending=page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname.toLowerCase()===`${apiBase}/application-selector/v1/search`.toLowerCase(),{timeout:30000}); await page.locator('input[name="question"]').fill(appCode); await page.getByRole('button',{name:'Buscar aplicación'}).click(); const search=await searchPending; result.endpoints.push({action:'application-search',status:search.status()}); if(!search.ok())throw new Error(`SEARCH_HTTP_${search.status()}`); const option=page.getByRole('button',{name:'HINEBA (HINEBA)',exact:true}); await option.waitFor({state:'visible',timeout:15000}); const selectedPending=responseFor(page,'capture'); await option.click(); const selected=await selectedPending; result.endpoints.push({action:'select-application',status:selected.status()}); const selectedBody=selected.ok()?await selected.json():null; if(!selected.ok()||selectedBody?.status!=='PENDING'||selectedBody?.targetApplicationId?.toLowerCase()!==appId.toLowerCase())throw new Error('APPLICATION_SELECTION_MISMATCH'); currentSnapshot=selectedBody;
      const codeCall=await invoke(page,'capture',[currentSnapshot,'CODE',code]); result.endpoints.push({action:'capture-code-valid',status:codeCall.response.status()}); if(codeCall.response.status()!==200||codeCall.call.state!=='RESOLVED')throw new Error('CODE_SETUP_NOT_ACCEPTED'); currentSnapshot=codeCall.call;
      const routeCall=await invoke(page,'capture',[currentSnapshot,'ROUTE',route]); result.endpoints.push({action:'capture-route-setup',status:routeCall.response.status()});
      if(routeCall.response.status()!==200||routeCall.call.state!=='RESOLVED') {
        const state=await readStatus(page,'route-setup-failed'); result.routeSetup={httpStatus:routeCall.response.status(),error:projectError(routeCall.body,route),status:state.status,revision:state.revision,currentStep:state.currentStep,codeMatches:state.code===code,routeAbsent:state.route==null}; result.outcome='BLOCKED_TITLE_SORT_ROUTE_SETUP'; currentSnapshot=state;
      } else {
        currentSnapshot=routeCall.call; result.routeSetup={httpStatus:200,status:currentSnapshot.status,currentStep:currentSnapshot.currentStep,codeMatches:currentSnapshot.code===code,routeLength:route.length,routeSha256:sha256(route)};
        const badTitle=await invoke(page,'capture',[currentSnapshot,'TITLE',title121]); result.endpoints.push({action:'capture-title121',status:badTitle.response.status()}); const afterBadTitle=await readStatus(page,'title121'); const titleProjection={httpStatus:badTitle.response.status(),error:projectError(badTitle.body,title121),status:afterBadTitle.status,revision:afterBadTitle.revision,currentStep:afterBadTitle.currentStep,codePreserved:afterBadTitle.code===code,routePreserved:afterBadTitle.route===route,titleAbsent:afterBadTitle.title==null}; result.validations.push({field:'title',length:121,sha256:sha256(title121),...titleProjection}); if(badTitle.response.status()!==400||afterBadTitle.status!=='PENDING'||afterBadTitle.currentStep!=='TITLE_OPTIONAL'||afterBadTitle.code!==code||afterBadTitle.route!==route||afterBadTitle.title!=null)throw new Error('TITLE121_STATE_NOT_PRESERVED');
        const goodTitle=await invoke(page,'capture',[currentSnapshot,'TITLE',title120]); result.endpoints.push({action:'capture-title120',status:goodTitle.response.status()}); if(goodTitle.response.status()!==200||goodTitle.call.state!=='RESOLVED')throw new Error('TITLE120_NOT_ACCEPTED'); currentSnapshot=goodTitle.call; result.accepted.push({field:'title',length:120,sha256:sha256(title120),currentStep:currentSnapshot.currentStep,titleMatches:currentSnapshot.title===title120}); if(currentSnapshot.currentStep!=='SORT_ORDER_OPTIONAL'||currentSnapshot.title!==title120)throw new Error('TITLE120_SNAPSHOT_MISMATCH');
        const badSort=await invoke(page,'capture',[currentSnapshot,'SORT_ORDER',sortInvalid]); result.endpoints.push({action:'capture-sort-invalid',status:badSort.response.status()}); const afterBadSort=await readStatus(page,'sort-invalid'); result.validations.push({field:'sortOrder',valueType:'non-integer-string',valueSha256:sha256(sortInvalid),httpStatus:badSort.response.status(),error:projectError(badSort.body,sortInvalid),status:afterBadSort.status,revision:afterBadSort.revision,currentStep:afterBadSort.currentStep,codePreserved:afterBadSort.code===code,routePreserved:afterBadSort.route===route,titlePreserved:afterBadSort.title===title120,sortOrderAbsent:afterBadSort.sortOrder==null}); if(badSort.response.status()!==400||afterBadSort.status!=='PENDING'||afterBadSort.currentStep!=='SORT_ORDER_OPTIONAL'||afterBadSort.code!==code||afterBadSort.route!==route||afterBadSort.title!==title120||afterBadSort.sortOrder!=null)throw new Error('SORT_INVALID_STATE_NOT_PRESERVED');
        const goodSort=await invoke(page,'capture',[currentSnapshot,'SORT_ORDER',sortValid]); result.endpoints.push({action:'capture-sort-integer',status:goodSort.response.status()}); if(goodSort.response.status()!==200||goodSort.call.state!=='RESOLVED')throw new Error('SORT_INTEGER_NOT_ACCEPTED'); currentSnapshot=goodSort.call; result.accepted.push({field:'sortOrder',valueType:'integer-string',valueSha256:sha256(sortValid),currentStep:currentSnapshot.currentStep,sortOrder:currentSnapshot.sortOrder}); if(currentSnapshot.currentStep!=='REVIEW'||currentSnapshot.sortOrder!==42)throw new Error('SORT_INTEGER_SNAPSHOT_MISMATCH'); result.outcome='PASS_FOCAL_TITLE_SORT_LIMITS';
      }
      if(result.chatRequestCount)throw new Error('UNEXPECTED_CHAT_REQUEST'); await cancelAndPostcheck(page); result.phases.push('CANCEL_POSTCHECK_PASS'); await saveReceipt();
    } finally {
      if(ids&&Object.values(ids).every(isGuid)&&currentSnapshot&&!cancelAttempted){try{await cancelAndPostcheck(page);result.phases.push('CALLBACK_FINALLY_CANCEL_POSTCHECK_PASS');await saveReceipt();}catch{result.phases.push('CALLBACK_FINALLY_CANCEL_POSTCHECK_FAILED');await saveReceipt();}}
      if(result.postcheckPass)await import('node:fs/promises').then(({unlink})=>unlink(privateCorrelationPath).catch(()=>undefined));
    }
  });
} catch(error) {
  result.failure=/^[A-Z0-9_]{1,80}$/u.test(String(error?.message??''))?error.message:'UNCLASSIFIED_FAILURE'; result.failureStage=result.failureStage??'SETUP'; if(result.outcome==='BLOCKED_BEFORE_OPEN')result.outcome='PARTIAL';
} finally {
  if(childEnv)delete childEnv.SQLCMDPASSWORD; childEnv=undefined; if(credential)credential.password=''; await saveReceipt().catch(()=>undefined); process.stdout.write(`${JSON.stringify({preflight:result.preflight,baseline:result.baseline,phases:result.phases,routeSetup:result.routeSetup??null,validations:result.validations,accepted:result.accepted,endpoints:result.endpoints,cancel:result.cancel,postcheck:result.postcheck,outcome:result.outcome,failure:result.failure??null})}\n`);
}
