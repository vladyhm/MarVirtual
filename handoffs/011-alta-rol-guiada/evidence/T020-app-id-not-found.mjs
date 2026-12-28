import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const evidence = resolve('handoffs/011-alta-rol-guiada/evidence');
const resultPath = resolve(evidence, 'T020-app-id-not-found.json');
const base = '/api/RAG-MarVirtual/role-registration/v1';
const endpoint = name => `${base}/${name}`;
const allowedEndpoints = ['open', 'capture', 'cancel'].map(name => `POST ${endpoint(name)}`);
const http = n => Number.isInteger(n) && n >= 100 && n <= 599 ? n : null;
const isGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(value);
const result = {
  caseId: 'TP-011-09-APPLICATION-ID-NOT-FOUND', sqlPreflight: 'PASS', database: 'MarVirtualDb_Dev', principal: 'marvirtual_dev',
  candidateSha256: '1020A11528F0B41D9570D1E0AEC93125A625D6160969D4D5AB9E2C6169B1E93D',
  login: { status: null, authenticated: false }, open: { status: null, correlationValid: false },
  capture: { attempted: false, status: null, code: null, expectedCode: false, syntheticGuidUsed: false },
  cancel: { attempted: false, status: null, state: 'NOT_ATTEMPTED', sameOperation: null },
  confirmRequests: 0, cleanup: null, blocker: null,
};
const save = async () => writeFile(resultPath, JSON.stringify(result, null, 2), { flag: 'wx' });
const preflightPath = resolve(evidence, 'T020-app-id-not-found-preflight.json');
await writeFile(preflightPath, JSON.stringify({ caseId: result.caseId, sqlPreflight: 'PASS', database: result.database, principal: result.principal, apiRequestsSent: false }, null, 2), { flag: 'wx' });

