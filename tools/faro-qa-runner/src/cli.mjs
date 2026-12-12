import { randomUUID } from 'node:crypto';
import { mkdir, readFile, realpath, writeFile } from 'node:fs/promises';
import { dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lookup } from 'node:dns/promises';
import { buildResult } from './safe-output.mjs';
import { verifyCandidate } from './candidate.mjs';
import { evaluateExpectation } from './expectations.mjs';
import { fingerprintRuntimeScripts } from './fingerprint.mjs';
import { identitySelectors, readIdentity as readSecretIdentity } from './secret-reader.mjs';

delete process.env.DEBUG;
delete process.env.NODE_DEBUG;
delete process.env.PWDEBUG;
process.env.PLAYWRIGHT_BROWSERS_PATH = '0';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '..', '..', '..');
const runnerPackage = JSON.parse(await readFile(resolve(here, '..', 'package.json'), 'utf8'));
const safePaths = new Map([
  ['POST /api/auth/login', 'auth-login'],
  ['GET /api/auth/my-screens', 'auth-my-screens'],
  ['POST /api/auth/refresh', 'auth-refresh'],
  ['POST /api/auth/logout', 'auth-logout'],
  ['POST /api/rag-marvirtual/conversations/list', 'history-list'],
  ['POST /api/rag-marvirtual/context/clear', 'context-clear'],
  ['POST /api/rag-marvirtual/company-registration/v1/confirm', 'company-confirm'],
]);
const safeFailureCodes = new Set([
  'SUITE_INVALID', 'SUITE_SPEC_MISMATCH', 'SUITE_ALIAS_NOT_KNOWN', 'SUITE_READER_ALIAS_NOT_KNOWN',
  'SUITE_PREFLIGHT_SCOPE_REQUIRED', 'SUITE_ENDPOINT_UNKNOWN', 'MODE_INVALID', 'SPEC_INVALID', 'IDENTITY_ALIAS_INVALID', 'ALIAS_EXPECTATION_MISSING',
  'CANDIDATE_URL_INVALID', 'CANDIDATE_URL_SCHEME_INVALID', 'PRIVATE_CANDIDATE_REQUIRES_HTTPS',
  'CANDIDATE_DNS_UNAVAILABLE', 'CANDIDATE_NOT_PRIVATE', 'CANDIDATE_ARTIFACT_PATH_INVALID',
  'CANDIDATE_ARTIFACT_SHA_MISMATCH', 'CANDIDATE_MANIFEST_STATE_MISMATCH', 'CANDIDATE_SOURCE_ROOT_MISMATCH',
  'CANDIDATE_FILE_UNAVAILABLE', 'CANDIDATE_SOURCE_SHA_MISMATCH', 'CANDIDATE_SOURCE_MANIFEST_INVALID',
  'OUTPUT_RUN_ID_INVALID', 'OUTPUT_ROOT_INVALID', 'OUTPUT_DIRECTORY_INVALID',
  'LOGIN_FORM_UNAVAILABLE', 'DEV_API_PROBE_FAILED', 'UNAUTHENTICATED_API_PROBE_UNEXPECTED_SUCCESS',
  'DEV_API_PROBE_STATUS_UNEXPECTED', 'LOGIN_SUBMIT_UNAVAILABLE', 'LOGIN_RESPONSE_MISSING', 'SECRET_READER_FAILED',
  'SECRET_SECTION_NOT_FOUND', 'SECRET_FIELDS_INVALID', 'SECRET_APPLICATION_MISMATCH',
  'CANDIDATE_RUNTIME_SHA_MISMATCH', 'CANDIDATE_LOGIN_HTTP_UNEXPECTED',
  'CANDIDATE_RUNTIME_ASSETS_INVALID', 'CANDIDATE_RUNTIME_ASSET_HTTP_UNEXPECTED',
  'CANDIDATE_RUNTIME_ASSET_TOO_LARGE',
  'RUNTIME_VERSION_MISMATCH', 'BROWSER_VERSION_MISMATCH',
  'SECRET_IDENTITY_NOT_FOUND', 'SECRET_IDENTITY_NOT_UNIQUE', 'SECRET_DUPLICATE_FIELD',
  'LOGIN_RESPONSE_BODY_INVALID', 'PROTECTED_API_PROBE_FAILED', 'PROTECTED_API_RESPONSE_MISSING',
  'NORMAL_LOGOUT_FAILED',
]);
const aliases = identitySelectors;

