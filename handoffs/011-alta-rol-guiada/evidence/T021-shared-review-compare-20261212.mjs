import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const evidence = resolve('handoffs/011-alta-rol-guiada/evidence');
const base = '/api/RAG-MarVirtual';
const endpoints = [
  `POST ${base}/application-selector/v1/search`,
  ...['screen-registration/v1/open','screen-registration/v1/capture','screen-registration/v1/cancel',
      'role-registration/v1/open','role-registration/v1/capture','role-registration/v1/cancel'].map(path => `POST ${base}/${path}`),
];
const paths = {
  screen: `${base}/screen-registration/v1`,
  role: `${base}/role-registration/v1`,
  search: `${base}/application-selector/v1/search`,
};
const statusOf = n => Number.isInteger(n) && n >= 100 && n <= 599 ? n : null;
const pathOf = request => { try { return new URL(request.url()).pathname.toLowerCase(); } catch { return ''; } };
const isGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(value);
const requestResponse = (page, path, timeout = 20000) => page.waitForResponse(response =>
  response.request().method() === 'POST' && pathOf(response.request()) === path.toLowerCase(), { timeout });
const result = {
  caseId: 'TP-011-11-T021-SHARED-REVIEW-COMPARE',
  candidateSha256: '1020A11528F0B41D9570D1E0AEC93125A625D6160969D4D5AB9E2C6169B1E93D',
  alias: 'A-CHAT', loginStatus: null, authentication: 'NOT_RUN', flows: [], cleanup: null,
  confirmRequests: 0, blocker: null, runnerFailure: null,
};
let session;
let page;

function safeStyles(measures) {
  return page.evaluate(measures => {
    const get = selector => {
      const node = document.querySelector(selector);
      if (!node) return { present: false };
      const style = getComputedStyle(node);
      const rect = node.getBoundingClientRect();
      return {
        present: true,
        bounds: { x: Math.round(rect.x * 100) / 100, y: Math.round(rect.y * 100) / 100, width: Math.round(rect.width * 100) / 100, height: Math.round(rect.height * 100) / 100 },
        style: { color: style.color, backgroundColor: style.backgroundColor, borderColor: style.borderColor,
          borderRadius: style.borderRadius, fontFamily: style.fontFamily, fontSize: style.fontSize,
          lineHeight: style.lineHeight, fontWeight: style.fontWeight, boxShadow: style.boxShadow,
          overflowY: style.overflowY },
      };
    };
    const nodes = Object.fromEntries(Object.entries(measures).map(([name, selector]) => [name, get(selector)]));
    const text = document.querySelector('aside[aria-label="Captura de rol"], aside[aria-label="Captura de pantalla"]')?.innerText ?? '';
    const chatText = document.querySelector('.ai-chat')?.innerText ?? '';
    const visibleText = `${text}\n${chatText}`;
    return {
      nodes,
      accentChecks: {
        aplicacion: visibleText.includes('Aplicación'),
        descripcion: visibleText.includes('Descripción'),
        titulo: visibleText.includes('Título'),
        revision: visibleText.includes('Revisa los datos'),
        noMojibake: !/Ã|Â|�/u.test(visibleText),
      },
      viewport: { width: innerWidth, height: innerHeight, scrollX, scrollY },
      scroll: {
        panel: document.querySelector('.ai-history-card .card-body')?.scrollTop ?? null,
        chat: document.querySelector('.ai-chat')?.scrollTop ?? null,
        chatHeight: document.querySelector('.ai-chat')?.scrollHeight ?? null,
      },
    };
  }, measures);
}

async function prepareReceipt(flow) {
  const file = resolve(evidence, `T021-shared-review-${flow}-pre-request-20261212-attempt02.json`);
  const receipt = {
    caseId: result.caseId,
    flow,
    candidateSha256: result.candidateSha256,
    alias: result.alias,
    viewportSequence: ['1440x900', '390x844'],
    stage: 'PRE_REQUEST',
    cleanupPlan: 'conservar correlación solo en memoria; Cancel exacto de esta operación y validar HTTP 200/CANCELLED/correlación; sin Confirm',
    syntheticOnly: true,
    businessRequestsSent: false,
  };
  await writeFile(file, `${JSON.stringify(receipt, null, 2)}\n`, { flag: 'wx' });
  return file.split(/[\\/]/u).at(-1);
}

