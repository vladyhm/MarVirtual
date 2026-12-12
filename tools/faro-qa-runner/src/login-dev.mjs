import { mkdir, readFile, readdir, realpath, writeFile } from 'node:fs/promises';
import { dirname, resolve, sep } from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { identitySelectors, readIdentity } from './secret-reader.mjs';
import { fingerprintRuntimeScripts } from './fingerprint.mjs';

const runnerRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = resolve(runnerRoot, '../..');
export const DEV_LOGIN_URL = 'http://localhost:4200/login';
const origin = new URL(DEV_LOGIN_URL).origin;
const endpoints = new Map([
  ['POST /api/auth/login', 'login'], ['GET /api/auth/my-screens', 'my-screens'],
  ['POST /api/auth/refresh', 'refresh'], ['POST /api/auth/logout', 'logout'],
  ['POST /api/rag-marvirtual/conversations/list', 'history'],
  ['POST /api/rag-marvirtual/context/clear', 'context-clear'],
]);
const negativeProbeAliases = new Set(['A-SIN-CHAT', 'A-MFRIOS']);
const T012_F3_CONVERSATION_ID = '457d433e-f36b-1410-89c5-007abd9c3a9b';
const T012_F1_CONVERSATION_ID = '3a7d433e-f36b-1410-89c5-007abd9c3a9b';
const T012_F2_CONVERSATION_ID = '3e7d433e-f36b-1410-89c5-007abd9c3a9b';
const T012_RETEST_CONVERSATION_ID = '7a7d433e-f36b-1410-89c5-007abd9c3a9b';
const COMPANY_REGISTRATION_COMMAND = 'Dar de alta una compañía';
const negativeProbeRequests = Object.freeze([
  Object.freeze({ endpoint: 'history', path: '/api/RAG-MarVirtual/conversations/list', body: Object.freeze({}) }),
  Object.freeze({ endpoint: 'company-confirm', path: '/api/RAG-MarVirtual/company-registration/v1/confirm', body: null }),
]);
const isSuccess = value => Number.isInteger(value) && value >= 200 && value < 300;
const routeName = value => {
  try { const path = new URL(value).pathname; return ['/login', '/administracion-accesos'].includes(path) ? path : 'other'; }
  catch { return null; }
};
const localPathWithoutQuery = value => {
  try {
    const url = new URL(value);
    return url.origin === origin ? url.pathname : null;
  } catch { return null; }
};

/** Create the single-request T012 status-only reader. It accepts only the approved
 * synthetic F3 conversation and never reads/parses the response body. */
export function createConversationStatusOnlyReader({ alias, getAccessToken, fetchImpl = fetch } = {}) {
  if (alias !== 'A-CHAT' || typeof getAccessToken !== 'function' || typeof fetchImpl !== 'function') {
    throw new Error('STATUS_ONLY_READER_PRECONDITION_FAILED');
  }
  return async conversationId => {
    if (conversationId !== T012_F3_CONVERSATION_ID) return 'CONVERSATION_ID_NOT_ALLOWED';
    let bearer = '';
    let response;
    try {
      bearer = getAccessToken();
      if (typeof bearer !== 'string' || !bearer) return 'SESSION_NOT_AUTHENTICATED';
      response = await fetchImpl(new URL('/api/RAG-MarVirtual/conversations/open', origin), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${bearer}` },
        body: JSON.stringify({ conversationId: T012_F3_CONVERSATION_ID }),
        redirect: 'manual',
        cache: 'no-store',
        signal: AbortSignal.timeout(12000),
      });
      const status = response.status;
      await response.body?.cancel();
      return status === 200 || status === 404 ? status : 'HTTP_STATUS_OTHER';
    } catch {
      return 'REQUEST_FAILED';
    } finally {
      bearer = '';
      response = null;
    }
  };
}

/** Create the PO-008-023 one-shot reader for the single approved F1 fixture. */
export function createF1StatusOnlyReader({ alias, getAccessToken, fetchImpl = fetch } = {}) {
  if (alias !== 'A-CHAT' || typeof getAccessToken !== 'function' || typeof fetchImpl !== 'function') {
    throw new Error('F1_STATUS_READER_PRECONDITION_FAILED');
  }
  return async () => {
    let bearer = '';
    let response;
    try {
      bearer = getAccessToken();
      if (typeof bearer !== 'string' || !bearer) return 'SESSION_NOT_AUTHENTICATED';
      response = await fetchImpl(new URL('/api/RAG-MarVirtual/conversations/open', origin), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${bearer}` },
        body: JSON.stringify({ conversationId: T012_F1_CONVERSATION_ID }),
        redirect: 'manual',
        cache: 'no-store',
        signal: AbortSignal.timeout(12000),
      });
      const status = response.status;
      await response.body?.cancel();
      return status === 200 || status === 404 ? status : 'HTTP_STATUS_OTHER';
    } catch {
      return 'REQUEST_FAILED';
    } finally {
      bearer = '';
      response = null;
    }
  };
}

