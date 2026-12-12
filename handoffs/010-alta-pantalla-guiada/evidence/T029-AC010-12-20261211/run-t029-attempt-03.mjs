import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { createHash, randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFileAsync = promisify(execFile);
const evidenceDir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T029-AC010-12-20261211');
const apiBase = '/api/RAG-MarVirtual';
const screenBase = `${apiBase}/screen-registration/v1`;
const allowedEndpoints = [`POST ${apiBase}/chat`, `POST ${apiBase}/conversations/list`, `POST ${screenBase}/open`, `POST ${screenBase}/cancel`];
const validGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
const sha256 = value => createHash('sha256').update(value).digest('hex').toUpperCase();
const pathOf = request => { try { return new URL(request.url()).pathname.toLowerCase(); } catch { return ''; } };
const waitForResponse = (page, path) => page.waitForResponse(response => response.request().method() === 'POST' &&
  pathOf(response.request()) === `${apiBase}${path}`.toLowerCase(), { timeout: 30000 });
const marker = `T029-${randomUUID().slice(0, 8)}`;
const queryText = `${marker}: ¿Cómo se administran las pantallas de acceso?`;
const result = {
  case: 'T029 / AC-010-12 attempt-03; settled history, clean initial Screen state, exact Cancel postcheck',
  observedAt: new Date().toISOString(),
  environment: 'Angular localhost:4200 + API DEV proxy',
  viewport: { width: 1440, height: 900 }, browser: null, authentication: null,
  preflightBeforeRun: 'PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0',
  ordinaryQuery: { status: null, conversationIdPresent: false, requestHadConversationId: null, answerPresent: false, markerOccurrences: null, messageDelta: null },
  history: { loaderHiddenBeforeQuery: null, loaderHiddenBeforeOpen: null, initialItems: null, settledItems: null, listStatus: null, exactConversationOccurrences: null, markerTitleOccurrences: null, markerVisibleRows: null },
  screen: { openStatus: null, pending: false, applicationStep: false, separateConversation: null, activeMessageCount: null, staleMarkerOccurrences: null, cleanInitialState: false },
  cancel: { httpStatus: null, state: null, operationIdMatch: null },
  restoredHistory: { checked: false, transcriptMatch: null, markerOccurrences: null },
  checks: { ordinaryQuery: 'NOT_RUN', historyOnceBeforeOpen: 'NOT_RUN', cleanInitialState: 'NOT_RUN', cancel: 'NOT_RUN', restoredHistory: 'NOT_RUN', exactPostcheck: 'NOT_RUN' },
  postcheckSummary: null, failureCode: null, stage: 'SETUP',
};
let page;
let ordinaryConversationId;
// Correlators remain in memory only. Never serialize or print their values.
let operationIds;
let transcriptBeforeOpen;
let cancelAttempted = false;

const historyRows = () => page.locator('.ai-history-card .ai-conversation [role="listitem"]');
const messageTexts = () => page.locator('.ai-main-card .ai-chat .ai-msg').allInnerTexts();
const userMessageTexts = () => page.locator('.ai-main-card .ai-chat .ai-msg:not(.ai-assistant-message)').allInnerTexts();
const occurrences = async texts => texts.reduce((sum, text) => sum + text.split(marker).length - 1, 0);
const historyLoadingVisible = async () => page.locator('.ai-history-card .ai-conversation [role="status"]')
  .filter({ hasText: 'Cargando conversaciones' }).isVisible().catch(() => false);
const runPreflight = async () => {
  const { stdout } = await execFileAsync('node', [resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs')], {
    windowsHide: true, encoding: 'utf8', timeout: 45000,
  });
  if (!stdout.trim().split(/\r?\n/u).includes('SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0')) throw new Error('POSTCHECK_PREFLIGHT_FAILED');
};
const runExactPostcheck = async () => {
  await runPreflight();
  const credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
  const env = { ...process.env, SQLCMDPASSWORD: credential.password };
  credential.password = '';
  try {
    const sql = `SET NOCOUNT ON; DECLARE @OperationId uniqueidentifier=CONVERT(uniqueidentifier,'${operationIds.operationId}'), @ConversationId uniqueidentifier=CONVERT(uniqueidentifier,'${operationIds.conversationId}'), @ViewId uniqueidentifier=CONVERT(uniqueidentifier,'${operationIds.viewId}'); WITH ExactOperation AS (SELECT OperationId,ConversationId,ViewId,Status,CurrentStep,ResultScreenId FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@OperationId AND ConversationId=@ConversationId AND ViewId=@ViewId) SELECT CONCAT(N'POSTCHECK|',(SELECT COUNT_BIG(*) FROM ExactOperation),N'|',COALESCE((SELECT MAX(Status) FROM ExactOperation),N''),N'|',COALESCE((SELECT MAX(CurrentStep) FROM ExactOperation),N''),N'|',COALESCE((SELECT MAX(CONVERT(varchar(20),ResultScreenId)) FROM ExactOperation),N''),N'|',(SELECT COUNT_BIG(s.Id) FROM ExactOperation o LEFT JOIN security.Screens s ON s.Id=o.ResultScreenId),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations c INNER JOIN ExactOperation o ON o.ConversationId=c.ConversationId),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages m INNER JOIN ExactOperation o ON o.ConversationId=m.ConversationId));`;
    const { stdout } = await execFileAsync('sqlcmd', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','4096','-W','-s','|','-Q',sql], {
      env, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024,
    });
    const line = stdout.split(/\r?\n/u).map(value => value.trim()).find(value => value.startsWith('POSTCHECK|'));
    const fields = line?.split('|') ?? [];
    const pass = fields.length === 8 && fields[1] === '1' && fields[2] === 'CANCELLED' && fields[4] === '' && fields[5] === '0' && fields[6] === '0' && fields[7] === '0';
    result.checks.exactPostcheck = pass ? 'PASS_FOCAL' : 'FAIL';
    if (pass) result.postcheckSummary = { oneCancelledOperation: true, resultScreenIdNull: true, screenCount: 0, temporaryConversationCount: 0, temporaryMessageCount: 0 };
  } finally {
    delete env.SQLCMDPASSWORD;
  }
};

