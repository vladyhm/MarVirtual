import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const output = resolve(here, 'T001-application-capture-same-id-retry');
const origin = 'http://localhost:4200';
// Reuse the id reserved before the previous attempt; its open request was never sent.
const syntheticName = 'T033 Application visual 565cb121';
const creationRequestId = '1547bad0-4b39-4ab8-ab3d-8bb706d695dc';
const clientViewNonce = '37284e9d-5086-4e15-aa53-280d99326f98';
const endpoints = [
  'POST /api/RAG-MarVirtual/guided-conversation/v1/open',
  'POST /api/RAG-MarVirtual/guided-conversation/v1/cancel',
  'POST /api/RAG-MarVirtual/application-registration/v1/view',
  'POST /api/RAG-MarVirtual/application-registration/v1/capture',
  'POST /api/RAG-MarVirtual/application-registration/v1/status',
  'POST /api/RAG-MarVirtual/application-registration/v1/confirm',
];
const apiEvents = [];
const receiptPath = resolve(output, 'attempt-receipt.json');

await mkdir(output, { recursive: true });
await writeFile(receiptPath, `${JSON.stringify({ creationRequestId, clientViewNonce, syntheticName, state: 'PREPARED_BEFORE_OPEN', createdAt: new Date().toISOString() }, null, 2)}\n`, { flag: 'wx' });

