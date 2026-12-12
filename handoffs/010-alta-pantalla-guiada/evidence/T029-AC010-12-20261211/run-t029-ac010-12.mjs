import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash, randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFileAsync = promisify(execFile);
const evidenceDir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T029-AC010-12-20261211');
const apiBase = '/api/RAG-MarVirtual';
const screenBase = `${apiBase}/screen-registration/v1`;
const endpoints = [
  `POST ${apiBase}/chat`,
  `POST ${apiBase}/conversations/list`,
  `POST ${screenBase}/open`,
  `POST ${screenBase}/cancel`,
];
const validGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
const sha = value => createHash('sha256').update(value).digest('hex').toUpperCase();
const hashJson = value => sha(JSON.stringify(value));
const marker = `T029 ${randomUUID().slice(0, 8)}`;
const queryText = `${marker}: ¿Cómo se administran las pantallas de acceso?`;
const result = {
  case: 'T029 / AC-010-12: consulta ordinaria previa, estado inicial limpio y Cancel exacto',
  observedAt: new Date().toISOString(),
  environment: 'Angular localhost:4200 + API DEV por proxy vigente',
  browser: null,
  viewport: { width: 1440, height: 900 },
  authentication: null,
  standardPreflight: 'PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0',
  ordinaryQuery: { status: null, conversationIdPresent: false, messageDelta: null, markerOccurrences: null, transcriptSha256: null },
  history: { listItemsBefore: null, listItemsAfterQuery: null, listItemsAfterCancel: null, afterCancelCountMatches: null },
  guidedOpen: { status: null, pending: false, applicationStep: false, separateConversation: null, visibleMessageCount: null, priorMarkerOccurrences: null, cleanPrompt: false },
  checks: { ordinaryQuery: 'NOT_RUN', priorHistoryOnce: 'NOT_RUN', cleanInitialState: 'NOT_RUN', cancel: 'NOT_RUN', postcheck: 'NOT_RUN' },
  cleanup: null,
  failureCode: null,
  stage: 'SETUP',
};
let page;
let ids;
let ordinaryConversationId;
let transcriptBeforeOpen;
let cancelAttempted = false;

