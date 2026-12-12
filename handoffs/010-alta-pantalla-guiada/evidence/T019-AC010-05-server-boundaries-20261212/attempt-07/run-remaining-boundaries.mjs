import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { runLocalQaCase } from '../../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const dir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T019-AC010-05-server-boundaries-20261212/attempt-07');
const resultPath = resolve(dir, 'result.json');
const privateCorrelationPath = resolve(tmpdir(), 'spec010-t019-boundary-attempt-07-correlation.json');
const execFileAsync = promisify(execFile);
const apiBase = '/api/RAG-MarVirtual';
const appCode = 'HINEBA';
const suffix = randomUUID().replaceAll('-', '').toLowerCase();
const code80 = `QA010_${suffix.toUpperCase()}${'X'.repeat(80 - 6 - suffix.length)}`;
const routePrefix = `/__qa/spec010/t019-boundary/${suffix}/`;
const route200 = `${routePrefix}${'r'.repeat(200 - routePrefix.length)}`;
const route201 = `${route200}r`;
const titlePrefix = `T019 ${suffix} `;
const title120 = `${titlePrefix}${'t'.repeat(120 - titlePrefix.length)}`;
const title121 = `${title120}t`;
const sortOrder = 42;
const allowedEndpoints = [
  `POST ${apiBase}/application-selector/v1/search`,
  ...['open', 'capture', 'status', 'cancel'].map(action => `POST ${apiBase}/screen-registration/v1/${action}`),
];
const result = {
  case: 'T019 / AC-010-05 — límites server-side Code/Route/Title/SortOrder — límites restantes',
  observedAt: new Date().toISOString(),
  runtimeImageIdentity: 'NOT_OBSERVED',
  fixture: {
    code80Length: code80.length, code80Sha256: createHash('sha256').update(code80).digest('hex'),
    route200Length: route200.length, route200Sha256: createHash('sha256').update(route200).digest('hex'),
    route201Length: route201.length, route201Sha256: createHash('sha256').update(route201).digest('hex'),
    title120Length: title120.length, title120Sha256: createHash('sha256').update(title120).digest('hex'),
    title121Length: title121.length, title121Sha256: createHash('sha256').update(title121).digest('hex'),
    sortOrder,
  },
  preflight: 'NOT_RUN', baseline: 'NOT_RUN', phases: [], endpoints: [],
  httpEvents: [], failureStage: null, failureClass: null,
  validation: [], accepted: [], cancel: 'NOT_RUN', postcheck: 'NOT_RUN', outcome: 'BLOCKED_BEFORE_OPEN',
};

const isGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
const safeId = value => isGuid(value) ? `${value.slice(0, 8)}-…-${value.slice(-12)}` : 'INVALID';
let credential;
let childEnv;
let appId;
let ids;
let currentSnapshot;
let pageRef;
let cancelAttempted = false;
let currentStage = 'SETUP';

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
  const { stdout } = await execFileAsync('sqlcmd', [
    '-S', '127.0.0.1,11433', '-U', 'marvirtual_dev', '-d', 'MarVirtualDb_Dev',
    '-b', '-h', '-1', '-w', '4096', '-W', '-s', '|', '-Q', query,
  ], { env: childEnv, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024 });
  return stdout.split(/\r?\n/u).map(line => line.trim()).filter(Boolean);
}

