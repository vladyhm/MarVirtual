import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve, dirname } from 'node:path';
import { DEV_LOGIN_URL, openDevQaSession } from './login-dev.mjs';

const sourceRoot = dirname(fileURLToPath(import.meta.url));
const allowedFailureStages = new Set([
  'browser-bootstrap', 'browser-launch', 'browser-context', 'page-create',
  'open-form', 'read-identity', 'submit-login', 'login-response', 'user-role-link-authorization-probe',
  'negative-authorization-probes', 'role-registration-authorization-probe', 'role-registration-application-eligibility-probe', 'user-registration-authorization-probe', 'login-completed',
]);
const safeHttpStatus = value => Number.isInteger(value) && value >= 100 && value <= 599 ? value : null;
const safeLocalPath = value => typeof value === 'string' && /^\/[A-Za-z0-9/_-]{0,127}$/u.test(value) ? value : null;
const allowedFormFailureCodes = new Set([
  'NONE', 'NAVIGATION_TIMEOUT', 'NAVIGATION_FAILED', 'USERNAME_SELECTOR_TIMEOUT',
  'USERNAME_SELECTOR_FAILED', 'PASSWORD_SELECTOR_TIMEOUT', 'PASSWORD_SELECTOR_FAILED',
  'PASSWORD_TYPE_READ_FAILED', 'FORM_STATUS_NOT_200', 'PASSWORD_TYPE_MISMATCH',
  'OPEN_FORM_SETUP_FAILED',
]);
const safeErrorCode = value => typeof value === 'string' && /^[A-Z][A-Z0-9_]{0,63}$/u.test(value) &&
  ['ACCESS_DENIED', 'AUTHORIZATION_DENIED', 'CHAT_ACCESS_DENIED', 'FORBIDDEN', 'UNAUTHORIZED'].includes(value)
  ? value : null;
