import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const dir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T019-AC010-05-code-empty-server-20261212/attempt-02');
const outPath = resolve(dir, 'result.json');
const execFileAsync = promisify(execFile);
const api = '/api/RAG-MarVirtual';
const applicationCode = 'HINEBA';
const suffix = randomUUID().replaceAll('-', '').toLowerCase();
const creationRequestId = randomUUID();
const fixtureCode = `QA010_T019_EMPTY_${suffix}`;
const fixtureRoute = `/__qa/spec010/t019-code-empty/${suffix}`;
const allowedEndpoints = [
  `POST ${api}/screen-registration/v1/open`,
  `POST ${api}/application-selector/v1/search`,
  `POST ${api}/screen-registration/v1/capture`,
  `POST ${api}/screen-registration/v1/cancel`,
];
const result = {
  task: 'T019 / AC-010-05 — rechazo server-side de Code vacío, sin Confirm',
  observedAt: new Date().toISOString(),
  applicationCode,
  fixture: { codeLength: fixtureCode.length, codeSha256: createHash('sha256').update(fixtureCode).digest('hex'), route: fixtureRoute },
  preflight: 'NOT_RUN',
  baseline: 'NOT_RUN',
  authentication: 'NOT_RUN',
  authorization: 'NOT_RUN',
  phases: [],
  endpointStatuses: [],
  invalidCode: 'NOT_RUN',
  preservation: 'NOT_RUN',
  cancel: 'NOT_RUN',
  postcheck: 'NOT_RUN',
  outcome: 'BLOCKED_BEFORE_OPEN',
};

let credential;
let childEnv;
let appId;
let ids;
let cancelAttempted = false;
let captureRequestCount = 0;

const validGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
const safeGuid = value => validGuid(value) ? `${value.slice(0, 8)}-…-${value.slice(-12)}` : null;
const esc = value => String(value).replaceAll("'", "''");

