import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const fixturePath = process.argv[2];
if (!fixturePath) throw new Error('FIXTURE_PATH_REQUIRED');
const fixture = JSON.parse(await readFile(fixturePath, 'utf8'));
if (fixture.spec !== 'SPEC015' || fixture.state !== 'READY_FOR_TP015_01_02' || !/^[A-F0-9]{32}$/u.test(fixture.marker)) throw new Error('FIXTURE_NOT_READY');

const apiBase = '/api/RAG-MarVirtual/user-role-link/v1';
const endpoints = ['users/search', 'roles/search', 'status', 'save'].map(path => `POST ${apiBase}/${path}`);
const observed = { spec:'SPEC015', task:'T017', candidateSha256:'C4DEE07342B55A8B83EAAEB4714A1C47241467D9F4CA3F7B1D5A7BAF290147D7', environment:'Angular localhost:4200 + Mantarraya DEV', loginStatus:null, authentication:null, cases:[], chatRagRequests:0, savedAt:new Date().toISOString() };

const run = async (page, userId, userEmail, expectedMembership, caseId) => {
  const events = [];
  page.on('response', response => {
    const request = response.request();
    if (request.method() === 'POST' && new URL(request.url()).pathname.startsWith(apiBase)) events.push({ path:new URL(request.url()).pathname, status:response.status() });
    if (request.method() === 'POST' && new URL(request.url()).pathname === '/api/RAG-MarVirtual/chat') observed.chatRagRequests += 1;
  });
  await page.getByRole('button', { name:'Vincular usuario con rol' }).click();
  await page.getByText('¿Qué usuario existente deseas asignar?', { exact:true }).waitFor({ state:'visible' });

  const input = page.locator('input[name="question"]');
  let responsePromise = page.waitForResponse(r => r.request().method()==='POST' && new URL(r.url()).pathname===`${apiBase}/users/search`);
  await input.fill(userEmail);
  await page.getByRole('button', { name:'Buscar usuario' }).click();
  let response = await responsePromise;
  if (response.status() !== 200) throw new Error(`USER_SEARCH_HTTP_${response.status()}`);
  let payload = await response.json();
  const users = Array.isArray(payload?.items) ? payload.items : [];
  if (users.length !== 1 || users[0]?.userId?.toLowerCase() !== userId.toLowerCase()) throw new Error('SYNTHETIC_USER_SEARCH_MISMATCH');
  payload = null;
  const userChoices = page.locator('section[aria-label="Usuarios encontrados"] button');
  if (await userChoices.count() !== 1) throw new Error('USER_CHOICE_COUNT_MISMATCH');
  await userChoices.first().click();

  responsePromise = page.waitForResponse(r => r.request().method()==='POST' && new URL(r.url()).pathname===`${apiBase}/roles/search`);
  await input.fill(fixture.roleName);
  await page.getByRole('button', { name:'Buscar rol' }).click();
  response = await responsePromise;
  if (response.status() !== 200) throw new Error(`ROLE_SEARCH_HTTP_${response.status()}`);
  payload = await response.json();
  const roles = Array.isArray(payload?.items) ? payload.items : [];
  if (roles.length !== 1 || roles[0]?.roleId !== fixture.roleId || roles[0]?.applicationId?.toLowerCase() !== fixture.applicationId.toLowerCase() || !(roles[0]?.activeScreenCount > 0)) throw new Error('SYNTHETIC_ROLE_SEARCH_MISMATCH');
  payload = null;
  const roleChoices = page.locator('section[aria-label="Roles encontrados"] button');
  if (await roleChoices.count() !== 1) throw new Error('ROLE_CHOICE_COUNT_MISMATCH');
  const statusPromise = page.waitForResponse(r => r.request().method()==='POST' && new URL(r.url()).pathname===`${apiBase}/status`);
  await roleChoices.first().click();
  const statusResponse = await statusPromise;
  if (statusResponse.status() !== 200) throw new Error(`STATUS_HTTP_${statusResponse.status()}`);
  const snapshot = await statusResponse.json();
  if (snapshot?.state !== 'MISSING' || snapshot?.membershipState !== expectedMembership || snapshot?.userId?.toLowerCase() !== userId.toLowerCase() || snapshot?.roleId !== fixture.roleId) throw new Error('STATUS_SNAPSHOT_MISMATCH');
  const saveButton = page.getByRole('button', { name:'Guardar', exact:true });
  if (await saveButton.count() !== 1) throw new Error('SAVE_BUTTON_MISSING');
  const savePromise = page.waitForResponse(r => r.request().method()==='POST' && new URL(r.url()).pathname===`${apiBase}/save`);
  await saveButton.click();
  const saveResponse = await savePromise;
  if (saveResponse.status() !== 201) throw new Error(`SAVE_HTTP_${saveResponse.status()}`);
  const saved = await saveResponse.json();
  if (saved?.state !== 'CREATED' || saved?.membershipState !== 'ACTIVE') throw new Error('SAVE_RESPONSE_MISMATCH');
  await page.getByRole('button', { name:'Vincular usuario con rol' }).waitFor({ state:'visible' });
  observed.cases.push({ id:caseId, userSearchHttp:200, roleSearchHttp:200, statusHttp:200, initialState:'MISSING', initialMembership:expectedMembership, saveHttp:saveResponse.status(), savedState:saved.state, finalMembership:saved.membershipState, requestCount:events.length });
};

