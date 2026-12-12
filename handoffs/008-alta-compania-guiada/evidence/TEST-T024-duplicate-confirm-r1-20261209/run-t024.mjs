import { mkdir, writeFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const out = dirname(fileURLToPath(import.meta.url));
await mkdir(out, { recursive: true });
const claimPath = resolve(out, 'single-run-claim.json');
await writeFile(claimPath, JSON.stringify({ task: 'T024', state: 'CLAIMED', claimedAt: new Date().toISOString() }) + '\n', { flag: 'wx' });

const duplicateCode = 'QA80C50BC55C1';
const unique = randomBytes(6).toString('hex').toUpperCase();
const syntheticName = 'QA T024 Faro ' + unique;
const paths = {
  chat: '/api/rag-marvirtual/chat',
  list: '/api/rag-marvirtual/conversations/list',
  view: '/api/rag-marvirtual/company-registration/v1/view',
  capture: '/api/rag-marvirtual/company-registration/v1/capture',
  confirm: '/api/rag-marvirtual/company-registration/v1/confirm',
};
const allowedEndpoints = Object.values(paths).map(path => 'POST ' + path);
const pathOf = request => {
  try { return new URL(request.url()).pathname.toLowerCase(); }
  catch { return ''; }
};
const result = {
  schemaVersion: 1,
  task: 'T024 duplicate code: capture then one Save attempt',
  observedAt: new Date().toISOString(),
  environment: 'Faro Angular localhost:4200 + Mantarraya DEV',
  candidateAttribution: 'observed in DEV; exact image identity not verified',
  authorization: 'PO-008-033',
  authentication: null,
  syntheticInput: { name: syntheticName, duplicateCode },
  operations: [],
  ui: {},
  effects: {
    companySuccessMessage: false,
    companyRowsReadDirectly: false,
    companyRowCountDeltaVerified: false,
    relationshipRowsReadDirectly: false,
    relationshipWriteRequests: 0,
  },
  stopReason: null,
  cleanup: 'runLocalQaCase closes only this QA context in finally',
};
const checkpoint = async name => writeFile(
  resolve(out, 'checkpoint-' + name + '.json'),
  JSON.stringify(result, null, 2) + '\n',
  { flag: 'wx' },
);
const safeCode = value => typeof value === 'string' && /^[A-Z0-9_]{1,48}$/.test(value) ? value : null;
const safeCorrelation = async response => {
  for (const name of ['x-correlation-id', 'x-request-id', 'traceparent']) {
    let value = null;
    try { value = await response.headerValue(name); } catch {}
    if (typeof value === 'string' && /^[A-Za-z0-9._:-]{8,128}$/.test(value)) return value;
  }
  return null;
};
const erase = value => {
  if (!value || typeof value !== 'object') return;
  for (const key of Object.keys(value)) {
    if (typeof value[key] === 'string') value[key] = '';
    else erase(value[key]);
    value[key] = null;
  }
};
const sanitizedError = async response => {
  let payload = null;
  try { payload = await response.json(); } catch {}
  const error = payload && typeof payload === 'object' ? payload : {};
  const snapshot = error.companyRegistration ?? error.snapshot ?? null;
  const errors = Array.isArray(snapshot?.errors) ? snapshot.errors : [];
  const extracted = {
    errorCode: safeCode(error.code ?? error.errorCode),
    snapshotState: typeof snapshot?.state === 'string' ? snapshot.state : null,
    errorFields: errors.map(item => item?.field).filter(field => field === 'code' || field === 'name'),
    fieldErrorCodes: errors.map(item => safeCode(item?.code)).filter(Boolean),
    hasName: typeof snapshot?.name === 'string' && snapshot.name.length > 0,
    hasCode: typeof snapshot?.code === 'string' && snapshot.code.length > 0,
  };
  erase(payload);
  payload = null;
  return extracted;
};

try {
  const returned = await runLocalQaCase(
    { alias: 'A-CHAT', allowedEndpoints },
    async (page, login) => {
      result.authentication = {
        state: login.authentication,
        loginStatus: login.loginStatus,
        myScreensStatus: login.myScreensStatus,
        historyStatus: login.historyStatus ?? null,
      };
      await checkpoint('authenticated');
      if (login.authentication !== 'AUTHENTICATED' || login.loginStatus !== 200 || login.myScreensStatus !== 200) {
        result.stopReason = 'AUTHENTICATION_OR_CHAT_ACCESS_NOT_VERIFIED';
        return result;
      }

      await page.setViewportSize({ width: 1440, height: 900 });
      await page.locator('app-entity-relationships').waitFor({ state: 'visible', timeout: 12000 });
      const network = [];
      const chatCommandFlags = [];
      const captureFields = [];
      let confirmRequestCount = 0;
      page.on('request', request => {
        const path = pathOf(request);
        if (path === paths.chat && request.method() === 'POST') {
          let exact = false;
          try { exact = request.postDataJSON()?.question === 'Dar de alta una compañía'; } catch {}
          chatCommandFlags.push(exact);
          network.push({ operation: 'plus-command', phase: 'request' });
        } else if (path === paths.capture && request.method() === 'POST') {
          let field = null;
          try {
            const body = request.postDataJSON();
            field = body?.field === 'name' || body?.field === 'code' ? body.field : null;
          } catch {}
          captureFields.push(field);
          network.push({ operation: 'capture-' + (field ?? 'unknown'), phase: 'request' });
        } else if (path === paths.confirm && request.method() === 'POST') {
          confirmRequestCount += 1;
          network.push({ operation: 'confirm', phase: 'request' });
        } else {
          const known = Object.entries(paths).find(([, endpoint]) => endpoint === path)?.[0];
          if (known) network.push({ operation: known, phase: 'request' });
        }
      });
      page.on('response', response => {
        const path = pathOf(response.request());
        const operation = Object.entries(paths).find(([, endpoint]) => endpoint === path)?.[0];
        if (operation) network.push({ operation, phase: 'response', status: response.status() });
      });

      const composer = page.locator('.ai-main-card input[name="question"]');
      if (await composer.inputValue() !== '') {
        result.stopReason = 'COMPOSER_NOT_EMPTY';
        await checkpoint('stopped-composer-not-empty');
        return result;
      }

      const chatResponseWait = page.waitForResponse(response => pathOf(response.request()) === paths.chat, { timeout: 25000 });
      const viewResponseWait = page.waitForResponse(response => pathOf(response.request()) === paths.view, { timeout: 25000 });
      await checkpoint('before-plus');
      await page.locator('button[aria-label="Dar de alta una compañía"]').click();
      let chatResponse;
      let viewResponse;
      try {
        [chatResponse, viewResponse] = await Promise.all([chatResponseWait, viewResponseWait]);
      } catch {
        result.stopReason = 'PLUS_OR_VIEW_RESPONSE_AMBIGUOUS';
        await checkpoint('stopped-start-ambiguous');
        return result;
      }
      result.operations.push(
        { operation: 'plus-command', status: chatResponse.status(), exactCommandPostCount: chatCommandFlags.filter(Boolean).length },
        { operation: 'view', status: viewResponse.status() },
      );
      await page.locator('section[aria-label="Seguimiento de captura de compañía"]').waitFor({ state: 'visible', timeout: 10000 }).catch(() => undefined);
      if (chatResponse.status() !== 200 || viewResponse.status() !== 200 || chatCommandFlags.filter(Boolean).length !== 1) {
        result.stopReason = 'PLUS_OR_VIEW_NOT_CONFIRMED';
        await checkpoint('stopped-start-not-confirmed');
        return result;
      }

      const submit = page.locator('.ai-main-card form button[type="submit"]');
      const captureOnce = async (field, value) => {
        await composer.fill(value);
        const wait = page.waitForResponse(response => pathOf(response.request()) === paths.capture, { timeout: 25000 });
        await submit.click();
        return await wait;
      };

      const nameResponse = await captureOnce('name', syntheticName).catch(() => null);
      if (!nameResponse) {
        result.stopReason = 'NAME_CAPTURE_RESPONSE_AMBIGUOUS';
        result.operations.push({ operation: 'capture-name', status: null });
        await checkpoint('stopped-name-capture-ambiguous');
        return result;
      }
      result.operations.push({ operation: 'capture-name', status: nameResponse.status() });
      await checkpoint('after-name-capture');
      if (nameResponse.status() !== 200) {
        result.stopReason = 'NAME_CAPTURE_NOT_ACCEPTED';
        return result;
      }

      const codeResponse = await captureOnce('code', duplicateCode).catch(() => null);
      if (!codeResponse) {
        result.stopReason = 'CODE_CAPTURE_RESPONSE_AMBIGUOUS';
        result.operations.push({ operation: 'capture-code', status: null });
        await checkpoint('stopped-code-capture-ambiguous');
        return result;
      }
      result.operations.push({ operation: 'capture-code-duplicate', status: codeResponse.status() });
      await page.locator('section[aria-label="Resumen de compañía"]').waitFor({ state: 'visible', timeout: 10000 }).catch(() => undefined);
      const ready = await page.evaluate(() => {
        const summary = document.querySelector('section[aria-label="Resumen de compañía"]');
        const save = [...document.querySelectorAll('section[aria-label="Resumen de compañía"] button')]
          .find(button => button.textContent?.trim() === 'Guardar');
        const circles = [...document.querySelectorAll('.company-guided-capture .border-circle')];
        return {
          summaryVisible: !!summary,
          saveVisible: !!save,
          saveEnabled: !!save && !save.disabled,
          registrationActive: !!document.querySelector('aside[aria-label="Captura de compañía"]'),
          nameAccepted: circles[0]?.classList.contains('company-step-complete') ?? false,
          codeAccepted: circles[1]?.classList.contains('company-step-complete') ?? false,
        };
      });
      result.ui.afterCapture = ready;
      await page.screenshot({ path: resolve(out, '01-summary-before-save.png'), fullPage: false, animations: 'disabled' });
      await checkpoint('after-captures');
      if (codeResponse.status() !== 200 || !ready.summaryVisible || !ready.saveVisible || !ready.saveEnabled) {
        result.stopReason = 'DUPLICATE_CAPTURE_OR_SUMMARY_NOT_READY';
        return result;
      }

      const confirmWait = page.waitForResponse(response => pathOf(response.request()) === paths.confirm, { timeout: 25000 });
      await checkpoint('before-single-save');
      await page.getByRole('button', { name: 'Guardar' }).click();
      let confirmResponse;
      try { confirmResponse = await confirmWait; }
      catch {
        result.stopReason = 'CONFIRM_RESPONSE_AMBIGUOUS';
        result.operations.push({ operation: 'confirm-once', status: null });
        await checkpoint('stopped-confirm-ambiguous');
        return result;
      }
      const error = await sanitizedError(confirmResponse);
      result.operations.push({
        operation: 'confirm-once',
        status: confirmResponse.status(),
        errorCode: error.errorCode,
        errorFields: error.errorFields,
        fieldErrorCodes: error.fieldErrorCodes,
        snapshotState: error.snapshotState,
        hasName: error.hasName,
        hasCode: error.hasCode,
        correlationId: await safeCorrelation(confirmResponse),
      });
      await page.waitForTimeout(300);
      result.ui.afterConfirm = await page.evaluate(() => {
        const progress = document.querySelector('section[aria-label="Seguimiento de captura de compañía"]');
        const summary = document.querySelector('section[aria-label="Resumen de compañía"]');
        const notice = document.querySelector('.company-registration-visual-surface [role="status"], aside[aria-label="Captura de compañía"] [role="status"]');
        const noticeText = notice?.textContent ?? '';
        const chatText = document.querySelector('.ai-main-card .ai-chat')?.textContent ?? '';
        const codeStep = [...document.querySelectorAll('.company-guided-capture .border-circle')][1];
        return {
          registrationStillOpen: !!progress,
          summaryStillVisible: !!summary,
          noticeRoleStatus: notice?.getAttribute('role') === 'status',
          duplicateNoticeVisible: /c[oó]digo ya existe|c[oó]digo.*distinto/iu.test(noticeText),
          duplicateFieldMarked: !!codeStep && codeStep.classList.contains('company-step-complete') === false,
          syntheticNameStillInProgress: (progress?.textContent ?? '').includes('QA T024 Faro'),
          syntheticCodeStillInProgress: (progress?.textContent ?? '').includes('QA80C50BC55C1'),
          successMessageVisible: /registrad|cread|alta.*correcta/iu.test(chatText),
          alertSuccessPresent: !!document.querySelector('.ai-main-card .card-header .alert.alert-success'),
          saveButtonCount: [...document.querySelectorAll('section[aria-label="Resumen de compañía"] button')]
            .filter(button => button.textContent?.trim() === 'Guardar').length,
        };
      });
      result.effects.companySuccessMessage = result.ui.afterConfirm.successMessageVisible;
      result.effects.relationshipWriteRequests = network.filter(item =>
        item.phase === 'request' && /relationship|application|access/.test(item.operation)).length;
      result.requestCounts = {
        exactPlusCommands: chatCommandFlags.filter(Boolean).length,
        captures: captureFields,
        confirms: confirmRequestCount,
        confirmResponses: network.filter(item => item.operation === 'confirm' && item.phase === 'response').map(item => item.status),
      };
      result.verdict = confirmResponse.status() === 409 &&
        (error.errorCode === 'CODE_EXISTS' || error.fieldErrorCodes.includes('CODE_EXISTS')) &&
        result.ui.afterConfirm.registrationStillOpen &&
        error.hasName && error.hasCode &&
        !result.ui.afterConfirm.successMessageVisible
        ? 'PASS_FOCAL_API_AND_UI_DUPLICATE_REJECTED_NO_SUCCESS'
        : 'PARTIAL_OR_FAIL_REVIEW_REQUIRED';
      await page.screenshot({ path: resolve(out, '02-after-duplicate-rejection.png'), fullPage: false, animations: 'disabled' });
      await checkpoint('after-single-confirm');
      return result;
    },
  );
  if (returned && typeof returned === 'object') Object.assign(result, returned);
} catch {
  result.stopReason ??= 'RUN_FAILED_SANITIZED';
}
result.completedAt = new Date().toISOString();
await checkpoint('final');
await writeFile(resolve(out, 'result.json'), JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
process.stdout.write(JSON.stringify({
  authentication: result.authentication,
  operations: result.operations,
  ui: result.ui,
  effects: result.effects,
  requestCounts: result.requestCounts,
  verdict: result.verdict ?? null,
  stopReason: result.stopReason,
  cleanup: result.cleanup,
  evidence: resolve(out, 'result.json'),
}, null, 2) + '\n');
