import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const out = dirname(fileURLToPath(import.meta.url));
await mkdir(out, { recursive: true });
const p = {
  chat: '/api/rag-marvirtual/chat',
  view: '/api/rag-marvirtual/company-registration/v1/view',
  capture: '/api/rag-marvirtual/company-registration/v1/capture',
  reject: '/api/rag-marvirtual/company-registration/v1/reject',
  confirm: '/api/rag-marvirtual/company-registration/v1/confirm',
};
const allow = Object.values(p).map(path => `POST ${path}`);
const pathOf = request => {
  try { return new URL(request.url()).pathname.toLowerCase(); } catch { return ''; }
};
const round = value => Math.round(value * 10) / 10;
const result = {
  task: 'T013 independent Angular mobile sticky anchor retest; capture Name then Cancel; no company save',
  observedAt: new Date().toISOString(),
  environment: 'Faro Angular http://localhost:4200 with Mantarraya DEV proxy; candidate image exact identity unverified',
  viewport: { width: 390, height: 844 },
  authentication: null,
  operations: [],
  measurements: {},
  assertions: {},
  cleanup: 'runLocalQaCase closes only this QA browser context in finally',
};

const observed = await runLocalQaCase({ alias: 'A-CHAT', allowedEndpoints: allow }, async (page, login) => {
  result.authentication = {
    state: login.authentication,
    loginStatus: login.loginStatus,
    myScreensStatus: login.myScreensStatus,
  };
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForSelector('app-entity-relationships');
  const events = [];
  page.on('request', request => {
    const path = pathOf(request);
    if (Object.values(p).includes(path)) events.push({ phase: 'request', path });
  });
  page.on('response', response => {
    const path = pathOf(response.request());
    if (Object.values(p).includes(path)) events.push({ phase: 'response', path, status: response.status() });
  });

  const measure = () => page.evaluate(() => {
    const element = document.querySelector('app-entity-relationships');
    if (!element) return null;
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return {
      viewport: { width: innerWidth, height: innerHeight },
      windowScrollY: Math.round(window.scrollY * 10) / 10,
      documentScrollHeight: document.documentElement.scrollHeight,
      maxWindowScrollY: Math.max(0, document.documentElement.scrollHeight - innerHeight),
      entityTop: Math.round(rect.top * 10) / 10,
      entityBottom: Math.round(rect.bottom * 10) / 10,
      entityVisible: rect.bottom > 0 && rect.top < innerHeight,
      anchorClass: element.classList.contains('registration-entity-anchor'),
      computedPosition: style.position,
      computedTop: style.top,
      computedZIndex: style.zIndex,
    };
  });

  const base = await measure();
  result.measurements.before = base;
  await page.screenshot({ path: resolve(out, '01-before-registration.png'), fullPage: false, animations: 'disabled' });

  const chatWait = page.waitForResponse(response => pathOf(response.request()) === p.chat, { timeout: 25000 });
  const viewWait = page.waitForResponse(response => pathOf(response.request()) === p.view, { timeout: 25000 });
  await page.locator('button[aria-label="Dar de alta una compañía"]').click();
  const [chat, view] = await Promise.all([chatWait, viewWait]);
  result.operations.push({ operation: 'open-registration-via-plus', chatStatus: chat.status(), viewStatus: view.status() });
  await page.locator('section[aria-label="Seguimiento de captura de compañía"]').waitFor({ state: 'visible', timeout: 10000 });
  const input = page.locator('.ai-main-card input[name="question"]');
  const submit = page.locator('.ai-main-card form button[type="submit"]');
  await input.fill(`QA STICKY ${randomBytes(5).toString('hex').toUpperCase()}`);
  const captureWait = page.waitForResponse(response => pathOf(response.request()) === p.capture, { timeout: 25000 });
  await submit.click();
  const capture = await captureWait;
  result.operations.push({ operation: 'capture-name-once', status: capture.status() });
  await page.waitForFunction(() => document.querySelector('section[aria-label="Seguimiento de captura de compañía"] .border-circle.company-step-complete'), { timeout: 8000 });

  const scrollPlan = await page.evaluate(() => {
    const max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    const y = Math.min(260, max);
    window.scrollTo(0, y);
    return { requestedY: y, maxWindowScrollY: max };
  });
  await page.waitForTimeout(150);
  result.measurements.active = await measure();
  result.measurements.activeScrollPlan = scrollPlan;
  await page.screenshot({ path: resolve(out, '02-registration-active-mobile.png'), fullPage: false, animations: 'disabled' });

  const rejectWait = page.waitForResponse(response => pathOf(response.request()) === p.reject, { timeout: 25000 });
  await page.getByRole('button', { name: 'Cancelar' }).click();
  const reject = await rejectWait;
  result.operations.push({ operation: 'cancel-name-step', status: reject.status() });
  await page.waitForFunction(() => !document.querySelector('section[aria-label="Seguimiento de captura de compañía"]'), { timeout: 10000 });
  const postCancelScroll = await page.evaluate(() => {
    const max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    const y = Math.min(260, max);
    window.scrollTo(0, y);
    return { requestedY: y, maxWindowScrollY: max };
  });
  await page.waitForTimeout(150);
  result.measurements.afterCancel = await measure();
  result.measurements.afterCancelScrollPlan = postCancelScroll;
  result.assertions.noConfirmRequest = events.filter(event => event.phase === 'request' && event.path === p.confirm).length === 0;
  result.assertions.oneNameCapture = events.filter(event => event.phase === 'request' && event.path === p.capture).length === 1;
  result.assertions.oneReject = events.filter(event => event.phase === 'response' && event.path === p.reject && event.status === 200).length === 1;
  result.assertions.stickyActiveAtMobileViewport = result.measurements.active.anchorClass && result.measurements.active.computedPosition === 'sticky' && result.measurements.active.entityVisible && Math.abs(result.measurements.active.entityTop) <= 1;
  result.assertions.anchorReleasedAfterCancel = !result.measurements.afterCancel.anchorClass && result.measurements.afterCancel.computedPosition === 'static';
  result.assertions.releaseObservedOutsideRegistration = result.measurements.afterCancel.entityTop < result.measurements.afterCancelScrollPlan.requestedY;
  result.assertions.noCompanySave = result.assertions.noConfirmRequest;
  result.verdict = result.assertions.stickyActiveAtMobileViewport && result.assertions.anchorReleasedAfterCancel && result.assertions.releaseObservedOutsideRegistration && result.assertions.oneNameCapture && result.assertions.oneReject && result.assertions.noCompanySave ? 'PASS_FOCAL_ANGULAR_MOBILE' : 'PARTIAL_OR_FAIL';
  await page.screenshot({ path: resolve(out, '03-after-cancel-mobile.png'), fullPage: false, animations: 'disabled' });
  return result;
});

await writeFile(resolve(out, 'result.json'), JSON.stringify(observed, null, 2) + '\n', { flag: 'wx' });
process.stdout.write(JSON.stringify(observed, null, 2) + '\n');
