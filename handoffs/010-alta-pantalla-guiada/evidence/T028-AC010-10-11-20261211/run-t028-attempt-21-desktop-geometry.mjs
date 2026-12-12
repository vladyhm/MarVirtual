import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFileAsync = promisify(execFile);
const evidenceDir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T028-AC010-10-11-20261211');
const apiBase = '/api/RAG-MarVirtual';
const endpoints = [
  `POST ${apiBase}/application-selector/v1/search`,
  ...['open', 'capture', 'cancel'].map(action => `POST ${apiBase}/screen-registration/v1/${action}`),
];
const searchPath = `${apiBase}/application-selector/v1/search`.toLowerCase();
const isSearch = request => {
  try {
    const url = new URL(request.url());
    return request.method() === 'POST' && url.pathname.toLowerCase() === searchPath;
  } catch { return false; }
};
const validGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
const operation = {
  code: `T028${randomUUID().replaceAll('-', '').slice(0, 30)}`,
  route: `/qa/${randomUUID()}/${'segment/'.repeat(18)}`,
  title: 'Pantalla Ñandú á · navegación',
};
const viewport = { width: 1440, height: 900 };
const viewports = [viewport];
const apiStatus = {};
const result = {
  case: 'T028 / AC-010-10/11 attempt-21 desktop geometry after column constraint',
  browser: null,
  viewports,
  selector: { itemCount: null, exactNameCodeCount: null, applicationIdPresent: null, applicationIdType: null, applicationIdGuidValid: null },
  checks: { unicode: 'NOT_RUN', autoscroll: 'NOT_RUN', composer: 'NOT_RUN', cancel: 'NOT_RUN', postcheck: 'NOT_RUN' },
  scroll: [],
  apiStatus,
  cleanup: null,
  failureCode: null,
  stage: 'SETUP',
};
let page;
let ids;
let cancelAttempted = false;
const responseFor = action => page.waitForResponse(response => {
  const url = new URL(response.url());
  return response.request().method() === 'POST' && url.pathname.toLowerCase() === `${apiBase}/screen-registration/v1/${action}`.toLowerCase();
}, { timeout: 25000 });
const settle = async () => {
  await page.evaluate(() => new Promise(resolveFrame => requestAnimationFrame(() => requestAnimationFrame(resolveFrame))));
  await new Promise(resolveDelay => setTimeout(resolveDelay, 100));
};
const assertCleanUnicode = async () => {
  const text = await page.locator('.ai-main-card .ai-chat').innerText();
  if (/\uFFFD|Ã.|Â./u.test(text)) throw new Error('UNICODE_MOJIBAKE');
  return text;
};
async function measureCurrent(event) {
  await settle();
  const viewport = page.viewportSize() ?? { width: 0, height: 0 };
  const metrics = await page.evaluate(() => {
    const chat = document.querySelector('.ai-main-card .ai-chat');
    const messages = chat?.querySelectorAll('.ai-msg') ?? [];
    const last = messages.item(messages.length - 1);
    const composer = document.querySelector('.ai-main-card input[name="question"]');
    const chatRect = chat?.getBoundingClientRect();
    const lastRect = last?.getBoundingClientRect();
    const composerRect = composer?.getBoundingClientRect();
    const card = document.querySelector('.ai-main-card');
    const header = card?.querySelector(':scope > .card-header');
    const footer = card?.querySelector(':scope > .card-footer');
    const form = footer?.querySelector('form');
    const workspace = document.querySelector('.workspace');
    const assistantRow = workspace?.querySelector(':scope > .row[aria-label="Asistente MarVirtualAI"]');
    const mainColumn = assistantRow?.querySelector(':scope > div');
    const summarize = element => {
      if (!element) return null;
      const rect = element.getBoundingClientRect();
      return {
        rect: { top: rect.top, bottom: rect.bottom, height: rect.height, left: rect.left, right: rect.right, width: rect.width },
        clientHeight: element.clientHeight, scrollHeight: element.scrollHeight, scrollTop: element.scrollTop,
        overflowY: getComputedStyle(element).overflowY,
      };
    };
    return {
      atBottom: !!chat && chat.scrollHeight - chat.clientHeight - chat.scrollTop <= 2,
      hasOverflow: !!chat && chat.scrollHeight > chat.clientHeight + 1,
      lastMessageVisible: !!lastRect && !!chatRect && lastRect.bottom <= chatRect.bottom + 1 && lastRect.bottom >= chatRect.top,
      composerVisible: !!composerRect && composerRect.width > 0 && composerRect.height > 0 && composerRect.bottom > 0 && composerRect.top < innerHeight,
      composerEnabled: !!composer && !composer.disabled,
      pageScrollY: window.scrollY,
      geometry: {
        window: { innerWidth, innerHeight, pageScrollY: window.scrollY },
        workspace: summarize(workspace), assistantRow: summarize(assistantRow), mainColumn: summarize(mainColumn),
        card: summarize(card), header: summarize(header), chat: summarize(chat), footer: summarize(footer),
        form: summarize(form), composer: summarize(composer),
      },
    };
  });
  result.scroll.push({ event, viewport, ...metrics });
  return metrics;
}
async function capture(value, name) {
  await settle();
  const promise = responseFor('capture');
  await page.locator('input[name="question"]').fill(value);
  await page.getByRole('button', { name: 'Capturar dato de pantalla' }).click();
  const response = await promise;
  apiStatus[`capture_${name}`] = response.status();
  if (!response.ok()) throw new Error(`CAPTURE_${name}_HTTP_${response.status()}`);
  const body = await response.json();
  if (body?.status !== 'PENDING') throw new Error(`CAPTURE_${name}_STATE`);
  const transcript = await assertCleanUnicode();
  if (!transcript.includes(value)) throw new Error(`CAPTURE_${name}_TEXT_MISSING`);
  const metrics = await measureCurrent(`CAPTURE_${name}`);
  if (!metrics.atBottom || !metrics.lastMessageVisible || !metrics.composerVisible || !metrics.composerEnabled || metrics.pageScrollY !== 0) {
    throw new Error(`AUTOSCROLL_${name}_FAIL`);
  }
}

