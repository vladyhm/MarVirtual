import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { randomUUID, createHash } from 'node:crypto';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const dir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T019-AC010-05-optionals-20261212');
const execFileAsync = promisify(execFile);
const apiBase = '/api/RAG-MarVirtual';
const appCode = 'HINEBAAPP';
const suffix = randomUUID().replaceAll('-', '').toLowerCase();
const code = `QA010_OPT_${suffix}`;
const route = `/__qa/spec010/t019-optionals/${suffix}`;
const allowedEndpoints = [
  `POST ${apiBase}/application-selector/v1/search`,
  ...['open', 'capture', 'view', 'confirm', 'status', 'cancel'].map(action => `POST ${apiBase}/screen-registration/v1/${action}`),
];
const result = {
  case: 'T019 / AC-010-05 — omitir Título y Orden opcionales; validar valores persistidos',
  observedAt: new Date().toISOString(),
  fixture: { applicationCode: appCode, code, codeSha256: createHash('sha256').update(code).digest('hex'), route },
  runtimeImageIdentity: 'NOT_OBSERVED', sqlPreflight: 'NOT_RUN', baseline: 'NOT_RUN', phases: [], endpoints: [],
  review: 'NOT_RUN', commit: 'NOT_RUN', persisted: 'NOT_RUN', cleanup: 'NOT_RUN', postcheck: 'NOT_RUN', outcome: 'BLOCKED_BEFORE_OPEN',
};
let credential;
let childEnv;
let appId;
let ids;
let cancelAttempted = false;
let confirmStarted = false;
let cleanupPass = false;
let screenId;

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
  const query = `SET NOCOUNT ON; DECLARE @N bigint=(SELECT COUNT_BIG(*) FROM security.Applications WHERE Code=N'${appCode}' AND IsActive=1); DECLARE @App uniqueidentifier=(SELECT Id FROM security.Applications WHERE Code=N'${appCode}' AND IsActive=1); SELECT CONCAT(N'APP|',@N,N'|',COALESCE(CONVERT(varchar(36),@App),N'')); SELECT CONCAT(N'CODE_SCREEN|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Code=N'${esc(code)}')); SELECT CONCAT(N'ROUTE_SCREEN|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Route=N'${esc(route)}')); SELECT CONCAT(N'CODE_OP|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE TargetApplicationId=@App AND Code=N'${esc(code)}')); SELECT CONCAT(N'ROUTE_OP|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE TargetApplicationId=@App AND Route=N'${esc(route)}')); SELECT CONCAT(N'DELETE_PERMS|',COALESCE(HAS_PERMS_BY_NAME(N'MARVIRTUAL.ScreenRegistrationOperations',N'OBJECT',N'DELETE'),0),N'|',COALESCE(HAS_PERMS_BY_NAME(N'security.Screens',N'OBJECT',N'DELETE'),0));`;
  const lines = await sql(query);
  const row = key => lines.find(line => line.startsWith(`${key}|`))?.split('|') ?? [];
  const app = row('APP');
  const deletePerms = row('DELETE_PERMS');
  if (app[1] !== '1' || !isGuid(app[2]) || row('CODE_SCREEN')[1] !== '0' || row('ROUTE_SCREEN')[1] !== '0' || row('CODE_OP')[1] !== '0' || row('ROUTE_OP')[1] !== '0' || deletePerms[1] !== '1' || deletePerms[2] !== '1') throw new Error('EXACT_BASELINE_FAILED');
  appId = app[2];
  result.baseline = { activeApplicationCount: 1, applicationId: safeId(appId), codeScreenCount: 0, routeScreenCount: 0, codeOperationCount: 0, routeOperationCount: 0, exactDeletePermissions: true };
}

function responseFor(page, action, timeout = 30000) {
  const path = `${apiBase}/screen-registration/v1/${action}`.toLowerCase();
  return page.waitForResponse(response => response.request().method() === 'POST' && new URL(response.url()).pathname.toLowerCase() === path, { timeout });
}

