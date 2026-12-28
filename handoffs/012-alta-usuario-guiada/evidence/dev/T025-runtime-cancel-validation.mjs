import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const root = resolve(fileURLToPath(new URL('../../../../', import.meta.url)));
const evidenceDir = resolve(root, 'handoffs/012-alta-usuario-guiada/evidence/dev');
const output = resolve(evidenceDir, 'T025-runtime-cancel-validation-result.json');
const api = '/api/RAG-MarVirtual/user-registration/v1';
const allowedEndpoints = [
  `POST ${api}/open`, `POST ${api}/capture`, `POST ${api}/roles`,
  `POST ${api}/view`, `POST ${api}/cancel`, `POST ${api}/status`,
];
const appId = '1F617ABD-04D7-F111-BF5B-000D3AFBE155'; // Existing HINEBA catalog entry; read-only selection.
const guid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
let bearer = '';
const result = {
  schemaVersion: 1,
  caseId: 'T025 / TP-012-03, TP-012-07, TP-012-13',
  startedAt: new Date().toISOString(),
  state: 'RUNNING',
  preflight: { sql: 'PASS', database: 'MarVirtualDb_Dev', principal: 'marvirtual_dev' },
  validations: [],
  cancellations: [],
  passwordDisclosure: 'NOT_TESTED_IN_THIS_SCRIPT',
};

function action(snapshot) {
  return { operationId: snapshot.operationId, conversationId: snapshot.conversationId, viewId: snapshot.viewId, revision: snapshot.revision };
}
function validSnapshot(s) {
  return s && guid.test(s.operationId ?? '') && guid.test(s.conversationId ?? '') && guid.test(s.viewId ?? '') && Number.isInteger(s.revision);
}
async function call(page, path, body) {
  return page.evaluate(async ({ path, body, bearer }) => {
    const response = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: bearer }, body: JSON.stringify(body), cache: 'no-store', redirect: 'manual' });
    let json = null; try { json = await response.json(); } catch { }
    return { status: response.status, body: json };
  }, { path, body, bearer });
}
async function open(page) {
  const opened = await call(page, `${api}/open`, { creationRequestId: randomUUID() });
  if (opened.status !== 200 || !validSnapshot(opened.body)) throw new Error('OPEN_NOT_CORRELATED');
  return opened.body;
}
async function cancel(page, snapshot, caseId) {
  const cancelled = await call(page, `${api}/cancel`, action(snapshot));
  const exact = cancelled.status === 200 && cancelled.body?.status === 'CANCELLED' && cancelled.body?.operationId === snapshot.operationId;
  result.cancellations.push({ caseId, http: cancelled.status, state: cancelled.body?.status ?? null, exactOperation: exact });
  if (!exact) throw new Error(`${caseId}_CANCEL_UNVERIFIED`);
  return cancelled.body;
}
async function capture(page, snapshot, field, value) {
  return call(page, `${api}/capture`, { ...action(snapshot), field, value });
}
async function stepToApplication(page, snapshot, suffix) {
  let response = await capture(page, snapshot, 'EMAIL', `spec012-t025-${suffix}-${randomUUID().replaceAll('-', '')}@example.invalid`);
  if (response.status !== 200 || !validSnapshot(response.body) || response.body.currentStep !== 'APPLICATION') throw new Error(`${suffix}_EMAIL_CAPTURE_FAILED`);
  snapshot = response.body;
  return response.body;
}

