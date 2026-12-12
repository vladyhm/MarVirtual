import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { installT013R16Observers } from './runner.mjs';

const out = dirname(fileURLToPath(import.meta.url));
await mkdir(out, { recursive: true });
await writeFile(resolve(out, 'tester-single-run-claim.json'), JSON.stringify({ task: 'T013 visual r16', state: 'CLAIMED', at: new Date().toISOString() }) + '\n', { flag: 'wx' });
const routes = ['/api/rag-marvirtual/guided-conversation/v1/open', '/api/rag-marvirtual/company-registration/v1/view', '/api/rag-marvirtual/company-registration/v1/capture', '/api/rag-marvirtual/guided-conversation/v1/cancel'];
const allowedEndpoints = routes.map(path => `POST ${path}`);
const round = value => Math.round(value * 10) / 10;
const result = {
  task: 'T013 r16 visual: one synthetic + command, open/view, Name capture, Cancel; no Code/Save',
  observedAt: new Date().toISOString(),
  environment: 'Angular localhost:4200 + Mantarraya DEV proxy; observed in DEV, OCI image identity not attributed',
  authentication: null,
  operations: [],
  measurements: {},
  focus: [],
  scroll: {},
  effects: { companyOpen: 0, companyView: 0, companyNameCapture: 0, cancel: 0, codeCapture: 0, confirm: 0 },
  stoppedAt: null,
  cleanup: 'runLocalQaCase closes only this QA browser context in finally',
};
const checkpoint = async name => writeFile(resolve(out, `checkpoint-${name}.json`), JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
const measure = (page, viewport) => page.evaluate(({ viewport }) => {
  const round = value => Math.round(value * 10) / 10;
  const track = document.querySelector('.company-guided-capture');
  const circles = [...(track?.querySelectorAll('.border-circle') ?? [])].map((node, index) => {
    const rect = node.getBoundingClientRect(); const style = getComputedStyle(node); const marker = getComputedStyle(node, '::before');
    return { index, complete: node.classList.contains('company-step-complete'), center: { x: round(rect.left + rect.width / 2), y: round(rect.top + rect.height / 2) }, borderLeft: { width: style.borderLeftWidth, color: style.borderLeftColor }, marker: { width: marker.width, height: marker.height, background: marker.backgroundColor, border: marker.borderColor, radius: marker.borderRadius } };
  });
  const alert = document.querySelector('.ai-main-card .card-header [role="alert"]'); const alertStyle = alert ? getComputedStyle(alert) : null;
  const cancel = [...document.querySelectorAll('button')].find(node => node.textContent?.trim() === 'Cancelar');
  const save = [...document.querySelectorAll('button')].find(node => node.textContent?.trim() === 'Guardar');
  const chat = document.querySelector('.ai-chat'); const chatRect = chat?.getBoundingClientRect();
  return {
    viewport,
    document: { width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight, scrollY: round(window.scrollY) },
    timeline: track ? { className: track.className, rect: (() => { const rect = track.getBoundingClientRect(); return { x: round(rect.x), y: round(rect.y), width: round(rect.width), height: round(rect.height) }; })(), circles } : null,
    alert: alert && alertStyle ? { className: alert.className, role: alert.getAttribute('role'), color: alertStyle.color, background: alertStyle.backgroundColor, border: alertStyle.borderColor } : null,
    buttons: {
      cancel: cancel ? { present: true, disabled: cancel.disabled, className: cancel.className, color: getComputedStyle(cancel).color, background: getComputedStyle(cancel).backgroundColor } : { present: false },
      save: save ? { present: true, disabled: save.disabled, className: save.className } : { present: false },
    },
    chat: chat ? { clientHeight: chat.clientHeight, scrollHeight: chat.scrollHeight, scrollTop: round(chat.scrollTop), maxScrollTop: chat.scrollHeight - chat.clientHeight, rect: { top: round(chatRect.top), bottom: round(chatRect.bottom) } } : null,
  };
}, { viewport });

const returned = await runLocalQaCase({ alias: 'A-CHAT', allowedEndpoints }, async (page, login) => {
  result.authentication = { state: login.authentication, loginStatus: login.loginStatus, myScreensStatus: login.myScreensStatus };
  const observer = installT013R16Observers(page);
  try {
    if (login.authentication !== 'AUTHENTICATED' || login.loginStatus !== 200 || login.myScreensStatus !== 200) {
      result.stoppedAt = 'AUTHENTICATION_NOT_VERIFIED'; return result;
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.locator('app-entity-relationships').waitFor({ state: 'visible', timeout: 15000 });
    const plus = page.locator('button[aria-label="Dar de alta una compañía"]');
    const viewWait = observer.waitFor('companyView', 25000);
    const opened = await observer.activateAndWait('open', plus, 25000);
    result.operations.push(opened); await checkpoint('open-response');
    const viewed = await viewWait;
    const viewMetadata = { operation: 'companyView', method: viewed.request().method(), path: '/api/RAG-MarVirtual/company-registration/v1/view', status: viewed.status() };
    result.operations.push(viewMetadata);
    await page.locator('section[aria-label="Seguimiento de captura de compañía"]').waitFor({ state: 'visible', timeout: 10000 });
    await page.setViewportSize({ width: 1440, height: 900 });
    result.measurements.desktopPending = await measure(page, { width: 1440, height: 900 });
    await page.locator('.ai-history-card').screenshot({ path: resolve(out, '01-desktop-timeline-pending.png'), animations: 'disabled' });
    await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(200);
    result.measurements.mobilePending = await measure(page, { width: 390, height: 844 });
    result.scroll.beforeName = result.measurements.mobilePending.chat;
    await page.locator('.ai-history-card').screenshot({ path: resolve(out, '02-mobile-timeline-pending.png'), animations: 'disabled' });
    await page.locator('.ai-main-card input[name="question"]').fill(`QA T013 VISUAL ${randomBytes(5).toString('hex').toUpperCase()}`);
    const capture = await observer.activateAndWait('companyCapture', page.locator('.ai-main-card form button[type="submit"]'), 25000);
    result.operations.push({ ...capture, field: 'name' }); await checkpoint('name-capture-response');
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
      result.focus.push(await page.evaluate(() => { const node = document.activeElement; return node instanceof HTMLElement ? { tag: node.tagName.toLowerCase(), role: node.getAttribute('role'), ariaLabel: node.getAttribute('aria-label'), text: (node.textContent ?? '').trim().slice(0, 36), disabled: 'disabled' in node ? node.disabled : false, focusVisible: node.matches(':focus-visible') } : { tag: null }; }));
    }
    await page.setViewportSize({ width: 390, height: 844 });
    const cancelled = await observer.activateAndWait('cancel', page.getByRole('button', { name: 'Cancelar' }), 25000);
    result.operations.push(cancelled); await checkpoint('cancel-response');
    await page.waitForFunction(() => !document.querySelector('section[aria-label="Seguimiento de captura de compañía"]'), { timeout: 10000 });
    result.measurements.mobileAfterCancel = await measure(page, { width: 390, height: 844 });
    await page.locator('.ai-main-card').screenshot({ path: resolve(out, '06-mobile-after-cancel.png'), animations: 'disabled' });
    result.stoppedAt = 'FOCAL_COMPLETED';
  } catch (error) {
    result.stoppedAt = 'STOPPED_ON_FIRST_ERROR';
    result.error = String(error?.message ?? 'UNKNOWN').split('\n')[0].slice(0, 200);
  } finally {
    await page.waitForTimeout(50).catch(() => undefined);
    result.observed = observer.observed.map(item => ({ operation: item.operation, method: item.method, path: item.path, status: item.status, durationMs: item.durationMs, correlationId: item.correlationId }));
    result.effects.companyOpen = result.observed.filter(item => item.operation === 'open').length;
    result.effects.companyView = result.observed.filter(item => item.operation === 'companyView').length;
    result.effects.companyNameCapture = result.observed.filter(item => item.operation === 'companyCapture').length;
    result.effects.cancel = result.observed.filter(item => item.operation === 'cancel').length;
    result.effects.codeCapture = result.observed.filter(item => item.operation === 'companyCapture' && item.field === 'code').length;
    result.effects.confirm = result.observed.filter(item => item.path.endsWith('/confirm')).length;
    observer.dispose();
  }
  return result;
});
await writeFile(resolve(out, 'result.json'), JSON.stringify(returned, null, 2) + '\n', { flag: 'wx' });
process.stdout.write(JSON.stringify(returned, null, 2) + '\n');