async function capture(page, text, action = 'capture') {
  const pending = responseFor(page, action);
  await page.locator('input[name="question"]').fill(text);
  await page.getByRole('button', { name: 'Capturar dato de pantalla', exact: true }).click();
  const response = await pending;
  result.endpoints.push({ action, status: response.status() });
  if (!response.ok()) throw new Error(`${action.toUpperCase()}_HTTP_${response.status()}`);
  return response.json();
}

async function exactPostcheckCommitted() {
  const query = `SET NOCOUNT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'),@Screen int=${screenId}; SELECT CONCAT(N'OP|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App AND ResultScreenId=@Screen AND Code=N'${esc(code)}' AND Route=N'${esc(route)}' AND Title IS NULL AND SortOrder IS NULL AND Status='COMMITTED' AND CurrentStep='DONE')); SELECT CONCAT(N'SCREEN|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE Id=@Screen AND ApplicationId=@App AND Code=N'${esc(code)}' AND Route=N'${esc(route)}' AND Title IS NULL AND SortOrder IS NULL AND IsActive=1 AND CreatedAt IS NOT NULL)); SELECT CONCAT(N'CODE_COUNT|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Code=N'${esc(code)}')); SELECT CONCAT(N'ROUTE_COUNT|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Route=N'${esc(route)}')); SELECT CONCAT(N'ROLE_COUNT|',(SELECT COUNT_BIG(*) FROM security.RoleScreens WHERE ScreenId=@Screen));`;
  const lines = await sql(query);
  const value = key => lines.find(line => line.startsWith(`${key}|`))?.split('|')[1] ?? 'MISSING';
  result.persisted = { committedOperationExact: value('OP'), screenWithNullOptionalsAndDbDefaults: value('SCREEN'), codeCount: value('CODE_COUNT'), routeCount: value('ROUTE_COUNT'), roleScreenCount: value('ROLE_COUNT') };
  result.persistedPass = Object.values(result.persisted).every(value => value === '1');
  if (!result.persistedPass) throw new Error('PERSISTED_OPTIONALS_POSTCHECK_FAILED');
}

async function cleanupCommitted() {
  const query = `SET NOCOUNT ON; SET XACT_ABORT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'),@Screen int=${screenId}; BEGIN TRY BEGIN TRANSACTION; IF (SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App AND ResultScreenId=@Screen AND Code=N'${esc(code)}' AND Route=N'${esc(route)}' AND Title IS NULL AND SortOrder IS NULL AND Status='COMMITTED' AND CurrentStep='DONE')<>1 THROW 51910,'Cleanup exact operation guard mismatch.',1; IF (SELECT COUNT_BIG(*) FROM security.Screens WHERE Id=@Screen AND ApplicationId=@App AND Code=N'${esc(code)}' AND Route=N'${esc(route)}' AND Title IS NULL AND SortOrder IS NULL AND IsActive=1 AND CreatedAt IS NOT NULL)<>1 THROW 51911,'Cleanup exact Screen guard mismatch.',1; IF EXISTS(SELECT 1 FROM security.RoleScreens WHERE ScreenId=@Screen) THROW 51912,'Cleanup guard: Screen has RoleScreens.',1; DELETE FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App AND ResultScreenId=@Screen AND Code=N'${esc(code)}' AND Route=N'${esc(route)}' AND Title IS NULL AND SortOrder IS NULL AND Status='COMMITTED'; DECLARE @DeletedOperation int=@@ROWCOUNT; IF @DeletedOperation<>1 THROW 51913,'Cleanup expected one operation delete.',1; DELETE FROM security.Screens WHERE Id=@Screen AND ApplicationId=@App AND Code=N'${esc(code)}' AND Route=N'${esc(route)}' AND Title IS NULL AND SortOrder IS NULL AND IsActive=1 AND CreatedAt IS NOT NULL AND NOT EXISTS(SELECT 1 FROM security.RoleScreens WHERE ScreenId=@Screen); DECLARE @DeletedScreen int=@@ROWCOUNT; IF @DeletedScreen<>1 THROW 51914,'Cleanup expected one Screen delete.',1; COMMIT TRANSACTION; SELECT CONCAT(N'CLEANUP|',@DeletedOperation,N'|',@DeletedScreen); END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK TRANSACTION; THROW; END CATCH;`;
  const lines = await sql(query);
  result.cleanup = lines.find(line => line.startsWith('CLEANUP|')) ?? 'NO_CLEANUP_ROW';
  if (result.cleanup !== 'CLEANUP|1|1') throw new Error('EXACT_CLEANUP_FAILED');
}

