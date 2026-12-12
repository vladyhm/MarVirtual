import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { runLocalQaCase } from '../../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const dir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T019-AC010-05-server-boundaries-20261212/attempt-09');
const resultPath = resolve(dir, 'result.json');
const privateCorrelationPath = resolve(tmpdir(), 'spec010-t019-route200-simple-attempt-09-correlation.json');
const execFileAsync = promisify(execFile);
const apiBase = '/api/RAG-MarVirtual';
const appCode = 'HINEBA';
const suffix = randomUUID().replaceAll('-', '').toLowerCase();
const code80 = `QA010_${suffix.toUpperCase()}${'X'.repeat(80 - 6 - suffix.length)}`;
const route200 = `/${'r'.repeat(199)}`;
const allowedEndpoints = [
  `POST ${apiBase}/application-selector/v1/search`,
  ...['open', 'capture', 'status', 'cancel'].map(action => `POST ${apiBase}/screen-registration/v1/${action}`),
];
const sha256 = value => createHash('sha256').update(value, 'utf8').digest('hex');
const result = {
  case: 'T019 / AC-010-05 — Route200 ASCII simple (Code80 como precondición)',
  observedAt: new Date().toISOString(),
  runtimeImageIdentity: 'NOT_OBSERVED',
  fixture: { codeLength: code80.length, codeSha256: sha256(code80), routeLength: route200.length, routeAsciiOnly: /^[\x00-\x7f]+$/u.test(route200), routeSha256: sha256(route200) },
  preflight: 'NOT_RUN', baseline: 'NOT_RUN', phases: [], endpoints: [], httpEvents: [],
  captureProjection: null, statusProjection: null, cancel: 'NOT_RUN', postcheck: 'NOT_RUN', outcome: 'BLOCKED_BEFORE_OPEN',
};

const isGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
const safeId = value => isGuid(value) ? `${value.slice(0, 8)}-…-${value.slice(-12)}` : 'INVALID';
let credential;
let childEnv;
let appId;
let ids;
let currentSnapshot;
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

async function invokeService(page, action, args) {
  const pending = responseFor(page, action);
  const serviceCall = page.evaluate(async ({ actionName, argsValue }) => {
    try {
      const component = window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));
      const api = component?.screenRegistrationApi;
      if (!api || typeof api[actionName] !== 'function') return { state: 'SERVICE_UNAVAILABLE' };
      const value = await api[actionName](...argsValue);
      return { state: 'RESOLVED', status: value?.status ?? null, operationId: value?.operationId ?? null, revision: value?.revision ?? null, currentStep: value?.currentStep ?? null, targetApplicationId: value?.targetApplicationId ?? null, code: value?.code ?? null, route: value?.route ?? null, resultScreenId: value?.resultScreenId ?? null, message: value?.message ?? null };
    } catch { return { state: 'REJECTED' }; }
  }, { actionName: action, argsValue: args });
  let response;
  try { response = await pending; } catch { throw new Error(`${action.toUpperCase()}_RESPONSE_NOT_OBSERVED`); }
  const call = await serviceCall;
  let body = null;
  try { body = await response.json(); } catch { /* no raw body is retained */ }
  return { response, call, body };
}

async function cancelAndPostcheck(page) {
  if (cancelAttempted) return;
  if (!ids || !Object.values(ids).every(isGuid) || !currentSnapshot) throw new Error('CANCEL_CORRELATION_UNAVAILABLE');
  cancelAttempted = true;
  const call = await invokeService(page, 'cancel', [{ operationId: ids.operationId, conversationId: ids.conversationId, viewId: ids.viewId }]);
  const status = call.response.status();
  result.endpoints.push({ action: 'cancel', status });
  result.cancel = { httpStatus: status, callState: call.call.state, status: call.body?.status ?? null, operationIdMatches: call.body?.operationId?.toLowerCase() === ids.operationId.toLowerCase(), resultScreenIdNull: call.body?.resultScreenId == null };
  await saveReceipt();
  if (status !== 200 || call.call.state !== 'RESOLVED' || call.body?.status !== 'CANCELLED' || call.body?.operationId?.toLowerCase() !== ids.operationId.toLowerCase() || call.body?.resultScreenId != null) throw new Error('CANCEL_NOT_CORRELATED');
  const query = `SET NOCOUNT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'); SELECT CONCAT(N'POSTCHECK|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App AND Status='CANCELLED' AND ResultScreenId IS NULL),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND (Code=N'${code80}' OR Route=N'${route200}')),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE s.ApplicationId=@App AND (s.Code=N'${code80}' OR s.Route=N'${route200}')),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conv),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conv));`;
  const lines = await sql(query);
  result.postcheck = lines.find(line => line.startsWith('POSTCHECK|')) ?? 'NO_POSTCHECK_ROW';
  result.postcheckPass = result.postcheck === 'POSTCHECK|1|1|0|0|0|0';
  if (!result.postcheckPass) throw new Error('CANCEL_POSTCHECK_FAILED');
}

