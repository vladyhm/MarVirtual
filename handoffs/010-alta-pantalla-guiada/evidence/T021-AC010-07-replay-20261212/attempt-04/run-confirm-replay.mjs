import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const dir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T021-AC010-07-replay-20261212/attempt-04');
const resultPath = resolve(dir, 'result.json');
const execFileAsync = promisify(execFile);
const apiBase = '/api/RAG-MarVirtual';
const appCode = 'HINEBA';
const suffix = randomUUID().replaceAll('-', '').toLowerCase();
const code = `QA010_REPLAY_${suffix.slice(0, 20).toUpperCase()}`;
const route = `/__qa/spec010/t021-replay/${suffix}`;
const title = `Pantalla QA T021 replay ${suffix.slice(0, 8)}`;
const sortOrder = 83;
const allowedEndpoints = [
  `POST ${apiBase}/application-selector/v1/search`,
  ...['open', 'capture', 'view', 'confirm', 'status', 'cancel'].map(action => `POST ${apiBase}/screen-registration/v1/${action}`),
];
const result = {
  case: 'T021 / AC-010-07 — repetición exacta de la misma confirmación',
  observedAt: new Date().toISOString(),
  runtimeImageIdentity: 'NOT_OBSERVED',
  fixture: { codeLength: code.length, codeSha256: createHash('sha256').update(code).digest('hex'), route, title, sortOrder },
  sqlPreflight: 'NOT_RUN', baseline: 'NOT_RUN', phases: [], endpoints: [],
  firstConfirm: 'NOT_RUN', replay: 'NOT_RUN', commitPostcheck: 'NOT_RUN',
  cleanup: 'NOT_RUN', cleanupPostcheck: 'NOT_RUN', outcome: 'BLOCKED_BEFORE_OPEN',
};

const isGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
const safeId = value => isGuid(value) ? `${value.slice(0, 8)}-…-${value.slice(-12)}` : 'INVALID';
const esc = value => String(value).replaceAll("'", "''");
let credential;
let childEnv;
let appId;
let ids;
let confirmStarted = false;
let committedScreenId;
let currentSnapshot;
let cleanupAttempted = false;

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
  result.sqlPreflight = stdout.split(/\r?\n/u).map(line => line.trim()).find(line => line.startsWith('SQL_PREFLIGHT=')) ?? 'SQL_PREFLIGHT=NO_RESULT';
  if (result.sqlPreflight !== 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0') throw new Error('SQL_PREFLIGHT_FAILED');
}

async function baseline() {
  const query = `SET NOCOUNT ON; DECLARE @N bigint=(SELECT COUNT_BIG(*) FROM security.Applications WHERE Code=N'${appCode}' AND IsActive=1); DECLARE @App uniqueidentifier=(SELECT Id FROM security.Applications WHERE Code=N'${appCode}' AND IsActive=1); SELECT CONCAT(N'APP|',@N,N'|',COALESCE(CONVERT(varchar(36),@App),N'')); SELECT CONCAT(N'SCREEN_CODE|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Code=N'${code}')); SELECT CONCAT(N'SCREEN_ROUTE|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Route=N'${route}')); SELECT CONCAT(N'OP_CODE|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE TargetApplicationId=@App AND Code=N'${code}')); SELECT CONCAT(N'OP_ROUTE|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE TargetApplicationId=@App AND Route=N'${route}')); SELECT CONCAT(N'DELETE_PERMS|',COALESCE(HAS_PERMS_BY_NAME(N'MARVIRTUAL.ScreenRegistrationOperations',N'OBJECT',N'DELETE'),0),N'|',COALESCE(HAS_PERMS_BY_NAME(N'security.Screens',N'OBJECT',N'DELETE'),0));`;
  const lines = await sql(query);
  const row = key => lines.find(line => line.startsWith(`${key}|`))?.split('|') ?? [];
  const app = row('APP');
  const permissions = row('DELETE_PERMS');
  if (app[1] !== '1' || !isGuid(app[2]) || row('SCREEN_CODE')[1] !== '0' || row('SCREEN_ROUTE')[1] !== '0' || row('OP_CODE')[1] !== '0' || row('OP_ROUTE')[1] !== '0' || permissions[1] !== '1' || permissions[2] !== '1') throw new Error('EXACT_BASELINE_FAILED');
  appId = app[2];
  result.baseline = { application: appCode, applicationId: safeId(appId), activeCount: 1, screenCodeCount: 0, screenRouteCount: 0, operationCodeCount: 0, operationRouteCount: 0, exactDeletePermissions: true };
}