async function postcheckAbsent() {
  const query = `SET NOCOUNT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@Screen int=${screenId}; SELECT CONCAT(N'ABSENT|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE Id=@Screen AND ApplicationId=@App AND Code=N'${esc(code)}' AND Route=N'${esc(route)}'),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Code=N'${esc(code)}'),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Route=N'${esc(route)}'),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens WHERE ScreenId=@Screen),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conv),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conv));`;
  const lines = await sql(query);
  result.postcheck = lines.find(line => line.startsWith('ABSENT|')) ?? 'NO_POSTCHECK_ROW';
  result.postcheckPass = result.postcheck === 'ABSENT|0|0|0|0|0|0|0';
  if (!result.postcheckPass) throw new Error('EXACT_ABSENCE_POSTCHECK_FAILED');
}

async function cancelBeforeConfirm(page) {
  if (cancelAttempted || !ids || !Object.values(ids).every(isGuid)) throw new Error('CANCEL_CORRELATION_UNAVAILABLE');
  cancelAttempted = true;
  const pending = responseFor(page, 'cancel');
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
  const response = await pending;
  const body = response.ok() ? await response.json() : null;
  result.endpoints.push({ action: 'cancel-before-confirm', status: response.status() });
  result.cancel = { status: body?.status ?? null, operationIdMatches: body?.operationId === ids.operationId, resultScreenIdNull: body?.resultScreenId == null };
  if (response.status() !== 200 || body?.status !== 'CANCELLED' || body?.operationId !== ids.operationId || body?.resultScreenId != null) throw new Error('EXACT_CANCEL_FAILED');
  const query = `SET NOCOUNT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'); SELECT CONCAT(N'CANCEL_POSTCHECK|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App AND Code=N'${esc(code)}' AND Route=N'${esc(route)}' AND Title IS NULL AND SortOrder IS NULL AND Status='CANCELLED' AND ResultScreenId IS NULL),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Code=N'${esc(code)}'),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Route=N'${esc(route)}'),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conv),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conv));`;
  const lines = await sql(query);
  result.postcheck = lines.find(line => line.startsWith('CANCEL_POSTCHECK|')) ?? 'NO_CANCEL_POSTCHECK_ROW';
  result.postcheckPass = result.postcheck === 'CANCEL_POSTCHECK|1|0|0|0|0';
  if (!result.postcheckPass) throw new Error('EXACT_CANCEL_POSTCHECK_FAILED');
}

