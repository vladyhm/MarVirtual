import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const outputDir = new URL('.', import.meta.url).pathname.replace(/^\//u, '').replaceAll('/', '\\');
const endpointAllowlist = ['POST /api/RAG-MarVirtual/conversations/list'];
const screenshotPath = `${outputDir}composer-focused-settled.png`;

let run;
try {
  run = await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints: endpointAllowlist }, async (page, session) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.locator('#page-title').waitFor({ state: 'visible', timeout: 10000 });
    const route = new URL(page.url()).pathname;
    if (route !== '/administracion-accesos') throw new Error('NORMAL_ROUTE_NOT_REACHED');
    const composer = page.locator('.ai-main-card .card-footer .input-group > input[name="question"]');
    await composer.waitFor({ state: 'visible', timeout: 10000 });
    let networkIdleReached = true;
    try { await page.waitForLoadState('networkidle', { timeout: 8000 }); }
    catch { networkIdleReached = false; }
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    });
    let tabCount = 0;
    let reachedComposer = false;
    for (; tabCount < 24; tabCount += 1) {
      await page.keyboard.press('Tab');
      if (await composer.evaluate(element => element === document.activeElement)) {
        tabCount += 1;
        reachedComposer = true;
        break;
      }
    }
    if (!reachedComposer) throw new Error('COMPOSER_TAB_ORDER_UNAVAILABLE');
    await page.keyboard.press('Shift+Tab');
    // Let the focus-out transition finish before listening for the final focus-in transition.
    await page.waitForTimeout(170);
    await page.evaluate(() => {
      const target = document.querySelector('.ai-main-card .card-footer .input-group > input[name="question"]');
      if (!(target instanceof HTMLElement)) throw new Error('COMPOSER_NOT_FOUND');
      const durations = getComputedStyle(target).transitionDuration.split(',').map(value => {
        const part = value.trim();
        return part.endsWith('ms') ? Number.parseFloat(part) : Number.parseFloat(part) * 1000;
      });
      const timeoutMs = Math.max(...durations, 0) + 100;
      window.__t021FocusTransition = new Promise(resolve => {
        const properties = new Set();
        const finish = fallback => {
          target.removeEventListener('transitionend', onTransitionEnd);
          resolve({ properties: [...properties].sort(), fallback, timeoutMs });
        };
        const onTransitionEnd = event => {
          if (event.target !== target || !['border-color', 'box-shadow'].includes(event.propertyName)) return;
          properties.add(event.propertyName);
          if (properties.has('border-color') && properties.has('box-shadow')) finish(false);
        };
        target.addEventListener('transitionend', onTransitionEnd);
        window.setTimeout(() => finish(true), timeoutMs);
      });
    });
    await page.keyboard.press('Tab');
    const transition = await page.evaluate(() => window.__t021FocusTransition);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const focus = await page.evaluate(() => {
      const active = document.activeElement;
      const target = document.querySelector('.ai-main-card .card-footer .input-group > input[name="question"]');
      const style = target instanceof HTMLElement ? getComputedStyle(target) : null;
      const rect = target instanceof HTMLElement ? target.getBoundingClientRect() : null;
      return {
        targetIsActive: active === target,
        tag: target instanceof HTMLElement ? target.tagName.toLowerCase() : null,
        name: target instanceof HTMLInputElement ? target.name : null,
        focusVisible: target instanceof HTMLElement && target.matches(':focus-visible'),
        outlineStyle: style?.outlineStyle ?? null,
        outlineWidth: style?.outlineWidth ?? null,
        borderColor: style?.borderColor ?? null,
        boxShadow: style?.boxShadow ?? null,
        rect: rect ? { x: rect.x, y: rect.y, width: rect.width, height: rect.height, right: rect.right, bottom: rect.bottom } : null,
      };
    });
    // Capture the exact same focused element immediately after its single style/geometry read.
    await composer.screenshot({ path: screenshotPath, animations: 'disabled' });
    return { session, route, viewport: page.viewportSize(), networkIdleReached, tabCount, transition, focus };
  });
  const s = run.session;
  const report = {
    scenario: 'T021-FOCUS-FINAL-NORMAL-COMPOSER',
    state: 'OBSERVED',
    route: run.route,
    viewport: run.viewport,
    networkIdleReached: run.networkIdleReached,
    browserVersion: s.browserVersion,
    loginStatus: s.loginStatus,
    myScreensStatus: s.myScreensStatus,
    historyStatus: s.historyStatus,
    authorization: s.authorization,
    focusSequence: 'Tab-to-composer / Shift+Tab / Tab-to-composer',
    tabCount: run.tabCount,
    transition: run.transition,
    focus: run.focus,
    events: s.events.map(({ endpoint, status }) => ({ endpoint, status })),
    cleanup: s.cleanup,
    businessRequests: 0,
    registrationStateOpened: false,
    conversationSelected: false,
    controlsActivated: false,
    screenshot: 'composer-focused-settled.png',
  };
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  if (s.loginStatus !== 200 || s.historyStatus !== 200 || s.authorization !== 'HISTORY_ALLOWED' ||
      !run.focus.targetIsActive || run.focus.name !== 'question' || run.focus.focusVisible !== true || run.transition.fallback ||
      run.focus.borderColor !== 'rgb(134, 183, 254)' || !run.focus.boxShadow.includes('rgba(13, 110, 253, 0.25)')) process.exitCode = 2;
} catch (error) {
  const safe = error?.result;
  process.stdout.write(`${JSON.stringify({
    scenario: 'T021-FOCUS-FINAL-NORMAL-COMPOSER',
    state: 'BLOCKED',
    code: ['LOGIN_DEV_FAILED', 'QA_CASE_SETUP_FAILED', 'NORMAL_ROUTE_NOT_REACHED', 'COMPOSER_TAB_ORDER_UNAVAILABLE'].includes(error?.message) ? error.message : 'SCENARIO_FAILED',
    stage: safe?.stage ?? null,
    formHttpStatus: safe?.formHttpStatus ?? null,
    loginStatus: safe?.loginStatus ?? null,
    authentication: safe?.authentication ?? null,
    browserClosed: safe?.cleanup?.browserClosed ?? null,
    businessRequests: 0,
  }, null, 2)}\n`);
  process.exitCode = 3;
}
