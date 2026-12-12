import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const dir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T023-application-nonexistent-20261212');
const outPath = resolve(dir, 'result.json');
const execFileAsync = promisify(execFile);
const api = '/api/RAG-MarVirtual';
const fakeApplicationId = randomUUID();
const creationRequestId = randomUUID();
const suffix = randomUUID().replaceAll('-', '').toLowerCase();
const fixtureCode = `QA010_T023_NOAPP_${suffix}`;
const fixtureRoute = `/__qa/spec010/t023-no-app/${suffix}`;
const allowedEndpoints = [
  `POST ${api}/screen-registration/v1/open`,
  `POST ${api}/screen-registration/v1/capture`,
  `POST ${api}/screen-registration/v1/cancel`,
];
const result = {
  task: 'T023 / AC-010-08 — captura con ApplicationId inexistente',
  observedAt: new Date().toISOString(),
  syntheticApplicationId: 'not-persisted',
  fixture: { codeLength: fixtureCode.length, codeSha256: createHash('sha256').update(fixtureCode).digest('hex'), route: fixtureRoute },
  preflight: 'NOT_RUN', baseline: 'NOT_RUN', authentication: 'NOT_RUN', authorization: 'NOT_RUN',
  phases: [], endpointStatuses: [], invalidApplication: 'NOT_RUN', noProgress: 'NOT_RUN',
  cancel: 'NOT_RUN', postcheck: 'NOT_RUN', outcome: 'BLOCKED_BEFORE_OPEN',
};

let credential;
let childEnv;
let ids;
let cancelAttempted = false;
let appExistsBefore = null;
let appExistsAfter = null;

const validGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
const safeGuid = value => validGuid(value) ? `${value.slice(0, 8)}-…-${value.slice(-12)}` : null;
result.syntheticApplicationIdFragment = safeGuid(fakeApplicationId);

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
  const query = `SET NOCOUNT ON; DECLARE @UserId uniqueidentifier=(SELECT Id FROM security.Users WHERE Email=N'vladyhm@gmail.com'); DECLARE @Fake uniqueidentifier='${fakeApplicationId}'; SELECT CONCAT(N'ACTOR|',(SELECT COUNT_BIG(*) FROM security.Users WHERE Email=N'vladyhm@gmail.com')); SELECT CONCAT(N'APP|',(SELECT COUNT_BIG(*) FROM security.Applications WHERE Id=@Fake)); SELECT CONCAT(N'REQUEST|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE UserId=@UserId AND CreationRequestId='${creationRequestId}')); SELECT CONCAT(N'CODE_SCREEN|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE Code=N'${fixtureCode}')); SELECT CONCAT(N'ROUTE_SCREEN|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE Route=N'${fixtureRoute}')); SELECT CONCAT(N'CLEANUP_PERMS|',COALESCE(HAS_PERMS_BY_NAME(N'MARVIRTUAL.ScreenRegistrationOperations',N'OBJECT',N'DELETE'),0));`;
  const lines = await sql(query);
  const row = key => lines.find(line => line.startsWith(`${key}|`))?.split('|') ?? [];
  const actor = row('ACTOR'); const app = row('APP'); const request = row('REQUEST'); const perms = row('CLEANUP_PERMS');
  if (actor[1] !== '1' || app[1] !== '0' || request[1] !== '0' || row('CODE_SCREEN')[1] !== '0' || row('ROUTE_SCREEN')[1] !== '0' || perms[1] !== '1') throw new Error('EXACT_BASELINE_FAILED');
  appExistsBefore = 0;
  result.baseline = { actorCount: 1, syntheticApplicationIdCount: 0, requestCollisionCount: 0, fixtureCodeScreenCount: 0, fixtureRouteScreenCount: 0, exactCancelPostcheckAvailable: true };
}

function responseFor(page, action, timeout = 25000) {
  const path = `${api}/screen-registration/v1/${action}`.toLowerCase();
  return page.waitForResponse(response => response.request().method() === 'POST' && new URL(response.url()).pathname.toLowerCase() === path, { timeout });
}

