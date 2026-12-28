import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const fixture = JSON.parse(await readFile(process.argv[2] ?? '', 'utf8'));
if (fixture.spec !== 'SPEC015' || fixture.state !== 'READY_FOR_CHAT_SELECTION') throw new Error('FIXTURE_NOT_READY');
const rag = '/api/RAG-MarVirtual';
const link = `${rag}/user-role-link/v1`;
const allowedEndpoints = [
  `POST ${rag}/chat`,
  `POST ${link}/status`,
  `POST ${link}/save`,
  `POST ${link}/users/search`,
  `POST ${link}/roles/search`,
];
const viewport = process.argv[3] === 'mobile' ? { width:390, height:844 } : { width:1280, height:800 };
const references = (presentation, type) => [
  ...(presentation?.selectableContent?.items ?? []),
  ...(presentation?.selectableContent?.groups ?? []).flatMap(group => group.items ?? []),
].flat().map(fragment => fragment?.entity).filter(entity => entity?.entityType === type);

const observed = await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints }, async (page, session) => {
  if (session.authentication !== 'AUTHENTICATED' || session.loginStatus !== 200) throw new Error('A_CHAT_LOGIN_NOT_VERIFIED');
  await page.waitForURL(/administracion-accesos/u, { timeout: 20000 });
  await page.setViewportSize(viewport);
  const input = page.locator('input[name="question"]');
  const app = page.locator('app-access-admin-page');
  const chat = async (query) => {
    const responsePromise = page.waitForResponse(r => r.request().method() === 'POST' && new URL(r.url()).pathname === `${rag}/chat`);
    await input.fill(query);
    await page.getByRole('button', { name: /Enviar|Enviar consulta|Mandar/u }).last().click().catch(async () => input.press('Enter'));
    const response = await responsePromise;
    if (response.status() !== 200) throw new Error(`CHAT_HTTP_${response.status()}`);
    return response.json();
  };
  const userResult = await chat(`¿Qué usuarios están habilitados en esta aplicación ${fixture.applicationName}?`);
  const roleResult = await chat(`roles de la aplicación ${fixture.applicationName}`);
  const userReferenceData = references(userResult?.presentation, 'USER')[0] ?? null;
  const userReference = page.locator('[data-selectable-entity="USER"]').last();
  const userReferenceVisible = !!userReferenceData && await userReference.count() > 0;
  if (userReferenceVisible) await userReference.click();
  const userSelected = userReferenceVisible ? await app.evaluate(element => { const ref=window.ng?.getComponent(element)?.clipboard().USER; return ref ? { entityId:ref.entityId, insertionText:ref.insertionText } : null; }) : null;

  const roleReferenceData = references(roleResult?.presentation, 'ROLE').find(entity=>entity.insertionText?.includes(fixture.roleName));
  const roleReference = page.locator('[data-selectable-entity="ROLE"]').last();
  const roleReferenceVisible = !!roleReferenceData && await roleReference.count() > 0;
  if (roleReferenceVisible) await roleReference.click();
  const roleSelected = roleReferenceVisible ? await app.evaluate(element => { const ref=window.ng?.getComponent(element)?.clipboard().ROLE; return ref ? { entityId:ref.entityId, insertionText:ref.insertionText } : null; }) : null;

  let statusCode = null, state = null, review = null, cancelled = false;
  const expectedUserInsertion = `spec015r_${fixture.marker}@example.invalid`.toLowerCase();
  if (userSelected?.insertionText?.toLowerCase() === expectedUserInsertion && roleSelected?.insertionText?.toLowerCase().includes(fixture.roleName.toLowerCase())) {
    const statusPromise = page.waitForResponse(r => r.request().method() === 'POST' && new URL(r.url()).pathname === `${link}/status`);
    await page.getByRole('button', { name: 'Vincular usuario con rol' }).click();
    const status = await statusPromise;
    statusCode = status.status();
    if (statusCode === 200) state = await status.json();
      if (state?.state === 'MISSING' && state?.membershipState === 'ACTIVE') {
      review = await app.evaluate(element => {
        const component = window.ng?.getComponent(element);
        return { userId: component?.selectedUserRoleLinkUser()?.userId, roleId: component?.selectedUserRoleLinkRole()?.roleId, step: component?.userRoleLinkStep(), saveVisible: [...element.querySelectorAll('button')].some(button => button.textContent?.trim() === 'Guardar') };
      });
      if (review.userId?.toLowerCase() === fixture.userIdWithMembership.toLowerCase() && String(review.roleId) === String(fixture.roleId) && review.saveVisible) {
        const savePromise = page.waitForResponse(r => r.request().method() === 'POST' && new URL(r.url()).pathname === `${link}/save`);
        await page.getByRole('button', { name: 'Guardar', exact: true }).click();
        const saveResponse = await savePromise;
        review.saveHttp = saveResponse.status();
        if (saveResponse.status() !== 201) throw new Error(`SAVE_HTTP_${saveResponse.status()}`);
        const success = page.getByRole('alert').filter({ hasText: 'Vínculo creado' });
        await success.waitFor({ state:'visible', timeout:10000 }).catch(() => undefined);
        const successAlert=page.getByRole('alert').filter({ hasText: 'Vínculo registrado por el servidor.' });
        review.successAlertVisible = await successAlert.isVisible().catch(() => false);
        review.successAlertClass = review.successAlertVisible ? await successAlert.getAttribute('class') : null;
        review.horizontalOverflow = await page.locator('html').evaluate(element=>element.scrollWidth>element.clientWidth);
      }
    }
  }
  return {
    authentication: session.authentication,
    loginStatus: session.loginStatus,
    viewport,
    userChatHttp: 200,
    userReferenceSelected: userSelected?.insertionText?.toLowerCase() === `spec015r_${fixture.marker}@example.invalid`.toLowerCase(),
    userSelectedInsertionText: userSelected?.insertionText ?? null,
    userSelectedEntityId: userSelected?.entityId ?? null,
    userSelectableReferenceReturned: userReferenceVisible,
    roleChatHttp: 200,
    roleReferenceSelected: roleSelected?.insertionText?.toLowerCase().includes(fixture.roleName.toLowerCase()) ?? false,
    roleSelectableReferenceReturned: roleReferenceVisible,
    statusHttp: statusCode,
    assignmentState: state?.state ?? null,
    membershipState: state?.membershipState ?? null,
    reviewStep: review?.step ?? null,
    saveVisibleBeforeCancel: review?.saveVisible ?? false,
    saveHttp: review?.saveHttp ?? null,
    successAlertVisible: review?.successAlertVisible ?? false,
    successAlertClass: review?.successAlertClass ?? null,
    horizontalOverflow: review?.horizontalOverflow ?? false,
    cancelled,
    businessSaveRequests: review?.saveHttp ? 1 : 0,
    userAnswerHasSelectablePresentation: !!userResult?.presentation?.selectableContent,
    userSelectableReferenceCount: references(userResult?.presentation,'USER').length,
    roleAnswerHasSelectablePresentation: !!roleResult?.presentation?.selectableContent,
    roleSelectableReferenceCount: references(roleResult?.presentation,'ROLE').length,
  };
});

