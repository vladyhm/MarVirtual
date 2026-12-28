import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openDevQaSession } from '../../../tools/faro-qa-runner/src/login-dev.mjs';

const evidence = resolve('handoffs/011-alta-rol-guiada/evidence');
const out = resolve(evidence, 'T021a-aria-name-error.json');
const api = '/api/RAG-MarVirtual';
const role = `${api}/role-registration/v1`;
const endpoint = name => `${role}/${name}`;
const allowedEndpoints = [`POST ${api}/application-selector/v1/search`, ...['open', 'capture', 'cancel'].map(name => `POST ${endpoint(name)}`)];
const http = n => Number.isInteger(n) && n >= 100 && n <= 599 ? n : null;
const isGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(value);
const stop = code => { result.blocker = code; throw Object.assign(new Error(code), { safeCode: code }); };
const result = {
  caseId: 'T021a-ARIA-NAME-ERROR', candidateSha256: '1020A11528F0B41D9570D1E0AEC93125A625D6160969D4D5AB9E2C6169B1E93D',
  loginStatus: null, openStatus: null, correlationValid: false, appSearchStatus: null, appMatches: null, appSelectionStatus: null,
  invalidName: { attempted: false, visibleError: false, ariaInvalid: null, describedBy: null, describedMessageVisible: false, code: null },
  correctedName: { attempted: false, captureStatus: null, ariaInvalid: null, describedBy: null, errorCleared: false },
  reviewStatus: null, reviewVisible: false,
  cancel: { attempted: false, status: null, state: 'NOT_ATTEMPTED', sameOperation: null },
  confirmRequests: 0, cleanup: null, blocker: null,
};
await writeFile(resolve(evidence, 'T021a-aria-name-error-pre-request.json'), JSON.stringify({ caseId: result.caseId, alias: 'A-CHAT', viewport: '1440x900', actions: ['invalid Name', 'correct Name', 'REVIEW', 'exact Cancel'], businessRequestsSent: false }, null, 2), { flag: 'wx' });