function parseArgs(argv) {
  const out = {};
  const allowed = new Set(['mode', 'spec', 'candidate', 'alias', 'output']);
  for (let i = 0; i < argv.length; i += 1) {
    const key = argv[i];
    if (!key.startsWith('--') || i + 1 >= argv.length || argv[i + 1].startsWith('--')) {
      throw new Error('INVALID_ARGUMENTS');
    }
    const name = key.slice(2);
    if (!allowed.has(name)) throw new Error('UNKNOWN_ARGUMENT');
    out[name] = argv[++i];
  }
  return out;
}

function requireArgs(args, keys) {
  for (const key of keys) if (!args[key]) throw new Error('REQUIRED_ARGUMENT_MISSING');
}

function isPrivateAddress(address) {
  const v4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(address);
  if (v4) {
    const [a, b] = [Number(v4[1]), Number(v4[2])];
    return a === 10 || a === 127 || a === 192 && b === 168 || a === 172 && b >= 16 && b <= 31 || a === 169 && b === 254;
  }
  const normalized = address.toLowerCase();
  return normalized === '::1' || normalized.startsWith('fc') || normalized.startsWith('fd') || normalized.startsWith('fe80:') || normalized.startsWith('::ffff:127.');
}

async function validateCandidateUrl(value) {
  let url;
  try { url = new URL(value); } catch { throw new Error('CANDIDATE_URL_INVALID'); }
  if (url.username || url.password || url.search || url.hash || url.pathname !== '/') throw new Error('CANDIDATE_URL_INVALID');
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('CANDIDATE_URL_SCHEME_INVALID');
  const hostname = url.hostname.replace(/^\[|\]$/g, '').toLowerCase();
  const loopback = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1';
  if (url.protocol === 'http:' && !loopback) throw new Error('PRIVATE_CANDIDATE_REQUIRES_HTTPS');
  let addresses;
  try { addresses = loopback ? [{ address: hostname === 'localhost' ? '127.0.0.1' : hostname }] : await lookup(hostname, { all: true }); }
  catch { throw new Error('CANDIDATE_DNS_UNAVAILABLE'); }
  if (!addresses.length || addresses.some((item) => !isPrivateAddress(item.address))) throw new Error('CANDIDATE_NOT_PRIVATE');
  return url;
}

function safeEndpoint(method, path) {
  return safePaths.get(`${method.toUpperCase()} ${path.toLowerCase()}`) ?? null;
}

function eraseJsonValues(value) {
  if (!value || typeof value !== 'object') return;
  for (const key of Object.keys(value)) {
    if (typeof value[key] === 'string') value[key] = '';
    else eraseJsonValues(value[key]);
    if (Array.isArray(value)) value[key] = null;
    else if (key === 'user') value[key] = null;
  }
}

async function authorizedApiProbe(page, origin, endpoint, path, accessToken, body) {
  const responsePromise = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return response.request().method() === 'POST' && url.origin === origin && safeEndpoint('POST', url.pathname) === endpoint;
  }, { timeout: 12000 }).catch(() => null);
  try {
    await page.evaluate(async ({ requestPath, token, requestBody }) => {
      const response = await fetch(requestPath, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(requestBody),
        cache: 'no-store',
        credentials: 'same-origin',
      });
      await response.body?.cancel();
    }, { requestPath: path, token: accessToken, requestBody: body });
  } catch {
    throw new Error('PROTECTED_API_PROBE_FAILED');
  }
  const response = await responsePromise;
  if (!response) throw new Error('PROTECTED_API_RESPONSE_MISSING');
  return response.status();
}

