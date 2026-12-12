import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const output = resolve(here, 'T001-application-capture');
const name = 'T033 Aplicación visual sintética';
const endpoints = [
  'POST /api/RAG-MarVirtual/guided-conversation/v1/open',
  'POST /api/RAG-MarVirtual/guided-conversation/v1/cancel',
  'POST /api/RAG-MarVirtual/application-registration/v1/view',
  'POST /api/RAG-MarVirtual/application-registration/v1/capture',
  'POST /api/RAG-MarVirtual/application-registration/v1/status',
  'POST /api/RAG-MarVirtual/application-registration/v1/confirm',
];
const observed = [];

await mkdir(output, { recursive: true });
const result = await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints: endpoints }, async (page, login) => {
  page.on('response', response => {
    const request = response.request();
    const url = new URL(request.url());
    if (url.origin === 'http://localhost:4200' && url.pathname.toLowerCase().startsWith('/api/')) {
      observed.push({ method: request.method(), path: url.pathname, status: response.status() });
    }
  });
  if (login.authentication !== 'AUTHENTICATED' || login.authorization !== 'HISTORY_ALLOWED') {
    return { login: { authentication: login.authentication, authorization: login.authorization, loginStatus: login.loginStatus ?? null, myScreensStatus: login.myScreensStatus ?? null, historyStatus: login.historyStatus ?? null, stage: login.stage ?? null, routePath: login.routePath ?? null }, abortedBeforeBusinessFlow: true };
  }
  await page.goto('http://localhost:4200/administracion-accesos', { waitUntil: 'domcontentloaded' });
  const start = page.getByRole('button', { name: 'Dar de alta una aplicación', exact: true });
  await start.waitFor({ state: 'visible' });
  await start.click();
  const panel = page.locator('aside[aria-label="Captura de aplicación"]');
  await panel.waitFor({ state: 'visible' });
  const input = page.locator('input[name="question"]');
  await input.waitFor({ state: 'visible' });
  await input.fill(name);
  await page.getByRole('button', { name: 'Capturar dato de aplicación' }).click();
  await page.getByRole('region', { name: 'Seguimiento de captura de aplicación' }).getByText(name, { exact: true }).waitFor({ state: 'visible' });
  await page.getByRole('region', { name: 'Seguimiento de captura de aplicación' }).getByText('Pendiente', { exact: true }).waitFor({ state: 'visible' });
  await page.locator('.ai-chat').getByText('¿Cuál es el código de la aplicación?', { exact: true }).waitFor({ state: 'visible' });

  const measure = async viewport => page.evaluate(({ viewport, name }) => {
    const panel = document.querySelector('aside[aria-label="Captura de aplicación"]');
    const timeline = document.querySelector('[aria-label="Seguimiento de captura de aplicación"]');
    const chat = document.querySelector('.ai-chat');
    const accepted = timeline?.querySelector('.border-circle.company-step-complete');
    const pending = timeline?.querySelector('.border-circle:not(.company-step-complete)');
    const style = node => {
      if (!node) return null;
      const css = getComputedStyle(node);
      const rect = node.getBoundingClientRect();
      return {
        rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
        color: css.color, backgroundColor: css.backgroundColor,
        borderColor: css.borderColor, borderWidth: css.borderWidth,
        fontFamily: css.fontFamily, fontSize: css.fontSize, lineHeight: css.lineHeight,
      };
    };
    const messageTexts = [...(chat?.querySelectorAll('.ai-msg') ?? [])].map(node => node.innerText.trim());
    return {
      viewport, documentScrollY: window.scrollY,
      state: { nameAccepted: timeline?.innerText.includes(name) ?? false, codePending: timeline?.innerText.includes('Pendiente') ?? false },
      panel: style(panel), timeline: style(timeline), acceptedMarker: style(accepted), pendingMarker: style(pending), chat: style(chat),
      chatOnly: { promptVisible: messageTexts.includes('¿Cuál es el código de la aplicación?'), syntheticNameVisible: messageTexts.some(text => text.includes(name)), messageCount: messageTexts.length },
      panelDoesNotRepeatPrompt: !(panel?.innerText.includes('¿Cuál es el código de la aplicación?') ?? false),
      sidePanelText: panel?.innerText.trim() ?? '',
    };
  }, { viewport: await page.evaluate(() => ({ width: innerWidth, height: innerHeight })), name });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(250);
  await page.screenshot({ path: resolve(output, 'desktop-1440x900.png') });
  const desktop = await measure({ width: 1440, height: 900 });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(250);
  await page.screenshot({ path: resolve(output, 'mobile-panel-390x844.png') });
  const mobilePanel = await measure({ width: 390, height: 844 });
  await page.locator('.ai-chat').scrollIntoViewIfNeeded();
  await page.screenshot({ path: resolve(output, 'mobile-chat-390x844.png') });
  const mobileChat = await measure({ width: 390, height: 844 });

  const captureEvents = observed.filter(item => endpoints.some(endpoint => endpoint.toLowerCase() === `${item.method} ${item.path}`.toLowerCase()));
  const nonCaptureApi = observed.filter(item => !endpoints.some(endpoint => endpoint.toLowerCase() === `${item.method} ${item.path}`.toLowerCase()) && item.path.toLowerCase().includes('application'));
  if (nonCaptureApi.length) throw new Error('UNEXPECTED_APPLICATION_CATALOG_OR_SEARCH_REQUEST');
  if (!desktop.state.nameAccepted || !desktop.state.codePending || !desktop.panelDoesNotRepeatPrompt || !desktop.chatOnly.promptVisible) throw new Error('DESKTOP_CAPTURE_ASSERTION_FAILED');
  if (!mobilePanel.state.nameAccepted || !mobilePanel.state.codePending || !mobilePanel.panelDoesNotRepeatPrompt) throw new Error('MOBILE_CAPTURE_ASSERTION_FAILED');

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
  await page.waitForFunction(() => !document.querySelector('aside[aria-label="Captura de aplicación"]'), null, { timeout: 15000 });
  await page.waitForTimeout(400);
  const cancelled = await page.evaluate(name => ({
    panelClosed: !document.querySelector('aside[aria-label="Captura de aplicación"]'),
    syntheticNameAbsentFromChat: !document.querySelector('.ai-chat')?.innerText.includes(name),
  }), name);
  return { login: { authentication: login.authentication, authorization: login.authorization, loginStatus: login.loginStatus, historyStatus: login.historyStatus }, desktop, mobilePanel, mobileChat, captureEvents, nonCaptureApi, cancelled };
});

