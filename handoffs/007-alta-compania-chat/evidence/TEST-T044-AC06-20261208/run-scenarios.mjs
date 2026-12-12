import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openDevQaSession } from '../../../../tools/faro-qa-runner/src/login-dev.mjs';

const outputDir = resolve('handoffs/007-alta-compania-chat/evidence/TEST-T044-AC06-20261208');
await mkdir(outputDir, { recursive: false }).catch((error) => {
  if (error.code !== 'EEXIST') throw error;
});
const negativeScope = [
  'POST /api/RAG-MarVirtual/conversations/list',
  'POST /api/RAG-MarVirtual/company-registration/v1/confirm',
];

async function run(alias, round, negative) {
  const session = await openDevQaSession({ alias, allowedEndpoints: negative ? negativeScope : [] });
  const { page, result } = session;
  const summary = {
    alias, round,
    startedAt: result.startedAt,
    loginUrl: result.loginUrl,
    authentication: result.authentication,
    loginStatus: result.loginStatus ?? null,
    myScreensStatus: result.myScreensStatus ?? null,
    myScreensCount: null,
    routePath: result.routePath ?? null,
    historyStatus: result.historyStatus ?? null,
    companyConfirmStatus: null,
    clientMode: negative ? 'NOT_CHECKED' : 'NORMAL_ANGULAR_UI',
    apiClientError: null,
    nodeVersion: result.nodeVersion,
    browserVersion: result.browserVersion,
    runtimeAssets: result.observedRuntime?.assets?.map(({ path, sha256 }) => ({ path, sha256 })) ?? [],
    events: result.events.map(({ endpoint, status, durationMs }) => ({ endpoint, status, durationMs })),
    cleanup: null,
  };
  try {
    if (alias === 'A-CHAT' && result.authentication === 'AUTHENTICATED') {
      await page.waitForURL((url) => url.pathname === '/administracion-accesos', { timeout: 10000 }).catch(() => undefined);
      summary.routePath = new URL(page.url()).pathname;
      summary.historyStatus = result.events.findLast((event) => event.endpoint === 'history')?.status ?? null;
      summary.clientMode = 'NORMAL_ANGULAR_UI';
    }

    if (negative && result.authentication === 'AUTHENTICATED') {
      try {
        const screensResponsePromise = page.waitForResponse((response) => {
          const url = new URL(response.url());
          return response.request().method() === 'GET' && url.origin === 'http://localhost:4200' && url.pathname.toLowerCase() === '/api/auth/my-screens';
        }, { timeout: 12000 });
        const screensCount = await page.evaluate(async () => {
          const loginElement = document.querySelector('app-login-page');
          const loginComponent = window.ng?.getComponent?.(loginElement);
          const auth = loginComponent?.authSession;
          if (!auth || typeof auth.getMyScreens !== 'function') return null;
          let value = await auth.getMyScreens();
          const count = Array.isArray(value?.screens) ? value.screens.length : null;
          if (value && typeof value === 'object') {
            if (Array.isArray(value.screens)) value.screens.fill(null);
            value.screens = null;
            value.userId = null;
            value.applicationId = null;
          }
          value = null;
          return count;
        });
        const screensResponse = await screensResponsePromise;
        summary.myScreensCount = Number.isInteger(screensCount) ? screensCount : null;
        summary.repeatedMyScreensStatus = screensResponse.status();

        const ids = { conversationId: randomUUID(), viewId: randomUUID(), operationId: randomUUID() };
        const protectedStatuses = await page.evaluate(async (payload) => {
          const loginElement = document.querySelector('app-login-page');
          const loginComponent = window.ng?.getComponent?.(loginElement);
          const http = loginComponent?.authSession?.http;
          if (!http || typeof http.post !== 'function') return null;
          const postStatus = (path, body) => new Promise((resolve) => {
            http.post(path, body).subscribe({
              next: (response) => resolve(Number(response?.status) || 200),
              error: (error) => resolve(Number(error?.status) || 0),
            });
          });
          const historyStatus = await postStatus('/api/RAG-MarVirtual/conversations/list', {});
          const confirmStatus = await postStatus('/api/RAG-MarVirtual/company-registration/v1/confirm', {
            conversationId: payload.conversationId,
            viewId: payload.viewId,
            operationId: payload.operationId,
            revision: 1,
          });
          return { historyStatus, confirmStatus };
        }, ids);
        summary.clientMode = protectedStatuses ? 'ANGULAR_HTTPCLIENT_WITH_NARROW_ALLOWLIST' : 'NO_AUTHENTICATED_CLIENT_HANDLE';
        summary.historyStatus = protectedStatuses?.historyStatus ?? summary.historyStatus;
        summary.companyConfirmStatus = protectedStatuses?.confirmStatus ?? null;
        if (!protectedStatuses) summary.apiClientError = 'ANGULAR_DEBUG_INJECTED_CLIENT_UNAVAILABLE';
      } catch {
        summary.apiClientError = 'SAFE_ANGULAR_CLIENT_CHECK_FAILED';
      }
      summary.events = result.events.map(({ endpoint, status, durationMs }) => ({ endpoint, status, durationMs }));
    }
  } finally {
    await session.close();
    summary.cleanup = {
      contextClearStatus: result.cleanup.contextClearStatus ?? null,
      logoutStatus: result.cleanup.logoutStatus ?? null,
      browserClosed: result.cleanup.browserClosed,
      cleanupError: result.cleanup.error ?? null,
    };
    summary.completedAt = result.completedAt;
  }
  const file = `${alias}-round-${String(round).padStart(2, '0')}-detail.json`;
  await writeFile(resolve(outputDir, file), `${JSON.stringify(summary, null, 2)}\n`, { flag: 'wx' });
  return summary;
}

const results = [];
for (const [alias, round, negative] of [
  ['A-CHAT', 1, false],
  ['A-MFRIOS', 1, true],
  ['A-SIN-CHAT', 1, true],
]) results.push(await run(alias, round, negative));

process.stdout.write(`${JSON.stringify(results.map(({ alias, round, authentication, loginStatus, myScreensStatus, myScreensCount, repeatedMyScreensStatus, routePath, historyStatus, companyConfirmStatus, clientMode, apiClientError, cleanup }) => ({ alias, round, authentication, loginStatus, myScreensStatus, myScreensCount, repeatedMyScreensStatus, routePath, historyStatus, companyConfirmStatus, clientMode, apiClientError, cleanup })), null, 2)}\n`);
