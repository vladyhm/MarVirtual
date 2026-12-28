import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const viewports = [{ width: 1280, height: 800 }, { width: 390, height: 844 }];
const results = [];
for (const viewport of viewports) {
  const result = await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints: [] }, async (page, session) => {
    if (session.authentication !== 'AUTHENTICATED' || session.loginStatus !== 200) throw new Error('A_CHAT_LOGIN_NOT_VERIFIED');
    await page.setViewportSize(viewport);
    await page.waitForURL(/administracion-accesos/u, { timeout: 20000 });
    await page.getByRole('button', { name: 'Vincular usuario con rol' }).click();
    const alert = page.getByRole('alert').filter({ hasText: 'Selecciona el usuario y el rol que deseas vincular.' });
    await alert.waitFor({ state: 'visible' });
    const style = await alert.evaluate(element => ({ text: element.innerText, classes: element.className }));
    if (!style.classes.split(/\s+/u).includes('alert-info')) throw new Error('DEFAULT_INFO_CLASS_MISSING');
    if (await page.getByRole('button', { name: 'Guardar', exact: true }).count() !== 0) throw new Error('SAVE_SHOULD_BE_HIDDEN');
    const dimension = await page.locator('html').evaluate(element => ({ scrollWidth: element.scrollWidth, clientWidth: element.clientWidth }));
    await page.getByRole('button', { name: 'Cancelar' }).click();
    return { loginStatus: session.loginStatus, viewport, alert: style, saveHidden: true, horizontalOverflow: dimension.scrollWidth > dimension.clientWidth, cancelled: true };
  });
  results.push(result);
}
const evidence = { spec: 'SPEC015', task: 'T021', case: 'TP-015-12 empty-capture info alert, no write, desktop/mobile', results, state: 'PASS focal', savedAt: new Date().toISOString() };
const target = resolve('handoffs/015-ligue-usuario-rol/evidence', `T021-info-alert-${Date.now()}.json`);
await writeFile(target, `${JSON.stringify(evidence, null, 2)}\n`, { flag: 'wx' });
console.log(JSON.stringify({ state: evidence.state, results: results.map(x => ({ viewport: x.viewport, alertClass: x.alert.classes, saveHidden: x.saveHidden, horizontalOverflow: x.horizontalOverflow })), evidence: target }));
