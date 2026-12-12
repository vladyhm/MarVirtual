import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const dir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T043-automatic-single-match-capture-20261212/attempt-02');
const execFileAsync = promisify(execFile);
const api = '/api/RAG-MarVirtual';
const screen = `${api}/screen-registration/v1`;
const allowedEndpoints = [
  `POST ${api}/application-selector/v1/search`,
  `POST ${screen}/open`, `POST ${screen}/capture`, `POST ${screen}/cancel`,
];
const guid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
const safeId = value => guid(value) ? `${value.slice(0, 8)}-…-${value.slice(-12)}` : 'INVALID';
const pathOf = request => { try { return new URL(request.url()).pathname.toLowerCase(); } catch { return ''; } };
const responseFor = (page, path, timeout = 25000) => page.waitForResponse(r => r.request().method() === 'POST' && pathOf(r.request()) === path.toLowerCase(), { timeout });
const result = {
  task: 'T043 attempt-02 / selector único RUTTO WEB y Capture APPLICATION automático, sin clic de opción ni Confirm',
  observedAt: new Date().toISOString(), preflight: 'NOT_RUN', authentication: 'NOT_RUN', authorization: 'NOT_RUN', routePath: 'NOT_RUN',
  search: { status: null, resultCount: null, exactMatchCount: null, name: null, code: null },
  selection: { requestCount: 0, requestField: null, requestValueMatchesSearchId: null, status: null, responseState: null, responseStep: null, responseIdMatchesSearchId: null },
  chatRequests: 0, confirmRequests: 0, cancelStatus: null, cancelState: null, cancelOperationMatches: null,
  postcheck: 'NOT_RUN', outcome: 'BLOCKED', error: null,
};
let ids;
let appId;
let requestValueInMemory;
let cancelAttempted = false;
let childEnv;

