import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const dir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T014-AC010-01-20261211/attempt-04');
const execFileAsync = promisify(execFile);
const apiBase = '/api/RAG-MarVirtual';
const appCode = 'HINEBA';
const fixtureSuffix = randomUUID().replaceAll('-', '').toUpperCase();
const code = `QA010_${fixtureSuffix}`;
const route = `/__qa/spec010/t014/${fixtureSuffix.toLowerCase()}`;
const title = `Pantalla Ñandú T014 ${fixtureSuffix.slice(0,8)}`;
const sortOrder = 73;
const allowedEndpoints = [
  `POST ${apiBase}/application-selector/v1/search`,
  ...['open','capture','view','confirm','status','cancel'].map(action => `POST ${apiBase}/screen-registration/v1/${action}`),
];
const result = { case: 'T014/AC-010-01', fixture: { code, route, title, sortOrder }, application: appCode, phases: [], stepStates: [], endpoints: [], screenshots: [], retainedByPo: true, sqlPreflight: 'NOT_RUN', baseline: 'NOT_RUN', runtimeImageIdentity: 'NOT_OBSERVED' };
let credential;
let childEnv;
let baselineAppId;
const validGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
const esc = value => String(value).replaceAll("'", "''");
const safeId = value => validGuid(value) ? `${value.slice(0,8)}-…-${value.slice(-12)}` : 'INVALID';