async function logoutWithRefreshToken(page, origin, endpointScope, refreshToken) {
  if (!refreshToken || !endpointScope.has('auth-logout')) return null;
  const responsePromise = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return response.request().method() === 'POST' && url.origin === origin && safeEndpoint('POST', url.pathname) === 'auth-logout';
  }, { timeout: 12000 }).catch(() => null);
  try {
    await page.evaluate(async (refresh) => {
      const response = await fetch('/api/Auth/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: refresh, applicationCode: 'ELFARO' }),
        cache: 'no-store',
        credentials: 'same-origin',
      });
      await response.body?.cancel();
    }, refreshToken);
  } catch {
    throw new Error('NORMAL_LOGOUT_FAILED');
  }
  return (await responsePromise)?.status() ?? null;
}

async function prepareOutput(suite, runId) {
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]{2,79}$/.test(runId)) throw new Error('OUTPUT_RUN_ID_INVALID');
  if (!suite.handoffEvidenceRoot.startsWith('handoffs/') || !suite.handoffEvidenceRoot.endsWith('/evidence/qa-runner')) throw new Error('OUTPUT_ROOT_INVALID');
  const evidenceRoot = resolve(repoRoot, suite.handoffEvidenceRoot);
  const runDirectory = resolve(evidenceRoot, runId);
  if (!runDirectory.startsWith(`${evidenceRoot}${sep}`)) throw new Error('OUTPUT_DIRECTORY_INVALID');
  await mkdir(evidenceRoot, { recursive: true });
  const realEvidenceRoot = await realpath(evidenceRoot);
  const realRepoRoot = await realpath(repoRoot);
  if (!realEvidenceRoot.startsWith(`${resolve(realRepoRoot, 'handoffs')}${sep}`)) throw new Error('OUTPUT_ROOT_INVALID');
  await mkdir(runDirectory);
  return runDirectory;
}

async function writeResult(runDirectory, record) {
  const outputPath = resolve(runDirectory, 'result.json');
  await writeFile(outputPath, `${JSON.stringify(record, null, 2)}\n`, { encoding: 'utf8', mode: 0o600, flag: 'wx' });
}

async function loadPlaywright() {
  return import('playwright');
}