async function preflight() {
  const script = resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs');
  const { stdout } = await execFileAsync(process.execPath, [script], { windowsHide: true, encoding: 'utf8', timeout: 45000, maxBuffer: 1024 * 1024 });
  result.preflight = stdout.split(/\r?\n/u).map(line => line.trim()).find(line => line.startsWith('SQL_PREFLIGHT=')) ?? 'SQL_PREFLIGHT=NO_RESULT';
  if (result.preflight !== 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0') throw new Error('SQL_PREFLIGHT_FAILED');
}

async function baseline() {
  const query = `SET NOCOUNT ON; DECLARE @N bigint=(SELECT COUNT_BIG(*) FROM security.Applications WHERE Code=N'${appCode}' AND IsActive=1); DECLARE @App uniqueidentifier=(SELECT Id FROM security.Applications WHERE Code=N'${appCode}' AND IsActive=1); SELECT CONCAT(N'APP|',@N,N'|',COALESCE(CONVERT(varchar(36),@App),N'')); SELECT CONCAT(N'CODE80_SCREEN|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Code=N'${code80}')); SELECT CONCAT(N'CODE80_OP|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE TargetApplicationId=@App AND Code=N'${code80}')); SELECT CONCAT(N'ROUTE200_SCREEN|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Route=N'${route200}')); SELECT CONCAT(N'ROUTE200_OP|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE TargetApplicationId=@App AND Route=N'${route200}')); SELECT CONCAT(N'DELETE_PERMS|',COALESCE(HAS_PERMS_BY_NAME(N'MARVIRTUAL.ScreenRegistrationOperations',N'OBJECT',N'DELETE'),0),N'|',COALESCE(HAS_PERMS_BY_NAME(N'security.Screens',N'OBJECT',N'DELETE'),0));`;
  const lines = await sql(query);
  const row = key => lines.find(line => line.startsWith(`${key}|`))?.split('|') ?? [];
  const app = row('APP');
  const permissions = row('DELETE_PERMS');
  if (app[1] !== '1' || !isGuid(app[2]) || row('CODE80_SCREEN')[1] !== '0' || row('CODE80_OP')[1] !== '0' || row('ROUTE200_SCREEN')[1] !== '0' || row('ROUTE200_OP')[1] !== '0' || permissions[1] !== '1' || permissions[2] !== '1') throw new Error('EXACT_BASELINE_FAILED');
  appId = app[2];
  result.baseline = { application: appCode, applicationId: safeId(appId), activeCount: 1, fixtureScreenCount: 0, fixtureOperationCount: 0, exactDeletePermissions: true };
}

function responseFor(page, action, timeout = 30000) {
  const path = `${apiBase}/screen-registration/v1/${action}`.toLowerCase();
  return page.waitForResponse(response => response.request().method() === 'POST' && new URL(response.url()).pathname.toLowerCase() === path, { timeout });
}

function appApi(page) {
  return page.evaluate(() => {
    const component = window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));
    const api = component?.screenRegistrationApi;
    return Boolean(api && typeof api.capture === 'function' && typeof api.status === 'function' && typeof api.cancel === 'function');
  });
}

async function invokeService(page, action, args, waitForResponse = true) {
  const pending = waitForResponse ? responseFor(page, action, 30000) : null;
  let serviceCall;
  try { serviceCall = page.evaluate(async ({ actionName, argsValue }) => {
    try {
      const component = window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));
      const api = component?.screenRegistrationApi;
      if (!api || typeof api[actionName] !== 'function') return { state: 'SERVICE_UNAVAILABLE' };
      const value = await api[actionName](...argsValue);
      return { state: 'RESOLVED', status: value?.status ?? null, operationId: value?.operationId ?? null, revision: value?.revision ?? null, currentStep: value?.currentStep ?? null, targetApplicationId: value?.targetApplicationId ?? null, code: value?.code ?? null, route: value?.route ?? null, title: value?.title ?? null, sortOrder: value?.sortOrder ?? null, resultScreenId: value?.resultScreenId ?? null, message: value?.message ?? null };
    } catch { return { state: 'REJECTED' }; }
  }, { actionName: action, argsValue: args }); }
  catch (error) {
    result.failureStage = 'SERVICE_EVALUATE';
    result.failureClass = error?.name === 'TimeoutError' ? 'TIMEOUT' : error?.name === 'Error' ? 'EVALUATION_ERROR' : 'OTHER';
    await saveReceipt();
    throw new Error('SERVICE_EVALUATE_FAILED');
  }
  let response = null;
  if (pending) {
    try { response = await pending; } catch (error) {
      result.failureStage = `WAIT_${action.toUpperCase()}_RESPONSE`;
      result.failureClass = error?.name === 'TimeoutError' ? 'TIMEOUT' : error?.name === 'Error' ? 'WAIT_ERROR' : 'OTHER';
      await saveReceipt();
      throw new Error(`WAIT_${action.toUpperCase()}_RESPONSE_FAILED`);
    }
  }
  let call;
  try { call = await serviceCall; }
  catch (error) {
    result.failureStage = 'SERVICE_PROMISE';
    result.failureClass = error?.name === 'TimeoutError' ? 'TIMEOUT' : error?.name === 'Error' ? 'PROMISE_ERROR' : 'OTHER';
    await saveReceipt();
    throw new Error('SERVICE_PROMISE_FAILED');
  }
  let body = null;
  if (response) {
    try { body = await response.json(); } catch { body = null; }
  }
  return { response, call, body };
}

