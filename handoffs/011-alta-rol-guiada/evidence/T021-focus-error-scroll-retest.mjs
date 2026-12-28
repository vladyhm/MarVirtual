import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const root = resolve('handoffs/011-alta-rol-guiada/evidence');
const resultPath = resolve(root, 'T021-focus-error-scroll-retest.json');
const preflight = JSON.parse(await readFile(resolve(root, 'T021-focus-error-scroll-retest-preflight.json'), 'utf8'));
const base = '/api/RAG-MarVirtual';
const route = `${base}/role-registration/v1`;
const endpoint = name => `${route}/${name}`;
const allowedEndpoints = [
  `POST ${base}/application-selector/v1/search`,
  ...['open', 'capture', 'cancel'].map(name => `POST ${endpoint(name)}`),
];
const httpStatus = value => Number.isInteger(value) && value >= 100 && value <= 599 ? value : null;
const isGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(value);
const result = {
  caseId: 'TP-011-11-FOCUS-ERROR-SCROLL-RETEST', preflight: { http: preflight.http, formVisible: preflight.formVisible },
  loginStatus: null, authenticated: false, openStatus: null, openCorrelationValid: false,
  searchStatus: null, matchCount: null, selectedCount: 0, selectionMode: 'NOT_REACHED',
  selectedCaptureStatus: null, snapshotStepAfterSelection: null, selectedTargetMatches: null, namePromptInChat: false,
  invalidName: { attempted: false, errorVisible: false, ariaInvalid: null, message: null, captureRequestsDelta: null },
  validName: { attempted: false, captureStatus: null, snapshotStep: null },
  review: { reached: false, omitDescriptionStatus: null },
  focusMobile: null, scrollMobile: null,
  cancel: { attempted: false, http: null, state: 'NOT_ATTEMPTED', sameOperation: null },
  confirmRequests: 0, runnerCleanup: null, blocker: null,
};
let operation = null;
let requestCounts = { open: 0, selector: 0, capture: 0, cancel: 0, confirm: 0 };

