import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const root = resolve('handoffs/014-ligue-rol-pantalla/evidence');
const base = '/api/RAG-MarVirtual/role-screen-link/v1';
const result = {
  spec: '014-ligue-rol-pantalla',
  case: 'Developer authenticated read-only integration smoke',
  environment: 'DEV localhost:4200 -> tunnel API localhost:15009',
  alias: 'A-CHAT',
  startedAt: new Date().toISOString(),
  writes: 0,
  requests: [],
};

await runLocalQaCase({
  alias: 'A-CHAT',
  allowedEndpoints: [
    'GET /api/RAG-MarVirtual/catalog/summary',
    'POST /api/RAG-MarVirtual/role-screen-link/v1/roles/search',
    'POST /api/RAG-MarVirtual/role-screen-link/v1/screens/search',
    'POST /api/RAG-MarVirtual/role-screen-link/v1/status',
  ],
}, async page => {
  page.on('response', response => {
    const path = new URL(response.url()).pathname.toLowerCase();
    if (path.startsWith(base.toLowerCase())) result.requests.push({ path: path.slice(base.length), status: response.status() });
  });
  await page.goto('http://localhost:4200/administracion-accesos', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Vincular rol con pantalla' }).click();
  const input = page.locator('input[name="question"]');
  await input.waitFor({ state: 'visible' });
  await input.fill('a');
  await page.getByRole('button', { name: 'Buscar rol' }).click();
  const roles = page.locator('[aria-label="Roles encontrados"] button');
  await roles.first().waitFor({ state: 'visible' });
  result.rolesSearch = { optionCount: await roles.count() };
  await roles.first().click();
  await input.fill('a');
  await page.getByRole('button', { name: 'Buscar pantalla' }).click();
  const screens = page.locator('[aria-label="Pantallas encontradas"] button');
  await screens.first().waitFor({ state: 'visible' });
  result.screensSearch = { optionCount: await screens.count() };
  await screens.first().click();
  const review = page.locator('[aria-label="Resumen del vínculo"]');
  await review.waitFor({ state: 'visible' });
  const reviewText = await review.innerText();
  const stateVisible = reviewText.includes('Guardar') ? 'MISSING'
    : reviewText.includes('ya tiene asignada') ? 'LINKED' : 'UNKNOWN';
  await page.getByRole('button', { name: 'Cancelar' }).click();
  result.statusCheck = {
    statusRequestObserved: result.requests.some(request => request.path === '/status' && request.status === 200),
    stateVisibleBeforeCancel: stateVisible,
    cancelledWithoutSave: !result.requests.some(request => request.path === '/save'),
  };
});

result.completedAt = new Date().toISOString();
await mkdir(root, { recursive: true });
await writeFile(resolve(root, 'DEV-T017-readonly-smoke-result.json'), `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
process.stdout.write(`${JSON.stringify({ rolesSearch: result.rolesSearch, screensSearch: result.screensSearch, statusCheck: result.statusCheck, writes: result.writes })}\n`);