function projectSnapshot(value) {
  if (!value || typeof value !== 'object') return null;
  return {
    status: value.status ?? null,
    operationIdMatches: value.operationId?.toLowerCase() === ids?.operationId?.toLowerCase(),
    targetApplicationIdMatches: value.targetApplicationId?.toLowerCase() === appId?.toLowerCase(),
    revision: Number.isInteger(value.revision) ? value.revision : null,
    currentStep: value.currentStep ?? null,
    codeLength: typeof value.code === 'string' ? value.code.length : null,
    codeMatches: value.code === code80,
    routeLength: typeof value.route === 'string' ? value.route.length : null,
    routeMatches: value.route === route200,
    titleLength: typeof value.title === 'string' ? value.title.length : null,
    titleMatches: value.title === title120,
    sortOrder: Number.isInteger(value.sortOrder) ? value.sortOrder : null,
    resultScreenIdNull: value.resultScreenId == null,
  };
}

function projectError(body, badValue) {
  const error = body?.error && typeof body.error === 'object' ? body.error : body;
  let message = typeof error?.message === 'string' ? error.message.slice(0, 220) : null;
  if (message && badValue) message = message.replaceAll(badValue, '[valor omitido]');
  return {
    code: typeof error?.code === 'string' && /^[A-Z0-9_]{1,64}$/u.test(error.code) ? error.code : null,
    field: typeof error?.field === 'string' && /^[A-Za-z_]{1,32}$/u.test(error.field) ? error.field : null,
    message,
    snapshot: projectSnapshot(error?.snapshot),
  };
}

async function statusSnapshot(page) {
  const resultCall = await invokeService(page, 'status', [ids.operationId]);
  const httpStatus = resultCall.response?.status() ?? null;
  result.endpoints.push({ action: 'status-after-validation', status: httpStatus });
  if (httpStatus !== 200 || resultCall.call.state !== 'RESOLVED' || resultCall.call.operationId?.toLowerCase() !== ids.operationId.toLowerCase()) throw new Error('STATUS_AFTER_VALIDATION_UNRESOLVED');
  currentSnapshot = resultCall.call;
  return resultCall.call;
}

async function probeInvalid(page, { field, value, expectedStep, expectedCode, expectedRoute, expectedTitle, max, correctableBy, expectedField }) {
  currentStage = `CAPTURE_${field}_INVALID`;
  await saveReceipt();
  const call = await invokeService(page, 'capture', [currentSnapshot, field, value]);
  const httpStatus = call.response?.status() ?? null;
  result.endpoints.push({ action: `capture-${field.toLowerCase()}-invalid`, status: httpStatus });
  if (httpStatus === null) throw new Error(`INVALID_${field}_NO_RESPONSE`);
  const error = projectError(call.body, value);
  const errorMessage = error.message?.toLocaleLowerCase('es-MX') ?? '';
  const actionable = correctableBy.every(term => errorMessage.includes(term.toLocaleLowerCase('es-MX')));
  const state = await statusSnapshot(page);
  const stepPreserved = state.status === 'PENDING' && state.currentStep === expectedStep;
  const priorValuesPreserved =
    state.targetApplicationId?.toLowerCase() === appId.toLowerCase() &&
    state.code === expectedCode && state.route === expectedRoute && state.title === expectedTitle;
  result.validation.push({ field, httpStatus, callState: call.call.state, error, messageActionable: actionable, statusAfterError: { status: state.status, revision: state.revision, currentStep: state.currentStep }, stepPreserved, priorValuesPreserved, expectedLength: max ?? null });
  await saveReceipt();
  if (httpStatus !== 400 || call.call.state !== 'REJECTED' || !stepPreserved || !priorValuesPreserved || !actionable || (expectedField && error.field !== expectedField)) throw new Error(`INVALID_${field}_STATE_NOT_PRESERVED`);
}

