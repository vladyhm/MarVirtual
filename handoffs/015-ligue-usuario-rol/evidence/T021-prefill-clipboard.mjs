import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const fixturePath = process.argv[2];
if (!fixturePath) throw new Error('FIXTURE_PATH_REQUIRED');
const fixture = JSON.parse(await readFile(fixturePath, 'utf8'));
if (fixture.spec !== 'SPEC015' || fixture.state !== 'READY_FOR_TP015_01_02') throw new Error('FIXTURE_NOT_READY');

const base = '/api/RAG-MarVirtual/user-role-link/v1';
const allowedEndpoints = ['users/search', 'roles/search', 'status'].map(path => `POST ${base}/${path}`);
const observed = await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints }, async (page, session) => {
  if (session.authentication !== 'AUTHENTICATED' || session.loginStatus !== 200) throw new Error('A_CHAT_LOGIN_NOT_VERIFIED');
  await page.waitForURL(/administracion-accesos/u, { timeout: 20000 });
  const app = page.locator('app-access-admin-page');
  const refs = {
    user: { entityType: 'USER', entityId: fixture.userIdWithMembership, displayLabel: `qa015_${fixture.marker}`, insertionText: `spec015_${fixture.marker}@example.invalid` },
    role: { entityType: 'ROLE', entityId: String(fixture.roleId), displayLabel: fixture.roleName, insertionText: fixture.roleName },
  };
  const seeded = await app.evaluate((element, values) => {
    const component = window.ng?.getComponent(element);
    if (!component?.selectEntity) return { available: false };
    component.selectEntity(values.user);
    component.selectEntity(values.role);
    return { available: true, userSelected: component.clipboard().USER?.entityId === values.user.entityId, roleSelected: component.clipboard().ROLE?.entityId === values.role.entityId };
  }, refs);
  if (!seeded.available || !seeded.userSelected || !seeded.roleSelected) throw new Error('STRUCTURED_SELECTION_NOT_SEEDED');

  const statusPromise = page.waitForResponse(response => response.request().method() === 'POST' && new URL(response.url()).pathname === `${base}/status`);
  await page.getByRole('button', { name: 'Vincular usuario con rol' }).click();
  const response = await statusPromise;
  if (response.status() !== 200) throw new Error(`STATUS_HTTP_${response.status()}`);
  const status = await response.json();
  if (status.state !== 'MISSING' || status.membershipState !== 'ACTIVE') throw new Error('STATUS_NOT_EXPECTED');

  const result = await app.evaluate(element => {
    const component = window.ng?.getComponent(element);
    return {
      userId: component?.selectedUserRoleLinkUser()?.userId,
      roleId: component?.selectedUserRoleLinkRole()?.roleId,
      step: component?.userRoleLinkStep(),
      notice: component?.userRoleLinkNotice()?.text,
      saveVisible: [...element.querySelectorAll('button')].some(button => button.textContent?.trim() === 'Guardar'),
    };
  });
  if (result.userId?.toLowerCase() !== fixture.userIdWithMembership.toLowerCase() || result.roleId !== fixture.roleId || result.step !== 'REVIEW' || !result.saveVisible) throw new Error('PREFILL_REVIEW_FAILED');
  if (result.notice && /no se pudo validar|no disponible para asignación/u.test(result.notice)) throw new Error('UNEXPECTED_PREFILL_WARNING');
  if (await page.locator('button').filter({ hasText: /^Guardar$/u }).count() !== 1) throw new Error('SAVE_CONFIRMATION_MISSING');
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await page.getByRole('button', { name: 'Vincular usuario con rol' }).waitFor({ state: 'visible' });
  return { loginStatus: session.loginStatus, authentication: session.authentication, selected: { user: true, role: true }, statusHttp: response.status(), state: status.state, membershipState: status.membershipState, prefilledStep: result.step, reviewSaveVisible: result.saveVisible, saveRequests: 0, cancelled: true };
});

const evidence = { spec: 'SPEC015', task: 'T021', case: 'TP-015-01 structured user-and-role prefill without Save', candidate: 'Angular localhost:4200 + Mantarraya DEV', fixtureMarker: fixture.marker, ...observed, savedAt: new Date().toISOString() };
const target = resolve('handoffs/015-ligue-usuario-rol/evidence', `T021-prefill-${fixture.marker}.json`);
await writeFile(target, `${JSON.stringify(evidence, null, 2)}\n`, { flag: 'wx' });
console.log(JSON.stringify({ state: 'PASS', loginStatus: evidence.loginStatus, selected: evidence.selected, statusHttp: evidence.statusHttp, prefilledStep: evidence.prefilledStep, reviewSaveVisible: evidence.reviewSaveVisible, saveRequests: evidence.saveRequests, cancelled: evidence.cancelled, evidence: target }));