await mkdir(evidenceDir, { recursive: true });
try {
  await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints: endpoints }, async (activePage, session) => {
    page = activePage;
    result.browser = session.browserVersion ?? null;
    try {
      result.stage = 'OPEN';
      await page.setViewportSize(viewport);
      await page.getByRole('button', { name: 'Dar de alta una pantalla' }).waitFor({ state: 'visible', timeout: 20000 });
      const openPromise = responseFor('open');
      await page.getByRole('button', { name: 'Dar de alta una pantalla' }).click();
      const open = await openPromise;
      apiStatus.open = open.status();
      if (!open.ok()) throw new Error(`OPEN_HTTP_${open.status()}`);
      const opened = await open.json();
      const openBody = open.request().postDataJSON();
      ids = { operationId: opened?.operationId, conversationId: opened?.conversationId, viewId: opened?.viewId };
      if (![ids.operationId, ids.conversationId, ids.viewId, openBody?.creationRequestId].every(validGuid) || opened?.status !== 'PENDING') throw new Error('OPEN_STATE_INVALID');
      await assertCleanUnicode();

      result.stage = 'SEARCH';
      const searchPromise = page.waitForResponse(response => isSearch(response.request()), { timeout: 25000 });
      await page.locator('input[name="question"]').fill('HINEBA');
      await page.getByRole('button', { name: 'Buscar aplicación' }).click();
      const search = await searchPromise;
      apiStatus.search = search.status();
      if (!search.ok()) throw new Error(`SEARCH_HTTP_${search.status()}`);
      const payload = await search.json();
      const items = Array.isArray(payload?.items) ? payload.items : [];
      const matching = items.filter(item => item && item.name === 'HINEBA' && item.code === 'HINEBA');
      result.selector.itemCount = items.length;
      result.selector.exactNameCodeCount = matching.length;
      const selectedItem = matching.find(item => validGuid(item.applicationId));
      result.selector.applicationIdPresent = matching.some(item => Object.prototype.hasOwnProperty.call(item, 'applicationId'));
      const type = matching.find(item => Object.prototype.hasOwnProperty.call(item, 'applicationId'))?.applicationId;
      const jsonType = type === null ? 'null' : Array.isArray(type) ? 'array' : typeof type;
      result.selector.applicationIdType = ['undefined','null','string','number','boolean','object','array'].includes(jsonType) ? jsonType : 'other';
      result.selector.applicationIdGuidValid = !!selectedItem;

      if (selectedItem) {
        result.stage = 'SELECT_APPLICATION';
        const option = page.getByRole('button', { name: 'HINEBA (HINEBA)', exact: true });
        await option.waitFor({ state: 'visible', timeout: 15000 });
        const selectPromise = responseFor('capture');
        await option.click();
        const selected = await selectPromise;
        apiStatus.selectApplication = selected.status();
        if (!selected.ok()) throw new Error(`APPLICATION_CAPTURE_HTTP_${selected.status()}`);
        const selectedBody = await selected.json();
        if (selectedBody?.status !== 'PENDING' || !validGuid(selectedBody?.targetApplicationId)) throw new Error('APPLICATION_CAPTURE_STATE');
        const selectedText = await assertCleanUnicode();
        if (!selectedText.includes('¿Cuál es el código de la pantalla?')) throw new Error('CODE_PROMPT_MISSING');
        const initialMetrics = await measureCurrent('APPLICATION_SELECTED_REPLY');
        if (!initialMetrics.atBottom || !initialMetrics.lastMessageVisible || initialMetrics.pageScrollY !== 0) throw new Error('AUTOSCROLL_APPLICATION_SELECTION_FAIL');
        await capture(operation.code, 'CODE');
        await capture(operation.route, 'ROUTE');
        await capture(operation.title, 'TITLE');
        result.checks.unicode = 'PASS_FOCAL';
        result.checks.autoscroll = result.scroll.length > 0 && result.scroll.every(m => m.atBottom && m.lastMessageVisible && m.pageScrollY === 0) && result.scroll.some(m => m.hasOverflow) ? 'PASS_FOCAL' : 'FAIL';
        if (result.checks.autoscroll !== 'PASS_FOCAL') throw new Error('AUTOSCROLL_OVERFLOW_NOT_DEMONSTRATED');
      }
    } finally {
      if (ids && !cancelAttempted) {
        cancelAttempted = true;
        try {
          result.stage = 'CANCEL';
          const cancelPromise = responseFor('cancel');
          await page.getByRole('button', { name: 'Cancelar', exact: true }).click({ timeout: 8000 });
          const cancel = await cancelPromise;
          apiStatus.cancel = cancel.status();
          if (!cancel.ok()) throw new Error(`CANCEL_HTTP_${cancel.status()}`);
          const cancelled = await cancel.json();
          result.cleanup = { status: cancelled?.status ?? null, operationIdMatch: cancelled?.operationId?.toLowerCase() === ids.operationId.toLowerCase() };
          result.checks.cancel = cancelled?.status === 'CANCELLED' && result.cleanup.operationIdMatch ? 'PASS_FOCAL' : 'FAIL';
        } catch (error) {
          result.cleanup = { outcome: 'NOT_VERIFIED', code: /^[A-Z0-9_]{1,48}$/u.test(error?.message ?? '') ? error.message : 'CANCEL_NOT_VERIFIED' };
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
      const preflight = await execFileAsync('node', [resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs')], { windowsHide: true, encoding: 'utf8', timeout: 45000 });
      const line = preflight.stdout.trim().split(/\r?\n/u).find(value => value.startsWith('SQL_PREFLIGHT='));
      if (line !== 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0') throw new Error('POSTCHECK_PREFLIGHT_FAILED');
      const credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
      const env = { ...process.env, SQLCMDPASSWORD: credential.password };
      credential.password = '';
      const sql = `SET NOCOUNT ON; DECLARE @OperationId uniqueidentifier=CONVERT(uniqueidentifier,'${ids.operationId}'), @ConversationId uniqueidentifier=CONVERT(uniqueidentifier,'${ids.conversationId}'), @ViewId uniqueidentifier=CONVERT(uniqueidentifier,'${ids.viewId}'); WITH ExactOperation AS (SELECT OperationId,ConversationId,ViewId,Status,CurrentStep,ResultScreenId FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@OperationId AND ConversationId=@ConversationId AND ViewId=@ViewId) SELECT CONCAT(N'POSTCHECK|',(SELECT COUNT_BIG(*) FROM ExactOperation),N'|',COALESCE((SELECT MAX(Status) FROM ExactOperation),N''),N'|',COALESCE((SELECT MAX(CurrentStep) FROM ExactOperation),N''),N'|',COALESCE((SELECT MAX(CONVERT(varchar(20),ResultScreenId)) FROM ExactOperation),N''),N'|',(SELECT COUNT_BIG(s.Id) FROM ExactOperation o LEFT JOIN security.Screens s ON s.Id=o.ResultScreenId),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations c INNER JOIN ExactOperation o ON o.ConversationId=c.ConversationId),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages m INNER JOIN ExactOperation o ON o.ConversationId=m.ConversationId));`;
      const queried = await execFileAsync('sqlcmd', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','4096','-W','-s','|','-Q',sql], { env, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024 });
      delete env.SQLCMDPASSWORD;
      const lineResult = queried.stdout.split(/\r?\n/u).map(value => value.trim()).find(value => value.startsWith('POSTCHECK|'));
      const fields = lineResult?.split('|') ?? [];
      if (fields.length !== 8 || fields[1] !== '1' || fields[2] !== 'CANCELLED' || fields[4] !== '' || fields[5] !== '0' || fields[6] !== '0' || fields[7] !== '0') {
        result.checks.postcheck = 'FAIL';
      } else {
        result.checks.postcheck = 'PASS_FOCAL';
        result.postcheckSummary = { oneCancelledOperation: true, screenCount: 0, conversationCount: 0, messageCount: 0 };
      }
    } catch { result.checks.postcheck = 'NOT_RUN'; }
  }
  result.checks.composer = result.scroll.length && result.scroll.every(m => m.composerVisible && m.composerEnabled) ? 'PASS_FOCAL' : result.scroll.length ? 'PARTIAL' : 'NOT_RUN';
  result.outcome = Object.values(result.checks).every(value => value === 'PASS_FOCAL') ? 'PASS_FOCAL' : 'PARTIAL';
  await writeFile(resolve(evidenceDir, 'attempt-21-desktop-result.json'), `${JSON.stringify(result, null, 2)}\n`);
  process.stdout.write(`${result.outcome} selector=${JSON.stringify(result.selector)} checks=${JSON.stringify(result.checks)} api=${JSON.stringify(apiStatus)} failure=${result.failureCode ?? 'NONE'}\n`);
}