await mkdir(evidenceDir, { recursive: true });
try {
  await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints }, async (activePage, session) => {
    page = activePage;
    result.browser = session.browserVersion ?? null;
    result.authentication = 'runner_callback_reached';
    try {
      result.stage = 'WAIT_INITIAL_HISTORY';
      await page.setViewportSize(result.viewport);
      await page.getByRole('button', { name: 'Dar de alta una pantalla', exact: true }).waitFor({ state: 'visible', timeout: 20000 });
      await page.waitForFunction(() => !document.querySelector('.ai-history-card .ai-conversation [role="status"]')?.textContent?.includes('Cargando conversaciones'), null, { timeout: 20000 });
      result.history.loaderHiddenBeforeQuery = !(await historyLoadingVisible());
      result.history.initialItems = await historyRows().count();
      if (!result.history.loaderHiddenBeforeQuery) throw new Error('INITIAL_HISTORY_NOT_SETTLED');

      result.stage = 'ORDINARY_QUERY';
      const before = await messageTexts();
      await page.locator('.ai-main-card input[name="question"]').fill(queryText);
      const chatPromise = waitForResponse(page, '/chat');
      const listPromise = waitForResponse(page, '/conversations/list');
      await page.getByRole('button', { name: 'Enviar consulta', exact: true }).click();
      const chat = await chatPromise;
      result.ordinaryQuery.status = chat.status();
      if (!chat.ok()) throw new Error(`CHAT_HTTP_${chat.status()}`);
      const request = chat.request().postDataJSON();
      const body = await chat.json();
      ordinaryConversationId = body?.conversationId;
      result.ordinaryQuery.conversationIdPresent = validGuid(ordinaryConversationId);
      result.ordinaryQuery.requestHadConversationId = validGuid(request?.conversationId);
      result.ordinaryQuery.answerPresent = typeof body?.answer === 'string' && !!body.answer.trim();
      if (!result.ordinaryQuery.conversationIdPresent || !result.ordinaryQuery.answerPresent) throw new Error('CHAT_RESPONSE_SHAPE');

      result.stage = 'WAIT_HISTORY_SETTLED';
      const list = await listPromise;
      result.history.listStatus = list.status();
      if (!list.ok()) throw new Error(`HISTORY_LIST_HTTP_${list.status()}`);
      const listItems = await list.json();
      if (!Array.isArray(listItems)) throw new Error('HISTORY_LIST_SHAPE_INVALID');
      await page.waitForFunction(() => !document.querySelector('.ai-history-card .ai-conversation [role="status"]')?.textContent?.includes('Cargando conversaciones'), null, { timeout: 20000 });
      result.history.loaderHiddenBeforeOpen = !(await historyLoadingVisible());
      result.history.settledItems = await historyRows().count();
      const exactMatches = listItems.filter(item => item?.conversationId?.toLowerCase() === ordinaryConversationId.toLowerCase());
      const titleHits = listItems.filter(item => typeof item?.title === 'string' && item.title.includes(marker));
      const visibleTitles = await historyRows().allInnerTexts();
      result.history.exactConversationOccurrences = exactMatches.length;
      result.history.markerTitleOccurrences = titleHits.length;
      result.history.markerVisibleRows = visibleTitles.filter(title => title.includes(marker)).length;
      await page.waitForFunction(() => document.querySelectorAll('.ai-main-card .ai-chat .ai-msg').length >= 2, null, { timeout: 20000 });
      const afterQuery = await messageTexts();
      result.ordinaryQuery.messageDelta = afterQuery.length - before.length;
      result.ordinaryQuery.markerOccurrences = await occurrences(await userMessageTexts());
      if (result.ordinaryQuery.messageDelta !== 2 || result.ordinaryQuery.markerOccurrences !== 1 || exactMatches.length !== 1 || titleHits.length !== 1 || result.history.markerVisibleRows !== 1 || !result.history.loaderHiddenBeforeOpen) {
        throw new Error('SYNTHETIC_HISTORY_NOT_UNIQUE');
      }
      transcriptBeforeOpen = afterQuery;
      result.checks.ordinaryQuery = 'PASS_FOCAL';
      result.checks.historyOnceBeforeOpen = 'PASS_FOCAL';

      result.stage = 'SCREEN_OPEN';
      const openPromise = waitForResponse(page, '/screen-registration/v1/open');
      await page.getByRole('button', { name: 'Dar de alta una pantalla', exact: true }).click();
      const open = await openPromise;
      result.screen.openStatus = open.status();
      if (!open.ok()) throw new Error(`SCREEN_OPEN_HTTP_${open.status()}`);
      const opened = await open.json();
      const openRequest = open.request().postDataJSON();
      operationIds = { operationId: opened?.operationId, conversationId: opened?.conversationId, viewId: opened?.viewId };
      if (![operationIds.operationId, operationIds.conversationId, operationIds.viewId, openRequest?.creationRequestId].every(validGuid) || opened?.status !== 'PENDING') throw new Error('SCREEN_OPEN_STATE_INVALID');
      result.screen.pending = true;
      result.screen.applicationStep = opened.currentStep === 'APPLICATION';
      result.screen.separateConversation = operationIds.conversationId !== ordinaryConversationId;
      if (!result.screen.separateConversation) throw new Error('SCREEN_CONVERSATION_NOT_ISOLATED');
      await page.getByRole('heading', { name: 'Capturando pantallas', exact: true }).waitFor({ state: 'visible', timeout: 10000 });
      await page.getByRole('button', { name: 'Cancelar', exact: true }).waitFor({ state: 'visible', timeout: 10000 });
      const active = await messageTexts();
      const activeText = active.join('\n');
      result.screen.activeMessageCount = active.length;
      result.screen.staleMarkerOccurrences = await occurrences(await userMessageTexts());
      result.screen.cleanInitialState = active.length === 2 && result.screen.staleMarkerOccurrences === 0 && activeText.includes('Da de alta una pantalla') &&
        activeText.includes('¿En qué aplicación?') && !activeText.includes('¿Cuál es el código de la pantalla?') && !activeText.includes('Revisa la aplicación y los datos');
      if (!result.screen.applicationStep || !result.screen.cleanInitialState) throw new Error('SCREEN_INITIAL_STATE_NOT_CLEAN');
      result.checks.cleanInitialState = 'PASS_FOCAL';
      await page.locator('.ai-main-card').screenshot({ path: resolve(evidenceDir, 'attempt-03-screen-initial.png') });
    } finally {
      if (operationIds && !cancelAttempted) {
        cancelAttempted = true;
        try {
          result.stage = 'SCREEN_CANCEL';
          const cancelPromise = waitForResponse(page, '/screen-registration/v1/cancel');
          await page.getByRole('button', { name: 'Cancelar', exact: true }).click({ timeout: 10000 });
          const cancel = await cancelPromise;
          result.cancel.httpStatus = cancel.status();
          if (!cancel.ok()) throw new Error(`SCREEN_CANCEL_HTTP_${cancel.status()}`);
          const cancelled = await cancel.json();
          result.cancel.state = cancelled?.status ?? null;
          result.cancel.operationIdMatch = cancelled?.operationId?.toLowerCase() === operationIds.operationId.toLowerCase();
          result.checks.cancel = result.cancel.state === 'CANCELLED' && result.cancel.operationIdMatch ? 'PASS_FOCAL' : 'FAIL';
        } catch (error) {
          result.failureCode ??= /^[A-Z0-9_]{1,64}$/u.test(error?.message ?? '') ? error.message : 'CANCEL_NOT_VERIFIED';
          result.checks.cancel = 'NOT_RUN';
        }
        // The exact SQL check is tied to IDs from this operation and is independent of the UI history refresh.
        if (result.cancel.httpStatus !== null) {
          try { await runExactPostcheck(); }
          catch (error) {
            result.checks.exactPostcheck = 'NOT_RUN';
            result.postcheckErrorCode = /^[A-Z0-9_]{1,64}$/u.test(error?.message ?? '') ? error.message : 'POSTCHECK_NOT_VERIFIED';
          }
        }
        if (result.checks.cancel === 'PASS_FOCAL') {
          try {
            await page.waitForFunction(mark => {
              const header = document.querySelector('.ai-history-card h2')?.textContent ?? '';
              const messages = [...document.querySelectorAll('.ai-main-card .ai-chat .ai-msg:not(.ai-assistant-message)')];
              return !header.includes('Capturando pantallas') && messages.some(message => message.textContent?.includes(mark));
            }, marker, { timeout: 15000 });
            const restored = await messageTexts();
            result.restoredHistory.checked = true;
            result.restoredHistory.transcriptMatch = sha256(JSON.stringify(restored)) === sha256(JSON.stringify(transcriptBeforeOpen));
            result.restoredHistory.markerOccurrences = await occurrences(await userMessageTexts());
            result.checks.restoredHistory = result.restoredHistory.transcriptMatch && result.restoredHistory.markerOccurrences === 1 ? 'PASS_FOCAL' : 'FAIL';
          } catch {
            result.restoredHistory.checked = false;
            result.checks.restoredHistory = 'NOT_RUN';
          }
        }
      }
    }
  });
} catch (error) {
  result.failureCode ??= /^[A-Z0-9_]{1,64}$/u.test(error?.message ?? '') ? error.message : 'UNCLASSIFIED_ERROR';
} finally {
  result.outcome = Object.values(result.checks).every(value => value === 'PASS_FOCAL') ? 'PASS_FOCAL' : 'PARTIAL';
  await writeFile(resolve(evidenceDir, 'attempt-03-result.json'), `${JSON.stringify(result, null, 2)}\n`);
  process.stdout.write(`${result.outcome} stage=${result.stage} chat=${result.ordinaryQuery.status ?? 'NONE'} list=${result.history.listStatus ?? 'NONE'} open=${result.screen.openStatus ?? 'NONE'} cancel=${result.cancel.httpStatus ?? 'NONE'} checks=${JSON.stringify(result.checks)} failure=${result.failureCode ?? 'NONE'}\n`);
}