async function sql(query) {
  if (!credential) {
    credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
    childEnv = { ...process.env, SQLCMDPASSWORD: credential.password };
    credential.password = '';
  }
  const { stdout } = await execFileAsync('sqlcmd', [
    '-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','4096','-W','-s','|','-Q',query,
  ], { env: childEnv, windowsHide:true, encoding:'utf8', timeout:30000, maxBuffer:1024*1024 });
  return stdout.split(/\r?\n/u).map(line => line.trim()).filter(Boolean);
}
async function runSqlPreflight() {
  const script = resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs');
  const { stdout } = await execFileAsync(process.execPath, [script], { windowsHide:true, encoding:'utf8', timeout:45000, maxBuffer:1024*1024 });
  const line = stdout.split(/\r?\n/u).map(value => value.trim()).find(value => value.startsWith('SQL_PREFLIGHT=')) ?? 'SQL_PREFLIGHT=NO_RESULT';
  result.sqlPreflight = line;
  if (line !== 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0') throw new Error('SQL_PREFLIGHT_FAILED');
}
async function runBaseline() {
  const query = `SET NOCOUNT ON; DECLARE @AppCount bigint=(SELECT COUNT_BIG(*) FROM security.Applications WHERE Code=N'${appCode}' AND IsActive=1); DECLARE @AppId uniqueidentifier=(SELECT Id FROM security.Applications WHERE Code=N'${appCode}' AND IsActive=1); SELECT CONCAT(N'APP|',@AppCount,N'|',COALESCE(CONVERT(varchar(36),@AppId),N'')); SELECT CONCAT(N'SCREEN|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@AppId AND (Code=N'${esc(code)}' OR Route=N'${esc(route)}'))); SELECT CONCAT(N'ROLESCREEN|',(SELECT COUNT_BIG(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE s.ApplicationId=@AppId AND (s.Code=N'${esc(code)}' OR s.Route=N'${esc(route)}'))); SELECT CONCAT(N'OPERATION|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE TargetApplicationId=@AppId AND (Code=N'${esc(code)}' OR Route=N'${esc(route)}')));`;
  const rows = await sql(query);
  const app = rows.find(line => line.startsWith('APP|'))?.split('|') ?? [];
  const screen = rows.find(line => line.startsWith('SCREEN|'))?.split('|') ?? [];
  const role = rows.find(line => line.startsWith('ROLESCREEN|'))?.split('|') ?? [];
  const operation = rows.find(line => line.startsWith('OPERATION|'))?.split('|') ?? [];
  if (app[1] !== '1' || !validGuid(app[2]) || screen[1] !== '0' || role[1] !== '0' || operation[1] !== '0') throw new Error('SYNTHETIC_BASELINE_FAILED');
  baselineAppId = app[2];
  result.baseline = { applicationActiveCount:1, applicationId:safeId(app[2]), screenCollisionCount:0, roleScreenCount:0, operationCollisionCount:0 };
}
function responseFor(page, action, timeout=30000) {
  return page.waitForResponse(response => {
    const url = new URL(response.url());
    return response.request().method() === 'POST' && url.pathname.toLowerCase() === `${apiBase}/screen-registration/v1/${action}`.toLowerCase();
  }, { timeout });
}
async function capture(page, value) {
  const pending = responseFor(page, 'capture');
  await page.locator('input[name="question"]').fill(value);
  await page.getByRole('button', { name: 'Capturar dato de pantalla' }).click();
  const response = await pending;
  result.endpoints.push({ action:'capture', status:response.status() });
  if (!response.ok()) throw new Error(`CAPTURE_HTTP_${response.status()}`);
  const body=await response.json();
  result.stepStates.push({currentStep:body?.currentStep??'UNKNOWN',applicationSelected:Boolean(body?.targetApplicationId),codeCaptured:Boolean(body?.code),routeCaptured:Boolean(body?.route),titleCaptured:Boolean(body?.title),sortOrderCaptured:Number.isInteger(body?.sortOrder)});
  return body;
}
async function recordPostcheck(ids, appId, screenId) {
  const query = `SET NOCOUNT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.applicationId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'),@Screen int=${screenId}; SELECT CONCAT(N'POSTCHECK|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App AND ResultScreenId=@Screen AND Code=N'${esc(code)}' AND Route=N'${esc(route)}' AND Title=N'${esc(title)}' AND SortOrder=${sortOrder} AND Status='COMMITTED' AND CurrentStep='DONE'),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE Id=@Screen AND ApplicationId=@App AND Code=N'${esc(code)}' AND Route=N'${esc(route)}' AND Title=N'${esc(title)}' AND SortOrder=${sortOrder}),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND (Code=N'${esc(code)}' OR Route=N'${esc(route)}')),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE s.Id=@Screen));`;
  const lines = await sql(query);
  const row = lines.find(line => line.startsWith('POSTCHECK|')) ?? 'NO_POSTCHECK_ROW';
  result.postcheck = row;
  result.postcheckPass = row === 'POSTCHECK|1|1|1|0';
  if (!result.postcheckPass) throw new Error('POSTCHECK_MISMATCH');
}
async function recordCancelPostcheck(ids) {
  const query = `SET NOCOUNT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${baselineAppId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'); WITH X AS (SELECT OperationId,CreationRequestId,ConversationId,ViewId,Status,CurrentStep,TargetApplicationId,Code,Route,ResultScreenId FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View) SELECT CONCAT(N'CANCEL_POSTCHECK|',(SELECT COUNT_BIG(*) FROM X WHERE Status='CANCELLED' AND CurrentStep='APPLICATION' AND TargetApplicationId IS NULL AND Code IS NULL AND Route IS NULL AND ResultScreenId IS NULL),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND (Code=N'${esc(code)}' OR Route=N'${esc(route)}')),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE s.ApplicationId=@App AND (s.Code=N'${esc(code)}' OR s.Route=N'${esc(route)}')),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conv),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conv));`;
  const lines = await sql(query);
  const row = lines.find(line => line.startsWith('CANCEL_POSTCHECK|')) ?? 'NO_CANCEL_POSTCHECK_ROW';
  result.cancelPostcheck = row;
  result.cancelPostcheckPass = row === 'CANCEL_POSTCHECK|1|0|0|0|0';
}

await mkdir(dir, { recursive:true });
try {
  await runSqlPreflight();
  result.phases.push('SQL_PREFLIGHT_PASS');
  await runBaseline();
  result.phases.push('BASELINE_PASS');
  await runLocalQaCase({ alias:'A-CHAT', headless:true, allowedEndpoints }, async (page, session) => {
    result.browser = session.browserVersion;
    result.login = { status:session.loginStatus, authorization:session.authorization, routePath:session.routePath };
    await page.setViewportSize({ width:1440, height:900 });
    await page.getByRole('button', { name:'Dar de alta una pantalla' }).waitFor({ state:'visible' });
    await writeFile(resolve(dir,'before-open-desktop-1440x900.png'), await page.screenshot({ fullPage:true }), { flag:'wx' });
    result.screenshots.push('before-open-desktop-1440x900.png');

    let runtimeIds;
    let confirmStarted = false;
    try {
    let openRequest;
    page.on('request', request => {
      const url = new URL(request.url());
      if (request.method() === 'POST' && url.pathname.toLowerCase() === `${apiBase}/screen-registration/v1/open`.toLowerCase()) openRequest=request;
    });
    const openPending = responseFor(page,'open');
    result.phases.push('OPEN_STARTED');
    await page.getByRole('button', { name:'Dar de alta una pantalla' }).click();
    const openResponse = await openPending;
    result.endpoints.push({ action:'open', status:openResponse.status() });
    openRequest = openResponse.request();
    if (!openResponse.ok() || openRequest.method() !== 'POST' || new URL(openRequest.url()).pathname.toLowerCase() !== `${apiBase}/screen-registration/v1/open`.toLowerCase()) throw new Error(`OPEN_UNVERIFIABLE_${openResponse.status()}`);
    const openPayload = openRequest.postDataJSON();
    const opened = await openResponse.json();
    const ids = runtimeIds = { creationRequestId:openPayload?.creationRequestId, operationId:opened?.operationId, conversationId:opened?.conversationId, viewId:opened?.viewId };
    if (!Object.values(ids).every(validGuid) || opened?.status !== 'PENDING' || opened?.currentStep !== 'APPLICATION') throw new Error('OPEN_SHAPE_OR_STATE_INVALID');
    result.ids = Object.fromEntries(Object.entries(ids).map(([key,value])=>[key,safeId(value)]));
    result.openRequest = { method:openRequest.method(), path:new URL(openRequest.url()).pathname, creationRequestId:safeId(openPayload?.creationRequestId) };
    result.openResponse = { httpStatus:openResponse.status(), operationId:safeId(opened?.operationId), conversationId:safeId(opened?.conversationId), viewId:safeId(opened?.viewId), status:opened?.status, currentStep:opened?.currentStep, revision:opened?.revision };
    result.openState = { status:opened.status, currentStep:opened.currentStep, revision:opened.revision };
    result.phases.push('OPEN_PENDING_APPLICATION');

    const searchPending = page.waitForResponse(response => {
      const url=new URL(response.url());
      return response.request().method()==='POST' && url.pathname.toLowerCase()===`${apiBase}/application-selector/v1/search`.toLowerCase();
    }, { timeout:30000 });
    await page.locator('input[name="question"]').fill(appCode);
    await page.getByRole('button',{name:'Buscar aplicación'}).click();
    const searchResponse=await searchPending;
    result.endpoints.push({action:'application-search',status:searchResponse.status()});
    if(!searchResponse.ok()) throw new Error(`SEARCH_HTTP_${searchResponse.status()}`);
    const option=page.getByRole('button',{name:'HINEBA (HINEBA)',exact:true});
    await option.waitFor({state:'visible',timeout:15000});
    const selectedPending=responseFor(page,'capture');
    await option.click();
    const selectedResponse=await selectedPending;
    result.endpoints.push({action:'select-application',status:selectedResponse.status()});
    if(!selectedResponse.ok()) throw new Error(`SELECT_APPLICATION_HTTP_${selectedResponse.status()}`);
    const selected=await selectedResponse.json();
    const appId=selected?.targetApplicationId;
    if(!validGuid(appId)||selected?.status!=='PENDING') throw new Error('APPLICATION_SELECTION_STATE_INVALID');
    result.application={code:appCode,name:'HINEBA',id:safeId(appId)};
    if(appId.toLowerCase()!==baselineAppId.toLowerCase()) throw new Error('APPLICATION_ID_DIFFERS_FROM_BASELINE');
    result.phases.push('APPLICATION_SELECTED');
    result.stepStates.push({currentStep:selected?.currentStep??'UNKNOWN',applicationSelected:true});

    let state=await capture(page,code);
    if(state?.code!==code||state?.currentStep!=='ROUTE') throw new Error('CODE_CAPTURE_MISMATCH');
    state=await capture(page,route);
    if(state?.route!==route||state?.currentStep!=='TITLE_OPTIONAL') throw new Error('ROUTE_CAPTURE_MISMATCH');
    state=await capture(page,title);
    if(state?.title!==title||state?.currentStep!=='SORT_ORDER_OPTIONAL') throw new Error('TITLE_CAPTURE_MISMATCH');
    state=await capture(page,String(sortOrder));
    if(state?.sortOrder!==sortOrder||state?.currentStep!=='REVIEW') throw new Error('SORT_ORDER_CAPTURE_MISMATCH');
    result.phases.push('CAPTURED_ALL_FIELDS');

    const summary=page.getByRole('region',{name:'Resumen de pantalla'});
    await summary.waitFor({state:'visible'});
    const summaryText=await summary.innerText();
    if(!summaryText.includes('HINEBA (HINEBA)')||!summaryText.includes(code)||!summaryText.includes(route)||!summaryText.includes(title)||!summaryText.includes(String(sortOrder))) throw new Error('REVIEW_SUMMARY_MISMATCH');
    result.review={application:'HINEBA (HINEBA)',code,route,title,sortOrder,visible:true};
    await writeFile(resolve(dir,'review-desktop-1440x900.png'),await page.screenshot({fullPage:true}),{flag:'wx'});
    result.screenshots.push('review-desktop-1440x900.png');

    await page.setViewportSize({ width:390, height:844 });
    await summary.waitFor({state:'visible'});
    const mobileSummaryText = await summary.innerText();
    if(!mobileSummaryText.includes('HINEBA (HINEBA)')||!mobileSummaryText.includes(code)||!mobileSummaryText.includes(route)||!mobileSummaryText.includes(title)||!mobileSummaryText.includes(String(sortOrder))) throw new Error('MOBILE_REVIEW_SUMMARY_MISMATCH');
    await writeFile(resolve(dir,'review-mobile-390x844.png'),await page.screenshot({fullPage:true}),{flag:'wx'});
    result.screenshots.push('review-mobile-390x844.png');
    result.mobileReviewVisible=true;
    await page.setViewportSize({ width:1440, height:900 });

    const gateQuery=`SET NOCOUNT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'); SELECT CONCAT(N'GATE|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App AND Code=N'${esc(code)}' AND Route=N'${esc(route)}' AND Title=N'${esc(title)}' AND SortOrder=${sortOrder} AND Status='PENDING' AND CurrentStep='REVIEW' AND ResultScreenId IS NULL),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE TargetApplicationId=@App AND (Code=N'${esc(code)}' OR Route=N'${esc(route)}')),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND (Code=N'${esc(code)}' OR Route=N'${esc(route)}')),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE s.ApplicationId=@App AND (s.Code=N'${esc(code)}' OR s.Route=N'${esc(route)}')));`;
    const gateLines=await sql(gateQuery);
    const gate=gateLines.find(line=>line.startsWith('GATE|'))??'NO_GATE_ROW';
    result.preconfirmGate=gate;
    if(gate!=='GATE|1|1|0|0'||selected?.targetApplicationId?.toLowerCase()!==appId.toLowerCase()) throw new Error('PRECONFIRM_GATE_FAILED');
    result.phases.push('PRECONFIRM_GATE_PASS');

    const confirmPending=responseFor(page,'confirm',40000);
    confirmStarted = true;
    result.phases.push('CONFIRM_STARTED_ONCE');
    await summary.getByRole('button',{name:'Guardar',exact:true}).click();
    let confirmStatus='UNKNOWN';
    try {
      const confirmResponse=await confirmPending;
      confirmStatus=confirmResponse.status();
      result.endpoints.push({action:'confirm',status:confirmStatus});
      if(confirmResponse.ok()) {
        const body=await confirmResponse.json();
        if(body?.status==='COMMITTED'&&Number.isInteger(body?.resultScreenId)) {
          result.confirm={status:body.status,resultScreenId:body.resultScreenId};
          result.phases.push('CONFIRM_COMMITTED');
        } else result.confirm={status:'RESPONSE_SHAPE_INVALID'};
      }
    } catch { result.endpoints.push({action:'confirm',status:'NO_RESPONSE'}); }
    if(!result.phases.includes('CONFIRM_COMMITTED')) {
      const verifyButton=page.getByRole('button',{name:'Verificar estado del guardado',exact:true});
      await verifyButton.waitFor({state:'visible',timeout:10000});
      const statusPending=responseFor(page,'status',30000);
      await verifyButton.click();
      const statusResponse=await statusPending;
      result.endpoints.push({action:'status-after-confirm',status:statusResponse.status()});
      if(!statusResponse.ok()) throw new Error(`STATUS_HTTP_${statusResponse.status()}`);
      const statusBody=await statusResponse.json();
      result.status={status:statusBody?.status,resultScreenId:statusBody?.resultScreenId??null};
      if(statusBody?.status!=='COMMITTED'||!Number.isInteger(statusBody?.resultScreenId)) throw new Error('STATUS_DID_NOT_CONFIRM_COMMITTED');
      result.phases.push('STATUS_CONFIRMED_COMMITTED');
    }
    const screenId=result.confirm?.resultScreenId??result.status?.resultScreenId;
    await recordPostcheck({...ids,applicationId:appId},appId,screenId);
    result.phases.push('PERSISTED_SCREEN_AND_COMMITTED_OPERATION_VERIFIED');
    } catch (error) {
      if (runtimeIds && Object.values(runtimeIds).every(validGuid) && !confirmStarted) {
        try {
          const cancelPending=responseFor(page,'cancel',20000);
          await page.getByRole('button',{name:'Cancelar',exact:true}).click({timeout:5000});
          const cancelResponse=await cancelPending;
          result.endpoints.push({action:'cancel-after-preconfirm-failure',status:cancelResponse.status()});
          const cancelBody=cancelResponse.ok()?await cancelResponse.json():null;
          result.cancelAfterFailure=cancelBody?.status??'UNVERIFIED';
          if(cancelBody?.operationId!==runtimeIds.operationId||!['CANCELLED','EXPIRED'].includes(cancelBody?.status)) result.cancelAfterFailure='RESPONSE_MISMATCH';
          else result.phases.push('CANCELLED_AFTER_PRECONFIRM_FAILURE');
        } catch { result.cancelAfterFailure='NOT_VERIFIED'; }
        try { await recordCancelPostcheck(runtimeIds); }
        catch { result.cancelPostcheck='POSTCHECK_FAILED'; result.cancelPostcheckPass=false; }
      }
      throw error;
    }
  });
  result.outcome=result.postcheckPass?'PASS_FOCAL_AC01001':'PARTIAL';
} catch(error) {
  result.outcome='PARTIAL';
  result.failure=String(error?.message??'UNSPECIFIED').slice(0,120);
  if(error?.result&&typeof error.result==='object') result.sessionFailure=error.result;
} finally {
  if(childEnv) delete childEnv.SQLCMDPASSWORD;
  childEnv=undefined;
  if(credential) credential.password='';
  await writeFile(resolve(dir,'result.json'),`${JSON.stringify(result,null,2)}\n`,{flag:'wx'}).catch(()=>undefined);
  process.stdout.write(`${result.outcome} phases=${result.phases.join(',')} endpoints=${JSON.stringify(result.endpoints)} gate=${result.preconfirmGate??'NOT_REACHED'} postcheck=${result.postcheck??'NOT_RUN'} failure=${result.failure??'NONE'}\n`);
}