const result = await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints: endpoints }, async (page, login) => {
  const run = {
    login: { authentication: login.authentication, authorization: login.authorization, loginStatus: login.loginStatus ?? null, historyStatus: login.historyStatus ?? null },
    creationRequestId, clientViewNonce, syntheticName,
    openRequest: null, openResponse: null, panelOpened: false, captureEvents: [], nonCaptureCatalogRequests: [],
    desktop: null, mobilePanel: null, mobileChat: null, cancellation: null, errorStage: null,
  };
  let bearer = '';
  let openedConversationId = null;
  let cancelDone = false;
  let stage = 'session-ready';

  const appRoute = (method, path) => `${method} ${path}`.toLowerCase();
  page.on('response', response => {
    const request = response.request();
    const url = new URL(request.url());
    if (url.origin === origin && url.pathname.toLowerCase().startsWith('/api/')) {
      apiEvents.push({ method: request.method(), path: url.pathname, status: response.status() });
    }
  });
  page.on('requestfailed', request => {
    const url = new URL(request.url());
    if (url.origin === origin && /application|guided-conversation|catalog|search/i.test(url.pathname)) {
      run.nonCaptureCatalogRequests.push({ method: request.method(), path: url.pathname, status: 'REQUEST_FAILED' });
    }
  });
  page.on('request', async request => {
    const url = new URL(request.url());
    if (url.origin === origin && url.pathname.toLowerCase().endsWith('/guided-conversation/v1/open')) {
      try {
        const headers = await request.allHeaders();
        const value = headers.authorization ?? '';
        if (value.startsWith('Bearer ')) bearer = value.slice(7);
        const body = request.postDataJSON();
        if (!run.openRequest) run.openRequest = { status: 'SENT', flowKind: body?.flowKind ?? null, creationRequestId };
        run.openRequest.clientGeneratedRequestId = body?.creationRequestId ?? null;
      } catch { run.openRequest = { status: 'SENT_UNPARSED' }; }
    }
  });

  try {
    if (login.authentication !== 'AUTHENTICATED' || login.authorization !== 'HISTORY_ALLOWED') {
      run.errorStage = 'AUTHORIZATION_PRECONDITION_FAILED';
      return run;
    }
    stage = 'access-admin';
    await page.goto(`${origin}/administracion-accesos`, { waitUntil: 'domcontentloaded' });
    const start = page.getByRole('button', { name: 'Dar de alta una aplicación', exact: true });
    await start.waitFor({ state: 'visible' });

    // The test owns and persists this id before the single UI click. Rewrite only
    // the protocol request id; all remaining client behavior stays on the real page.
    await page.route('**/api/RAG-MarVirtual/guided-conversation/v1/open', async route => {
      let body;
      try { body = route.request().postDataJSON(); }
      catch { await route.abort(); return; }
      if (body?.flowKind !== 'APPLICATION_REGISTRATION') { await route.abort(); return; }
      run.openRequest = { status: 'SENT', flowKind: body.flowKind, creationRequestId };
      await writeFile(receiptPath, `${JSON.stringify({ creationRequestId, clientViewNonce, syntheticName, openRequest: run.openRequest, state: 'ABOUT_TO_SEND', recordedAt: new Date().toISOString() }, null, 2)}\n`);
      await route.continue({ postData: JSON.stringify({ ...body, creationRequestId }) });
    });

    stage = 'open-from-plus';
    const openResponsePromise = page.waitForResponse(response => {
      const url = new URL(response.url());
      return url.origin === origin && url.pathname.toLowerCase().endsWith('/guided-conversation/v1/open');
    }, { timeout: 20000 }).catch(() => null);
    await start.click();
    const openResponse = await openResponsePromise;
    if (openResponse) {
      let body = {};
      try { body = await openResponse.json(); } catch { /* record status without response body */ }
      openedConversationId = typeof body.conversationId === 'string' && /^[0-9a-f-]{36}$/i.test(body.conversationId) ? body.conversationId : null;
      run.openResponse = {
        status: openResponse.status(), flowKind: body.flowKind ?? 'APPLICATION_REGISTRATION',
        state: typeof body.state === 'string' ? body.state : null,
        conversationId: openedConversationId,
        creationRequestId: typeof body.creationRequestId === 'string' ? body.creationRequestId : creationRequestId,
        replayed: typeof body.replayed === 'boolean' ? body.replayed : null,
        errorCode: typeof (body.code ?? body.errorCode) === 'string' && /^[A-Z0-9_]{1,48}$/.test(body.code ?? body.errorCode) ? (body.code ?? body.errorCode) : null,
      };
      await writeFile(receiptPath, `${JSON.stringify({ creationRequestId, clientViewNonce, syntheticName, openRequest: run.openRequest, openResponse: run.openResponse, recordedAt: new Date().toISOString() }, null, 2)}\n`);
      if (openedConversationId) {
        await writeFile(resolve(output, 'conversation-receipt.json'), `${JSON.stringify({ conversationId: openedConversationId, creationRequestId, state: run.openResponse.state, createdAt: new Date().toISOString() }, null, 2)}\n`, { flag: 'wx' });
      }
    }
    run.captureEvents = apiEvents.filter(item => endpoints.some(endpoint => appRoute(endpoint.split(' ')[0], endpoint.slice(endpoint.indexOf(' ') + 1)) === appRoute(item.method, item.path)));
    if (!run.openResponse) {
      run.errorStage = 'OPEN_RESPONSE_NOT_OBSERVED';
      return run;
    }
    if (run.openResponse.status < 200 || run.openResponse.status >= 300) {
      run.errorStage = 'OPEN_REJECTED';
      return run;
    }
    if (!openedConversationId) {
      run.errorStage = 'OPEN_SUCCESS_WITHOUT_CONVERSATION_ID';
      return run;
    }

    stage = 'panel-and-name-capture';
    const panel = page.locator('aside[aria-label="Captura de aplicación"]');
    await panel.waitFor({ state: 'visible', timeout: 20000 });
    run.panelOpened = true;
    const input = page.locator('input[name="question"]');
    await input.waitFor({ state: 'visible' });
    await input.fill(syntheticName);
    await page.getByRole('button', { name: 'Capturar dato de aplicación' }).click();
    await page.getByRole('region', { name: 'Seguimiento de captura de aplicación' }).getByText(syntheticName, { exact: true }).waitFor({ state: 'visible' });
    await page.getByRole('region', { name: 'Seguimiento de captura de aplicación' }).getByText('Pendiente', { exact: true }).waitFor({ state: 'visible' });
    await page.locator('.ai-chat').getByText('¿Cuál es el código de la aplicación?', { exact: true }).waitFor({ state: 'visible' });

    const measure = async viewport => page.evaluate(({ viewport, syntheticName }) => {
      const panelNode = document.querySelector('aside[aria-label="Captura de aplicación"]');
      const timeline = document.querySelector('[aria-label="Seguimiento de captura de aplicación"]');
      const chat = document.querySelector('.ai-chat');
      const accepted = timeline?.querySelector('.border-circle.company-step-complete');
      const pending = timeline?.querySelector('.border-circle:not(.company-step-complete)');
      const style = node => {
        if (!node) return null;
        const css = getComputedStyle(node); const rect = node.getBoundingClientRect();
        return { rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height }, color: css.color,
          backgroundColor: css.backgroundColor, borderColor: css.borderColor, borderWidth: css.borderWidth,
          fontFamily: css.fontFamily, fontSize: css.fontSize, lineHeight: css.lineHeight };
      };
      const messages = [...(chat?.querySelectorAll('.ai-msg') ?? [])].map(node => node.innerText.trim());
      return { viewport, documentScrollY: window.scrollY,
        state: { nameAccepted: timeline?.innerText.includes(syntheticName) ?? false, codePending: timeline?.innerText.includes('Pendiente') ?? false },
        panel: style(panelNode), timeline: style(timeline), acceptedMarker: style(accepted), pendingMarker: style(pending), chat: style(chat),
        chatOnly: { promptVisible: messages.includes('¿Cuál es el código de la aplicación?'), syntheticNameVisible: messages.some(text => text.includes(syntheticName)), messageCount: messages.length },
        panelDoesNotRepeatPrompt: !(panelNode?.innerText.includes('¿Cuál es el código de la aplicación?') ?? false),
        panelHasName: panelNode?.innerText.includes(syntheticName) ?? false, panelHasCodePending: panelNode?.innerText.includes('Pendiente') ?? false };
    }, { viewport: await page.evaluate(() => ({ width: innerWidth, height: innerHeight })), syntheticName });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(250);
    await page.screenshot({ path: resolve(output, 'desktop-1440x900.png') });
    run.desktop = await measure({ width: 1440, height: 900 });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(250);
    await page.screenshot({ path: resolve(output, 'mobile-panel-390x844.png') });
    run.mobilePanel = await measure({ width: 390, height: 844 });
    await page.locator('.ai-chat').scrollIntoViewIfNeeded();
    await page.screenshot({ path: resolve(output, 'mobile-chat-390x844.png') });
    run.mobileChat = await measure({ width: 390, height: 844 });
    run.captureEvents = apiEvents.filter(item => endpoints.some(endpoint => appRoute(endpoint.split(' ')[0], endpoint.slice(endpoint.indexOf(' ') + 1)) === appRoute(item.method, item.path)));
    run.nonCaptureCatalogRequests.push(...apiEvents.filter(item => item.path.toLowerCase().includes('application') && !endpoints.some(endpoint => appRoute(endpoint.split(' ')[0], endpoint.slice(endpoint.indexOf(' ') + 1)) === appRoute(item.method, item.path))));
    if (run.nonCaptureCatalogRequests.length) run.errorStage = 'UNEXPECTED_CATALOG_LOOKUP';

    stage = 'ui-cancel';
    const cancelPromise = page.waitForResponse(response => new URL(response.url()).pathname.toLowerCase().endsWith('/guided-conversation/v1/cancel'), { timeout: 15000 }).catch(() => null);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
    const cancelResponse = await cancelPromise;
    if (cancelResponse) {
      let body = {};
      try { body = await cancelResponse.json(); } catch { /* status only */ }
      run.cancellation = { method: 'UI_CANCEL', status: cancelResponse.status(), state: body.state ?? null, replayed: body.replayed ?? null };
      cancelDone = cancelResponse.status() >= 200 && cancelResponse.status() < 300 && body.state === 'CANCELLED_AND_DELETED';
    }
    if (!cancelDone && openedConversationId && bearer) {
      stage = 'exact-id-cancel-fallback';
      const cancelRequestId = randomUUID();
      const direct = await page.evaluate(async ({ conversationId, cancelRequestId, token }) => {
        const response = await fetch('/api/RAG-MarVirtual/guided-conversation/v1/cancel', {
          method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ conversationId, cancelRequestId }), cache: 'no-store', redirect: 'manual' });
        let body = {};
        try { body = await response.json(); } catch { await response.body?.cancel(); }
        const safe = { status: response.status, state: typeof body.state === 'string' ? body.state : null, replayed: typeof body.replayed === 'boolean' ? body.replayed : null };
        body = null;
        return safe;
      }, { conversationId: openedConversationId, cancelRequestId, token: bearer });
      run.cancellation = { method: 'EXACT_ID_FALLBACK', ...direct };
      cancelDone = direct.status >= 200 && direct.status < 300 && direct.state === 'CANCELLED_AND_DELETED';
    }
    bearer = '';
    if (cancelDone) {
      await page.locator('aside[aria-label="Captura de aplicación"]').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => undefined);
      run.cancellation.panelClosed = await page.locator('aside[aria-label="Captura de aplicación"]').count() === 0;
      run.cancellation.syntheticNameAbsentFromChat = !(await page.locator('.ai-chat').innerText().catch(() => '')).includes(syntheticName);
    }
    if (!run.errorStage) run.errorStage = cancelDone ? null : 'CANCELLATION_NOT_VERIFIED';
    return run;
  } catch (error) {
    run.errorStage = stage;
    run.safeError = error?.name === 'TimeoutError' ? 'TIMEOUT' : 'SCENARIO_FAILED';
    run.captureEvents = apiEvents.filter(item => endpoints.some(endpoint => appRoute(endpoint.split(' ')[0], endpoint.slice(endpoint.indexOf(' ') + 1)) === appRoute(item.method, item.path)));
    if (openedConversationId && bearer && !cancelDone) {
      try {
        const cancelRequestId = randomUUID();
        const direct = await page.evaluate(async ({ conversationId, cancelRequestId, token }) => {
          const response = await fetch('/api/RAG-MarVirtual/guided-conversation/v1/cancel', {
            method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ conversationId, cancelRequestId }), cache: 'no-store', redirect: 'manual' });
          let body = {}; try { body = await response.json(); } catch { await response.body?.cancel(); }
          return { status: response.status, state: typeof body.state === 'string' ? body.state : null, replayed: typeof body.replayed === 'boolean' ? body.replayed : null };
        }, { conversationId: openedConversationId, cancelRequestId, token: bearer });
        run.cancellation = { method: 'ERROR_CLEANUP_EXACT_ID', ...direct };
        cancelDone = direct.status >= 200 && direct.status < 300 && direct.state === 'CANCELLED_AND_DELETED';
      } catch { run.cancellation = { method: 'ERROR_CLEANUP_EXACT_ID', status: null, state: 'CLEANUP_UNVERIFIED' }; }
    }
    bearer = '';
    return run;
  } finally {
    await writeFile(receiptPath, `${JSON.stringify({ creationRequestId, clientViewNonce, syntheticName, openRequest: run.openRequest, openResponse: run.openResponse, cancellation: run.cancellation, errorStage: run.errorStage, updatedAt: new Date().toISOString() }, null, 2)}\n`);
    if (openedConversationId && !await import('node:fs/promises').then(({ access }) => access(resolve(output, 'conversation-receipt.json')).then(() => true).catch(() => false))) {
      await writeFile(resolve(output, 'conversation-receipt.json'), `${JSON.stringify({ conversationId: openedConversationId, creationRequestId, state: run.openResponse?.state ?? null, cancellation: run.cancellation }, null, 2)}\n`, { flag: 'wx' }).catch(() => undefined);
    }
  }
});

await writeFile(resolve(output, 'result.json'), `${JSON.stringify({ ...result, apiEvents }, null, 2)}\n`, { flag: 'wx' });
process.stdout.write(`AUTH=${result.login.authentication} AUTHORIZATION=${result.login.authorization} OPEN_REQUEST=${result.openRequest?.status ?? 'NONE'} OPEN_HTTP=${result.openResponse?.status ?? 'NONE'} OPEN_ID=${result.openResponse?.conversationId ?? 'NONE'} PANEL=${result.panelOpened} CAPTURE_EVENTS=${result.captureEvents.map(item => `${item.method} ${item.path}=${item.status}`).join(',')} CANCEL=${result.cancellation?.state ?? 'NONE'} CANCEL_METHOD=${result.cancellation?.method ?? 'NONE'} CANCEL_VERIFIED=${result.cancellation?.state === 'CANCELLED_AND_DELETED'} ERROR_STAGE=${result.errorStage ?? 'NONE'}\n`);
