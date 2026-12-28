import { randomBytes, randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const output = new URL('./T026-password-cancel-once-result.json', import.meta.url);
const api = '/api/RAG-MarVirtual/user-registration/v1';
const catalog = '/api/RAG-MarVirtual/application-selector/v1/search';
let secret = `${randomBytes(24).toString('hex')}Z9!`;
const email = `qa-spec012-t026-${randomUUID().replaceAll('-', '')}@example.invalid`;
const name = 'QA sintético T026';
const phone = `555${String(randomBytes(5).readUInt32BE(0) % 10000000).padStart(7, '0')}`;
const guid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(value);
const pathOf = value => { try { return new URL(value).pathname.toLowerCase(); } catch { return ''; } };
const result = {
  executedAt: new Date().toISOString(),
  caseId: 'T026 / TP-012-13 / contraseña sintética y Cancel antes de Guardar',
  preflight: { formHttp: 200, formVisible: true },
  state: 'RUNNING',
  secretGeneratedInMemory: true,
  secretValueRecorded: false,
  loginStatus: null,
  authentication: 'NOT_VERIFIED',
  operationOpened: false,
  reachedReview: false,
  maskedBeforeEntry: false,
  passwordCaptureAcknowledged: false,
  secretInRenderedTranscript: null,
  secretInDomText: null,
  secretInDomMarkup: null,
  questionInputCleared: null,
  passwordHeldInComponentMemory: null,
  secretInAnyRequest: false,
  secretInChatRequest: false,
  secretInUnrelatedRequest: false,
  chatRequestsAfterSecret: 0,
  confirmAttempts: 0,
  cancelClickedOnce: false,
  cancelHttp: null,
  cancelState: null,
  cancelRequestMatchesOpen: null,
  cancelResponseMatchesOpen: null,
  passwordClearedAfterCancel: null,
  registrationPanelClosedAfterCancel: null,
};

let openedCorrelation = null;
let cancelRequestCorrelation = null;
let cancelResponseCorrelation = null;
let cancelClicked = false;
let secretSentAt = 0;
let routeStatuses = [];
let sessionPage = null;

const allowedEndpoints = [
  `POST ${api}/open`, `POST ${api}/capture`, `POST ${api}/roles`,
  `POST ${api}/cancel`, `POST ${api}/status`, `POST ${api}/view`, `POST ${catalog}`,
  'GET /api/RAG-MarVirtual/catalog/summary',
];

try {
  const sessionResult = await runLocalQaCase({ alias: 'A-CHAT', allowedEndpoints }, async (page, session) => {
    sessionPage = page;
    result.loginStatus = session.loginStatus;
    result.authentication = session.authentication;
    if (session.authentication !== 'AUTHENTICATED' || session.loginStatus !== 200) throw new Error('QA_SESSION_NOT_AUTHENTICATED');
    await page.setViewportSize({ width: 1440, height: 900 });

    page.on('request', request => {
      const path = pathOf(request.url());
      if (request.method() === 'POST' && path.endsWith(`${api}/confirm`.toLowerCase())) result.confirmAttempts++;
      if (secret && request.method() === 'POST') {
        let body = request.postData() ?? '';
        const hasSecret = body.includes(secret);
        if (hasSecret) {
          result.secretInAnyRequest = true;
          if (path === '/api/rag-marvirtual/chat') result.secretInChatRequest = true;
          else if (path !== `${api}/capture`.toLowerCase()) result.secretInUnrelatedRequest = true;
          else result.secretInUnrelatedRequest = true;
        }
        if (secretSentAt && Date.now() >= secretSentAt && path === '/api/rag-marvirtual/chat') result.chatRequestsAfterSecret++;
        body = '';
      }
      if (path === `${api}/cancel`.toLowerCase() && request.method() === 'POST') {
        let payload = null;
        try { payload = request.postDataJSON(); } catch { }
        cancelRequestCorrelation = {
          operationId: payload?.operationId ?? null,
          conversationId: payload?.conversationId ?? null,
          viewId: payload?.viewId ?? null,
        };
        payload = null;
      }
    });

    const form = page.locator('.ai-main-card .card-footer form');
    const input = page.locator('input[name="question"]');
    const submit = form.locator('button[type="submit"]');
    const send = async (value, expectedPath) => {
      const responseWait = page.waitForResponse(response => pathOf(response.url()) === expectedPath.toLowerCase()
        && response.request().method() === 'POST', { timeout: 20000 });
      await input.fill(value);
      await submit.click();
      const response = await responseWait;
      routeStatuses.push({ path: expectedPath, status: response.status() });
      return response;
    };
    const waitPrompt = prompt => page.waitForFunction(expected => document.querySelector('input[name="question"]')?.getAttribute('placeholder') === expected, prompt, { timeout: 20000 });
    const readCorrelation = async response => {
      let payload = null;
      try { payload = await response.json(); } catch { }
      const correlation = {
        operationId: guid(payload?.operationId) ? payload.operationId : null,
        conversationId: guid(payload?.conversationId) ? payload.conversationId : null,
        viewId: guid(payload?.viewId) ? payload.viewId : null,
        revision: Number.isInteger(payload?.revision) ? payload.revision : null,
      };
      if (payload && typeof payload === 'object') for (const key of Object.keys(payload)) payload[key] = null;
      payload = null;
      return correlation;
    };

    const cancelOnceIfExactPending = async () => {
      if (cancelClicked || !openedCorrelation) return false;
      const exactPending = await page.evaluate(expected => {
        const component = window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));
        const snapshot = component?.userRegistration?.snapshot?.();
        return !!snapshot && snapshot.status === 'PENDING'
          && snapshot.operationId?.toLowerCase() === expected.operationId.toLowerCase()
          && snapshot.conversationId?.toLowerCase() === expected.conversationId.toLowerCase()
          && snapshot.viewId?.toLowerCase() === expected.viewId.toLowerCase();
      }, openedCorrelation).catch(() => false);
      if (!exactPending) return false;
      const cancelButton = page.getByRole('button', { name: 'Cancelar', exact: true });
      await cancelButton.waitFor({ state: 'visible', timeout: 5000 });
      if (!await cancelButton.isEnabled()) return false;
      const cancelWait = page.waitForResponse(response => pathOf(response.url()) === `${api}/cancel`.toLowerCase()
        && response.request().method() === 'POST', { timeout: 20000 });
      cancelClicked = true;
      result.cancelClickedOnce = true;
      await cancelButton.click();
      const response = await cancelWait;
      result.cancelHttp = response.status();
      let payload = null;
      try { payload = await response.json(); } catch { }
      result.cancelState = typeof payload?.status === 'string' ? payload.status : null;
      cancelResponseCorrelation = {
        operationId: payload?.operationId ?? null,
        conversationId: payload?.conversationId ?? null,
        viewId: payload?.viewId ?? null,
      };
      result.cancelRequestMatchesOpen = cancelRequestCorrelation?.operationId?.toLowerCase() === openedCorrelation.operationId.toLowerCase()
        && cancelRequestCorrelation?.conversationId?.toLowerCase() === openedCorrelation.conversationId.toLowerCase()
        && cancelRequestCorrelation?.viewId?.toLowerCase() === openedCorrelation.viewId.toLowerCase();
      result.cancelResponseMatchesOpen = cancelResponseCorrelation.operationId?.toLowerCase() === openedCorrelation.operationId.toLowerCase()
        && cancelResponseCorrelation.conversationId?.toLowerCase() === openedCorrelation.conversationId.toLowerCase()
        && cancelResponseCorrelation.viewId?.toLowerCase() === openedCorrelation.viewId.toLowerCase();
      if (payload && typeof payload === 'object') for (const key of Object.keys(payload)) payload[key] = null;
      payload = null;
      return true;
    };

    try {
    await page.goto('http://localhost:4200/administracion-accesos', { waitUntil: 'domcontentloaded' });
    await page.getByText('Asistente MarVirtualAI').waitFor({ timeout: 20000 });
    const openWait = page.waitForResponse(response => pathOf(response.url()) === `${api}/open`.toLowerCase()
      && response.request().method() === 'POST', { timeout: 20000 });
    await input.fill('Da de alta un usuario');
    await submit.click();
    const openResponse = await openWait;
    routeStatuses.push({ path: `${api}/open`, status: openResponse.status() });
    if (openResponse.status() !== 200) throw new Error('OPEN_NOT_200');
    openedCorrelation = await readCorrelation(openResponse);
    if (!openedCorrelation.operationId || !openedCorrelation.conversationId || !openedCorrelation.viewId || !openedCorrelation.revision) throw new Error('OPEN_CORRELATION_INVALID');
    result.operationOpened = true;
    await page.getByRole('heading', { name: 'Capturando usuario' }).waitFor({ timeout: 20000 });
    await waitPrompt('¿Cuál es el correo del usuario?');

    await send(email, `${api}/capture`);
    await waitPrompt('¿A qué aplicación tendrá acceso? Escribe para buscar y selecciona una coincidencia.');
    await send('HINEBA', catalog);
    const application = page.getByRole('button', { name: /HINEBA.*\(HINEBA\)/u }).last();
    await application.waitFor({ state: 'visible', timeout: 20000 });
    const applicationCaptureWait = page.waitForResponse(response => pathOf(response.url()) === `${api}/capture`.toLowerCase()
      && response.request().method() === 'POST', { timeout: 20000 });
    await application.click();
    await applicationCaptureWait;
    const roles = page.getByRole('region', { name: 'Roles disponibles' });
    await roles.waitFor({ state: 'visible', timeout: 20000 });
    const roleButton = roles.getByRole('button', { name: /^HINVENTAS(?:\s|$)/u }).first();
    await roleButton.waitFor({ state: 'visible', timeout: 20000 });
    const roleCaptureWait = page.waitForResponse(response => pathOf(response.url()) === `${api}/capture`.toLowerCase()
      && response.request().method() === 'POST', { timeout: 20000 });
    await roleButton.click();
    await roleCaptureWait;
    await waitPrompt('¿Cuál es el nombre de la cuenta nueva?');

    await send(name, `${api}/capture`);
    await waitPrompt('¿Cuál es el teléfono de la cuenta nueva?');
    await send(phone, `${api}/capture`);
    await page.getByRole('region', { name: 'Resumen del usuario' }).waitFor({ state: 'visible', timeout: 20000 });
    result.reachedReview = true;
    const maskedInput = page.locator('input[name="question"][type="password"]');
    await maskedInput.waitFor({ state: 'visible', timeout: 15000 });
    result.maskedBeforeEntry = await maskedInput.getAttribute('type') === 'password';
    if (!result.maskedBeforeEntry) throw new Error('PASSWORD_CONTROL_NOT_MASKED');

    // The password step is local-only until Confirm. Do not permit Confirm or Chat endpoints in this session.
    secretSentAt = Date.now();
    await maskedInput.fill(secret);
    await form.locator('button[type="submit"]').click();
    await page.getByText('Contraseña capturada de forma segura. Revisa el resumen antes de Guardar.', { exact: true })
      .waitFor({ state: 'visible', timeout: 15000 });
    result.passwordCaptureAcknowledged = true;
    await page.waitForTimeout(250);
    const disclosure = await page.evaluate(secretValue => {
      const component = window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));
      const transcript = document.querySelector('.ai-main-card .ai-chat');
      const text = document.body.textContent ?? '';
      const inputControl = document.querySelector('input[name="question"]');
      const allInputs = Array.from(document.querySelectorAll('input,textarea')).filter(item => item !== inputControl);
      return {
        secretInTranscript: (transcript?.textContent ?? '').includes(secretValue),
        secretInDomText: text.includes(secretValue),
        secretInDomMarkup: (document.documentElement.outerHTML ?? '').includes(secretValue),
        secretInOtherControl: allInputs.some(item => item.value.includes(secretValue)),
        inputCleared: inputControl?.value === '',
        secretRetainedInComponentMemory: component?.userPassword?.() === secretValue,
        maskedAfterCapture: inputControl?.getAttribute('type') === 'password',
      };
    }, secret);
    result.secretInRenderedTranscript = disclosure.secretInTranscript;
    result.secretInDomText = disclosure.secretInDomText || disclosure.secretInOtherControl;
    result.secretInDomMarkup = disclosure.secretInDomMarkup;
    result.questionInputCleared = disclosure.inputCleared;
    result.passwordHeldInComponentMemory = disclosure.secretRetainedInComponentMemory;
    result.maskedAfterCapture = disclosure.maskedAfterCapture;
    if (result.secretInRenderedTranscript || result.secretInDomText || result.secretInDomMarkup
      || !result.questionInputCleared || !result.passwordHeldInComponentMemory || result.secretInAnyRequest
      || result.chatRequestsAfterSecret !== 0 || result.confirmAttempts !== 0) {
      throw new Error('PASSWORD_DISCLOSURE_OR_ROUTING_GUARD_FAILED');
    }

    await cancelOnceIfExactPending();
    await page.getByText('Se canceló el alta del usuario.', { exact: true }).waitFor({ timeout: 15000 }).catch(() => undefined);
    const afterCancel = await page.evaluate(() => {
      const component = window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));
      return {
        passwordCleared: component ? component.userPassword?.() === '' : null,
        panelClosed: component ? component.userRegistrationActive?.() === false : null,
      };
    });
    result.passwordClearedAfterCancel = afterCancel.passwordCleared;
    result.registrationPanelClosedAfterCancel = afterCancel.panelClosed;
    if (result.cancelHttp !== 200 || result.cancelState !== 'CANCELLED'
      || !result.cancelRequestMatchesOpen || !result.cancelResponseMatchesOpen
      || result.passwordClearedAfterCancel !== true || result.registrationPanelClosedAfterCancel !== true) {
      throw new Error('CANCEL_NOT_TERMINAL_OR_NOT_CORRELATED');
    }
    result.operationStatus = 'CANCELLED';
    result.state = 'PASS_FOCAL_QA';
    } catch (error) {
      result.failureCode = /^[A-Z0-9_:-]{1,80}$/u.test(String(error?.message ?? ''))
        ? String(error.message) : 'SANITIZED_FAILURE';
      result.state = 'PARTIAL';
    } finally {
      // Match the exact Open correlation before querying Status. If it remains PENDING and
      // no Cancel has been sent, one UI Cancel is allowed; never retry an attempted Cancel.
      if (openedCorrelation && (result.cancelHttp !== 200 || result.cancelState !== 'CANCELLED')) {
        try {
          const statusWait = page.waitForResponse(response => pathOf(response.url()) === `${api}/status`.toLowerCase()
            && response.request().method() === 'POST', { timeout: 15000 });
          const status = await page.evaluate(async expected => {
            const component = window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));
            if (!component?.userRegistrationApi?.status) return { matching: false, state: 'STATUS_HELPER_UNAVAILABLE' };
            const latest = await component.userRegistrationApi.status(expected.operationId);
            if (!latest) return { matching: false, state: 'STATUS_UNRECOVERED' };
            const matching = latest.operationId?.toLowerCase() === expected.operationId.toLowerCase()
              && latest.conversationId?.toLowerCase() === expected.conversationId.toLowerCase()
              && latest.viewId?.toLowerCase() === expected.viewId.toLowerCase();
            return { matching, state: matching ? latest.status : 'CORRELATION_MISMATCH' };
          }, openedCorrelation);
          const statusResponse = await statusWait;
          result.statusHttp = statusResponse.status();
          result.statusMatchesOpen = status.matching === true;
          result.statusState = status.state;
          if (status.matching && status.state === 'CANCELLED') result.cleanup = 'CANCELLED_EXACT_OPERATION';
          result.operationStatus = status.state;
          if (status.matching && status.state === 'PENDING' && !cancelClicked) {
            await cancelOnceIfExactPending();
            if (result.cancelHttp === 200 && result.cancelState === 'CANCELLED'
              && result.cancelRequestMatchesOpen && result.cancelResponseMatchesOpen) {
              result.operationStatus = 'CANCELLED';
              result.cleanup = 'CANCELLED_EXACT_OPERATION';
            }
          }
        } catch {
          result.statusHttp ??= null;
          result.statusMatchesOpen ??= false;
          result.statusState ??= 'STATUS_UNVERIFIED';
        }
      }
    }
    if (result.state !== 'PASS_FOCAL_QA') result.state = 'PARTIAL';
    return { result, routeStatuses };
  });
  result.runnerSessionClosed = true;
  result.cleanup = result.cancelState === 'CANCELLED' ? 'CANCELLED_EXACT_OPERATION' : 'SESSION_CLOSED';
  result.routeStatuses = routeStatuses.map(item => ({ path: item.path, status: item.status }));
  if (sessionResult?.result?.state !== 'PASS_FOCAL_QA' || result.state !== 'PASS_FOCAL_QA') result.state = 'PARTIAL';
} catch (error) {
  result.failureCode = /^[A-Z0-9_:-]{1,80}$/u.test(String(error?.message ?? ''))
    ? String(error.message) : 'SANITIZED_FAILURE';
  result.routeStatuses = routeStatuses.map(item => ({ path: item.path, status: item.status }));
  result.state = 'PARTIAL';
  // Do not issue a second Cancel. If the one allowed click had not happened and the operation is correlated,
  // the operation remains pending; surface this to the Coordinator rather than trying an uncorrelated recovery.
  if (openedCorrelation && !cancelClicked) result.cleanup = 'PENDING_CLEANUP_NOT_ATTEMPTED';
} finally {
  secret = '';
  result.operationCorrelationObserved = !!openedCorrelation;
  if (openedCorrelation && !result.operationStatus) result.operationStatus = 'UNVERIFIED';
  result.secretClearedInScript = secret === '';
  result.completedAt = new Date().toISOString();
  await writeFile(output, `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
  process.stdout.write(`state=${result.state} login=${result.loginStatus ?? 'NONE'} review=${result.reachedReview} masked=${result.maskedBeforeEntry} secretInRequests=${result.secretInAnyRequest} cancel=${result.cancelHttp ?? 'NONE'}/${result.cancelState ?? 'UNVERIFIED'} correlated=${result.cancelRequestMatchesOpen === true && result.cancelResponseMatchesOpen === true}\n`);
}