const evidence = {
  spec: 'SPEC015', task: 'T021', case: 'TP-015-10 real chat reference clicks for both selected chips, review, synthetic Save and success alert',
  candidate: 'Angular localhost:4200 + Mantarraya DEV', fixtureMarker: fixture.marker, ...observed, savedAt: new Date().toISOString(),
};
const target = resolve('handoffs/015-ligue-usuario-rol/evidence', `T021-real-chat-selection-${fixture.marker}-${viewport.width}x${viewport.height}.json`);
await writeFile(target, `${JSON.stringify(evidence, null, 2)}\n`, { flag: 'wx' });
console.log(JSON.stringify({ state: evidence.userReferenceSelected && evidence.roleReferenceSelected && evidence.reviewStep === 'REVIEW' && evidence.saveHttp === 201 && evidence.successAlertVisible && evidence.successAlertClass?.includes('alert-success') && !evidence.horizontalOverflow ? 'PASS focal' : 'PARTIAL', viewport:evidence.viewport, userSelectableReferenceReturned: evidence.userSelectableReferenceReturned, roleSelectableReferenceReturned: evidence.roleSelectableReferenceReturned, statusHttp: evidence.statusHttp, reviewStep: evidence.reviewStep, saveHttp: evidence.saveHttp, successAlertClass: evidence.successAlertClass, horizontalOverflow:evidence.horizontalOverflow, evidence: target }));
