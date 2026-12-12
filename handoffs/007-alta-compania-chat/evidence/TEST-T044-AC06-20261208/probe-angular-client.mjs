import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openDevQaSession } from '../../../../tools/faro-qa-runner/src/login-dev.mjs';

const outDir = resolve('handoffs/007-alta-compania-chat/evidence/TEST-T044-AC06-20261208');
await mkdir(outDir, { recursive: false }).catch((error) => { if (error.code !== 'EEXIST') throw error; });
const session = await openDevQaSession({
  alias: 'A-MFRIOS',
  allowedEndpoints: [
    'POST /api/RAG-MarVirtual/conversations/list',
    'POST /api/RAG-MarVirtual/company-registration/v1/confirm',
  ],
});
const { page, result } = session;
const report = {
  alias: 'A-MFRIOS',
  purpose: 'capability-only Angular client lookup after normal DEV QA login',
  authentication: result.authentication,
  loginStatus: result.loginStatus ?? null,
  myScreensStatus: result.myScreensStatus ?? null,
  routePath: result.routePath ?? null,
  componentCapability: null,
  countResult: 'NOT_RUN',
  historyStatus: null,
  confirmStatus: null,
  cleanup: null,
  nodeVersion: result.nodeVersion,
  browserVersion: result.browserVersion,
  runtimeAssets: result.observedRuntime?.assets?.map(({ path, sha256 }) => ({ path, sha256 })) ?? [],
};
try {
  report.componentCapability = await page.evaluate(() => {
    const element = document.querySelector('app-login-page');
    const ngAvailable = typeof window.ng?.getComponent === 'function';
    if (!ngAvailable) return { ngGetComponent: false, loginElement: Boolean(element), component: false, myScreens: false, httpClient: false };
    if (!element) return { ngGetComponent: true, loginElement: false, component: false, myScreens: false, httpClient: false };
    try {
      const component = window.ng.getComponent(element);
      const auth = component?.authSession;
      return {
        ngGetComponent: true,
        loginElement: true,
        component: Boolean(component),
        myScreens: typeof auth?.getMyScreens === 'function',
        httpClient: typeof auth?.http?.post === 'function',
      };
    } catch {
      return { ngGetComponent: true, loginElement: true, component: false, myScreens: false, httpClient: false, lookupError: 'ANGULAR_COMPONENT_LOOKUP_FAILED' };
    }
  });

  if (report.componentCapability?.myScreens && report.componentCapability?.httpClient && report.authentication === 'AUTHENTICATED') {
    const screensResponsePromise = page.waitForResponse((response) => {
      const url = new URL(response.url());
      return response.request().method() === 'GET' && url.origin === 'http://localhost:4200' && url.pathname.toLowerCase() === '/api/auth/my-screens';
    }, { timeout: 12000 });
    const count = await page.evaluate(async () => {
      const component = window.ng.getComponent(document.querySelector('app-login-page'));
      let value = await component.authSession.getMyScreens();
      const result = Array.isArray(value?.screens) ? value.screens.length : null;
      if (value && typeof value === 'object') {
        if (Array.isArray(value.screens)) value.screens.fill(null);
        value.screens = null;
        value.userId = null;
        value.applicationId = null;
      }
      value = null;
      return result;
    });
    const screensResponse = await screensResponsePromise;
    report.countResult = Number.isInteger(count) ? `COUNT_ONLY:${count}` : 'COUNT_UNAVAILABLE';
    report.repeatedMyScreensStatus = screensResponse.status();

    const protectedResponse = await page.evaluate(async () => {
      const component = window.ng.getComponent(document.querySelector('app-login-page'));
      const http = component.authSession.http;
      const statusOnly = (path, body) => new Promise((resolve) => {
        http.post(path, body).subscribe({
          next: (response) => resolve(Number(response?.status) || 200),
          error: (error) => resolve(Number(error?.status) || 0),
        });
      });
      const historyStatus = await statusOnly('/api/RAG-MarVirtual/conversations/list', {});
      const confirmStatus = await statusOnly('/api/RAG-MarVirtual/company-registration/v1/confirm', {
        conversationId: crypto.randomUUID(), viewId: crypto.randomUUID(), operationId: crypto.randomUUID(), revision: 1,
      });
      return { historyStatus, confirmStatus };
    });
    report.historyStatus = protectedResponse.historyStatus;
    report.confirmStatus = protectedResponse.confirmStatus;
  }
} catch {
  report.operationError = 'ANGULAR_SAFE_CLIENT_CHECK_FAILED';
} finally {
  await session.close();
  report.cleanup = {
    contextClearStatus: result.cleanup.contextClearStatus ?? null,
    logoutStatus: result.cleanup.logoutStatus ?? null,
    browserClosed: result.cleanup.browserClosed,
    cleanupError: result.cleanup.error ?? null,
  };
  report.completedAt = result.completedAt;
}
await writeFile(resolve(outDir, 'A-MFRIOS-angular-client-capability.json'), `${JSON.stringify(report, null, 2)}\n`, { flag: 'wx' });
process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
