import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { randomUUID, createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFileAsync = promisify(execFile);
const dir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T022-AC010-06-20261211/restore-observation-06');
const api = '/api/RAG-MarVirtual';
const screen = `${api}/screen-registration/v1`;
const allowedEndpoints = [
  `POST ${api}/chat`, `POST ${api}/conversations/list`,
  `POST ${api}/application-selector/v1/search`,
  `POST ${screen}/open`, `POST ${screen}/capture`, `POST ${screen}/cancel`,
];
const guid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
const short = value => guid(value) ? `${value.slice(0, 8)}-…-${value.slice(-12)}` : null;
const pathOf = request => { try { return new URL(request.url()).pathname.toLowerCase(); } catch { return ''; } };
const waitResp = (page, endpoint) => page.waitForResponse(r => r.request().method() === 'POST' && pathOf(r.request()) === `${api}${endpoint}`.toLowerCase(), { timeout: 30000 });
const quote = value => value.replaceAll("'", "''");
const suffix = randomUUID().replaceAll('-', '').toUpperCase();
const fixture = { code: `QA010_T022R_${suffix}`, route: `/__qa/spec010/t022-review/${suffix.toLowerCase()}`, title: 'Pantalla sintética T022 revisión' };
const result = {
  task: 'T022 / AC-010-06 — observación focal de restauración visual tras Cancel desde REVIEW',
  observedAt: new Date().toISOString(), viewport: { width: 1440, height: 900 }, browser: null,
  stage: 'NOT_STARTED', preflight: 'NOT_RUN', baseline: 'NOT_RUN', applicationMatch: null,
  historyBefore: null, openStatus: null, selectionStatus: null, captureStatuses: [], reviewVisible: false,
  cancelStatus: null, cancelState: null, cancelResponseProjection: null, cancelFlowProjection: null, operationIdMatch: null,
  returnedToChat: null, composerVisible: null, composerEnabled: null, panelClosed: null,
  transcriptRestored: null, priorMarkerVisibleAfter: null, postcheck: 'NOT_RUN', outcome: 'PARTIAL', errorCode: null,
};
let credential;
let sqlEnv;
let ids;
let appId;
let cancelAttempted = false;
let beforeMessages;
let marker;
let cancelProjectionPromise;

async function sqlQuery(query) {
  credential ??= await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
  sqlEnv ??= { ...process.env, SQLCMDPASSWORD: credential.password };
  const { stdout } = await execFileAsync('sqlcmd', [
    '-S', '127.0.0.1,11433', '-U', 'marvirtual_dev', '-d', 'MarVirtualDb_Dev',
    '-b', '-h', '-1', '-w', '4096', '-W', '-s', '|', '-Q', query,
  ], { env: sqlEnv, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024 });
  return stdout.split(/\r?\n/u).map(line => line.trim()).filter(Boolean);
}

async function sqlPreflight() {
  const { stdout } = await execFileAsync('node', [resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs')], {
    windowsHide: true, encoding: 'utf8', timeout: 45000,
  });
  if (!stdout.trim().split(/\r?\n/u).includes('SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0')) throw new Error('SQL_PREFLIGHT_FAILED');
  result.preflight = 'PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0';
}

async function baseline() {
  const query = `SET NOCOUNT ON;
DECLARE @AppCount bigint=(SELECT COUNT_BIG(*) FROM security.Applications WHERE Code=N'HINEBA' AND IsActive=1);
DECLARE @AppId uniqueidentifier=(SELECT Id FROM security.Applications WHERE Code=N'HINEBA' AND IsActive=1);
SELECT CONCAT(N'BASELINE|',@AppCount,N'|',COALESCE(CONVERT(varchar(36),@AppId),N''));
SELECT CONCAT(N'SCREEN|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@AppId AND (Code=N'${quote(fixture.code)}' OR Route=N'${quote(fixture.route)}')));
SELECT CONCAT(N'ROLESCREEN|',(SELECT COUNT_BIG(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE s.ApplicationId=@AppId AND (s.Code=N'${quote(fixture.code)}' OR s.Route=N'${quote(fixture.route)}')));
SELECT CONCAT(N'OPERATION|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE TargetApplicationId=@AppId AND (Code=N'${quote(fixture.code)}' OR Route=N'${quote(fixture.route)}')));`;
  const rows = await sqlQuery(query);
  const app = rows.find(row => row.startsWith('BASELINE|'))?.split('|');
  const screenRows = rows.find(row => row.startsWith('SCREEN|'))?.split('|');
  const roleRows = rows.find(row => row.startsWith('ROLESCREEN|'))?.split('|');
  const opRows = rows.find(row => row.startsWith('OPERATION|'))?.split('|');
  if (!app || app.length !== 3 || app[1] !== '1' || !guid(app[2]) || screenRows?.[1] !== '0' || roleRows?.[1] !== '0' || opRows?.[1] !== '0') throw new Error('BASELINE_NOT_UNIQUE_OR_CLEAN');
  appId = app[2];
  result.applicationMatch = short(appId);
  result.baseline = 'PASS activeApplication=1 screen=0 roleScreen=0 operation=0';
}

async function exactPostcheck() {
  await sqlPreflight();
  const query = `SET NOCOUNT ON;
DECLARE @UserId uniqueidentifier=(SELECT Id FROM security.Users WHERE Email=N'vladyhm@gmail.com');
DECLARE @Op uniqueidentifier='${ids.operationId}',@Req uniqueidentifier='${ids.creationRequestId}',@Conv uniqueidentifier='${ids.conversationId}',@View uniqueidentifier='${ids.viewId}',@App uniqueidentifier='${appId}';
WITH X AS (SELECT OperationId,CreationRequestId,ConversationId,ViewId,Status,ResultScreenId FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND UserId=@UserId)
SELECT CONCAT(N'POSTCHECK|',(SELECT COUNT_BIG(*) FROM X),N'|',(SELECT COUNT_BIG(*) FROM X WHERE Status='CANCELLED' AND ResultScreenId IS NULL),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Code=N'${quote(fixture.code)}' AND Route=N'${quote(fixture.route)}'),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE s.ApplicationId=@App AND s.Code=N'${quote(fixture.code)}' AND s.Route=N'${quote(fixture.route)}'),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations c JOIN X ON X.ConversationId=c.ConversationId),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages m JOIN X ON X.ConversationId=m.ConversationId));`;
  const row = (await sqlQuery(query)).find(line => line.startsWith('POSTCHECK|')) ?? 'POSTCHECK|NO_RESULT';
  result.postcheck = row === 'POSTCHECK|1|1|0|0|0|0' ? 'PASS_FOCAL' : row;
}

try {
  result.stage = 'SQL_PREFLIGHT';
  await sqlPreflight();
  result.stage = 'BASELINE';
  await baseline();
  marker = `T022-RESTORE-${suffix.slice(-8)}`;
  const markerQuery = `${marker}: ¿Qué estado tiene mi consulta sintética de pantallas?`;

  await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints }, async (page, session) => {
    try {
    result.browser = session.browserVersion ?? null;
    await page.evaluate(() => {
      window.addEventListener('spec010:screen-cancel-diagnostic', event => {
        const detail = event instanceof CustomEvent ? event.detail : null;
        const root = document.documentElement;
        const allowedResults = ['CANCELLED', 'EXPIRED', 'ALREADY_COMMITTED', 'BLOCKED'];
        root.setAttribute('data-spec010-cancel-page-active', typeof detail?.pageActive === 'boolean' ? String(detail.pageActive) : 'INVALID');
        root.setAttribute('data-spec010-cancel-flow-result', allowedResults.includes(detail?.result) ? detail.result : 'INVALID');
      });
    });
    page.on('response', response => {
      if (response.request().method() !== 'POST' || pathOf(response.request()) !== `${screen}/cancel`.toLowerCase()) return;
      cancelProjectionPromise = response.json().then(body => {
        const allowedStatuses = ['PENDING', 'COMMITTED', 'CANCELLED', 'EXPIRED'];
        const allowedSteps = ['APPLICATION', 'CODE', 'ROUTE', 'TITLE_OPTIONAL', 'SORT_ORDER_OPTIONAL', 'REVIEW', 'DONE'];
        const keys = ['version', 'conversationId', 'viewId', 'operationId', 'revision', 'status', 'currentStep', 'targetApplicationId', 'code', 'route', 'title', 'sortOrder', 'resultScreenId', 'canConfirm', 'message'];
        const keyTypes = Object.fromEntries(keys.map(key => [key, {
          present: Object.hasOwn(body ?? {}, key),
          type: !Object.hasOwn(body ?? {}, key) ? 'MISSING' : body[key] === null ? 'NULL' : Array.isArray(body[key]) ? 'ARRAY' : typeof body[key],
        }]));
        result.cancelResponseProjection = {
          httpStatus: response.status(),
          status: allowedStatuses.includes(body?.status) ? body.status : 'UNRECOGNIZED',
          currentStep: body?.currentStep === null ? null : allowedSteps.includes(body?.currentStep) ? body.currentStep : 'UNRECOGNIZED',
          revision: body?.revision === null || Number.isInteger(body?.revision) ? body.revision : 'UNRECOGNIZED',
          canConfirm: typeof body?.canConfirm === 'boolean' ? body.canConfirm : null,
          keys: keyTypes,
        };
      }).catch(() => {
        result.cancelResponseProjection = { httpStatus: response.status(), parse: 'FAILED' };
      });
    });
    await page.setViewportSize(result.viewport);
    const input = page.locator('.ai-main-card input[name="question"]');
    await page.getByRole('button', { name: 'Dar de alta una pantalla', exact: true }).waitFor({ state: 'visible', timeout: 20000 });
    await page.waitForFunction(() => !document.querySelector('.ai-history-card .ai-conversation [role="status"]')?.textContent?.includes('Cargando conversaciones'), null, { timeout: 20000 });

    result.stage = 'PRIOR_CHAT';
    const chatPromise = waitResp(page, '/chat');
    const listPromise = waitResp(page, '/conversations/list');
    await input.fill(markerQuery);
    await page.getByRole('button', { name: 'Enviar consulta', exact: true }).click();
    const chat = await chatPromise;
    if (!chat.ok()) throw new Error('PRIOR_CHAT_FAILED');
    const chatBody = await chat.json();
    if (!guid(chatBody?.conversationId) || typeof chatBody?.answer !== 'string' || !chatBody.answer.trim()) throw new Error('PRIOR_CHAT_SHAPE_INVALID');
    const listRefresh = await listPromise;
    if (!listRefresh.ok()) throw new Error('HISTORY_LIST_FAILED');
    await page.waitForFunction(mark => {
      const text = [...document.querySelectorAll('.ai-main-card .ai-chat .ai-msg')].map(e => e.textContent ?? '').join('\n');
      return text.includes(mark);
    }, marker, { timeout: 15000 });
    beforeMessages = await page.locator('.ai-main-card .ai-chat .ai-msg').allInnerTexts();
    const markerCount = beforeMessages.reduce((total, text) => total + (text.split(marker).length - 1), 0);
    if (markerCount !== 1) throw new Error('PRIOR_MESSAGE_NOT_UNIQUE');
    result.historyBefore = {
      conversationId: short(chatBody.conversationId), messageCount: beforeMessages.length,
      markerCount, transcriptSha256: createHash('sha256').update(JSON.stringify(beforeMessages)).digest('hex').toUpperCase(),
    };

    result.stage = 'OPEN';
    const openPromise = waitResp(page, '/screen-registration/v1/open');
    await page.getByRole('button', { name: 'Dar de alta una pantalla', exact: true }).click();
    const open = await openPromise; result.openStatus = open.status();
    if (!open.ok()) throw new Error('OPEN_FAILED');
    const opened = await open.json();
    const requestCreationId = open.request().postDataJSON()?.creationRequestId;
    if (opened?.status !== 'PENDING' || !guid(opened?.operationId) || !guid(requestCreationId) || !guid(opened?.conversationId) || !guid(opened?.viewId)) throw new Error('OPEN_CORRELATION_INCOMPLETE');
    ids = { operationId: opened.operationId, creationRequestId: requestCreationId, conversationId: opened.conversationId, viewId: opened.viewId };

    result.stage = 'SELECT_APPLICATION';
    const searchPromise = waitResp(page, '/application-selector/v1/search');
    await input.fill('HINEBA'); await page.getByRole('button', { name: 'Buscar aplicación', exact: true }).click();
    const search = await searchPromise; result.searchStatus = search.status();
    if (!search.ok()) throw new Error('APPLICATION_SEARCH_FAILED');
    const searchBody = await search.json();
    const hits = Array.isArray(searchBody?.items) ? searchBody.items.filter(item => item?.name === 'HINEBA' && item?.code === 'HINEBA' && guid(item?.applicationId)) : [];
    if (hits.length !== 1 || hits[0].applicationId.toLowerCase() !== appId.toLowerCase()) throw new Error('APPLICATION_BASELINE_MISMATCH');
    const selectedPromise = waitResp(page, '/screen-registration/v1/capture');
    await page.getByRole('button', { name: 'HINEBA (HINEBA)', exact: true }).click();
    const selected = await selectedPromise; result.selectionStatus = selected.status();
    if (!selected.ok() || (await selected.json()).currentStep !== 'CODE') throw new Error('APPLICATION_SELECTION_FAILED');

    const capture = async (value, next) => {
      const capturePromise = waitResp(page, '/screen-registration/v1/capture');
      await input.fill(value); await page.getByRole('button', { name: 'Capturar dato de pantalla', exact: true }).click();
      const response = await capturePromise; result.captureStatuses.push(response.status());
      if (!response.ok() || (await response.json()).currentStep !== next) throw new Error(`CAPTURE_${next}_FAILED`);
    };
    await capture(fixture.code, 'ROUTE');
    await capture(fixture.route, 'TITLE_OPTIONAL');
    await capture(fixture.title, 'SORT_ORDER_OPTIONAL');
    const skipPromise = waitResp(page, '/screen-registration/v1/capture');
    await page.getByRole('button', { name: 'Omitir orden', exact: true }).click();
    const skipped = await skipPromise; result.captureStatuses.push(skipped.status());
    if (!skipped.ok() || (await skipped.json()).currentStep !== 'REVIEW') throw new Error('REVIEW_NOT_REACHED');
    const summary = await page.getByRole('region', { name: 'Resumen de pantalla' }).innerText();
    result.reviewVisible = summary.includes('HINEBA') && summary.includes(fixture.code) && summary.includes(fixture.route) && summary.includes(fixture.title);
    if (!result.reviewVisible) throw new Error('REVIEW_SUMMARY_MISMATCH');
    await page.screenshot({ path: resolve(dir, 'before-cancel-review-1440x900.png'), fullPage: false });

    result.stage = 'CANCEL_REVIEW';
    cancelAttempted = true;
    const cancelPromise = waitResp(page, '/screen-registration/v1/cancel');
    await page.getByRole('button', { name: 'Cancelar', exact: true }).click({ timeout: 10000 });
    const cancel = await cancelPromise; result.cancelStatus = cancel.status();
    if (!cancel.ok()) throw new Error('CANCEL_NOT_OK');
    const cancelled = await cancel.json(); result.cancelState = cancelled?.status ?? null;
    result.operationIdMatch = cancelled?.operationId?.toLowerCase() === ids.operationId.toLowerCase();
    await cancelProjectionPromise?.catch(() => undefined);
    const diagnostic = await page.locator('html').evaluate(root => ({
      pageActive: root.getAttribute('data-spec010-cancel-page-active'),
      flowResult: root.getAttribute('data-spec010-cancel-flow-result'),
    }));
    result.cancelFlowProjection = {
      pageActive: diagnostic.pageActive === 'true' ? true : diagnostic.pageActive === 'false' ? false : null,
      result: ['CANCELLED', 'EXPIRED', 'ALREADY_COMMITTED', 'BLOCKED'].includes(diagnostic.flowResult ?? '') ? diagnostic.flowResult : 'NOT_OBSERVED',
    };

    result.stage = 'VISUAL_RESTORE';
    const restored = await page.waitForFunction(({ mark, expected }) => {
      const panelOpen = [...document.querySelectorAll('h2,h3,[role="heading"]')].some(el => (el.textContent ?? '').includes('Capturando pantallas'));
      const messages = [...document.querySelectorAll('.ai-main-card .ai-chat .ai-msg')].map(el => el.textContent ?? '');
      const composer = document.querySelector('.ai-main-card input[name="question"]');
      const history = document.querySelector('.ai-history-card .ai-conversation');
      const markerCount = messages.reduce((n, text) => n + text.split(mark).length - 1, 0);
      return !panelOpen && Boolean(composer) && Boolean(history) && markerCount === 1 && JSON.stringify(messages) === JSON.stringify(expected);
    }, { mark: marker, expected: beforeMessages }, { timeout: 15000 }).then(() => true).catch(() => false);
    result.returnedToChat = !await page.getByRole('button', { name: 'Cancelar', exact: true }).isVisible().catch(() => false);
    result.composerVisible = await input.isVisible().catch(() => false);
    result.composerEnabled = await input.isEnabled().catch(() => false);
    result.panelClosed = !await page.getByRole('heading', { name: 'Capturando pantallas', exact: true }).isVisible().catch(() => false);
    const afterMessages = await page.locator('.ai-main-card .ai-chat .ai-msg').allInnerTexts().catch(() => []);
    result.transcriptRestored = restored && JSON.stringify(afterMessages) === JSON.stringify(beforeMessages);
    result.priorMarkerVisibleAfter = afterMessages.reduce((n, text) => n + (text.split(marker).length - 1), 0);
    result.afterTranscriptSha256 = createHash('sha256').update(JSON.stringify(afterMessages)).digest('hex').toUpperCase();
    await page.screenshot({ path: resolve(dir, 'after-cancel-chat-1440x900.png'), fullPage: false });
    } finally {
      if (ids && !cancelAttempted) {
        cancelAttempted = true;
        try {
          const cancelPromise = waitResp(page, '/screen-registration/v1/cancel');
          await page.getByRole('button', { name: 'Cancelar', exact: true }).click({ timeout: 10000 });
          const cancel = await cancelPromise;
          result.cancelStatus ??= cancel.status();
          if (cancel.ok()) {
            const body = await cancel.json();
            result.cancelState ??= body?.status ?? null;
            result.operationIdMatch ??= body?.operationId?.toLowerCase() === ids.operationId.toLowerCase();
          }
        } catch {
          result.errorCode ??= 'CANCEL_CLEANUP_NOT_OBSERVED';
        }
      }
    }
  });
} catch (error) {
  result.errorCode = /^[A-Z0-9_]{1,64}$/u.test(error?.message ?? '') ? error.message : 'SCENARIO_FAILED';
  if (error?.message === 'QA_CASE_SETUP_FAILED' && error.result && typeof error.result === 'object') {
    const safe = error.result;
    const stages = ['browser-bootstrap', 'browser-launch', 'browser-context', 'page-create', 'open-form', 'read-identity', 'submit-login', 'login-response', 'negative-authorization-probes', 'login-completed', 'unknown'];
    const failureCodes = ['NONE', 'NAVIGATION_TIMEOUT', 'NAVIGATION_FAILED', 'USERNAME_SELECTOR_TIMEOUT', 'USERNAME_SELECTOR_FAILED', 'PASSWORD_SELECTOR_TIMEOUT', 'PASSWORD_SELECTOR_FAILED', 'PASSWORD_TYPE_READ_FAILED', 'FORM_STATUS_NOT_200', 'PASSWORD_TYPE_MISMATCH', 'OPEN_FORM_SETUP_FAILED', 'UNKNOWN'];
    const failureCategories = ['TIMEOUT', 'TARGET_CLOSED', 'TYPE_ERROR', 'GENERIC_ERROR', 'OTHER', 'UNKNOWN'];
    const status = value => Number.isInteger(value) && value >= 100 && value <= 599 ? value : null;
    result.sessionSetup = {
      stage: stages.includes(safe.stage) ? safe.stage : 'unknown',
      failureCategory: failureCategories.includes(safe.failureCategory) ? safe.failureCategory : 'UNKNOWN',
      failureCode: failureCodes.includes(safe.formDiagnostics?.failureCode) ? safe.formDiagnostics.failureCode : 'UNKNOWN',
      formHttpStatus: status(safe.formDiagnostics?.httpStatus),
      cleanup: {
        logoutStatus: status(safe.cleanup?.logoutStatus),
        contextClearStatus: status(safe.cleanup?.contextClearStatus),
        browserClosed: safe.cleanup?.browserClosed === true,
      },
    };
  }
} finally {
  if (sqlEnv) delete sqlEnv.SQLCMDPASSWORD;
  if (credential) credential.password = '';
}