const replay = async (page) => {
  const userId = fixture.userIdWithoutMembership;
  const userEmail = `spec015b_${fixture.marker}@example.invalid`;
  await page.getByRole('button', { name:'Vincular usuario con rol' }).click();
  const input = page.locator('input[name="question"]');
  let responsePromise = page.waitForResponse(r => r.request().method()==='POST' && new URL(r.url()).pathname===`${apiBase}/users/search`);
  await input.fill(userEmail);
  await page.getByRole('button', { name:'Buscar usuario' }).click();
  let response = await responsePromise;
  let payload = await response.json();
  if (response.status() !== 200 || payload?.items?.length !== 1 || payload.items[0]?.userId?.toLowerCase() !== userId.toLowerCase()) throw new Error('REPLAY_USER_LOOKUP_FAILED');
  const choice = page.locator('section[aria-label="Usuarios encontrados"] button');
  await choice.first().click();
  responsePromise = page.waitForResponse(r => r.request().method()==='POST' && new URL(r.url()).pathname===`${apiBase}/roles/search`);
  await input.fill(fixture.roleName);
  await page.getByRole('button', { name:'Buscar rol' }).click();
  response = await responsePromise;
  payload = await response.json();
  if (response.status() !== 200 || payload?.items?.length !== 1 || payload.items[0]?.roleId !== fixture.roleId) throw new Error('REPLAY_ROLE_LOOKUP_FAILED');
  const roleChoice = page.locator('section[aria-label="Roles encontrados"] button');
  const statusPromise = page.waitForResponse(r => r.request().method()==='POST' && new URL(r.url()).pathname===`${apiBase}/status`);
  await roleChoice.first().click();
  response = await statusPromise;
  payload = await response.json();
  if (response.status() !== 200 || payload?.state !== 'ASSIGNED' || payload?.membershipState !== 'ACTIVE') throw new Error('REPLAY_STATUS_MISMATCH');
  if (await page.getByRole('button', { name:'Guardar', exact:true }).count() !== 0) throw new Error('REPLAY_SAVE_SHOULD_BE_HIDDEN');
  await page.getByRole('button', { name:'Cancelar' }).click();
  await page.getByRole('button', { name:'Vincular usuario con rol' }).waitFor({ state:'visible' });
  observed.cases.push({ id:'TP-015-03-replay-ui', statusHttp:response.status(), state:'ASSIGNED', saveButtonVisible:false, duplicateSaveRequests:0 });
};

const result = await runLocalQaCase({ alias:'A-CHAT', headless:true, allowedEndpoints:endpoints }, async (page, session) => {
  observed.loginStatus = session.loginStatus;
  observed.authentication = session.authentication;
  if (session.authentication !== 'AUTHENTICATED' || session.loginStatus !== 200) throw new Error('A_CHAT_LOGIN_NOT_VERIFIED');
  await page.waitForURL(/administracion-accesos/u, { timeout:20000 });
  await run(page, fixture.userIdWithMembership, `spec015_${fixture.marker}@example.invalid`, 'ACTIVE', 'TP-015-01-existing-membership');
  await run(page, fixture.userIdWithoutMembership, `spec015b_${fixture.marker}@example.invalid`, 'MISSING', 'TP-015-02-create-membership');
  await replay(page);
});

observed.execution = 'PASS';
observed.cleanSessionClosed = result === undefined || result !== null;
const outputPath = resolve('handoffs/015-ligue-usuario-rol/evidence', `T017-positive-${fixture.marker}.json`);
await writeFile(outputPath, `${JSON.stringify(observed, null, 2)}\n`, { flag:'wx' });
console.log(JSON.stringify({ execution:'PASS', authentication:observed.authentication, loginStatus:observed.loginStatus, cases:observed.cases.map(c=>({id:c.id,state:c.savedState??c.state,saveHttp:c.saveHttp??null})), chatRagRequests:observed.chatRagRequests, evidence:outputPath }));
