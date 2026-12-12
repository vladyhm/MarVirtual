import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { randomUUID, createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const output = resolve(here, 'run-01');
const runCommand = promisify(execFile);
const origin = 'http://localhost:4200';
const creationRequestId = randomUUID();
const cancelRequestId = randomUUID();
const syntheticName = `SPEC009 AC06 ${randomUUID().slice(0, 12)}`;
const code = 'HINEBA';
const endpoints = [
  'POST /api/RAG-MarVirtual/guided-conversation/v1/open',
  'POST /api/RAG-MarVirtual/guided-conversation/v1/cancel',
  'POST /api/RAG-MarVirtual/application-registration/v1/view',
  'POST /api/RAG-MarVirtual/application-registration/v1/capture',
  'POST /api/RAG-MarVirtual/application-registration/v1/confirm',
  'POST /api/RAG-MarVirtual/application-registration/v1/status',
];

await mkdir(output, { recursive: false });
await writeFile(resolve(output, 'attempt-receipt.json'), `${JSON.stringify({
  case: 'AC-009-06',
  creationRequestIdSha256: createHash('sha256').update(creationRequestId).digest('hex'),
  cancelRequestIdSha256: createHash('sha256').update(cancelRequestId).digest('hex'),
  syntheticName,
  code,
  state: 'PREPARED_BEFORE_OPEN',
  createdAt: new Date().toISOString(),
}, null, 2)}\n`, { flag: 'wx' });

const apiEvents = [];
const result = await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints: endpoints }, async (page, login) => {
  const run = {
    login: { authentication: login.authentication, authorization: login.authorization, loginStatus: login.loginStatus ?? null, historyStatus: login.historyStatus ?? null },
    creationRequestIdSha256: createHash('sha256').update(creationRequestId).digest('hex'),
    syntheticName,
    baselineCode: code,
    openStatus: null,
    conversationId: null,
    captureStatuses: [],
    unexpectedApplicationCatalogCalls: [],
    confirmStatus: null,
    confirmCode: null,
    confirmField: null,
    confirmSnapshotState: null,
    proposalInConfirmSnapshot: false,
    proposalVisibleAfterConfirm: false,
    summaryVisibleAfterConfirm: false,
    alertVisibleAfterConfirm: false,
    confirmRequestCount: 0,
    desktopCodeAccepted: false,
    mobileCodeAccepted: false,
    desktopDuplicateError: false,
    mobileDuplicateError: false,
    desktopNormalAfterCancel: false,
    mobileNormalAfterCancel: false,
    cancelStatus: null,
    cancelState: null,
    cancelRequestId: null,
    panelClosedAfterCancel: false,
    errorStage: null,
    safeError: null,
  };
  let openedConversationId = null;
  let cancelAttempted = false;
  let bearer = '';
  const pathOf = request => new URL(request.url()).pathname.toLowerCase();
  const isAllowed = (method, path) => endpoints.some(item => item.toLowerCase() === `${method} ${path}`.toLowerCase());

  page.on('response', response => {
    const request = response.request();
    const url = new URL(request.url());
    if (url.origin === origin && url.pathname.toLowerCase().startsWith('/api/')) {
      apiEvents.push({ method: request.method(), path: url.pathname, status: response.status() });
    }
  });
  await page.route('**/api/RAG-MarVirtual/guided-conversation/v1/cancel', async route => {
    let body;
    try { body = route.request().postDataJSON(); } catch { await route.abort(); return; }
    if (typeof body?.conversationId !== 'string' || !/^[0-9a-f-]{36}$/iu.test(body.conversationId)) { await route.abort(); return; }
    await route.continue({ postData: JSON.stringify({ ...body, cancelRequestId }) });
  });
  page.on('request', async request => {
    const url = new URL(request.url());
    if (url.origin !== origin) return;
    if (url.pathname.toLowerCase().endsWith('/guided-conversation/v1/open')) {
      try {
        const authorization = (await request.allHeaders()).authorization ?? '';
        if (authorization.startsWith('Bearer ')) bearer = authorization.slice(7);
      } catch { /* token remains memory-only and optional */ }
    }
    if (url.pathname.toLowerCase().endsWith('/guided-conversation/v1/cancel')) {
      try {
        const body = request.postDataJSON();
        if (typeof body?.cancelRequestId === 'string' && /^[0-9a-f-]{36}$/iu.test(body.cancelRequestId)) {
          if (body.cancelRequestId === cancelRequestId) run.cancelRequestId = 'CORRELATED';
        }
      } catch { /* retain only a correlation boolean */ }
    }
  });

  const cancelOnce = async () => {
    if (!openedConversationId || cancelAttempted) return;
    cancelAttempted = true;
    const button = page.getByRole('button', { name: 'Cancelar', exact: true });
    if (await button.isVisible().catch(() => false)) {
      const responsePromise = page.waitForResponse(response => pathOf(response.request()).endsWith('/guided-conversation/v1/cancel'), { timeout: 15000 }).catch(() => null);
      await button.click();
      const response = await responsePromise;
      if (response) {
        let body = {};
        try { body = await response.json(); } catch { /* status only */ }
        run.cancelStatus = response.status();
        run.cancelState = typeof body?.state === 'string' && /^[A-Z_]{1,40}$/u.test(body.state) ? body.state : null;
        body = null;
        if (run.cancelStatus >= 200 && run.cancelStatus < 300 && run.cancelState === 'CANCELLED_AND_DELETED') {
          await page.locator('aside[aria-label="Captura de aplicación"]').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => undefined);
          run.panelClosedAfterCancel = await page.locator('aside[aria-label="Captura de aplicación"]').count() === 0;
        }
      }
      return;
    }
    // Exact-id cleanup is one cancellation request, used only when the UI control is unavailable.
    if (!bearer) return;
    run.cancelRequestId = 'CORRELATED';
    const response = await page.evaluate(async ({ conversationId, requestId, token }) => {
      const res = await fetch('/api/RAG-MarVirtual/guided-conversation/v1/cancel', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ conversationId, cancelRequestId: requestId }), cache: 'no-store', redirect: 'manual',
      });
      let body = {};
      try { body = await res.json(); } catch { await res.body?.cancel(); }
      return { status: res.status, state: typeof body?.state === 'string' && /^[A-Z_]{1,40}$/u.test(body.state) ? body.state : null };
    }, { conversationId: openedConversationId, requestId: cancelRequestId, token: bearer });
    run.cancelStatus = response.status;
    run.cancelState = response.state;
  };

  try {
    if (login.authentication !== 'AUTHENTICATED' || login.authorization !== 'HISTORY_ALLOWED') {
      run.errorStage = 'AUTHORIZATION_PRECONDITION_FAILED';
      return run;
    }
    await page.goto(`${origin}/administracion-accesos`, { waitUntil: 'domcontentloaded' });
    const start = page.getByRole('button', { name: 'Dar de alta una aplicación', exact: true });
    await start.waitFor({ state: 'visible', timeout: 20000 });

    await page.route('**/api/RAG-MarVirtual/guided-conversation/v1/open', async route => {
      let body;
      try { body = route.request().postDataJSON(); } catch { await route.abort(); return; }
      if (body?.flowKind !== 'APPLICATION_REGISTRATION') { await route.abort(); return; }
      await route.continue({ postData: JSON.stringify({ ...body, creationRequestId }) });
    });

    const flowEventStart = apiEvents.length;
    const openPromise = page.waitForResponse(response => pathOf(response.request()).endsWith('/guided-conversation/v1/open'), { timeout: 20000 }).catch(() => null);
    await start.click();
    const openResponse = await openPromise;
    if (!openResponse) { run.errorStage = 'OPEN_RESPONSE_NOT_OBSERVED'; return run; }
    run.openStatus = openResponse.status();
    let openBody = {};
    try { openBody = await openResponse.json(); } catch { /* record status only */ }
    openedConversationId = typeof openBody?.conversationId === 'string' && /^[0-9a-f-]{36}$/iu.test(openBody.conversationId) ? openBody.conversationId : null;
    run.conversationId = openedConversationId ? 'CORRELATED' : null;
    openBody = null;
    if (run.openStatus < 200 || run.openStatus >= 300 || !openedConversationId) { run.errorStage = 'OPEN_NOT_READY'; return run; }

    const panel = page.locator('aside[aria-label="Captura de aplicación"]');
    await panel.waitFor({ state: 'visible', timeout: 20000 });
    const input = page.locator('input[name="question"]');
    await input.waitFor({ state: 'visible' });

    const capture = async value => {
      await input.fill(value);
      const responsePromise = page.waitForResponse(response => pathOf(response.request()).endsWith('/application-registration/v1/capture'), { timeout: 20000 }).catch(() => null);
      await page.getByRole('button', { name: 'Capturar dato de aplicación', exact: true }).click();
      const response = await responsePromise;
      if (!response) { run.captureStatuses.push(null); return null; }
      run.captureStatuses.push(response.status());
      return response;
    };

    await capture(syntheticName);
    await page.getByRole('region', { name: 'Seguimiento de captura de aplicación' }).getByText(syntheticName, { exact: true }).waitFor({ state: 'visible', timeout: 15000 });
    await page.locator('.ai-chat').getByText('¿Cuál es el código de la aplicación?', { exact: true }).waitFor({ state: 'visible', timeout: 15000 });
    const codeResponse = await capture(code);
    if (!codeResponse || codeResponse.status() < 200 || codeResponse.status() >= 300) {
      run.errorStage = 'CODE_CAPTURE_NOT_ACCEPTED';
      return run;
    }
    await page.locator('section[aria-label="Resumen de aplicación"]').waitFor({ state: 'visible', timeout: 15000 });
    const preConfirmPanel = await panel.innerText();
    const proposalReady = preConfirmPanel.includes(syntheticName) && preConfirmPanel.includes(code);
    if (!proposalReady) { run.errorStage = 'SUMMARY_PROPOSAL_NOT_VISIBLE'; return run; }
    run.unexpectedApplicationCatalogCalls = apiEvents.slice(flowEventStart)
      .filter(item => /application|catalog|search/iu.test(item.path) && !isAllowed(item.method, item.path))
      .map(item => item.path);
    if (run.unexpectedApplicationCatalogCalls.length) {
      run.errorStage = 'UNEXPECTED_CATALOG_LOOKUP';
      return run;
    }
    for (const viewport of [{ width: 1440, height: 900, key: 'desktop' }, { width: 390, height: 844, key: 'mobile' }]) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(200);
      await page.screenshot({ path: resolve(output, `${viewport.key}-code-accepted.png`), animations: 'disabled' });
      run[`${viewport.key}CodeAccepted`] = true;
    }
    await page.setViewportSize({ width: 1440, height: 900 });

    const eventsBeforeConfirm = apiEvents.length;
    run.confirmRequestCount = 0;
    page.on('request', request => {
      if (pathOf(request).endsWith('/application-registration/v1/confirm') && request.method() === 'POST') run.confirmRequestCount += 1;
    });
    const confirmPromise = page.waitForResponse(response => pathOf(response.request()).endsWith('/application-registration/v1/confirm'), { timeout: 20000 }).catch(() => null);
    await panel.getByRole('button', { name: 'Guardar', exact: true }).click();
    const confirmResponse = await confirmPromise;
    const afterConfirmEvents = apiEvents.slice(eventsBeforeConfirm).filter(item => item.path.toLowerCase().includes('application'));
    run.unexpectedApplicationCatalogCalls = afterConfirmEvents.filter(item => !isAllowed(item.method, item.path)).map(item => item.path);
    if (!confirmResponse) {
      run.errorStage = 'CONFIRM_RESPONSE_NOT_OBSERVED';
      return run;
    }
    run.confirmStatus = confirmResponse.status();
    let confirmBody = {};
    try { confirmBody = await confirmResponse.json(); } catch { /* status only */ }
    run.confirmCode = typeof confirmBody?.code === 'string' && /^[A-Z0-9_]{1,48}$/u.test(confirmBody.code) ? confirmBody.code : null;
    run.confirmField = typeof confirmBody?.field === 'string' && /^[a-z]{1,16}$/u.test(confirmBody.field) ? confirmBody.field : null;
    const snapshot = confirmBody?.snapshot;
    run.confirmSnapshotState = typeof snapshot?.state === 'string' && /^[A-Z_]{1,24}$/u.test(snapshot.state) ? snapshot.state : null;
    run.proposalInConfirmSnapshot = snapshot?.name === syntheticName && snapshot?.code === code;
    confirmBody = null;
    await panel.waitFor({ state: 'visible', timeout: 10000 });
    const afterConfirmPanel = await panel.innerText();
    run.proposalVisibleAfterConfirm = afterConfirmPanel.includes(syntheticName) && afterConfirmPanel.includes(code);
    run.summaryVisibleAfterConfirm = await panel.locator('section[aria-label="Resumen de aplicación"]').count() === 1;
    run.alertVisibleAfterConfirm = await panel.locator('[role="alert"]').count() > 0;
    for (const viewport of [{ width: 1440, height: 900, key: 'desktop' }, { width: 390, height: 844, key: 'mobile' }]) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(200);
      await page.screenshot({ path: resolve(output, `${viewport.key}-duplicate-error.png`), animations: 'disabled' });
      run[`${viewport.key}DuplicateError`] = true;
    }
    await page.setViewportSize({ width: 1440, height: 900 });

    if (!(run.confirmStatus === 409 && run.confirmCode === 'CODE_ALREADY_EXISTS' && run.confirmField === 'code' && run.proposalVisibleAfterConfirm && run.summaryVisibleAfterConfirm && run.confirmRequestCount === 1)) {
      run.errorStage = 'DUPLICATE_CONFIRM_EXPECTATION_MISMATCH';
    }
  } catch (error) {
    run.errorStage ??= 'SCENARIO_EXCEPTION';
    run.safeError = error?.name === 'TimeoutError' ? 'TIMEOUT' : 'SCENARIO_FAILED';
  } finally {
    if (openedConversationId && !cancelAttempted) {
      try { await cancelOnce(); } catch { run.cancelState ??= 'CANCEL_NOT_VERIFIED'; }
    }
    if (run.cancelStatus >= 200 && run.cancelStatus < 300 && run.cancelState === 'CANCELLED_AND_DELETED') {
      for (const viewport of [{ width: 1440, height: 900, key: 'desktop' }, { width: 390, height: 844, key: 'mobile' }]) {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(200);
        const recent = page.locator('aside[aria-label="Conversaciones recientes"]');
        await page.screenshot({ path: resolve(output, `${viewport.key}-normal-after-cancel.png`), animations: 'disabled', mask: [recent] }).catch(() => undefined);
        run[`${viewport.key}NormalAfterCancel`] = true;
      }
    }
    bearer = '';
  }

  run.apiEvents = apiEvents;
  run.cleanupConversationId = openedConversationId;
  run.cleanupCancelRequestId = cancelRequestId;
  return run;
});

