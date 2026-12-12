import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { randomUUID, createHash } from 'node:crypto';
import { runLocalQaCase } from '../../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const dir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T025-AC010-09-20261212/attempt-01');
const execFileAsync = promisify(execFile);
const apiBase = '/api/RAG-MarVirtual';
const appCode = 'HINEBA';
const duplicateCode = 'QA010_A9F5F45B38CC47E5A1EAA2ED1A9C6679';
const retainedScreenId = 1064;
const suffix = randomUUID().replaceAll('-', '').toLowerCase();
const route = `/__qa/spec010/t025/${suffix}`;
const title = `Pantalla QA T025 ${suffix.slice(0, 8)}`;
const sortOrder = 74;
const allowedEndpoints = [
  `POST ${apiBase}/application-selector/v1/search`,
  ...['open', 'capture', 'view', 'confirm', 'status', 'cancel'].map(action => `POST ${apiBase}/screen-registration/v1/${action}`),
];
const result = {
  case: 'T025 / AC-010-09 — Code duplicado en la misma Aplicación',
  observedAt: new Date().toISOString(),
  fixture: { duplicateCodeLength: duplicateCode.length, duplicateCodeSha256: createHash('sha256').update(duplicateCode).digest('hex'), route, title, sortOrder },
  runtimeImageIdentity: 'NOT_OBSERVED', sqlPreflight: 'NOT_RUN', baseline: 'NOT_RUN', phases: [], endpoints: [],
  cancel: 'NOT_RUN', postcheck: 'NOT_RUN', outcome: 'BLOCKED_BEFORE_OPEN',
};
let credential;
let childEnv;
let appId;
let ids;
let didCancel = false;

const isGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
const safeId = value => isGuid(value) ? `${value.slice(0, 8)}-…-${value.slice(-12)}` : 'INVALID';
const esc = value => String(value).replaceAll("'", "''");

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

