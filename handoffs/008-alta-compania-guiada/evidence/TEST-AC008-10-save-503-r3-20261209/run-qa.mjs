import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { classifyRunnerError, waitForPostResponseSafely } from './safe-response-wait.mjs';
import { recordBlockedRequest } from './blocked-request-sanitizer.mjs';

const out = dirname(fileURLToPath(import.meta.url));
await mkdir(out, { recursive: true });
await writeFile(resolve(out, 'tester-single-run-claim.json'), JSON.stringify({ task: 'T013 AC-008-10 simulated local Save 503', state: 'CLAIMED', at: new Date().toISOString() }) + '\n', { flag: 'wx' });
const origin = 'http://localhost:4200';
const paths = {
  chat: '/api/rag-marvirtual/chat', view: '/api/rag-marvirtual/company-registration/v1/view',
  capture: '/api/rag-marvirtual/company-registration/v1/capture', status: '/api/rag-marvirtual/company-registration/v1/status',
  confirm: '/api/rag-marvirtual/company-registration/v1/confirm', reject: '/api/rag-marvirtual/company-registration/v1/reject',
  openConversation: '/api/rag-marvirtual/conversations/open', logout: '/api/auth/logout', contextClear: '/api/rag-marvirtual/context/clear',
};
const allowedPassThrough = new Set([
  `POST ${paths.chat}`, `POST ${paths.view}`, `POST ${paths.capture}`, `POST ${paths.status}`,
  `POST ${paths.reject}`, `POST ${paths.openConversation}`,
  `POST ${paths.logout}`, `POST ${paths.contextClear}`,
].map(value => value.toLowerCase()));
const pathOf = request => { try { return new URL(request.url()).pathname.toLowerCase(); } catch { return ''; } };
const round = value => Math.round(value * 10) / 10;
const result = {
  task: 'AC-008-10 UI focal: synthetic local-browser 503 on Save; no backend confirm',
  observedAt: new Date().toISOString(),
  environment: 'Angular localhost:4200 + Mantarraya DEV; UI observed in DEV, confirm response simulated locally; OCI image identity not attributed',
  authentication: null,
  barrier: { installedBeforeFlow: false, exactConfirmRoute: paths.confirm, interceptHits: 0, simulatedStatus: null,
    responseSource: 'SIMULATED_LOCAL_BROWSER', routeContinuedForConfirm: false, unexpectedApiBlocked: 0, guardFailure: false,
    blockedApiRequests: [] },
  operations: [],
  beforeSave: null,
  afterSimulatedFailure: null,
  afterCancel: null,
  counts: { chat: 0, view: 0, capture: 0, status: 0, simulatedConfirm: 0, reject: 0, confirmBackend: 0 },
  stoppedAt: null,
  cleanup: 'runLocalQaCase closes only this QA context in finally',
};
const checkpoint = async name => writeFile(resolve(out, `checkpoint-${name}.json`), JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
const selectedName = `QA sintética ${randomBytes(5).toString('hex').toUpperCase()}`;
const selectedCode = `QA8${randomBytes(5).toString('hex').toUpperCase()}`;
let cleanupAllowed = false;
let sessionResult = null;

let returned;
try {
returned = await runLocalQaCase({ alias: 'A-CHAT', allowedEndpoints: [
  `POST ${paths.chat}`, `POST ${paths.view}`, `POST ${paths.capture}`, `POST ${paths.status}`,
  `POST ${paths.reject}`, `POST ${paths.openConversation}`,
] }, async (page, login) => {
  sessionResult = login;
  result.authentication = { state: login.authentication, loginStatus: login.loginStatus, myScreensStatus: login.myScreensStatus };
  if (login.authentication !== 'AUTHENTICATED' || login.loginStatus !== 200 || login.myScreensStatus !== 200) {
    result.stoppedAt = 'AUTHENTICATION_NOT_VERIFIED'; cleanupAllowed = true; return result;
  }

  const started = new WeakMap();
  const observed = [];
  let saveArmed = false;
  let resolveIntercept;
  const intercepted = new Promise(resolve => { resolveIntercept = resolve; });
  page.on('request', request => {
    const url = new URL(request.url());
    const key = Object.keys(paths).find(candidate => paths[candidate].toLowerCase() === url.pathname.toLowerCase());
    if (url.origin !== origin || !key || request.method() !== 'POST') return;
    started.set(request, { key, at: Date.now(), simulated: key === 'confirm' });
  });
  page.on('response', async response => {
    const request = response.request(); const record = started.get(request); if (!record) return;
    let correlationId = null;
    for (const name of ['x-correlation-id', 'x-correlationid']) {
      try { const value = await response.headerValue(name); if (typeof value === 'string' && /^[A-Fa-f0-9-]{8,64}$/u.test(value)) { correlationId = value; break; } } catch {}
    }
    observed.push({ operation: record.simulated ? 'confirm-simulated-local' : record.key, method: 'POST',
      path: paths[record.key], status: response.status(), durationMs: Math.max(0, Date.now() - record.at), correlationId,
      responseSource: record.simulated ? 'SIMULATED_LOCAL_BROWSER' : 'DEV' });
    started.delete(request);
  });

  // Top-priority browser barrier for every /api request. Only listed DEV paths pass;
  // confirm is always fulfilled locally and is never continued to Mantarraya.
  await page.route('**/api/**', async route => {
    const request = route.request();
    let url;
    try { url = new URL(request.url()); } catch { result.barrier.guardFailure = true; await route.abort(); return; }
    const method = request.method().toUpperCase();
    const path = url.pathname.toLowerCase();
    if (url.origin !== origin) {
      result.barrier.guardFailure = true;
      recordBlockedRequest(result.barrier.blockedApiRequests, method, request.url(), 'ORIGIN_MISMATCH');
      await route.abort(); return;
    }
    if (path === paths.confirm.toLowerCase()) {
      if (method !== 'POST' || !saveArmed) {
        result.barrier.guardFailure = true;
        resolveIntercept({ state: 'BLOCKED_UNEXPECTED_CONFIRM' });
        await route.abort();
        return;
      }
      result.barrier.interceptHits += 1;
      result.barrier.simulatedStatus = 503;
      const simulatedAt = Date.now();
      try {
        await route.fulfill({ status: 503, contentType: 'application/json', headers: { 'cache-control': 'no-store' },
          body: JSON.stringify({ code: 'PERSISTENCE_UNAVAILABLE', message: 'SYNTHETIC_INTERNAL_DETAIL_DO_NOT_DISPLAY' }) });
        result.barrier.routeContinuedForConfirm = false;
        resolveIntercept({ state: 'FULFILLED_LOCAL', status: 503, durationMs: Math.max(0, Date.now() - simulatedAt) });
      } catch {
        result.barrier.guardFailure = true;
        resolveIntercept({ state: 'FULFILL_FAILED' });
        await route.abort().catch(() => undefined);
      }
      return;
    }
    if (allowedPassThrough.has(`${method} ${path}`)) return route.continue();
    result.barrier.unexpectedApiBlocked += 1;
    recordBlockedRequest(result.barrier.blockedApiRequests, method, request.url(), 'NOT_ALLOWLISTED');
    await route.abort();
  });
  result.barrier.installedBeforeFlow = true;

  try {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.locator('app-entity-relationships').waitFor({ state: 'visible', timeout: 15000 });
    const chatWait = waitForPostResponseSafely(page, paths.chat);
    const viewWait = waitForPostResponseSafely(page, paths.view);
    await page.locator('button[aria-label="Dar de alta una compañía"]').click();
    const chatResult = await chatWait;
    if (!chatResult.response) { result.stoppedAt = 'CHAT_RESPONSE_NOT_OBSERVED'; result.waitFailure = `chat:${chatResult.error}`; cleanupAllowed = true; return result; }
    const chat = chatResult.response;
    result.operations.push({ operation: 'chat', method: 'POST', path: paths.chat, status: chat.status() });
    if (chat.status() !== 200) { result.stoppedAt = 'CHAT_NOT_200'; return result; }
    const viewResult = await viewWait;
    if (!viewResult.response) { result.stoppedAt = 'VIEW_RESPONSE_NOT_OBSERVED'; result.waitFailure = `view:${viewResult.error}`; cleanupAllowed = true; return result; }
    const view = viewResult.response;
    result.operations.push({ operation: 'view', method: 'POST', path: paths.view, status: view.status() });
    if (view.status() !== 200) { result.stoppedAt = 'VIEW_NOT_200'; return result; }
    await page.locator('section[aria-label="Seguimiento de captura de compañía"]').waitFor({ state: 'visible', timeout: 10000 });

    const nameWait = waitForPostResponseSafely(page, paths.capture);
    await page.locator('.ai-main-card input[name="question"]').fill(selectedName);
    await page.locator('.ai-main-card form button[type="submit"]').click();
    const nameResult = await nameWait;
    if (!nameResult.response) { result.stoppedAt = 'NAME_CAPTURE_RESPONSE_NOT_OBSERVED'; result.waitFailure = `name:${nameResult.error}`; cleanupAllowed = true; return result; }
    const nameResponse = nameResult.response;
    result.operations.push({ operation: 'capture-name', method: 'POST', path: paths.capture, status: nameResponse.status() });
    if (nameResponse.status() !== 200) { result.stoppedAt = 'NAME_CAPTURE_NOT_200'; return result; }

    const codeWait = waitForPostResponseSafely(page, paths.capture);
    await page.locator('.ai-main-card input[name="question"]').fill(selectedCode);
    await page.locator('.ai-main-card form button[type="submit"]').click();
    const codeResult = await codeWait;
    if (!codeResult.response) { result.stoppedAt = 'CODE_CAPTURE_RESPONSE_NOT_OBSERVED'; result.waitFailure = `code:${codeResult.error}`; cleanupAllowed = true; return result; }
    const codeResponse = codeResult.response;
    result.operations.push({ operation: 'capture-code', method: 'POST', path: paths.capture, status: codeResponse.status() });
    if (codeResponse.status() !== 200) { result.stoppedAt = 'CODE_CAPTURE_NOT_200'; return result; }

    const summary = page.locator('section[aria-label="Resumen de compañía"]');
    await summary.waitFor({ state: 'visible', timeout: 10000 });
    const saveButton = page.getByRole('button', { name: 'Guardar', exact: true });
    if (await saveButton.count() !== 1 || !await saveButton.isEnabled()) { result.stoppedAt = 'READY_SAVE_UNAVAILABLE'; return result; }
    result.beforeSave = await page.evaluate(({ name, code }) => {
      const summary = document.querySelector('section[aria-label="Resumen de compañía"]');
      const text = summary?.innerText ?? '';
      return { summaryVisible: !!summary, nameRetained: text.includes(name), codeRetained: text.includes(code), savePresent: !![...document.querySelectorAll('button')].find(b => b.textContent?.trim() === 'Guardar'), saveEnabled: ![...document.querySelectorAll('button')].find(b => b.textContent?.trim() === 'Guardar')?.disabled,
        successAlertClass: document.querySelector('.ai-main-card .card-header [role="alert"]')?.className ?? null };
    }, { name: selectedName, code: selectedCode });
    await page.locator('.ai-history-card').screenshot({ path: resolve(out, '01-ready-before-save.png'), animations: 'disabled' });
    await checkpoint('ready-before-save');

    // The broad, top-priority API route is installed and verified before Guardar.
    // This waiter is armed before the single click; no attempt is repeated.
    const statusWait = waitForPostResponseSafely(page, paths.status, 20000);
    saveArmed = true;
    result.saveClicks = 1;
    await saveButton.click();
    const intercept = await Promise.race([intercepted, new Promise(resolve => setTimeout(() => resolve({ state: 'INTERCEPT_NOT_OBSERVED' }), 20000))]);
    result.barrier.intercept = intercept;
    if (intercept.state !== 'FULFILLED_LOCAL' || result.barrier.guardFailure || result.barrier.routeContinuedForConfirm) {
      result.stoppedAt = 'CONFIRM_INTERCEPT_NOT_PROVEN'; cleanupAllowed = true; return result;
    }
    const statusResult = await statusWait;
    if (!statusResult.response) { result.stoppedAt = 'STATUS_RESPONSE_NOT_OBSERVED'; result.waitFailure = `status:${statusResult.error}`; cleanupAllowed = true; return result; }
    result.operations.push({ operation: 'status-after-simulated-503', method: 'POST', path: paths.status, status: statusResult.response.status() });
    if (statusResult.response.status() !== 200) { result.stoppedAt = 'STATUS_NOT_200'; cleanupAllowed = true; return result; }
    await page.waitForFunction(() => {
      const summary = document.querySelector('section[aria-label="Resumen de compañía"]');
      const save = [...document.querySelectorAll('button')].find(b => b.textContent?.trim() === 'Guardar');
      const notice = document.querySelector('[role="status"]');
      return !!summary && !!save && !save.disabled && !!notice && (notice.textContent ?? '').includes('El servicio de guardado no está disponible');
    }, { timeout: 10000 });
    await page.waitForTimeout(500);
    result.afterSimulatedFailure = await page.evaluate(({ name, code }) => {
      const summary = document.querySelector('section[aria-label="Resumen de compañía"]');
      const text = summary?.innerText ?? '';
      const danger = document.querySelector('.alert.alert-danger[role="alert"]');
      const status = document.querySelector('[role="status"]');
      const header = document.querySelector('.ai-main-card .card-header [role="alert"]');
      const headerStyle = header ? getComputedStyle(header) : null;
      const bodyText = document.body.innerText;
      return { summaryVisible: !!summary, nameRetained: text.includes(name), codeRetained: text.includes(code), savePresent: !![...document.querySelectorAll('button')].find(b => b.textContent?.trim() === 'Guardar'),
        errorDangerPresent: !!danger, errorDangerTextNonEmpty: !!danger?.textContent?.trim(), separateStatusPresent: !!status,
        failureNoticeVisible: (status?.textContent ?? '').includes('El servicio de guardado no está disponible'),
        internalSyntheticErrorLeaked: bodyText.includes('SYNTHETIC_INTERNAL_DETAIL_DO_NOT_DISPLAY'),
        headerAlertClass: header?.className ?? null, headerSuccessGreen: !!header?.classList.contains('alert-success') && headerStyle?.color === 'rgb(33, 148, 82)',
        companySuccessShown: bodyText.includes(' registrada. No se asignaron aplicaciones ni accesos.') };
    }, { name: selectedName, code: selectedCode });
    result.barrier.noRetryAfterWaitMs = 500;
    result.counts.simulatedConfirm = result.barrier.interceptHits;
    result.counts.confirmBackend = 0;
    await page.locator('.ai-history-card').screenshot({ path: resolve(out, '02-after-simulated-503.png'), animations: 'disabled' });
    await checkpoint('after-simulated-503');

    if (!result.afterSimulatedFailure.summaryVisible || !result.afterSimulatedFailure.nameRetained || !result.afterSimulatedFailure.codeRetained ||
        !result.afterSimulatedFailure.failureNoticeVisible || !result.afterSimulatedFailure.headerSuccessGreen ||
        result.afterSimulatedFailure.companySuccessShown || result.barrier.interceptHits !== 1) {
      result.stoppedAt = 'POST_503_UI_ASSERTION_FAILED'; cleanupAllowed = true; return result;
    }

    const rejectWait = waitForPostResponseSafely(page, paths.reject, 20000);
    await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
    const rejectResult = await rejectWait;
    if (!rejectResult.response) { result.stoppedAt = 'REJECT_RESPONSE_NOT_OBSERVED'; result.waitFailure = `reject:${rejectResult.error}`; cleanupAllowed = true; return result; }
    result.operations.push({ operation: 'cancel-reject', method: 'POST', path: paths.reject, status: rejectResult.response.status() });
    if (rejectResult.response.status() !== 200) { result.stoppedAt = 'REJECT_NOT_200'; cleanupAllowed = true; return result; }
    await page.waitForFunction(() => !document.querySelector('section[aria-label="Seguimiento de captura de compañía"]'), { timeout: 10000 });
    result.afterCancel = await page.evaluate(() => {
      const header = document.querySelector('.ai-main-card .card-header [role="alert"]');
      const style = header ? getComputedStyle(header) : null;
      return { registrationPanelClosed: !document.querySelector('section[aria-label="Seguimiento de captura de compañía"]'),
        infoAlert: !!header?.classList.contains('alert-info'), infoColor: style?.color ?? null, composerVisible: !!document.querySelector('.ai-main-card input[name="question"]') };
    });
    await page.locator('.ai-main-card').screenshot({ path: resolve(out, '03-after-cancel.png'), animations: 'disabled' });
    result.stoppedAt = 'FOCAL_COMPLETED';
    return result;
  } catch (error) {
    result.stoppedAt = 'STOPPED_ON_FIRST_ERROR';
    result.error = String(error?.message ?? 'UNKNOWN').split('\n')[0].slice(0, 200);
    return result;
  } finally {
    cleanupAllowed = true;
    result.events = observed;
    result.counts.chat = observed.filter(item => item.operation === 'chat').length;
    result.counts.view = observed.filter(item => item.operation === 'view').length;
    result.counts.capture = observed.filter(item => item.operation === 'capture').length;
    result.counts.status = observed.filter(item => item.operation === 'status').length;
    result.counts.reject = observed.filter(item => item.operation === 'reject').length;
    result.counts.confirmBackend = 0;
  }
});
} catch (error) {
  result.stoppedAt = 'RUN_LOCAL_QA_CASE_FAILED';
  result.runnerError = classifyRunnerError(error);
  returned = result;
}
returned.authentication ??= sessionResult ? { state: sessionResult.authentication, loginStatus: sessionResult.loginStatus, myScreensStatus: sessionResult.myScreensStatus } : null;
returned.sessionCleanup = sessionResult?.cleanup ?? null;
returned.events ??= [];
returned.counts ??= { chat: 0, view: 0, capture: 0, status: 0, simulatedConfirm: 0, reject: 0, confirmBackend: 0 };
await writeFile(resolve(out, 'result.json'), JSON.stringify(returned, null, 2) + '\n', { flag: 'wx' });
process.stdout.write(JSON.stringify(returned, null, 2) + '\n');