const cleanupConversationId = result.cleanupConversationId;
const cleanupCancelRequestId = result.cleanupCancelRequestId;
delete result.cleanupConversationId;
delete result.cleanupCancelRequestId;
let cleanup = { status: 'NOT_RUN' };
if (cleanupConversationId && cleanupCancelRequestId && result.cancelStatus >= 200 && result.cancelStatus < 300 && result.cancelState === 'CANCELLED_AND_DELETED') {
  const validGuid = value => typeof value === 'string' && /^[0-9a-f-]{36}$/iu.test(value);
  if (validGuid(cleanupConversationId) && validGuid(cleanupCancelRequestId) && /^[A-Za-z0-9 -]{1,80}$/u.test(syntheticName)) {
    const credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
    try {
      if (credential.userName !== 'marvirtual_dev') throw new Error('EXPECTED_PRINCIPAL_MISMATCH');
      const query = `SET NOCOUNT ON;
DECLARE @ConversationId UNIQUEIDENTIFIER='${cleanupConversationId}';
DECLARE @CancelRequestId UNIQUEIDENTIFIER='${cleanupCancelRequestId}';
DECLARE @SyntheticName NVARCHAR(80)=N'${syntheticName}';
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev'
BEGIN SELECT 'AC06_CLEANUP|BLOCKED|DB_CONTEXT'; RETURN; END;
SELECT CONCAT('AC06_CLEANUP|LIFECYCLE=',(SELECT COUNT(*) FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@ConversationId AND FlowKind='APPLICATION_REGISTRATION' AND State='CANCELLED' AND CancelRequestId=@CancelRequestId),
'|TOMBSTONE=',(SELECT COUNT(*) FROM MARVIRTUAL.GuidedConversationCancellations c JOIN MARVIRTUAL.GuidedConversationLifecycle g ON g.ConversationId=c.ConversationId AND g.OperatorUserId=c.OperatorUserId AND g.OperatorApplicationId=c.OperatorApplicationId WHERE c.ConversationId=@ConversationId AND c.CancelRequestId=@CancelRequestId AND c.ResultState='CANCELLED_AND_DELETED' AND g.FlowKind='APPLICATION_REGISTRATION' AND g.State='CANCELLED'),
'|CONVERSATION=',(SELECT COUNT(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@ConversationId),
'|MESSAGES=',(SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@ConversationId),
'|VIEWS=',(SELECT COUNT(*) FROM MARVIRTUAL.ApplicationRegistrationViews WHERE ConversationId=@ConversationId),
'|OPERATIONS=',(SELECT COUNT(*) FROM MARVIRTUAL.ApplicationRegistrationOperations o JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId),
'|HINEBA=',(SELECT COUNT(*) FROM security.Applications WHERE Code=N'HINEBA'),
'|SYNTHETIC_NAME=',(SELECT COUNT(*) FROM security.Applications WHERE Name=@SyntheticName));`;
      const { stdout } = await runCommand('sqlcmd', [
        '-S', '127.0.0.1,11433', '-U', credential.userName, '-d', 'MarVirtualDb_Dev', '-b', '-Q', query,
      ], { env: { ...process.env, SQLCMDPASSWORD: credential.password }, windowsHide: true, encoding: 'utf8', timeout: 30000 });
      const markers = stdout.split(/\r?\n/u).map(line => line.trim()).filter(line => /^AC06_CLEANUP\|/u.test(line));
      const expected = 'AC06_CLEANUP|LIFECYCLE=1|TOMBSTONE=1|CONVERSATION=0|MESSAGES=0|VIEWS=0|OPERATIONS=0|HINEBA=1|SYNTHETIC_NAME=0';
      cleanup = { status: markers.length === 1 && markers[0] === expected ? 'PASS' : 'MISMATCH' };
    } catch {
      cleanup = { status: 'QUERY_FAILED' };
    } finally {
      credential.userName = '';
      credential.password = '';
    }
  } else cleanup = { status: 'CORRELATION_INVALID' };
}

result.cleanup = cleanup;
await writeFile(resolve(output, 'result.json'), `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
process.stdout.write(`AUTH=${result.login?.authentication ?? 'UNKNOWN'} AUTHORIZATION=${result.login?.authorization ?? 'UNKNOWN'} OPEN=${result.openStatus ?? 'NONE'} CAPTURE=${result.captureStatuses?.join(',') ?? 'NONE'} CONFIRM=${result.confirmStatus ?? 'NONE'} CONFIRM_CODE=${result.confirmCode ?? 'NONE'} FIELD=${result.confirmField ?? 'NONE'} PROPOSAL=${result.proposalVisibleAfterConfirm} CONFIRM_COUNT=${result.confirmRequestCount} CANCEL=${result.cancelStatus ?? 'NONE'} CANCEL_STATE=${result.cancelState ?? 'NONE'} CLEANUP=${cleanup.status} ERROR=${result.errorStage ?? 'NONE'}\n`);