async function run() {
  const args = parseArgs(process.argv.slice(2));
  requireArgs(args, ['mode', 'spec', 'candidate', 'output']);
  if (!/^\d{3}$/.test(args.spec)) throw new Error('SPEC_INVALID');
  const suitePath = resolve(here, '..', 'suites', `${args.spec}.json`);
  const suite = JSON.parse(await readFile(suitePath, 'utf8'));
  if (suite.spec !== args.spec) throw new Error('SUITE_SPEC_MISMATCH');
  if (!suite.authorizedAliases?.every((alias) => aliases[alias])) throw new Error('SUITE_ALIAS_NOT_KNOWN');
  if (!suite.readerAliases?.every((alias) => aliases[alias])) throw new Error('SUITE_READER_ALIAS_NOT_KNOWN');
  if (!suite.endpointAllowlist?.preflight) throw new Error('SUITE_PREFLIGHT_SCOPE_REQUIRED');
  if (!Object.values(suite.endpointAllowlist).flat().every((endpoint) => [...safePaths.values()].includes(endpoint))) throw new Error('SUITE_ENDPOINT_UNKNOWN');
  if (process.versions.node !== suite.nodeVersion || runnerPackage.devDependencies?.playwright !== suite.playwrightVersion) throw new Error('RUNTIME_VERSION_MISMATCH');
  const candidateConfig = suite.candidates?.[args.candidate];
  if (!candidateConfig) throw new Error('CANDIDATE_NOT_APPROVED_FOR_SUITE');
  const mode = args.mode;
  if (!['preflight', 'run'].includes(mode)) throw new Error('MODE_INVALID');
  if (mode === 'run') requireArgs(args, ['alias']);
  if (mode === 'run' && !aliases[args.alias]) throw new Error('IDENTITY_ALIAS_INVALID');
  if (!suite.expectations?.[args.alias ?? 'A-CHAT']) throw new Error('ALIAS_EXPECTATION_MISSING');
  const runId = args.output;
  if (mode === 'run' && !suite.authorizedAliases.includes(args.alias)) throw new Error('IDENTITY_ALIAS_INVALID');
  const candidate = await validateCandidateUrl(candidateConfig.url);
  const endpointScope = new Set(suite.endpointAllowlist[args.alias ?? 'preflight'] ?? []);
  if (mode === 'run' && !suite.endpointAllowlist[args.alias]) throw new Error('SUITE_ENDPOINT_SCOPE_MISSING');
  const verifiedCandidate = await verifyCandidate(suite, candidateConfig, repoRoot);
  const outputDirectory = await prepareOutput(suite, runId);

  let credentials;
  let browser;
  let context;
  let logoutCleanupStarted = false;
  let contextClearStatus = null;
  let logoutStatus = null;
  let myScreensStatus = null;
  let myScreensCount = null;
  let uiRoutePath = null;
  const uiNavigationPaths = [];
  let historyStatus = null;
  let companyConfirmStatus = null;
  let browserContextClosed = false;
  let accessToken = '';
  let refreshToken = '';
  const events = [];
  let blockedRequests = 0;
  let stage = 'candidate-preflight';
  let authentication = 'NOT_RUN';
  let access = 'NOT_RUN';
  let authorization = 'NOT_EVALUATED';
  let outcome = 'BLOCKED';
  let code = 'PREFLIGHT_NOT_COMPLETED';
  let browserVersion = null;

  try {
    const playwright = await loadPlaywright();
    browser = await playwright.chromium.launch({ headless: true, args: ['--disable-background-networking', '--disable-extensions', '--disable-sync', '--no-first-run'] });
    browserVersion = browser.version();
    if (browserVersion !== candidateConfig.browserVersion) throw new Error('BROWSER_VERSION_MISMATCH');
    context = await browser.newContext({ acceptDownloads: false, serviceWorkers: 'block', viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.on('framenavigated', (frame) => {
      if (frame !== page.mainFrame()) return;
      try {
        const routePath = new URL(frame.url()).pathname;
        if (['/login', '/administracion-accesos'].includes(routePath) && uiNavigationPaths.at(-1) !== routePath) {
          uiNavigationPaths.push(routePath);
          if (uiNavigationPaths.length > 5) uiNavigationPaths.shift();
        }
      } catch { /* discard non-URL navigation state */ }
    });
    const startByRequest = new WeakMap();
    page.on('request', (request) => startByRequest.set(request, Date.now()));
    page.on('response', (response) => {
      const request = response.request();
      const path = new URL(request.url()).pathname;
      const endpoint = safeEndpoint(request.method(), path);
      if (endpoint && endpointScope.has(endpoint)) events.push({ endpoint, status: response.status(), durationMs: Date.now() - (startByRequest.get(request) ?? Date.now()) });
    });
    await page.route('**/*', async (route) => {
      const request = route.request();
      const requestUrl = new URL(request.url());
      const method = request.method().toUpperCase();
      const path = requestUrl.pathname;
      const endpoint = safeEndpoint(method, path);
      const sameOrigin = requestUrl.origin === candidate.origin;
      const staticRead = sameOrigin && method === 'GET' && !path.toLowerCase().startsWith('/api/');
      const sessionCleanup = sameOrigin && ['auth-logout', 'context-clear'].includes(endpoint) &&
        endpointScope.has(endpoint) && logoutCleanupStarted;
      if (sameOrigin && ((endpoint && endpointScope.has(endpoint) &&
          (!['auth-logout', 'context-clear'].includes(endpoint) || sessionCleanup)) || staticRead)) return route.continue();
      blockedRequests += 1;
      return route.abort('blockedbyclient');
    });

    stage = 'api-proxy-preflight';
    const apiStarted = Date.now();
    let probeStatus = null;
    try {
      const probe = await fetch(new URL('/api/Auth/my-screens', candidate), { signal: AbortSignal.timeout(10000) });
      probeStatus = probe.status;
      await probe.body?.cancel();
      events.push({ endpoint: 'auth-my-screens', status: probe.status, durationMs: Date.now() - apiStarted });
    } catch {
      throw new Error('DEV_API_PROBE_FAILED');
    }
    if (probeStatus === 200) throw new Error('UNAUTHENTICATED_API_PROBE_UNEXPECTED_SUCCESS');
    if (![401, 403].includes(probeStatus)) throw new Error('DEV_API_PROBE_STATUS_UNEXPECTED');
    const response = await page.goto(new URL('/login', candidate).toString(), { waitUntil: 'domcontentloaded' });
    const formStatus = response?.status() ?? null;
    const usernameInput = page.locator('#login-user');
    const passwordInput = page.locator('#login-password');
    await usernameInput.waitFor({ state: 'visible', timeout: 15000 });
    await passwordInput.waitFor({ state: 'visible', timeout: 15000 });
    if (formStatus !== 200 || await usernameInput.count() !== 1 || await passwordInput.count() !== 1) {
      throw new Error('LOGIN_FORM_UNAVAILABLE');
    }
    stage = 'login-form-preflight';
    const observedScripts = await page.evaluate(() => performance.getEntriesByType('resource')
      .filter((entry) => entry.initiatorType === 'script')
      .map((entry) => entry.name));
    const runtimeFingerprint = await fingerprintRuntimeScripts(candidate.origin, observedScripts);
    const runtimeAssetsByPath = new Map(runtimeFingerprint.assets.map((asset) => [asset.path, asset.sha256]));
    const runtimeMatches = candidateConfig.runtimeScripts.every((expected) => runtimeAssetsByPath.get(expected.path) === expected.sha256);
    if (!runtimeMatches || runtimeFingerprint.externalScriptsBlocked !== candidateConfig.externalScriptsBlocked) {
      throw new Error('CANDIDATE_RUNTIME_SHA_MISMATCH');
    }
    if (mode === 'preflight') {
      outcome = 'PREFLIGHT_READY';
      code = 'LOGIN_FORM_AND_BROWSER_AVAILABLE';
    } else {
      stage = 'secret-read';
      credentials = await readSecretIdentity(resolve(repoRoot, '.secrets', 'Credenciales.env'), args.alias);
      if (credentials.applicationCode !== 'ELFARO') throw new Error('SECRET_APPLICATION_MISMATCH');
      stage = 'login-submit';
      const loginResponsePromise = page.waitForResponse((r) => {
        const u = new URL(r.url());
        return r.request().method() === 'POST' && u.origin === candidate.origin && safeEndpoint('POST', u.pathname) === 'auth-login';
      }, { timeout: 25000 }).catch(() => null);
      const screensResponsePromise = page.waitForResponse((r) => {
        const u = new URL(r.url());
        return r.request().method() === 'GET' && u.origin === candidate.origin && safeEndpoint('GET', u.pathname) === 'auth-my-screens';
      }, { timeout: 15000 }).catch(() => null);
      const historyResponsePromise = args.alias === 'A-CHAT' ? page.waitForResponse((r) => {
        const u = new URL(r.url());
        return r.request().method() === 'POST' && u.origin === candidate.origin && safeEndpoint('POST', u.pathname) === 'history-list';
      }, { timeout: 15000 }).catch(() => null) : Promise.resolve(null);
      await usernameInput.fill(credentials.userName);
      await passwordInput.fill(credentials.password);
      credentials.userName = '';
      credentials.password = '';
      credentials.applicationCode = '';
      const submit = page.locator('form button[type="submit"]');
      if (await submit.count() !== 1 || !(await submit.isEnabled())) throw new Error('LOGIN_SUBMIT_UNAVAILABLE');
      await submit.click();
      const loginResponse = await loginResponsePromise;
      if (!loginResponse) throw new Error('LOGIN_RESPONSE_MISSING');
      await usernameInput.fill('').catch(() => undefined);
      await passwordInput.fill('').catch(() => undefined);
      const screens = await screensResponsePromise;
      myScreensStatus = screens?.status() ?? null;
      if (screens && myScreensStatus >= 200 && myScreensStatus < 300) {
        let screenPayload;
        try { screenPayload = await screens.json(); } catch { screenPayload = null; }
        myScreensCount = Array.isArray(screenPayload?.screens) ? screenPayload.screens.length : null;
        eraseJsonValues(screenPayload);
        screenPayload = null;
      }
      authentication = loginResponse.status() >= 200 && loginResponse.status() < 300 ? 'AUTHENTICATED' : 'REJECTED';
      if (authentication !== 'AUTHENTICATED') {
        outcome = 'AUTHENTICATION_REJECTED';
        code = 'LOGIN_HTTP_NON_SUCCESS';
      } else {
        stage = 'access-verification';
        let loginPayload;
        try { loginPayload = await loginResponse.json(); } catch { throw new Error('LOGIN_RESPONSE_BODY_INVALID'); }
        accessToken = typeof loginPayload?.accessToken === 'string' && loginPayload.accessToken ? loginPayload.accessToken :
          typeof loginPayload?.token === 'string' ? loginPayload.token : '';
        refreshToken = typeof loginPayload?.refreshToken === 'string' ? loginPayload.refreshToken : '';
        eraseJsonValues(loginPayload);
        loginPayload = null;
        await page.waitForLoadState('networkidle', { timeout: 7000 }).catch(() => undefined);
        uiRoutePath = new URL(page.url()).pathname;

        if (args.alias === 'A-CHAT' && uiRoutePath === '/administracion-accesos') {
          const history = await historyResponsePromise;
          historyStatus = history?.status() ?? null;
          if (historyStatus >= 200 && historyStatus < 300) {
            access = 'PROTECTED_HISTORY_ALLOWED';
            stage = 'normal-logout';
            const contextClearPromise = page.waitForResponse((r) => {
              const u = new URL(r.url());
              return r.request().method() === 'POST' && u.origin === candidate.origin && safeEndpoint('POST', u.pathname) === 'context-clear';
            }, { timeout: 10000 }).catch(() => null);
            const logoutPromise = page.waitForResponse((r) => {
              const u = new URL(r.url());
              return r.request().method() === 'POST' && u.origin === candidate.origin && safeEndpoint('POST', u.pathname) === 'auth-logout';
            }, { timeout: 15000 }).catch(() => null);
            logoutCleanupStarted = true;
            await page.getByRole('button', { name: 'Abrir menú de perfil' }).click();
            await page.getByRole('menuitem', { name: 'Log Out' }).click();
            const contextClearResponse = await contextClearPromise;
            const logoutResponse = await logoutPromise;
            contextClearStatus = contextClearResponse?.status() ?? null;
            logoutStatus = logoutResponse?.status() ?? null;
            await page.waitForURL((url) => url.pathname === '/login', { timeout: 10000 }).catch(() => undefined);
          } else {
            access = historyStatus === 403 ? 'SERVER_DENIED_HISTORY_403' : historyStatus === 401 ? 'SERVER_UNAUTHENTICATED_HISTORY_401' : 'HISTORY_RESULT_UNVERIFIED';
          }
        } else if (uiRoutePath === '/login' && myScreensStatus >= 200 && myScreensStatus < 300 && myScreensCount === 0) {
          access = 'CHAT_UI_GUARD_DENIED_EMPTY_SCREENS';
        } else if (uiRoutePath === '/login') {
          access = 'CHAT_UI_ROUTE_NOT_REACHED';
        } else {
          access = 'CHAT_UI_ROUTE_OBSERVED';
        }

        if (args.alias !== 'A-CHAT' && accessToken) {
          stage = 'protected-api-negative-checks';
          historyStatus = await authorizedApiProbe(page, candidate.origin, 'history-list',
            '/api/RAG-MarVirtual/conversations/list', accessToken, {});
          const confirmBody = { conversationId: randomUUID(), viewId: randomUUID(), operationId: randomUUID(), revision: 1 };
          companyConfirmStatus = await authorizedApiProbe(page, candidate.origin, 'company-confirm',
            '/api/RAG-MarVirtual/company-registration/v1/confirm', accessToken, confirmBody);
          confirmBody.conversationId = '';
          confirmBody.viewId = '';
          confirmBody.operationId = '';
          confirmBody.revision = null;
        }

        if (args.alias !== 'A-CHAT' && refreshToken) {
          stage = 'normal-logout';
          logoutCleanupStarted = true;
          logoutStatus = await logoutWithRefreshToken(page, candidate.origin, endpointScope, refreshToken);
          refreshToken = '';
        }
        const classification = evaluateExpectation(args.alias, loginResponse.status(), historyStatus, companyConfirmStatus,
          logoutStatus, contextClearStatus, myScreensStatus, myScreensCount, uiRoutePath, uiNavigationPaths);
        authorization = classification.authorization;
        outcome = classification.pass ? 'AUTHENTICATED_AND_EXPECTED_ACCESS' : 'AUTHENTICATED_ACCESS_EXPECTATION_FAILED';
        code = classification.pass ? 'EXPECTED_ACCESS_OBSERVED' : 'EXPECTED_ACCESS_NOT_OBSERVED';
      }
    }
    const loginStatus = events.find((event) => event.endpoint === 'auth-login')?.status ?? null;
    historyStatus ??= events.findLast((event) => event.endpoint === 'history-list')?.status ?? null;
    companyConfirmStatus ??= events.findLast((event) => event.endpoint === 'company-confirm')?.status ?? null;
    const classification = mode === 'run' ? evaluateExpectation(args.alias, loginStatus, historyStatus, companyConfirmStatus,
      logoutStatus, contextClearStatus, myScreensStatus, myScreensCount, uiRoutePath, uiNavigationPaths) : null;
    authorization = classification?.authorization ?? authorization;
    await context?.close().catch(() => undefined);
    context = undefined;
    browserContextClosed = true;
    await browser?.close().catch(() => undefined);
    browser = undefined;
    const record = buildResult({ spec: args.spec, alias: args.alias, candidateSha256: candidateConfig.sha256, candidateUrl: candidate.origin, mode, nodeVersion: process.versions.node, playwrightVersion: runnerPackage.devDependencies.playwright, browserVersion, stage, authentication, access, authorization, ui: { routePath: uiRoutePath, navigationPaths: uiNavigationPaths, myScreensStatus, myScreensCount }, authorizationChecks: { historyStatus, companyConfirmStatus }, cleanup: { contextClearStatus, logoutStatus, browserContextClosed }, events, blockedRequests, outcome, code, candidateVerification: verifiedCandidate, runtimeScripts: runtimeFingerprint.assets, externalScriptsBlocked: runtimeFingerprint.externalScriptsBlocked });
    await writeResult(outputDirectory, record);
    process.stdout.write(`${outcome} ${code}\n`);
    return mode === 'preflight' || classification?.pass ? 0 : 5;
  } catch (error) {
    const candidateCode = typeof error?.message === 'string' ? error.message : '';
    code = safeFailureCodes.has(candidateCode) ? candidateCode : 'RUNNER_ERROR_SANITIZED';
    outcome = 'ERROR';
    await context?.close().catch(() => undefined);
    context = undefined;
    browserContextClosed = true;
    await browser?.close().catch(() => undefined);
    browser = undefined;
    const record = buildResult({ spec: args.spec, alias: args.alias, candidateSha256: candidateConfig.sha256, candidateUrl: candidate.origin, mode, nodeVersion: process.versions.node, playwrightVersion: runnerPackage.devDependencies.playwright, browserVersion, stage, authentication, access, authorization, ui: { routePath: uiRoutePath, navigationPaths: uiNavigationPaths, myScreensStatus, myScreensCount }, authorizationChecks: { historyStatus, companyConfirmStatus }, cleanup: { contextClearStatus, logoutStatus, browserContextClosed }, events, blockedRequests, outcome, code, candidateVerification: verifiedCandidate });
    await writeResult(outputDirectory, record).catch(() => undefined);
    process.stderr.write(`RUNNER_ERROR ${code}\n`);
    return 3;
  } finally {
    if (credentials) {
      credentials.userName = '';
      credentials.password = '';
      credentials.applicationCode = '';
    }
    accessToken = '';
    refreshToken = '';
    await context?.close().catch(() => undefined);
    await browser?.close().catch(() => undefined);
  }
}

run().then((code) => { process.exitCode = code; }).catch((error) => {
  const candidateCode = typeof error?.message === 'string' ? error.message : '';
  const code = safeFailureCodes.has(candidateCode) ? candidateCode : 'RUNNER_ERROR_SANITIZED';
  process.stderr.write(`RUNNER_ERROR ${code}\n`);
  process.exitCode = 3;
});
