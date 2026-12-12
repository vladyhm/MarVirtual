import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

delete process.env.DEBUG;
delete process.env.NODE_DEBUG;
delete process.env.PWDEBUG;
process.env.PLAYWRIGHT_BROWSERS_PATH = '0';

const outDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(outDir, '../../../..');
const runner = resolve(root, 'tools/faro-qa-runner');
const origin = 'http://localhost:4200';
const endpoints = new Map([
  ['POST /api/auth/login', 'login'], ['GET /api/auth/my-screens', 'my-screens'],
  ['POST /api/rag-marvirtual/conversations/list', 'history'],
  ['POST /api/auth/refresh', 'refresh'], ['POST /api/auth/logout', 'logout'],
  ['POST /api/rag-marvirtual/context/clear', 'context-clear'],
]);
const result = {
  schemaVersion: 1, producer: 'Tester', scope: 'A-CHAT normal login on explicit PO URL; not T041 or global QA',
  candidateUrl: `${origin}/login`, alias: 'A-CHAT', startedAt: new Date().toISOString(),
  context: 'new isolated Chromium context; no imported storage', nodeVersion: process.versions.node,
  stage: 'setup', submitCount: 0, authentication: 'NOT_RUN', protectedHistory: 'NOT_RUN',
  routePath: null, outcome: 'BLOCKED', events: [], blockedRequests: 0,
  cleanup: { contextClearStatus: null, logoutStatus: null, browserClosed: false },
};
let browser;
let context;
let credential;
let cleanupStarted = false;

const keyOf = request => {
  const u = new URL(request.url());
  return u.origin === origin ? endpoints.get(`${request.method()} ${u.pathname.toLowerCase()}`) : null;
};
const statusPromise = (page, endpoint, timeout = 45000) => page.waitForResponse(r => keyOf(r.request()) === endpoint, { timeout }).then(r => r.status()).catch(() => null);
const sha = value => createHash('sha256').update(value).digest('hex').toUpperCase();

