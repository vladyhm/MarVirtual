import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const root = resolve('handoffs/014-ligue-rol-pantalla/evidence');
const fixture = JSON.parse(await readFile(resolve(root, 'DEV-T016-role-screen-fixture.json'), 'utf8'));
if (fixture.state !== 'READY' || !/^[A-F0-9]{8}$/u.test(fixture.marker)) throw new Error('SPEC014_FIXTURE_NOT_READY');
const roleName = `SPEC014_QA_${fixture.marker}`;
const screenCode = roleName;
const base = '/api/RAG-MarVirtual/role-screen-link/v1';
const result = {
  spec: '014-ligue-rol-pantalla',
  case: 'TP-014-01 Developer positive UI integration',
  environment: 'DEV localhost:4200 -> tunnel API localhost:15009 -> SQL DEV',
  alias: 'A-CHAT',
  fixture: { marker: fixture.marker, applicationCode: fixture.applicationCode, roleId: fixture.roleId, screenId: fixture.screenId },
  writes: 0,
  requests: [],
  startedAt: new Date().toISOString(),
};

await runLocalQaCase({
  alias: 'A-CHAT',
  allowedEndpoints: [
    'GET /api/RAG-MarVirtual/catalog/summary',
    'POST /api/RAG-MarVirtual/role-screen-link/v1/roles/search',
    'POST /api/RAG-MarVirtual/role-screen-link/v1/screens/search',
    'POST /api/RAG-MarVirtual/role-screen-link/v1/status',
    'POST /api/RAG-MarVirtual/role-screen-link/v1/save',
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
  await input.fill(roleName);
  await page.getByRole('button', { name: 'Buscar rol' }).click();
  const roles = page.locator('[aria-label="Roles encontrados"] button');
  await roles.first().waitFor({ state: 'visible' });
  if (await roles.count() !== 1 || !(await roles.first().innerText()).includes(roleName)) throw new Error('SPEC014_ROLE_SEARCH_NOT_EXACT');
  await roles.first().click();
  await input.fill(screenCode);
  await page.getByRole('button', { name: 'Buscar pantalla' }).click();
  const screens = page.locator('[aria-label="Pantallas encontradas"] button');
  await screens.first().waitFor({ state: 'visible' });
  if (await screens.count() !== 1 || !(await screens.first().innerText()).includes(screenCode)) throw new Error('SPEC014_SCREEN_SEARCH_NOT_EXACT');
  await screens.first().click();
  const review = page.locator('[aria-label="Resumen del vínculo"]');
  await review.waitFor({ state: 'visible' });
  const missing = page.getByRole('button', { name: 'Guardar' });
  await missing.waitFor({ state: 'visible' });
  if (!(await review.innerText()).includes(roleName) || !(await review.innerText()).includes(screenCode)) throw new Error('SPEC014_REVIEW_MISMATCH');
  const saveResponse = page.waitForResponse(response => new URL(response.url()).pathname.toLowerCase() === `${base}/save`.toLowerCase(), { timeout:20000 });
  await missing.click();
  const response = await saveResponse;
  result.saveStatus = response.status();
  result.writes = response.status() === 201 ? 1 : 0;
  result.successNotice = await page.getByText('Vínculo registrado por el servidor.', { exact:true }).isVisible().catch(()=>false);
  result.saveResponseCreated = response.status() === 201;
  result.linkConfirmed = result.saveResponseCreated && result.successNotice;
});

result.completedAt = new Date().toISOString();
await mkdir(root, { recursive:true });
await writeFile(resolve(root, 'DEV-T017-positive-e2e-result.json'), `${JSON.stringify(result,null,2)}\n`, { flag:'wx' });
process.stdout.write(JSON.stringify({ saveStatus:result.saveStatus??null, linkConfirmed:result.linkConfirmed??false, requests:result.requests, writes:result.writes })+'\n');
if (!result.linkConfirmed) process.exitCode = 1;