async function captureFlow(flow) {
  const api = paths[flow];
  const label = flow === 'screen' ? 'pantalla' : 'rol';
  const asideName = flow === 'screen' ? 'Captura de pantalla' : 'Captura de rol';
  const triggerName = flow === 'screen' ? 'Dar de alta una pantalla' : 'Dar de alta un rol';
  const captureButton = flow === 'screen' ? 'Capturar dato de pantalla' : 'Capturar dato del rol';
  const summaryName = flow === 'screen' ? 'Resumen de pantalla' : 'Resumen del rol';
  const code = `QA011VIS${flow.toUpperCase()}_${randomUUID().replaceAll('-', '').slice(0, 16)}`;
  const route = `/qa/spec011/${flow}-visual-${randomUUID().replaceAll('-', '').slice(0, 16)}`;
  const roleName = `QA011VIS_ROLE_${randomUUID().replaceAll('-', '').slice(0, 16)}`;
  const out = {
    flow, stage: 'PRE_REQUEST', preRequest: await prepareReceipt(flow),
    openStatus: null, openCorrelated: false, applicationSearchStatus: null, applicationMatchCount: null,
    applicationSelectionStatus: null, dataCaptureStatuses: [], reviewStatus: null, reviewVisible: false,
    screenshots: [], measurements: [], cancelStatus: null, cancelState: 'NOT_ATTEMPTED', cancelSameCorrelation: null,
    confirmRequests: 0, blocker: null,
  };
  let operation = null;
  let aside = null;
  const openPath = `${api}/open`;
  const capPath = `${api}/capture`;
  const cancelPath = `${api}/cancel`;

  try {
    const openWait = requestResponse(page, openPath);
    await page.getByRole('button', { name: triggerName, exact: true }).click();
    const openResponse = await openWait;
    out.openStatus = statusOf(openResponse.status());
    if (!openResponse.ok()) throw Object.assign(new Error('OPEN_NOT_2XX'), { safeCode: 'OPEN_NOT_2XX' });
    const openBody = await openResponse.json();
    const correlation = {
      operationId: openBody?.operationId,
      conversationId: openBody?.conversationId,
      viewId: openBody?.viewId,
    };
    out.openCorrelated = Object.values(correlation).every(isGuid);
    if (!out.openCorrelated) throw Object.assign(new Error('OPEN_CORRELATION_INVALID'), { safeCode: 'OPEN_CORRELATION_INVALID' });
    operation = correlation;
    aside = page.getByRole('complementary', { name: asideName });
    await aside.waitFor({ state: 'visible', timeout: 15000 });

    const input = page.locator('.ai-main-card input[name="question"]');
    const searchWait = requestResponse(page, paths.search);
    await input.fill('1111');
    await page.getByRole('button', { name: 'Buscar aplicación', exact: true }).click();
    const searchResponse = await searchWait;
    out.applicationSearchStatus = statusOf(searchResponse.status());
    const options = (await searchResponse.json())?.items ?? [];
    const match = Array.isArray(options) ? options.filter(option => option?.name === '11' && option?.code === '1111' && isGuid(option?.applicationId)) : [];
    out.applicationMatchCount = match.length;
    if (!searchResponse.ok() || match.length !== 1) throw Object.assign(new Error('APPLICATION_NOT_UNIQUE'), { safeCode: 'APPLICATION_NOT_UNIQUE' });

    const selectWait = requestResponse(page, capPath);
    await aside.getByRole('button', { name: '11 (1111)', exact: true }).click();
    const selected = await selectWait;
    out.applicationSelectionStatus = statusOf(selected.status());
    const selectedBody = await selected.json();
    const expectedStep = flow === 'screen' ? 'CODE' : 'NAME';
    if (!selected.ok() || selectedBody?.currentStep !== expectedStep) throw Object.assign(new Error('APPLICATION_SELECTION_FAILED'), { safeCode: 'APPLICATION_SELECTION_FAILED' });
    out.dataCaptureStatuses.push(out.applicationSelectionStatus);

    const captureValue = async value => {
      const wait = requestResponse(page, capPath);
      await input.fill(value);
      await page.getByRole('button', { name: captureButton, exact: true }).click();
      const response = await wait;
      out.dataCaptureStatuses.push(statusOf(response.status()));
      return response;
    };
    if (flow === 'screen') {
      const codeResponse = await captureValue(code);
      if (!codeResponse.ok() || (await codeResponse.json())?.currentStep !== 'ROUTE') throw Object.assign(new Error('CODE_CAPTURE_FAILED'), { safeCode: 'CODE_CAPTURE_FAILED' });
      const routeResponse = await captureValue(route);
      if (!routeResponse.ok() || (await routeResponse.json())?.currentStep !== 'TITLE_OPTIONAL') throw Object.assign(new Error('ROUTE_CAPTURE_FAILED'), { safeCode: 'ROUTE_CAPTURE_FAILED' });
      const titleWait = requestResponse(page, capPath);
      await aside.getByRole('button', { name: 'Omitir título', exact: true }).click();
      const titleResponse = await titleWait;
      out.dataCaptureStatuses.push(statusOf(titleResponse.status()));
      if (!titleResponse.ok() || (await titleResponse.json())?.currentStep !== 'SORT_ORDER_OPTIONAL') throw Object.assign(new Error('TITLE_SKIP_FAILED'), { safeCode: 'TITLE_SKIP_FAILED' });
      const orderWait = requestResponse(page, capPath);
      await aside.getByRole('button', { name: 'Omitir orden', exact: true }).click();
      const orderResponse = await orderWait;
      out.dataCaptureStatuses.push(statusOf(orderResponse.status()));
      const orderBody = await orderResponse.json();
      if (!orderResponse.ok() || orderBody?.currentStep !== 'REVIEW') throw Object.assign(new Error('SCREEN_REVIEW_FAILED'), { safeCode: 'SCREEN_REVIEW_FAILED' });
    } else {
      const nameResponse = await captureValue(roleName);
      if (!nameResponse.ok() || (await nameResponse.json())?.currentStep !== 'DESCRIPTION') throw Object.assign(new Error('NAME_CAPTURE_FAILED'), { safeCode: 'NAME_CAPTURE_FAILED' });
      const descriptionWait = requestResponse(page, capPath);
      await aside.getByRole('button', { name: 'Omitir descripción', exact: true }).click();
      const descriptionResponse = await descriptionWait;
      out.dataCaptureStatuses.push(statusOf(descriptionResponse.status()));
      const descriptionBody = await descriptionResponse.json();
      if (!descriptionResponse.ok() || descriptionBody?.currentStep !== 'REVIEW') throw Object.assign(new Error('ROLE_REVIEW_FAILED'), { safeCode: 'ROLE_REVIEW_FAILED' });
    }

    const summary = aside.getByRole('region', { name: summaryName });
    await summary.waitFor({ state: 'visible', timeout: 12000 });
    out.reviewStatus = 200;
    out.reviewVisible = true;
    const expectedText = flow === 'screen' ? ['11 (1111)', code, route] : ['11 (1111)', roleName];
    const summaryText = await summary.innerText();
    out.summaryTermsVisible = expectedText.every(term => summaryText.includes(term));
    if (!out.summaryTermsVisible) throw Object.assign(new Error('SUMMARY_CONTENT_MISMATCH'), { safeCode: 'SUMMARY_CONTENT_MISMATCH' });

    const measures = {
      alert: '.ai-main-card > .card-header [role="alert"]',
      timeline: `aside[aria-label="${asideName}"] section[aria-live="polite"]`,
      summary: `aside[aria-label="${asideName}"] section[aria-label="${summaryName}"]`,
      chat: '.ai-main-card .ai-chat',
      composer: '.ai-main-card > .card-footer',
      input: '.ai-main-card input[name="question"]',
      sendButton: '.ai-main-card > .card-footer button[type="submit"]',
    };
    for (const viewport of [{ width: 1440, height: 900, name: 'desktop-1440x900' }, { width: 390, height: 844, name: 'mobile-390x844' }]) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.waitForTimeout(250);
      await page.evaluate(({ asideName, summaryName }) => {
        const panel = document.querySelector(`aside[aria-label="${asideName}"] .card-body`);
        const summary = document.querySelector(`aside[aria-label="${asideName}"] section[aria-label="${summaryName}"]`);
        if (panel && summary) panel.scrollTop = Math.max(0, summary.offsetTop - 16);
        const chat = document.querySelector('.ai-main-card .ai-chat');
        if (chat) chat.scrollTop = chat.scrollHeight;
        document.querySelector('.ai-main-card > .card-footer')?.scrollIntoView({ block: 'end' });
      }, { asideName, summaryName });
      await page.waitForTimeout(150);
      const measurement = await safeStyles(measures);
      measurement.viewportName = viewport.name;
      measurement.reviewAlertBlue = measurement.nodes.alert.present && measurement.nodes.alert.style.backgroundColor === 'rgb(224, 236, 252)';
      measurement.saveGreen = await summary.getByRole('button', { name: 'Guardar', exact: true }).evaluate(node => getComputedStyle(node).color === 'rgb(25, 135, 84)');
      measurement.summaryVisible = await summary.isVisible();
      measurement.composerVisible = await page.locator('.ai-main-card > .card-footer').isVisible();
      const screenshot = `T021-shared-${flow}-${viewport.name}-20261212-attempt02.png`;
      await page.screenshot({ path: resolve(evidence, screenshot), fullPage: false });
      out.screenshots.push(screenshot);
      out.measurements.push(measurement);
    }
  } catch (error) {
    out.blocker = error?.safeCode ?? (error?.name === 'TimeoutError' ? 'UI_STEP_TIMEOUT' : 'UI_STEP_FAILED');
  } finally {
    if (operation) {
      try {
        const cancelWait = requestResponse(page, cancelPath, 15000);
        await aside.getByRole('button', { name: 'Cancelar', exact: true }).click({ timeout: 10000 });
        const cancelResponse = await cancelWait;
        out.cancelStatus = statusOf(cancelResponse.status());
        const body = await cancelResponse.json();
        out.cancelState = ['CANCELLED', 'COMMITTED', 'EXPIRED', 'PENDING'].includes(body?.status) ? body.status : 'UNKNOWN';
        out.cancelSameCorrelation = body?.operationId?.toLowerCase() === operation.operationId.toLowerCase()
          && body?.conversationId?.toLowerCase() === operation.conversationId.toLowerCase()
          && body?.viewId?.toLowerCase() === operation.viewId.toLowerCase();
        if (out.cancelStatus !== 200 || out.cancelState !== 'CANCELLED' || out.cancelSameCorrelation !== true) out.blocker ??= 'CANCEL_NOT_VERIFIED';
      } catch {
        out.cancelState = 'NOT_VERIFIED';
        out.blocker ??= 'CANCEL_NOT_VERIFIED';
      }
      operation = null;
    }
  }
  return out;
}

