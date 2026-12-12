import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { withDevQaSession } from '../../../../tools/faro-qa-runner/src/login-dev.mjs';

const outputDir = resolve('handoffs/007-alta-compania-chat/evidence/TEST-T044-AC06-20261208');
await mkdir(outputDir, { recursive: false }).catch((error) => {
  if (error.code !== 'EEXIST') throw error;
});

const negativeAllowlist = [
  'POST /api/RAG-MarVirtual/conversations/list',
  'POST /api/RAG-MarVirtual/company-registration/v1/confirm',
];

async function runScenario(alias, round, negative = false) {
  const summary = {
    alias,
    round,
    startedAt: new Date().toISOString(),
    candidateUrl: 'http://localhost:4200/login',
    authentication: 'NOT_RUN',
    loginStatus: null,
    myScreensStatus: null,
    myScreensCount: null,
    uiRoutePath: null,
    historyStatus: null,
    companyConfirmStatus: null,
    cleanup: null,
    browserVersion: null,
    nodeVersion: process.versions.node,
    runtimeAssets: [],
    apiClient: negative ? 'NOT_CHECKED' : 'NOT_REQUIRED',
  };
  try {
    const session = await withDevQaSession(
      { alias, allowedEndpoints: negative ? negativeAllowlist : [] },
      async (page, result) => {
        summary.authentication = result.authentication;
        summary.loginStatus = result.loginStatus ?? null;
        summary.myScreensStatus = result.myScreensStatus ?? null;
        summary.uiRoutePath = result.routePath ?? null;
        summary.historyStatus = result.historyStatus ?? null;
        summary.browserVersion = result.browserVersion ?? null;
        summary.runtimeAssets = result.observedRuntime?.assets?.map(({ path, sha256 }) => ({ path, sha256 })) ?? [];

        if (negative && result.authentication === 'AUTHENTICATED') {
          const counter = await page.evaluate(async (ids) => {
            const loginElement = document.querySelector('app-login-page');
            const loginComponent = window.ng?.getComponent?.(loginElement);
            const authSession = loginComponent?.authSession;
            const http = authSession?.http;
            if (!http?.post || typeof authSession?.getMyScreens !== 'function') return { available: false };

            let screens = await authSession.getMyScreens();
            const screensCount = Array.isArray(screens?.screens) ? screens.screens.length : null;
            if (screens && typeof screens === 'object') {
              if (Array.isArray(screens.screens)) screens.screens.fill(null);
              screens.screens = null;
              screens.userId = null;
              screens.applicationId = null;
            }
            screens = null;

            const statusOnly = (path, body) => new Promise((resolve) => {
              http.post(path, body).subscribe({
                next: (response) => resolve(Number(response?.status) || 200),
                error: (error) => resolve(Number(error?.status) || 0),
              });
            });
            const history = await statusOnly('/api/RAG-MarVirtual/conversations/list', {});
            const confirm = await statusOnly('/api/RAG-MarVirtual/company-registration/v1/confirm', {
              conversationId: ids.conversationId,
              viewId: ids.viewId,
              operationId: ids.operationId,
              revision: 1,
            });
            return { available: true, screensCount, historyStatus: history, companyConfirmStatus: confirm };
          }, {
            conversationId: randomUUID(),
            viewId: randomUUID(),
            operationId: randomUUID(),
          });

          summary.apiClient = counter.available ? 'ANGULAR_HTTPCLIENT_ALLOWLISTED' : 'UNAVAILABLE';
          summary.myScreensCount = counter.screensCount ?? null;
          summary.historyStatus = counter.historyStatus ?? summary.historyStatus;
          summary.companyConfirmStatus = counter.companyConfirmStatus ?? null;
        }
      },
    );
    summary.authentication = session.authentication;
    summary.loginStatus = session.loginStatus ?? null;
    summary.myScreensStatus = session.myScreensStatus ?? null;
    summary.uiRoutePath = session.routePath ?? null;
    summary.historyStatus = summary.historyStatus ?? session.historyStatus ?? null;
    summary.cleanup = {
      contextClearStatus: session.cleanup?.contextClearStatus ?? null,
      logoutStatus: session.cleanup?.logoutStatus ?? null,
      browserClosed: session.cleanup?.browserClosed ?? false,
      cleanupError: session.cleanup?.error ?? null,
    };
    summary.runtimeAssets = session.observedRuntime?.assets?.map(({ path, sha256 }) => ({ path, sha256 })) ?? summary.runtimeAssets;
    summary.completedAt = session.completedAt ?? new Date().toISOString();
  } catch (error) {
    const result = error.result;
    summary.errorCode = error.message === 'LOGIN_DEV_FAILED' ? 'LOGIN_DEV_FAILED' : 'SANITIZED_EXECUTION_ERROR';
    if (result) {
      summary.authentication = result.authentication ?? 'UNVERIFIED';
      summary.loginStatus = result.loginStatus ?? null;
      summary.myScreensStatus = result.myScreensStatus ?? null;
      summary.uiRoutePath = result.routePath ?? null;
      summary.cleanup = {
        contextClearStatus: result.cleanup?.contextClearStatus ?? null,
        logoutStatus: result.cleanup?.logoutStatus ?? null,
        browserClosed: result.cleanup?.browserClosed ?? false,
        cleanupError: result.cleanup?.error ?? null,
      };
    }
    summary.completedAt = new Date().toISOString();
  }

  const file = `${alias}-round-${String(round).padStart(2, '0')}.json`;
  await writeFile(resolve(outputDir, file), `${JSON.stringify(summary, null, 2)}\n`, { flag: 'wx' });
  return summary;
}

const results = [];
for (const [alias, round] of [['A-CHAT', 1], ['A-MFRIOS', 1], ['A-SIN-CHAT', 1]]) {
  results.push(await runScenario(alias, round, alias !== 'A-CHAT'));
}
process.stdout.write(`${JSON.stringify(results.map(({ alias, round, authentication, loginStatus, myScreensStatus, myScreensCount, uiRoutePath, historyStatus, companyConfirmStatus, apiClient, cleanup, errorCode }) => ({ alias, round, authentication, loginStatus, myScreensStatus, myScreensCount, uiRoutePath, historyStatus, companyConfirmStatus, apiClient, cleanup, errorCode })), null, 2)}\n`);