function responseFor(page, action, timeout = 30000) {
  const path = `${apiBase}/screen-registration/v1/${action}`.toLowerCase();
  return page.waitForResponse(response => response.request().method() === 'POST' && new URL(response.url()).pathname.toLowerCase() === path, { timeout });
}

async function capture(page, value) {
  const pending = responseFor(page, 'capture');
  await page.locator('input[name="question"]').fill(value);
  await page.getByRole('button', { name: 'Capturar dato de pantalla' }).click();
  const response = await pending;
  result.endpoints.push({ action: 'capture', status: response.status() });
  if (!response.ok()) throw new Error(`CAPTURE_HTTP_${response.status()}`);
  const snapshot = await response.json();
  currentSnapshot = snapshot;
  return snapshot;
}

async function verifyCommitted(screenId) {
  const query = `SET NOCOUNT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'),@Screen int=${screenId}; SELECT CONCAT(N'POSTCHECK|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App AND ResultScreenId=@Screen AND Code=N'${code}' AND Route=N'${route}' AND Title=N'${title}' AND SortOrder=${sortOrder} AND Status='COMMITTED' AND CurrentStep='DONE'),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE Id=@Screen AND ApplicationId=@App AND Code=N'${code}' AND Route=N'${route}' AND Title=N'${title}' AND SortOrder=${sortOrder}),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Code=N'${code}'),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Route=N'${route}'),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens WHERE ScreenId=@Screen));`;
  const lines = await sql(query);
  const row = lines.find(line => line.startsWith('POSTCHECK|')) ?? 'NO_POSTCHECK_ROW';
  result.commitPostcheck = row;
  result.commitPostcheckPass = row === 'POSTCHECK|1|1|1|1|1|0';
  if (!result.commitPostcheckPass) throw new Error('COMMIT_POSTCHECK_MISMATCH');
}

async function preconfirmGate() {
  const query = `SET NOCOUNT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'); SELECT CONCAT(N'GATE|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App AND Code=N'${code}' AND Route=N'${route}' AND Title=N'${title}' AND SortOrder=${sortOrder} AND Status='PENDING' AND CurrentStep='REVIEW' AND Revision=${currentSnapshot?.revision ?? -1} AND ResultScreenId IS NULL),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Code=N'${code}'),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Route=N'${route}'),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE s.ApplicationId=@App AND (s.Code=N'${code}' OR s.Route=N'${route}')));`;
  const lines = await sql(query);
  result.preconfirmGate = lines.find(line => line.startsWith('GATE|')) ?? 'NO_GATE_ROW';
  if (result.preconfirmGate !== 'GATE|1|0|0|0') throw new Error('PRECONFIRM_GATE_FAILED');
}