try {
  const packageInfo = JSON.parse(await readFile(resolve(runner, 'package.json'), 'utf8'));
  result.playwrightVersion = packageInfo.devDependencies.playwright;
  result.readerSha256 = sha(await readFile(resolve(runner, 'src/secret-reader.mjs')));
  const { chromium } = await import(pathToFileURL(resolve(runner, 'node_modules/playwright/index.mjs')).href);
  const { readIdentity } = await import(pathToFileURL(resolve(runner, 'src/secret-reader.mjs')).href);
  const { fingerprintRuntimeScripts } = await import(pathToFileURL(resolve(runner, 'src/fingerprint.mjs')).href);
  browser = await chromium.launch({ headless: true, args: ['--disable-background-networking', '--disable-extensions', '--disable-sync', '--no-first-run'] });
  result.browserVersion = browser.version();
  context = await browser.newContext({ acceptDownloads: false, serviceWorkers: 'block', viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  const starts = new WeakMap();
  page.on('request', r => starts.set(r, Date.now()));
  page.on('response', r => {
    const endpoint = keyOf(r.request());
    if (endpoint) result.events.push({ endpoint, status: r.status(), durationMs: Date.now() - (starts.get(r.request()) ?? Date.now()) });
  });
  await page.route('**/*', async route => {
    const request = route.request();
    const u = new URL(request.url());
    const endpoint = keyOf(request);
    const staticRead = u.origin === origin && request.method() === 'GET' && !u.pathname.toLowerCase().startsWith('/api/');
    const sessionCleanup = ['logout', 'context-clear'].includes(endpoint);
    if (staticRead || endpoint && (!sessionCleanup || cleanupStarted)) return route.continue();
    result.blockedRequests++;
    return route.abort('blockedbyclient');
  });

  result.stage = 'form-preflight';
  const response = await page.goto(`${origin}/login`, { waitUntil: 'domcontentloaded', timeout: 20000 });
  result.formHttpStatus = response?.status() ?? null;
  await page.locator('#login-user').waitFor({ state: 'visible' });
  await page.locator('#login-password').waitFor({ state: 'visible' });
  result.emptyForm = await page.locator('#login-user').inputValue() === '' && await page.locator('#login-password').inputValue() === '';
  result.passwordMasked = await page.locator('#login-password').getAttribute('type') === 'password';
  if (result.formHttpStatus !== 200 || !result.emptyForm || !result.passwordMasked) throw new Error('FORM_PREFLIGHT_FAILED');
  const scripts = await page.evaluate(() => performance.getEntriesByType('resource').filter(x => x.initiatorType === 'script').map(x => x.name));
  result.observedRuntime = await fingerprintRuntimeScripts(origin, scripts);
  const probe = await fetch(`${origin}/api/Auth/my-screens`, { signal: AbortSignal.timeout(10000) });
  result.unauthenticatedProbeStatus = probe.status;
  await probe.body?.cancel();
  if (![401, 403].includes(result.unauthenticatedProbeStatus)) throw new Error('PROXY_PREFLIGHT_FAILED');
  result.preflight = 'PASS';

  result.stage = 'credential-read';
  credential = await readIdentity(resolve(root, '.secrets/Credenciales.env'), 'A-CHAT');
  result.stage = 'single-form-submit';
  const login = statusPromise(page, 'login');
  const screens = statusPromise(page, 'my-screens');
  const history = statusPromise(page, 'history');
  await page.locator('#login-user').fill(credential.userName);
  await page.locator('#login-password').fill(credential.password);
  credential.userName = '';
  credential.password = '';
  credential.applicationCode = '';
  const submit = page.locator('form button[type="submit"]');
  if (await submit.count() !== 1 || !await submit.isEnabled()) throw new Error('SUBMIT_UNAVAILABLE');
  result.submitCount++;
  await submit.click();
  result.stage = 'login-and-access-response';
  const [loginStatus, screensStatus, historyStatus] = await Promise.all([login, screens, history]);
  result.loginStatus = loginStatus;
  result.myScreensStatus = screensStatus;
  result.historyStatus = historyStatus;
  result.routePath = new URL(page.url()).pathname;
  result.authentication = loginStatus >= 200 && loginStatus < 300 ? 'PASS' : loginStatus === null ? 'UNVERIFIED' : 'FAIL';
  result.protectedHistory = historyStatus >= 200 && historyStatus < 300 ? 'PASS' : historyStatus === null ? 'UNVERIFIED' : 'FAIL';
  result.protectedHeadingPresent = await page.getByRole('heading', { name: 'Administración de accesos', exact: true }).count() > 0;
  result.outcome = result.authentication === 'PASS' && result.protectedHistory === 'PASS' && result.routePath === '/administracion-accesos' ? 'PASS_FOCAL_LOGIN_AND_HISTORY' : 'FAIL_OR_UNVERIFIED';

  if (result.routePath === '/administracion-accesos') {
    result.stage = 'normal-ui-logout';
    const clear = statusPromise(page, 'context-clear', 15000);
    const logout = statusPromise(page, 'logout', 15000);
    cleanupStarted = true;
    await page.getByRole('button', { name: 'Abrir menú de perfil' }).click();
    await page.getByRole('menuitem', { name: 'Log Out' }).click();
    [result.cleanup.contextClearStatus, result.cleanup.logoutStatus] = await Promise.all([clear, logout]);
    await page.waitForURL(url => url.pathname === '/login', { timeout: 10000 }).catch(() => undefined);
    result.cleanup.finalRoutePath = new URL(page.url()).pathname;
  }
  result.stage = 'completed';
} catch {
  result.outcome = 'ERROR_OR_TIMEOUT';
  result.error = 'SANITIZED_ERROR_AT_RECORDED_STAGE';
} finally {
  if (credential) { credential.userName = ''; credential.password = ''; credential.applicationCode = ''; }
  await context?.close().catch(() => undefined);
  await browser?.close().catch(() => undefined);
  result.cleanup.browserClosed = true;
  result.completedAt = new Date().toISOString();
  await writeFile(resolve(outDir, 'result.json'), JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
  process.stdout.write(JSON.stringify({ outcome: result.outcome, stage: result.stage, loginStatus: result.loginStatus ?? null, myScreensStatus: result.myScreensStatus ?? null, historyStatus: result.historyStatus ?? null, routePath: result.routePath, submitCount: result.submitCount, cleanup: result.cleanup }) + '\n');
}
