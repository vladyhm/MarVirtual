import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFileAsync = promisify(execFile);
const dir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T022-AC010-06-20261211');
const api = '/api/RAG-MarVirtual';
const screen = `${api}/screen-registration/v1`;
const allowedEndpoints = [
  `POST ${api}/chat`, `POST ${api}/conversations/list`,
  `POST ${api}/application-selector/v1/search`,
  `POST ${screen}/open`, `POST ${screen}/capture`, `POST ${screen}/cancel`,
];
const guid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
const pathOf = request => { try { return new URL(request.url()).pathname.toLowerCase(); } catch { return ''; } };
const waitResp = (page, endpoint) => page.waitForResponse(r => r.request().method() === 'POST' && pathOf(r.request()) === `${api}${endpoint}`.toLowerCase(), { timeout: 30000 });
const preflight = async () => {
  const { stdout } = await execFileAsync('node', [resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs')], { windowsHide: true, encoding: 'utf8', timeout: 45000 });
  if (!stdout.trim().split(/\r?\n/u).includes('SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0')) throw new Error('PREFLIGHT_FAILED');
};
const postcheck = async ids => {
  await preflight();
  const credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
  const env = { ...process.env, SQLCMDPASSWORD: credential.password }; credential.password = '';
  try {
    const sql = `SET NOCOUNT ON; DECLARE @O uniqueidentifier='${ids.operationId}',@C uniqueidentifier='${ids.conversationId}',@V uniqueidentifier='${ids.viewId}'; WITH X AS(SELECT OperationId,ConversationId,ViewId,Status,ResultScreenId FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@O AND ConversationId=@C AND ViewId=@V) SELECT CONCAT(N'POSTCHECK|',(SELECT COUNT_BIG(*) FROM X),N'|',COALESCE((SELECT MAX(Status) FROM X),N''),N'|',COALESCE((SELECT MAX(CONVERT(varchar(20),ResultScreenId)) FROM X),N''),N'|',(SELECT COUNT_BIG(s.Id) FROM X LEFT JOIN security.Screens s ON s.Id=X.ResultScreenId),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations c JOIN X ON X.ConversationId=c.ConversationId),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages m JOIN X ON X.ConversationId=m.ConversationId));`;
    const { stdout } = await execFileAsync('sqlcmd', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','4096','-W','-s','|','-Q',sql], { env, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024 });
    const fields = stdout.split(/\r?\n/u).map(s => s.trim()).find(s => s.startsWith('POSTCHECK|'))?.split('|') ?? [];
    return fields.length === 7 && fields[1] === '1' && fields[2] === 'CANCELLED' && fields[3] === '' && fields[4] === '0' && fields[5] === '0' && fields[6] === '0';
  } finally { delete env.SQLCMDPASSWORD; }
};

const result = {
  task: 'T022 / AC-010-06 — Cancel solo en REVIEW', observedAt: new Date().toISOString(),
  viewport: { width: 1440, height: 900 }, browser: null, outcome: 'PARTIAL',
  stage: 'NOT_STARTED', preflight: 'NOT_RUN', chatStatus: null, listStatus: null,
  historyBeforeOpen: null, openStatus: null, searchStatus: null, captureStatuses: [],
  targetReached: false, summaryMatches: null, markerAfterCancel: null, transcriptRestored: null,
  cancelStatus: null, cancelState: null, operationIdMatch: null, postcheck: 'NOT_RUN', noConfirm: true, errorCode: null,
};

let ids;
let cancelWasAttempted = false;
try {
  await preflight(); result.preflight = 'PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0';
  const marker = `T022-REVIEW-${randomUUID().slice(0, 8)}`;
  const code = `T022R${randomUUID().replaceAll('-', '').slice(0, 18)}`;
  const route = `/qa/t022/review/${randomUUID()}`;
  const title = `Prueba T022 REVIEW Ñandú`;
  let beforeTexts;
  await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints }, async (page, session) => {
    try {
    result.browser = session.browserVersion ?? null;
    await page.setViewportSize(result.viewport);
    result.stage = 'HISTORY_PRECONDITION';
    await page.getByRole('button', { name: 'Dar de alta una pantalla', exact: true }).waitFor({ state: 'visible', timeout: 20000 });
    await page.waitForFunction(() => !document.querySelector('.ai-history-card .ai-conversation [role="status"]')?.textContent?.includes('Cargando conversaciones'), null, { timeout: 20000 });
    const markerQuery = `${marker}: ¿Qué información hay sobre pantallas de acceso?`;
    const input = page.locator('.ai-main-card input[name="question"]');
    const before = await page.locator('.ai-main-card .ai-chat .ai-msg').allInnerTexts();
    await input.fill(markerQuery);
    const chatPromise = waitResp(page, '/chat');
    const listPromise = waitResp(page, '/conversations/list');
    await page.getByRole('button', { name: 'Enviar consulta', exact: true }).click();
    const chat = await chatPromise; result.chatStatus = chat.status();
    if (!chat.ok()) throw new Error('CHAT_FAILED');
    const chatData = await chat.json(); const priorId = chatData?.conversationId;
    if (!guid(priorId) || typeof chatData?.answer !== 'string' || !chatData.answer.trim()) throw new Error('CHAT_SHAPE_INVALID');
    const list = await listPromise; result.listStatus = list.status();
    if (!list.ok()) throw new Error('HISTORY_LIST_FAILED');
    const items = await list.json();
    if (!Array.isArray(items)) throw new Error('HISTORY_LIST_SHAPE_INVALID');
    await page.waitForFunction(() => !document.querySelector('.ai-history-card .ai-conversation [role="status"]')?.textContent?.includes('Cargando conversaciones'), null, { timeout: 20000 });
    const matching = items.filter(item => item?.conversationId?.toLowerCase() === priorId.toLowerCase());
    const titled = items.filter(item => typeof item?.title === 'string' && item.title.includes(marker));
    const rows = await page.locator('.ai-history-card .ai-conversation [role="listitem"]').allInnerTexts();
    const visibleRows = rows.filter(s => s.includes(marker)).length;
    const currentTexts = await page.locator('.ai-main-card .ai-chat .ai-msg').allInnerTexts();
    const markerInChat = (await page.locator('.ai-main-card .ai-chat .ai-msg:not(.ai-assistant-message)').allInnerTexts()).reduce((n,s) => n+s.split(marker).length-1,0);
    if (matching.length !== 1 || titled.length !== 1 || visibleRows !== 1 || markerInChat !== 1 || currentTexts.length !== before.length+2) throw new Error('HISTORY_PRECONDITION_FAILED');
    beforeTexts = currentTexts;
    result.historyBeforeOpen = { loaderHidden: true, conversationCount: matching.length, markerTitleCount: titled.length, markerVisibleRows: visibleRows, markerMessages: markerInChat };

    result.stage = 'OPEN';
    const openPromise = waitResp(page, '/screen-registration/v1/open');
    await page.getByRole('button', { name: 'Dar de alta una pantalla', exact: true }).click();
    const open = await openPromise; result.openStatus = open.status();
    if (!open.ok()) throw new Error('OPEN_FAILED');
    const opened = await open.json();
    if (opened?.status !== 'PENDING' || !guid(opened?.operationId) || !guid(opened?.conversationId) || !guid(opened?.viewId)) throw new Error('OPEN_SHAPE_INVALID');
    ids = { operationId: opened.operationId, conversationId: opened.conversationId, viewId: opened.viewId };

    result.stage = 'SELECT_APPLICATION';
    const searchPromise = waitResp(page, '/application-selector/v1/search');
    await input.fill('HINEBA'); await page.getByRole('button', { name: 'Buscar aplicación', exact: true }).click();
    const search = await searchPromise; result.searchStatus = search.status();
    if (!search.ok()) throw new Error('SEARCH_FAILED');
    const data = await search.json();
    const hits = Array.isArray(data?.items) ? data.items.filter(x => x?.name === 'HINEBA' && x?.code === 'HINEBA' && guid(x?.applicationId)) : [];
    if (hits.length !== 1) throw new Error('SELECTOR_NOT_UNIQUE');
    const selectPromise = waitResp(page, '/screen-registration/v1/capture');
    await page.getByRole('button', { name: 'HINEBA (HINEBA)', exact: true }).click();
    const selected = await selectPromise; result.captureStatuses.push(selected.status());
    if (!selected.ok() || (await selected.json()).currentStep !== 'CODE') throw new Error('APPLICATION_SELECT_FAILED');

    const capture = async (value, next) => {
      const promise = waitResp(page, '/screen-registration/v1/capture');
      await input.fill(value); await page.getByRole('button', { name: 'Capturar dato de pantalla', exact: true }).click();
      const response = await promise; result.captureStatuses.push(response.status());
      if (!response.ok() || (await response.json()).currentStep !== next) throw new Error(`CAPTURE_${next}_FAILED`);
    };
    await capture(code, 'ROUTE'); await capture(route, 'TITLE_OPTIONAL'); await capture(title, 'SORT_ORDER_OPTIONAL');
    const omitPromise = waitResp(page, '/screen-registration/v1/capture');
    await page.getByRole('button', { name: 'Omitir orden', exact: true }).click();
    const omitted = await omitPromise; result.captureStatuses.push(omitted.status());
    if (!omitted.ok() || (await omitted.json()).currentStep !== 'REVIEW') throw new Error('REVIEW_NOT_REACHED');
    const summary = await page.getByRole('region', { name: 'Resumen de pantalla' }).innerText();
    result.summaryMatches = summary.includes('HINEBA') && summary.includes(code) && summary.includes(route) && summary.includes(title);
    if (!result.summaryMatches) throw new Error('REVIEW_SUMMARY_MISMATCH');
    result.targetReached = true; result.stage = 'REVIEW_CANCEL';

    cancelWasAttempted = true;
    const cancelPromise = waitResp(page, '/screen-registration/v1/cancel');
    await page.getByRole('button', { name: 'Cancelar', exact: true }).click({ timeout: 10000 });
    const cancel = await cancelPromise; result.cancelStatus = cancel.status();
    if (!cancel.ok()) throw new Error('CANCEL_FAILED');
    const cancelled = await cancel.json(); result.cancelState = cancelled?.status ?? null;
    result.operationIdMatch = cancelled?.operationId?.toLowerCase() === ids.operationId.toLowerCase();
    if (result.cancelState !== 'CANCELLED' || !result.operationIdMatch) throw new Error('CANCEL_CORRELATION_FAILED');

    const headerGoneAndMarkerPresent = await page.waitForFunction(mark => {
      const headerText = [...document.querySelectorAll('.ai-history-card h2')].map(e => e.textContent ?? '').join(' ');
      const messages = [...document.querySelectorAll('.ai-main-card .ai-chat .ai-msg:not(.ai-assistant-message)')].map(e => e.textContent ?? '');
      return !headerText.includes('Capturando pantallas') && messages.some(t => t.includes(mark));
    }, marker, { timeout: 15000 }).then(() => true).catch(() => false);
    if (headerGoneAndMarkerPresent) {
      const texts = await page.locator('.ai-main-card .ai-chat .ai-msg').allInnerTexts();
      const userTexts = await page.locator('.ai-main-card .ai-chat .ai-msg:not(.ai-assistant-message)').allInnerTexts();
      result.markerAfterCancel = userTexts.reduce((n,s) => n+s.split(marker).length-1,0);
      result.transcriptRestored = JSON.stringify(texts) === JSON.stringify(beforeTexts);
    }
    } catch (error) {
      // If Open succeeded but the target/summary failed, cancel this exact
      // in-memory operation once while the runLocalQaCase browser is active.
      if (ids && !cancelWasAttempted) {
        cancelWasAttempted = true;
        const cancelPromise = waitResp(page, '/screen-registration/v1/cancel');
        await page.getByRole('button', { name: 'Cancelar', exact: true }).click({ timeout: 10000 });
        const cancel = await cancelPromise; result.cancelStatus = cancel.status();
        if (cancel.ok()) {
          const cancelled = await cancel.json(); result.cancelState = cancelled?.status ?? null;
          result.operationIdMatch = cancelled?.operationId?.toLowerCase() === ids.operationId.toLowerCase();
        }
      }
      throw error;
    }
  });
} catch (error) {
  result.errorCode = /^[A-Z0-9_]{1,64}$/u.test(error?.message ?? '') ? error.message : 'SCENARIO_FAILED';
}

if (ids && cancelWasAttempted) {
  try { result.postcheck = await postcheck(ids) ? 'PASS_FOCAL' : 'FAIL'; }
  catch (error) { result.postcheck = 'NOT_RUN'; result.errorCode ??= /^[A-Z0-9_]{1,64}$/u.test(error?.message ?? '') ? error.message : 'POSTCHECK_FAILED'; }
}
result.outcome = result.targetReached && result.cancelState === 'CANCELLED' && result.operationIdMatch === true && result.postcheck === 'PASS_FOCAL' && result.markerAfterCancel === 1 && result.transcriptRestored === true ? 'PASS_FOCAL' : 'PARTIAL';
await mkdir(dir, { recursive: true });
await writeFile(resolve(dir, 'review-only-v2-result.json'), `${JSON.stringify(result, null, 2)}\n`);
process.stdout.write(`${result.outcome} stage=${result.stage} cancel=${result.cancelState ?? 'NONE'} postcheck=${result.postcheck} markerAfter=${result.markerAfterCancel ?? 'NOT_RUN'} transcript=${result.transcriptRestored ?? 'NOT_RUN'} error=${result.errorCode ?? 'NONE'}\n`);
