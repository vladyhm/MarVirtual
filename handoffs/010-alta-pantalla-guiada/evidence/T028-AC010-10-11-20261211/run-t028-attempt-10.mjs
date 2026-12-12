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
const matchesSearchRequest = request => {
  try {
    const url = new URL(request.url());
    return request.method() === 'POST' && url.pathname.toLowerCase() === searchPath;
  } catch {
    return false;
  }
};
const operation = {
  code: `T028${randomUUID().replaceAll('-', '').slice(0, 30)}`,
  route: `/qa/${randomUUID()}/${'segment/'.repeat(18)}`,
  title: `¿Pantalla Ñandú á · título de navegación?`,
};
const scenarioMode = 'dual';
const targetViewport = { width: 1440, height: 900 };
const expectedPrompts = [
  '¿En qué aplicación?',
  '¿Cuál es el código de la pantalla?',
  '¿Cuál es la ruta de la pantalla?',
  '¿Qué título tendrá la pantalla?',
];
const result = {
  case: 'T028 / AC-010-10/11',
  browser: null,
  viewports: [{ width: 1440, height: 900 }, { width: 390, height: 844 }],
  login: null,
  phases: [],
  messages: [],
  screenshots: [],
  checks: { unicode: 'NOT_RUN', autoscroll: 'NOT_RUN', composer: 'NOT_RUN', cancel: 'NOT_RUN', postcheck: 'NOT_RUN' },
  cleanup: null,
  failure: null,
  currentStage: 'SETUP',
  failureStage: null,
  failureCode: null,
  httpStatuses: {},
  searchNetwork: { requestCount: 0, responseStatuses: [], failureCodes: [] },
  searchItems: null,
};
let ids = null;
let cancelAttempted = false;

const validGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(value);
const sanitizedGuid = value => validGuid(value) ? `${value.slice(0, 8)}-…-${value.slice(-12)}` : null;
const responseFor = (page, action) => page.waitForResponse(response => {
  const url = new URL(response.url());
  return response.request().method() === 'POST' &&
    url.pathname.toLowerCase() === `${apiBase}/screen-registration/v1/${action}`.toLowerCase();
}, { timeout: 25000 });