/** Create the PO-008-024 one-shot reader for the single approved F2 fixture. */
export function createF2StatusOnlyReader({ alias, getAccessToken, fetchImpl = fetch } = {}) {
  if (alias !== 'A-CHAT' || typeof getAccessToken !== 'function' || typeof fetchImpl !== 'function') {
    throw new Error('F2_STATUS_READER_PRECONDITION_FAILED');
  }
  return async () => {
    let bearer = '';
    let response;
    try {
      bearer = getAccessToken();
      if (typeof bearer !== 'string' || !bearer) return 'SESSION_NOT_AUTHENTICATED';
      response = await fetchImpl(new URL('/api/RAG-MarVirtual/conversations/open', origin), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${bearer}` },
        body: JSON.stringify({ conversationId: T012_F2_CONVERSATION_ID }),
        redirect: 'manual',
        cache: 'no-store',
        signal: AbortSignal.timeout(12000),
      });
      const status = response.status;
      await response.body?.cancel();
      return status === 200 || status === 404 ? status : 'HTTP_STATUS_OTHER';
    } catch {
      return 'REQUEST_FAILED';
    } finally {
      bearer = '';
      response = null;
    }
  };
}

/** Create the one authorized synthetic T012 conversation using the exact Angular command. */
export function createT012SyntheticConversationWriter({ alias, getAccessToken, fetchImpl = fetch } = {}) {
  if (alias !== 'A-CHAT' || typeof getAccessToken !== 'function' || typeof fetchImpl !== 'function') {
    throw new Error('SYNTHETIC_CHAT_WRITER_PRECONDITION_FAILED');
  }
  return async () => {
    let bearer = '';
    let response;
    let payload;
    try {
      bearer = getAccessToken();
      if (typeof bearer !== 'string' || !bearer) return { status: null, conversationId: null, error: 'SESSION_NOT_AUTHENTICATED' };
      response = await fetchImpl(new URL('/api/RAG-MarVirtual/chat', origin), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${bearer}` },
        body: JSON.stringify({
          question: COMPANY_REGISTRATION_COMMAND,
          conversationId: null,
          companyRegistration: { version: 1, clientViewNonce: randomUUID(), clientRequestId: randomUUID() },
        }),
        redirect: 'manual',
        cache: 'no-store',
        signal: AbortSignal.timeout(20000),
      });
      const status = Number.isInteger(response.status) ? response.status : null;
      if (status !== 200) {
        await response.body?.cancel();
        return { status, conversationId: null, error: 'CHAT_HTTP_NOT_200' };
      }
      payload = await response.json();
      const conversationId = typeof payload?.conversationId === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(payload.conversationId)
        ? payload.conversationId : null;
      return { status, conversationId, error: conversationId ? null : 'CONVERSATION_ID_MISSING' };
    } catch {
      return { status: Number.isInteger(response?.status) ? response.status : null, conversationId: null, error: 'CHAT_REQUEST_FAILED' };
    } finally {
      erasePayload(payload);
      payload = null;
      bearer = '';
      response = null;
    }
  };
}