const safeProbe = value => ({ status: safeHttpStatus(value?.status), code: safeErrorCode(value?.code) });
const safeRoleProbeCode = value => ['FARO_ADMIN_REQUIRED', 'APPLICATION_NOT_ELIGIBLE', 'FORBIDDEN', 'UNAUTHORIZED', 'CORRELATION_MISSING', 'REQUEST_FAILED'].includes(value) ? value : null;
const safeUserRegistrationProbe = value => value && typeof value === 'object' ? {
  status:safeHttpStatus(value.status),code:safeRoleProbeCode(value.code),durationMs:Number.isInteger(value.durationMs)&&value.durationMs>=0?value.durationMs:null,
  cancelStatus:safeHttpStatus(value.cancelStatus),cancelCode:safeRoleProbeCode(value.cancelCode),
  cancelState:['CANCELLED','COMMITTED','EXPIRED','PENDING','UNKNOWN','NOT_ATTEMPTED','NOT_APPLICABLE','UNVERIFIED'].includes(value.cancelState)?value.cancelState:'UNKNOWN',
  cancelSameOperation:typeof value.cancelSameOperation==='boolean'?value.cancelSameOperation:null,
} : null;
const safeRoleRegistrationProbe = value => value && typeof value === 'object' ? {
  status: safeHttpStatus(value.status), code: safeRoleProbeCode(value.code),
  durationMs: Number.isInteger(value.durationMs) && value.durationMs >= 0 ? value.durationMs : null,
  cancelStatus: safeHttpStatus(value.cancelStatus), cancelCode: safeRoleProbeCode(value.cancelCode),
  cancelState: ['CANCELLED', 'COMMITTED', 'EXPIRED', 'PENDING', 'UNKNOWN', 'NOT_ATTEMPTED', 'NOT_APPLICABLE', 'UNVERIFIED'].includes(value.cancelState) ? value.cancelState : 'UNKNOWN',
  cancelSameOperation: typeof value.cancelSameOperation === 'boolean' ? value.cancelSameOperation : null,
} : null;
const safeRoleApplicationProbe = value => value && typeof value === 'object' ? {
  openAttempts: Number.isInteger(value.openAttempts) && value.openAttempts >= 0 && value.openAttempts <= 2 ? value.openAttempts : null,
  openStatus: safeHttpStatus(value.openStatus), openCode: safeRoleProbeCode(value.openCode),
  openState: ['NOT_RUN', 'CORRELATED', 'REJECTED', 'UNCERTAIN', 'UNVERIFIED'].includes(value.openState) ? value.openState : 'UNKNOWN',
  captureStatus: safeHttpStatus(value.captureStatus), captureCode: safeRoleProbeCode(value.captureCode),
  captureExpected: value.captureExpected === true,
  cancelAttempts: Number.isInteger(value.cancelAttempts) && value.cancelAttempts >= 0 && value.cancelAttempts <= 2 ? value.cancelAttempts : null,
  cancelStatus: safeHttpStatus(value.cancelStatus), cancelCode: safeRoleProbeCode(value.cancelCode),
  cancelState: ['CANCELLED', 'COMMITTED', 'EXPIRED', 'PENDING', 'NOT_ATTEMPTED', 'UNVERIFIED'].includes(value.cancelState) ? value.cancelState : 'UNKNOWN',
  cancelSameOperation: typeof value.cancelSameOperation === 'boolean' ? value.cancelSameOperation : null,
} : null;
function projectSafeSessionResult(source) {
  if (!source || typeof source !== 'object') return null;
  return {
    stage: allowedFailureStages.has(source.stage) ? source.stage : 'unknown',
    loginStatus: safeHttpStatus(source.loginStatus),
    authentication: ['AUTHENTICATED', 'NOT_VERIFIED', 'REJECTED', 'UNVERIFIED'].includes(source.authentication)
      ? source.authentication : 'NOT_VERIFIED',
    formDiagnostics: {
      httpStatus: safeHttpStatus(source.formHttpStatus),
      localPath: safeLocalPath(source.formDiagnostics?.localPath),
      usernameVisible: typeof source.formDiagnostics?.usernameVisible === 'boolean' ? source.formDiagnostics.usernameVisible : null,
      passwordVisible: typeof source.formDiagnostics?.passwordVisible === 'boolean' ? source.formDiagnostics.passwordVisible : null,
      passwordTypeIsPassword: typeof source.formDiagnostics?.passwordTypeIsPassword === 'boolean' ? source.formDiagnostics.passwordTypeIsPassword : null,
      failureCode: allowedFormFailureCodes.has(source.formDiagnostics?.failureCode) ? source.formDiagnostics.failureCode : 'UNKNOWN',
    },
    authorizationProbe: ['BOTH_ENDPOINTS_DENIED', 'AUTHENTICATED_BUT_ENDPOINT_UNAUTHENTICATED',
      'REQUEST_VALIDATION_FAILED', 'REDIRECTED', 'UNEXPECTED_ACCESS_GRANTED', 'AUTHORIZATION_NOT_VERIFIED']
      .includes(source.authorizationProbe?.authorization) ? source.authorizationProbe.authorization : 'AUTHORIZATION_NOT_VERIFIED',
    roleRegistrationAuthorizationProbe: safeRoleRegistrationProbe(source.roleRegistrationAuthorizationProbeResult),
    roleRegistrationApplicationEligibilityProbe: safeRoleApplicationProbe(source.roleRegistrationApplicationEligibilityProbeResult),
    userRegistrationAuthorizationProbe: safeUserRegistrationProbe(source.userRegistrationAuthorizationProbeResult),
    probes: {
      history: safeProbe(source.protectedApiProbes?.history ?? source.probes?.history),
      companyConfirm: safeProbe(source.protectedApiProbes?.['company-confirm'] ?? source.probes?.companyConfirm),
    },
    cleanup: {
      logoutStatus: safeHttpStatus(source.cleanup?.logoutStatus),
      contextClearStatus: safeHttpStatus(source.cleanup?.contextClearStatus),
      browserClosed: source.cleanup?.browserClosed === true,
    },
  };
}

export function parseLocalArgs(argv) {
  const [action, ...rest] = argv;
  if (!['preflight', 'login', 'f3-status', 'f1-status', 'f2-status', 'f1-status-025', 'f2-status-026', 'prepare-t012-synthetic-chat'].includes(action)) throw new Error('INVALID_ACTION');
  let alias = 'A-CHAT';
  if (rest.length) {
    if (action !== 'login' || rest.length !== 2 || rest[0] !== '--alias' ||
        !['A-CHAT', 'A-SIN-CHAT', 'A-MFRIOS'].includes(rest[1])) throw new Error('INVALID_ARGUMENTS');
    alias = rest[1];
  }
  return { action, alias };
}

