import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { randomUUID, createHash } from 'node:crypto';
import { runLocalQaCase } from '../../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const dir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T025-AC010-09-20261212/attempt-02');
const execFileAsync = promisify(execFile);
const apiBase = '/api/RAG-MarVirtual';
const appCode = 'HINEBAAPP';
const duplicateCode = 'QA010_A9F5F45B38CC47E5A1EAA2ED1A9C6679';
const retainedScreenId = 1064;
const suffix = randomUUID().replaceAll('-', '').toLowerCase();
const route = `/__qa/spec010/t025-cross/${suffix}`;
const title = `Pantalla QA T025 cross ${suffix.slice(0, 8)}`;
const sortOrder = 74;
const allowedEndpoints = [
  `POST ${apiBase}/application-selector/v1/search`,
  ...['open', 'capture', 'view', 'confirm', 'status', 'cancel'].map(action => `POST ${apiBase}/screen-registration/v1/${action}`),
];
const result = {
  case: 'T025 / AC-010-09 — mismo Code en otra Aplicación activa',
  observedAt: new Date().toISOString(),
  fixture: { duplicateCodeLength: duplicateCode.length, duplicateCodeSha256: createHash('sha256').update(duplicateCode).digest('hex'), route, title, sortOrder },
  runtimeImageIdentity: 'NOT_OBSERVED', sqlPreflight: 'NOT_RUN', baseline: 'NOT_RUN', phases: [], endpoints: [],
  commit: 'NOT_RUN', cleanup: 'NOT_RUN', postcheck: 'NOT_RUN', outcome: 'BLOCKED_BEFORE_OPEN',
};
let credential;
let childEnv;
let appId;
let sourceAppId;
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
  const query = `SET NOCOUNT ON; DECLARE @SourceCount bigint=(SELECT COUNT_BIG(*) FROM security.Applications WHERE Code=N'HINEBA' AND IsActive=1); DECLARE @Source uniqueidentifier=(SELECT Id FROM security.Applications WHERE Code=N'HINEBA' AND IsActive=1); DECLARE @TargetCount bigint=(SELECT COUNT_BIG(*) FROM security.Applications WHERE Code=N'HINEBAAPP' AND IsActive=1); DECLARE @Target uniqueidentifier=(SELECT Id FROM security.Applications WHERE Code=N'HINEBAAPP' AND IsActive=1); SELECT CONCAT(N'SOURCE|',@SourceCount,N'|',COALESCE(CONVERT(varchar(36),@Source),N'')); SELECT CONCAT(N'TARGET|',@TargetCount,N'|',COALESCE(CONVERT(varchar(36),@Target),N'')); SELECT CONCAT(N'SOURCE_SCREEN|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE Id=${retainedScreenId} AND ApplicationId=@Source AND Code=N'${esc(duplicateCode)}')); SELECT CONCAT(N'SOURCE_CODE_COUNT|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@Source AND Code=N'${esc(duplicateCode)}')); SELECT CONCAT(N'SOURCE_ROLE_COUNT|',(SELECT COUNT_BIG(*) FROM security.RoleScreens WHERE ScreenId=${retainedScreenId})); SELECT CONCAT(N'TARGET_CODE_COUNT|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@Target AND Code=N'${esc(duplicateCode)}')); SELECT CONCAT(N'TARGET_ROUTE_COUNT|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@Target AND Route=N'${esc(route)}')); SELECT CONCAT(N'TARGET_OP_CODE_COUNT|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE TargetApplicationId=@Target AND Code=N'${esc(duplicateCode)}')); SELECT CONCAT(N'TARGET_OP_ROUTE_COUNT|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE TargetApplicationId=@Target AND Route=N'${esc(route)}')); SELECT CONCAT(N'DELETE_PERMS|',COALESCE(HAS_PERMS_BY_NAME(N'MARVIRTUAL.ScreenRegistrationOperations',N'OBJECT',N'DELETE'),0),N'|',COALESCE(HAS_PERMS_BY_NAME(N'security.Screens',N'OBJECT',N'DELETE'),0));`;
  const lines = await sql(query);
  const row = key => lines.find(line => line.startsWith(`${key}|`))?.split('|') ?? [];
  const source = row('SOURCE');
  const target = row('TARGET');
  const permissions = row('DELETE_PERMS');
  if (source[1] !== '1' || !isGuid(source[2]) || target[1] !== '1' || !isGuid(target[2]) || source[2].toLowerCase() === target[2].toLowerCase() || row('SOURCE_SCREEN')[1] !== '1' || row('SOURCE_CODE_COUNT')[1] !== '1' || row('SOURCE_ROLE_COUNT')[1] !== '0' || row('TARGET_CODE_COUNT')[1] !== '0' || row('TARGET_ROUTE_COUNT')[1] !== '0' || row('TARGET_OP_CODE_COUNT')[1] !== '0' || row('TARGET_OP_ROUTE_COUNT')[1] !== '0' || permissions[1] !== '1' || permissions[2] !== '1') throw new Error('CROSS_APP_EXACT_BASELINE_FAILED');
  sourceAppId = source[2];
  appId = target[2];
  result.baseline = { sourceApplication: 'HINEBA', sourceApplicationId: safeId(sourceAppId), targetApplication: 'HINEBAAPP', targetApplicationId: safeId(appId), sourceScreenId: retainedScreenId, sourceScreenCodeCount: 1, sourceRoleScreenCount: 0, targetActiveCount: 1, targetApplicationIdDiffers: true, targetDuplicateCodeCount: 0, targetRouteCount: 0, targetOperationCodeCount: 0, targetOperationRouteCount: 0, exactDeletePermissions: true };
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

