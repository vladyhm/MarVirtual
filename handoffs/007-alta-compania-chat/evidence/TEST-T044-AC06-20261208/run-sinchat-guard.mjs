import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openDevQaSession } from '../../../../tools/faro-qa-runner/src/login-dev.mjs';

const outDir = resolve('handoffs/007-alta-compania-chat/evidence/TEST-T044-AC06-20261208');
await mkdir(outDir, { recursive: false }).catch((error) => { if (error.code !== 'EEXIST') throw error; });
const session = await openDevQaSession({ alias: 'A-SIN-CHAT' });
const { page, result } = session;
const summary = {
  alias: result.alias,
  purpose: 'one clean authentication and Angular guard scenario; no protected API probes',
  loginUrl: result.loginUrl,
  formHttpStatus: result.formHttpStatus ?? null,
  authentication: result.authentication,
  loginStatus: result.loginStatus ?? null,
  myScreensStatus: result.myScreensStatus ?? null,
  routePath: result.routePath ?? null,
  browserVersion: result.browserVersion,
  nodeVersion: result.nodeVersion,
  runtimeAssets: result.observedRuntime?.assets?.map(({ path, sha256 }) => ({ path, sha256 })) ?? [],
  events: result.events.map(({ endpoint, status, durationMs }) => ({ endpoint, status, durationMs })),
  companyApiAttempted: false,
  historyApiAttempted: false,
  companyWrites: 0,
};
try {
  if (result.authentication === 'AUTHENTICATED') {
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 7000 }).catch(() => undefined);
    summary.routePath = new URL(page.url()).pathname;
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
await writeFile(resolve(outDir, 'A-SIN-CHAT-auth-guard.json'), `${JSON.stringify(summary, null, 2)}\n`, { flag: 'wx' });
process.stdout.write(JSON.stringify({ alias: summary.alias, formHttpStatus: summary.formHttpStatus, authentication: summary.authentication, loginStatus: summary.loginStatus, myScreensStatus: summary.myScreensStatus, routePath: summary.routePath, cleanup: summary.cleanup, companyApiAttempted: summary.companyApiAttempted, historyApiAttempted: summary.historyApiAttempted, companyWrites: summary.companyWrites }, null, 2) + '\n');