await mkdir(dir, { recursive: true });
try {
  if (route200.length !== 200 || !/^[\x00-\x7f]+$/u.test(route200) || !route200.startsWith('/')) throw new Error('ROUTE_FIXTURE_INVALID');
  if (await import('node:fs/promises').then(({ access }) => access(privateCorrelationPath).then(() => true).catch(() => false))) throw new Error('PRIVATE_CORRELATION_FILE_EXISTS');
  await preflight();
  result.phases.push('SQL_PREFLIGHT_PASS');
  await saveReceipt();
  process.stdout.write('SQL_PREFLIGHT_PASS\n');
  await baseline();
  result.phases.push('EXACT_BASELINE_PASS');
  await saveReceipt();
  process.stdout.write('EXACT_BASELINE_PASS; starting one synthetic flow\n');
  await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints }, async (page, session) => {
    try {
      if (session.authentication !== 'AUTHENTICATED' || session.authorization !== 'HISTORY_ALLOWED' || session.routePath !== '/administracion-accesos') throw new Error('A_CHAT_SESSION_NOT_VERIFIED');
      result.login = { status: session.loginStatus ?? null, authorization: session.authorization, routePath: session.routePath };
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
          const action = endpointAction(new URL(response.url()).pathname);
          if (response.request().method() === 'POST' && action) result.httpEvents.push({ event: 'response', action, status: response.status() });
        } catch { /* path/action/status only */ }
      });

      const openPending = responseFor(page, 'open');
      await page.getByRole('button', { name: 'Dar de alta una pantalla' }).click();
      const open = await openPending;
      result.endpoints.push({ action: 'open', status: open.status() });
      const opened = open.ok() ? await open.json() : null;
      const openPayload = open.request()?.postDataJSON?.();
      ids = { creationRequestId: openPayload?.creationRequestId, operationId: opened?.operationId, conversationId: opened?.conversationId, viewId: opened?.viewId };
      if (!open.ok() || !Object.values(ids).every(isGuid) || opened?.status !== 'PENDING' || opened?.currentStep !== 'APPLICATION') throw new Error('OPEN_CORRELATION_OR_STATE_INVALID');
      currentSnapshot = opened;
      result.ids = Object.fromEntries(Object.entries(ids).map(([key, value]) => [key, safeId(value)]));
      await writeFile(privateCorrelationPath, JSON.stringify({ createdAt: new Date().toISOString(), ids, applicationId: appId, code80, route200 }), { flag: 'wx' });
      result.phases.push('OPEN_CORRELATED');
      await saveReceipt();

      const searchPending = page.waitForResponse(response => response.request().method() === 'POST' && new URL(response.url()).pathname.toLowerCase() === `${apiBase}/application-selector/v1/search`.toLowerCase(), { timeout: 30000 });
      await page.locator('input[name="question"]').fill(appCode);
      await page.getByRole('button', { name: 'Buscar aplicación' }).click();
      const search = await searchPending;
      result.endpoints.push({ action: 'application-search', status: search.status() });
      if (!search.ok()) throw new Error(`SEARCH_HTTP_${search.status()}`);
      const option = page.getByRole('button', { name: 'HINEBA (HINEBA)', exact: true });
      await option.waitFor({ state: 'visible', timeout: 15000 });
      const selectedPending = responseFor(page, 'capture');
      await option.click();
      const selected = await selectedPending;
      result.endpoints.push({ action: 'select-application', status: selected.status() });
      const selectedBody = selected.ok() ? await selected.json() : null;
      if (!selected.ok() || selectedBody?.status !== 'PENDING' || selectedBody?.targetApplicationId?.toLowerCase() !== appId.toLowerCase()) throw new Error('APPLICATION_SELECTION_MISMATCH');
      currentSnapshot = selectedBody;
      result.phases.push('APPLICATION_SELECTED');
      if (!await appApi(page)) throw new Error('ANGULAR_SCREEN_SERVICE_UNAVAILABLE');

      const codeCall = await invokeService(page, 'capture', [currentSnapshot, 'CODE', code80]);
      result.endpoints.push({ action: 'capture-code-valid', status: codeCall.response.status() });
      if (codeCall.response.status() !== 200 || codeCall.call.state !== 'RESOLVED' || codeCall.call.operationId?.toLowerCase() !== ids.operationId.toLowerCase()) throw new Error('VALID_CODE_NOT_ACCEPTED');
      currentSnapshot = codeCall.call;
      result.codeCapture = { httpStatus: codeCall.response.status(), state: codeCall.call.state, length: code80.length, sha256: sha256(code80), currentStep: codeCall.call.currentStep };

      const routeCall = await invokeService(page, 'capture', [currentSnapshot, 'ROUTE', route200]);
      const httpStatus = routeCall.response.status();
      result.endpoints.push({ action: 'capture-route200-simple', status: httpStatus });
      result.captureProjection = {
        field: 'route', length: route200.length, sha256: sha256(route200), asciiOnly: /^[\x00-\x7f]+$/u.test(route200),
        httpStatus, callState: routeCall.call.state,
        error: httpStatus === 200 ? null : {
          code: typeof (routeCall.body?.error?.code ?? routeCall.body?.code) === 'string' ? (routeCall.body?.error?.code ?? routeCall.body?.code) : null,
          field: typeof (routeCall.body?.error?.field ?? routeCall.body?.field) === 'string' ? (routeCall.body?.error?.field ?? routeCall.body?.field) : null,
        },
      };
      if (httpStatus === 200 && routeCall.call.state === 'RESOLVED') {
        currentSnapshot = routeCall.call;
        result.statusProjection = { status: routeCall.call.status, revision: routeCall.call.revision, currentStep: routeCall.call.currentStep, codeLength: routeCall.call.code?.length ?? null, routeLength: routeCall.call.route?.length ?? null, routeMatches: routeCall.call.route === route200 };
      } else {
        const statusCall = await invokeService(page, 'status', [ids.operationId]);
        result.endpoints.push({ action: 'status-after-route-capture', status: statusCall.response.status() });
        result.statusProjection = { status: statusCall.call.status, revision: statusCall.call.revision, currentStep: statusCall.call.currentStep, codeLength: statusCall.call.code?.length ?? null, codeMatches: statusCall.call.code === code80, routeLength: statusCall.call.route?.length ?? null, routeMatches: statusCall.call.route === route200 };
        currentSnapshot = statusCall.call;
      }
      result.chatRequestCount = chatRequestCount;
      if (chatRequestCount !== 0) throw new Error('UNEXPECTED_CHAT_REQUEST');
      await cancelAndPostcheck(page);
      result.phases.push('CANCEL_POSTCHECK_PASS');
      result.outcome = httpStatus === 200 && routeCall.call.state === 'RESOLVED' ? 'PASS_FOCAL_ROUTE200_SIMPLE' : 'FAIL_FOCAL_ROUTE200_SIMPLE_RUNTIME';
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
      if (result.postcheckPass) await import('node:fs/promises').then(({ unlink }) => unlink(privateCorrelationPath).catch(() => undefined));
    }
  });
} catch (error) {
  result.failure = /^[A-Z0-9_]{1,80}$/u.test(String(error?.message ?? '')) ? error.message : 'UNCLASSIFIED_FAILURE';
  result.failureStage = result.failureStage ?? ( /^[A-Z0-9_]{1,80}$/u.test(currentStage) ? currentStage : 'UNCLASSIFIED_STAGE');
  if (result.outcome === 'BLOCKED_BEFORE_OPEN') result.outcome = 'PARTIAL';
} finally {
  if (childEnv) delete childEnv.SQLCMDPASSWORD;
  childEnv = undefined;
  if (credential) credential.password = '';
  await saveReceipt().catch(() => undefined);
  process.stdout.write(`${JSON.stringify({ preflight: result.preflight, baseline: result.baseline, phases: result.phases, codeCapture: result.codeCapture ?? null, captureProjection: result.captureProjection, statusProjection: result.statusProjection, endpoints: result.endpoints, cancel: result.cancel, postcheck: result.postcheck, outcome: result.outcome, failure: result.failure ?? null })}\n`);
}
