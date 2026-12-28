import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const fixture = JSON.parse(await readFile(process.argv[2] ?? '', 'utf8'));
if (fixture.spec !== 'SPEC015' || fixture.task !== 'T020' || !/^[A-F0-9]{32}$/u.test(fixture.marker)) throw new Error('FIXTURE_NOT_READY');
const base = '/api/RAG-MarVirtual/user-role-link/v1';
const allowedEndpoints = ['users/search', 'roles/search'].map(path => `POST ${base}/${path}`);
const viewports = [{ width: 1280, height: 800 }, { width: 390, height: 844 }];
const results = [];

for (const viewport of viewports) {
  const observed = await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints }, async (page, session) => {
    if (session.authentication !== 'AUTHENTICATED' || session.loginStatus !== 200) throw new Error('A_CHAT_LOGIN_NOT_VERIFIED');
    await page.setViewportSize(viewport);
    await page.waitForURL(/administracion-accesos/u, { timeout: 20000 });
    const app = page.locator('app-access-admin-page');
    const refs = {
      user: { entityType: 'USER', entityId: fixture.userIdWithMembership, displayLabel: `qa015_${fixture.marker}`, insertionText: `spec015_${fixture.marker}@example.invalid` },
      role: { entityType: 'ROLE', entityId: '1064', displayLabel: 'Operador · RUTTO WEB (RUTTO)', insertionText: 'Operador · RUTTO WEB (RUTTO)' },
    };
    await app.evaluate((element, values) => {
      const component = window.ng?.getComponent(element);
      if (!component?.selectEntity) throw new Error('COMPONENT_SELECTION_UNAVAILABLE');
      component.selectEntity(values.user);
      component.selectEntity(values.role);
    }, refs);
    const userSearch = page.waitForResponse(r => r.request().method() === 'POST' && new URL(r.url()).pathname === `${base}/users/search`);
    const roleSearch = page.waitForResponse(r => r.request().method() === 'POST' && new URL(r.url()).pathname === `${base}/roles/search`);
    await page.getByRole('button', { name: 'Vincular usuario con rol' }).click();
    const [userResponse, roleResponse] = await Promise.all([userSearch, roleSearch]);
    if (userResponse.status() !== 200 || roleResponse.status() !== 200) throw new Error('LOOKUP_HTTP_FAILED');
    const alert = page.getByRole('alert').filter({ hasText: 'El rol seleccionado no está disponible para asignación.' });
    await alert.waitFor({ state: 'visible' });
    const observedAlert = await alert.evaluate(element => ({ text: element.innerText, classes: element.className, color: getComputedStyle(element).color, backgroundColor: getComputedStyle(element).backgroundColor }));
    if (!observedAlert.classes.split(/\s+/u).includes('alert-warning')) throw new Error('DEFAULT_WARNING_CLASS_MISSING');
    if (!observedAlert.text.includes('al menos una pantalla activa') || !observedAlert.text.includes('Rol–Pantalla')) throw new Error('ACTIONABLE_MESSAGE_MISSING');
    const sidePanel = await page.locator('aside, .user-role-link-panel, [data-testid="user-role-link-panel"]').first().textContent().catch(() => '');
    const documentSize = await page.locator('html').evaluate(element => ({ scrollWidth: element.scrollWidth, clientWidth: element.clientWidth }));
    if (await page.getByRole('button', { name: 'Guardar', exact: true }).count() !== 0) throw new Error('SAVE_SHOULD_NOT_BE_AVAILABLE');
    await page.getByRole('button', { name: 'Cancelar' }).click();
    return { loginStatus: session.loginStatus, authentication: session.authentication, viewport, alert: observedAlert, saveHidden: true, horizontalOverflow: documentSize.scrollWidth > documentSize.clientWidth, cancelled: true };
  });
  results.push(observed);
}

const evidence = { spec: 'SPEC015', task: 'T021', case: 'TP-015-12 corrected ineligible role alert and responsive Warning style', fixtureMarker: fixture.marker, results, state: 'PASS focal', savedAt: new Date().toISOString() };
const target = resolve('handoffs/015-ligue-usuario-rol/evidence', `T021-ineligible-alert-${fixture.marker}.json`);
await writeFile(target, `${JSON.stringify(evidence, null, 2)}\n`, { flag: 'wx' });
console.log(JSON.stringify({ state: evidence.state, results: results.map(x => ({ viewport: x.viewport, alertClass: x.alert.classes, warningText: x.alert.text, saveHidden: x.saveHidden, horizontalOverflow: x.horizontalOverflow })), evidence: target }));