/** Single-use T012 retest: opens only the approved synthetic conversation and captures Name once. */
export function createT012NameRetest({ alias, getAccessToken, fetchImpl = fetch } = {}) {
  if (alias !== 'A-CHAT' || typeof getAccessToken !== 'function' || typeof fetchImpl !== 'function') {
    throw new Error('T012_RETEST_PRECONDITION_FAILED');
  }
  let consumed = false;
  return async () => {
    if (consumed) return { viewStatus: null, captureStatus: null, errorCode: 'RETEST_ALREADY_CONSUMED', correlationId: null };
    consumed = true;
    let bearer = '';
    let viewResponse;
    let viewPayload;
    let captureResponse;
    let capturePayload;
    const result = { conversationId: T012_RETEST_CONVERSATION_ID, viewStatus: null, captureStatus: null, viewErrorCode: null, captureErrorCode: null, correlationId: null };
    const correlation = response => {
      for (const name of ['x-correlation-id', 'x-request-id', 'traceparent']) {
        const value = response.headers.get(name);
        if (value && /^[a-zA-Z0-9._:-]{8,128}$/.test(value)) return value;
      }
      return null;
    };
    const errorCode = payload => {
      const code = payload?.code ?? payload?.errorCode;
      return typeof code === 'string' && /^[A-Z0-9_]{1,48}$/.test(code) ? code : null;
    };
    try {
      bearer = getAccessToken();
      if (typeof bearer !== 'string' || !bearer) return { ...result, errorCode: 'SESSION_NOT_AUTHENTICATED' };
      const nonce = randomUUID();
      viewResponse = await fetchImpl(new URL('/api/RAG-MarVirtual/company-registration/v1/view', origin), {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${bearer}` },
        body: JSON.stringify({ conversationId: T012_RETEST_CONVERSATION_ID, clientViewNonce: nonce }),
        redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(15000),
      });
      result.viewStatus = viewResponse.status;
      result.correlationId = correlation(viewResponse);
      if (viewResponse.status !== 200) {
        try { viewPayload = await viewResponse.json(); result.viewErrorCode = errorCode(viewPayload); } catch { /* sanitized */ }
        return result;
      }
      viewPayload = await viewResponse.json();
      const viewId = typeof viewPayload?.viewId === 'string' && /^[0-9a-f-]{36}$/i.test(viewPayload.viewId) ? viewPayload.viewId : null;
      if (!viewId || viewPayload?.isCurrent !== true) { result.viewErrorCode = 'VIEW_SNAPSHOT_INVALID'; return result; }
      let requestId = randomUUID();
      captureResponse = await fetchImpl(new URL('/api/RAG-MarVirtual/company-registration/v1/capture', origin), {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${bearer}` },
        body: JSON.stringify({ conversationId: T012_RETEST_CONVERSATION_ID, clientViewNonce: nonce, clientRequestId: requestId, viewId, operationId: null, revision: null, field: 'name', value: 'Compañía Sintética T012' }),
        redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(15000),
      });
      requestId = '';
      result.captureStatus = captureResponse.status;
      result.correlationId ??= correlation(captureResponse);
      if (captureResponse.status !== 200) {
        try { capturePayload = await captureResponse.json(); result.captureErrorCode = errorCode(capturePayload); } catch { /* sanitized */ }
      } else {
        await captureResponse.body?.cancel();
      }
      return result;
    } catch {
      return { ...result, errorCode: 'REQUEST_FAILED' };
    } finally {
      erasePayload(viewPayload); viewPayload = null;
      erasePayload(capturePayload); capturePayload = null;
      await viewResponse?.body?.cancel().catch(() => undefined);
      await captureResponse?.body?.cancel().catch(() => undefined);
      viewResponse = null; captureResponse = null; bearer = '';
    }
  };
}

