import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const out = dirname(fileURLToPath(import.meta.url));
await mkdir(out, { recursive: true });
await writeFile(resolve(out, 'single-run-claim.json'), JSON.stringify({ task: 'T013 visual r15', state: 'CLAIMED', at: new Date().toISOString() }) + '\n', { flag: 'wx' });
const p = { chat: '/api/rag-marvirtual/chat', view: '/api/rag-marvirtual/company-registration/v1/view', capture: '/api/rag-marvirtual/company-registration/v1/capture', reject: '/api/rag-marvirtual/company-registration/v1/reject' };
const allow = Object.values(p).map(path => `POST ${path}`);
const pathOf = request => { try { return new URL(request.url()).pathname.toLowerCase(); } catch { return ''; } };
const round = value => Math.round(value * 10) / 10;
const result = { task: 'T013 visual: one synthetic + command, view, Name capture, Cancel; no Code/Save', observedAt: new Date().toISOString(), environment: 'Angular localhost:4200 + Mantarraya DEV; observed in DEV, exact image identity not verified', authentication: null, operations: [], measurements: {}, focus: [], effects: { plusCommandRequests: 0, view200: 0, nameCaptureRequests: 0, reject200: 0, confirmRequests: 0, codeCaptureRequests: 0 }, cleanup: 'runLocalQaCase closes only this QA context in finally' };
const observed = await runLocalQaCase({ alias: 'A-CHAT', allowedEndpoints: allow }, async (page, login) => {
  result.authentication = { state: login.authentication, loginStatus: login.loginStatus, myScreensStatus: login.myScreensStatus };
  if (login.authentication !== 'AUTHENTICATED' || login.loginStatus !== 200 || login.myScreensStatus !== 200) { result.blockedAt = 'authentication'; return result; }
  const events = [];
  page.on('request', request => {
    const path = pathOf(request);
    if (!Object.values(p).includes(path) || request.method() !== 'POST') return;
    const event = { phase: 'request', path };
    if (path === p.chat) { try { event.exactCommand = request.postDataJSON()?.question === 'Dar de alta una compañía'; } catch { event.exactCommand = false; } }
    if (path === p.capture) { try { event.field = request.postDataJSON()?.field === 'name' ? 'name' : 'other'; } catch { event.field = 'unknown'; } }
    events.push(event);
  });
  page.on('response', response => { const path = pathOf(response.request()); if (Object.values(p).includes(path)) events.push({ phase: 'response', path, status: response.status() }); });
  const measure = viewport => page.evaluate(({ viewport }) => {
    const r = n => Math.round(n * 10) / 10;
    const track = document.querySelector('.company-guided-capture');
    const circles = [...(track?.querySelectorAll('.border-circle') ?? [])].map((node, index) => {
      const rect = node.getBoundingClientRect(); const style = getComputedStyle(node); const marker = getComputedStyle(node, '::before');
      return { index, complete: node.classList.contains('company-step-complete'), center: { x: r(rect.left + rect.width / 2), y: r(rect.top + rect.height / 2) }, borderLeft: { width: style.borderLeftWidth, color: style.borderLeftColor }, marker: { width: marker.width, height: marker.height, background: marker.backgroundColor, border: marker.borderColor, radius: marker.borderRadius } };
    });
    const alert = document.querySelector('.ai-main-card .card-header [role="alert"]');
    const alertStyle = alert ? getComputedStyle(alert) : null;
    const cancel = [...document.querySelectorAll('button')].find(n => n.textContent?.trim() === 'Cancelar');
    const save = [...document.querySelectorAll('button')].find(n => n.textContent?.trim() === 'Guardar');
    const chat = document.querySelector('.ai-chat'); const cr = chat?.getBoundingClientRect();
    return { viewport, doc: { width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight, y: r(scrollY) }, timeline: track ? { rect: (() => { const x = track.getBoundingClientRect(); return { x: r(x.x), y: r(x.y), w: r(x.width), h: r(x.height) }; })(), circles } : null, alert: alert && alertStyle ? { classes: alert.className, role: alert.getAttribute('role'), color: alertStyle.color, background: alertStyle.backgroundColor, border: alertStyle.borderColor } : null, buttons: { cancel: cancel ? { present: true, disabled: cancel.disabled, classes: cancel.className, color: getComputedStyle(cancel).color, background: getComputedStyle(cancel).backgroundColor } : { present: false }, save: save ? { present: true, disabled: save.disabled, classes: save.className } : { present: false } }, chat: chat ? { clientHeight: chat.clientHeight, scrollHeight: chat.scrollHeight, scrollTop: r(chat.scrollTop), maxScrollTop: chat.scrollHeight - chat.clientHeight, rect: { top: r(cr.top), bottom: r(cr.bottom) } } : null };
  }, { viewport });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator('app-entity-relationships').waitFor({ state: 'visible', timeout: 15000 });
  await page.screenshot({ path: resolve(out, '01-desktop-normal.png'), fullPage: false, animations: 'disabled' });
  const chatWait = page.waitForResponse(response => pathOf(response.request()) === p.chat, { timeout: 25000 });
  const viewWait = page.waitForResponse(response => pathOf(response.request()) === p.view, { timeout: 25000 });
  await page.locator('button[aria-label="Dar de alta una compañía"]').click();
  const [chatResponse, viewResponse] = await Promise.all([chatWait, viewWait]);
  result.operations.push({ operation: 'plus-command', status: chatResponse.status(), commandExact: events.some(e => e.phase === 'request' && e.path === p.chat && e.exactCommand) });
  result.operations.push({ operation: 'view', status: viewResponse.status() });
  await page.locator('section[aria-label="Seguimiento de captura de compañía"]').waitFor({ state: 'visible', timeout: 10000 });
  result.measurements.desktopPending = await measure({ width: 1440, height: 900 });
  await page.locator('.ai-history-card').screenshot({ path: resolve(out, '02-desktop-timeline-pending.png'), animations: 'disabled' });

  await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(200);
  result.measurements.mobilePending = await measure({ width: 390, height: 844 });
  result.measurements.chatBeforeCapture = result.measurements.mobilePending.chat;
  await page.locator('.ai-history-card').screenshot({ path: resolve(out, '03-mobile-timeline-pending.png'), animations: 'disabled' });
  await page.locator('.ai-main-card input[name="question"]').fill('QA T013 visual ' + randomBytes(5).toString('hex').toUpperCase());
  const captureWait = page.waitForResponse(response => pathOf(response.request()) === p.capture, { timeout: 25000 });
  await page.locator('.ai-main-card form button[type="submit"]').click();
  const capture = await captureWait;
  result.operations.push({ operation: 'capture-name-once', status: capture.status(), field: 'name' });
  await page.waitForFunction(() => document.querySelector('.border-circle.company-step-complete'), { timeout: 10000 }); await page.waitForTimeout(200);
  result.measurements.mobileNameAccepted = await measure({ width: 390, height: 844 });
  result.measurements.chatAfterCapture = result.measurements.mobileNameAccepted.chat;
  await page.locator('.ai-history-card').screenshot({ path: resolve(out, '04-mobile-name-accepted.png'), animations: 'disabled' });
  await page.locator('.ai-main-card').screenshot({ path: resolve(out, '05-mobile-chat-name-accepted.png'), animations: 'disabled' });

  await page.setViewportSize({ width: 1440, height: 900 }); await page.waitForTimeout(200);
  result.measurements.desktopNameAccepted = await measure({ width: 1440, height: 900 });
  await page.locator('.ai-history-card').screenshot({ path: resolve(out, '06-desktop-name-accepted.png'), animations: 'disabled' });
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Tab');
    result.focus.push(await page.evaluate(() => { const n = document.activeElement; return n instanceof HTMLElement ? { tag: n.tagName.toLowerCase(), ariaLabel: n.getAttribute('aria-label'), role: n.getAttribute('role'), text: (n.textContent ?? '').trim().slice(0, 36), disabled: 'disabled' in n ? n.disabled : false, focusVisible: n.matches(':focus-visible') } : { tag: null }; }));
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const rejectWait = page.waitForResponse(response => pathOf(response.request()) === p.reject, { timeout: 25000 });
  await page.getByRole('button', { name: 'Cancelar' }).click();
  const reject = await rejectWait; result.operations.push({ operation: 'cancel-after-name', status: reject.status() });
  await page.waitForFunction(() => !document.querySelector('section[aria-label="Seguimiento de captura de compañía"]'), { timeout: 10000 });
  result.measurements.mobileAfterCancel = await measure({ width: 390, height: 844 });
  await page.locator('.ai-main-card').screenshot({ path: resolve(out, '07-mobile-after-cancel.png'), animations: 'disabled' });
  result.effects.plusCommandRequests = events.filter(e => e.phase === 'request' && e.path === p.chat && e.exactCommand).length;
  result.effects.view200 = events.filter(e => e.phase === 'response' && e.path === p.view && e.status === 200).length;
  result.effects.nameCaptureRequests = events.filter(e => e.phase === 'request' && e.path === p.capture && e.field === 'name').length;
  result.effects.reject200 = events.filter(e => e.phase === 'response' && e.path === p.reject && e.status === 200).length;
  result.effects.confirmRequests = events.filter(e => e.phase === 'request' && e.path.endsWith('/confirm')).length;
  result.effects.codeCaptureRequests = events.filter(e => e.phase === 'request' && e.path === p.capture && e.field !== 'name').length;
  result.assertions = { exactlyOneCommand: result.effects.plusCommandRequests === 1, oneView200: result.effects.view200 === 1, oneNameCapture: result.effects.nameCaptureRequests === 1, oneCancel200: result.effects.reject200 === 1, noConfirm: result.effects.confirmRequests === 0, noCodeCapture: result.effects.codeCaptureRequests === 0, mobileNoHorizontalOverflow: result.measurements.mobileNameAccepted.doc.width === 390, infoAlertAfterCancel: result.measurements.mobileAfterCancel.alert?.classes.includes('alert-info') ?? false };
  result.conclusion = 'FOCAL_VISUAL_FLOW_COMPLETED';
  return result;
});
await writeFile(resolve(out, 'result.json'), JSON.stringify(observed, null, 2) + '\n', { flag: 'wx' });
process.stdout.write(JSON.stringify(observed, null, 2) + '\n');
