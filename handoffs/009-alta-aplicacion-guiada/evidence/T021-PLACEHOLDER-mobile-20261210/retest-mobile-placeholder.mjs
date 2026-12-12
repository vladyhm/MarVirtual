import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const output = resolve(here, 'run-01');
await mkdir(output, { recursive: false });
const beforeFile = resolve(here, '../T021-NORMAL-microcopy-20261210/run-01/result.json');
const beforeResult = JSON.parse(await readFile(beforeFile, 'utf8'));
const before = beforeResult.viewports['mobile-390x844'];
const result = { authentication: null, authorization: null, viewport: { width: 390, height: 844 }, before: { placeholder: before.placeholder, ariaLabel: before.ariaLabel, placeholderColor: before.placeholderColor, placeholderOpacity: before.placeholderOpacity }, after: null, apiEvents: [] };
const apiAllowed = new Set(['/api/auth/refresh', '/api/auth/my-screens', '/api/auth/logout', '/api/RAG-MarVirtual/conversations/list', '/api/RAG-MarVirtual/context/clear'].map(path => path.toLowerCase()));
await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints: ['POST /api/RAG-MarVirtual/conversations/list'] }, async (page, login) => {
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
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://localhost:4200/administracion-accesos', { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'Asistente para acceso a los sistemas', exact: true }).waitFor({ state: 'visible', timeout: 20000 });
  const composer = page.locator('form.input-group');
  const input = composer.locator('input[name="question"]');
  await input.waitFor({ state: 'visible', timeout: 10000 });
  if (await page.locator('aside[aria-label="Captura de aplicación"]').count() !== 0) throw new Error('APPLICATION_PANEL_UNEXPECTEDLY_VISIBLE');
  const current = await page.evaluate(() => {
    const input = document.querySelector('form.input-group input[name="question"]');
    if (!(input instanceof HTMLInputElement)) return null;
    const css = getComputedStyle(input);
    const placeholder = getComputedStyle(input, '::placeholder');
    return {
      placeholder: input.getAttribute('placeholder'), ariaLabel: input.getAttribute('aria-label'), valueEmpty: input.value === '',
      width: Math.round(input.getBoundingClientRect().width), height: Math.round(input.getBoundingClientRect().height),
      inputColor: css.color, inputBackground: css.backgroundColor, inputFontSize: css.fontSize, inputLineHeight: css.lineHeight,
      placeholderColor: placeholder.color, placeholderOpacity: placeholder.opacity,
    };
  });
  result.after = current;
  if (!current || current.placeholder !== 'Escribe tu consulta…' || current.ariaLabel !== 'Consulta para el asistente' || !current.valueEmpty) throw new Error('MOBILE_PLACEHOLDER_ASSERTION_FAILED');
  await composer.screenshot({ path: resolve(output, 'mobile-390x844-composer-after.png'), animations: 'disabled' });
});
await writeFile(resolve(output, 'result.json'), `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
process.stdout.write(`AUTH=${result.authentication ?? 'UNKNOWN'} CHAT=${result.authorization ?? 'UNKNOWN'} VIEWPORT=390x844 PLACEHOLDER=${result.after?.placeholder ?? 'NONE'} ARIA_LABEL=${result.after?.ariaLabel ?? 'NONE'}\n`);