async function postcheck() {
  await preflight();
  const query = `SET NOCOUNT ON; DECLARE @UserId uniqueidentifier=(SELECT Id FROM security.Users WHERE Email=N'vladyhm@gmail.com'),@Op uniqueidentifier='${ids.operationId}',@Req uniqueidentifier='${ids.creationRequestId}',@Conv uniqueidentifier='${ids.conversationId}',@View uniqueidentifier='${ids.viewId}',@Fake uniqueidentifier='${fakeApplicationId}'; WITH X AS(SELECT * FROM MARVIRTUAL.ScreenRegistrationOperations WHERE UserId=@UserId AND OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View) SELECT CONCAT(N'POSTCHECK|',(SELECT COUNT_BIG(*) FROM X WHERE Status='CANCELLED' AND TargetApplicationId IS NULL AND Code IS NULL AND Route IS NULL AND Title IS NULL AND SortOrder IS NULL AND ResultScreenId IS NULL),N'|',(SELECT COUNT_BIG(*) FROM X),N'|',(SELECT COUNT_BIG(*) FROM security.Applications WHERE Id=@Fake),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE Code=N'${fixtureCode}'),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE Route=N'${fixtureRoute}'),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE s.Code=N'${fixtureCode}' OR s.Route=N'${fixtureRoute}'),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conv),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conv));`;
  const lines = await sql(query);
  result.postcheck = lines.find(line => line.startsWith('POSTCHECK|')) ?? 'NO_POSTCHECK_ROW';
  result.postcheckPass = result.postcheck === 'POSTCHECK|1|1|0|0|0|0|0|0';
  if (!result.postcheckPass) throw new Error('EXACT_POSTCHECK_FAILED');
  appExistsAfter = 0;
}

async function cancelOnce(page) {
  if (cancelAttempted || !ids || !Object.values(ids).every(validGuid)) throw new Error('CANCEL_CORRELATION_UNAVAILABLE');
  cancelAttempted = true;
  let response = null; let body = null;
  try {
    const pending = responseFor(page, 'cancel');
    await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
    response = await pending;
    body = response.ok() ? await response.json() : null;
  } catch { /* the exact SQL postcheck resolves whether the one cancel persisted */ }
  result.endpointStatuses.push({ action: 'cancel-once', status: response?.status() ?? 'NO_RESPONSE' });
  result.cancel = { status: body?.status ?? null, operationIdMatches: body?.operationId === ids.operationId, resultScreenIdNull: body?.resultScreenId == null };
  await postcheck();
}

