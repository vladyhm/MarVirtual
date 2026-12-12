import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const output = resolve(here, 'T021-DEV-responsive-retest-20261209');
const receiptPath = resolve(output, 'attempt-receipt.json');
const endpoints = [
  'POST /api/RAG-MarVirtual/guided-conversation/v1/open',
  'POST /api/RAG-MarVirtual/guided-conversation/v1/cancel',
  'POST /api/RAG-MarVirtual/application-registration/v1/view',
  'POST /api/RAG-MarVirtual/application-registration/v1/capture',
];
const previousReceiptPaths = [
  'T033-fixture/T001-application-capture-instrumented/attempt-receipt.json',
  'T033-fixture/T001-application-capture-same-id-attempt/attempt-receipt.json',
  'T033-fixture/T001-application-capture-same-id-retry/attempt-receipt.json',
  'T001-DEV-application-20261210/attempt-receipt.json',
];
const priorReceipts = [];
for (const relativePath of previousReceiptPaths) {
  try { priorReceipts.push(JSON.parse(await readFile(resolve(here, relativePath), 'utf8'))); }
  catch { priorReceipts.push(null); }
}
const priorIds = new Set(priorReceipts.flatMap(item => [
  item?.creationRequestId,
  item?.openRequest?.creationRequestId,
].filter(value => typeof value === 'string')));
await mkdir(output);
const creationRequestId = randomUUID();
const clientViewNonce = randomUUID();
if (priorIds.has(creationRequestId)) throw new Error('CREATION_REQUEST_ID_COLLISION');
const syntheticName = `T001 aplicación visual ${creationRequestId.slice(0, 8)}`;
let receipt = {
  task: 'T021-DEV-RESPONSIVE-RECHECK', state: 'PREPARED', issuedOpenRequests: 0,
  creationRequestId, clientViewNonce,
  syntheticName,
  preflight: { http: 200, formVisible: true },
  fixturePrecondition: {
    priorReceiptCount: priorReceipts.filter(Boolean).length,
    priorOpenStatuses: priorReceipts.map(item => item?.openResponse?.status ?? item?.open?.httpStatus ?? null),
    priorConversationIdsPresent: priorReceipts.map(item => Boolean(item?.openResponse?.conversationId ?? item?.open?.conversationIdPresent)),
    priorCancelStates: priorReceipts.map(item => item?.cancellation?.state ?? item?.cancel?.state ?? null),
    newCreationRequestIdUniqueAgainstReceipts: true,
    databaseReadPerformed: false,
  },
};
const saveReceipt = async () => writeFile(receiptPath, `${JSON.stringify(receipt, null, 2)}\n`, { flag: 'w' });
await writeFile(receiptPath, `${JSON.stringify(receipt, null, 2)}\n`, { flag: 'wx' });

const observed = [];
const endpointSuffix = value => value.toLowerCase();
const isPost = (response, suffix) => response.request().method() === 'POST' &&
  new URL(response.url()).pathname.toLowerCase().endsWith(endpointSuffix(suffix));
const safeHttp = async response => {
  if (!response) return { httpStatus: null, code: null };
  let payload = null;
  try { payload = await response.json(); } catch {}
  const rawCode = payload?.Code ?? payload?.code;
  return {
    httpStatus: response.status(),
    code: typeof rawCode === 'string' && /^[A-Z0-9_]{2,64}$/.test(rawCode) ? rawCode : null,
    payload,
  };
};