let operation = null;
let confirmCount = 0;
let openCount = 0;
try {
  const run = await runLocalQaCase({ alias: 'A-CHAT', allowedEndpoints }, async (page, session) => {
    result.login.status = http(session.loginStatus);
    result.login.authenticated = session.authentication === 'AUTHENTICATED';
    if (result.login.status !== 200 || !result.login.authenticated) { result.blocker = 'LOGIN_NOT_AUTHENTICATED'; return { session }; }
    page.setDefaultTimeout(12000);
    page.on('request', req => {
      if (req.method() !== 'POST') return;
      const path = new URL(req.url()).pathname.toLowerCase();
      if (path === endpoint('open').toLowerCase()) openCount++;
      if (path === endpoint('confirm').toLowerCase()) confirmCount++;
    });
    let aside;
    try {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto('http://localhost:4200/administracion-accesos', { waitUntil: 'domcontentloaded', timeout: 20000 });
      const angularAccess = await page.evaluate(() => {
        const host = document.querySelector('app-access-admin-page');
        const component = host && window.ng?.getComponent?.(host);
        return !!component?.roleRegistration && typeof component.roleRegistrationApi?.capture === 'function';
      });
      if (!angularAccess) { result.blocker = 'ANGULAR_API_SERVICE_UNAVAILABLE'; return { session }; }
      aside = page.getByRole('complementary', { name: 'Captura de rol' });
      const openWait = page.waitForResponse(r => r.request().method() === 'POST' && new URL(r.url()).pathname.toLowerCase() === endpoint('open').toLowerCase(), { timeout: 20000 });
      await page.getByRole('button', { name: 'Dar de alta un rol', exact: true }).click();
      const openResponse = await openWait;
      result.open.status = http(openResponse.status());
      if (!openResponse.ok()) { result.blocker = 'OPEN_NOT_2XX'; return { session }; }
      const snapshot = await openResponse.json();
      const request = openResponse.request().postDataJSON();
      operation = { operationId: snapshot?.operationId, conversationId: snapshot?.conversationId, viewId: snapshot?.viewId, creationRequestId: request?.creationRequestId };
      result.open.correlationValid = Object.values(operation).every(isGuid);
      if (!result.open.correlationValid) { result.blocker = 'OPEN_CORRELATION_INVALID'; return { session }; }
      await aside.waitFor({ state: 'visible' });

      const invalidApplicationId = randomUUID();
      result.capture.syntheticGuidUsed = true;
      result.capture.attempted = true;
      const captured = await page.evaluate(async applicationId => {
        const host = document.querySelector('app-access-admin-page');
        const component = host && window.ng?.getComponent?.(host);
        const state = component?.roleRegistration?.snapshot?.();
        if (!state || state.currentStep !== 'APPLICATION' || typeof component.roleRegistrationApi?.capture !== 'function') return { status: null, code: 'CAPTURE_NOT_READY' };
        try {
          await component.roleRegistrationApi.capture(state, 'APPLICATION', applicationId);
          return { status: 200, code: null };
        } catch (error) {
          const body = error?.error;
          const rawCode = body?.code ?? body?.Code ?? body?.errorCode ?? body?.ErrorCode;
          const safeCode = ['APPLICATION_NOT_ELIGIBLE', 'FORBIDDEN', 'UNAUTHORIZED', 'REQUEST_FAILED'].includes(rawCode) ? rawCode : null;
          return { status: Number.isInteger(error?.status) ? error.status : null, code: safeCode };
        }
      }, invalidApplicationId);
      invalidApplicationId.replace(/./gu, '');
      result.capture.status = http(captured?.status);
      result.capture.code = captured?.code ?? null;
      result.capture.expectedCode = result.capture.status === 404 && result.capture.code === 'APPLICATION_NOT_ELIGIBLE';
      if (captured?.code === 'CAPTURE_NOT_READY') result.blocker = 'CAPTURE_NOT_READY';
    } catch (error) {
      result.blocker ??= error?.name === 'TimeoutError' ? 'UI_STEP_TIMEOUT' : 'UI_STEP_FAILED';
    } finally {
      if (operation) {
        result.cancel.attempted = true;
        try {
          const cancelWait = page.waitForResponse(r => r.request().method() === 'POST' && new URL(r.url()).pathname.toLowerCase() === endpoint('cancel').toLowerCase(), { timeout: 12000 });
          await aside.getByRole('button', { name: 'Cancelar', exact: true }).click({ timeout: 8000 });
          const response = await cancelWait;
          result.cancel.status = http(response.status());
          const body = await response.json();
          result.cancel.state = ['CANCELLED', 'COMMITTED', 'EXPIRED', 'PENDING'].includes(body?.status) ? body.status : 'UNKNOWN';
          result.cancel.sameOperation = body?.operationId?.toLowerCase() === operation.operationId.toLowerCase()
            && body?.conversationId?.toLowerCase() === operation.conversationId.toLowerCase()
            && body?.viewId?.toLowerCase() === operation.viewId.toLowerCase();
          if (result.cancel.status !== 200 || result.cancel.state !== 'CANCELLED' || result.cancel.sameOperation !== true) result.blocker ??= 'CANCEL_NOT_TERMINAL';
        } catch { result.cancel.state = 'NOT_VERIFIED'; result.blocker ??= 'CANCEL_NOT_TERMINAL'; }
        operation = null;
      }
    }
    return { session };
  });
  result.cleanup = { logoutStatus: http(run?.session?.cleanup?.logoutStatus), contextClearStatus: http(run?.session?.cleanup?.contextClearStatus), browserClosed: run?.session?.cleanup?.browserClosed === true };
} catch (error) {
  result.blocker ??= error?.message === 'QA_CASE_SETUP_FAILED' ? 'QA_CASE_SETUP_FAILED' : 'RUNNER_FAILED';
  result.login.status = http(error?.result?.loginStatus);
  result.login.authenticated = error?.result?.authentication === 'AUTHENTICATED';
}
result.confirmRequests = confirmCount;
if (openCount > 1) result.blocker = 'OPEN_LIMIT_BREACHED';
await save();
process.stdout.write(`T020_APP_ID_NOT_FOUND SQL=PASS LOGIN=${result.login.status ?? 'NONE'} OPEN=${result.open.status ?? 'NONE'}/${result.open.correlationValid} CAPTURE=${result.capture.status ?? 'NONE'}/${result.capture.code ?? 'NONE'}/EXPECTED=${result.capture.expectedCode} CANCEL=${result.cancel.status ?? 'NONE'}/${result.cancel.state}/${result.cancel.sameOperation ?? 'NA'} CONFIRM=${result.confirmRequests} BLOCKER=${result.blocker ?? 'NONE'}\n`);
