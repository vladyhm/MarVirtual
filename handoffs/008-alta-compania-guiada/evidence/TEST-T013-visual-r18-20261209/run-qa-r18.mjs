import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const out = dirname(fileURLToPath(import.meta.url));
await mkdir(out, { recursive: true });
await writeFile(resolve(out, 'tester-single-run-claim.json'), JSON.stringify({ task: 'T013 visual r18', state: 'CLAIMED', at: new Date().toISOString() }) + '\n', { flag: 'wx' });
const routes = {
  chat: '/api/rag-marvirtual/chat',
  view: '/api/rag-marvirtual/company-registration/v1/view',
  capture: '/api/rag-marvirtual/company-registration/v1/capture',
  cancel: '/api/rag-marvirtual/company-registration/v1/reject',
};
const allow = Object.values(routes).map(path => `POST ${path}`);
const pathOf = request => { try { return new URL(request.url()).pathname.toLowerCase(); } catch { return ''; } };
const round = value => Math.round(value * 10) / 10;
const result = {
  task: 'T013 visual r18: one typed /chat, one /view, Name /capture once, one company-registration reject via Cancelar; no Code/Save',
  observedAt: new Date().toISOString(),
  environment: 'Angular localhost:4200 + Mantarraya DEV proxy; observed in DEV, OCI image identity not attributed',
  authentication: null,
  operations: [],
  measurements: {},
  focus: [],
  scroll: {},
  chatRequestFlags: null,
  counts: { chat: 0, view: 0, capture: 0, cancel: 0, confirm: 0 },
  stoppedAt: null,
  cleanup: 'runLocalQaCase closes only this QA browser context in finally',
};
const checkpoint = async name => writeFile(resolve(out, `checkpoint-${name}.json`), JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
const waitFor = (page, key, timeout = 25000) => page.waitForResponse(response => pathOf(response.request()) === routes[key], { timeout });
const activateAndWait = async (page, key, locator, timeout = 25000) => {
  const pending = waitFor(page, key, timeout);
  await locator.click();
  const response = await pending;
  return { operation: key, method: response.request().method(), path: routes[key], status: response.status(), durationMs: null };
};
const measure = (page, viewport) => page.evaluate(({ viewport }) => {
  const round = value => Math.round(value * 10) / 10;
  const track = document.querySelector('.company-guided-capture');
  const circles = [...(track?.querySelectorAll('.border-circle') ?? [])].map((node, index) => {
    const rect = node.getBoundingClientRect(); const style = getComputedStyle(node); const marker = getComputedStyle(node, '::before');
    return { index, complete: node.classList.contains('company-step-complete'), center: { x: round(rect.left + rect.width / 2), y: round(rect.top + rect.height / 2) }, line: { width: style.borderLeftWidth, color: style.borderLeftColor }, marker: { width: marker.width, height: marker.height, background: marker.backgroundColor, border: marker.borderColor, radius: marker.borderRadius } };
  });
  const alert = document.querySelector('.ai-main-card .card-header [role="alert"]'); const alertStyle = alert ? getComputedStyle(alert) : null;
  const cancel = [...document.querySelectorAll('button')].find(node => node.textContent?.trim() === 'Cancelar');
  const save = [...document.querySelectorAll('button')].find(node => node.textContent?.trim() === 'Guardar');
  const chat = document.querySelector('.ai-chat'); const chatRect = chat?.getBoundingClientRect();
  const entity = document.querySelector('app-entity-relationships'); const entityStyle = entity ? getComputedStyle(entity) : null;
  return { viewport, document: { width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight, scrollY: round(window.scrollY) },
    timeline: track ? { rect: (() => { const rect = track.getBoundingClientRect(); return { x: round(rect.x), y: round(rect.y), width: round(rect.width), height: round(rect.height) }; })(), circles } : null,
    alert: alert && alertStyle ? { classes: alert.className, role: alert.getAttribute('role'), color: alertStyle.color, background: alertStyle.backgroundColor, border: alertStyle.borderColor } : null,
    buttons: { cancel: cancel ? { present: true, disabled: cancel.disabled, classes: cancel.className, color: getComputedStyle(cancel).color, background: getComputedStyle(cancel).backgroundColor } : { present: false }, save: save ? { present: true, disabled: save.disabled, classes: save.className } : { present: false } },
    entityStrip: entity && entityStyle ? { visible: entity.getClientRects().length > 0, position: entityStyle.position, top: entityStyle.top, rect: (() => { const rect = entity.getBoundingClientRect(); return { top: round(rect.top), bottom: round(rect.bottom), height: round(rect.height) }; })() } : null,
    chat: chat ? { clientHeight: chat.clientHeight, scrollHeight: chat.scrollHeight, scrollTop: round(chat.scrollTop), maxScrollTop: chat.scrollHeight - chat.clientHeight, rect: { top: round(chatRect.top), bottom: round(chatRect.bottom) } } : null };
}, { viewport });

const returned = await runLocalQaCase({ alias: 'A-CHAT', allowedEndpoints: allow }, async (page, login) => {
  result.authentication = { state: login.authentication, loginStatus: login.loginStatus, myScreensStatus: login.myScreensStatus };
  if (login.authentication !== 'AUTHENTICATED' || login.loginStatus !== 200 || login.myScreensStatus !== 200) { result.stoppedAt = 'AUTHENTICATION_NOT_VERIFIED'; return result; }
  const starts = new WeakMap(); const observed = [];
  page.on('request', request => {
    const path = pathOf(request); const key = Object.keys(routes).find(candidate => routes[candidate] === path);
    if (!key || request.method() !== 'POST') return;
    starts.set(request, { key, at: Date.now() });
    if (key === 'chat') {
      let flags = { exactCommand: false, conversationIdNull: false, registrationMetadataPresent: false, versionOne: false, noncePresent: false, requestIdPresent: false };
      try {
        const body = request.postDataJSON(); const metadata = body?.companyRegistration;
        flags = { exactCommand: body?.question === 'Dar de alta una compañía', conversationIdNull: body?.conversationId === null,
          registrationMetadataPresent: !!metadata, versionOne: metadata?.version === 1,
          noncePresent: typeof metadata?.clientViewNonce === 'string' && metadata.clientViewNonce.length > 0,
          requestIdPresent: typeof metadata?.clientRequestId === 'string' && metadata.clientRequestId.length > 0 };
      } catch { /* only booleans are retained */ }
      result.chatRequestFlags = flags;
    }
  });
  page.on('response', async response => {
    const request = response.request(); const start = starts.get(request); if (!start) return;
    let correlationId = null;
    for (const name of ['x-correlation-id', 'x-correlationid']) {
      try { const value = await response.headerValue(name); if (typeof value === 'string' && /^[A-Fa-f0-9-]{8,64}$/u.test(value)) { correlationId = value; break; } } catch {}
    }
    observed.push({ operation: start.key, method: 'POST', path: routes[start.key], status: response.status(), durationMs: Math.max(0, Date.now() - start.at), correlationId });
    starts.delete(request);
  });
  try {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.locator('app-entity-relationships').waitFor({ state: 'visible', timeout: 15000 });
    const chatWait = waitFor(page, 'chat'); const viewWait = waitFor(page, 'view');
    await page.locator('button[aria-label="Dar de alta una compañía"]').click();
    const chat = await chatWait;
    result.operations.push({ operation: 'chat', method: 'POST', path: routes.chat, status: chat.status() });
    await checkpoint('chat-response');
    if (chat.status() !== 200) { result.stoppedAt = 'CHAT_NOT_200'; return result; }
    const view = await viewWait;
    result.operations.push({ operation: 'view', method: 'POST', path: routes.view, status: view.status() });
    await checkpoint('view-response');
    if (view.status() !== 200) { result.stoppedAt = 'VIEW_NOT_200'; return result; }
    await page.locator('section[aria-label="Seguimiento de captura de compañía"]').waitFor({ state: 'visible', timeout: 10000 });
    await page.setViewportSize({ width: 1440, height: 900 });
    result.measurements.desktopPending = await measure(page, { width: 1440, height: 900 });
    await page.locator('.ai-history-card').screenshot({ path: resolve(out, '01-desktop-timeline-pending.png'), animations: 'disabled' });
    await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(200);
    result.measurements.mobilePending = await measure(page, { width: 390, height: 844 });
    result.scroll.beforeName = result.measurements.mobilePending.chat;
    await page.locator('.ai-history-card').screenshot({ path: resolve(out, '02-mobile-timeline-pending.png'), animations: 'disabled' });
    await page.locator('.ai-main-card input[name="question"]').fill(`QA T013 R18 ${randomBytes(5).toString('hex').toUpperCase()}`);
    const capture = await activateAndWait(page, 'capture', page.locator('.ai-main-card form button[type="submit"]'));
    result.operations.push({ ...capture, field: 'name' }); await checkpoint('name-capture-response');
    if (capture.status !== 200) { result.stoppedAt = 'NAME_CAPTURE_NOT_200'; return result; }
    await page.waitForFunction(() => document.querySelector('.border-circle.company-step-complete'), { timeout: 10000 }); await page.waitForTimeout(200);
    result.measurements.mobileNameAccepted = await measure(page, { width: 390, height: 844 });
    result.scroll.afterName = result.measurements.mobileNameAccepted.chat;
    await page.locator('.ai-history-card').screenshot({ path: resolve(out, '03-mobile-name-accepted.png'), animations: 'disabled' });
    await page.locator('.ai-main-card').screenshot({ path: resolve(out, '04-mobile-chat-name-accepted.png'), animations: 'disabled' });
    await page.setViewportSize({ width: 1440, height: 900 }); await page.waitForTimeout(200);
    result.measurements.desktopNameAccepted = await measure(page, { width: 1440, height: 900 });
    await page.locator('.ai-history-card').screenshot({ path: resolve(out, '05-desktop-name-accepted.png'), animations: 'disabled' });
    for (let index = 0; index < 8; index++) {
      await page.keyboard.press('Tab');
      result.focus.push(await page.evaluate(() => { const node = document.activeElement; return node instanceof HTMLElement ? { tag: node.tagName.toLowerCase(), role: node.getAttribute('role'), ariaLabel: node.getAttribute('aria-label'), text: (node.textContent ?? '').trim().slice(0, 32), disabled: 'disabled' in node ? node.disabled : false, focusVisible: node.matches(':focus-visible') } : { tag: null }; }));
    }
    await page.setViewportSize({ width: 390, height: 844 });
    const rejectResponse = waitFor(page, 'cancel', 12000).then(response => ({ kind: 'response', response }))
      .catch(error => ({ kind: 'response_timeout', error: String(error?.message ?? 'UNKNOWN').split('\n')[0].slice(0, 180) }));
    const localExit = page.waitForFunction(() => !document.querySelector('section[aria-label="Seguimiento de captura de compañía"]'), { timeout: 12000 })
      .then(() => ({ kind: 'panel_closed' })).catch(error => ({ kind: 'panel_still_open', error: String(error?.message ?? 'UNKNOWN').split('\n')[0].slice(0, 180) }));
    await page.getByRole('button', { name: 'Cancelar' }).click();
    const cancelOutcome = await Promise.race([rejectResponse, localExit]);
    result.cancelOutcome = cancelOutcome.kind;
    if (cancelOutcome.kind === 'response') {
      result.operations.push({ operation: 'cancel', method: 'POST', path: routes.cancel, status: cancelOutcome.response.status() });
      await checkpoint('cancel-response');
      if (cancelOutcome.response.status() !== 200) { result.stoppedAt = 'REJECT_NOT_200'; return result; }
      const exitOutcome = await localExit;
      result.cancelUiExit = exitOutcome.kind;
      if (exitOutcome.kind !== 'panel_closed') { result.stoppedAt = 'REJECT_200_PANEL_STILL_OPEN'; return result; }
    } else {
      result.cancelUiExit = cancelOutcome.kind;
      result.stoppedAt = cancelOutcome.kind === 'panel_closed' ? 'CANCELLED_LOCALLY_NO_REJECT' : 'CANCEL_OUTCOME_AMBIGUOUS';
      if (cancelOutcome.kind !== 'panel_closed') return result;
    }
    result.measurements.mobileAfterCancel = await measure(page, { width: 390, height: 844 });
    await page.locator('.ai-main-card').screenshot({ path: resolve(out, '06-mobile-after-cancel.png'), animations: 'disabled' });
    if (!result.stoppedAt) result.stoppedAt = 'FOCAL_COMPLETED';
  } catch (error) {
    result.stoppedAt = 'STOPPED_ON_FIRST_ERROR';
    result.error = String(error?.message ?? 'UNKNOWN').split('\n')[0].slice(0, 200);
  } finally {
    await page.waitForTimeout(75).catch(() => undefined);
    result.observed = observed.map(item => ({ ...item }));
    for (const key of Object.keys(result.counts)) result.counts[key] = observed.filter(item => item.operation === key).length;
  }
  return result;
});
await writeFile(resolve(out, 'result.json'), JSON.stringify(returned, null, 2) + '\n', { flag: 'wx' });
process.stdout.write(JSON.stringify(returned, null, 2) + '\n');
