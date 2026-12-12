import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const output = resolve(here, 'run-01');
await mkdir(output, { recursive: false });
const endpoints = ['POST /api/RAG-MarVirtual/conversations/list'];
const result = { authentication: null, authorization: null, route: null, viewports: {}, apiEvents: [] };
const apiAllowed = new Set(['/api/auth/refresh', '/api/auth/my-screens', '/api/auth/logout', '/api/RAG-MarVirtual/conversations/list', '/api/RAG-MarVirtual/context/clear'].map(path => path.toLowerCase()));
const routeResult = await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints: endpoints }, async (page, login) => {
  result.authentication = login.authentication;
  result.authorization = login.authorization;
  if (login.authentication !== 'AUTHENTICATED' || login.authorization !== 'HISTORY_ALLOWED') throw new Error('AUTHORIZATION_PRECONDITION_FAILED');
  await page.route('**/api/**', async route => {
    const request = route.request();
    const path = new URL(request.url()).pathname.toLowerCase();
    if (apiAllowed.has(path)) { await route.continue(); return; }
    await route.abort();
  });
  page.on('response', response => {
    const request = response.request();
    const url = new URL(request.url());
    if (url.origin === 'http://localhost:4200' && url.pathname.toLowerCase().startsWith('/api/')) result.apiEvents.push({ method: request.method(), path: url.pathname, status: response.status() });
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://localhost:4200/administracion-accesos', { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'Asistente para acceso a los sistemas', exact: true }).waitFor({ state: 'visible', timeout: 20000 });
  const form = page.locator('form.input-group');
  const input = form.locator('input[name="question"]');
  const emptyHint = page.locator('.ai-chat > p.text-muted').filter({ hasText: 'Escribe una consulta sobre usuarios, roles o pantallas de acceso.' });
  await input.waitFor({ state: 'visible', timeout: 10000 });
  await emptyHint.waitFor({ state: 'visible', timeout: 10000 });
  if (await page.locator('aside[aria-label="Captura de aplicación"]').count() !== 0) throw new Error('APPLICATION_PANEL_UNEXPECTEDLY_VISIBLE');
  if (await input.inputValue() !== '') throw new Error('COMPOSER_NOT_EMPTY');
  result.route = new URL(page.url()).pathname;
  for (const viewport of [{ name: 'desktop-1440x900', width: 1440, height: 900 }, { name: 'mobile-390x844', width: 390, height: 844 }]) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.waitForTimeout(150);
    const style = await page.evaluate(() => {
      const input = document.querySelector('form.input-group input[name="question"]');
      const hint = document.querySelector('.ai-chat > p.text-muted');
      if (!(input instanceof HTMLInputElement) || !(hint instanceof HTMLElement)) return null;
      const inputCss = getComputedStyle(input);
      const placeholderCss = getComputedStyle(input, '::placeholder');
      const hintCss = getComputedStyle(hint);
      return {
        placeholder: input.getAttribute('placeholder'),
        ariaLabel: input.getAttribute('aria-label'),
        valueEmpty: input.value === '',
        inputColor: inputCss.color,
        inputBackground: inputCss.backgroundColor,
        inputFontSize: inputCss.fontSize,
        inputLineHeight: inputCss.lineHeight,
        inputBorderColor: inputCss.borderColor,
        placeholderColor: placeholderCss.color,
        placeholderOpacity: placeholderCss.opacity,
        helperText: hint.textContent?.trim() ?? '',
        helperHasTextMuted: hint.classList.contains('text-muted'),
        helperColor: hintCss.color,
        helperFontSize: hintCss.fontSize,
        helperLineHeight: hintCss.lineHeight,
        helperVisible: hint.getClientRects().length > 0,
      };
    });
    if (!style || style.placeholder !== 'Escribe tu consulta sobre accesos…' || style.ariaLabel !== 'Consulta para el asistente' || !style.valueEmpty || !style.helperHasTextMuted || !style.helperVisible) throw new Error('COMPOSER_MICROCOPY_ASSERTION_FAILED');
    await form.screenshot({ path: resolve(output, `${viewport.name}-composer.png`), animations: 'disabled' });
    await emptyHint.screenshot({ path: resolve(output, `${viewport.name}-text-muted.png`), animations: 'disabled' });
    result.viewports[viewport.name] = style;
  }
});
result.session = { authentication: result.authentication, authorization: result.authorization };
await writeFile(resolve(output, 'result.json'), `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
process.stdout.write(`AUTH=${result.authentication ?? 'UNKNOWN'} CHAT=${result.authorization ?? 'UNKNOWN'} ROUTE=${result.route ?? 'NONE'} VIEWPORTS=${Object.keys(result.viewports).join(',')} API_CALLS=${result.apiEvents.length}\n`);
