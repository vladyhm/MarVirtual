import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const root = resolve('handoffs/014-ligue-rol-pantalla/evidence');
const base = '/api/RAG-MarVirtual/role-screen-link/v1';
const requests = [];
const allowedEndpoints = [
  'GET /api/RAG-MarVirtual/catalog/summary',
  'POST /api/RAG-MarVirtual/chat',
  'POST /api/RAG-MarVirtual/conversations/list',
  ...['roles/search', 'screens/search', 'status'].map((path) => `POST ${base}/${path}`),
];

const result = await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints }, async (page) => {
  page.on('response', async (response) => {
    const path = new URL(response.url()).pathname.toLowerCase();
    if (!path.startsWith(base.toLowerCase())) return;
    const item = { path: path.slice(base.length), status: response.status() };
    try { item.state = (await response.json()).state ?? null; } catch {}
    requests.push(item);
  });
  await page.goto('http://localhost:4200/administracion-accesos', { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => undefined);

  const input = page.locator('input[name="question"]');
  const submit = page.locator('form button[type="submit"]');
  const selectReference = async (query, type, namePattern) => {
    await input.fill(query);
    const response = page.waitForResponse((r) => new URL(r.url()).pathname.toLowerCase() === '/api/rag-marvirtual/chat', { timeout: 30000 });
    await submit.click();
    const chatResponse = await response;
    if (chatResponse.status() !== 200) throw new Error(`CHAT_HTTP_${chatResponse.status()}`);
    const choice = page.locator(`[data-selectable-entity="${type}"]`).filter({ hasText: namePattern }).last();
    await choice.waitFor({ state: 'visible', timeout: 30000 });
    const label = (await choice.innerText()).trim();
    const id = await choice.getAttribute('data-entity-id');
    if (typeof id !== 'string' || !id.trim()) throw new Error(`MISSING_${type}_REFERENCE_ID`);
    await choice.click();
    return { label, id };
  };

  const role = await selectReference('dame los roles de RUTTO WEB', 'ROLE', /CHOFER/i);
  const screen = await selectReference('dame las pantallas de RUTTO WEB', 'SCREEN', /Oeradores/i);
  const cards = await page.locator('[data-clipboard-box]').evaluateAll((elements) => elements.map((element) => ({
    entity: element.getAttribute('data-clipboard-box'),
    label: (element.textContent ?? '').trim(),
    id: element.getAttribute('data-entity-id'),
  })));
  const roleCard = cards.find((card) => card.entity === 'ROLE');
  const screenCard = cards.find((card) => card.entity === 'SCREEN');
  if (!roleCard || !screenCard) throw new Error('BOTH_SELECTION_CARDS_NOT_PRESENT');

  await page.getByRole('button', { name: 'Vincular rol con pantalla' }).click();
  const summary = page.getByRole('region', { name: 'Resumen del vínculo' });
  await summary.waitFor({ state: 'visible', timeout: 20000 });
  await page.waitForTimeout(500);
  const summaryText = await summary.innerText();
  const saveAvailable = await summary.getByRole('button', { name: 'Guardar', exact: true }).isVisible().catch(() => false);
  const rolesSearchCount = requests.filter((item) => item.path === '/roles/search').length;
  const screensSearchCount = requests.filter((item) => item.path === '/screens/search').length;
  const status = requests.findLast((item) => item.path === '/status') ?? null;
  const cancel = page.getByRole('button', { name: 'Cancelar' });
  await cancel.click();
  return {
    case: 'TP-014-02 both upper selections preloaded',
    roleSelected: role.label,
    screenSelected: screen.label,
    roleCardIdMatchesSelected: roleCard.id === role.id,
    screenCardIdMatchesSelected: screenCard.id === screen.id,
    roleCardLabel: roleCard.label,
    screenCardLabel: screenCard.label,
    summaryContainsRole: /CHOFER/i.test(summaryText),
    summaryContainsScreen: /Operadores/i.test(summaryText),
    summaryText,
    status,
    rolesSearchCount,
    screensSearchCount,
    saveAvailable,
    saveRequests: requests.filter((item) => item.path === '/save'),
    canceled: true,
  };
});

const record = {
  spec: '014',
  testerIndependent: true,
  environment: 'Faro DEV localhost:4200 -> API proxy/tunnel -> SQL DEV',
  ...result,
  completedAt: new Date().toISOString(),
  businessWrites: 0,
  secretValuesRecorded: false,
};
await writeFile(resolve(root, 'TEST-T023-preselection-http-ui-result.json'), `${JSON.stringify(record, null, 2)}\n`, { flag: 'wx' });
process.stdout.write(`${JSON.stringify(record)}\n`);
if (!record.roleCardIdMatchesSelected || !record.screenCardIdMatchesSelected || !record.summaryContainsRole || !record.summaryContainsScreen || record.saveAvailable || record.saveRequests.length) process.exitCode = 1;