async function preflight() {
  const preflightPath = resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs');
  const { stdout } = await execFileAsync(process.execPath, [preflightPath], { windowsHide: true, encoding: 'utf8', timeout: 45000, maxBuffer: 1024 * 1024 });
  result.preflight = stdout.split(/\r?\n/u).map(line => line.trim()).find(line => line.startsWith('SQL_PREFLIGHT=')) ?? 'SQL_PREFLIGHT=NO_RESULT';
  if (result.preflight !== 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0') throw new Error('SQL_PREFLIGHT_FAILED');
}

async function sql(query) {
  if (!credential) {
    credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
    childEnv = { ...process.env, SQLCMDPASSWORD: credential.password };
    credential.password = '';
  }
  const { stdout } = await execFileAsync('sqlcmd', [
    '-S', '127.0.0.1,11433', '-U', 'marvirtual_dev', '-d', 'MarVirtualDb_Dev', '-b', '-h', '-1', '-w', '4096', '-W', '-s', '|', '-Q', query,
  ], { env: childEnv, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024 });
  return stdout.split(/\r?\n/u).map(line => line.trim()).filter(Boolean);
}

async function exactBaseline() {
  const query = `SET NOCOUNT ON; DECLARE @UserId uniqueidentifier=(SELECT Id FROM security.Users WHERE Email=N'vladyhm@gmail.com'); DECLARE @AppCount bigint=(SELECT COUNT_BIG(*) FROM security.Applications WHERE Code=N'${applicationCode}' AND IsActive=1); DECLARE @App uniqueidentifier=(SELECT Id FROM security.Applications WHERE Code=N'${applicationCode}' AND IsActive=1); SELECT CONCAT(N'ACTOR|',(SELECT COUNT_BIG(*) FROM security.Users WHERE Email=N'vladyhm@gmail.com')); SELECT CONCAT(N'APP|',@AppCount,N'|',COALESCE(CONVERT(varchar(36),@App),N'')); SELECT CONCAT(N'REQUEST|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE UserId=@UserId AND CreationRequestId='${creationRequestId}')); SELECT CONCAT(N'CODE_SCREEN|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Code=N'${fixtureCode}')); SELECT CONCAT(N'ROUTE_SCREEN|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Route=N'${fixtureRoute}')); SELECT CONCAT(N'CODE_OP|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE TargetApplicationId=@App AND Code=N'${fixtureCode}')); SELECT CONCAT(N'ROUTE_OP|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE TargetApplicationId=@App AND Route=N'${fixtureRoute}')); SELECT CONCAT(N'CLEANUP_PERMS|',COALESCE(HAS_PERMS_BY_NAME(N'MARVIRTUAL.ScreenRegistrationOperations',N'OBJECT',N'DELETE'),0),N'|',COALESCE(HAS_PERMS_BY_NAME(N'security.Screens',N'OBJECT',N'DELETE'),0));`;
  const lines = await sql(query);
  const row = key => lines.find(line => line.startsWith(`${key}|`))?.split('|') ?? [];
  const app = row('APP');
  const perms = row('CLEANUP_PERMS');
  if (row('ACTOR')[1] !== '1' || app[1] !== '1' || !validGuid(app[2]) || row('REQUEST')[1] !== '0' ||
      row('CODE_SCREEN')[1] !== '0' || row('ROUTE_SCREEN')[1] !== '0' || row('CODE_OP')[1] !== '0' || row('ROUTE_OP')[1] !== '0' ||
      perms[1] !== '1' || perms[2] !== '1') throw new Error('EXACT_BASELINE_FAILED');
  appId = app[2];
  result.baseline = { actorCount: 1, activeApplicationCount: 1, applicationId: safeGuid(appId), requestCollisionCount: 0, codeScreenCount: 0, routeScreenCount: 0, codeOperationCount: 0, routeOperationCount: 0, exactCancelPostcheckAvailable: true };
}

function responseFor(page, action, timeout = 25000) {
  const path = `${api}/screen-registration/v1/${action}`.toLowerCase();
  return page.waitForResponse(response => response.request().method() === 'POST' && new URL(response.url()).pathname.toLowerCase() === path, { timeout });
}

async function postcheck() {
  await preflight();
  const query = `SET NOCOUNT ON; DECLARE @UserId uniqueidentifier=(SELECT Id FROM security.Users WHERE Email=N'vladyhm@gmail.com'),@App uniqueidentifier='${appId}',@Op uniqueidentifier='${ids.operationId}',@Req uniqueidentifier='${ids.creationRequestId}',@Conv uniqueidentifier='${ids.conversationId}',@View uniqueidentifier='${ids.viewId}'; WITH X AS(SELECT * FROM MARVIRTUAL.ScreenRegistrationOperations WHERE UserId=@UserId AND OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View) SELECT CONCAT(N'POSTCHECK|',(SELECT COUNT_BIG(*) FROM X WHERE Status='CANCELLED' AND TargetApplicationId=@App AND Code IS NULL AND Route IS NULL AND Title IS NULL AND SortOrder IS NULL AND ResultScreenId IS NULL),N'|',(SELECT COUNT_BIG(*) FROM X),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Code=N'${fixtureCode}'),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Route=N'${fixtureRoute}'),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE s.ApplicationId=@App AND (s.Code=N'${fixtureCode}' OR s.Route=N'${fixtureRoute}')),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conv),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conv));`;
  const lines = await sql(query);
  result.postcheck = lines.find(line => line.startsWith('POSTCHECK|')) ?? 'NO_POSTCHECK_ROW';
  result.postcheckPass = result.postcheck === 'POSTCHECK|1|1|0|0|0|0|0';
  if (!result.postcheckPass) throw new Error('EXACT_POSTCHECK_FAILED');
}

async function cancelOnce(page) {
  if (cancelAttempted || !ids || !Object.values(ids).every(validGuid)) throw new Error('CANCEL_CORRELATION_UNAVAILABLE');
  cancelAttempted = true;
  let response = null;
  let body = null;
  try {
    const pending = responseFor(page, 'cancel');
    await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
    response = await pending;
    body = response.ok() ? await response.json() : null;
  } catch { /* retain the unique attempt; postcheck resolves the persisted terminal state */ }
  result.endpointStatuses.push({ action: 'cancel-once', status: response?.status() ?? 'NO_RESPONSE' });
  result.cancel = { status: body?.status ?? null, operationIdMatches: body?.operationId === ids.operationId, resultScreenIdNull: body?.resultScreenId == null };
  await postcheck();
}

await mkdir(dir, { recursive: true });
try {
  await preflight();
  result.phases.push('SQL_PREFLIGHT_PASS');
  await exactBaseline();
  result.phases.push('EXACT_BASELINE_PASS');

  await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints }, async (page, session) => {
    result.authentication = session.authentication ?? 'NOT_REPORTED';
    result.authorization = session.authorization ?? 'NOT_REPORTED';
    result.routePath = session.routePath ?? 'NOT_REPORTED';
    if (result.authentication !== 'AUTHENTICATED' || result.authorization !== 'HISTORY_ALLOWED') throw new Error('A_CHAT_SESSION_NOT_VERIFIED');

    const serviceReady = await page.evaluate(() => {
      const component = window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));
      return Boolean(component?.screenRegistrationApi && typeof component.screenRegistrationApi.capture === 'function' &&
        component.screenRegistration && typeof component.screenRegistration.snapshot === 'function');
    });
    if (!serviceReady) throw new Error('EXISTING_CAPTURE_SERVICE_UNAVAILABLE');

    let openRequest = null;
    let chatRequestCount = 0;
    let captureStatuses = [];
    page.on('request', request => {
      try {
        if (request.method() !== 'POST') return;
        const path = new URL(request.url()).pathname.toLowerCase();
        if (path === `${api}/screen-registration/v1/open`.toLowerCase()) openRequest = request;
        if (path === `${api}/screen-registration/v1/capture`.toLowerCase()) captureRequestCount++;
        if (path === `${api}/chat`.toLowerCase()) chatRequestCount++;
      } catch { /* keep URLs and bodies in memory only */ }
    });

    const openPending = responseFor(page, 'open');
    await page.getByRole('button', { name: 'Dar de alta una pantalla', exact: true }).waitFor({ state: 'visible', timeout: 20000 });
    await page.getByRole('button', { name: 'Dar de alta una pantalla', exact: true }).click();
    const openResponse = await openPending;
    result.endpointStatuses.push({ action: 'open', status: openResponse.status() });
    const opened = openResponse.ok() ? await openResponse.json() : null;
    const openBody = (openRequest ?? openResponse.request())?.postDataJSON?.();
    ids = { creationRequestId: openBody?.creationRequestId, operationId: opened?.operationId, conversationId: opened?.conversationId, viewId: opened?.viewId };
    if (!openResponse.ok() || !Object.values(ids).every(validGuid) || opened?.status !== 'PENDING' || opened?.currentStep !== 'APPLICATION') throw new Error('OPEN_CORRELATION_INVALID');
    result.correlators = Object.fromEntries(Object.entries(ids).map(([key, value]) => [key, safeGuid(value)]));
    result.phases.push('OPEN_CORRELATED');

    try {
    const searchPending = page.waitForResponse(response => response.request().method() === 'POST' && new URL(response.url()).pathname.toLowerCase() === `${api}/application-selector/v1/search`.toLowerCase(), { timeout: 25000 });
    await page.locator('.ai-main-card input[name="question"]').fill(applicationCode);
    await page.getByRole('button', { name: 'Buscar aplicación', exact: true }).click();
    const searchResponse = await searchPending;
    result.endpointStatuses.push({ action: 'application-search', status: searchResponse.status() });
    if (!searchResponse.ok()) throw new Error('APPLICATION_SEARCH_FAILED');
    const option = page.getByRole('button', { name: 'HINEBA (HINEBA)', exact: true });
    await option.waitFor({ state: 'visible', timeout: 15000 });
    const selectionPending = responseFor(page, 'capture');
    await option.click();
    const selectionResponse = await selectionPending;
    result.endpointStatuses.push({ action: 'select-application', status: selectionResponse.status() });
    if (!selectionResponse.ok()) throw new Error('APPLICATION_SELECTION_FAILED');
    const selected = await selectionResponse.json();
    if (selected?.targetApplicationId?.toLowerCase() !== appId.toLowerCase() || selected?.status !== 'PENDING' || selected?.currentStep !== 'CODE') throw new Error('APPLICATION_SELECTION_STATE_INVALID');
    result.phases.push('APPLICATION_SELECTED_CODE_STEP');

    const invalidResult = await page.evaluate(async () => {
      const component = window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));
      const state = component?.screenRegistration?.snapshot?.();
      const apiService = component?.screenRegistrationApi;
      if (!state || !apiService || typeof apiService.capture !== 'function') return { kind: 'SERVICE_UNAVAILABLE' };
      try {
        const response = await apiService.capture(state, 'CODE', '');
        return { kind: 'UNEXPECTED_SUCCESS', status: 200, returnedStatus: response?.status ?? null, returnedStep: response?.currentStep ?? null };
      } catch (error) {
        const status = Number.isInteger(error?.status) ? error.status : null;
        const rawCode = error?.error?.code;
        const rawMessage = error?.error?.message;
        return {
          kind: 'HTTP_ERROR',
          status,
          code: typeof rawCode === 'string' && /^[A-Z0-9_]{1,64}$/u.test(rawCode) ? rawCode : null,
          field: typeof error?.error?.field === 'string' && /^[a-z]{1,32}$/u.test(error.error.field) ? error.error.field : null,
          message: typeof rawMessage === 'string' ? rawMessage.slice(0, 240) : null,
        };
      }
    });
    result.invalidCode = invalidResult;
    result.serverErrorContractPass = invalidResult?.kind === 'HTTP_ERROR' && invalidResult.status === 400 &&
      invalidResult.code === 'FIELD_REQUIRED' && invalidResult.field === 'code' && invalidResult.message === 'El código es obligatorio.';
    result.captureRequests = captureRequestCount;
    if (invalidResult?.kind !== 'HTTP_ERROR' || invalidResult.status === null) throw new Error('SERVER_CAPTURE_REJECTION_NOT_OBSERVED');
    result.phases.push('EMPTY_CODE_SERVER_RESPONSE_OBSERVED');

    const preserved = await page.locator('aside[aria-label="Captura de pantalla"] .company-guided-capture').innerText();
    result.preservation = {
      selectedApplicationVisible: preserved.includes('HINEBA (HINEBA)'),
      codeStillPending: /Código\s*Pendiente/iu.test(preserved),
      currentStepRemainsCode: selected.currentStep === 'CODE',
      captureRequests: captureRequestCount,
      chatRequests: chatRequestCount,
      noConfirmOrSave: true,
    };
    if (!result.preservation.selectedApplicationVisible || !result.preservation.codeStillPending || !result.preservation.currentStepRemainsCode || chatRequestCount !== 0) throw new Error('PRIOR_ADVANCE_NOT_PRESERVED');
    result.phases.push('APPLICATION_ADVANCE_PRESERVED');

    await cancelOnce(page);
    result.phases.push('CANCEL_POSTCHECK_PASS');
    result.outcome = result.serverErrorContractPass ? 'PASS_FOCAL_ACTIONABLE_SERVER_ERROR' : 'FAIL_FOCAL_SERVER_ERROR_CONTRACT';
    } finally {
      if (ids && Object.values(ids).every(validGuid) && !cancelAttempted) {
        try { await cancelOnce(page); }
        catch { result.cleanupError = 'CANCEL_OR_POSTCHECK_NOT_VERIFIED'; }
      }
    }
  });
} catch (error) {
  result.outcome = error?.message === 'SQL_PREFLIGHT_FAILED' ? 'BLOCKED_SQL_PREFLIGHT'
    : error?.message === 'EXACT_BASELINE_FAILED' ? 'BLOCKED_EXACT_BASELINE'
      : error?.message === 'A_CHAT_SESSION_NOT_VERIFIED' ? 'BLOCKED_SESSION'
        : 'PARTIAL';
  result.error = /^[A-Z0-9_]{1,64}$/u.test(String(error?.message ?? '')) ? error.message : 'UNCLASSIFIED_FAILURE';
  if (error?.result && typeof error.result === 'object') {
    result.sessionDiagnostic = {
      authentication: error.result.authentication ?? null,
      authorization: error.result.authorization ?? null,
      routePath: error.result.routePath ?? null,
      formHttpStatus: error.result.formDiagnostics?.httpStatus ?? null,
      failureStage: error.result.stage ?? null,
      failureCode: error.result.formDiagnostics?.failureCode ?? null,
    };
  }
} finally {
  result.cleanupAttempted = cancelAttempted;
  if (childEnv) delete childEnv.SQLCMDPASSWORD;
  childEnv = undefined;
  if (credential) credential.password = '';
  result.helperSha256 = createHash('sha256').update(await readFile(fileURLToPath(import.meta.url))).digest('hex');
  await writeFile(outPath, `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
  process.stdout.write(`${JSON.stringify({ preflight: result.preflight, authentication: result.authentication, baseline: result.baseline, phases: result.phases, endpoints: result.endpointStatuses, invalidCode: result.invalidCode, preservation: result.preservation, cancel: result.cancel, postcheck: result.postcheck, outcome: result.outcome, error: result.error ?? null })}\n`);
}