let session;
let operation = null;
let confirmRequests = 0;
try {
  session = await openDevQaSession({ alias: 'A-CHAT', allowedEndpoints });
  result.loginStatus = http(session.result?.loginStatus);
  if (result.loginStatus !== 200 || session.result?.authentication !== 'AUTHENTICATED') { result.blocker = 'LOGIN_NOT_AUTHENTICATED'; }
  else {
    const page = session.page;
    page.setDefaultTimeout(12000);
    page.on('request', request => { if (request.method() === 'POST' && new URL(request.url()).pathname.toLowerCase() === endpoint('confirm').toLowerCase()) confirmRequests++; });
    let aside;
    try {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto('http://localhost:4200/administracion-accesos', { waitUntil: 'domcontentloaded', timeout: 20000 });
      const openWait = page.waitForResponse(r => r.request().method() === 'POST' && new URL(r.url()).pathname.toLowerCase() === endpoint('open').toLowerCase(), { timeout: 20000 });
      await page.getByRole('button', { name: 'Dar de alta un rol', exact: true }).click();
      const openResponse = await openWait;
      result.openStatus = http(openResponse.status());
      if (!openResponse.ok()) stop('OPEN_NOT_2XX');
      const openPayload = await openResponse.json();
      const openRequest = openResponse.request().postDataJSON();
      operation = { operationId: openPayload?.operationId, conversationId: openPayload?.conversationId, viewId: openPayload?.viewId, creationRequestId: openRequest?.creationRequestId };
      result.correlationValid = Object.values(operation).every(isGuid);
      if (!result.correlationValid) stop('OPEN_CORRELATION_INVALID');
      aside = page.getByRole('complementary', { name: 'Captura de rol' });
      await aside.waitFor({ state: 'visible' });
      const input = page.locator('.ai-main-card input[name="question"]');
      const searchWait = page.waitForResponse(r => r.request().method() === 'POST' && new URL(r.url()).pathname.toLowerCase() === `${api}/application-selector/v1/search`.toLowerCase(), { timeout: 15000 });
      const selectionWait = page.waitForResponse(r => r.request().method() === 'POST' && new URL(r.url()).pathname.toLowerCase() === endpoint('capture').toLowerCase(), { timeout: 15000 }).catch(() => null);
      await input.fill('1111'); await page.getByRole('button', { name: 'Buscar aplicación', exact: true }).click();
      const search = await searchWait; result.appSearchStatus = http(search.status());
      let options = []; try { options = (await search.json())?.items ?? []; } catch { options = []; }
      result.appMatches = Array.isArray(options) ? options.length : 0;
      if (result.appSearchStatus !== 200 || result.appMatches !== 1) stop('APPLICATION_MATCH_NOT_UNIQUE');
      const selection = await selectionWait;
      if (!selection) stop('APPLICATION_CAPTURE_NOT_OBSERVED');
      result.appSelectionStatus = http(selection.status());
      let selectionSnapshot = null; try { selectionSnapshot = await selection.json(); } catch { /* sanitized status only */ }
      const expectedApp = options[0]?.applicationId;
      if (result.appSelectionStatus !== 200 || selectionSnapshot?.currentStep !== 'NAME' || selectionSnapshot?.targetApplicationId?.toLowerCase() !== expectedApp?.toLowerCase()) {
        stop('APPLICATION_SELECTION_NOT_CONFIRMED');
      }
      await page.locator('.ai-assistant-message p').filter({ hasText: '¿Cuál es el nombre del rol?' }).first().waitFor({ state: 'visible' });
      result.invalidName.attempted = true;
      await input.fill('N'.repeat(51)); await page.getByRole('button', { name: 'Capturar dato del rol', exact: true }).click();
      const accessibleError = await page.evaluate(() => {
        const input = document.querySelector('.ai-main-card input[name="question"]');
        const describedBy = input?.getAttribute('aria-describedby') ?? null;
        const message = describedBy ? document.getElementById(describedBy) : null;
        return { invalid: input?.getAttribute('aria-invalid') ?? null, describedBy,
          messageVisible: !!message && message.getAttribute('role') === 'alert' && message.getClientRects().length > 0,
          text: message?.textContent?.replace(/\s+/gu, ' ').trim() ?? null };
      });
      result.invalidName.ariaInvalid = accessibleError.invalid;
      result.invalidName.describedBy = accessibleError.describedBy;
      result.invalidName.describedMessageVisible = accessibleError.messageVisible;
      result.invalidName.visibleError = accessibleError.messageVisible && accessibleError.text?.includes('50 caracteres') === true;
      result.invalidName.code = result.invalidName.visibleError ? 'NAME_MAX_LENGTH' : null;
      await page.screenshot({ path: resolve(evidence, 'T021a-aria-name-error.png'), fullPage: false });

      result.correctedName.attempted = true;
      const correctedCaptureWait = page.waitForResponse(r => r.request().method() === 'POST' && new URL(r.url()).pathname.toLowerCase() === endpoint('capture').toLowerCase(), { timeout: 15000 });
      await input.fill('SPEC011QA_ARIA_ERROR'); await page.getByRole('button', { name: 'Capturar dato del rol', exact: true }).click();
      const correctedCapture = await correctedCaptureWait; result.correctedName.captureStatus = http(correctedCapture.status());
      await page.getByText('¿Qué descripción tendrá? (Opcional)', { exact: true }).first().waitFor({ state: 'visible' });
      const correctedAttrs = await page.evaluate(() => {
        const input = document.querySelector('.ai-main-card input[name="question"]');
        const describedBy = input?.getAttribute('aria-describedby') ?? null;
        const message = describedBy ? document.getElementById(describedBy) : null;
        const alert = document.querySelector('aside[aria-label="Captura de rol"] [role="alert"]');
        return { invalid: input?.getAttribute('aria-invalid') ?? null, describedBy, errorPresent: !!alert || !!message };
      });
      result.correctedName.ariaInvalid = correctedAttrs.invalid;
      result.correctedName.describedBy = correctedAttrs.describedBy;
      result.correctedName.errorCleared = correctedAttrs.invalid === null && correctedAttrs.describedBy === null && !correctedAttrs.errorPresent;
      const reviewWait = page.waitForResponse(r => r.request().method() === 'POST' && new URL(r.url()).pathname.toLowerCase() === endpoint('capture').toLowerCase(), { timeout: 15000 });
      await aside.getByRole('button', { name: 'Omitir descripción', exact: true }).click();
      const review = await reviewWait; result.reviewStatus = http(review.status());
      let reviewSnapshot = null; try { reviewSnapshot = await review.json(); } catch { /* status only */ }
      result.reviewVisible = result.reviewStatus === 200 && reviewSnapshot?.currentStep === 'REVIEW' && await aside.getByRole('region', { name: 'Resumen del rol' }).isVisible();
    } catch (error) {
      result.blocker ??= error?.safeCode ?? (error?.name === 'TimeoutError' ? 'UI_STEP_TIMEOUT' : 'UI_STEP_FAILED');
    } finally {
      if (operation) {
        result.cancel.attempted = true;
        try {
          const cancelWait = page.waitForResponse(r => r.request().method() === 'POST' && new URL(r.url()).pathname.toLowerCase() === endpoint('cancel').toLowerCase(), { timeout: 12000 });
          await aside.getByRole('button', { name: 'Cancelar', exact: true }).click({ timeout: 8000 });
          const response = await cancelWait; result.cancel.status = http(response.status());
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
  }
  result.confirmRequests = confirmRequests;
} catch (error) {
  result.blocker ??= error?.message === 'QA_SESSION_SETUP_FAILED' ? 'QA_SESSION_SETUP_FAILED' : 'RUNNER_FAILED';
  result.loginStatus = http(error?.result?.loginStatus);
} finally {
  if (session) {
    await session.close();
    result.cleanup = { logoutStatus: http(session.result?.cleanup?.logoutStatus), contextClearStatus: http(session.result?.cleanup?.contextClearStatus), browserClosed: session.result?.cleanup?.browserClosed === true };
  }
}
await writeFile(out, JSON.stringify(result, null, 2), { flag: 'wx' });
process.stdout.write(`T021A LOGIN=${result.loginStatus ?? 'NONE'} OPEN=${result.openStatus ?? 'NONE'}/${result.correlationValid} APP=${result.appSearchStatus ?? 'NONE'}/N${result.appMatches ?? 'NA'}/CAP${result.appSelectionStatus ?? 'NONE'} INVALID=${result.invalidName.ariaInvalid}/${result.invalidName.describedBy}/${result.invalidName.visibleError}/${result.invalidName.describedMessageVisible} CORRECTED=${result.correctedName.captureStatus ?? 'NONE'}/${result.correctedName.errorCleared} REVIEW=${result.reviewStatus ?? 'NONE'}/${result.reviewVisible} CANCEL=${result.cancel.status ?? 'NONE'}/${result.cancel.state}/${result.cancel.sameOperation ?? 'NA'} CONFIRM=${result.confirmRequests} CLEANUP=${result.cleanup?.logoutStatus ?? 'NA'}/${result.cleanup?.contextClearStatus ?? 'NA'}/${result.cleanup?.browserClosed ?? false} BLOCKER=${result.blocker ?? 'NONE'}\n`);
