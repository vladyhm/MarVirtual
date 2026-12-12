import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const outputDir = new URL('.', import.meta.url).pathname.replace(/^\//u, '').replaceAll('/', '\\');
const screenshotPath = `${outputDir}composer-focused.png`;
const endpointAllowlist = ['POST /api/RAG-MarVirtual/conversations/list'];

const focusState = async page => page.evaluate(() => {
  const element = document.activeElement;
  if (!(element instanceof HTMLElement)) return null;
  const style = getComputedStyle(element);
  return {
    tag: element.tagName.toLowerCase(),
    id: element.id || null,
    name: element instanceof HTMLInputElement ? element.name : null,
    ariaLabel: element.getAttribute('aria-label'),
    focusVisible: element.matches(':focus-visible'),
    outlineStyle: style.outlineStyle,
    outlineWidth: style.outlineWidth,
    outlineColor: style.outlineColor,
    borderColor: style.borderColor,
    boxShadow: style.boxShadow,
  };
});

let result;
try {
  result = await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints: endpointAllowlist }, async (page, session) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.locator('#page-title').waitFor({ state: 'visible', timeout: 10000 });
    const route = new URL(page.url()).pathname;
    if (route !== '/administracion-accesos') throw new Error('NORMAL_ROUTE_NOT_REACHED');
    const composer = page.locator('.ai-main-card .card-footer .input-group > input[name="question"]');
    await composer.waitFor({ state: 'visible', timeout: 10000 });
    await page.evaluate(() => {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    });
    const initial = await focusState(page);
    const sequence = [];
    let reachedComposer = false;
    for (let index = 0; index < 24; index += 1) {
      await page.keyboard.press('Tab');
      const current = await focusState(page);
      sequence.push(current ? { tag: current.tag, id: current.id, name: current.name, ariaLabel: current.ariaLabel, focusVisible: current.focusVisible } : null);
      if (await composer.evaluate(element => element === document.activeElement)) {
        reachedComposer = true;
        break;
      }
    }
    if (!reachedComposer) throw new Error('COMPOSER_NOT_REACHED_BY_TAB');
    const focused = await focusState(page);
    await composer.screenshot({ path: screenshotPath, animations: 'disabled' });
    await page.keyboard.press('Shift+Tab');
    const shiftTab = await focusState(page);
    await page.keyboard.press('Tab');
    const tabReturn = await focusState(page);
    return {
      route,
      viewport: page.viewportSize(),
      initial,
      tabSequence: sequence,
      focused,
      shiftTab: shiftTab ? { tag: shiftTab.tag, id: shiftTab.id, name: shiftTab.name, ariaLabel: shiftTab.ariaLabel, focusVisible: shiftTab.focusVisible } : null,
      tabReturn,
      screenshot: 'composer-focused.png',
      session,
    };
  });
  const session = result.session;
  const report = {
    scenario: 'T021-FOCUS-NORMAL-COMPOSER',
    state: 'OBSERVED',
    route: result.route,
    viewport: result.viewport,
    browserVersion: session.browserVersion,
    loginStatus: session.loginStatus,
    myScreensStatus: session.myScreensStatus,
    historyStatus: session.historyStatus,
    authorization: session.authorization,
    events: session.events.map(({ endpoint, status }) => ({ endpoint, status })),
    initial: result.initial,
    tabSequence: result.tabSequence,
    focused: result.focused,
    shiftTab: result.shiftTab,
    tabReturn: result.tabReturn,
    screenshot: result.screenshot,
    cleanup: session.cleanup,
    businessRequests: 0,
    registrationStateOpened: false,
    conversationSelected: false,
    actionsActivated: false,
  };
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  if (session.loginStatus !== 200 || session.historyStatus !== 200 || session.authorization !== 'HISTORY_ALLOWED' ||
      result.focused.name !== 'question' || result.focused.borderColor !== 'rgb(134, 183, 254)' ||
      !result.focused.boxShadow.includes('0.25rem') || result.shiftTab?.name === 'question' || result.tabReturn.name !== 'question') {
    process.exitCode = 2;
  }
} catch (error) {
  const safeResult = error?.result;
  process.stdout.write(`${JSON.stringify({
    scenario: 'T021-FOCUS-NORMAL-COMPOSER',
    state: 'BLOCKED',
    code: ['LOGIN_DEV_FAILED', 'QA_CASE_SETUP_FAILED', 'NORMAL_ROUTE_NOT_REACHED', 'COMPOSER_NOT_REACHED_BY_TAB'].includes(error?.message)
      ? error.message : 'SCENARIO_FAILED',
    stage: safeResult?.stage ?? null,
    formHttpStatus: safeResult?.formHttpStatus ?? null,
    loginStatus: safeResult?.loginStatus ?? null,
    authentication: safeResult?.authentication ?? null,
    browserClosed: safeResult?.cleanup?.browserClosed ?? null,
    businessRequests: 0,
  }, null, 2)}\n`);
  process.exitCode = 3;
}