await writeFile(resolve(output, 'result.json'), `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
await writeFile(resolve(output, 'network-events.json'), `${JSON.stringify(observed.filter(item => item.path.toLowerCase().includes('application-registration') || item.path.toLowerCase().includes('guided-conversation')), null, 2)}\n`, { flag: 'wx' });
if (result.abortedBeforeBusinessFlow) {
  process.stdout.write(`AUTH=${result.login.authentication} LOGIN=${result.login.loginStatus ?? 'NONE'} MY_SCREENS=${result.login.myScreensStatus ?? 'NONE'} AUTHORIZATION=${result.login.authorization} HISTORY=${result.login.historyStatus ?? 'NONE'} ROUTE=${result.login.routePath ?? 'NONE'} STAGE=${result.login.stage ?? 'NONE'} BUSINESS_FLOW=NOT_STARTED\n`);
} else {
  process.stdout.write(`AUTH=${result.login.authentication} HISTORY=${result.login.historyStatus} CAPTURE_EVENTS=${result.captureEvents.map(item => `${item.method} ${item.path}=${item.status}`).join(',')} NON_CAPTURE_APP_API=${result.nonCaptureApi.length} CANCEL_PANEL_CLOSED=${result.cancelled.panelClosed} TEMP_NAME_ABSENT=${result.cancelled.syntheticNameAbsentFromChat}\n`);
}
