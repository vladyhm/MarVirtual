import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const base = '/api/RAG-MarVirtual/user-role-link/v1';
const allowedEndpoints = ['users/search', 'roles/search', 'status'].map(path => `POST ${base}/${path}`);
const viewports = [{ width: 1280, height: 800 }, { width: 390, height: 844 }];
const results = [];

for (const viewport of viewports) {
  const observed = await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints }, async (page, session) => {
    if (session.authentication !== 'AUTHENTICATED' || session.loginStatus !== 200) throw new Error('A_CHAT_LOGIN_NOT_VERIFIED');
    await page.setViewportSize(viewport);
    await page.waitForURL(/administracion-accesos/u, { timeout: 20000 });
    const api = `${base}/`;
    const user = { userId: '00000000-0000-4000-8000-000000000041', name: 'Usuario QA temporal', userName: 'qa.message.synthetic', email: 'qa.message.synthetic@example.test' };
    const role = { roleId: 29991, name: 'ROL_QA_TEMPORAL', description: 'Fixture de presentación', applicationId: '00000000-0000-4000-8000-000000000042', applicationName: 'Aplicación QA', applicationCode: 'QA015', activeScreenCount: 1 };
    await page.route(`**${api}users/search`, route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: [user] }) }));
    await page.route(`**${api}roles/search`, route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: [role] }) }));
    await page.route(`**${api}status`, route => route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ code: 'SYNTHETIC_SERVICE_UNAVAILABLE', message: 'Detalle interno que no debe mostrarse', stack: 'synthetic-stack' }) }));
    const app = page.locator('app-access-admin-page');
    await app.evaluate((element, values) => {
      const component = window.ng?.getComponent(element);
      if (!component?.selectEntity) throw new Error('COMPONENT_SELECTION_UNAVAILABLE');
      component.selectEntity(values.user);
      component.selectEntity(values.role);
    }, { user: { entityType: 'USER', entityId: user.userId, displayLabel: user.email, insertionText: user.email }, role: { entityType: 'ROLE', entityId: String(role.roleId), displayLabel: `${role.name} · ${role.applicationName} (${role.applicationCode})`, insertionText: `${role.name} · ${role.applicationName} (${role.applicationCode})` } });
    const statusResponse = page.waitForResponse(response => response.request().method() === 'POST' && new URL(response.url()).pathname === `${api}status`);
    await page.getByRole('button', { name: 'Vincular usuario con rol' }).click();
    const response = await statusResponse;
    if (response.status() !== 503) throw new Error('SYNTHETIC_STATUS_FAILURE_NOT_USED');
    const alert = page.getByRole('alert').filter({ hasText: 'No se pudo consultar el estado del vínculo.' });
    await alert.waitFor({ state: 'visible' });
    const style = await alert.evaluate(element => ({ text: element.innerText, classes: element.className, color: getComputedStyle(element).color, backgroundColor: getComputedStyle(element).backgroundColor }));
    if (!style.classes.split(/\s+/u).includes('alert-danger')) throw new Error('DEFAULT_DANGER_CLASS_MISSING');
    if (/synthetic-stack|Detalle interno|SYNTHETIC_SERVICE_UNAVAILABLE/u.test(style.text)) throw new Error('INTERNAL_ERROR_LEAKED');
    if (await page.getByRole('button', { name: 'Guardar', exact: true }).count() !== 0) throw new Error('SAVE_SHOULD_BE_HIDDEN_AFTER_STATUS_ERROR');
    const dimension = await page.locator('html').evaluate(element => ({ scrollWidth: element.scrollWidth, clientWidth: element.clientWidth }));
    await page.getByRole('button', { name: 'Cancelar' }).click();
    return { loginStatus: session.loginStatus, authentication: session.authentication, viewport, simulatedStatusHttp: response.status(), alert: style, saveHidden: true, horizontalOverflow: dimension.scrollWidth > dimension.clientWidth, cancelled: true };
  });
  results.push(observed);
}

const evidence = { spec: 'SPEC015', task: 'T021', case: 'TP-015-12 simulated status-service error uses default Danger and hides Save', results, state: 'PASS focal (UI error path; mocked API)', savedAt: new Date().toISOString() };
const target = resolve('handoffs/015-ligue-usuario-rol/evidence', `T021-status-error-${Date.now()}.json`);
await writeFile(target, `${JSON.stringify(evidence, null, 2)}\n`, { flag: 'wx' });
console.log(JSON.stringify({ state: evidence.state, results: results.map(x => ({ viewport: x.viewport, statusHttp: x.simulatedStatusHttp, alertClass: x.alert.classes, saveHidden: x.saveHidden, horizontalOverflow: x.horizontalOverflow })), evidence: target }));