// No credentials are read here. Use the same packaged browser as the login.
export async function localPreflight() {
  process.env.PLAYWRIGHT_BROWSERS_PATH = '0';
  delete process.env.DEBUG;
  delete process.env.NODE_DEBUG;
  delete process.env.PWDEBUG;
  const { chromium } = await import('playwright');
  let browser;
  try {
    browser = await chromium.launch({ headless: true, args: ['--disable-extensions', '--disable-background-networking', '--no-first-run'] });
    const context = await browser.newContext({ serviceWorkers: 'block' });
    const page = await context.newPage();
    // Preflight must not make authenticated or business API requests.
    await page.route('**/*', route => {
      const request = route.request();
      const url = new URL(request.url());
      return url.origin === new URL(DEV_LOGIN_URL).origin && request.method() === 'GET' && !url.pathname.toLowerCase().startsWith('/api/')
        ? route.continue() : route.abort();
    });
    const response = await page.goto(DEV_LOGIN_URL, { waitUntil: 'domcontentloaded', timeout: 12000 });
    await page.locator('#login-user').waitFor({ state: 'visible', timeout: 10000 });
    const visible = await page.locator('#login-password').isVisible();
    return { http: response?.status() ?? null, formVisible: visible, error: null };
  } catch (error) {
    const message = String(error?.message ?? '');
    return { http: null, formVisible: false, error: message.match(/net::ERR_[A-Z_]+/)?.[0] ??
      (message.includes("Executable doesn't exist") ? 'BROWSER_NOT_INSTALLED' : 'PREFLIGHT_FAILED') };
  } finally { await browser?.close().catch(() => undefined); }
}

// Approved scenario modules can continue on the page that authenticated, then
// cleanup runs in finally. No token/session is exported to another process.
export async function runLocalQaCase(options, execute) {
  if (typeof execute !== 'function') throw new Error('CASE_REQUIRED');
  let session;
  try {
    session = await openDevQaSession(options);
  } catch (error) {
    // Keep only the small diagnostic surface needed by approved callers. The
    // login helper may attach a much larger result object; never forward it.
    const wrapped = new Error('QA_CASE_SETUP_FAILED');
    wrapped.result = projectSafeSessionResult(error?.result);
    throw wrapped;
  }
  let authenticationError;
  try {
    if (session.result.authentication !== 'AUTHENTICATED') {
      authenticationError = new Error('SESSION_NOT_AUTHENTICATED');
      authenticationError.result = projectSafeSessionResult(session.result);
      throw authenticationError;
    }
    return await execute(session.page, session.result);
  }
  finally {
    await session.close();
    if (authenticationError?.result) {
      authenticationError.result.cleanup = projectSafeSessionResult(session.result)?.cleanup;
    }
  }
}

async function main() {
  try {
    const { action, alias } = parseLocalArgs(process.argv.slice(2));
    if (action === 'preflight') {
      const result = await localPreflight();
      process.stdout.write(`FORM_HTTP=${result.http ?? 'NONE'} FORM_VISIBLE=${result.formVisible}${result.error ? ` ERROR=${result.error}` : ''}\n`);
      process.exitCode = result.http === 200 && result.formVisible ? 0 : 3;
      return;
    }
    const statusScript = action === 'f3-status' ? 'status-f3.mjs'
      : action === 'f1-status' ? 'status-f1.mjs'
        : action === 'f2-status' ? 'status-f2.mjs'
          : action === 'f1-status-025' ? 'status-f1-025.mjs'
            : action === 'f2-status-026' ? 'status-f2-026.mjs' : 'prepare-t012-synthetic-chat.mjs';
    const args = action === 'login' ? [resolve(sourceRoot, 'login-dev.mjs'), '--alias', alias]
      : [resolve(sourceRoot, statusScript)];
    // Fixed entrypoints and enumerated arguments; never a shell or arbitrary command.
    const child = spawn(process.execPath, args, { shell: false, windowsHide: true, stdio: 'inherit', cwd: resolve(sourceRoot, '..') });
    process.exitCode = await new Promise((done, reject) => {
      child.once('error', reject);
      child.once('exit', code => done(code ?? 3));
    });
  } catch {
    process.stderr.write('QA_LOCAL_ERROR SANITIZED\n');
    process.exitCode = 3;
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) await main();
