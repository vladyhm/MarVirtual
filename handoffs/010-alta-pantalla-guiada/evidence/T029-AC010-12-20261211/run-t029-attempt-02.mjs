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
const allowedEndpoints = [
  `POST ${apiBase}/chat`, `POST ${apiBase}/conversations/list`,
  `POST ${screenBase}/open`, `POST ${screenBase}/cancel`,
];
const validGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
const sha256 = value => createHash('sha256').update(value).digest('hex').toUpperCase();
const pathOf = request => { try { return new URL(request.url()).pathname.toLowerCase(); } catch { return ''; } };
const waitForResponse = (page, path) => page.waitForResponse(response =>
  response.request().method() === 'POST' && pathOf(response.request()) === `${apiBase}${path}`.toLowerCase(), { timeout: 30000 });
const marker = `T029-${randomUUID().slice(0, 8)}`;
const queryText = `${marker}: ¿Cómo se administran las pantallas de acceso?`;
const result = {
  case: 'T029 / AC-010-12 attempt-02; wait for settled history list before Screen Open',
  observedAt: new Date().toISOString(),
  environment: 'Angular localhost:4200 + API DEV por proxy vigente',
  viewport: { width: 1440, height: 900 }, browser: null,
  preflightBeforeRun: 'PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0',
  authentication: null,
  ordinaryQuery: { status: null, conversationIdPresent: false, requestHadConversationId: null, answerPresent: false, messageDelta: null, markerOccurrences: null, transcriptSha256: null },
  history: { loaderHiddenBeforeQuery: null, loaderHiddenBeforeOpen: null, initialItems: null, itemsAfterQuery: null, matchingConversationCount: null, markerTitleOccurrences: null, listStatus: null, afterCancelItems: null, afterCancelMatchingConversationCount: null, afterCancelMarkerTitleOccurrences: null },
  guidedOpen: { status: null, pending: false, applicationStep: false, separateConversation: null, visibleMessageCount: null, priorMarkerOccurrences: null, cleanPrompt: false },
  checks: { ordinaryQuery: 'NOT_RUN', priorHistoryOnce: 'NOT_RUN', cleanInitialState: 'NOT_RUN', cancel: 'NOT_RUN', postcheck: 'NOT_RUN' },
  cleanup: null, failureCode: null, stage: 'SETUP',
};
let page;
let ordinaryConversationId;
let operationIds;
let transcriptBeforeOpen;
let cancelAttempted = false;