async function settle() {
  await pageFrame();
  await pageFrame();
  await new Promise(resolveDelay => setTimeout(resolveDelay, 80));
}
async function pageFrame() {
  await page.evaluate(() => new Promise(resolveFrame => requestAnimationFrame(() => resolveFrame())));
}
async function measure(viewport, eventName) {
  await page.setViewportSize(viewport);
  await settle();
  const metrics = await page.evaluate(() => {
    const chat = document.querySelector('.ai-main-card .ai-chat');
    const allMessages = chat ? [...chat.querySelectorAll('.ai-msg')] : [];
    const last = allMessages.at(-1);
    const composer = document.querySelector('.ai-main-card input[name="question"]');
    const chatRect = chat?.getBoundingClientRect();
    const lastRect = last?.getBoundingClientRect();
    const composerRect = composer?.getBoundingClientRect();
    const text = last?.innerText ?? '';
    return {
      scrollTop: chat?.scrollTop ?? null,
      scrollHeight: chat?.scrollHeight ?? null,
      clientHeight: chat?.clientHeight ?? null,
      hasOverflow: !!chat && chat.scrollHeight > chat.clientHeight + 1,
      atBottom: !!chat && chat.scrollHeight - chat.clientHeight - chat.scrollTop <= 2,
      lastMessageVisible: !!lastRect && !!chatRect && lastRect.bottom <= chatRect.bottom + 1 && lastRect.bottom >= chatRect.top,
      composerVisible: !!composerRect && composerRect.width > 0 && composerRect.height > 0 && composerRect.bottom > 0 && composerRect.top < innerHeight,
      composerEnabled: !!composer && !composer.disabled,
      pageScrollY: window.scrollY,
      chatRect: chatRect ? { top: chatRect.top, bottom: chatRect.bottom } : null,
      composerRect: composerRect ? { top: composerRect.top, bottom: composerRect.bottom } : null,
    };
  });
  const record = { event: eventName, viewport, ...metrics };
  result.messages.push(record);
  if ((eventName.startsWith('CAPTURE_') || eventName === 'APPLICATION_SELECTED_REPLY') && (!metrics.atBottom || !metrics.lastMessageVisible)) result.checks.autoscroll = 'FAIL';
  if (!metrics.composerVisible || !metrics.composerEnabled) {
    result.checks.composer = 'FAIL';
    throw new Error(`SCROLL_OR_COMPOSER_FAIL_${eventName}_${viewport.width}`);
  }
  if (metrics.pageScrollY !== 0) result.checks.autoscroll = 'FAIL';
  if (eventName !== 'APPLICATION_SEARCH_REPLY') {
    const screenshotName = `${scenarioMode}-${eventName}-${viewport.width}x${viewport.height}.png`;
    await page.locator('.ai-main-card').screenshot({ path: resolve(evidenceDir, `attempt-10-${screenshotName}`) });
    result.screenshots.push(screenshotName);
  }
  return metrics;
}
async function measureBoth(eventName) {
  let latest;
  for (const viewport of result.viewports) latest = await measure(viewport, eventName);
  return latest;
}
function checkText(text, label) {
  const damaged = /\uFFFD|Ã.|Â./u.test(text);
  if (damaged) throw new Error(`UNICODE_MOJIBAKE_${label}`);
}
async function sendCapture(value, stepName, screenshotName = null) {
  const responsePromise = responseFor(page, 'capture');
  await page.locator('input[name="question"]').fill(value);
  await page.getByRole('button', { name: 'Capturar dato de pantalla' }).click();
  const response = await responsePromise;
  const status = response.status();
  if (!response.ok()) throw new Error(`CAPTURE_${stepName}_HTTP_${status}`);
  const body = await response.json();
  if (body?.status !== 'PENDING') throw new Error(`CAPTURE_${stepName}_STATE_INVALID`);
  const text = await page.locator('.ai-main-card .ai-chat').innerText();
  checkText(text, stepName);
  const metrics = await measureBoth(stepName);
  result.phases.push(`CAPTURE_${stepName}_HTTP_${status}`);
  if (screenshotName) {
    for (const viewport of result.viewports) {
      await page.setViewportSize(viewport);
      await settle();
      const path = resolve(evidenceDir, `attempt-10-${scenarioMode}-${screenshotName}-${viewport.width}x${viewport.height}.png`);
      await page.locator('.ai-main-card').screenshot({ path });
      result.screenshots.push(`${screenshotName}-${viewport.width}x${viewport.height}.png`);
    }
  }
  return { body, metrics };
}

