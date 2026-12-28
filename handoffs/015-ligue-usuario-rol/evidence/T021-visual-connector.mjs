import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 }
];
const evidence = { spec: 'SPEC015', task: 'T021', state: 'PASS', case: 'TP-015-10 connector fidelity and keyboard activation', candidateUrl: 'http://localhost:4200/administracion-accesos', observations: [], recordedAt: new Date().toISOString() };
const result = await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints: [] }, async (page, session) => {
  if (session.authentication !== 'AUTHENTICATED' || session.loginStatus !== 200) throw new Error('A_CHAT_LOGIN_NOT_VERIFIED');
  await page.waitForURL(/administracion-accesos/u, { timeout: 20000 });
  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    const connectors = page.locator('button.relationship-connector');
    if (await connectors.count() !== 3) throw new Error('CONNECTOR_COUNT_MISMATCH');
    const userRole = connectors.nth(2);
    await userRole.scrollIntoViewIfNeeded();
    const before = await userRole.evaluate(el => ({
      className: el.className,
      ariaPressed: el.getAttribute('aria-pressed'),
      color: getComputedStyle(el).color,
      backgroundColor: getComputedStyle(el).backgroundColor,
      borderColor: getComputedStyle(el).borderColor,
      width: getComputedStyle(el).width,
      height: getComputedStyle(el).height
    }));
    if (!before.className.includes('btn-outline-warning') || before.ariaPressed !== 'false') throw new Error('INACTIVE_CONNECTOR_STYLE_MISMATCH');
    await page.evaluate(() => document.activeElement?.blur());
    let reachedByTab = false;
    for (let step = 0; step < 160; step += 1) {
      await page.keyboard.press('Tab');
      if (await userRole.evaluate(el => document.activeElement === el)) { reachedByTab = true; break; }
    }
    const focus = await userRole.evaluate(el => ({ focused: document.activeElement === el, outlineStyle: getComputedStyle(el).outlineStyle, outlineWidth: getComputedStyle(el).outlineWidth, outlineColor: getComputedStyle(el).outlineColor }));
    if (!reachedByTab || !focus.focused || focus.outlineStyle === 'none' || focus.outlineWidth === '0px') throw new Error('CONNECTOR_KEYBOARD_FOCUS_MISSING');
    await userRole.click();
    await page.mouse.move(0, 0);
    await page.waitForTimeout(500);
    const after = await userRole.evaluate(el => ({ className: el.className, ariaPressed: el.getAttribute('aria-pressed'), color: getComputedStyle(el).color, backgroundColor: getComputedStyle(el).backgroundColor, borderColor: getComputedStyle(el).borderColor, opacity: getComputedStyle(el).opacity, disabled: el.disabled }));
    if (after.ariaPressed !== 'true' || !after.className.includes('bg-warning') || !after.className.includes('text-dark') || after.backgroundColor !== 'rgb(255, 193, 7)' || after.borderColor !== 'rgb(255, 193, 7)' || after.color !== 'rgb(10, 27, 57)') {
      const gates = await page.locator('app-access-admin-page').evaluate(el => { const c = window.ng?.getComponent(el); return c ? { guidedRegistrationActive: c.guidedRegistrationActive(), sendingMessage: c.sendingMessage(), loadingConversation: c.loadingConversation(), pageActive: c.pageActive } : null; });
      throw new Error(`ACTIVE_CONNECTOR_STYLE_MISMATCH:${JSON.stringify({ after, gates })}`);
    }
    const activeCount = await page.locator('button.relationship-connector[aria-pressed="true"]').count();
    if (activeCount !== 1) throw new Error('UNRELATED_CONNECTOR_ACTIVATED');
    await page.screenshot({ path: resolve('handoffs/015-ligue-usuario-rol/evidence', `T021-connector-retest-${viewport.name}.png`), fullPage: true });
    evidence.observations.push({ viewport, connectorCount: 3, inactive: before, keyboardFocus: focus, active: after, onlyUserRoleConnectorActive: activeCount === 1 });
    await page.getByRole('button', { name: 'Cancelar' }).click().catch(() => {});
    await userRole.waitFor({ state: 'visible' });
  }
});
if (result === null) throw new Error('QA_SESSION_FAILED');
const target = resolve('handoffs/015-ligue-usuario-rol/evidence', 'T021-visual-connector-retest.json');
await writeFile(target, `${JSON.stringify(evidence, null, 2)}\n`, { flag: 'wx' });
console.log(JSON.stringify({ state: evidence.state, viewports: evidence.observations.map(x => x.viewport.name), evidence: target }));