async function cleanupCommitted(screenId) {
  const query = `SET NOCOUNT ON; SET XACT_ABORT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'),@Screen int=${screenId}; BEGIN TRY BEGIN TRANSACTION; IF (SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App AND ResultScreenId=@Screen AND Code=N'${code}' AND Route=N'${route}' AND Title=N'${title}' AND SortOrder=${sortOrder} AND Status='COMMITTED' AND CurrentStep='DONE')<>1 THROW 51910,'Cleanup operation guard mismatch.',1; IF (SELECT COUNT_BIG(*) FROM security.Screens WHERE Id=@Screen AND ApplicationId=@App AND Code=N'${code}' AND Route=N'${route}' AND Title=N'${title}' AND SortOrder=${sortOrder})<>1 THROW 51911,'Cleanup Screen guard mismatch.',1; IF EXISTS(SELECT 1 FROM security.RoleScreens WHERE ScreenId=@Screen) THROW 51912,'Cleanup guard: Screen has RoleScreens.',1; DELETE FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App AND ResultScreenId=@Screen AND Code=N'${code}' AND Route=N'${route}' AND Title=N'${title}' AND SortOrder=${sortOrder} AND Status='COMMITTED' AND CurrentStep='DONE'; DECLARE @DeletedOperation int=@@ROWCOUNT; IF @DeletedOperation<>1 THROW 51913,'Expected one operation deletion.',1; DELETE FROM security.Screens WHERE Id=@Screen AND ApplicationId=@App AND Code=N'${code}' AND Route=N'${route}' AND Title=N'${title}' AND SortOrder=${sortOrder} AND NOT EXISTS(SELECT 1 FROM security.RoleScreens WHERE ScreenId=@Screen); DECLARE @DeletedScreen int=@@ROWCOUNT; IF @DeletedScreen<>1 THROW 51914,'Expected one Screen deletion.',1; COMMIT TRANSACTION; SELECT CONCAT(N'CLEANUP|',@DeletedOperation,N'|',@DeletedScreen); END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK TRANSACTION; THROW; END CATCH;`;
  cleanupAttempted = true;
  const lines = await sql(query);
  result.cleanup = lines.find(line => line.startsWith('CLEANUP|')) ?? 'NO_CLEANUP_ROW';
  if (result.cleanup !== 'CLEANUP|1|1') throw new Error('EXACT_CLEANUP_FAILED');
}

async function postCleanup(screenId) {
  const query = `SET NOCOUNT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@Screen int=${screenId}; SELECT CONCAT(N'ABSENT|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE Id=@Screen AND ApplicationId=@App AND Code=N'${code}' AND Route=N'${route}'),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Code=N'${code}'),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Route=N'${route}'),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens WHERE ScreenId=@Screen),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conv),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conv));`;
  const lines = await sql(query);
  result.cleanupPostcheck = lines.find(line => line.startsWith('ABSENT|')) ?? 'NO_POSTCHECK_ROW';
  result.cleanupPostcheckPass = result.cleanupPostcheck === 'ABSENT|0|0|0|0|0|0|0';
  if (!result.cleanupPostcheckPass) throw new Error('CLEANUP_POSTCHECK_MISMATCH');
}