const outcome = await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints: endpoints }, async (page, login) => {
  let conversationId = null;
  let cancellationIssued = false;
  const logRequest = request => {
    const url = new URL(request.url());
    if (url.origin !== 'http://localhost:4200' || !url.pathname.toLowerCase().startsWith('/api/')) return;
    const path = url.pathname;
    const item = { method: request.method(), path, status: null };
    if (path.toLowerCase().endsWith('/guided-conversation/v1/open')) {
      let body = null; try { body = request.postDataJSON(); } catch {}
      item.flowKind = body?.flowKind === 'APPLICATION_REGISTRATION' ? body.flowKind : null;
      item.creationRequestId = typeof body?.creationRequestId === 'string' ? body.creationRequestId : null;
    }
    if (path.toLowerCase().endsWith('/application-registration/v1/capture')) {
      let body = null; try { body = request.postDataJSON(); } catch {}
      item.field = ['name', 'code'].includes(body?.field) ? body.field : null;
      item.clientRequestId = typeof body?.clientRequestId === 'string' ? body.clientRequestId : null;
    }
    observed.push(item);
  };
  const logResponse = response => {
    const request = response.request();
    const url = new URL(response.url());
    if (url.origin !== 'http://localhost:4200' || !url.pathname.toLowerCase().startsWith('/api/')) return;
    const item = observed.findLast(value => value.status === null && value.method === request.method() && value.path === url.pathname);
    if (item) item.status = response.status();
  };
  page.on('request', logRequest);
  page.on('response', logResponse);

  const beginCancel = async () => {
    if (!conversationId || cancellationIssued) return null;
    cancellationIssued = true;
    const responsePromise = page.waitForResponse(response => isPost(response, '/guided-conversation/v1/cancel'), { timeout: 20000 }).catch(() => null);
    await page.evaluate(async ({ id, cancelId }) => {
      const host = document.querySelector('app-access-admin-page');
      const component = window.ng?.getComponent(host);
      return component?.applicationRegistrationApi?.cancel(id, cancelId);
    }, { id: conversationId, cancelId: randomUUID() }).catch(() => null);
    const response = await responsePromise;
    const result = await safeHttp(response);
    const state = result.payload?.State ?? result.payload?.state ?? null;
    receipt.cancel = { httpStatus: result.httpStatus, state: state === 'CANCELLED_AND_DELETED' ? state : null, via: 'Angular ApplicationRegistrationApiService' };
    await saveReceipt();
    return response;
  };

  try {
    receipt.login = {
      authentication: login.authentication,
      authorization: login.authorization,
      loginStatus: login.loginStatus ?? null,
      historyStatus: login.historyStatus ?? null,
    };
    if (login.authentication !== 'AUTHENTICATED') {
      receipt.state = 'BLOCKED_BEFORE_OPEN'; await saveReceipt();
      return { state: receipt.state };
    }
    await page.goto('http://localhost:4200/administracion-accesos', { waitUntil: 'domcontentloaded' });
    const host = page.locator('app-access-admin-page');
    const pageReady = await host.waitFor({ state: 'attached', timeout: 15000 }).then(() => true).catch(() => false);
    if (!pageReady) {
      receipt.state = 'BLOCKED_BEFORE_OPEN';
      receipt.loginAfterRouteWait = { authorization: login.authorization, historyStatus: login.historyStatus ?? null, pageReady: false };
      await saveReceipt();
      return { state: receipt.state, loginAfterRouteWait: receipt.loginAfterRouteWait };
    }
    receipt.loginAfterRouteWait = { authorization: login.authorization, historyStatus: login.events.findLast(event => event.endpoint === 'history')?.status ?? login.historyStatus ?? null, pageReady: true };
    const preconditions = await page.evaluate(({ creationRequestId, clientViewNonce }) => {
      const component = window.ng?.getComponent(document.querySelector('app-access-admin-page'));
      const clean = !!component && component.selectedConversationId() === null &&
        !component.guidedRegistrationActive() && component.question() === '';
      if (clean) component.pendingRegistrationStart = { clientViewNonce, clientRequestId: creationRequestId, conversationId: null };
      return {
        route: location.pathname,
        componentAvailable: !!component,
        noConversationSelected: !!component && component.selectedConversationId() === null,
        guidedFlowInactive: !!component && component.guidedRegistrationActive() === false,
        questionBlank: !!component && component.question() === '',
        pendingCreationRequestIdPrepared: clean && component.pendingRegistrationStart?.clientRequestId === creationRequestId,
      };
    }, { creationRequestId, clientViewNonce });
    receipt.preconditions = preconditions;
    if (preconditions.route !== '/administracion-accesos' || !preconditions.componentAvailable ||
        !preconditions.noConversationSelected || !preconditions.guidedFlowInactive || !preconditions.questionBlank ||
        !preconditions.pendingCreationRequestIdPrepared) {
      receipt.state = 'BLOCKED_BEFORE_OPEN'; await saveReceipt();
      return { state: receipt.state, preconditions };
    }

    const openRequestPromise = page.waitForRequest(request => request.method() === 'POST' &&
      new URL(request.url()).pathname.toLowerCase().endsWith('/guided-conversation/v1/open'), { timeout: 30000 }).catch(() => null);
    const openResponsePromise = page.waitForResponse(response => isPost(response, '/guided-conversation/v1/open'), { timeout: 30000 }).catch(() => null);
    const viewResponsePromise = page.waitForResponse(response => isPost(response, '/application-registration/v1/view'), { timeout: 30000 }).catch(() => null);
    receipt.state = 'OPEN_REQUEST_IN_FLIGHT'; receipt.issuedOpenRequests = 1; await saveReceipt();
    await page.getByRole('button', { name: 'Dar de alta una aplicación', exact: true }).click();
    const openRequest = await openRequestPromise;
    const openResponse = await openResponsePromise;
    const sentBody = openRequest ? (() => { try { return openRequest.postDataJSON(); } catch { return null; } })() : null;
    const opened = await safeHttp(openResponse);
    const rawId = opened.payload?.ConversationId ?? opened.payload?.conversationId;
    const validId = typeof rawId === 'string' && /^[0-9a-f-]{36}$/i.test(rawId);
    if (validId) conversationId = rawId;
    receipt.open = {
      httpStatus: opened.httpStatus,
      code: opened.code,
      flowKind: sentBody?.flowKind === 'APPLICATION_REGISTRATION' ? sentBody.flowKind : null,
      creationRequestIdMatchesReceipt: sentBody?.creationRequestId === creationRequestId,
      conversationIdPresent: validId,
      state: opened.payload?.State === 'OPEN' || opened.payload?.state === 'OPEN' ? 'OPEN' : null,
    };
    receipt.state = validId && opened.httpStatus === 200 && receipt.open.creationRequestIdMatchesReceipt ? 'OPEN_SUCCEEDED' : 'OPEN_FAILED_NO_RETRY';
    await saveReceipt();
    if (receipt.state !== 'OPEN_SUCCEEDED') return { state: receipt.state, open: receipt.open };
    const viewResponse = await viewResponsePromise;
    const view = await safeHttp(viewResponse);
    const viewPayload = view.payload;
    const viewState = viewPayload?.State ?? viewPayload?.state ?? null;
    const hasViewId = typeof (viewPayload?.ViewId ?? viewPayload?.viewId) === 'string' && /^[0-9a-f-]{36}$/i.test(viewPayload?.ViewId ?? viewPayload?.viewId);
    const isCurrentValue = viewPayload?.IsCurrent ?? viewPayload?.isCurrent;
    const hasName = typeof (viewPayload?.Name ?? viewPayload?.name) === 'string' && (viewPayload?.Name ?? viewPayload?.name).length > 0;
    const hasCode = typeof (viewPayload?.Code ?? viewPayload?.code) === 'string' && (viewPayload?.Code ?? viewPayload?.code).length > 0;
    receipt.viewSnapshot = {
      httpStatus: view.httpStatus,
      code: view.code,
      state: ['CAPTURING', 'READY', 'COMMITTED', 'CANCELLED', 'EXPIRED'].includes(viewState) ? viewState : viewState === null ? null : 'UNEXPECTED',
      viewIdPresent: hasViewId,
      isCurrent: typeof isCurrentValue === 'boolean' ? isCurrentValue : null,
      activeStep: hasName ? (hasCode ? 'review' : 'code') : 'name',
    };
    await saveReceipt();

    const panelLocator = page.locator('aside[aria-label="Captura de aplicación"]');
    receipt.locators = { panel: 'aside[aria-label="Captura de aplicación"]', initialPrompt: '.ai-chat text exact: ¿Cómo se llama la aplicación?' };
    receipt.locators.panelVisible = await panelLocator.waitFor({ state: 'visible', timeout: 12000 }).then(() => true).catch(() => false);
    receipt.domAfterView = await page.evaluate(() => {
      const component = window.ng?.getComponent(document.querySelector('app-access-admin-page'));
      const snapshot = component?.applicationRegistration?.snapshot();
      return {
        applicationRegistrationActive: component?.applicationRegistrationActive() === true,
        snapshotAccepted: !!snapshot,
        snapshotViewIdPresent: typeof snapshot?.viewId === 'string' && snapshot.viewId.length > 0,
        snapshotIsCurrent: typeof snapshot?.isCurrent === 'boolean' ? snapshot.isCurrent : null,
        flowNoticePresent: Boolean(component?.applicationRegistration?.notice()),
        pageErrorPresent: Boolean(component?.errorMessage()),
        promptVisible: [...(document.querySelector('.ai-chat')?.querySelectorAll('.ai-msg') ?? [])].some(node => node.textContent?.includes('¿Cómo se llama la aplicación?')),
      };
    });
    if (!receipt.locators.panelVisible) {
      receipt.state = 'PANEL_NOT_VISIBLE';
      await saveReceipt();
      await beginCancel();
      receipt.state = receipt.cancel?.httpStatus === 200 && receipt.cancel.state === 'CANCELLED_AND_DELETED' ? 'PANEL_NOT_VISIBLE_CLEANED_UP' : 'CLEANUP_REQUIRED';
      await saveReceipt();
      return { state: receipt.state, open: receipt.open, viewSnapshot: receipt.viewSnapshot, locators: receipt.locators, domAfterView: receipt.domAfterView, cancel: receipt.cancel };
    }
    receipt.locators.initialPromptVisible = await page.locator('.ai-chat').getByText('¿Cómo se llama la aplicación?', { exact: true }).waitFor({ state: 'visible', timeout: 8000 }).then(() => true).catch(() => false);
    if (!receipt.locators.initialPromptVisible) {
      receipt.state = 'INITIAL_PROMPT_NOT_VISIBLE'; await saveReceipt();
      await beginCancel();
      receipt.state = receipt.cancel?.httpStatus === 200 && receipt.cancel.state === 'CANCELLED_AND_DELETED' ? 'INITIAL_PROMPT_NOT_VISIBLE_CLEANED_UP' : 'CLEANUP_REQUIRED';
      await saveReceipt();
      return { state: receipt.state, open: receipt.open, viewSnapshot: receipt.viewSnapshot, locators: receipt.locators, domAfterView: receipt.domAfterView, cancel: receipt.cancel };
    }
    const input = page.locator('input[name="question"]');
    await input.waitFor({ state: 'visible' });
    const captureRequestPromise = page.waitForRequest(request => request.method() === 'POST' &&
      new URL(request.url()).pathname.toLowerCase().endsWith('/application-registration/v1/capture'), { timeout: 20000 }).catch(() => null);
    const captureResponsePromise = page.waitForResponse(response => isPost(response, '/application-registration/v1/capture'), { timeout: 20000 }).catch(() => null);
    await input.fill(syntheticName);
    await page.getByRole('button', { name: 'Capturar dato de aplicación', exact: true }).click();
    const captureRequest = await captureRequestPromise;
    const captureResponse = await captureResponsePromise;
    let captureBody = null; try { captureBody = captureRequest?.postDataJSON(); } catch {}
    const captureHttp = await safeHttp(captureResponse);
    receipt.capture = {
      httpStatus: captureHttp.httpStatus,
      code: captureHttp.code,
      field: captureBody?.field === 'name' ? 'name' : null,
      valueMatchesSyntheticName: captureBody?.value === syntheticName,
      clientRequestIdPresent: typeof captureBody?.clientRequestId === 'string',
    };
    await page.locator('[aria-label="Seguimiento de captura de aplicación"]').getByText(syntheticName, { exact: true }).waitFor({ state: 'visible', timeout: 20000 });
    await page.locator('[aria-label="Seguimiento de captura de aplicación"]').getByText('Pendiente', { exact: true }).waitFor({ state: 'visible', timeout: 20000 });
    await page.locator('.ai-chat').getByText('¿Cuál es el código de la aplicación?', { exact: true }).waitFor({ state: 'visible', timeout: 20000 });

    const measure = async () => page.evaluate(({ syntheticName }) => {
      const panel = document.querySelector('aside[aria-label="Captura de aplicación"]');
      const timeline = document.querySelector('[aria-label="Seguimiento de captura de aplicación"]');
      const chat = document.querySelector('.ai-chat');
      const accepted = timeline?.querySelector('.border-circle.company-step-complete');
      const pending = timeline?.querySelector('.border-circle:not(.company-step-complete)');
      const entityButton = document.querySelector('app-entity-relationships button[aria-label="Dar de alta una aplicación"]');
      const alert = document.querySelector('.ai-main-card .card-header [role="alert"]');
      const cancelButton = panel?.querySelector('button[aria-label], button.btn-outline-primary');
      const captureButton = document.querySelector('button[aria-label="Capturar dato de aplicación"]');
      const style = node => {
        if (!node) return null;
        const css = getComputedStyle(node); const rect = node.getBoundingClientRect();
        return { rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height }, color: css.color,
          backgroundColor: css.backgroundColor, borderColor: css.borderColor, borderWidth: css.borderWidth,
          borderRadius: css.borderRadius, fontFamily: css.fontFamily, fontSize: css.fontSize,
          fontWeight: css.fontWeight, lineHeight: css.lineHeight };
      };
      const pseudo = node => {
        if (!node) return null;
        const css = getComputedStyle(node, '::before');
        return { content: css.content, color: css.color, backgroundColor: css.backgroundColor,
          borderColor: css.borderColor, borderWidth: css.borderWidth, fontFamily: css.fontFamily,
          fontSize: css.fontSize };
      };
      const turns = [...(chat?.querySelectorAll('.ai-msg') ?? [])].map(node => node.innerText.trim());
      const panelText = panel?.innerText.trim() ?? '';
      return {
        viewport: { width: innerWidth, height: innerHeight }, scrollY: window.scrollY,
        state: { nameAccepted: timeline?.innerText.includes(syntheticName) ?? false,
          codePending: timeline?.innerText.includes('Pendiente') ?? false,
          promptInChat: turns.includes('¿Cuál es el código de la aplicación?'),
          syntheticNameInChat: turns.some(text => text.includes(syntheticName)),
          promptDuplicatedInPanel: panelText.includes('¿Cuál es el código de la aplicación?') },
        styles: { panel: style(panel), timeline: style(timeline), acceptedStep: style(accepted),
          pendingStep: style(pending), acceptedMarkerBefore: pseudo(accepted), pendingMarkerBefore: pseudo(pending),
          statusAlert: style(alert), cancelButton: style(cancelButton), captureButton: style(captureButton),
          applicationEntityButton: style(entityButton), applicationEntityIcon: style(entityButton?.querySelector('i')),
          applicationPlusIcon: style(entityButton?.querySelector('i.ti-plus')), chat: style(chat) },
        messageCount: turns.length,
        panelText,
      };
    }, { syntheticName });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(250);
    await page.screenshot({ path: resolve(output, 'desktop-1440x900.png') });
    receipt.desktop = await measure();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(250);
    await page.screenshot({ path: resolve(output, 'mobile-panel-390x844.png') });
    receipt.mobilePanel = await measure();
    await page.locator('.ai-chat').scrollIntoViewIfNeeded();
    await page.screenshot({ path: resolve(output, 'mobile-chat-390x844.png') });
    receipt.mobileChat = await measure();
    receipt.mobileChat.responsiveCheck = await page.evaluate(() => {
      const anchor = document.querySelector('app-entity-relationships.registration-entity-anchor');
      const timeline = document.querySelector('[aria-label="Seguimiento de captura de aplicación"]');
      const pending = timeline?.querySelector('.border-circle:not(.company-step-complete)');
      const texts = [...(pending?.querySelectorAll('p') ?? [])];
      const codeLabel = texts.find(node => node.textContent?.trim() === 'Código');
      const pendingValue = texts.find(node => node.textContent?.trim() === 'Pendiente');
      const inViewport = node => {
        if (!node) return false;
        const rect = node.getBoundingClientRect();
        const css = getComputedStyle(node);
        return rect.top >= 0 && rect.bottom <= innerHeight && css.visibility !== 'hidden' && css.display !== 'none' && Number(css.opacity) > 0;
      };
      const anchorRect = anchor?.getBoundingClientRect();
      const codeRect = codeLabel?.getBoundingClientRect();
      return {
        viewport: { width: innerWidth, height: innerHeight },
        scrollY: window.scrollY,
        anchorPosition: anchor ? getComputedStyle(anchor).position : null,
        anchorBottom: anchorRect?.bottom ?? null,
        codeLabelVisible: inViewport(codeLabel),
        pendingValueVisible: inViewport(pendingValue),
        anchorDoesNotCoverCode: !!anchorRect && !!codeRect && anchorRect.bottom <= codeRect.top,
      };
    });
    receipt.visualAssertions.mobileScrolledNoOverlap = receipt.mobileChat.responsiveCheck.viewport.width === 390 &&
      receipt.mobileChat.responsiveCheck.viewport.height === 844 && receipt.mobileChat.responsiveCheck.anchorPosition === 'static' &&
      receipt.mobileChat.responsiveCheck.codeLabelVisible && receipt.mobileChat.responsiveCheck.pendingValueVisible &&
      receipt.mobileChat.responsiveCheck.anchorDoesNotCoverCode;
    receipt.visualAssertions = {
      desktopStateOk: receipt.desktop.viewport.width === 1440 && receipt.desktop.viewport.height === 900 && receipt.desktop.state.nameAccepted && receipt.desktop.state.codePending && receipt.desktop.state.promptInChat && !receipt.desktop.state.promptDuplicatedInPanel,
      mobileStateOk: receipt.mobilePanel.viewport.width === 390 && receipt.mobilePanel.viewport.height === 844 && receipt.mobilePanel.state.nameAccepted && receipt.mobilePanel.state.codePending && receipt.mobilePanel.state.promptInChat && !receipt.mobilePanel.state.promptDuplicatedInPanel,
    };
    receipt.state = 'VISUALS_CAPTURED'; await saveReceipt();

    const apiCalls = observed.filter(item => item.path.toLowerCase().includes('guided-conversation') || item.path.toLowerCase().includes('application-registration'));
    receipt.apiCallsBeforeCancel = apiCalls.map(item => ({ method: item.method, path: item.path, status: item.status, field: item.field ?? null,
      flowKind: item.flowKind ?? null, creationRequestId: item.creationRequestId ?? null, clientRequestIdPresent: Boolean(item.clientRequestId) }));
    const unexpectedCalls = apiCalls.filter(item => !endpoints.some(endpoint => endpoint.toLowerCase() === `${item.method} ${item.path}`.toLowerCase()));
    receipt.unexpectedApplicationCalls = unexpectedCalls.length;
    if (unexpectedCalls.length || receipt.visualAssertions.desktopStateOk !== true || receipt.visualAssertions.mobileStateOk !== true ||
        receipt.capture.httpStatus !== 200 || receipt.capture.field !== 'name' || !receipt.capture.valueMatchesSyntheticName) {
      receipt.state = 'VISUAL_ASSERTION_FAILED'; await saveReceipt();
    }

    await page.setViewportSize({ width: 1280, height: 800 });
    const cancelRequestPromise = page.waitForRequest(request => request.method() === 'POST' &&
      new URL(request.url()).pathname.toLowerCase().endsWith('/guided-conversation/v1/cancel'), { timeout: 20000 }).catch(() => null);
    const cancelResponsePromise = page.waitForResponse(response => isPost(response, '/guided-conversation/v1/cancel'), { timeout: 20000 }).catch(() => null);
    await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
    const cancelRequest = await cancelRequestPromise;
    cancellationIssued = Boolean(cancelRequest);
    if (!cancelRequest) throw new Error('CANCEL_REQUEST_NOT_OBSERVED');
    const cancelResponse = await cancelResponsePromise;
    const cancelResult = await safeHttp(cancelResponse);
    const rawCancelState = cancelResult.payload?.State ?? cancelResult.payload?.state;
    receipt.cancel = { httpStatus: cancelResult.httpStatus, state: rawCancelState === 'CANCELLED_AND_DELETED' ? rawCancelState : null, via: 'UI Cancelar' };
    await page.locator('aside[aria-label="Captura de aplicación"]').waitFor({ state: 'detached', timeout: 20000 });
    await page.waitForTimeout(400);
    receipt.restoredContext = await page.evaluate(syntheticName => {
      const component = window.ng?.getComponent(document.querySelector('app-access-admin-page'));
      return {
        panelClosed: !document.querySelector('aside[aria-label="Captura de aplicación"]'),
        noConversationSelected: component?.selectedConversationId() === null,
        guidedFlowInactive: component?.guidedRegistrationActive() === false,
        syntheticNameAbsentFromChat: !document.querySelector('.ai-chat')?.innerText.includes(syntheticName),
        commandAbsentFromChat: !document.querySelector('.ai-chat')?.innerText.includes('Dar de alta una aplicación'),
      };
    }, syntheticName);
    receipt.state = cancelResult.httpStatus === 200 && receipt.cancel.state === 'CANCELLED_AND_DELETED' &&
      receipt.restoredContext.panelClosed && receipt.restoredContext.noConversationSelected && receipt.restoredContext.guidedFlowInactive &&
      receipt.restoredContext.syntheticNameAbsentFromChat && receipt.restoredContext.commandAbsentFromChat &&
      receipt.visualAssertions.desktopStateOk && receipt.visualAssertions.mobileStateOk && receipt.visualAssertions.mobileScrolledNoOverlap ? 'PASS' : 'PARTIAL';
    await saveReceipt();
    return { state: receipt.state, open: receipt.open, capture: receipt.capture, visualAssertions: receipt.visualAssertions,
      cancel: receipt.cancel, restoredContext: receipt.restoredContext, screenshots: ['desktop-1440x900.png', 'mobile-panel-390x844.png', 'mobile-chat-390x844.png'] };
  } catch (error) {
    receipt.errorStage = receipt.state;
    receipt.error = String(error?.message ?? 'ERROR').split('\n')[0].slice(0, 100);
    if (conversationId && !cancellationIssued) {
      await beginCancel();
      receipt.cleanupAfterError = true;
    }
    receipt.state = receipt.cancel?.state === 'CANCELLED_AND_DELETED' ? 'PARTIAL_CLEANED_UP' : 'BLOCKED_OR_CLEANUP_REQUIRED';
    await saveReceipt();
    return { state: receipt.state, open: receipt.open ?? null, capture: receipt.capture ?? null, cancel: receipt.cancel ?? null, errorStage: receipt.errorStage };
  } finally {
    receipt.requestSummary = observed.map(item => ({ method: item.method, path: item.path, status: item.status,
      field: item.field ?? null, flowKind: item.flowKind ?? null,
      creationRequestIdMatchesReceipt: item.creationRequestId ? item.creationRequestId === creationRequestId : null }));
    await saveReceipt();
  }
});

receipt.session = { result: outcome.state, runnerCleanup: 'FINALLY' };
await saveReceipt();
process.stdout.write(`${JSON.stringify({ ...outcome, output: output.replace(`${here}\\`, '') })}\n`);