async function verifyCommitted(screenId) {
  const query = `SET NOCOUNT ON; DECLARE @Source uniqueidentifier=CONVERT(uniqueidentifier,N'${sourceAppId}'),@Target uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'),@Screen int=${screenId}; SELECT CONCAT(N'OP|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@Target AND ResultScreenId=@Screen AND Code=N'${esc(duplicateCode)}' AND Route=N'${esc(route)}' AND Title=N'${esc(title)}' AND SortOrder=${sortOrder} AND Status='COMMITTED' AND CurrentStep='DONE')); SELECT CONCAT(N'SCREEN|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE Id=@Screen AND ApplicationId=@Target AND Code=N'${esc(duplicateCode)}' AND Route=N'${esc(route)}' AND Title=N'${esc(title)}' AND SortOrder=${sortOrder})); SELECT CONCAT(N'SOURCE_SCREEN|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE Id=${retainedScreenId} AND ApplicationId=@Source AND Code=N'${esc(duplicateCode)}')); SELECT CONCAT(N'SOURCE_CODE_COUNT|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@Source AND Code=N'${esc(duplicateCode)}')); SELECT CONCAT(N'TARGET_CODE_COUNT|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@Target AND Code=N'${esc(duplicateCode)}')); SELECT CONCAT(N'TARGET_ROUTE_COUNT|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@Target AND Route=N'${esc(route)}')); SELECT CONCAT(N'NEW_ROLE_COUNT|',(SELECT COUNT_BIG(*) FROM security.RoleScreens WHERE ScreenId=@Screen)); SELECT CONCAT(N'SOURCE_ROLE_COUNT|',(SELECT COUNT_BIG(*) FROM security.RoleScreens WHERE ScreenId=${retainedScreenId}));`;
  const lines = await sql(query);
  const value = key => lines.find(line => line.startsWith(`${key}|`))?.split('|')[1] ?? 'MISSING';
  result.commitPostcheck = { operationCommittedExact: value('OP'), newScreenExact: value('SCREEN'), retainedHinebaScreenExact: value('SOURCE_SCREEN'), retainedHinebaCodeCount: value('SOURCE_CODE_COUNT'), targetCodeScreenCount: value('TARGET_CODE_COUNT'), targetRouteScreenCount: value('TARGET_ROUTE_COUNT'), newRoleScreenCount: value('NEW_ROLE_COUNT'), retainedRoleScreenCount: value('SOURCE_ROLE_COUNT') };
  const expected = ['1', '1', '1', '1', '1', '1', '0', '0'];
  result.commitPostcheckPass = Object.values(result.commitPostcheck).every((actual, index) => actual === expected[index]);
  if (!result.commitPostcheckPass) throw new Error('COMMITTED_EXACT_POSTCHECK_MISMATCH');
}