async function captureValid(page, { field, value, expectedStep, expectedCode, expectedRoute, expectedTitle, expectedSortOrder }) {
  currentStage = `CAPTURE_${field}_VALID`;
  await saveReceipt();
  const call = await invokeService(page, 'capture', [currentSnapshot, field, value]);
  const httpStatus = call.response?.status() ?? null;
  result.endpoints.push({ action: `capture-${field.toLowerCase()}-valid`, status: httpStatus });
  if (httpStatus !== 200 || call.call.state !== 'RESOLVED' || !call.call.operationId || call.call.operationId.toLowerCase() !== ids.operationId.toLowerCase()) throw new Error(`VALID_${field}_NOT_ACCEPTED`);
  currentSnapshot = call.call;
  const correct = currentSnapshot.status === 'PENDING' && currentSnapshot.currentStep === expectedStep &&
    currentSnapshot.targetApplicationId?.toLowerCase() === appId.toLowerCase() &&
    currentSnapshot.code === expectedCode && currentSnapshot.route === expectedRoute && currentSnapshot.title === expectedTitle &&
    currentSnapshot.sortOrder === expectedSortOrder;
  result.accepted.push({ field, httpStatus, revision: currentSnapshot.revision, currentStep: currentSnapshot.currentStep, codeLength: currentSnapshot.code?.length ?? null, codeMatches: currentSnapshot.code === code80, routeLength: currentSnapshot.route?.length ?? null, routeMatches: currentSnapshot.route === route200, titleLength: currentSnapshot.title?.length ?? null, titleMatches: currentSnapshot.title === title120, sortOrder: currentSnapshot.sortOrder, stateMatchesExpectation: correct });
  await saveReceipt();
  if (!correct) throw new Error(`VALID_${field}_SNAPSHOT_MISMATCH`);
}

async function preconfirmGate() {
  const query = `SET NOCOUNT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'); SELECT CONCAT(N'GATE|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App AND Code=N'${code80}' AND Route=N'${route200}' AND Title=N'${title120}' AND SortOrder=${sortOrder} AND Status='PENDING' AND CurrentStep='REVIEW' AND ResultScreenId IS NULL),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Code=N'${code80}'),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Route=N'${route200}'),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE s.ApplicationId=@App AND (s.Code=N'${code80}' OR s.Route=N'${route200}')));`;
  const lines = await sql(query);
  result.preconfirmGate = lines.find(line => line.startsWith('GATE|')) ?? 'NO_GATE_ROW';
  if (result.preconfirmGate !== 'GATE|1|0|0|0') throw new Error('PRECONFIRM_GATE_FAILED');
}

async function cancelAndPostcheck(page) {
  if (cancelAttempted) return;
  if (!ids || !Object.values(ids).every(isGuid) || !currentSnapshot || !Number.isInteger(currentSnapshot.revision)) throw new Error('CANCEL_CORRELATION_UNAVAILABLE');
  cancelAttempted = true;
  const call = await invokeService(page, 'cancel', [{ operationId: ids.operationId, conversationId: ids.conversationId, viewId: ids.viewId }]);
  const status = call.response?.status() ?? null;
  result.endpoints.push({ action: 'cancel', status });
  const body = call.body;
  result.cancel = { httpStatus: status, callState: call.call.state, status: body?.status ?? null, operationIdMatches: body?.operationId?.toLowerCase() === ids.operationId.toLowerCase(), resultScreenIdNull: body?.resultScreenId == null };
  await saveReceipt();
  if (status !== 200 || call.call.state !== 'RESOLVED' || body?.status !== 'CANCELLED' || body?.operationId?.toLowerCase() !== ids.operationId.toLowerCase() || body?.resultScreenId != null) throw new Error('CANCEL_NOT_CORRELATED');
  const query = `SET NOCOUNT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'); SELECT CONCAT(N'POSTCHECK|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App AND Status='CANCELLED' AND ResultScreenId IS NULL),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND (Code=N'${code80}' OR Route=N'${route200}')),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE s.ApplicationId=@App AND (s.Code=N'${code80}' OR s.Route=N'${route200}')),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conv),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conv));`;
  const lines = await sql(query);
  result.postcheck = lines.find(line => line.startsWith('POSTCHECK|')) ?? 'NO_POSTCHECK_ROW';
  result.postcheckPass = result.postcheck === 'POSTCHECK|1|1|0|0|0|0';
  if (!result.postcheckPass) throw new Error('CANCEL_POSTCHECK_FAILED');
}