await mkdir(dir, { recursive: true });
try {
  await preflight();
  result.phases.push('SQL_PREFLIGHT_PASS');
  process.stdout.write('SQL_PREFLIGHT_PASS\n');
  await baseline();
  result.phases.push('EXACT_BASELINE_PASS');
  process.stdout.write('EXACT_BASELINE_PASS\n');
  await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints }, async (page, session) => {
    result.browser = session.browserVersion;
    result.login = { status: session.loginStatus, authorization: session.authorization, routePath: session.routePath };
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Dar de alta una pantalla', exact: true }).waitFor({ state: 'visible' });
    try {
      let openRequest;
      page.on('request', request => {
        if (request.method() === 'POST' && new URL(request.url()).pathname.toLowerCase() === `${apiBase}/screen-registration/v1/open`.toLowerCase()) openRequest = request;
      });
      const openPending = responseFor(page, 'open');
      await page.getByRole('button', { name: 'Dar de alta una pantalla', exact: true }).click();
      const open = await openPending;
      result.endpoints.push({ action: 'open', status: open.status() });
      const opened = open.ok() ? await open.json() : null;
      const request = openRequest ?? open.request();
      const payload = request?.postDataJSON?.();
      ids = { creationRequestId: payload?.creationRequestId, operationId: opened?.operationId, conversationId: opened?.conversationId, viewId: opened?.viewId };
      if (!open.ok() || !Object.values(ids).every(isGuid) || opened?.status !== 'PENDING' || opened?.currentStep !== 'APPLICATION') throw new Error('OPEN_CORRELATION_OR_STATE_INVALID');
      result.ids = Object.fromEntries(Object.entries(ids).map(([key, value]) => [key, safeId(value)]));
      result.phases.push('OPEN_CORRELATED');

      const searchPending = page.waitForResponse(response => response.request().method() === 'POST' && new URL(response.url()).pathname.toLowerCase() === `${apiBase}/application-selector/v1/search`.toLowerCase(), { timeout: 30000 });
      await page.locator('input[name="question"]').fill(appCode);
      await page.getByRole('button', { name: 'Buscar aplicación' }).click();
      const search = await searchPending;
      result.endpoints.push({ action: 'application-search', status: search.status() });
      if (!search.ok()) throw new Error(`SEARCH_HTTP_${search.status()}`);
      const option = page.getByRole('button', { name: 'HINEBAAPP (HINEBAAPP)', exact: true });
      await option.waitFor({ state: 'visible' });
      const selectionPending = responseFor(page, 'capture');
      await option.click();
      const selectionResponse = await selectionPending;
      result.endpoints.push({ action: 'select-application', status: selectionResponse.status() });
      if (!selectionResponse.ok()) throw new Error(`SELECT_HTTP_${selectionResponse.status()}`);
      const selected = await selectionResponse.json();
      if (selected?.targetApplicationId?.toLowerCase() !== appId.toLowerCase() || selected?.status !== 'PENDING' || selected?.currentStep !== 'CODE') throw new Error('APPLICATION_SELECTION_MISMATCH');
      result.applicationSelected = { code: appCode, id: safeId(selected.targetApplicationId) };

      let snapshot = await capture(page, code);
      if (snapshot?.code !== code || snapshot?.currentStep !== 'ROUTE') throw new Error('CODE_CAPTURE_INVALID');
      snapshot = await capture(page, route);
      if (snapshot?.route !== route || snapshot?.title !== null || snapshot?.currentStep !== 'TITLE_OPTIONAL') throw new Error('ROUTE_CAPTURE_INVALID');

      const skipTitlePending = responseFor(page, 'capture');
      await page.getByRole('button', { name: 'Omitir título', exact: true }).click();
      const titleSkipped = await skipTitlePending;
      result.endpoints.push({ action: 'skip-title', status: titleSkipped.status() });
      snapshot = titleSkipped.ok() ? await titleSkipped.json() : null;
      if (!titleSkipped.ok() || snapshot?.title !== null || snapshot?.currentStep !== 'SORT_ORDER_OPTIONAL') throw new Error('TITLE_SKIP_INVALID');

      const skipSortPending = responseFor(page, 'capture');
      await page.getByRole('button', { name: 'Omitir orden', exact: true }).click();
      const sortSkipped = await skipSortPending;
      result.endpoints.push({ action: 'skip-sort-order', status: sortSkipped.status() });
      snapshot = sortSkipped.ok() ? await sortSkipped.json() : null;
      if (!sortSkipped.ok() || snapshot?.title !== null || snapshot?.sortOrder !== null || snapshot?.currentStep !== 'REVIEW') throw new Error('SORT_ORDER_SKIP_INVALID');
      const summary = await page.getByRole('region', { name: 'Resumen de pantalla' }).innerText();
      result.review = { reached: true, titleNull: snapshot.title === null, sortOrderNull: snapshot.sortOrder === null, summaryShowsTitleOmitted: summary.includes('Título: Omitido'), summaryShowsSortOrderOmitted: summary.includes('Orden: Omitido') };
      if (!result.review.summaryShowsTitleOmitted || !result.review.summaryShowsSortOrderOmitted) throw new Error('REVIEW_OPTIONAL_SUMMARY_INVALID');
      result.phases.push('REVIEW_OPTIONALS_OMITTED');

      const gate = await sql(`SET NOCOUNT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'); SELECT CONCAT(N'GATE|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App AND Code=N'${esc(code)}' AND Route=N'${esc(route)}' AND Title IS NULL AND SortOrder IS NULL AND Status='PENDING' AND CurrentStep='REVIEW' AND ResultScreenId IS NULL),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Code=N'${esc(code)}'),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Route=N'${esc(route)}'),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE s.ApplicationId=@App AND (s.Code=N'${esc(code)}' OR s.Route=N'${esc(route)}')));`);
      result.preconfirmGate = gate.find(line => line.startsWith('GATE|')) ?? 'NO_GATE_ROW';
      if (result.preconfirmGate !== 'GATE|1|0|0|0') throw new Error('PRECONFIRM_GATE_FAILED');

      const confirmPending = responseFor(page, 'confirm', 40000);
      confirmStarted = true;
      await page.getByRole('region', { name: 'Resumen de pantalla' }).getByRole('button', { name: 'Guardar', exact: true }).click();
      let confirm = null;
      try { confirm = await confirmPending; }
      catch { result.endpoints.push({ action: 'confirm-once', status: 'NO_RESPONSE' }); }
      if (confirm) {
        result.endpoints.push({ action: 'confirm-once', status: confirm.status() });
        const body = confirm.ok() ? await confirm.json() : null;
        if (confirm.status() === 200 && body?.status === 'COMMITTED' && Number.isInteger(body.resultScreenId)) {
          screenId = body.resultScreenId;
        }
      }
      if (!Number.isInteger(screenId)) {
        const statusPending = responseFor(page, 'status', 25000);
        await page.getByRole('button', { name: 'Verificar estado del guardado', exact: true }).click();
        const statusResponse = await statusPending;
        result.endpoints.push({ action: 'status-same-operation', status: statusResponse.status() });
        if (!statusResponse.ok()) throw new Error('STATUS_AFTER_CONFIRM_FAILED');
        const statusBody = await statusResponse.json();
        result.status = { status: statusBody.status, resultScreenIdPresent: Number.isInteger(statusBody.resultScreenId) };
        if (statusBody.status === 'COMMITTED' && Number.isInteger(statusBody.resultScreenId)) screenId = statusBody.resultScreenId;
        else if (statusBody.status === 'PENDING') { await cancelBeforeConfirm(page); result.outcome = 'PARTIAL'; return; }
        else throw new Error('STATUS_AFTER_CONFIRM_UNRESOLVED');
      }
      result.commit = { status: 'COMMITTED', screenIdPresent: Number.isInteger(screenId) };
      result.phases.push('CONFIRM_ONCE_COMMITTED');
      await exactPostcheckCommitted();
      await cleanupCommitted();
      await postcheckAbsent();
      cleanupPass = true;
      result.phases.push('EXACT_CLEANUP_POSTCHECK_PASS');
    } finally {
      if (!confirmStarted && ids && Object.values(ids).every(isGuid) && !cancelAttempted) await cancelBeforeConfirm(page);
    }
  });
  result.outcome = cleanupPass && result.persistedPass && result.postcheckPass ? 'PASS_FOCAL' : 'PARTIAL';
} catch (error) {
  result.failure = /^[A-Z0-9_]{1,64}$/u.test(String(error?.message ?? '')) ? error.message : 'UNCLASSIFIED_FAILURE';
  if (error?.result && typeof error.result === 'object') result.sessionFailure = error.result;
} finally {
  if (childEnv) delete childEnv.SQLCMDPASSWORD;
  childEnv = undefined;
  if (credential) credential.password = '';
  await writeFile(resolve(dir, 'result.json'), `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' }).catch(() => undefined);
  process.stdout.write(`${result.outcome} phases=${result.phases.join(',')} endpoints=${JSON.stringify(result.endpoints)} sqlPreflight=${result.sqlPreflight} cleanup=${result.cleanup} failure=${result.failure ?? 'NONE'}\n`);
}