if (ids && cancelAttempted) {
  try { await exactPostcheck(); }
  catch (error) { result.postcheck = 'NOT_RUN'; result.errorCode ??= /^[A-Z0-9_]{1,64}$/u.test(error?.message ?? '') ? error.message : 'POSTCHECK_FAILED'; }
}
result.outcome = result.reviewVisible && result.cancelStatus === 200 && result.cancelState === 'CANCELLED' && result.operationIdMatch === true && result.postcheck === 'PASS_FOCAL' && result.returnedToChat === true && result.composerVisible === true && result.composerEnabled === true && result.panelClosed === true && result.transcriptRestored === true && result.priorMarkerVisibleAfter === 1 ? 'PASS_FOCAL' : 'PARTIAL';
await mkdir(dir, { recursive: true });
await writeFile(resolve(dir, 'result.json'), `${JSON.stringify({ ...result, fixture: { codeLength: fixture.code.length, routeLength: fixture.route.length, titleLength: fixture.title.length }, operationCorrelators: ids ? { operationId: short(ids.operationId), creationRequestId: short(ids.creationRequestId), conversationId: short(ids.conversationId), viewId: short(ids.viewId) } : null }, null, 2)}\n`);
process.stdout.write(`${result.outcome} stage=${result.stage} preflight=${result.preflight} baseline=${result.baseline} review=${result.reviewVisible} cancel=${result.cancelStatus ?? 'NONE'}/${result.cancelState ?? 'NONE'} postcheck=${result.postcheck} returned=${result.returnedToChat} composer=${result.composerVisible}/${result.composerEnabled} panelClosed=${result.panelClosed} transcript=${result.transcriptRestored} markerAfter=${result.priorMarkerVisibleAfter ?? 'NOT_RUN'} error=${result.errorCode ?? 'NONE'}\n`);