/** Probe only the two SPEC007 protected routes for approved negative aliases. */
export async function probeNegativeAuthorization({ alias, accessToken, fetchImpl = fetch, now = Date.now } = {}) {
  if (!negativeProbeAliases.has(alias) || typeof accessToken !== 'string' || !accessToken || typeof fetchImpl !== 'function') {
    throw new Error('NEGATIVE_PROBE_PRECONDITION_FAILED');
  }
  let bearer = accessToken;
  const results = {};
  try {
    for (const probe of negativeProbeRequests) {
      const body = probe.endpoint === 'company-confirm' ? {
        conversationId: randomUUID(), viewId: randomUUID(), operationId: randomUUID(), revision: 1,
      } : probe.body;
      const started = now();
      let response;
      try {
        response = await fetchImpl(new URL(probe.path, origin), {
          method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${bearer}` },
          body: JSON.stringify(body), redirect: 'manual', signal: AbortSignal.timeout(12000), cache: 'no-store',
        });
        await response.body?.cancel();
        results[probe.endpoint] = { status: Number.isInteger(response.status) ? response.status : null, durationMs: Math.max(0, Math.round(now() - started)) };
      } catch {
        results[probe.endpoint] = { status: null, durationMs: Math.max(0, Math.round(now() - started)) };
      } finally {
        if (probe.endpoint === 'company-confirm') {
          body.conversationId = ''; body.viewId = ''; body.operationId = ''; body.revision = null;
        }
        response = null;
      }
    }
    return results;
  } finally {
    bearer = '';
  }
}

export function classifyNegativeAuthorization(loginStatus, probes) {
  const authenticated = isSuccess(loginStatus);
  const historyStatus = Number.isInteger(probes?.history?.status) ? probes.history.status : null;
  const confirmStatus = Number.isInteger(probes?.['company-confirm']?.status) ? probes['company-confirm'].status : null;
  const authorization = !authenticated ? 'AUTHENTICATION_NOT_VERIFIED'
    : historyStatus === 401 || confirmStatus === 401 ? 'AUTHENTICATED_BUT_ENDPOINT_UNAUTHENTICATED'
      : historyStatus === 400 || confirmStatus === 400 ? 'REQUEST_VALIDATION_FAILED'
        : historyStatus >= 300 && historyStatus < 400 || confirmStatus >= 300 && confirmStatus < 400 ? 'REDIRECTED'
          : historyStatus === 403 && confirmStatus === 403 ? 'BOTH_ENDPOINTS_DENIED'
            : historyStatus === 200 || confirmStatus === 200 ? 'UNEXPECTED_ACCESS_GRANTED'
              : 'AUTHORIZATION_NOT_VERIFIED';
  return { authentication: authenticated ? 'AUTHENTICATED' : 'NOT_VERIFIED', authorization,
    pass: authenticated && historyStatus === 403 && confirmStatus === 403 };
}

function erasePayload(value) {
  if (!value || typeof value !== 'object') return;
  if (Array.isArray(value)) {
    for (const item of value) erasePayload(item);
    value.length = 0;
    return;
  }
  for (const key of Object.keys(value)) {
    if (typeof value[key] === 'string') value[key] = '';
    else erasePayload(value[key]);
    value[key] = null;
  }
}

/** Read only the screen array length; erase the parsed identity/screen payload immediately. */
export async function readMyScreensCount(response) {
  let payload;
  try {
    payload = await response.json();
    if (!payload || typeof payload !== 'object' || Array.isArray(payload) || !Array.isArray(payload.screens)) return null;
    return payload.screens.length;
  } catch {
    return null;
  } finally {
    erasePayload(payload);
    payload = null;
  }
}

export function parseLoginArgs(argv) {
  const args = { alias: 'A-CHAT' };
  const seen = new Set();
  for (let index = 0; index < argv.length; index += 2) {
    const name = argv[index];
    if (!['--alias', '--spec', '--output'].includes(name) || !argv[index + 1] || argv[index + 1].startsWith('--') || seen.has(name)) throw new Error('INVALID_ARGUMENTS');
    seen.add(name);
    args[name.slice(2)] = argv[index + 1];
  }
  if (!Object.hasOwn(identitySelectors, args.alias)) throw new Error('IDENTITY_ALIAS_INVALID');
  if (args.spec && !/^\d{3}(?:-[a-z0-9]+(?:-[a-z0-9]+)*)?$/.test(args.spec)) throw new Error('SPEC_INVALID');
  if (args.output && !/^[a-zA-Z0-9][a-zA-Z0-9_-]{2,79}$/.test(args.output)) throw new Error('OUTPUT_INVALID');
  return args;
}

async function evidenceDirectory(spec, runId) {
  let handoff;
  if (!spec) {
    const selected = JSON.parse(await readFile(resolve(repoRoot, '.specify/feature.json'), 'utf8'));
    const match = /^specs[\\/]([0-9]{3}-[a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(selected.feature_directory ?? '');
    if (!match) throw new Error('ACTIVE_SPEC_INVALID');
    handoff = match[1];
  } else if (/^\d{3}$/.test(spec)) {
    const matches = (await readdir(resolve(repoRoot, 'handoffs'), { withFileTypes: true })).filter(item => item.isDirectory() && item.name.startsWith(`${spec}-`));
    if (matches.length !== 1) throw new Error('SPEC_NOT_UNIQUE');
    handoff = matches[0].name;
  } else handoff = spec;
  const handoffPath = await realpath(resolve(repoRoot, 'handoffs', handoff));
  const handoffRoot = await realpath(resolve(repoRoot, 'handoffs'));
  if (!handoffPath.startsWith(`${handoffRoot}${sep}`)) throw new Error('HANDOFF_PATH_INVALID');
  const evidenceRoot = resolve(handoffPath, 'evidence', 'qa-login');
  await mkdir(evidenceRoot, { recursive: true });
  if (!(await realpath(evidenceRoot)).startsWith(`${handoffPath}${sep}`)) throw new Error('EVIDENCE_PATH_INVALID');
  const directory = resolve(evidenceRoot, runId);
  await mkdir(directory);
  return { directory, handoff };
}

/** Open a fresh QA session. The caller can continue authorized cases in session.page,
 * then must call session.close() in finally. No session storage is imported. */
export async function openDevQaSession({ alias = 'A-CHAT', headless = true, allowedEndpoints = [] } = {}) {
  if (!Object.hasOwn(identitySelectors, alias)) throw new Error('IDENTITY_ALIAS_INVALID');
  if (!Array.isArray(allowedEndpoints) || !allowedEndpoints.every(value => /^(GET|POST|PUT|PATCH|DELETE) \/api\/[a-z0-9/_-]+$/i.test(value))) throw new Error('ENDPOINT_SCOPE_INVALID');
  delete process.env.DEBUG;
  delete process.env.NODE_DEBUG;
  delete process.env.PWDEBUG;
  process.env.PLAYWRIGHT_BROWSERS_PATH = '0';
  const result = {
    schemaVersion: 1, scope: 'login DEV local; no acredita QA global', alias,
    loginUrl: DEV_LOGIN_URL, startedAt: new Date().toISOString(), nodeVersion: process.versions.node,
    browserVersion: null, stage: 'browser-bootstrap', submitCount: 0,
    authentication: 'NOT_RUN', authorization: 'NOT_EVALUATED', events: [],
    formHttpStatus: null,
    formDiagnostics: { localPath: null, usernameVisible: null, passwordVisible: null, passwordTypeIsPassword: null, failureCode: 'NONE' },
    myScreensCount: null, myScreensDurationMs: null, protectedApiProbes: null,
    cleanup: { logoutStatus: null, contextClearStatus: null, browserClosed: false },
  };
  let browser;
  let context;
  let page;
  try {
    const { chromium } = await import('playwright');
    result.stage = 'browser-launch';
    browser = await chromium.launch({ headless, args: ['--disable-background-networking', '--disable-extensions', '--disable-sync', '--no-first-run'] });
    result.browserVersion = browser.version();
    result.stage = 'browser-context';
    context = await browser.newContext({ acceptDownloads: false, serviceWorkers: 'block', viewport: { width: 1280, height: 800 } });
    result.stage = 'page-create';
    page = await context.newPage();
    result.stage = 'open-form';
  } catch {
    await context?.close().catch(() => undefined);
    let browserClosed = browser === undefined;
    if (browser) {
      try { await browser.close(); browserClosed = true; } catch { browserClosed = false; }
    }
    result.error = 'SANITIZED_ERROR_AT_RECORDED_STAGE';
    result.cleanup.browserClosed = browserClosed;
    const error = new Error('QA_BROWSER_SETUP_FAILED');
    error.result = result;
    throw error;
  }
  page.setDefaultTimeout(15000);
  const starts = new WeakMap();
  const additionalScope = new Set(allowedEndpoints.map(value => value.toLowerCase()));
  let credential;
  let ownAccessToken = '';
  let ownRefreshToken = '';
  let cleanupStarted = false;
  let closed = false;
  const endpointOf = request => {
    const url = new URL(request.url());
    return url.origin === origin ? endpoints.get(`${request.method()} ${url.pathname.toLowerCase()}`) : null;
  };
  const responseFor = (endpoint, timeout = 20000) => page.waitForResponse(response => endpointOf(response.request()) === endpoint, { timeout }).catch(() => null);
  page.on('request', request => starts.set(request, Date.now()));
  page.on('response', response => {
    const request = response.request();
    const endpoint = endpointOf(request);
    if (endpoint) result.events.push({ endpoint, status: response.status(), durationMs: Date.now() - (starts.get(request) ?? Date.now()) });
  });
  await page.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    const endpoint = endpointOf(request);
    const sameOrigin = url.origin === origin;
    const staticRead = sameOrigin && request.method() === 'GET' && !url.pathname.toLowerCase().startsWith('/api/');
    const cleanupEndpoint = ['logout', 'context-clear'].includes(endpoint);
    const explicitlyAllowed = sameOrigin && additionalScope.has(`${request.method()} ${url.pathname}`.toLowerCase());
    if (staticRead || explicitlyAllowed || endpoint && (!cleanupEndpoint || cleanupStarted)) return route.continue();
    return route.abort('blockedbyclient');
  });
  const close = async () => {
    if (closed) return;
    closed = true;
    cleanupStarted = true;
    try {
      if (ownRefreshToken && routeName(page.url()) === '/administracion-accesos') {
        const clear = responseFor('context-clear', 10000);
        const logout = responseFor('logout', 10000);
        await page.getByRole('button', { name: 'Abrir menú de perfil' }).click();
        await page.getByRole('menuitem', { name: 'Log Out' }).click();
        const [clearResponse, logoutResponse] = await Promise.all([clear, logout]);
        result.cleanup.contextClearStatus = clearResponse?.status() ?? null;
        result.cleanup.logoutStatus = logoutResponse?.status() ?? null;
      }
      if (ownRefreshToken && !isSuccess(result.cleanup.logoutStatus)) {
        result.cleanup.logoutStatus = await page.evaluate(async refreshToken => {
          const response = await fetch('/api/Auth/logout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken, applicationCode: 'ELFARO' }), signal: AbortSignal.timeout(10000) });
          await response.body?.cancel();
          return response.status;
        }, ownRefreshToken);
      }
    } catch { result.cleanup.error = 'CLEANUP_UNVERIFIED'; }
    finally {
      ownAccessToken = '';
      ownRefreshToken = '';
      await context.close().catch(() => undefined);
      await browser.close().catch(() => undefined);
      result.cleanup.browserClosed = true;
      result.completedAt = new Date().toISOString();
    }
  };
  const readConversationHttpStatusOnly = alias === 'A-CHAT' ? createConversationStatusOnlyReader({
    alias,
    getAccessToken: () => ownAccessToken,
  }) : null;
  const readF1HttpStatusOnly = alias === 'A-CHAT' ? createF1StatusOnlyReader({
    alias,
    getAccessToken: () => ownAccessToken,
  }) : null;
  const readF2HttpStatusOnly = alias === 'A-CHAT' ? createF2StatusOnlyReader({
    alias,
    getAccessToken: () => ownAccessToken,
  }) : null;
  const createT012SyntheticConversation = alias === 'A-CHAT' ? createT012SyntheticConversationWriter({
    alias,
    getAccessToken: () => ownAccessToken,
  }) : null;
  const retestT012Name = alias === 'A-CHAT' ? createT012NameRetest({ alias, getAccessToken: () => ownAccessToken }) : null;
  try {
    let form;
    try {
      form = await page.goto(DEV_LOGIN_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
    } catch (error) {
      result.formDiagnostics.failureCode = error?.name === 'TimeoutError' ? 'NAVIGATION_TIMEOUT' : 'NAVIGATION_FAILED';
      throw error;
    }
    result.formHttpStatus = form?.status() ?? null;
    result.formDiagnostics.localPath = localPathWithoutQuery(page.url());
    try {
      await page.locator('#login-user').waitFor({ state: 'visible' });
      result.formDiagnostics.usernameVisible = true;
    } catch (error) {
      result.formDiagnostics.failureCode = error?.name === 'TimeoutError' ? 'USERNAME_SELECTOR_TIMEOUT' : 'USERNAME_SELECTOR_FAILED';
      throw error;
    }
    try {
      await page.locator('#login-password').waitFor({ state: 'visible' });
      result.formDiagnostics.passwordVisible = true;
    } catch (error) {
      result.formDiagnostics.failureCode = error?.name === 'TimeoutError' ? 'PASSWORD_SELECTOR_TIMEOUT' : 'PASSWORD_SELECTOR_FAILED';
      throw error;
    }
    let passwordType;
    try {
      passwordType = await page.locator('#login-password').getAttribute('type');
      result.formDiagnostics.passwordTypeIsPassword = passwordType === 'password';
    } catch {
      result.formDiagnostics.failureCode = 'PASSWORD_TYPE_READ_FAILED';
      throw new Error('FORM_CONTROL_DIAGNOSTIC_FAILED');
    }
    if (result.formHttpStatus !== 200) {
      result.formDiagnostics.failureCode = 'FORM_STATUS_NOT_200';
      throw new Error('FORM_STATUS_INVALID');
    }
    if (passwordType !== 'password') {
      result.formDiagnostics.failureCode = 'PASSWORD_TYPE_MISMATCH';
      throw new Error('PASSWORD_TYPE_INVALID');
    }
    try {
      const scripts = await page.evaluate(() => performance.getEntriesByType('resource').filter(entry => entry.initiatorType === 'script').map(entry => entry.name));
      result.observedRuntime = await fingerprintRuntimeScripts(origin, scripts);
    } catch { result.runtimeFingerprint = 'UNAVAILABLE'; }
    result.stage = 'read-identity';
    credential = await readIdentity(resolve(repoRoot, '.secrets/Credenciales.env'), alias);
    const login = responseFor('login');
    const screens = responseFor('my-screens');
    result.stage = 'submit-login';
    await page.locator('#login-user').fill(credential.userName);
    await page.locator('#login-password').fill(credential.password);
    credential.userName = ''; credential.password = ''; credential.applicationCode = '';
    const submit = page.locator('form button[type="submit"]');
    if (await submit.count() !== 1 || !await submit.isEnabled()) throw new Error('SUBMIT_UNAVAILABLE');
    result.submitCount = 1;
    await submit.click();
    result.stage = 'login-response';
    const loginResponse = await login;
    result.loginStatus = loginResponse?.status() ?? null;
    result.authentication = isSuccess(result.loginStatus) ? 'AUTHENTICATED' : result.loginStatus === null ? 'UNVERIFIED' : 'REJECTED';
    if (isSuccess(result.loginStatus)) {
      let payload;
      try {
        payload = await loginResponse.json();
        ownAccessToken = typeof payload?.accessToken === 'string' && payload.accessToken ? payload.accessToken : typeof payload?.token === 'string' ? payload.token : '';
        ownRefreshToken = typeof payload?.refreshToken === 'string' ? payload.refreshToken : '';
      }
      finally { if (payload && typeof payload === 'object') for (const key of Object.keys(payload)) payload[key] = null; payload = null; }
      if (negativeProbeAliases.has(alias) && ownAccessToken) {
        result.stage = 'negative-authorization-probes';
        result.protectedApiProbes = await probeNegativeAuthorization({ alias, accessToken: ownAccessToken });
        result.authorizationProbe = classifyNegativeAuthorization(result.loginStatus, result.protectedApiProbes);
        ownAccessToken = '';
      }
      const screensResponse = await screens;
      result.myScreensStatus = screensResponse?.status() ?? null;
      result.myScreensCount = screensResponse && isSuccess(result.myScreensStatus) ? await readMyScreensCount(screensResponse).catch(() => null) : null;
      result.myScreensDurationMs = result.events.findLast(event => event.endpoint === 'my-screens')?.durationMs ?? null;
      await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => undefined);
      result.routePath = routeName(page.url());
      const history = result.events.find(event => event.endpoint === 'history');
      result.historyStatus = history?.status ?? null;
      result.authorization = isSuccess(result.historyStatus) ? 'HISTORY_ALLOWED' : result.historyStatus === 403 ? 'HISTORY_DENIED' : result.routePath === '/login' ? 'PROTECTED_ROUTE_NOT_REACHED' : 'NOT_VERIFIED';
    }
    result.stage = 'login-completed';
    return { page, context, result, close, readConversationHttpStatusOnly, readF1HttpStatusOnly, readF2HttpStatusOnly, createT012SyntheticConversation, retestT012Name };
  } catch {
    if (result.stage === 'open-form' && result.formDiagnostics.failureCode === 'NONE') result.formDiagnostics.failureCode = 'OPEN_FORM_SETUP_FAILED';
    result.error = 'SANITIZED_ERROR_AT_RECORDED_STAGE';
    await close();
    const error = new Error('LOGIN_DEV_FAILED');
    error.result = result;
    throw error;
  } finally {
    if (credential) { credential.userName = ''; credential.password = ''; credential.applicationCode = ''; }
  }
}

export async function withDevQaSession(options, runCases) {
  const session = await openDevQaSession(options);
  try { await runCases(session.page, session.result); return session.result; }
  finally { await session.close(); }
}

async function main() {
  let session;
  let target;
  try {
    const args = parseLoginArgs(process.argv.slice(2));
    const runId = args.output ?? `login-${new Date().toISOString().replace(/[:.]/g, '-')}`;
    target = await evidenceDirectory(args.spec, runId);
    session = await openDevQaSession({ alias: args.alias });
    await session.close();
    await writeFile(resolve(target.directory, 'result.json'), `${JSON.stringify({ ...session.result, spec: target.handoff }, null, 2)}\n`, { flag: 'wx' });
    process.stdout.write(`${session.result.authentication} login=${session.result.loginStatus ?? 'MISSING'} ${session.result.authorization}\n`);
    process.exitCode = isSuccess(session.result.loginStatus) ? 0 : 5;
  } catch (error) {
    if (target && error?.result) await writeFile(resolve(target.directory, 'result.json'), `${JSON.stringify({ ...error.result, spec: target.handoff }, null, 2)}\n`, { flag: 'wx' }).catch(() => undefined);
    process.stderr.write('LOGIN_DEV_ERROR SANITIZED\n');
    process.exitCode = 3;
  } finally { await session?.close(); }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) await main();