async function cleanupCommitted(screenId) {
  const query = `SET NOCOUNT ON; SET XACT_ABORT ON; DECLARE @Source uniqueidentifier=CONVERT(uniqueidentifier,N'${sourceAppId}'),@Target uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'),@Screen int=${screenId}; BEGIN TRY BEGIN TRANSACTION; IF (SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@Target AND ResultScreenId=@Screen AND Code=N'${esc(duplicateCode)}' AND Route=N'${esc(route)}' AND Title=N'${esc(title)}' AND SortOrder=${sortOrder} AND Status='COMMITTED' AND CurrentStep='DONE')<>1 THROW 51910,'Cleanup exact operation guard mismatch.',1; IF (SELECT COUNT_BIG(*) FROM security.Screens WHERE Id=@Screen AND ApplicationId=@Target AND Code=N'${esc(duplicateCode)}' AND Route=N'${esc(route)}' AND Title=N'${esc(title)}' AND SortOrder=${sortOrder})<>1 THROW 51911,'Cleanup exact Screen guard mismatch.',1; IF EXISTS(SELECT 1 FROM security.RoleScreens WHERE ScreenId=@Screen) THROW 51912,'Cleanup guard: new Screen has RoleScreens.',1; IF (SELECT COUNT_BIG(*) FROM security.Screens WHERE Id=${retainedScreenId} AND ApplicationId=@Source AND Code=N'${esc(duplicateCode)}')<>1 THROW 51913,'Cleanup guard: retained HINEBA Screen mismatch.',1; DELETE FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@Target AND ResultScreenId=@Screen AND Code=N'${esc(duplicateCode)}' AND Route=N'${esc(route)}' AND Title=N'${esc(title)}' AND SortOrder=${sortOrder} AND Status='COMMITTED' AND CurrentStep='DONE'; DECLARE @DeletedOperation int=@@ROWCOUNT; IF @DeletedOperation<>1 THROW 51914,'Cleanup expected one operation delete.',1; DELETE FROM security.Screens WHERE Id=@Screen AND ApplicationId=@Target AND Code=N'${esc(duplicateCode)}' AND Route=N'${esc(route)}' AND Title=N'${esc(title)}' AND SortOrder=${sortOrder} AND NOT EXISTS(SELECT 1 FROM security.RoleScreens WHERE ScreenId=@Screen); DECLARE @DeletedScreen int=@@ROWCOUNT; IF @DeletedScreen<>1 THROW 51915,'Cleanup expected one Screen delete.',1; COMMIT TRANSACTION; SELECT CONCAT(N'CLEANUP|',@DeletedOperation,N'|',@DeletedScreen); END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK TRANSACTION; THROW; END CATCH;`;
  const lines = await sql(query);
  const row = lines.find(line => line.startsWith('CLEANUP|')) ?? 'NO_CLEANUP_ROW';
  result.cleanup = row;
  if (row !== 'CLEANUP|1|1') throw new Error('EXACT_CLEANUP_FAILED');
}

async function postCleanup(screenId) {
  const query = `SET NOCOUNT ON; DECLARE @Source uniqueidentifier=CONVERT(uniqueidentifier,N'${sourceAppId}'),@Target uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@Screen int=${screenId}; SELECT CONCAT(N'ABSENT|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE Id=@Screen AND ApplicationId=@Target AND Code=N'${esc(duplicateCode)}' AND Route=N'${esc(route)}'),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@Target AND Code=N'${esc(duplicateCode)}'),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@Target AND Route=N'${esc(route)}'),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens WHERE ScreenId=@Screen),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE Id=${retainedScreenId} AND ApplicationId=@Source AND Code=N'${esc(duplicateCode)}'),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@Source AND Code=N'${esc(duplicateCode)}'),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens WHERE ScreenId=${retainedScreenId}),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conv),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conv));`;
  const lines = await sql(query);
  result.postcheck = lines.find(line => line.startsWith('ABSENT|')) ?? 'NO_POSTCHECK_ROW';
  result.postcheckPass = result.postcheck === 'ABSENT|0|0|0|0|0|1|1|0|0|0';
  if (!result.postcheckPass) throw new Error('EXACT_CLEANUP_POSTCHECK_FAILED');
}