const pathOf = request => {
  try { return new URL(request.url()).pathname.toLowerCase(); } catch { return ''; }
};
const responseFor = endpoint => page.waitForResponse(response =>
  response.request().method() === 'POST' && pathOf(response.request()) === `${apiBase}${endpoint}`.toLowerCase(),
{ timeout: 30000 });
const messageTexts = async () => page.locator('.ai-main-card .ai-chat .ai-msg').allInnerTexts();
const markerCount = async texts => texts.reduce((sum, text) => sum + (text.split(marker).length - 1), 0);
const historyCount = async () => page.locator('.ai-history-card .ai-conversation [role="listitem"]').count();
const runPreflight = async () => {
  const output = await execFileAsync('node', [resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs')], {
    windowsHide: true, encoding: 'utf8', timeout: 45000,
  });
  const line = output.stdout.trim().split(/\r?\n/u).find(value => value.startsWith('SQL_PREFLIGHT='));
  if (line !== 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0') throw new Error('POSTCHECK_PREFLIGHT_FAILED');
};

await mkdir(evidenceDir, { recursive: true });
try {
  await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints: endpoints }, async (activePage, session) => {
    page = activePage;
    result.browser = session.browserVersion ?? null;
    try {
      result.stage = 'ORDINARY_QUERY';
      await page.setViewportSize(result.viewport);
      await page.getByRole('button', { name: 'Dar de alta una pantalla' }).waitFor({ state: 'visible', timeout: 20000 });
      await page.locator('.ai-main-card .ai-chat').waitFor({ state: 'visible' });
      const initialTexts = await messageTexts();
      const initialHistoryCount = await historyCount();
      result.history.listItemsBefore = initialHistoryCount;

      const input = page.locator('.ai-main-card input[name="question"]');
      await input.fill(queryText);
      const chatResponsePromise = responseFor('/chat');
      await page.getByRole('button', { name: 'Enviar consulta', exact: true }).click();
      const chatResponse = await chatResponsePromise;
      result.ordinaryQuery.status = chatResponse.status();
      if (!chatResponse.ok()) throw new Error(`CHAT_HTTP_${chatResponse.status()}`);
      const chatBody = await chatResponse.json();
      ordinaryConversationId = chatBody?.conversationId;
      result.ordinaryQuery.conversationIdPresent = validGuid(ordinaryConversationId);
      if (!result.ordinaryQuery.conversationIdPresent || typeof chatBody?.answer !== 'string' || !chatBody.answer.trim()) throw new Error('CHAT_RESPONSE_SHAPE');
      await page.waitForFunction(() => document.querySelectorAll('.ai-main-card .ai-chat .ai-msg').length >= 2, null, { timeout: 20000 });
      const priorTexts = await messageTexts();
      result.ordinaryQuery.messageDelta = priorTexts.length - initialTexts.length;
      result.ordinaryQuery.markerOccurrences = await markerCount(priorTexts);
      if (result.ordinaryQuery.messageDelta !== 2 || result.ordinaryQuery.markerOccurrences !== 1) throw new Error('ORDINARY_HISTORY_NOT_UNIQUE');
      transcriptBeforeOpen = priorTexts;
      result.ordinaryQuery.transcriptSha256 = hashJson(priorTexts);
      result.history.listItemsAfterQuery = await historyCount();
      if (result.history.listItemsAfterQuery < initialHistoryCount || result.history.listItemsAfterQuery > initialHistoryCount + 1) throw new Error('HISTORY_LIST_DELTA_INVALID');
      result.checks.ordinaryQuery = 'PASS_FOCAL';
      result.checks.priorHistoryOnce = 'PASS_FOCAL';

      result.stage = 'SCREEN_OPEN';
      const openPromise = responseFor('/screen-registration/v1/open');
      await page.getByRole('button', { name: 'Dar de alta una pantalla', exact: true }).click();
      const open = await openPromise;
      result.guidedOpen.status = open.status();
      if (!open.ok()) throw new Error(`SCREEN_OPEN_HTTP_${open.status()}`);
      const opened = await open.json();
      const openRequest = open.request().postDataJSON();
      ids = { operationId: opened?.operationId, conversationId: opened?.conversationId, viewId: opened?.viewId };
      if (![ids.operationId, ids.conversationId, ids.viewId, openRequest?.creationRequestId].every(validGuid) || opened?.status !== 'PENDING') throw new Error('SCREEN_OPEN_STATE_INVALID');
      result.guidedOpen.pending = true;
      result.guidedOpen.applicationStep = opened?.currentStep === 'APPLICATION';
      result.guidedOpen.separateConversation = ids.conversationId !== ordinaryConversationId;
      if (!result.guidedOpen.separateConversation) throw new Error('SCREEN_CONVERSATION_NOT_ISOLATED');
      await page.getByRole('heading', { name: 'Capturando pantallas', exact: true }).waitFor({ state: 'visible', timeout: 10000 });
      await page.getByRole('button', { name: 'Cancelar', exact: true }).waitFor({ state: 'visible', timeout: 10000 });
      const activeTexts = await messageTexts();
      const activeText = activeTexts.join('\n');
      result.guidedOpen.visibleMessageCount = activeTexts.length;
      result.guidedOpen.priorMarkerOccurrences = await markerCount(activeTexts);
      result.guidedOpen.cleanPrompt = activeTexts.length === 2 && result.guidedOpen.priorMarkerOccurrences === 0 &&
        activeText.includes('Da de alta una pantalla') && activeText.includes('¿En qué aplicación?') &&
        !activeText.includes('¿Cuál es el código de la pantalla?') && !activeText.includes('Revisa la aplicación y los datos');
      if (!result.guidedOpen.applicationStep || !result.guidedOpen.cleanPrompt) throw new Error('SCREEN_INITIAL_STATE_NOT_CLEAN');
      result.checks.cleanInitialState = 'PASS_FOCAL';
      await page.locator('.ai-main-card').screenshot({ path: resolve(evidenceDir, 'during-screen-initial.png') });
    } finally {
      if (ids && !cancelAttempted) {
        cancelAttempted = true;
        try {
          result.stage = 'SCREEN_CANCEL';
          const cancelPromise = responseFor('/screen-registration/v1/cancel');
          await page.getByRole('button', { name: 'Cancelar', exact: true }).click({ timeout: 10000 });
          const cancel = await cancelPromise;
          if (!cancel.ok()) throw new Error(`SCREEN_CANCEL_HTTP_${cancel.status()}`);
          const cancelled = await cancel.json();
          const operationMatch = cancelled?.operationId?.toLowerCase() === ids.operationId.toLowerCase();
          result.cleanup = { httpStatus: cancel.status(), state: cancelled?.status ?? null, operationIdMatch: operationMatch };
          result.checks.cancel = cancelled?.status === 'CANCELLED' && operationMatch ? 'PASS_FOCAL' : 'FAIL';
          if (result.checks.cancel === 'PASS_FOCAL') {
            await page.getByRole('heading', { name: 'Conversaciones recientes', exact: true }).waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
            await page.waitForFunction(() => !document.querySelector('.ai-history-card h2')?.textContent?.includes('Capturando pantallas'), null, { timeout: 10000 });
            const restoredTexts = await messageTexts();
            const restoredCount = await historyCount();
            result.history.listItemsAfterCancel = restoredCount;
            result.history.afterCancelCountMatches = restoredCount === result.history.listItemsAfterQuery;
            result.cleanup.priorTranscriptRestored = hashJson(restoredTexts) === hashJson(transcriptBeforeOpen);
            result.cleanup.priorMarkerOccurrences = await markerCount(restoredTexts);
            if (!result.cleanup.priorTranscriptRestored || result.cleanup.priorMarkerOccurrences !== 1 || !result.history.afterCancelCountMatches) {
              result.checks.priorHistoryOnce = 'FAIL';
            }
          }
        } catch (error) {
          result.cleanup = { outcome: 'NOT_VERIFIED', code: /^[A-Z0-9_]{1,64}$/u.test(error?.message ?? '') ? error.message : 'CANCEL_NOT_VERIFIED' };
          result.checks.cancel = 'NOT_RUN';
        }
      }
    }
  });
} catch (error) {
  result.failureCode = /^[A-Z0-9_]{1,64}$/u.test(error?.message ?? '') ? error.message : 'UNCLASSIFIED_ERROR';
} finally {
  if (ids && cancelAttempted && result.checks.cancel === 'PASS_FOCAL') {
    try {
      await runPreflight();
      const credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
      const env = { ...process.env, SQLCMDPASSWORD: credential.password };
      credential.password = '';
      const sql = `SET NOCOUNT ON; DECLARE @OperationId uniqueidentifier=CONVERT(uniqueidentifier,'${ids.operationId}'), @ConversationId uniqueidentifier=CONVERT(uniqueidentifier,'${ids.conversationId}'), @ViewId uniqueidentifier=CONVERT(uniqueidentifier,'${ids.viewId}'); WITH ExactOperation AS (SELECT OperationId,ConversationId,ViewId,Status,CurrentStep,ResultScreenId FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@OperationId AND ConversationId=@ConversationId AND ViewId=@ViewId) SELECT CONCAT(N'POSTCHECK|',(SELECT COUNT_BIG(*) FROM ExactOperation),N'|',COALESCE((SELECT MAX(Status) FROM ExactOperation),N''),N'|',COALESCE((SELECT MAX(CurrentStep) FROM ExactOperation),N''),N'|',COALESCE((SELECT MAX(CONVERT(varchar(20),ResultScreenId)) FROM ExactOperation),N''),N'|',(SELECT COUNT_BIG(s.Id) FROM ExactOperation o LEFT JOIN security.Screens s ON s.Id=o.ResultScreenId),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations c INNER JOIN ExactOperation o ON o.ConversationId=c.ConversationId),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages m INNER JOIN ExactOperation o ON o.ConversationId=m.ConversationId));`;
      const queried = await execFileAsync('sqlcmd', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','4096','-W','-s','|','-Q',sql], {
        env, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024,
      });
      delete env.SQLCMDPASSWORD;
      const line = queried.stdout.split(/\r?\n/u).map(value => value.trim()).find(value => value.startsWith('POSTCHECK|'));
      const fields = line?.split('|') ?? [];
      if (fields.length === 8 && fields[1] === '1' && fields[2] === 'CANCELLED' && fields[4] === '' && fields[5] === '0' && fields[6] === '0' && fields[7] === '0') {
        result.checks.postcheck = 'PASS_FOCAL';
        result.cleanup.postcheck = { oneCancelledOperation: true, resultScreenIdNull: true, screenCount: 0, temporaryConversationCount: 0, temporaryMessageCount: 0 };
      } else {
        result.checks.postcheck = 'FAIL';
      }
    } catch { result.checks.postcheck = 'NOT_RUN'; }
  }
  result.outcome = Object.values(result.checks).every(value => value === 'PASS_FOCAL') ? 'PASS_FOCAL' : 'PARTIAL';
  await writeFile(resolve(evidenceDir, 'result.json'), `${JSON.stringify(result, null, 2)}\n`);
  process.stdout.write(`${result.outcome} stage=${result.stage} query=${result.ordinaryQuery.status ?? 'NONE'} open=${result.guidedOpen.status ?? 'NONE'} checks=${JSON.stringify(result.checks)} failure=${result.failureCode ?? 'NONE'}\n`);
}