await mkdir(evidenceDir, { recursive: true });
let page;
try {
  await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints: endpoints }, async (activePage, session) => {
    page = activePage;
    page.on('request', request => {
      if (matchesSearchRequest(request)) result.searchNetwork.requestCount += 1;
    });
    page.on('response', response => {
      if (matchesSearchRequest(response.request())) result.searchNetwork.responseStatuses.push(response.status());
    });
    page.on('requestfailed', request => {
      if (!matchesSearchRequest(request)) return;
      const failure = request.failure()?.errorText ?? '';
      const match = /^net::ERR_([A-Z0-9_]+)$/u.exec(failure);
      result.searchNetwork.failureCodes.push(match ? `ERR_${match[1]}` : 'REQUEST_FAILED');
    });
    result.browser = session.browserVersion ?? null;
    result.login = { status: session.loginStatus ?? null, authorization: session.authorization ?? null, routePath: session.routePath ?? null };
    try {
    await page.setViewportSize(targetViewport);
    result.currentStage = 'WAIT_START_SCREEN_BUTTON';
    await page.getByRole('button', { name: 'Dar de alta una pantalla' }).waitFor({ state: 'visible', timeout: 20000 });

    result.currentStage = 'WAIT_OPEN_RESPONSE';
    const openPromise = responseFor(page, 'open');
    await page.getByRole('button', { name: 'Dar de alta una pantalla' }).click();
    const openResponse = await openPromise;
    result.httpStatuses.open = openResponse.status();
    result.currentStage = 'OPEN_RESPONSE_RECEIVED';
    const openRequest = openResponse.request();
    if (!openResponse.ok() || !openRequest) throw new Error(`OPEN_HTTP_${openResponse.status()}_UNCORRELATED`);
    const opened = await openResponse.json();
    const requestBody = openRequest.postDataJSON();
    ids = {
      creationRequestId: requestBody?.creationRequestId,
      operationId: opened?.operationId,
      conversationId: opened?.conversationId,
      viewId: opened?.viewId,
    };
    if (!Object.values(ids).every(validGuid) || opened?.status !== 'PENDING') throw new Error('OPEN_IDS_OR_STATE_INVALID');
    result.phases.push('OPEN_PENDING');
    let text = await page.locator('.ai-main-card .ai-chat').innerText();
    if (!text.includes('¿En qué aplicación?')) throw new Error('INITIAL_SPANISH_PROMPT_MISSING');
    checkText(text, 'OPEN');
    await measureBoth('OPEN_INITIAL_PROMPT');

    result.currentStage = 'WAIT_APPLICATION_SEARCH_RESPONSE';
    const searchPromise = page.waitForResponse(response => {
      const url = new URL(response.url());
      return response.request().method() === 'POST' && url.pathname.toLowerCase() === `${apiBase}/application-selector/v1/search`.toLowerCase();
    }, { timeout: 25000 });
    await page.locator('input[name="question"]').fill('HINEBA');
    await page.getByRole('button', { name: 'Buscar aplicación' }).click();
    const searchResponse = await searchPromise;
    result.httpStatuses.applicationSearch = searchResponse.status();
    result.currentStage = 'APPLICATION_SEARCH_RESPONSE_RECEIVED';
    if (!searchResponse.ok()) throw new Error(`SEARCH_HTTP_${searchResponse.status()}`);
    result.searchItems = await (async () => {
      const payload = await searchResponse.json();
      const rawItems = payload?.items;
      const items = Array.isArray(rawItems) ? rawItems : null;
      const isValidOption = item => item && validGuid(item.applicationId) && typeof item.name === 'string' && typeof item.code === 'string';
      return {
        type: Array.isArray(rawItems) ? 'array' : rawItems === null ? 'null' : typeof rawItems,
        count: items?.length ?? null,
        hasValidGuidNameCodeItem: items?.some(isValidOption) ?? false,
        hasExactNameCodeMatch: items?.some(item => item && item.name === 'HINEBA' && item.code === 'HINEBA') ?? false,
        hasExactNameCodeMatchWithValidGuid: items?.some(item => isValidOption(item) && item.name === 'HINEBA' && item.code === 'HINEBA') ?? false,
      };
    })();
    if (!result.searchItems.hasExactNameCodeMatchWithValidGuid) throw new Error('SEARCH_NO_VALID_HINEBA_MATCH');
    text = await page.locator('.ai-main-card .ai-chat').innerText();
    checkText(text, 'APPLICATION_SEARCH');
    await measureBoth('APPLICATION_SEARCH_REPLY');

    const application = page.getByRole('button', { name: 'HINEBA (HINEBA)', exact: true });
    result.currentStage = 'WAIT_APPLICATION_OPTION';
    await application.waitFor({ state: 'visible', timeout: 15000 });
    result.currentStage = 'WAIT_APPLICATION_CAPTURE_RESPONSE';
    const selectPromise = responseFor(page, 'capture');
    await application.click();
    const selectResponse = await selectPromise;
    result.httpStatuses.applicationCapture = selectResponse.status();
    result.currentStage = 'APPLICATION_CAPTURE_RESPONSE_RECEIVED';
    if (!selectResponse.ok()) throw new Error(`APPLICATION_CAPTURE_HTTP_${selectResponse.status()}`);
    const selected = await selectResponse.json();
    if (selected?.status !== 'PENDING' || !validGuid(selected?.targetApplicationId)) throw new Error('APPLICATION_CAPTURE_INVALID');
    if (opened.targetApplicationId && selected.targetApplicationId.toLowerCase() !== opened.targetApplicationId.toLowerCase()) throw new Error('APPLICATION_ID_CHANGED');
    result.phases.push('APPLICATION_SELECTED');
    text = await page.locator('.ai-main-card .ai-chat').innerText();
    if (!text.includes('¿Cuál es el código de la pantalla?')) throw new Error('CODE_PROMPT_MISSING');
    checkText(text, 'APPLICATION_SELECTED');
    await measureBoth('APPLICATION_SELECTED_REPLY');

    await sendCapture(operation.code, 'CODE');
    await sendCapture(operation.route, 'ROUTE', 'after-long-route');
    await sendCapture(operation.title, 'TITLE', 'after-unicode-title');
    text = await page.locator('.ai-main-card .ai-chat').innerText();
    if (!text.includes(operation.title) || !expectedPrompts.every(prompt => text.includes(prompt))) throw new Error('UNICODE_TEXT_EXPECTATION_MISSING');
    result.checks.unicode = 'PASS_FOCAL';
    result.checks.autoscroll = result.messages.every(entry => entry.atBottom && entry.lastMessageVisible) && result.messages.some(entry => entry.hasOverflow)
      ? 'PASS_FOCAL' : 'FAIL';
    if (result.checks.autoscroll !== 'PASS_FOCAL') throw new Error('OVERFLOW_OR_BOTTOM_NOT_DEMONSTRATED');
    result.checks.composer = result.messages.every(entry => entry.composerVisible && entry.composerEnabled && entry.pageScrollY === 0)
      ? 'PASS_FOCAL' : 'FAIL';

    } finally {
      if (ids && !cancelAttempted) {
        cancelAttempted = true;
        try {
          const cancelPromise = responseFor(page, 'cancel');
          await page.getByRole('button', { name: 'Cancelar', exact: true }).click({ timeout: 8000 });
          const cancelResponse = await cancelPromise;
          if (!cancelResponse.ok()) throw new Error(`CANCEL_HTTP_${cancelResponse.status()}`);
          const cancelled = await cancelResponse.json();
          result.cleanup = { http: cancelResponse.status(), status: cancelled?.status ?? null, operationIdMatch: cancelled?.operationId?.toLowerCase() === ids.operationId.toLowerCase() };
          result.checks.cancel = cancelled?.status === 'CANCELLED' && result.cleanup.operationIdMatch ? 'PASS_FOCAL' : 'FAIL';
          if (result.checks.cancel !== 'PASS_FOCAL') throw new Error('CANCEL_RESULT_MISMATCH');
          result.phases.push('CANCELLED');
        } catch (cancelError) {
          result.cleanup = { outcome: 'AMBIGUOUS_OR_NOT_SENT', code: typeof cancelError?.code === 'string' && /^[A-Z0-9_]{1,32}$/u.test(cancelError.code) ? cancelError.code : 'CANCEL_NOT_VERIFIED' };
          result.checks.cancel = 'NOT_RUN';
        }
      }
    }
  });
} catch (error) {
  result.failure = String(error?.message ?? 'UNSPECIFIED').replace(/[0-9a-f]{8}-[0-9a-f-]{27,}/giu, '[GUID]').slice(0, 180);
  result.failureStage = result.currentStage;
  result.failureCode = /waitForResponse: Timeout/iu.test(result.failure) ? 'WAIT_RESPONSE_TIMEOUT' : result.failure === 'SEARCH_NO_VALID_HINEBA_MATCH' ? 'NO_VALID_HINEBA_ITEM' : 'UNCLASSIFIED_ERROR';
  if (error?.result && typeof error.result === 'object') result.sessionFailure = error.result;
} finally {
  if (ids && cancelAttempted && result.checks.cancel === 'PASS_FOCAL') {
    try {
      const preflight = await execFileAsync('node', [resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs')], { windowsHide: true, encoding: 'utf8', timeout: 45000 });
      result.postcheckPreflight = preflight.stdout.trim().split(/\r?\n/u).find(line => line.startsWith('SQL_PREFLIGHT=')) ?? 'NO_SANITIZED_RESULT';
      if (result.postcheckPreflight !== 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0') throw new Error('POSTCHECK_PREFLIGHT_FAILED');
      const credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
      const env = { ...process.env, SQLCMDPASSWORD: credential.password };
      credential.password = '';
      const sql = `SET NOCOUNT ON; DECLARE @OperationId uniqueidentifier=CONVERT(uniqueidentifier,'${ids.operationId}'), @ConversationId uniqueidentifier=CONVERT(uniqueidentifier,'${ids.conversationId}'), @ViewId uniqueidentifier=CONVERT(uniqueidentifier,'${ids.viewId}'); WITH ExactOperation AS (SELECT OperationId,ConversationId,ViewId,Status,CurrentStep,ResultScreenId FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@OperationId AND ConversationId=@ConversationId AND ViewId=@ViewId) SELECT CONCAT(N'POSTCHECK|',(SELECT COUNT_BIG(*) FROM ExactOperation),N'|',COALESCE((SELECT MAX(Status) FROM ExactOperation),N''),N'|',COALESCE((SELECT MAX(CurrentStep) FROM ExactOperation),N''),N'|',COALESCE((SELECT MAX(CONVERT(varchar(20),ResultScreenId)) FROM ExactOperation),N''),N'|',(SELECT COUNT_BIG(s.Id) FROM ExactOperation o LEFT JOIN security.Screens s ON s.Id=o.ResultScreenId),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations c INNER JOIN ExactOperation o ON o.ConversationId=c.ConversationId),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages m INNER JOIN ExactOperation o ON o.ConversationId=m.ConversationId));`;
      const queried = await execFileAsync('sqlcmd', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','4096','-W','-s','|','-Q',sql], { env, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024 });
      delete env.SQLCMDPASSWORD;
      const line = queried.stdout.split(/\r?\n/u).map(value => value.trim()).find(value => value.startsWith('POSTCHECK|'));
      const fields = line?.split('|') ?? [];
      if (fields.length !== 8 || fields[1] !== '1' || !['CANCELLED','EXPIRED'].includes(fields[2]) || fields[4] !== '' || fields[5] !== '0' || fields[6] !== '0' || fields[7] !== '0') {
        result.postcheck = { outcome: 'FAIL_OR_SHAPE_INVALID', fieldCount: fields.length };
        result.checks.postcheck = 'FAIL';
      } else {
        result.postcheck = { operationCount: 1, status: fields[2], currentStep: fields[3], resultScreenId: null, screenCount: 0, conversationCount: 0, messageCount: 0 };
        result.checks.postcheck = 'PASS_FOCAL';
      }
    } catch (error) {
      result.postcheck = { outcome: 'NOT_RUN_OR_FAILED', code: typeof error?.code === 'string' && /^[A-Z0-9_]{1,32}$/u.test(error.code) ? error.code : 'POSTCHECK_FAILED' };
      result.checks.postcheck = 'NOT_RUN';
    }
  } else if (ids) {
    result.postcheck = { outcome: 'NOT_RUN', reason: 'Cancel no verificado con respuesta inequívoca' };
    result.checks.postcheck = 'NOT_RUN';
  } else {
    result.postcheck = { outcome: 'NOT_RUN', reason: 'No se obtuvieron IDs de Open verificables' };
  }
  result.outcome = Object.values(result.checks).every(value => value === 'PASS_FOCAL') ? 'PASS_FOCAL' : 'PARTIAL';
  const captureMessages = result.messages.filter(entry => entry.event.startsWith('CAPTURE_') || entry.event === 'APPLICATION_SELECTED_REPLY');
  result.checks.autoscroll = captureMessages.length
    ? captureMessages.every(entry => entry.atBottom && entry.lastMessageVisible && entry.pageScrollY === 0) && captureMessages.some(entry => entry.hasOverflow) ? 'PASS_FOCAL' : 'FAIL'
    : 'NOT_RUN';
  if (!result.phases.some(phase => phase.startsWith('CAPTURE_'))) result.checks.unicode = 'NOT_RUN';
  result.checks.composer = result.messages.every(entry => entry.composerVisible && entry.composerEnabled && entry.pageScrollY === 0)
    ? 'PASS_FOCAL' : result.messages.length ? 'FAIL' : 'NOT_RUN';
  await writeFile(resolve(evidenceDir, 'attempt-10-dual-result.json'), `${JSON.stringify(result, null, 2)}\n`);
  process.stdout.write(`${result.outcome} phases=${result.phases.join(',')} checks=${JSON.stringify(result.checks)} postcheck=${JSON.stringify(result.postcheck)} failure=${result.failure ?? 'NONE'}\n`);
}