async function cancelOpenOperation(page) {
  if (!ids || ![ids.operationId, ids.conversationId, ids.viewId].every(isGuid) || !currentSnapshot || !Number.isInteger(currentSnapshot.revision)) throw new Error('CANCEL_CORRELATION_UNAVAILABLE');
  const serviceAvailable = await page.evaluate(() => {
    const component = window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));
    const api = component?.screenRegistrationApi;
    return Boolean(api && typeof api.cancel === 'function');
  });
  if (!serviceAvailable) throw new Error('CANCEL_ANGULAR_SERVICE_UNAVAILABLE');
  const cancelPending = responseFor(page, 'cancel', 30000);
  const cancel = await page.evaluate(async ({ snapshot }) => {
    try {
      const component = window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));
      const api = component?.screenRegistrationApi;
      if (!api || typeof api.cancel !== 'function') return { state: 'SERVICE_UNAVAILABLE' };
      const value = await api.cancel(snapshot);
      return { state: 'RESPONSE', status: value?.status ?? null, operationIdMatches: value?.operationId?.toLowerCase() === snapshot.operationId.toLowerCase(), resultScreenIdNull: value?.resultScreenId == null };
    } catch { return { state: 'SERVICE_ERROR' }; }
  }, { snapshot: currentSnapshot });
  let cancelResponse;
  try { cancelResponse = await cancelPending; } catch { cancelResponse = null; }
  result.endpoints.push({ action: 'cancel-after-preconfirm-failure', status: cancelResponse?.status() ?? null });
  result.cancel = { httpStatus: cancelResponse?.status() ?? null, status: cancel.status ?? cancel.state, operationIdMatches: cancel.operationIdMatches ?? false, resultScreenIdNull: cancel.resultScreenIdNull ?? false };
  if (cancelResponse?.status() !== 200 || cancel.state !== 'RESPONSE' || cancel.status !== 'CANCELLED' || !cancel.operationIdMatches || !cancel.resultScreenIdNull) throw new Error('CANCEL_RESPONSE_NOT_CORRELATED');
  const query = `SET NOCOUNT ON; DECLARE @Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'); SELECT CONCAT(N'CANCEL_POSTCHECK|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND ConversationId=@Conv AND ViewId=@View AND Code=N'${code}' AND Route=N'${route}' AND Status='CANCELLED' AND ResultScreenId IS NULL),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE Code=N'${code}' AND Route=N'${route}'),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE s.Code=N'${code}' AND s.Route=N'${route}'),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conv),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conv));`;
  const lines = await sql(query);
  result.cancelPostcheck = lines.find(line => line.startsWith('CANCEL_POSTCHECK|')) ?? 'NO_POSTCHECK_ROW';
  result.cancelPostcheckPass = result.cancelPostcheck === 'CANCEL_POSTCHECK|1|0|0|0|0';
  if (!result.cancelPostcheckPass) throw new Error('CANCEL_POSTCHECK_MISMATCH');
}

async function resolveAfterConfirm(page) {
  if (committedScreenId !== undefined) {
    await verifyCommitted(committedScreenId);
    await cleanupCommitted(committedScreenId);
    await postCleanup(committedScreenId);
    return;
  }
  if (!ids || !isGuid(ids.operationId)) throw new Error('STATUS_CORRELATION_UNAVAILABLE');
  const serviceAvailable = await page.evaluate(() => {
    const component = window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));
    const api = component?.screenRegistrationApi;
    return Boolean(api && typeof api.status === 'function');
  });
  if (!serviceAvailable) throw new Error('STATUS_ANGULAR_SERVICE_UNAVAILABLE');
  const statusPending = responseFor(page, 'status', 30000);
  const status = await page.evaluate(async ({ operationId }) => {
    try {
      const component = window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));
      const api = component?.screenRegistrationApi;
      if (!api || typeof api.status !== 'function') return { state: 'SERVICE_UNAVAILABLE' };
      const value = await api.status(operationId);
      return { state: 'RESPONSE', status: value?.status ?? 'UNPARSEABLE', operationIdMatches: value?.operationId?.toLowerCase() === operationId.toLowerCase(), resultScreenId: Number.isInteger(value?.resultScreenId) ? value.resultScreenId : null };
    } catch { return { state: 'SERVICE_ERROR' }; }
  }, { operationId: ids.operationId });
  let statusResponse;
  try { statusResponse = await statusPending; } catch { statusResponse = null; }
  result.endpoints.push({ action: 'status-after-confirm-result-uncertain', status: statusResponse?.status() ?? null });
  result.statusResolution = { httpStatus: statusResponse?.status() ?? null, status: status.status ?? status.state, operationIdMatches: status.operationIdMatches ?? false, resultScreenIdPresent: Number.isInteger(status.resultScreenId) };
  if (statusResponse?.status() !== 200 || status.state !== 'RESPONSE' || !status.operationIdMatches) throw new Error('STATUS_RESULT_UNRESOLVED');
  if (status.status === 'COMMITTED' && Number.isInteger(status.resultScreenId)) {
    committedScreenId = status.resultScreenId;
    await verifyCommitted(committedScreenId);
    await cleanupCommitted(committedScreenId);
    await postCleanup(committedScreenId);
    return;
  }
  if (status.status === 'PENDING') {
    currentSnapshot = { ...(currentSnapshot ?? {}), operationId: ids.operationId, conversationId: ids.conversationId, viewId: ids.viewId };
    if (!Number.isInteger(currentSnapshot.revision)) throw new Error('PENDING_REVISION_UNAVAILABLE');
    await cancelOpenOperation(page);
    return;
  }
  throw new Error('STATUS_NOT_RESOLVABLE_FOR_SAFE_CLEANUP');
}

