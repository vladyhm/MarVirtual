import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const endpoint = '/api/RAG-MarVirtual/user-role-link/v1/users/search';
const result = await runLocalQaCase({
  alias: 'A-CHAT',
  headless: true,
  allowedEndpoints: [`POST ${endpoint}`],
}, async (page, session) => {
  await page.waitForURL(/administracion-accesos/u, { timeout: 20000 });
  const connector = page.getByRole('button', { name: 'Vincular usuario con rol' });
  await connector.waitFor({ state: 'visible' });
  await connector.click();
  await page.getByText('¿Qué usuario existente deseas asignar?', { exact: true }).waitFor({ state: 'visible' });

  const query = 'spec015-readonly-no-match-20261216';
  const responsePromise = page.waitForResponse((response) => {
    const request = response.request();
    return request.method() === 'POST' && new URL(request.url()).pathname === endpoint;
  });
  await page.locator('input[name="question"]').fill(query);
  await page.getByRole('button', { name: 'Buscar usuario' }).click();
  const response = await responsePromise;
  let itemCount = null;
  try {
    const payload = await response.json();
    itemCount = Array.isArray(payload?.items) ? payload.items.length : null;
  } catch { /* only the status/count are retained */ }

  await page.getByRole('button', { name: 'Cancelar' }).click();
  const restoredConnector = page.getByRole('button', { name: 'Vincular usuario con rol' });
  await restoredConnector.waitFor({ state: 'visible' });
  return {
    authentication: session.authentication,
    loginStatus: session.loginStatus,
    connectorVisible: true,
    promptVisible: true,
    searchStatus: response.status(),
    resultCount: itemCount,
    cancelReturnedToIdle: true,
    businessWritesAllowed: false,
  };
});

console.log(JSON.stringify(result));