async function preflight() {
  const { stdout } = await execFileAsync('node', [resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs')], { windowsHide: true, encoding: 'utf8', timeout: 45000, maxBuffer: 1024 * 1024 });
  const line = stdout.split(/\r?\n/u).map(value => value.trim()).find(value => value.startsWith('SQL_PREFLIGHT=')) ?? 'SQL_PREFLIGHT=NO_RESULT';
  if (line !== 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0') throw new Error('SQL_PREFLIGHT_FAILED');
  return line;
}

async function postcheck() {
  await preflight();
  const credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
  childEnv = { ...process.env, SQLCMDPASSWORD: credential.password };
  credential.password = '';
  try {
    const sql = `SET NOCOUNT ON; DECLARE @O uniqueidentifier=N'${ids.operationId}',@R uniqueidentifier=N'${ids.creationRequestId}',@C uniqueidentifier=N'${ids.conversationId}',@V uniqueidentifier=N'${ids.viewId}',@A uniqueidentifier=${appId ? `N'${appId}'` : 'NULL'}; WITH X AS (SELECT * FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@O AND CreationRequestId=@R AND ConversationId=@C AND ViewId=@V AND (@A IS NULL OR TargetApplicationId=@A)) SELECT CONCAT(N'POSTCHECK|',(SELECT COUNT_BIG(*) FROM X),N'|',(SELECT COUNT_BIG(*) FROM X WHERE Status='CANCELLED' AND ResultScreenId IS NULL),N'|',(SELECT COUNT_BIG(s.Id) FROM X JOIN security.Screens s ON s.Id=X.ResultScreenId),N'|',(SELECT COUNT_BIG(rs.ScreenId) FROM X JOIN security.Screens s ON s.Id=X.ResultScreenId JOIN security.RoleScreens rs ON rs.ScreenId=s.Id),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations c JOIN X ON X.ConversationId=c.ConversationId),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages m JOIN X ON X.ConversationId=m.ConversationId));`;
    const { stdout } = await execFileAsync('sqlcmd', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','4096','-W','-s','|','-Q',sql], { env: childEnv, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024 });
    const fields = stdout.split(/\r?\n/u).map(value => value.trim()).find(value => value.startsWith('POSTCHECK|'))?.split('|') ?? [];
    result.postcheck = fields.length === 7 && fields[1] === '1' && fields[2] === '1' && fields.slice(3).every(value => value === '0') ? 'PASS_FOCAL' : `FAIL_OR_UNRESOLVED:${fields.slice(1).join('|') || 'NO_ROW'}`;
  } finally {
    if (childEnv) { childEnv.SQLCMDPASSWORD = ''; delete childEnv.SQLCMDPASSWORD; }
    childEnv = undefined;
  }
}

try {
  result.preflight = await preflight();
  let captureResolve;
  let captureReject;
  const captureResult = new Promise((resolvePromise, rejectPromise) => { captureResolve = resolvePromise; captureReject = rejectPromise; });
  let captureResponseObserved = false;

  await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints }, async (page, session) => {
    result.authentication = session.authentication ?? 'NOT_REPORTED';
    result.authorization = session.authorization ?? 'NOT_REPORTED';
    result.routePath = session.routePath ?? 'NOT_REPORTED';
    if (result.authentication !== 'AUTHENTICATED' || result.authorization !== 'HISTORY_ALLOWED' || result.routePath !== '/administracion-accesos') throw new Error('A_CHAT_SESSION_NOT_VERIFIED');

    page.on('request', request => {
      const path = pathOf(request);
      if (request.method() !== 'POST') return;
      if (path === `${api}/chat`.toLowerCase()) result.chatRequests++;
      if (path === `${screen}/confirm`.toLowerCase()) result.confirmRequests++;
      if (path === `${screen}/capture`.toLowerCase()) {
        result.selection.requestCount++;
        try {
          const body = request.postDataJSON();
          result.selection.requestField = body?.field ?? null;
          requestValueInMemory = typeof body?.value === 'string' ? body.value : null;
        } catch { result.selection.requestField = 'UNAVAILABLE'; }
      }
    });
    page.on('response', async response => {
      const path = pathOf(response.request());
      if (response.request().method() === 'POST' && path === `${screen}/capture`.toLowerCase() && !captureResponseObserved) {
        captureResponseObserved = true;
        result.selection.status = response.status();
        try { captureResolve(await response.json()); } catch { captureReject(new Error('CAPTURE_RESPONSE_INVALID')); }
      }
    });

    const openRequestPromise = new Promise(resolvePromise => {
      page.on('request', request => {
        if (request.method() === 'POST' && pathOf(request) === `${screen}/open`.toLowerCase()) resolvePromise(request);
      });
    });
    const openResponsePromise = responseFor(page, `${screen}/open`);
    await page.getByRole('button', { name: 'Dar de alta una pantalla', exact: true }).waitFor({ state: 'visible', timeout: 20000 });
    await page.getByRole('button', { name: 'Dar de alta una pantalla', exact: true }).click();
    const [openResponse, openRequest] = await Promise.all([openResponsePromise, openRequestPromise]);
    if (!openResponse.ok()) throw new Error(`OPEN_HTTP_${openResponse.status()}`);
    const opened = await openResponse.json();
    const openPayload = openRequest.postDataJSON();
    ids = { creationRequestId: openPayload?.creationRequestId, operationId: opened?.operationId, conversationId: opened?.conversationId, viewId: opened?.viewId };
    if (!Object.values(ids).every(guid) || opened?.status !== 'PENDING' || opened?.currentStep !== 'APPLICATION') throw new Error('OPEN_IDS_OR_STATE_INVALID');

    try {
      const searchPromise = responseFor(page, `${api}/application-selector/v1/search`);
      await page.locator('input[name="question"]').fill('RUTTO WEB');
      await page.getByRole('button', { name: 'Buscar aplicación', exact: true }).click();
      const searchResponse = await searchPromise;
      result.search.status = searchResponse.status();
      if (!searchResponse.ok()) throw new Error(`SEARCH_HTTP_${searchResponse.status()}`);
      const searchBody = await searchResponse.json();
      const items = Array.isArray(searchBody?.items) ? searchBody.items : [];
      result.search.resultCount = items.length;
      const matches = items.filter(item => item?.name === 'RUTTO WEB' && item?.code === 'RUTTO' && guid(item?.applicationId));
      result.search.exactMatchCount = matches.length;
      if (matches.length !== 1) throw new Error('RUTTO_WEB_NOT_UNIQUE');
      const match = matches[0];
      appId = match.applicationId;
      result.selection.requestValueMatchesSearchId = guid(appId) && typeof requestValueInMemory === 'string' && requestValueInMemory.toLowerCase() === appId.toLowerCase();
      requestValueInMemory = undefined;
      result.search.name = match.name;
      result.search.code = match.code;

      let selected;
      try {
        selected = await Promise.race([
          captureResult,
          new Promise((_, reject) => setTimeout(() => reject(new Error('AUTO_CAPTURE_NOT_OBSERVED_WITHIN_10S')), 10000)),
        ]);
      } catch (error) {
        throw error;
      }
      result.selection.responseState = selected?.status ?? null;
      result.selection.responseStep = selected?.currentStep ?? null;
      result.selection.responseIdMatchesSearchId = guid(selected?.targetApplicationId) && selected.targetApplicationId.toLowerCase() === appId.toLowerCase();
      if (result.selection.requestCount !== 1 || result.selection.requestField !== 'APPLICATION' || result.selection.requestValueMatchesSearchId !== true || result.selection.status !== 200 || selected?.status !== 'PENDING' || selected?.currentStep !== 'CODE' || result.selection.responseIdMatchesSearchId !== true) throw new Error('APPLICATION_CAPTURE_NOT_CONFIRMED');
      result.selection.applicationId = safeId(appId);
      result.cancelAttempted = true;
      cancelAttempted = true;
      const cancelPromise = responseFor(page, `${screen}/cancel`);
      await page.getByRole('button', { name: 'Cancelar', exact: true }).click({ timeout: 10000 });
      const cancelResponse = await cancelPromise;
      result.cancelStatus = cancelResponse.status();
      const cancelled = await cancelResponse.json().catch(() => null);
      result.cancelState = cancelled?.status ?? null;
      result.cancelOperationMatches = cancelled?.operationId?.toLowerCase() === ids.operationId.toLowerCase();
      if (!cancelResponse.ok() || result.cancelState !== 'CANCELLED' || result.cancelOperationMatches !== true) throw new Error('CANCEL_NOT_CONFIRMED');
    } catch (error) {
      if (!cancelAttempted && ids) {
        cancelAttempted = true;
        result.cancelAttempted = true;
        try {
          const cleanupPromise = responseFor(page, `${screen}/cancel`);
          await page.getByRole('button', { name: 'Cancelar', exact: true }).click({ timeout: 10000 });
          const cleanupResponse = await cleanupPromise;
          result.cancelStatus = cleanupResponse.status();
          const cleanupBody = await cleanupResponse.json().catch(() => null);
          result.cancelState = cleanupBody?.status ?? null;
          result.cancelOperationMatches = cleanupBody?.operationId?.toLowerCase() === ids.operationId.toLowerCase();
        } catch { result.cancelState ??= 'CANCEL_RESULT_NOT_OBSERVED'; }
      }
      throw error;
    }
  });
} catch (error) {
  result.error = /^[A-Z0-9_:-]{1,80}$/u.test(String(error?.message ?? '')) ? error.message : 'SCENARIO_FAILED';
} finally {
  if (ids && !cancelAttempted) result.error ??= 'OPENED_BUT_CANCEL_NOT_ATTEMPTED';
  if (ids && cancelAttempted) {
    try { await postcheck(); } catch { result.postcheck = 'READ_FAILED'; }
  }
  result.helperSha256 = createHash('sha256').update(await readFile(fileURLToPath(import.meta.url))).digest('hex');
  await mkdir(dir, { recursive: true });
  result.outcome = result.error === null && result.postcheck === 'PASS_FOCAL' && result.chatRequests === 0 && result.confirmRequests === 0 ? 'PASS_FOCAL_AUTO_CAPTURE' : 'PARTIAL';
  await writeFile(resolve(dir, 'result.json'), `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
  process.stdout.write(`${JSON.stringify({ preflight: result.preflight, authentication: result.authentication, authorization: result.authorization, routePath: result.routePath, search: result.search, selection: result.selection, cancelStatus: result.cancelStatus, cancelState: result.cancelState, cancelOperationMatches: result.cancelOperationMatches, postcheck: result.postcheck, chatRequests: result.chatRequests, confirmRequests: result.confirmRequests, outcome: result.outcome, error: result.error })}\n`);
}