try {
  const resultOuter = await runLocalQaCase({ alias: 'A-CHAT', allowedEndpoints }, async (qaPage, qaSession) => {
    page = qaPage;
    result.loginStatus = statusOf(qaSession.loginStatus);
    result.authentication = qaSession.authentication ?? 'NOT_VERIFIED';
    if (result.loginStatus !== 200 || result.authentication !== 'AUTHENTICATED') {
      result.blocker = 'LOGIN_NOT_AUTHENTICATED';
      return { session: qaSession };
    }
    let confirmCount = 0;
    page.on('request', request => {
      if (request.method() === 'POST' && /\/role-registration\/v1\/confirm$/iu.test(pathOf(request))) confirmCount++;
      if (request.method() === 'POST' && /\/screen-registration\/v1\/confirm$/iu.test(pathOf(request))) confirmCount++;
    });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('http://localhost:4200/administracion-accesos', { waitUntil: 'domcontentloaded', timeout: 20000 });
    for (const flow of ['screen', 'role']) {
      if (result.flows.some(previous => previous.cancelState !== 'CANCELLED' || previous.cancelSameCorrelation !== true)) {
        result.blocker = 'PREVIOUS_FLOW_NOT_CLEAN';
        break;
      }
      result.flows.push(await captureFlow(flow));
      if (result.flows.at(-1).cancelState !== 'CANCELLED' || result.flows.at(-1).cancelSameCorrelation !== true) break;
    }
    result.confirmRequests = confirmCount;
    return { session: qaSession };
  });
  result.cleanup = {
    logoutStatus: statusOf(resultOuter.session?.cleanup?.logoutStatus),
    contextClearStatus: statusOf(resultOuter.session?.cleanup?.contextClearStatus),
    browserClosed: resultOuter.session?.cleanup?.browserClosed === true,
  };
} catch (error) {
  result.blocker ??= error?.message === 'QA_CASE_SETUP_FAILED' ? 'QA_CASE_SETUP_FAILED' : 'RUNNER_FAILED';
  const safe = error?.result;
  result.loginStatus = statusOf(safe?.loginStatus);
  result.authentication = ['AUTHENTICATED','NOT_RUN','REJECTED','NOT_VERIFIED'].includes(safe?.authentication) ? safe.authentication : 'NOT_VERIFIED';
  result.runnerFailure = safe && typeof safe === 'object' ? {
    stage: typeof safe.stage === 'string' && /^[a-z-]{1,40}$/u.test(safe.stage) ? safe.stage : 'UNKNOWN',
    formHttpStatus: statusOf(safe.formHttpStatus),
    formVisible: safe.formVisible === true,
    failureCode: typeof safe.formDiagnostics?.failureCode === 'string' && /^[A-Z0-9_]{1,64}$/u.test(safe.formDiagnostics.failureCode) ? safe.formDiagnostics.failureCode : null,
    cleanup: { logoutStatus: statusOf(safe.cleanup?.logoutStatus), contextClearStatus: statusOf(safe.cleanup?.contextClearStatus), browserClosed: safe.cleanup?.browserClosed === true },
  } : null;
}

await writeFile(resolve(evidence, 'T021-shared-review-compare-20261212-attempt02.json'), `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
process.stdout.write(`T021_SHARED_COMPARE LOGIN=${result.loginStatus ?? 'NONE'}/${result.authentication} FLOWS=${result.flows.map(flow => `${flow.flow}:${flow.reviewVisible ? 'REVIEW' : 'INCOMPLETE'}:CANCEL-${flow.cancelStatus ?? 'NONE'}-${flow.cancelState}`).join(',')} CONFIRM=${result.confirmRequests} CLEANUP=${result.cleanup?.logoutStatus ?? 'NA'}/${result.cleanup?.contextClearStatus ?? 'NA'}/${result.cleanup?.browserClosed ?? false} BLOCKER=${result.blocker ?? 'NONE'}\n`);
