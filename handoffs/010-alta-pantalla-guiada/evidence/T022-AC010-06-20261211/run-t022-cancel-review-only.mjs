import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { createHash, randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFileAsync = promisify(execFile);
const evidenceDir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T022-AC010-06-20261211');
const apiBase = '/api/RAG-MarVirtual';
const screenBase = `${apiBase}/screen-registration/v1`;
const allowedEndpoints = [
  `POST ${apiBase}/chat`, `POST ${apiBase}/conversations/list`,
  `POST ${apiBase}/application-selector/v1/search`,
  `POST ${screenBase}/open`, `POST ${screenBase}/capture`, `POST ${screenBase}/cancel`,
];
const validGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
const sha256 = value => createHash('sha256').update(value).digest('hex').toUpperCase();
const pathOf = request => { try { return new URL(request.url()).pathname.toLowerCase(); } catch { return ''; } };
const waitForResponse = (page, path) => page.waitForResponse(response => response.request().method() === 'POST' &&
  pathOf(response.request()) === `${apiBase}${path}`.toLowerCase(), { timeout: 30000 });
const runPreflight = async () => {
  const { stdout } = await execFileAsync('node', [resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs')], {
    windowsHide: true, encoding: 'utf8', timeout: 45000,
  });
  if (!stdout.trim().split(/\r?\n/u).includes('SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0')) throw new Error('SQL_PREFLIGHT_FAILED');
};
const postcheck = async ids => {
  await runPreflight();
  const credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
  const env = { ...process.env, SQLCMDPASSWORD: credential.password };
  credential.password = '';
  try {
    const sql = `SET NOCOUNT ON; DECLARE @OperationId uniqueidentifier=CONVERT(uniqueidentifier,'${ids.operationId}'), @ConversationId uniqueidentifier=CONVERT(uniqueidentifier,'${ids.conversationId}'), @ViewId uniqueidentifier=CONVERT(uniqueidentifier,'${ids.viewId}'); WITH ExactOperation AS (SELECT OperationId,ConversationId,ViewId,Status,CurrentStep,ResultScreenId FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@OperationId AND ConversationId=@ConversationId AND ViewId=@ViewId) SELECT CONCAT(N'POSTCHECK|',(SELECT COUNT_BIG(*) FROM ExactOperation),N'|',COALESCE((SELECT MAX(Status) FROM ExactOperation),N''),N'|',COALESCE((SELECT MAX(CONVERT(varchar(20),ResultScreenId)) FROM ExactOperation),N''),N'|',(SELECT COUNT_BIG(s.Id) FROM ExactOperation o LEFT JOIN security.Screens s ON s.Id=o.ResultScreenId),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations c INNER JOIN ExactOperation o ON o.ConversationId=c.ConversationId),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages m INNER JOIN ExactOperation o ON o.ConversationId=m.ConversationId));`;
    const { stdout } = await execFileAsync('sqlcmd', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','4096','-W','-s','|','-Q',sql], {
      env, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024,
    });
    const line = stdout.split(/\r?\n/u).map(value => value.trim()).find(value => value.startsWith('POSTCHECK|'));
    const fields = line?.split('|') ?? [];
    return fields.length === 7 && fields[1] === '1' && fields[2] === 'CANCELLED' && fields[3] === '' && fields[4] === '0' && fields[5] === '0' && fields[6] === '0';
  } finally { delete env.SQLCMDPASSWORD; }
};

const scenarios = [
  { key: 'afterCode', target: 'AFTER_CODE', captureReview: false },
  { key: 'review', target: 'REVIEW', captureReview: true },
];
const result = {
  task: 'T022 / AC-010-06; only missing Cancel states after Capture Code and at REVIEW',
  observedAt: new Date().toISOString(), environment: 'Angular localhost:4200 + API DEV proxy',
  viewport: { width: 1440, height: 900 }, browser: null,
  scenarios: Object.fromEntries(scenarios.map(s => [s.key, {
    stage: 'NOT_STARTED', preflight: 'NOT_RUN', chatStatus: null, listStatus: null,
    historyBeforeOpen: null, openStatus: null, searchStatus: null,
    captureStatuses: [], targetReached: false, targetState: null,
    priorMarkerBeforeCancel: null, priorMarkerAfterCancel: null, transcriptRestored: null,
    priorMarkerClean: null, checkRestored: 'NOT_RUN', summaryMatches: null, cancelStatus: null, cancelState: null, operationIdMatch: null,
    postcheck: 'NOT_RUN', noConfirm: true, errorCode: null,
  }])),
  outcome: 'PARTIAL',
};