const isHistoryLoading = async () => page.locator('.ai-history-card .ai-conversation [role="status"]').filter({ hasText: 'Cargando conversaciones' }).isVisible().catch(() => false);
const historyRows = () => page.locator('.ai-history-card .ai-conversation [role="listitem"]');
const messageTexts = () => page.locator('.ai-main-card .ai-chat .ai-msg').allInnerTexts();
const userMessageTexts = () => page.locator('.ai-main-card .ai-chat .ai-msg:not(.ai-assistant-message)').allInnerTexts();
const markerOccurrences = async texts => texts.reduce((sum, text) => sum + text.split(marker).length - 1, 0);
const readHistoryResponse = async response => {
  const items = await response.json();
  if (!Array.isArray(items)) throw new Error('HISTORY_LIST_SHAPE_INVALID');
  const matches = items.filter(item => item?.conversationId?.toLowerCase() === ordinaryConversationId.toLowerCase());
  const titleHits = items.filter(item => typeof item?.title === 'string' && item.title.includes(marker));
  return { items, matches, titleHits };
};
const runPreflight = async () => {
  const { stdout } = await execFileAsync('node', [resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs')], {
    windowsHide: true, encoding: 'utf8', timeout: 45000,
  });
  if (!stdout.trim().split(/\r?\n/u).includes('SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0')) throw new Error('POSTCHECK_PREFLIGHT_FAILED');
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
      result.history.loaderHiddenBeforeQuery = !(await isHistoryLoading());
      result.history.initialItems = await historyRows().count();
      if (!result.history.loaderHiddenBeforeQuery) throw new Error('INITIAL_HISTORY_NOT_SETTLED');

      result.stage = 'ORDINARY_QUERY';
      const initialMessages = await messageTexts();
      const input = page.locator('.ai-main-card input[name="question"]');
      await input.fill(queryText);
      const chatPromise = waitForResponse(page, '/chat');
      const listPromise = waitForResponse(page, '/conversations/list');
      await page.getByRole('button', { name: 'Enviar consulta', exact: true }).click();
      const chat = await chatPromise;
      result.ordinaryQuery.status = chat.status();
      if (!chat.ok()) throw new Error(`CHAT_HTTP_${chat.status()}`);
      const chatRequest = chat.request().postDataJSON();
      const chatBody = await chat.json();
      ordinaryConversationId = chatBody?.conversationId;
      result.ordinaryQuery.conversationIdPresent = validGuid(ordinaryConversationId);
      result.ordinaryQuery.requestHadConversationId = validGuid(chatRequest?.conversationId);
      result.ordinaryQuery.answerPresent = typeof chatBody?.answer === 'string' && !!chatBody.answer.trim();
      if (!result.ordinaryQuery.conversationIdPresent || !result.ordinaryQuery.answerPresent) throw new Error('CHAT_RESPONSE_SHAPE');

      result.stage = 'WAIT_HISTORY_SETTLED';
      const list = await listPromise;
      result.history.listStatus = list.status();
      if (!list.ok()) throw new Error(`HISTORY_LIST_HTTP_${list.status()}`);
      const history = await readHistoryResponse(list);
      await page.waitForFunction(() => !document.querySelector('.ai-history-card .ai-conversation [role="status"]')?.textContent?.includes('Cargando conversaciones'), null, { timeout: 20000 });
      result.history.loaderHiddenBeforeOpen = !(await isHistoryLoading());
      result.history.itemsAfterQuery = await historyRows().count();
      result.history.matchingConversationCount = history.matches.length;
      result.history.markerTitleOccurrences = history.titleHits.length;
      const visibleTitles = await historyRows().allInnerTexts();
      const visibleMarkerRows = visibleTitles.filter(title => title.includes(marker)).length;
      await page.waitForFunction(() => document.querySelectorAll('.ai-main-card .ai-chat .ai-msg').length >= 2, null, { timeout: 20000 });
      const afterQuery = await messageTexts();
      const userTexts = await userMessageTexts();
      result.ordinaryQuery.messageDelta = afterQuery.length - initialMessages.length;
      result.ordinaryQuery.markerOccurrences = await markerOccurrences(userTexts);
      result.ordinaryQuery.transcriptSha256 = sha256(JSON.stringify(afterQuery));
      if (result.ordinaryQuery.messageDelta !== 2 || result.ordinaryQuery.markerOccurrences !== 1 || history.matches.length !== 1 || visibleMarkerRows !== 1) {
        throw new Error('SYNTHETIC_HISTORY_NOT_UNIQUE');
      }
      if (!result.history.loaderHiddenBeforeOpen) throw new Error('HISTORY_NOT_SETTLED_BEFORE_OPEN');
      result.checks.ordinaryQuery = 'PASS_FOCAL';
      result.checks.priorHistoryOnce = 'PASS_FOCAL';
      transcriptBeforeOpen = afterQuery;

      result.stage = 'SCREEN_OPEN';
      const openPromise = waitForResponse(page, '/screen-registration/v1/open');
      await page.getByRole('button', { name: 'Dar de alta una pantalla', exact: true }).click();
      const open = await openPromise;
      result.guidedOpen.status = open.status();
      if (!open.ok()) throw new Error(`SCREEN_OPEN_HTTP_${open.status()}`);
      const opened = await open.json();
      const openRequest = open.request().postDataJSON();
      operationIds = { operationId: opened?.operationId, conversationId: opened?.conversationId, viewId: opened?.viewId };
      if (![operationIds.operationId, operationIds.conversationId, operationIds.viewId, openRequest?.creationRequestId].every(validGuid) || opened?.status !== 'PENDING') throw new Error('SCREEN_OPEN_STATE_INVALID');
      result.guidedOpen.pending = true;
      result.guidedOpen.applicationStep = opened.currentStep === 'APPLICATION';
      result.guidedOpen.separateConversation = operationIds.conversationId !== ordinaryConversationId;
      if (!result.guidedOpen.separateConversation) throw new Error('SCREEN_CONVERSATION_NOT_ISOLATED');
      await page.getByRole('heading', { name: 'Capturando pantallas', exact: true }).waitFor({ state: 'visible', timeout: 10000 });
      await page.getByRole('button', { name: 'Cancelar', exact: true }).waitFor({ state: 'visible', timeout: 10000 });
      const active = await messageTexts();
      const activeText = active.join('\n');
      result.guidedOpen.visibleMessageCount = active.length;
      result.guidedOpen.priorMarkerOccurrences = await markerOccurrences(await userMessageTexts());
      result.guidedOpen.cleanPrompt = active.length === 2 && result.guidedOpen.priorMarkerOccurrences === 0 && activeText.includes('Da de alta una pantalla') &&
        activeText.includes('¿En qué aplicación?') && !activeText.includes('¿Cuál es el código de la pantalla?') && !activeText.includes('Revisa la aplicación y los datos');
      if (!result.guidedOpen.applicationStep || !result.guidedOpen.cleanPrompt) throw new Error('SCREEN_INITIAL_STATE_NOT_CLEAN');
      result.checks.cleanInitialState = 'PASS_FOCAL';
      await page.locator('.ai-main-card').screenshot({ path: resolve(evidenceDir, 'attempt-02-screen-initial.png') });
    } finally {
      if (operationIds && !cancelAttempted) {
        cancelAttempted = true;
        try {
          result.stage = 'SCREEN_CANCEL';
          const listAfterCancelPromise = waitForResponse(page, '/conversations/list');
          const cancelPromise = waitForResponse(page, '/screen-registration/v1/cancel');
          await page.getByRole('button', { name: 'Cancelar', exact: true }).click({ timeout: 10000 });
          const cancel = await cancelPromise;
          if (!cancel.ok()) throw new Error(`SCREEN_CANCEL_HTTP_${cancel.status()}`);
          const cancelBody = await cancel.json();
          const operationMatch = cancelBody?.operationId?.toLowerCase() === operationIds.operationId.toLowerCase();
          result.cleanup = { cancelHttpStatus: cancel.status(), state: cancelBody?.status ?? null, operationIdMatch: operationMatch };
          result.checks.cancel = cancelBody?.status === 'CANCELLED' && operationMatch ? 'PASS_FOCAL' : 'FAIL';
          if (result.checks.cancel === 'PASS_FOCAL') {
            const afterCancelList = await listAfterCancelPromise;
            if (!afterCancelList.ok()) throw new Error(`HISTORY_AFTER_CANCEL_HTTP_${afterCancelList.status()}`);
            const afterCancelHistory = await readHistoryResponse(afterCancelList);
            await page.waitForFunction(() => !document.querySelector('.ai-history-card .ai-conversation [role="status"]')?.textContent?.includes('Cargando conversaciones'), null, { timeout: 20000 });
            result.history.afterCancelItems = await historyRows().count();
            result.history.afterCancelMatchingConversationCount = afterCancelHistory.matches.length;
            result.history.afterCancelMarkerTitleOccurrences = afterCancelHistory.titleHits.length;
            const restored = await messageTexts();
            result.cleanup.priorTranscriptRestored = sha256(JSON.stringify(restored)) === sha256(JSON.stringify(transcriptBeforeOpen));
            result.cleanup.priorMarkerOccurrences = await markerOccurrences(await userMessageTexts());
            if (!result.cleanup.priorTranscriptRestored || result.cleanup.priorMarkerOccurrences !== 1 || afterCancelHistory.matches.length !== 1 || afterCancelHistory.titleHits.length !== 1) {
              result.checks.priorHistoryOnce = 'FAIL';
            }
          }
        } catch (error) {
          result.cleanup = { ...(result.cleanup ?? {}), outcome: 'NOT_VERIFIED', code: /^[A-Z0-9_]{1,64}$/u.test(error?.message ?? '') ? error.message : 'CANCEL_NOT_VERIFIED' };
          result.checks.cancel = 'NOT_RUN';
        }
      }
    }
  });
} catch (error) {
  result.failureCode = /^[A-Z0-9_]{1,64}$/u.test(error?.message ?? '') ? error.message : 'UNCLASSIFIED_ERROR';
} finally {
  if (operationIds && cancelAttempted && result.checks.cancel === 'PASS_FOCAL') {
    try {
      await runPreflight();
      const credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
      const env = { ...process.env, SQLCMDPASSWORD: credential.password };
      credential.password = '';
      const sql = `SET NOCOUNT ON; DECLARE @OperationId uniqueidentifier=CONVERT(uniqueidentifier,'${operationIds.operationId}'), @ConversationId uniqueidentifier=CONVERT(uniqueidentifier,'${operationIds.conversationId}'), @ViewId uniqueidentifier=CONVERT(uniqueidentifier,'${operationIds.viewId}'); WITH ExactOperation AS (SELECT OperationId,ConversationId,ViewId,Status,CurrentStep,ResultScreenId FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@OperationId AND ConversationId=@ConversationId AND ViewId=@ViewId) SELECT CONCAT(N'POSTCHECK|',(SELECT COUNT_BIG(*) FROM ExactOperation),N'|',COALESCE((SELECT MAX(Status) FROM ExactOperation),N''),N'|',COALESCE((SELECT MAX(CurrentStep) FROM ExactOperation),N''),N'|',COALESCE((SELECT MAX(CONVERT(varchar(20),ResultScreenId)) FROM ExactOperation),N''),N'|',(SELECT COUNT_BIG(s.Id) FROM ExactOperation o LEFT JOIN security.Screens s ON s.Id=o.ResultScreenId),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations c INNER JOIN ExactOperation o ON o.ConversationId=c.ConversationId),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages m INNER JOIN ExactOperation o ON o.ConversationId=m.ConversationId));`;
      const postcheck = await execFileAsync('sqlcmd', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','4096','-W','-s','|','-Q',sql], {
        env, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024,
      });
      delete env.SQLCMDPASSWORD;
      const line = postcheck.stdout.split(/\r?\n/u).map(value => value.trim()).find(value => value.startsWith('POSTCHECK|'));
      const fields = line?.split('|') ?? [];
      if (fields.length === 8 && fields[1] === '1' && fields[2] === 'CANCELLED' && fields[4] === '' && fields[5] === '0' && fields[6] === '0' && fields[7] === '0') {
        result.checks.postcheck = 'PASS_FOCAL';
        result.cleanup.postcheck = { oneCancelledOperation: true, resultScreenIdNull: true, screenCount: 0, temporaryConversationCount: 0, temporaryMessageCount: 0 };
      } else result.checks.postcheck = 'FAIL';
    } catch { result.checks.postcheck = 'NOT_RUN'; }
  }
  result.outcome = Object.values(result.checks).every(value => value === 'PASS_FOCAL') ? 'PASS_FOCAL' : 'PARTIAL';
  await writeFile(resolve(evidenceDir, 'attempt-02-result.json'), `${JSON.stringify(result, null, 2)}\n`);
  process.stdout.write(`${result.outcome} stage=${result.stage} chat=${result.ordinaryQuery.status ?? 'NONE'} list=${result.history.listStatus ?? 'NONE'} open=${result.guidedOpen.status ?? 'NONE'} checks=${JSON.stringify(result.checks)} failure=${result.failureCode ?? 'NONE'}\n`);
}
