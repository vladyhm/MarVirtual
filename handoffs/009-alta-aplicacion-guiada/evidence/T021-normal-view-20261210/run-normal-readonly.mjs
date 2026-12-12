import { mkdir } from 'node:fs/promises';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const outputDir = new URL('.', import.meta.url).pathname.replace(/^\//u, '').replaceAll('/', '\\');
const screenshotPath = `${outputDir}normal-entities-1440x900.png`;
const endpointAllowlist = ['POST /api/RAG-MarVirtual/conversations/list'];

const focusInfo = async page => page.evaluate(() => {
  const el = document.activeElement;
  if (!(el instanceof HTMLElement)) return null;
  const css = getComputedStyle(el);
  let href = null;
  if (el instanceof HTMLAnchorElement) {
    try { const url = new URL(el.href); href = url.origin === location.origin ? url.pathname : '[external]'; }
    catch { href = '[invalid]'; }
  }
  return {
    tag: el.tagName.toLowerCase(), id: el.id || null, role: el.getAttribute('role'),
    ariaLabel: el.getAttribute('aria-label'), title: el.getAttribute('title'),
    href, focusVisible: el.matches(':focus-visible'), outlineStyle: css.outlineStyle,
    outlineWidth: css.outlineWidth, outlineColor: css.outlineColor,
    boxShadow: css.boxShadow === 'none' ? 'none' : 'present',
  };
});

const contrastSnapshot = async page => page.evaluate(() => {
  const parse = value => {
    const m = value.match(/rgba?\((\d+(?:\.\d+)?),\s*(\d+(?:\.\d+)?),\s*(\d+(?:\.\d+)?)(?:,\s*([\d.]+))?\)/u);
    return m ? [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])] : null;
  };
  const luminance = rgb => {
    const linear = rgb.slice(0, 3).map(value => {
      const c = value / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  };
  const nodes = [
    ['page-title', document.querySelector('#page-title')],
    ['entity-heading', document.querySelector('#entity-relationships-title')],
    ['application-action', document.querySelector('button[aria-label="Dar de alta una aplicación"]')],
  ];
  const measurements = nodes.map(([name, el]) => {
    if (!el) return { name, found: false };
    const css = getComputedStyle(el);
    let background = null;
    for (let node = el; node; node = node.parentElement) {
      const candidate = parse(getComputedStyle(node).backgroundColor);
      if (candidate && candidate[3] >= 0.99) { background = candidate; break; }
    }
    const foreground = parse(css.color);
    const ratio = foreground && background
      ? ((Math.max(luminance(foreground), luminance(background)) + 0.05) /
        (Math.min(luminance(foreground), luminance(background)) + 0.05))
      : null;
    return {
      name, found: true, tag: el.tagName.toLowerCase(), color: css.color,
      effectiveBackground: background ? `rgb(${background[0]}, ${background[1]}, ${background[2]})` : null,
      contrastRatio: ratio === null ? null : Number(ratio.toFixed(2)),
      fontSize: css.fontSize, fontWeight: css.fontWeight,
      className: typeof el.className === 'string' ? el.className.slice(0, 100) : null,
    };
  });
  const root = getComputedStyle(document.documentElement);
  const tokenNames = ['--bs-body-color', '--bs-body-bg', '--bs-primary', '--bs-success', '--border-color'];
  const tokens = Object.fromEntries(tokenNames.map(name => [name, root.getPropertyValue(name).trim() || null]));
  return { measurements, tokens };
});

let outcome;
try {
  outcome = await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints: endpointAllowlist }, async (page, session) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.locator('#page-title').waitFor({ state: 'visible', timeout: 10000 });
    const route = new URL(page.url()).pathname;
    if (route !== '/administracion-accesos') throw new Error('NORMAL_ROUTE_NOT_REACHED');
    const initialFocus = await focusInfo(page);
    const tabSequence = [];
    for (let index = 0; index < 10; index += 1) {
      await page.keyboard.press('Tab');
      tabSequence.push(await focusInfo(page));
    }
    await page.keyboard.press('Shift+Tab');
    const shiftTab = await focusInfo(page);
    const styles = await contrastSnapshot(page);
    let screenshot = false;
    try {
      await page.locator('app-entity-relationships').screenshot({ path: screenshotPath, animations: 'disabled' });
      screenshot = true;
    } catch { /* record unavailable without blocking safe read-only observations */ }
    return { session, route, viewport: page.viewportSize(), initialFocus, tabSequence, shiftTab, styles, screenshot };
  });
  const session = outcome.session;
  const report = {
    scenario: 'T021-NORMAL-READONLY', state: 'OBSERVED',
    route: outcome.route, viewport: outcome.viewport,
    browserVersion: session.browserVersion,
    loginStatus: session.loginStatus, myScreensStatus: session.myScreensStatus,
    historyStatus: session.historyStatus, authorization: session.authorization,
    events: session.events.map(({ endpoint, status }) => ({ endpoint, status })),
    initialFocus: outcome.initialFocus, tabSequence: outcome.tabSequence,
    shiftTab: outcome.shiftTab, styles: outcome.styles,
    screenshot: outcome.screenshot ? 'normal-entities-1440x900.png' : null,
    cleanup: session.cleanup,
    businessRequests: 0, registrationStateOpened: false,
  };
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  if (session.loginStatus !== 200 || session.historyStatus !== 200 || session.authorization !== 'HISTORY_ALLOWED' || !outcome.screenshot) process.exitCode = 2;
} catch (error) {
  const safeResult = error?.result;
  process.stdout.write(`${JSON.stringify({
    scenario: 'T021-NORMAL-READONLY', state: 'BLOCKED',
    code: error?.message === 'LOGIN_DEV_FAILED' ? 'LOGIN_DEV_FAILED' : error?.message === 'QA_CASE_SETUP_FAILED' ? 'QA_CASE_SETUP_FAILED' : 'SCENARIO_FAILED',
    stage: safeResult?.stage ?? null,
    formHttpStatus: safeResult?.formHttpStatus ?? null,
    loginStatus: safeResult?.loginStatus ?? null,
    authentication: safeResult?.authentication ?? null,
    browserClosed: safeResult?.cleanup?.browserClosed ?? null,
    businessRequests: 0,
  }, null, 2)}\n`);
  process.exitCode = 3;
}