const isLoading = async page => page.locator('.ai-history-card .ai-conversation [role="status"]')
  .filter({ hasText: 'Cargando conversaciones' }).isVisible().catch(() => false);
const runScenario = async scenario => {
  const row = result.scenarios[scenario.key];
  await runPreflight();
  row.preflight = 'PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0';
  const marker = `T022-${scenario.key}-${randomUUID().slice(0, 8)}`;
  const queryText = `${marker}: ¿Qué información hay sobre pantallas de acceso?`;
  const code = `T022${scenario.key}${randomUUID().replaceAll('-', '').slice(0, 20)}`;
  const route = `/qa/t022/${scenario.key}/${randomUUID()}`;
  const title = `Prueba T022 ${scenario.key} Ñandú`;
  let operationIds;
  let transcriptBeforeOpen;
  let priorConversationId;
  let cancelAttempted = false;

  try {
    await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints }, async (page, session) => {
      result.browser ??= session.browserVersion ?? null;
      row.stage = 'ORDINARY_QUERY';
      await page.setViewportSize(result.viewport);
      await page.getByRole('button', { name: 'Dar de alta una pantalla' }).waitFor({ state: 'visible', timeout: 20000 });
      await page.waitForFunction(() => !document.querySelector('.ai-history-card .ai-conversation [role="status"]')?.textContent?.includes('Cargando conversaciones'), null, { timeout: 20000 });
      if (await isLoading(page)) throw new Error('HISTORY_NOT_SETTLED_INITIAL');

      const input = page.locator('.ai-main-card input[name="question"]');
      const before = await page.locator('.ai-main-card .ai-chat .ai-msg').allInnerTexts();
      await input.fill(queryText);
      const chatPromise = waitForResponse(page, '/chat');
      const listPromise = waitForResponse(page, '/conversations/list');
      await page.getByRole('button', { name: 'Enviar consulta', exact: true }).click();
      const chat = await chatPromise;
      row.chatStatus = chat.status();
      if (!chat.ok()) throw new Error(`CHAT_HTTP_${chat.status()}`);
      const chatReq = chat.request().postDataJSON();
      const chatBody = await chat.json();
      priorConversationId = chatBody?.conversationId;
      if (!validGuid(priorConversationId) || typeof chatBody?.answer !== 'string' || !chatBody.answer.trim() || validGuid(chatReq?.conversationId)) throw new Error('ORDINARY_QUERY_SHAPE');
      const list = await listPromise;
      row.listStatus = list.status();
      if (!list.ok()) throw new Error(`HISTORY_LIST_HTTP_${list.status()}`);
      const items = await list.json();
      if (!Array.isArray(items)) throw new Error('HISTORY_LIST_SHAPE');
      await page.waitForFunction(() => !document.querySelector('.ai-history-card .ai-conversation [role="status"]')?.textContent?.includes('Cargando conversaciones'), null, { timeout: 20000 });
      if (await isLoading(page)) throw new Error('HISTORY_NOT_SETTLED_AFTER_QUERY');
      const matching = items.filter(item => item?.conversationId?.toLowerCase() === priorConversationId.toLowerCase());
      const titled = items.filter(item => typeof item?.title === 'string' && item.title.includes(marker));
      const visible = await page.locator('.ai-history-card .ai-conversation [role="listitem"]').allInnerTexts();
      const visibleCount = visible.filter(value => value.includes(marker)).length;
      const after = await page.locator('.ai-main-card .ai-chat .ai-msg').allInnerTexts();
      const userTexts = await page.locator('.ai-main-card .ai-chat .ai-msg:not(.ai-assistant-message)').allInnerTexts();
      const markerCount = userTexts.reduce((sum, value) => sum + value.split(marker).length - 1, 0);
      if (matching.length !== 1 || titled.length !== 1 || visibleCount !== 1 || markerCount !== 1 || after.length !== before.length + 2) throw new Error('HISTORY_NOT_UNIQUE');
      row.historyBeforeOpen = { loaderHidden: true, conversationCount: matching.length, markerTitleCount: titled.length, markerRowCount: visibleCount, markerMessageCount: markerCount };
      transcriptBeforeOpen = after;

      row.stage = 'SCREEN_OPEN';
      const openPromise = waitForResponse(page, '/screen-registration/v1/open');
      await page.getByRole('button', { name: 'Dar de alta una pantalla', exact: true }).click();
      const open = await openPromise;
      row.openStatus = open.status();
      if (!open.ok()) throw new Error(`OPEN_HTTP_${open.status()}`);
      const opened = await open.json();
      if (opened?.status !== 'PENDING' || !validGuid(opened?.operationId) || !validGuid(opened?.conversationId) || !validGuid(opened?.viewId) || !validGuid(open.request().postDataJSON()?.creationRequestId)) throw new Error('OPEN_SHAPE_INVALID');
      operationIds = { operationId: opened.operationId, conversationId: opened.conversationId, viewId: opened.viewId };

      const searchPromise = waitForResponse(page, '/application-selector/v1/search');
      await page.locator('.ai-main-card input[name="question"]').fill('HINEBA');
      await page.getByRole('button', { name: 'Buscar aplicación', exact: true }).click();
      const search = await searchPromise;
      row.searchStatus = search.status();
      if (!search.ok()) throw new Error(`SELECTOR_HTTP_${search.status()}`);
      const searchBody = await search.json();
      const hits = Array.isArray(searchBody?.items) ? searchBody.items.filter(item => item?.name === 'HINEBA' && item?.code === 'HINEBA' && validGuid(item?.applicationId)) : [];
      if (hits.length !== 1) throw new Error('SELECTOR_MATCH_NOT_UNIQUE');
      const selectPromise = waitForResponse(page, '/screen-registration/v1/capture');
      await page.getByRole('button', { name: 'HINEBA (HINEBA)', exact: true }).click();
      const selected = await selectPromise;
      row.captureStatuses.push(selected.status());
      if (!selected.ok() || (await selected.json()).currentStep !== 'CODE') throw new Error('APPLICATION_SELECTION_FAILED');

      const captureValue = async (value, expectedNextStep) => {
        const promise = waitForResponse(page, '/screen-registration/v1/capture');
        await page.locator('.ai-main-card input[name="question"]').fill(value);
        await page.getByRole('button', { name: 'Capturar dato de pantalla', exact: true }).click();
        const response = await promise;
        row.captureStatuses.push(response.status());
        if (!response.ok()) throw new Error(`CAPTURE_HTTP_${response.status()}`);
        const snapshot = await response.json();
        if (snapshot?.status !== 'PENDING' || snapshot?.currentStep !== expectedNextStep) throw new Error(`CAPTURE_STATE_${expectedNextStep}`);
        return snapshot;
      };

      await captureValue(code, 'ROUTE');
      if (scenario.captureReview) {
        await captureValue(route, 'TITLE_OPTIONAL');
        await captureValue(title, 'SORT_ORDER_OPTIONAL');
        const omitPromise = waitForResponse(page, '/screen-registration/v1/capture');
        await page.getByRole('button', { name: 'Omitir orden', exact: true }).click();
        const omitted = await omitPromise;
        row.captureStatuses.push(omitted.status());
        if (!omitted.ok() || (await omitted.json()).currentStep !== 'REVIEW') throw new Error('REVIEW_NOT_REACHED');
        await page.getByRole('region', { name: 'Resumen de pantalla' }).waitFor({ state: 'visible', timeout: 10000 });
        const summaryText = await page.getByRole('region', { name: 'Resumen de pantalla' }).innerText();
        row.summaryMatches = summaryText.includes('HINEBA') && summaryText.includes(code) && summaryText.includes(route) && summaryText.includes(title);
      }

      row.targetState = scenario.captureReview ? 'REVIEW' : 'ROUTE_AFTER_CODE';
      row.targetReached = true;
      const activeUserMessages = await page.locator('.ai-main-card .ai-chat .ai-msg:not(.ai-assistant-message)').allInnerTexts();
      row.priorMarkerBeforeCancel = activeUserMessages.reduce((sum, value) => sum + value.split(marker).length - 1, 0);
      row.priorMarkerClean = row.priorMarkerBeforeCancel === 0;
      await page.locator('.ai-history-card').screenshot({ path: resolve(evidenceDir, `${scenario.key}-before-cancel.png`) });
      row.stage = 'CANCEL';
      cancelAttempted = true;
      const cancelPromise = waitForResponse(page, '/screen-registration/v1/cancel');
      await page.getByRole('button', { name: 'Cancelar', exact: true }).click({ timeout: 10000 });
      const cancel = await cancelPromise;
      row.cancelStatus = cancel.status();
      if (!cancel.ok()) throw new Error(`CANCEL_HTTP_${cancel.status()}`);
      const cancelled = await cancel.json();
      row.cancelState = cancelled?.status ?? null;
      row.operationIdMatch = cancelled?.operationId?.toLowerCase() === operationIds.operationId.toLowerCase();
      if (row.cancelState !== 'CANCELLED' || !row.operationIdMatch) throw new Error('CANCEL_RESULT_MISMATCH');
      const restoredSuccessfully = await page.waitForFunction(mark => {
        const headers = [...document.querySelectorAll('.ai-history-card h2')].map(el => el.textContent ?? '').join(' ');
        const userMessages = [...document.querySelectorAll('.ai-main-card .ai-chat .ai-msg:not(.ai-assistant-message)')];
        return !headers.includes('Capturando pantallas') && userMessages.some(el => el.textContent?.includes(mark));
      }, marker, { timeout: 15000 }).then(() => true).catch(() => false);
      if (restoredSuccessfully) {
        const restoredTexts = await page.locator('.ai-main-card .ai-chat .ai-msg').allInnerTexts();
        const restoredMarkers = await page.locator('.ai-main-card .ai-chat .ai-msg:not(.ai-assistant-message)').allInnerTexts();
        const markerAfter = restoredMarkers.reduce((sum, value) => sum + value.split(marker).length - 1, 0);
        row.priorMarkerAfterCancel = markerAfter;
        row.transcriptRestored = sha256(JSON.stringify(restoredTexts)) === sha256(JSON.stringify(transcriptBeforeOpen));
        row.restored = markerAfter === 1 && row.transcriptRestored;
        row.checkRestored = row.restored ? 'PASS_FOCAL' : 'FAIL';
      } else row.checkRestored = 'NOT_RUN';
    });
  } catch (error) {
    row.errorCode = /^[A-Z0-9_]{1,64}$/u.test(error?.message ?? '') ? error.message : 'SCENARIO_FAILED';
  }

  // IDs are still in this process memory after the QA browser closes; the read-only
  // postcheck uses only that exact operation, never a candidate search.
  if (operationIds && cancelAttempted) {
    try {
      const passed = await postcheck(operationIds);
      row.postcheck = passed ? 'PASS_FOCAL' : 'FAIL';
    } catch (error) {
      row.postcheck = 'NOT_RUN';
      row.errorCode ??= /^[A-Z0-9_]{1,64}$/u.test(error?.message ?? '') ? error.message : 'POSTCHECK_FAILED';
    }
  }
  if (row.postcheck !== 'PASS_FOCAL' || row.cancelState !== 'CANCELLED' || row.operationIdMatch !== true || row.checkRestored !== 'PASS_FOCAL' || row.priorMarkerClean !== true || (scenario.captureReview && row.summaryMatches !== true)) return false;
  return true;
};

await mkdir(evidenceDir, { recursive: true });
let safeToProceed = true;
for (const scenario of scenarios) {
  if (!safeToProceed) break;
  safeToProceed = await runScenario(scenario);
}
result.outcome = scenarios.every(s => result.scenarios[s.key].targetReached && result.scenarios[s.key].postcheck === 'PASS_FOCAL' && result.scenarios[s.key].cancelState === 'CANCELLED' && result.scenarios[s.key].operationIdMatch === true && result.scenarios[s.key].checkRestored === 'PASS_FOCAL' && result.scenarios[s.key].priorMarkerClean === true && (!s.captureReview || result.scenarios[s.key].summaryMatches === true)) ? 'PASS_FOCAL' : 'PARTIAL';
await writeFile(resolve(evidenceDir, 'review-result.json'), `${JSON.stringify(result, null, 2)}\n`);
process.stdout.write(`${result.outcome} afterCode=${result.scenarios.afterCode.postcheck} review=${result.scenarios.review.postcheck} stageAfterCode=${result.scenarios.afterCode.targetState ?? 'NONE'} stageReview=${result.scenarios.review.targetState ?? 'NONE'}\n`);