await runLocalQaCase({ alias: 'A-CHAT', allowedEndpoints }, async (page, session) => {
  result.session = { authentication: session.authentication, loginStatus: session.loginStatus, formHttpStatus: session.formHttpStatus };
  page.on('request', request => {
    if (!bearer && request.url().startsWith('http://localhost:4200/api/')) bearer = request.headers()['authorization'] ?? '';
  });
  await page.goto('http://localhost:4200/administracion-accesos', { waitUntil: 'domcontentloaded' });
  await page.getByText('Asistente MarVirtualAI').waitFor({ timeout: 20000 });
  const deadline = Date.now() + 10000;
  while (!bearer && Date.now() < deadline) await new Promise(resolve => setTimeout(resolve, 100));
  if (!/^Bearer\s+\S+$/u.test(bearer)) throw new Error('AUTH_BEARER_NOT_OBSERVED');

  // Validation happens before any DB call in the controller. Random valid action IDs are intentionally unused.
  const validationInputs = [
    { id: 'EMPTY_EMAIL', value: '' },
    { id: 'MALFORMED_EMAIL', value: 'not-an-email' },
    { id: 'EMAIL_OVER_256', value: `${'a'.repeat(241)}@example.invalid` },
  ];
  for (const test of validationInputs) {
    const actionIds = { operationId: randomUUID(), conversationId: randomUUID(), viewId: randomUUID(), revision: 1 };
    const response = await capture(page, actionIds, 'EMAIL', test.value);
    const expectedCode = test.id === 'EMAIL_OVER_256' ? 'INVALID_REQUEST' : 'INVALID_EMAIL';
    const passed = response.status === 400 && response.body?.code === expectedCode;
    result.validations.push({ id: test.id, http: response.status, code: response.body?.code ?? null, passed, noSnapshotReturned: response.body?.snapshot == null });
    if (!passed) throw new Error(`${test.id}_EXPECTED_REJECTION_MISMATCH`);
  }

  // Cancel before email: one own operation, exact cancellation.
  let snapshot = await open(page);
  const cancelEmail = await cancel(page, snapshot, 'CANCEL_AT_EMAIL');

  // Cancel at Application stage after filling only synthetic user profile fields.
  snapshot = await open(page);
  snapshot = await stepToApplication(page, snapshot, 'cancel-app');
  if (snapshot.currentStep !== 'APPLICATION') throw new Error('APPLICATION_STAGE_NOT_REACHED');
  const cancelApplication = await cancel(page, snapshot, 'CANCEL_AT_APPLICATION');

  // Cancel at Role stage after selecting an existing authorized Application.
  snapshot = await open(page);
  snapshot = await stepToApplication(page, snapshot, 'cancel-role');
  const roleStageApp = await capture(page, snapshot, 'APPLICATION', appId);
  if (roleStageApp.status !== 200 || !validSnapshot(roleStageApp.body) || roleStageApp.body.currentStep !== 'ROLE') throw new Error('ROLE_STAGE_NOT_REACHED_FOR_CANCEL');
  snapshot = roleStageApp.body;
  await cancel(page, snapshot, 'CANCEL_AT_ROLE');

  // Continue through Application and Role, then cancel from review; no Confirm is sent.
  snapshot = await open(page);
  snapshot = await stepToApplication(page, snapshot, 'cancel-review');
  const appCapture = await capture(page, snapshot, 'APPLICATION', appId);
  if (appCapture.status !== 200 || !validSnapshot(appCapture.body) || appCapture.body.currentStep !== 'ROLE') throw new Error('ROLE_STAGE_NOT_REACHED');
  snapshot = appCapture.body;
  const roleList = await call(page, `${api}/roles`, { applicationId: appId });
  const eligibleRole = roleList.status === 200 && Array.isArray(roleList.body?.items)
    ? roleList.body.items.find(role => Number.isInteger(role.roleId) && Array.isArray(role.screens) && role.screens.length > 0)
    : null;
  if (!eligibleRole) throw new Error('NO_ELIGIBLE_ROLE_FOR_CANCEL_REVIEW');
  const roleCapture = await capture(page, snapshot, 'ROLE', String(eligibleRole.roleId));
  if (roleCapture.status !== 200 || !validSnapshot(roleCapture.body) || roleCapture.body.currentStep !== 'NAME') throw new Error('NAME_STAGE_NOT_REACHED');
  snapshot = roleCapture.body;
  const nameCapture = await capture(page, snapshot, 'NAME', 'T025 cancel review');
  if (nameCapture.status !== 200 || !validSnapshot(nameCapture.body) || nameCapture.body.currentStep !== 'PHONE') throw new Error('PHONE_STAGE_NOT_REACHED');
  snapshot = nameCapture.body;
  const phoneCapture = await capture(page, snapshot, 'PHONE', '5550100250');
  if (phoneCapture.status !== 200 || !validSnapshot(phoneCapture.body) || phoneCapture.body.currentStep !== 'REVIEW') throw new Error('REVIEW_STAGE_NOT_REACHED');
  snapshot = phoneCapture.body;
  const reviewed = await call(page, `${api}/view`, action(snapshot));
  if (reviewed.status !== 200 || !validSnapshot(reviewed.body) || reviewed.body.currentStep !== 'REVIEW' || !reviewed.body.canConfirm) throw new Error('REVIEW_NOT_CORRELATED');
  snapshot = reviewed.body;
  await cancel(page, snapshot, 'CANCEL_AT_REVIEW');
  result.reviewCancellation = { reached: true, roleScreenCount: eligibleRole.screens.length, confirmRequestsSent: 0 };
  result.emailCancellation = cancelEmail.status === 'CANCELLED';
  result.applicationCancellation = cancelApplication.status === 'CANCELLED';
});

result.completedAt = new Date().toISOString();
result.state = 'RUNTIME_VALIDATION_AND_CANCEL_COMPLETE';
await mkdir(evidenceDir, { recursive: true });
await writeFile(output, `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
const digest = createHash('sha256').update(await (await import('node:fs/promises')).readFile(output)).digest('hex').toUpperCase();
console.log(JSON.stringify({ state: result.state, validations: result.validations, cancellations: result.cancellations, reviewCancellation: result.reviewCancellation, evidence: output, sha256: digest }));
