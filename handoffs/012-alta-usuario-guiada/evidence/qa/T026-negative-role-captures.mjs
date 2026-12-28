import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const output = new URL('./T026-negative-role-captures-result.json', import.meta.url);
const base = '/api/RAG-MarVirtual/user-registration/v1';
const appHineba = '1F617ABD-04D7-F111-BF5B-000D3AFBE155';
const roleRevanncha = 9;
const appRutto = '712F433E-F36B-1410-89C6-007ABD9C3A9B';
const roleRuttoNoActiveScreens = 2063;
const guid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const cases = [
  { id: 'ROLE_FROM_OTHER_APPLICATION', applicationId: appHineba, roleId: roleRevanncha },
  { id: 'ROLE_WITHOUT_ACTIVE_SCREENS', applicationId: appRutto, roleId: roleRuttoNoActiveScreens },
];

const result = await runLocalQaCase({
  alias: 'A-CHAT',
  allowedEndpoints: ['open', 'capture', 'cancel'].map(route => `POST ${base}/${route}`),
}, async (page, session) => {
  let bearer = '';
  page.on('request', request => {
    if (!bearer && request.url().startsWith('http://localhost:4200/api/')) {
      bearer = request.headers()['authorization'] ?? '';
    }
  });
  await page.goto('http://localhost:4200/administracion-accesos', { waitUntil: 'domcontentloaded' });
  await page.getByText('Asistente MarVirtualAI').waitFor({ timeout: 20000 });
  const deadline = Date.now() + 10000;
  while (!bearer && Date.now() < deadline) await new Promise(resolve => setTimeout(resolve, 100));
  if (!/^Bearer\s+\S+$/u.test(bearer)) throw new Error('AUTH_BEARER_NOT_OBSERVED');

  const post = async (route, body) => page.evaluate(async ({ path, body, bearer }) => {
    const response = await fetch(path, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: bearer },
      body: JSON.stringify(body), redirect: 'manual', cache: 'no-store',
    });
    let payload = null;
    try { payload = await response.json(); } catch { }
    return { status: response.status, payload };
  }, { path: `${base}/${route}`, body, bearer });
  const validSnapshot = value => value && guid.test(value.operationId ?? '')
    && guid.test(value.conversationId ?? '') && guid.test(value.viewId ?? '')
    && Number.isInteger(value.revision) && value.revision > 0;
  const action = value => ({ operationId: value.operationId, conversationId: value.conversationId, viewId: value.viewId, revision: value.revision });
  const evidence = { loginStatus: session.loginStatus, authentication: session.authentication, cases: [] };

  for (const testCase of cases) {
    let current = null;
    const row = { id: testCase.id, openStatus: null, emailCaptureStatus: null, applicationCaptureStatus: null,
      roleCaptureStatus: null, roleCaptureCode: null, rejectedAsExpected: false, cancelStatus: null,
      cancelState: null, cancelSameOperation: false };
    const opened = await post('open', { creationRequestId: randomUUID() });
    row.openStatus = opened.status;
    if (opened.status !== 200 || !validSnapshot(opened.payload)) {
      evidence.cases.push(row);
      throw new Error(`${testCase.id}_OPEN_NOT_CORRELATED`);
    }
    current = opened.payload;
    try {
      const email = `spec012-t026-${randomUUID().replaceAll('-', '')}@example.invalid`;
      let response = await post('capture', { ...action(current), field: 'EMAIL', value: email });
      row.emailCaptureStatus = response.status;
      if (response.status !== 200 || !validSnapshot(response.payload)) throw new Error(`${testCase.id}_EMAIL_CAPTURE_FAILED`);
      current = response.payload;

      response = await post('capture', { ...action(current), field: 'APPLICATION', value: testCase.applicationId });
      row.applicationCaptureStatus = response.status;
      if (response.status !== 200 || !validSnapshot(response.payload) || response.payload.currentStep !== 'ROLE') {
        throw new Error(`${testCase.id}_APPLICATION_CAPTURE_FAILED`);
      }
      current = response.payload;

      response = await post('capture', { ...action(current), field: 'ROLE', value: String(testCase.roleId) });
      row.roleCaptureStatus = response.status;
      row.roleCaptureCode = typeof response.payload?.code === 'string' && /^[A-Z][A-Z0-9_]{0,63}$/u.test(response.payload.code)
        ? response.payload.code : null;
      row.rejectedAsExpected = response.status === 404 && row.roleCaptureCode === 'ROLE_NOT_ELIGIBLE';
    } finally {
      const cancelled = await post('cancel', action(current));
      row.cancelStatus = cancelled.status;
      row.cancelState = typeof cancelled.payload?.status === 'string' ? cancelled.payload.status : null;
      row.cancelSameOperation = cancelled.payload?.operationId === current.operationId
        && cancelled.payload?.conversationId === current.conversationId
        && cancelled.payload?.viewId === current.viewId;
      evidence.cases.push(row);
    }
    if (!row.rejectedAsExpected || row.cancelStatus !== 200 || row.cancelState !== 'CANCELLED' || !row.cancelSameOperation) {
      throw new Error(`${testCase.id}_REJECTION_OR_CANCEL_NOT_VERIFIED`);
    }
  }
  return evidence;
});

const safe = {
  executedAt: new Date().toISOString(),
  loginStatus: Number.isInteger(result.loginStatus) ? result.loginStatus : null,
  authentication: ['AUTHENTICATED', 'REJECTED', 'NOT_VERIFIED', 'UNVERIFIED'].includes(result.authentication) ? result.authentication : 'NOT_VERIFIED',
  cases: Array.isArray(result.cases) ? result.cases.map(row => ({ ...row })) : [],
};
await writeFile(output, `${JSON.stringify(safe, null, 2)}\n`, { flag: 'wx' });
process.stdout.write(`login=${safe.loginStatus ?? 'NONE'} auth=${safe.authentication} cases=${safe.cases.length} results=${safe.cases.map(row => `${row.id}:${row.roleCaptureStatus ?? 'NONE'}/${row.cancelState ?? 'UNKNOWN'}`).join(',')}\n`);
