import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openDevQaSession } from '../../../../tools/faro-qa-runner/src/login-dev.mjs';

const outDir = resolve('handoffs/007-alta-compania-chat/evidence/TEST-T044-AC06-20261208');
await mkdir(outDir, { recursive: false }).catch((error) => { if (error.code !== 'EEXIST') throw error; });
const session = await openDevQaSession({ alias: 'A-CHAT' });
const { page, result } = session;
const summary = {
  alias: 'A-CHAT', round: 3,
  authentication: result.authentication,
  loginStatus: result.loginStatus ?? null,
  myScreensStatus: result.myScreensStatus ?? null,
  historyStatus: null,
  uiRoutePath: result.routePath ?? null,
  nodeVersion: result.nodeVersion,
  browserVersion: result.browserVersion,
  runtimeAssets: result.observedRuntime?.assets?.map(({ path, sha256 }) => ({ path, sha256 })) ?? [],
  cleanup: null,
};
try {
  await page.waitForURL((url) => url.pathname === '/administracion-accesos', { timeout: 10000 }).catch(() => undefined);
  summary.uiRoutePath = new URL(page.url()).pathname;
  summary.historyStatus = result.events.findLast((event) => event.endpoint === 'history')?.status ?? null;
} finally {
  await session.close();
  summary.cleanup = {
    contextClearStatus: result.cleanup.contextClearStatus ?? null,
    logoutStatus: result.cleanup.logoutStatus ?? null,
    browserClosed: result.cleanup.browserClosed,
    cleanupError: result.cleanup.error ?? null,
  };
  summary.events = result.events.map(({ endpoint, status, durationMs }) => ({ endpoint, status, durationMs }));
  summary.completedAt = result.completedAt;
}
await writeFile(resolve(outDir, 'A-CHAT-round-03.json'), `${JSON.stringify(summary, null, 2)}\n`, { flag: 'wx' });
process.stdout.write(JSON.stringify({ alias: summary.alias, round: summary.round, authentication: summary.authentication, loginStatus: summary.loginStatus, myScreensStatus: summary.myScreensStatus, historyStatus: summary.historyStatus, route: summary.uiRoutePath, cleanup: summary.cleanup }, null, 2) + '\n');