await mkdir(dir, { recursive: true });
try {
  await preflight();
  result.phases.push('SQL_PREFLIGHT_PASS');
  process.stdout.write('SQL_PREFLIGHT_PASS\n');
  await baseline();
  result.phases.push('EXACT_BASELINE_PASS');
  process.stdout.write('EXACT_BASELINE_PASS; starting one synthetic flow\n');
  await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints }, async (page, session) => {
    try {
    result.browser = session.browserVersion ?? 'NOT_REPORTED';
    result.login = { status: session.loginStatus ?? null, authorization: session.authorization ?? null, routePath: session.routePath ?? null };
    if (session.authentication !== 'AUTHENTICATED' || session.authorization !== 'HISTORY_ALLOWED') throw new Error('A_CHAT_SESSION_NOT_VERIFIED');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Dar de alta una pantalla' }).waitFor({ state: 'visible' });

    const openPending = responseFor(page, 'open');
    await page.getByRole('button', { name: 'Dar de alta una pantalla' }).click();
    const openResponse = await openPending;
    result.endpoints.push({ action: 'open', status: openResponse.status() });
    const opened = openResponse.ok() ? await openResponse.json() : null;
    const openRequest = openResponse.request();
    const openPayload = openRequest?.postDataJSON?.();
    ids = { creationRequestId: openPayload?.creationRequestId, operationId: opened?.operationId, conversationId: opened?.conversationId, viewId: opened?.viewId };
    if (!openResponse.ok() || !Object.values(ids).every(isGuid) || opened?.status !== 'PENDING' || opened?.currentStep !== 'APPLICATION') throw new Error('OPEN_CORRELATION_INVALID');
    currentSnapshot = opened;
    result.ids = Object.fromEntries(Object.entries(ids).map(([key, value]) => [key, safeId(value)]));
    result.phases.push('OPEN_CORRELATED');

    const searchPending = page.waitForResponse(response => response.request().method() === 'POST' && new URL(response.url()).pathname.toLowerCase() === `${apiBase}/application-selector/v1/search`.toLowerCase(), { timeout: 30000 });
    await page.locator('input[name="question"]').fill(appCode);
    await page.getByRole('button', { name: 'Buscar aplicación' }).click();
    const search = await searchPending;
    result.endpoints.push({ action: 'application-search', status: search.status() });
    if (!search.ok()) throw new Error(`SEARCH_HTTP_${search.status()}`);
    const option = page.getByRole('button', { name: 'HINEBA (HINEBA)', exact: true });
    await option.waitFor({ state: 'visible', timeout: 15000 });
    const selectPending = responseFor(page, 'capture');
    await option.click();
    const selection = await selectPending;
    result.endpoints.push({ action: 'select-application', status: selection.status() });
    const selected = selection.ok() ? await selection.json() : null;
    if (!selection.ok() || selected?.status !== 'PENDING' || selected?.targetApplicationId?.toLowerCase() !== appId.toLowerCase()) throw new Error('APPLICATION_SELECTION_MISMATCH');
    currentSnapshot = selected;
    result.phases.push('APPLICATION_SELECTED');

    let snapshot = await capture(page, code);
    if (snapshot?.code !== code || snapshot?.currentStep !== 'ROUTE') throw new Error('CODE_CAPTURE_INVALID');
    snapshot = await capture(page, route);
    if (snapshot?.route !== route || snapshot?.currentStep !== 'TITLE_OPTIONAL') throw new Error('ROUTE_CAPTURE_INVALID');
    snapshot = await capture(page, title);
    if (snapshot?.title !== title || snapshot?.currentStep !== 'SORT_ORDER_OPTIONAL') throw new Error('TITLE_CAPTURE_INVALID');
    snapshot = await capture(page, String(sortOrder));
    if (snapshot?.sortOrder !== sortOrder || snapshot?.currentStep !== 'REVIEW') throw new Error('REVIEW_NOT_REACHED');
    result.phases.push('REVIEW_REACHED');
    const summary = page.getByRole('region', { name: 'Resumen de pantalla' });
    await summary.waitFor({ state: 'visible' });
    await preconfirmGate();
    result.phases.push('PRECONFIRM_GATE_PASS');

    let confirmPayload;
    const confirmRequestHandler = request => {
      try {
        if (request.method() === 'POST' && new URL(request.url()).pathname.toLowerCase() === `${apiBase}/screen-registration/v1/confirm`.toLowerCase()) confirmPayload = request.postDataJSON();
      } catch { /* keep only the body in memory for exact replay */ }
    };
    page.on('request', confirmRequestHandler);
    const firstConfirmPending = responseFor(page, 'confirm', 40000);
    confirmStarted = true;
    await summary.getByRole('button', { name: 'Guardar', exact: true }).click();
    const firstConfirmResponse = await firstConfirmPending;
    result.endpoints.push({ action: 'first-confirm', status: firstConfirmResponse.status() });
    let firstBody = null;
    try { firstBody = await firstConfirmResponse.json(); } catch { /* no raw body persisted */ }
    const firstCommitted = firstConfirmResponse.status() === 200 && firstBody?.status === 'COMMITTED' && Number.isInteger(firstBody?.resultScreenId) && firstBody?.operationId?.toLowerCase() === ids.operationId.toLowerCase();
    const sameSnapshotRequest = Boolean(confirmPayload && currentSnapshot &&
      confirmPayload.conversationId?.toLowerCase() === currentSnapshot.conversationId?.toLowerCase() &&
      confirmPayload.viewId?.toLowerCase() === currentSnapshot.viewId?.toLowerCase() &&
      confirmPayload.operationId?.toLowerCase() === currentSnapshot.operationId?.toLowerCase() &&
      confirmPayload.revision === currentSnapshot.revision);
    result.firstConfirm = { httpStatus: firstConfirmResponse.status(), status: firstBody?.status ?? 'UNPARSEABLE', operationIdMatches: firstBody?.operationId?.toLowerCase() === ids.operationId.toLowerCase(), resultScreenIdPresent: Number.isInteger(firstBody?.resultScreenId), sameSnapshotRequest };
    if (!isGuid(ids.operationId) || !sameSnapshotRequest || confirmPayload.operationId?.toLowerCase() !== ids.operationId.toLowerCase()) throw new Error('FIRST_CONFIRM_CORRELATION_INVALID');
    if (!firstCommitted) {
      result.phases.push('FIRST_CONFIRM_RESULT_UNRESOLVED');
      await resolveAfterConfirm(page);
      result.outcome = 'PARTIAL_FIRST_CONFIRM_NOT_COMMITTED';
      return;
    }
    committedScreenId = firstBody.resultScreenId;
    result.phases.push('FIRST_CONFIRM_COMMITTED');

    const replayServiceAvailable = await page.evaluate(() => {
      const component = window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));
      const api = component?.screenRegistrationApi;
      return Boolean(api && typeof api.confirm === 'function');
    });
    if (!replayServiceAvailable) throw new Error('CONFIRM_ANGULAR_SERVICE_UNAVAILABLE');
    const replayResponsePending = responseFor(page, 'confirm', 30000);
    const replay = await page.evaluate(async ({ snapshot }) => {
      try {
        const component = window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));
        const api = component?.screenRegistrationApi;
        if (!api || typeof api.confirm !== 'function') return { state: 'SERVICE_UNAVAILABLE' };
        const value = await api.confirm(snapshot);
        return { state: 'RESPONSE', status: value?.status ?? 'UNPARSEABLE', operationIdMatches: value?.operationId?.toLowerCase() === snapshot.operationId.toLowerCase(), resultScreenId: Number.isInteger(value?.resultScreenId) ? value.resultScreenId : null };
      } catch { return { state: 'SERVICE_ERROR' }; }
    }, { snapshot: currentSnapshot });
    let replayResponse;
    try { replayResponse = await replayResponsePending; } catch { replayResponse = null; }
    result.endpoints.push({ action: 'confirm-replay-same-angular-snapshot', status: replayResponse?.status() ?? null });
    result.replay = { httpStatus: replayResponse?.status() ?? null, status: replay.status ?? replay.state, operationIdMatches: replay.operationIdMatches ?? false, resultScreenIdMatches: replay.resultScreenId === committedScreenId };
    const replayPass = replayResponse?.status() === 200 && replay.state === 'RESPONSE' && replay.status === 'COMMITTED' && replay.operationIdMatches && replay.resultScreenId === committedScreenId;
    result.phases.push(replayPass ? 'REPLAY_RETURNED_SAME_COMMIT' : 'REPLAY_RESULT_NOT_IDEMPOTENT');

    await verifyCommitted(committedScreenId);
    result.phases.push('EXACT_SINGLE_ROW_COMMIT_POSTCHECK_PASS');
    await cleanupCommitted(committedScreenId);
    result.phases.push('OWN_FIXTURE_CLEANUP_PASS');
    await postCleanup(committedScreenId);
    result.phases.push('CLEANUP_POSTCHECK_PASS');
    result.outcome = replayPass ? 'PASS_FOCAL_SAME_CONFIRM_REPLAY' : 'FAIL_FOCAL_REPLAY_RESULT_MISMATCH';
  } finally {
    if (ids && Object.values(ids).every(isGuid) && !result.cleanupPostcheckPass && !result.cancelPostcheckPass) {
      try {
        if (cleanupAttempted && result.cleanup === 'CLEANUP|1|1') {
          await postCleanup(committedScreenId);
        } else if (cleanupAttempted) {
          result.phases.push('CLEANUP_WRITE_NOT_RETRIED');
        } else if (committedScreenId !== undefined) {
          await verifyCommitted(committedScreenId);
          await cleanupCommitted(committedScreenId);
          await postCleanup(committedScreenId);
        } else if (confirmStarted) {
          await resolveAfterConfirm(page);
        } else {
          await cancelOpenOperation(page);
        }
        result.phases.push(result.cleanupPostcheckPass ? 'FINALLY_COMMITTED_CLEANUP_PASS' : result.cancelPostcheckPass ? 'FINALLY_CANCEL_POSTCHECK_PASS' : 'FINALLY_RESOLUTION_COMPLETED');
      } catch {
        result.phases.push('FINALLY_SAFE_RESOLUTION_FAILED');
      }
    }
    }
  });
} catch (error) {
  result.failure = /^[A-Z0-9_]{1,80}$/u.test(String(error?.message ?? '')) ? error.message : 'UNCLASSIFIED_FAILURE';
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
  result.helperSha256 = createHash('sha256').update(await readFile(fileURLToPath(import.meta.url))).digest('hex');
  await writeFile(resultPath, `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' }).catch(() => undefined);
  process.stdout.write(`${JSON.stringify({ preflight: result.sqlPreflight, baseline: result.baseline, phases: result.phases, endpoints: result.endpoints, firstConfirm: result.firstConfirm, replay: result.replay, commitPostcheck: result.commitPostcheck, cleanup: result.cleanup, cleanupPostcheck: result.cleanupPostcheck, outcome: result.outcome, failure: result.failure ?? null })}\n`);
}