async function save() {
  await writeFile(resultPath, JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
}
if (preflight.http !== 200 || preflight.formVisible !== true) {
  result.blocker = 'PREFLIGHT_FAILED';
  await save();
  process.stdout.write('T021_RETEST BLOCKED=PREFLIGHT_FAILED\n');
  process.exit(0);
}

let run;
try {
  run = await runLocalQaCase({ alias: 'A-CHAT', allowedEndpoints }, async (page, session) => {
    result.loginStatus = httpStatus(session.loginStatus);
    result.authenticated = session.authentication === 'AUTHENTICATED';
    if (result.loginStatus !== 200 || !result.authenticated) {
      result.blocker = 'LOGIN_NOT_AUTHENTICATED';
      return { session };
    }

    page.on('request', request => {
      if (request.method() !== 'POST') return;
      const path = new URL(request.url()).pathname.toLowerCase();
      if (path === endpoint('open').toLowerCase()) requestCounts.open++;
      else if (path === `${base}/application-selector/v1/search`.toLowerCase()) requestCounts.selector++;
      else if (path === endpoint('capture').toLowerCase()) requestCounts.capture++;
      else if (path === endpoint('cancel').toLowerCase()) requestCounts.cancel++;
      else if (path === endpoint('confirm').toLowerCase()) requestCounts.confirm++;
    });
    page.setDefaultTimeout(12000);
    let aside;
    try {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto('http://localhost:4200/administracion-accesos', { waitUntil: 'domcontentloaded', timeout: 20000 });
      aside = page.getByRole('complementary', { name: 'Captura de rol' });
      const openResponsePromise = page.waitForResponse(r => r.request().method() === 'POST' && new URL(r.url()).pathname.toLowerCase() === endpoint('open').toLowerCase(), { timeout: 20000 });
      await page.getByRole('button', { name: 'Dar de alta un rol', exact: true }).click();
      const openResponse = await openResponsePromise;
      result.openStatus = httpStatus(openResponse.status());
      if (!openResponse.ok()) { result.blocker = 'OPEN_NOT_2XX'; return { session }; }
      const snapshot = await openResponse.json();
      const requestBody = openResponse.request().postDataJSON();
      operation = {
        operationId: snapshot?.operationId, conversationId: snapshot?.conversationId,
        viewId: snapshot?.viewId, creationRequestId: requestBody?.creationRequestId,
      };
      result.openCorrelationValid = Object.values(operation).every(isGuid);
      if (!result.openCorrelationValid) { result.blocker = 'OPEN_CORRELATION_INVALID'; return { session }; }
      await aside.waitFor({ state: 'visible' });

      const input = page.locator('.ai-main-card input[name="question"]');
      const searchResponsePromise = page.waitForResponse(r => r.request().method() === 'POST' && new URL(r.url()).pathname.toLowerCase() === `${base}/application-selector/v1/search`.toLowerCase(), { timeout: 15000 });
      await input.fill('1111');
      await page.getByRole('button', { name: 'Buscar aplicación', exact: true }).click();
      const searchResponse = await searchResponsePromise;
      result.searchStatus = httpStatus(searchResponse.status());
      let items = [];
      try { const payload = await searchResponse.json(); items = Array.isArray(payload?.items) ? payload.items : []; }
      catch { result.blocker = 'SELECTOR_RESPONSE_INVALID'; return { session }; }
      result.matchCount = items.length;
      if (result.searchStatus !== 200 || items.length === 0) { result.blocker = 'NO_ACTIVE_MATCH'; return { session }; }

      const captureResponsePromise = page.waitForResponse(r => r.request().method() === 'POST' && new URL(r.url()).pathname.toLowerCase() === endpoint('capture').toLowerCase(), { timeout: 15000 });
      let captureResponse;
      if (items.length === 1) {
        result.selectionMode = 'AUTO_SINGLE_MATCH';
        result.selectedCount = 1;
        captureResponse = await captureResponsePromise;
      } else {
        result.selectionMode = 'EXPLICIT_UNIQUE_TARGET';
        const targets = items.filter(x => x?.name === '11' && x?.code === '1111' && isGuid(x?.applicationId));
        if (targets.length !== 1) { result.blocker = 'NO_UNIQUE_ALLOWED_ACTIVE_TARGET'; return { session }; }
        result.selectedCount = 1;
        await aside.getByRole('button', { name: '11 (1111)', exact: true }).click();
        captureResponse = await captureResponsePromise;
      }
      result.selectedCaptureStatus = httpStatus(captureResponse.status());
      let selectedSnapshot = null;
      try { selectedSnapshot = await captureResponse.json(); } catch { /* status remains evidence */ }
      result.snapshotStepAfterSelection = ['APPLICATION', 'NAME', 'DESCRIPTION', 'REVIEW', 'DONE'].includes(selectedSnapshot?.currentStep) ? selectedSnapshot.currentStep : 'UNKNOWN';
      const selected = items.length === 1 ? items[0] : items.find(x => x?.name === '11' && x?.code === '1111');
      result.selectedTargetMatches = typeof selected?.applicationId === 'string' && selectedSnapshot?.targetApplicationId?.toLowerCase() === selected.applicationId.toLowerCase();
      const prompt = page.locator('.ai-assistant-message p').filter({ hasText: '¿Cuál es el nombre del rol?' });
      await prompt.first().waitFor({ state: 'visible', timeout: 12000 });
      result.namePromptInChat = (await prompt.first().innerText()).trim() === '¿Cuál es el nombre del rol?';
      if (result.selectedCaptureStatus !== 200 || result.snapshotStepAfterSelection !== 'NAME' || !result.selectedTargetMatches || !result.namePromptInChat) {
        result.blocker = 'APPLICATION_SELECTION_NOT_CONFIRMED'; return { session };
      }

      const beforeInvalid = requestCounts.capture;
      result.invalidName.attempted = true;
      await input.fill('N'.repeat(51));
      await page.getByRole('button', { name: 'Capturar dato del rol', exact: true }).click();
      const alert = aside.getByRole('alert');
      await alert.waitFor({ state: 'visible' });
      result.invalidName.message = (await alert.innerText()).replace(/\s+/gu, ' ').trim();
      result.invalidName.errorVisible = result.invalidName.message.includes('50 caracteres');
      result.invalidName.captureRequestsDelta = requestCounts.capture - beforeInvalid;
      result.invalidName.ariaInvalid = await input.getAttribute('aria-invalid');
      await page.screenshot({ path: resolve(root, 'T021-focus-error-scroll-retest-invalid.png'), fullPage: false });
      if (!result.invalidName.errorVisible || result.invalidName.captureRequestsDelta !== 0) {
        result.blocker = 'INVALID_NAME_VALIDATION_NOT_CONFIRMED'; return { session };
      }

      result.validName.attempted = true;
      const validCapturePromise = page.waitForResponse(r => r.request().method() === 'POST' && new URL(r.url()).pathname.toLowerCase() === endpoint('capture').toLowerCase(), { timeout: 15000 });
      await input.fill('SPEC011QA_FOCUS_SCROLL');
      await page.getByRole('button', { name: 'Capturar dato del rol', exact: true }).click();
      const validCapture = await validCapturePromise;
      result.validName.captureStatus = httpStatus(validCapture.status());
      let validState = null; try { validState = await validCapture.json(); } catch { /* no body stored */ }
      result.validName.snapshotStep = ['APPLICATION', 'NAME', 'DESCRIPTION', 'REVIEW', 'DONE'].includes(validState?.currentStep) ? validState.currentStep : 'UNKNOWN';
      if (result.validName.captureStatus !== 200 || result.validName.snapshotStep !== 'DESCRIPTION') {
        result.blocker = 'VALID_NAME_DID_NOT_ADVANCE'; return { session };
      }
      const omitPromise = page.waitForResponse(r => r.request().method() === 'POST' && new URL(r.url()).pathname.toLowerCase() === endpoint('capture').toLowerCase(), { timeout: 15000 });
      await aside.getByRole('button', { name: 'Omitir descripción', exact: true }).click();
      const omitResponse = await omitPromise;
      result.review.omitDescriptionStatus = httpStatus(omitResponse.status());
      let reviewState = null; try { reviewState = await omitResponse.json(); } catch { /* no body stored */ }
      result.review.reached = result.review.omitDescriptionStatus === 200 && reviewState?.currentStep === 'REVIEW' && await aside.getByRole('region', { name: 'Resumen del rol' }).isVisible();
      if (!result.review.reached) { result.blocker = 'REVIEW_NOT_REACHED'; return { session }; }
      await page.screenshot({ path: resolve(root, 'T021-focus-error-scroll-retest-review-desktop.png'), fullPage: false });

      await page.setViewportSize({ width: 390, height: 844 });
      const composer = page.locator('.ai-main-card input[name="question"]');
      const before = await composer.boundingBox();
      await composer.evaluate(el => { if (document.activeElement instanceof HTMLElement) document.activeElement.blur(); });
      let focus = null;
      for (let i = 0; i < 40; i++) {
        await page.keyboard.press('Tab');
        focus = await composer.evaluate(el => ({ active: document.activeElement === el, focusVisible: el.matches(':focus-visible') }));
        if (focus.active) break;
      }
      const after = await composer.boundingBox();
      result.focusMobile = focus;
      result.scrollMobile = {
        viewport: { width: 390, height: 844 },
        before: before ? { x: Math.round(before.x), y: Math.round(before.y), width: Math.round(before.width), height: Math.round(before.height) } : null,
        after: after ? { x: Math.round(after.x), y: Math.round(after.y), width: Math.round(after.width), height: Math.round(after.height) } : null,
        composerFullyVisible: !!after && after.y >= 0 && after.y + after.height <= 844,
      };
      await page.screenshot({ path: resolve(root, 'T021-focus-error-scroll-retest-review-mobile.png'), fullPage: false });
    } catch (error) {
      result.blocker ??= error?.name === 'TimeoutError' ? 'UI_STEP_TIMEOUT' : 'UI_STEP_FAILED';
    } finally {
      result.confirmRequests = requestCounts.confirm;
      if (operation) {
        result.cancel.attempted = true;
        try {
          const cancelResponsePromise = page.waitForResponse(r => r.request().method() === 'POST' && new URL(r.url()).pathname.toLowerCase() === endpoint('cancel').toLowerCase(), { timeout: 12000 });
          await aside.getByRole('button', { name: 'Cancelar', exact: true }).click({ timeout: 8000 });
          const cancelResponse = await cancelResponsePromise;
          result.cancel.http = httpStatus(cancelResponse.status());
          const canceled = await cancelResponse.json();
          result.cancel.state = ['CANCELLED', 'COMMITTED', 'EXPIRED', 'PENDING'].includes(canceled?.status) ? canceled.status : 'UNKNOWN';
          result.cancel.sameOperation = canceled?.operationId?.toLowerCase() === operation.operationId.toLowerCase()
            && canceled?.conversationId?.toLowerCase() === operation.conversationId.toLowerCase()
            && canceled?.viewId?.toLowerCase() === operation.viewId.toLowerCase();
          if (result.cancel.http !== 200 || result.cancel.state !== 'CANCELLED' || result.cancel.sameOperation !== true) result.blocker ??= 'CANCEL_TERMINAL_NOT_VERIFIED';
        } catch { result.cancel.state = 'NOT_VERIFIED'; result.blocker ??= 'CANCEL_TERMINAL_NOT_VERIFIED'; }
        operation = null;
      }
    }
    return { session };
  });
  result.runnerCleanup = {
    logoutStatus: httpStatus(run?.session?.cleanup?.logoutStatus),
    contextClearStatus: httpStatus(run?.session?.cleanup?.contextClearStatus),
    browserClosed: run?.session?.cleanup?.browserClosed === true,
  };
} catch (error) {
  result.blocker ??= error?.message === 'QA_CASE_SETUP_FAILED' ? 'QA_CASE_SETUP_FAILED' : 'RUNNER_FAILED';
  result.loginStatus = httpStatus(error?.result?.loginStatus);
  result.authenticated = error?.result?.authentication === 'AUTHENTICATED';
}
if (requestCounts.open > 1) result.blocker = 'OPEN_LIMIT_BREACHED';
result.confirmRequests = requestCounts.confirm;
await save();
process.stdout.write(`T021_RETEST PREFLIGHT=${result.preflight.http}/${result.preflight.formVisible} LOGIN=${result.loginStatus ?? 'NONE'} OPEN=${result.openStatus ?? 'NONE'}/${result.openCorrelationValid} SEARCH=${result.searchStatus ?? 'NONE'}/N${result.matchCount ?? 'NA'}/${result.selectionMode} CAPTURE=${result.selectedCaptureStatus ?? 'NONE'}/${result.snapshotStepAfterSelection ?? 'NA'} INVALID=${result.invalidName.errorVisible}/D${result.invalidName.captureRequestsDelta ?? 'NA'} REVIEW=${result.review.reached} FOCUS=${result.focusMobile?.focusVisible ?? 'NA'} MOBILE_VISIBLE=${result.scrollMobile?.composerFullyVisible ?? 'NA'} CANCEL=${result.cancel.http ?? 'NONE'}/${result.cancel.state}/${result.cancel.sameOperation ?? 'NA'} CONFIRM=${result.confirmRequests} BLOCKER=${result.blocker ?? 'NONE'}\n`);
