import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const resultPath = resolve('handoffs/014-ligue-rol-pantalla/evidence/DEV-T021-ui-composite-search-result-r8.json');
const allowedEndpoints = [
  'POST /api/auth/login',
  'GET /api/auth/my-screens',
  'GET /api/RAG-MarVirtual/catalog/summary',
  'POST /api/RAG-MarVirtual/conversations/list',
  'POST /api/RAG-MarVirtual/role-screen-link/v1/roles/search',
  'POST /api/RAG-MarVirtual/role-screen-link/v1/screens/search',
  'POST /api/RAG-MarVirtual/role-screen-link/v1/status',
];

const result = await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints }, async page => {
  const searchResponses = [];
  page.on('response', response => {
    if (response.url().includes('/role-screen-link/v1/')) {
      const entry = { route: response.url().split('/').pop(), status: response.status() };
      searchResponses.push(entry);
      if (entry.route === 'search') response.json().then(body => {
        const items = Array.isArray(body?.items) ? body.items : [];
        entry.itemCount = items.length;
        if (response.url().includes('/screens/search')) entry.firstScreen = items.slice(0, 1).map(item => ({ title: item.title ?? null, code: item.code ?? null, applicationCode: item.applicationCode ?? null }))[0] ?? null;
        else entry.firstRole = items.slice(0, 1).map(item => ({ name: item.name ?? null, applicationCode: item.applicationCode ?? null }))[0] ?? null;
      }).catch(() => { entry.body = 'unreadable'; });
    }
  });
  await page.waitForLoadState({ state: 'networkidle', timeout: 8000 }).catch(() => undefined);
  const connector = page.getByRole('button', { name: 'Vincular rol con pantalla' });
  const connectorCount = await connector.count();
  const connectorEnabled = connectorCount === 1 && await connector.isEnabled();
  if (!connectorEnabled) return { search: 'BLOCKED_UI_CONNECTOR', connectorCount, connectorEnabled };
  await connector.click();
  const question = page.locator('input[name="question"]');
  const rolePrompt = page.getByText('¿Qué rol deseas vincular?');
  const earlyReview = page.getByRole('region', { name: 'Resumen del vínculo' });
  const startMode = await Promise.race([
    rolePrompt.waitFor({ timeout: 10000 }).then(() => 'ROLE_SEARCH').catch(() => null),
    earlyReview.waitFor({ timeout: 10000 }).then(() => 'CLIPBOARD_REVIEW').catch(() => null),
  ]);
  if (!startMode) {
    const activeConnectorCount = await page.getByRole('button', { name: 'Vinculando rol y pantalla' }).count();
    const alertTexts = await page.getByRole('alert').allTextContents();
    return { search: 'BLOCKED_UI_START', connectorCount, connectorEnabled, activeConnectorCount, rolePromptVisible: false, reviewVisible: false, visibleAlerts: alertTexts.map(value => value.trim()).filter(Boolean) };
  }
  let roleLabel = null;
  let screenLabel = null;
  if (startMode === 'ROLE_SEARCH') {
    await question.fill('CHOFER-RUTTO WEB');
    await page.getByRole('button', { name: 'Buscar rol' }).click();
    const roleOption = page.getByRole('button', { name: /CHOFER.*RUTTO WEB/i }).first();
    try { await roleOption.waitFor({ timeout: 15000 }); }
    catch {
      const bodyText = await page.locator('body').innerText();
      const visibleRelevantText = bodyText.split('\n').map(value => value.trim()).filter(value => /pantalla|Operadores|Oeradores|rol|CHOFER|coincidencia/i.test(value)).slice(-12);
      return { search: 'ROLE_RESULTS_EMPTY_WITH_SELECTED_SCREEN', selectionPath: startMode, screenLabel, visibleRelevantText, searchResponses };
    }
    roleLabel = await roleOption.innerText();
    await roleOption.click();
    const summary = page.getByRole('region', { name: 'Resumen del vínculo' });
    const screenSearchButton = page.getByRole('button', { name: 'Buscar pantalla' });
    const nextStep = await Promise.race([
      summary.waitFor({ timeout: 12000 }).then(() => 'REVIEW').catch(() => null),
      screenSearchButton.waitFor({ timeout: 12000 }).then(() => 'SCREEN_SEARCH').catch(() => null),
    ]);
    if (nextStep === 'SCREEN_SEARCH') {
      await question.fill('Operadores y Unidades (Operadores) · RUTTO WEB (RUTTO)');
      await screenSearchButton.click();
      const screenOption = page.getByRole('button', { name: /Operadores.*Unidades|Oeradores.*Unidades/i }).first();
      try {
        await screenOption.waitFor({ timeout: 15000 });
      } catch {
        const bodyText = await page.locator('body').innerText();
        const visibleRelevantText = bodyText.split('\n').map(value => value.trim()).filter(value => /pantalla|Operadores|Oeradores|coincidencia|buscar/i.test(value)).slice(-12);
        const visibleButtons = await page.getByRole('button').allTextContents();
        return {
          search: 'SCREEN_RESULTS_EMPTY_OR_UNRENDERED',
          selectionPath: startMode,
          roleLabel,
          screenSearchVisible: await screenSearchButton.isVisible().catch(() => false),
          visibleRelevantText,
          visibleScreenButtons: visibleButtons.map(value => value.trim()).filter(Boolean).slice(-10),
          searchResponses,
        };
      }
      screenLabel = await screenOption.innerText();
      await screenOption.click();
    } else if (nextStep !== 'REVIEW') {
      return { search: 'BLOCKED_AFTER_ROLE_SELECTION', selectionPath: startMode, roleLabel, screenSearchVisible: await screenSearchButton.count() > 0 };
    }
  }

  const summary = page.getByRole('region', { name: 'Resumen del vínculo' });
  await summary.waitFor();
  const summaryText = await summary.innerText();
  const saveButton = page.getByRole('button', { name: 'Guardar', exact: true });
  const saveAvailable = await saveButton.count() === 1 && await saveButton.isVisible();
  const alerts = await page.getByRole('alert').allTextContents();
  await page.getByRole('button', { name: 'Cancelar' }).click();
  return {
    search: 'PASS_FOCAL_UI',
    selectionPath: startMode,
    roleLabel,
    screenLabel,
    statusReachedReview: summaryText.includes('Revisa el rol y la pantalla'),
    saveAvailable,
    saveInvoked: false,
    visibleAlerts: alerts.map(value => value.trim()).filter(Boolean),
    cancelAfterReadOnlyStatus: true,
  };
});

const record = {
  ...result,
  scope: 'A-CHAT DEV: UI search by composite role/screen labels and status only; no save or fixture',
  completedAt: new Date().toISOString(),
};
await writeFile(resultPath, `${JSON.stringify(record, null, 2)}\n`, { flag: 'wx' });
process.stdout.write(`${JSON.stringify(record)}\n`);