async function preflight() {
  const script = resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs');
  const { stdout } = await execFileAsync(process.execPath, [script], { windowsHide: true, encoding: 'utf8', timeout: 45000, maxBuffer: 1024 * 1024 });
  result.sqlPreflight = stdout.split(/\r?\n/u).map(value => value.trim()).find(value => value.startsWith('SQL_PREFLIGHT=')) ?? 'SQL_PREFLIGHT=NO_RESULT';
  if (result.sqlPreflight !== 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0') throw new Error('SQL_PREFLIGHT_FAILED');
}

async function baseline() {
  const query = `SET NOCOUNT ON; DECLARE @AppCount bigint=(SELECT COUNT_BIG(*) FROM security.Applications WHERE Code=N'${appCode}' AND IsActive=1); DECLARE @App uniqueidentifier=(SELECT Id FROM security.Applications WHERE Code=N'${appCode}' AND IsActive=1); SELECT CONCAT(N'APP|',@AppCount,N'|',COALESCE(CONVERT(varchar(36),@App),N'')); SELECT CONCAT(N'RETAINED|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE Id=${retainedScreenId} AND ApplicationId=@App AND Code=N'${esc(duplicateCode)}')); SELECT CONCAT(N'CODE_COUNT|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Code=N'${esc(duplicateCode)}')); SELECT CONCAT(N'ROLE_COUNT|',(SELECT COUNT_BIG(*) FROM security.RoleScreens WHERE ScreenId=${retainedScreenId})); SELECT CONCAT(N'ROUTE_COUNT|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Route=N'${esc(route)}')); SELECT CONCAT(N'OP_ROUTE_COUNT|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE TargetApplicationId=@App AND Route=N'${esc(route)}'));`;
  const lines = await sql(query);
  const row = key => lines.find(line => line.startsWith(`${key}|`))?.split('|') ?? [];
  const app = row('APP');
  if (app[1] !== '1' || !isGuid(app[2]) || row('RETAINED')[1] !== '1' || row('CODE_COUNT')[1] !== '1' || row('ROLE_COUNT')[1] !== '0' || row('ROUTE_COUNT')[1] !== '0' || row('OP_ROUTE_COUNT')[1] !== '0') throw new Error('EXACT_DUPLICATE_BASELINE_FAILED');
  appId = app[2];
  result.baseline = { applicationActiveCount: 1, applicationId: safeId(appId), retainedScreenId, duplicateCodeScreenCount: 1, retainedScreenRoleScreenCount: 0, newRouteScreenCount: 0, newRouteOperationCount: 0 };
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
  return response.json();
}

async function postcheck() {
  const query = `SET NOCOUNT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'); WITH X AS (SELECT OperationId,CreationRequestId,ConversationId,ViewId,Status,TargetApplicationId,Code,Route,Title,SortOrder,ResultScreenId FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View) SELECT CONCAT(N'OP|',(SELECT COUNT_BIG(*) FROM X WHERE Status='CANCELLED' AND TargetApplicationId=@App AND Code=N'${esc(duplicateCode)}' AND Route=N'${esc(route)}' AND Title=N'${esc(title)}' AND SortOrder=${sortOrder} AND ResultScreenId IS NULL)); SELECT CONCAT(N'RETAINED|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE Id=${retainedScreenId} AND ApplicationId=@App AND Code=N'${esc(duplicateCode)}')); SELECT CONCAT(N'CODE_COUNT|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Code=N'${esc(duplicateCode)}')); SELECT CONCAT(N'ROUTE_COUNT|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Route=N'${esc(route)}')); SELECT CONCAT(N'ROLE_COUNT|',(SELECT COUNT_BIG(*) FROM security.RoleScreens WHERE ScreenId=${retainedScreenId})); SELECT CONCAT(N'CONVERSATION_COUNT|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conv)); SELECT CONCAT(N'MESSAGE_COUNT|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conv));`;
  const lines = await sql(query);
  const value = key => lines.find(line => line.startsWith(`${key}|`))?.split('|')[1] ?? 'MISSING';
  result.postcheck = { operationCancelledExact: value('OP'), retainedOriginalScreenExact: value('RETAINED'), duplicateCodeScreenCount: value('CODE_COUNT'), newRouteScreenCount: value('ROUTE_COUNT'), retainedScreenRoleScreenCount: value('ROLE_COUNT'), conversationCount: value('CONVERSATION_COUNT'), messageCount: value('MESSAGE_COUNT') };
  const expected = ['1', '1', '1', '0', '0', '0', '0'];
  result.postcheckPass = Object.values(result.postcheck).every((actual, index) => actual === expected[index]);
  if (!result.postcheckPass) throw new Error('EXACT_POSTCHECK_MISMATCH');
}

await mkdir(dir, { recursive: true });
try {
  await preflight();
  result.phases.push('SQL_PREFLIGHT_PASS');
  await baseline();
  result.phases.push('EXACT_BASELINE_PASS');
  await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints }, async (page, session) => {
    result.browser = session.browserVersion;
    result.login = { status: session.loginStatus, authorization: session.authorization, routePath: session.routePath };
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Dar de alta una pantalla' }).waitFor({ state: 'visible' });
    let confirmWas409 = false;
    let confirmHttpStatus = null;
    let confirmStarted = false;
    try {
      let openRequest;
      page.on('request', request => {
        if (request.method() === 'POST' && new URL(request.url()).pathname.toLowerCase() === `${apiBase}/screen-registration/v1/open`.toLowerCase()) openRequest = request;
      });
      const openPending = responseFor(page, 'open');
      await page.getByRole('button', { name: 'Dar de alta una pantalla' }).click();
      const open = await openPending;
      result.endpoints.push({ action: 'open', status: open.status() });
      openRequest = open.request();
      const opened = open.ok() ? await open.json() : null;
      const openPayload = openRequest?.postDataJSON?.();
      ids = { creationRequestId: openPayload?.creationRequestId, operationId: opened?.operationId, conversationId: opened?.conversationId, viewId: opened?.viewId };
      if (!open.ok() || !Object.values(ids).every(isGuid) || opened?.status !== 'PENDING' || opened?.currentStep !== 'APPLICATION') throw new Error('OPEN_CORRELATION_OR_STATE_INVALID');
      result.ids = Object.fromEntries(Object.entries(ids).map(([key, id]) => [key, safeId(id)]));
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
      const select = await selectPending;
      result.endpoints.push({ action: 'select-application', status: select.status() });
      if (!select.ok()) throw new Error(`SELECT_HTTP_${select.status()}`);
      const selected = await select.json();
      if (selected?.status !== 'PENDING' || selected?.targetApplicationId?.toLowerCase() !== appId.toLowerCase()) throw new Error('APPLICATION_SELECTION_MISMATCH');
      result.phases.push('APPLICATION_SELECTED');

      let snapshot = await capture(page, duplicateCode);
      if (snapshot?.code !== duplicateCode || snapshot?.currentStep !== 'ROUTE') throw new Error('CODE_CAPTURE_INVALID');
      snapshot = await capture(page, route);
      if (snapshot?.route !== route || snapshot?.currentStep !== 'TITLE_OPTIONAL') throw new Error('ROUTE_CAPTURE_INVALID');
      snapshot = await capture(page, title);
      if (snapshot?.title !== title || snapshot?.currentStep !== 'SORT_ORDER_OPTIONAL') throw new Error('TITLE_CAPTURE_INVALID');
      snapshot = await capture(page, String(sortOrder));
      if (snapshot?.sortOrder !== sortOrder || snapshot?.currentStep !== 'REVIEW') throw new Error('REVIEW_NOT_REACHED');
      result.phases.push('REVIEW_REACHED');

      const summary = page.getByRole('region', { name: 'Resumen de pantalla' });
      await summary.waitFor({ state: 'visible' });
      const confirmPending = responseFor(page, 'confirm', 40000);
      confirmStarted = true;
      await summary.getByRole('button', { name: 'Guardar', exact: true }).click();
      const confirm = await confirmPending;
      confirmHttpStatus = confirm.status();
      result.endpoints.push({ action: 'confirm-once', status: confirm.status() });
      let body = null;
      try { body = await confirm.json(); } catch { body = null; }
      const snapshotFromError = body?.snapshot;
      const summaryAfter = await summary.innerText().catch(() => '');
      const visible = (await page.locator('body').innerText()).toLowerCase();
      result.confirm = {
        httpStatus: confirm.status(), errorCode: body?.code ?? null, field: body?.field ?? null,
        snapshotPresent: Boolean(snapshotFromError),
        snapshotFieldsMatch: Boolean(snapshotFromError && snapshotFromError.targetApplicationId?.toLowerCase() === appId.toLowerCase() && snapshotFromError.code === duplicateCode && snapshotFromError.route === route && snapshotFromError.title === title && snapshotFromError.sortOrder === sortOrder),
        snapshotStatus: snapshotFromError?.status ?? null,
        correctionMessageVisible: visible.includes('código') && visible.includes('existe'),
        reviewSummaryPreserved: summaryAfter.includes(duplicateCode) && summaryAfter.includes(route) && summaryAfter.includes(title),
      };
      confirmWas409 = confirm.status() === 409 && body?.code === 'CODE_ALREADY_EXISTS' && result.confirm.snapshotFieldsMatch && result.confirm.reviewSummaryPreserved && result.confirm.correctionMessageVisible;
      if (confirmWas409) result.phases.push('DUPLICATE_409_PROPOSAL_PRESERVED');
      else result.phases.push('DUPLICATE_CONTRACT_MISMATCH');
    } finally {
      const safeToCancel = !confirmStarted || confirmHttpStatus === 409;
      if (safeToCancel && ids && Object.values(ids).every(isGuid)) {
        const cancelPending = responseFor(page, 'cancel', 20000);
        await page.getByRole('button', { name: 'Cancelar', exact: true }).click({ timeout: 5000 });
        const cancel = await cancelPending;
        result.endpoints.push({ action: 'cancel-after-conflict', status: cancel.status() });
        const cancelBody = cancel.ok() ? await cancel.json() : null;
        result.cancel = { httpStatus: cancel.status(), status: cancelBody?.status ?? null, operationIdMatch: cancelBody?.operationId === ids.operationId, resultScreenIdNull: cancelBody?.resultScreenId == null };
        didCancel = cancel.status() === 200 && cancelBody?.status === 'CANCELLED' && cancelBody?.operationId === ids.operationId && cancelBody?.resultScreenId == null;
        if (didCancel) {
          result.phases.push(confirmWas409 ? 'TEMPORARY_OPERATION_CANCELLED' : 'CANCELLED_AFTER_PRECONFIRM_FAILURE');
          try { await postcheck(); result.phases.push('EXACT_POSTCHECK_PASS'); }
          catch (error) { result.postcheck = { errorCode: String(error?.message ?? 'POSTCHECK_FAILED') }; result.phases.push('EXACT_POSTCHECK_FAILED'); }
        }
      } else if (confirmStarted && confirmHttpStatus === null) {
        result.cancel = 'NOT_SENT_CONFIRM_OUTCOME_AMBIGUOUS';
      }
    }
  });
  result.outcome = result.phases.includes('DUPLICATE_409_PROPOSAL_PRESERVED') && didCancel && result.postcheckPass ? 'PASS_FOCAL' : 'PARTIAL';
} catch (error) {
  result.failure = String(error?.message ?? 'UNSPECIFIED').slice(0, 120);
  if (error?.result && typeof error.result === 'object') result.sessionFailure = error.result;
} finally {
  if (childEnv) delete childEnv.SQLCMDPASSWORD;
  childEnv = undefined;
  if (credential) credential.password = '';
  await writeFile(resolve(dir, 'result.json'), `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' }).catch(() => undefined);
  process.stdout.write(`${result.outcome} phases=${result.phases.join(',')} endpoints=${JSON.stringify(result.endpoints)} sqlPreflight=${result.sqlPreflight} failure=${result.failure ?? 'NONE'}\n`);
}