await mkdir(dir, { recursive: true });
try {
  await preflight(); result.phases.push('SQL_PREFLIGHT_PASS');
  await exactBaseline(); result.phases.push('EXACT_BASELINE_PASS');
  await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints }, async (page, session) => {
    result.authentication = session.authentication ?? 'NOT_REPORTED';
    result.authorization = session.authorization ?? 'NOT_REPORTED';
    result.routePath = session.routePath ?? 'NOT_REPORTED';
    if (result.authentication !== 'AUTHENTICATED' || result.authorization !== 'HISTORY_ALLOWED') throw new Error('A_CHAT_SESSION_NOT_VERIFIED');

    const serviceReady = await page.evaluate(() => {
      const component = window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));
      return Boolean(component?.screenRegistrationApi && typeof component.screenRegistrationApi.capture === 'function' && component.screenRegistration?.snapshot);
    });
    if (!serviceReady) throw new Error('EXISTING_CAPTURE_SERVICE_UNAVAILABLE');

    let openRequest = null; let chatRequestCount = 0; let captureRequestCount = 0;
    page.on('request', request => {
      try {
        if (request.method() !== 'POST') return;
        const path = new URL(request.url()).pathname.toLowerCase();
        if (path === `${api}/screen-registration/v1/open`.toLowerCase()) openRequest = request;
        if (path === `${api}/screen-registration/v1/capture`.toLowerCase()) captureRequestCount++;
        if (path === `${api}/chat`.toLowerCase()) chatRequestCount++;
      } catch { /* request content stays in memory */ }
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
      const invalidPending = responseFor(page, 'capture');
      const invalidResult = await page.evaluate(async (id) => {
        const component = window.ng.getComponent(document.querySelector('app-access-admin-page'));
        const state = component.screenRegistration.snapshot();
        try {
          const response = await component.screenRegistrationApi.capture(state, 'APPLICATION', id);
          return { kind: 'UNEXPECTED_SUCCESS', status: 200, returnedStatus: response?.status ?? null, returnedStep: response?.currentStep ?? null };
        } catch (error) {
          const status = Number.isInteger(error?.status) ? error.status : null;
          const rawCode = error?.error?.code; const rawMessage = error?.error?.message;
          return { kind: 'HTTP_ERROR', status, code: typeof rawCode === 'string' && /^[A-Z0-9_]{1,64}$/u.test(rawCode) ? rawCode : null, message: typeof rawMessage === 'string' ? rawMessage.slice(0, 240) : null };
        }
      }, fakeApplicationId);
      const invalidResponse = await invalidPending;
      result.endpointStatuses.push({ action: 'capture-nonexistent-application', status: invalidResponse.status() });
      result.invalidApplication = { ...invalidResult, httpStatus: invalidResponse.status() };
      result.phases.push('INVALID_APPLICATION_RESPONSE_OBSERVED');

      const noProgress = await page.evaluate(() => {
        const component = window.ng.getComponent(document.querySelector('app-access-admin-page'));
        const state = component.screenRegistration.snapshot();
        return { status: state?.status ?? null, currentStep: state?.currentStep ?? null, targetApplicationIdNull: state?.targetApplicationId == null, applicationPanelVisible: document.querySelector('aside[aria-label="Captura de pantalla"]')?.innerText?.includes('Aplicación') ?? false };
      });
      result.noProgress = { ...noProgress, captureRequests: captureRequestCount, chatRequests: chatRequestCount, syntheticApplicationExistsBefore: appExistsBefore };
      if (invalidResult?.kind !== 'HTTP_ERROR' || invalidResponse.status() < 400 || noProgress.status !== 'PENDING' || noProgress.currentStep !== 'APPLICATION' || !noProgress.targetApplicationIdNull || chatRequestCount !== 0) throw new Error('INVALID_APPLICATION_NOT_REJECTED_OR_PROGRESS_OCCURRED');
      result.phases.push('NO_PROGRESS_VERIFIED');
    } finally {
      if (ids && Object.values(ids).every(validGuid) && !cancelAttempted) {
        try { await cancelOnce(page); }
        catch { result.cleanupError = 'CANCEL_OR_POSTCHECK_NOT_VERIFIED'; }
      }
    }
    if (!result.postcheckPass || result.cancel?.status !== 'CANCELLED' || !result.cancel.operationIdMatches || !result.cancel.resultScreenIdNull) throw new Error('CANCEL_POSTCHECK_NOT_VERIFIED');
    result.phases.push('CANCEL_POSTCHECK_PASS');
    result.outcome = 'PASS_FOCAL_NONEXISTENT_APPLICATION_REJECTED';
  });
} catch (error) {
  result.outcome = error?.message === 'SQL_PREFLIGHT_FAILED' ? 'BLOCKED_SQL_PREFLIGHT'
    : error?.message === 'EXACT_BASELINE_FAILED' ? 'BLOCKED_EXACT_BASELINE'
      : error?.message === 'A_CHAT_SESSION_NOT_VERIFIED' ? 'BLOCKED_SESSION' : 'PARTIAL';
  result.error = /^[A-Z0-9_]{1,64}$/u.test(String(error?.message ?? '')) ? error.message : 'UNCLASSIFIED_FAILURE';
} finally {
  result.cleanupAttempted = cancelAttempted;
  if (childEnv) delete childEnv.SQLCMDPASSWORD;
  childEnv = undefined;
  if (credential) credential.password = '';
  result.helperSha256 = createHash('sha256').update(await readFile(fileURLToPath(import.meta.url))).digest('hex');
  await writeFile(outPath, `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
  process.stdout.write(`${JSON.stringify({ preflight: result.preflight, authentication: result.authentication, baseline: result.baseline, phases: result.phases, endpoints: result.endpointStatuses, invalidApplication: result.invalidApplication, noProgress: result.noProgress, cancel: result.cancel, postcheck: result.postcheck, outcome: result.outcome, error: result.error ?? null })}\n`);
}