await mkdir(dir, { recursive: true });
try {
  if (await import('node:fs/promises').then(({ access }) => access(privateCorrelationPath).then(() => true).catch(() => false))) {
    throw new Error('PRIVATE_CORRELATION_FILE_EXISTS');
  }
  await preflight();
  result.phases.push('SQL_PREFLIGHT_PASS');
  await saveReceipt();
  process.stdout.write('SQL_PREFLIGHT_PASS\n');
  await baseline();
  result.phases.push('EXACT_BASELINE_PASS');
  await saveReceipt();
  process.stdout.write('EXACT_BASELINE_PASS; starting one synthetic flow\n');
  await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints }, async (page, session) => {
    pageRef = page;
    try {
    if (session.authentication !== 'AUTHENTICATED' || session.authorization !== 'HISTORY_ALLOWED' || session.routePath !== '/administracion-accesos') throw new Error('A_CHAT_SESSION_NOT_VERIFIED');
    result.login = { status: session.loginStatus ?? null, authorization: session.authorization, routePath: session.routePath };
    result.browser = session.browserVersion ?? 'NOT_REPORTED';
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Dar de alta una pantalla' }).waitFor({ state: 'visible' });
    let chatRequestCount = 0;
    const endpointAction = pathname => {
      if (pathname.toLowerCase() === `${apiBase}/application-selector/v1/search`.toLowerCase()) return 'application-search';
      const match = pathname.match(/\/screen-registration\/v1\/(open|capture|status|cancel)$/iu);
      return match?.[1]?.toLowerCase() ?? null;
    };
    page.on('request', request => {
      try {
        const path = new URL(request.url()).pathname;
        if (request.method() === 'POST' && path.toLowerCase() === `${apiBase}/chat`.toLowerCase()) chatRequestCount++;
        const action = endpointAction(path);
        if (request.method() === 'POST' && action) result.httpEvents.push({ event: 'request', action });
      } catch { /* path/action only */ }
    });
    page.on('response', response => {
      try {
        const request = response.request();
        const action = endpointAction(new URL(response.url()).pathname);
        if (request.method() === 'POST' && action) result.httpEvents.push({ event: 'response', action, status: response.status() });
      } catch { /* path/action/status only */ }
    });

    const openPending = responseFor(page, 'open');
    currentStage = 'OPEN';
    await page.getByRole('button', { name: 'Dar de alta una pantalla' }).click();
    const open = await openPending;
    result.endpoints.push({ action: 'open', status: open.status() });
    const opened = open.ok() ? await open.json() : null;
    const request = open.request();
    const openPayload = request?.postDataJSON?.();
    ids = { creationRequestId: openPayload?.creationRequestId, operationId: opened?.operationId, conversationId: opened?.conversationId, viewId: opened?.viewId };
    if (!open.ok() || !Object.values(ids).every(isGuid) || opened?.status !== 'PENDING' || opened?.currentStep !== 'APPLICATION') throw new Error('OPEN_CORRELATION_OR_STATE_INVALID');
    currentSnapshot = opened;
    result.ids = Object.fromEntries(Object.entries(ids).map(([key, value]) => [key, safeId(value)]));
    await writeFile(privateCorrelationPath, JSON.stringify({ createdAt: new Date().toISOString(), ids, applicationId: appId, code80, route200 } ), { flag: 'wx' });
    result.phases.push('OPEN_CORRELATED');
    await saveReceipt();

    const searchPending = page.waitForResponse(response => response.request().method() === 'POST' && new URL(response.url()).pathname.toLowerCase() === `${apiBase}/application-selector/v1/search`.toLowerCase(), { timeout: 30000 });
    currentStage = 'APPLICATION_SEARCH';
    await page.locator('input[name="question"]').fill(appCode);
    await page.getByRole('button', { name: 'Buscar aplicación' }).click();
    const search = await searchPending;
    result.endpoints.push({ action: 'application-search', status: search.status() });
    if (!search.ok()) throw new Error(`SEARCH_HTTP_${search.status()}`);
    const option = page.getByRole('button', { name: 'HINEBA (HINEBA)', exact: true });
    await option.waitFor({ state: 'visible', timeout: 15000 });
    const selectedPending = responseFor(page, 'capture');
    currentStage = 'APPLICATION_SELECTION';
    await option.click();
    const selected = await selectedPending;
    result.endpoints.push({ action: 'select-application', status: selected.status() });
    const selectedBody = selected.ok() ? await selected.json() : null;
    if (!selected.ok() || selectedBody?.status !== 'PENDING' || selectedBody?.targetApplicationId?.toLowerCase() !== appId.toLowerCase()) throw new Error('APPLICATION_SELECTION_MISMATCH');
    currentSnapshot = selectedBody;
    result.phases.push('APPLICATION_SELECTED');
    if (!await appApi(page)) throw new Error('ANGULAR_SCREEN_SERVICE_UNAVAILABLE');

    await captureValid(page, { field: 'CODE', value: code80, expectedStep: 'ROUTE', expectedCode: code80, expectedRoute: null, expectedTitle: null, expectedSortOrder: null });

    await probeInvalid(page, { field: 'ROUTE', value: route201, expectedStep: 'ROUTE', expectedCode: code80, expectedRoute: null, expectedTitle: null, max: 200, correctableBy: ['200', 'ruta'], expectedField: 'route' });
    await captureValid(page, { field: 'ROUTE', value: route200, expectedStep: 'TITLE_OPTIONAL', expectedCode: code80, expectedRoute: route200, expectedTitle: null, expectedSortOrder: null });

    await probeInvalid(page, { field: 'TITLE', value: title121, expectedStep: 'TITLE_OPTIONAL', expectedCode: code80, expectedRoute: route200, expectedTitle: null, max: 120, correctableBy: ['120', 'título'], expectedField: 'title' });
    await captureValid(page, { field: 'TITLE', value: title120, expectedStep: 'SORT_ORDER_OPTIONAL', expectedCode: code80, expectedRoute: route200, expectedTitle: title120, expectedSortOrder: null });

    await probeInvalid(page, { field: 'SORT_ORDER', value: 'no-es-entero', expectedStep: 'SORT_ORDER_OPTIONAL', expectedCode: code80, expectedRoute: route200, expectedTitle: title120, correctableBy: ['entero'], expectedField: 'sortOrder' });
    await captureValid(page, { field: 'SORT_ORDER', value: String(sortOrder), expectedStep: 'REVIEW', expectedCode: code80, expectedRoute: route200, expectedTitle: title120, expectedSortOrder: sortOrder });
    result.phases.push('REMAINING_BOUNDARIES_EXERCISED');
    result.chatRequestCount = chatRequestCount;
    if (chatRequestCount !== 0) throw new Error('UNEXPECTED_CHAT_REQUEST');
    await preconfirmGate();
    result.phases.push('PRECONFIRM_GATE_PASS');
    await cancelAndPostcheck(page);
    result.phases.push('CANCEL_POSTCHECK_PASS');
    result.outcome = 'PASS_FOCAL_REMAINING_BOUNDARIES';
    await saveReceipt();
    } finally {
      if (ids && Object.values(ids).every(isGuid) && currentSnapshot && !cancelAttempted) {
        try {
          await cancelAndPostcheck(page);
          result.phases.push('CALLBACK_FINALLY_CANCEL_POSTCHECK_PASS');
          await saveReceipt();
        } catch {
          result.phases.push('CALLBACK_FINALLY_CANCEL_POSTCHECK_FAILED');
          await saveReceipt();
        }
      }
      if (result.postcheckPass) {
        const { unlink } = await import('node:fs/promises');
        await unlink(privateCorrelationPath).catch(() => undefined);
      }
    }
  });
} catch (error) {
  result.failure = /^[A-Z0-9_]{1,80}$/u.test(String(error?.message ?? '')) ? error.message : 'UNCLASSIFIED_FAILURE';
  if (!result.failureStage) {
    result.failureStage = /^[A-Z0-9_]{1,80}$/u.test(currentStage) ? currentStage : 'UNCLASSIFIED_STAGE';
    result.failureClass = error?.name === 'TimeoutError' ? 'TIMEOUT' : error?.name === 'Error' ? 'UNCLASSIFIED_ERROR' : 'OTHER';
  }
  if (result.outcome === 'BLOCKED_BEFORE_OPEN') result.outcome = 'PARTIAL';
  if (error?.result && typeof error.result === 'object') result.sessionFailure = {
    authentication: error.result.authentication ?? null,
    authorization: error.result.authorization ?? null,
    routePath: error.result.routePath ?? null,
    formHttpStatus: error.result.formHttpStatus ?? null,
  };
} finally {
  if (childEnv) delete childEnv.SQLCMDPASSWORD;
  childEnv = undefined;
  if (credential) credential.password = '';
  await saveReceipt().catch(() => undefined);
  process.stdout.write(`${JSON.stringify({ preflight: result.preflight, baseline: result.baseline, phases: result.phases, validation: result.validation, accepted: result.accepted, endpoints: result.endpoints, cancel: result.cancel, postcheck: result.postcheck, outcome: result.outcome, failure: result.failure ?? null })}\n`);
}