async function cancelAndPostcheck() {
  const query = `SET NOCOUNT ON; DECLARE @Source uniqueidentifier=CONVERT(uniqueidentifier,N'${sourceAppId}'),@Target uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'); WITH X AS (SELECT OperationId,CreationRequestId,ConversationId,ViewId,Status,ResultScreenId FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View) SELECT CONCAT(N'CANCEL_POSTCHECK|',(SELECT COUNT_BIG(*) FROM X WHERE Status='CANCELLED' AND ResultScreenId IS NULL),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@Target AND Code=N'${esc(duplicateCode)}'),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@Target AND Route=N'${esc(route)}'),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE Id=${retainedScreenId} AND ApplicationId=@Source AND Code=N'${esc(duplicateCode)}'),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens WHERE ScreenId=${retainedScreenId}),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conv),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conv));`;
  const lines = await sql(query);
  result.postcheck = lines.find(line => line.startsWith('CANCEL_POSTCHECK|')) ?? 'NO_CANCEL_POSTCHECK_ROW';
  result.postcheckPass = result.postcheck === 'CANCEL_POSTCHECK|1|0|0|1|0|0|0';
  if (!result.postcheckPass) throw new Error('EXACT_CANCEL_POSTCHECK_FAILED');
}

await mkdir(dir, { recursive: true });
try {
  await preflight();
  result.phases.push('SQL_PREFLIGHT_PASS');
  process.stdout.write('SQL_PREFLIGHT_PASS\n');
  await baseline();
  result.phases.push('EXACT_BASELINE_PASS');
  process.stdout.write('EXACT_BASELINE_PASS; continuing into the single QA case\n');
  await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints }, async (page, session) => {
    result.browser = session.browserVersion;
    result.login = { status: session.loginStatus, authorization: session.authorization, routePath: session.routePath };
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Dar de alta una pantalla' }).waitFor({ state: 'visible' });
    let confirmStarted = false;
    let confirmHttpStatus = null;
    let committedScreenId = null;
    let cleanupPass = false;
    let cancelled = false;
    const verifyAndCleanupCommit = async (screenId) => {
      if (!Number.isInteger(screenId)) throw new Error('COMMITTED_SCREEN_ID_INVALID');
      committedScreenId = screenId;
      await verifyCommitted(screenId);
      result.phases.push('COMMITTED_EXACT_BASELINE_PASS');
      await cleanupCommitted(screenId);
      result.phases.push('OWN_FIXTURE_CLEANUP_PASS');
      await postCleanup(screenId);
      cleanupPass = true;
      result.phases.push('CLEANUP_POSTCHECK_PASS');
    };
    const sendCancelAndCheck = async (page) => {
      const cancelPending = responseFor(page, 'cancel', 20000);
      await page.getByRole('button', { name: 'Cancelar', exact: true }).click({ timeout: 5000 });
      const cancel = await cancelPending;
      result.endpoints.push({ action: 'cancel-temporary', status: cancel.status() });
      const body = cancel.ok() ? await cancel.json() : null;
      result.cancel = { httpStatus: cancel.status(), status: body?.status ?? null, operationIdMatch: body?.operationId === ids.operationId, resultScreenIdNull: body?.resultScreenId == null };
      cancelled = cancel.status() === 200 && body?.status === 'CANCELLED' && body?.operationId === ids.operationId && body?.resultScreenId == null;
      const stateLines = await sql(`SET NOCOUNT ON; DECLARE @Source uniqueidentifier=CONVERT(uniqueidentifier,N'${sourceAppId}'),@Target uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'); WITH X AS (SELECT OperationId,CreationRequestId,ConversationId,ViewId,Status,ResultScreenId FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View) SELECT CONCAT(N'CANCEL_POSTCHECK|',(SELECT COUNT_BIG(*) FROM X WHERE Status='CANCELLED' AND ResultScreenId IS NULL),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@Target AND Code=N'${esc(duplicateCode)}'),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@Target AND Route=N'${esc(route)}'),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE Id=${retainedScreenId} AND ApplicationId=@Source AND Code=N'${esc(duplicateCode)}'),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens WHERE ScreenId=${retainedScreenId}),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conv),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conv));`);
      result.postcheck = stateLines.find(line => line.startsWith('CANCEL_POSTCHECK|')) ?? 'NO_CANCEL_POSTCHECK_ROW';
      result.postcheckPass = result.postcheck === 'CANCEL_POSTCHECK|1|0|0|1|0|0|0';
      if (!result.postcheckPass) throw new Error('EXACT_CANCEL_POSTCHECK_FAILED');
      result.phases.push('TEMPORARY_OPERATION_CANCELLED_POSTCHECK_PASS');
    };
    const resolveUncertainConfirm = async (page) => {
      const pending = responseFor(page, 'status', 25000);
      await page.getByRole('button', { name: 'Verificar estado del guardado', exact: true }).click({ timeout: 5000 });
      const response = await pending;
      result.endpoints.push({ action: 'status-after-confirm', status: response.status() });
      if (!response.ok()) throw new Error('STATUS_AFTER_CONFIRM_FAILED');
      const body = await response.json();
      result.status = { status: body?.status ?? null, resultScreenIdPresent: Number.isInteger(body?.resultScreenId) };
      if (body?.status === 'COMMITTED' && Number.isInteger(body?.resultScreenId)) {
        await verifyAndCleanupCommit(body.resultScreenId);
        return;
      }
      if (body?.status === 'PENDING') {
        await sendCancelAndCheck(page);
        return;
      }
      throw new Error('STATUS_AFTER_CONFIRM_UNRESOLVED');
    };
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
      const option = page.getByRole('button', { name: 'HINEBAAPP (HINEBAAPP)', exact: true });
      await option.waitFor({ state: 'visible', timeout: 15000 });
      const selectPending = responseFor(page, 'capture');
      await option.click();
      const select = await selectPending;
      result.endpoints.push({ action: 'select-application', status: select.status() });
      if (!select.ok()) throw new Error(`SELECT_HTTP_${select.status()}`);
      const selected = await select.json();
      if (selected?.status !== 'PENDING' || selected?.targetApplicationId?.toLowerCase() !== appId.toLowerCase()) throw new Error('APPLICATION_SELECTION_MISMATCH');
      result.selectedApplication = { name: 'HINEBAAPP', code: 'HINEBAAPP', id: safeId(selected.targetApplicationId), differsFromRetainedHineba: selected.targetApplicationId.toLowerCase() !== sourceAppId.toLowerCase() };
      if (!result.selectedApplication.differsFromRetainedHineba) throw new Error('SELECTED_APPLICATION_NOT_DISTINCT');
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
      let confirm;
      try { confirm = await confirmPending; }
      catch {
        result.endpoints.push({ action: 'confirm-once', status: 'NO_RESPONSE' });
        await resolveUncertainConfirm(page);
        return;
      }
      confirmHttpStatus = confirm.status();
      result.endpoints.push({ action: 'confirm-once', status: confirm.status() });
      let body = null;
      try { body = await confirm.json(); } catch { body = null; }
      if (confirm.status() === 200 && body?.status === 'COMMITTED' && Number.isInteger(body?.resultScreenId)) {
        result.commit = { httpStatus: 200, status: body.status, resultScreenIdPresent: true };
        result.phases.push('CONFIRM_COMMITTED_ONCE');
        await verifyAndCleanupCommit(body.resultScreenId);
      } else if (confirm.status() === 409) {
        result.commit = { httpStatus: 409, status: 'NOT_COMMITTED', errorCode: body?.code ?? null };
        result.phases.push(body?.code === 'CODE_ALREADY_EXISTS' ? 'CROSS_APP_DUPLICATE_REJECTED' : 'UNEXPECTED_CONFLICT');
        await sendCancelAndCheck(page);
      } else {
        result.commit = { httpStatus: confirm.status(), status: 'UNRESOLVED' };
        await resolveUncertainConfirm(page);
      }
    } finally {
      if (!confirmStarted && ids && Object.values(ids).every(isGuid) && !cancelled) await sendCancelAndCheck(page);
    }
  });
  result.outcome = cleanupPass && result.commit?.status === 'COMMITTED' && result.postcheckPass ? 'PASS_FOCAL' : 'PARTIAL';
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
