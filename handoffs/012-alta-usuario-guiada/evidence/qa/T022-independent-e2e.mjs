import { randomBytes, randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const root = resolve(fileURLToPath(new URL('../../../../', import.meta.url)));
const evidenceDir = resolve(root, 'handoffs/012-alta-usuario-guiada/evidence/qa');
const evidencePath = resolve(evidenceDir, 'T022-independent-result.json');
const email = `spec012-t022-${randomUUID().replaceAll('-', '')}@example.invalid`;
const name = 'SPEC012 Tester Synthetic';
const phone = `555${String(randomBytes(5).readUInt32BE(0) % 10000000).padStart(7, '0')}`;
let password = `${randomBytes(24).toString('base64url')}A1!`;
const appCode = 'HINEBA';
const roleName = 'HINVENTAS';
const expectedScreen = 'ConsultaCatalogo';
const unrelatedScreen = 'CatalogoFamilias';
const api = '/api/RAG-MarVirtual/user-registration/v1';
const safe = {
  schemaVersion: 1,
  caseId: 'T022 / TP-012-01',
  producer: 'Tester independiente',
  startedAt: new Date().toISOString(),
  candidateSha256: '36E432979E081517BB2C450C87F3FF8A00906CD4FD3B8CCBC5D54BBAA4BEA9C8',
  url: 'http://localhost:4200/administracion-accesos',
  viewport: { width: 1440, height: 900 },
  state: 'RUNNING',
  events: [],
  checks: {},
  cleanup: { state: 'NOT_STARTED' },
};
let committed = false;
let accountId = null;
let operation = { operationId: null, conversationId: null, viewId: null };

const guid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
const safeCode = value => typeof value === 'string' && /^[A-Z0-9_]{1,64}$/u.test(value) ? value : null;

function sql(sqlText, timeout = 45000) {
  const credentialUrl = new URL('../../../../.secrets/Credenciales.env', import.meta.url);
  return readDatabaseCredential(credentialUrl, 'DB-DEV').then(({ password: dbPassword }) => {
    const env = { ...process.env, SQLCMDPASSWORD: dbPassword };
    const result = spawnSync('sqlcmd.exe', [
      '-S', '127.0.0.1,11433', '-U', 'marvirtual_dev', '-d', 'MarVirtualDb_Dev',
      '-b', '-h', '-1', '-W', '-s', '|', '-Q', sqlText,
    ], { env, encoding: 'utf8', windowsHide: true, timeout, maxBuffer: 1024 * 1024 });
    env.SQLCMDPASSWORD = '';
    delete env.SQLCMDPASSWORD;
    dbPassword = '';
    if (result.error || result.status !== 0) {
      const errorText = `${result.stdout ?? ''}\n${result.stderr ?? ''}`;
      return {
        state: 'SQL_FAILED',
        exitCode: result.status ?? null,
        error: result.error?.code ?? 'SQLCMD_FAILED',
        sqlErrorNumber: Number(errorText.match(/Msg\s+(\d+)/i)?.[1] ?? 0) || null,
      };
    }
    return { state: 'SQL_OK', stdout: String(result.stdout ?? '') };
  });
}

function quote(value) {
  return `N'${String(value).replaceAll("'", "''")}'`;
}

function fixtureLookupSql() {
  return `SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51400,'T022 SQL identity mismatch.',1;
DECLARE @Email NVARCHAR(256)=${quote(email)}, @Name NVARCHAR(256)=${quote(name)}, @Phone NVARCHAR(64)=${quote(phone)};
SELECT COUNT_BIG(*) AS ExactRows,
       COALESCE(CONVERT(NVARCHAR(36),MIN(Id)),N'') AS UserId
FROM security.Users
WHERE Email=@Email AND UserName=@Email AND Name=@Name AND Phone=@Phone AND CompanyId IS NULL;`;
}

function postcheckSql(id) {
  return `SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51400,'T022 SQL identity mismatch.',1;
DECLARE @UserId UNIQUEIDENTIFIER=${quote(id)}, @Email NVARCHAR(256)=${quote(email)}, @Name NVARCHAR(256)=${quote(name)}, @Phone NVARCHAR(64)=${quote(phone)};
SELECT
  (SELECT COUNT(*) FROM security.Users WHERE Id=@UserId AND Email=@Email AND UserName=@Email AND Name=@Name AND Phone=@Phone) AS UserRows,
  (SELECT COUNT(*) FROM security.Users WHERE Id=@UserId AND Email=@Email AND UserName=@Email AND Name=@Name AND Phone=@Phone AND CompanyId IS NULL AND IsActive=1 AND EmailActivated=1 AND EmailActivatedAt IS NOT NULL AND SalesActivationStatus=1 AND DATALENGTH(PasswordHash)>0 AND DATALENGTH(PasswordSalt)>0) AS ExpectedUserRows,
  (SELECT COUNT(*) FROM security.ApplicationUsers au JOIN security.Applications a ON a.Id=au.ApplicationId WHERE au.UserId=@UserId AND a.Code=N'HINEBA') AS HinebaMembershipRows,
  (SELECT COUNT(*) FROM security.UserRoles ur JOIN security.Roles r ON r.Id=ur.RoleId JOIN security.Applications a ON a.Id=r.ApplicationId WHERE ur.UserId=@UserId AND a.Code=N'HINEBA' AND r.Name=N'HINVENTAS') AS ExpectedRoleRows,
  (SELECT COUNT(*) FROM security.UserRoles ur JOIN security.Roles r ON r.Id=ur.RoleId JOIN security.Applications a ON a.Id=r.ApplicationId WHERE ur.UserId=@UserId AND a.Code<>N'HINEBA') AS OtherApplicationRoleRows,
  (SELECT COUNT(*) FROM security.RefreshTokens WHERE UserId=@UserId AND RevokedAt IS NOT NULL) AS RevokedRefreshTokenRows;`;
}

function cleanupSql(id) {
  return `SET NOCOUNT ON;
SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51400,'T022 SQL identity mismatch.',1;
DECLARE @UserId UNIQUEIDENTIFIER=${quote(id)}, @Email NVARCHAR(256)=${quote(email)}, @Name NVARCHAR(256)=${quote(name)}, @Phone NVARCHAR(64)=${quote(phone)}, @AppId UNIQUEIDENTIFIER, @RoleId INT;
BEGIN TRY
  BEGIN TRANSACTION;
  SELECT @AppId=Id FROM security.Applications WHERE Code=N'HINEBA' AND IsActive=1;
  SELECT @RoleId=Id FROM security.Roles WHERE ApplicationId=@AppId AND Name=N'HINVENTAS';
  IF @AppId IS NULL OR @RoleId IS NULL THROW 51401,'T022 expected catalog missing.',1;
  IF (SELECT COUNT(*) FROM security.Users WHERE Id=@UserId AND Email=@Email AND UserName=@Email AND Name=@Name AND Phone=@Phone AND CompanyId IS NULL AND IsActive=1 AND EmailActivated=1 AND SalesActivationStatus=1)<>1 THROW 51402,'T022 fixture identity mismatch.',1;
  IF (SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId=@UserId AND ApplicationId=@AppId)<>1 OR (SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId=@UserId)<>1 THROW 51403,'T022 membership mismatch.',1;
  IF (SELECT COUNT(*) FROM security.UserRoles WHERE UserId=@UserId AND RoleId=@RoleId)<>1 OR (SELECT COUNT(*) FROM security.UserRoles WHERE UserId=@UserId)<>1 THROW 51404,'T022 role mismatch.',1;
  IF (SELECT COUNT(*) FROM security.RefreshTokens WHERE UserId=@UserId)>2 THROW 51405,'T022 unexpected token count.',1;
  DELETE FROM security.UserRoles WHERE UserId=@UserId AND RoleId=@RoleId;
  IF @@ROWCOUNT<>1 THROW 51406,'T022 role cleanup mismatch.',1;
  DELETE FROM security.ApplicationUsers WHERE UserId=@UserId AND ApplicationId=@AppId;
  IF @@ROWCOUNT<>1 THROW 51407,'T022 membership cleanup mismatch.',1;
  DELETE FROM security.RefreshTokens WHERE UserId=@UserId;
  DELETE FROM security.Users WHERE Id=@UserId AND Email=@Email AND UserName=@Email AND Name=@Name AND Phone=@Phone;
  IF @@ROWCOUNT<>1 THROW 51408,'T022 user cleanup mismatch.',1;
  COMMIT TRANSACTION;
  SELECT 'CLEANED' AS CleanupState;
END TRY
BEGIN CATCH
  IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
  THROW;
END CATCH;`;
}

async function runSqlAction(query, expectedFields = null) {
  const result = await sql(query);
  if (result.state !== 'SQL_OK') return result;
  const lines = result.stdout.split(/\r?\n/u).map(line => line.trim()).filter(Boolean);
  const row = lines.find(line => /^\d+\|/u.test(line));
  if (!row) return { state: 'SQL_RESULT_NOT_FOUND' };
  const fields = row.split('|');
  if (expectedFields && fields.length !== expectedFields) return { state: 'SQL_RESULT_SHAPE_UNEXPECTED' };
  return { state: 'SQL_OK', fields };
}

async function executeE2E() {
  let stage = 'SESSION_SETUP';
  const started = Date.now();
  const allowedEndpoints = [
    `POST ${api}/open`, `POST ${api}/capture`, `POST ${api}/roles`, `POST ${api}/view`,
    `POST ${api}/confirm`, `POST ${api}/status`, `POST ${api}/cancel`,
    'POST /api/RAG-MarVirtual/chat', 'POST /api/RAG-MarVirtual/application-selector/v1/search',
    'POST /api/Auth/login', 'GET /api/Auth/my-screens', 'POST /api/Auth/logout',
  ];
  await runLocalQaCase({ alias: 'A-CHAT', allowedEndpoints }, async (page, sessionResult) => {
    safe.qaSession = {
      authentication: sessionResult.authentication,
      loginStatus: sessionResult.loginStatus,
      authorization: sessionResult.authorization,
      formHttpStatus: sessionResult.formHttpStatus,
      myScreensStatus: sessionResult.myScreensStatus,
    };
    await page.setViewportSize(safe.viewport);
    page.on('response', async response => {
      const path = new URL(response.url()).pathname.toLowerCase();
      if (!path.startsWith(`${api.toLowerCase()}/`)) return;
      safe.events.push({ endpoint: path.slice(api.length + 1), status: response.status(), at: new Date().toISOString() });
      if (path.endsWith('/confirm')) safe.confirmStatus = response.status();
      if (path.endsWith('/open') && response.status() >= 200 && response.status() < 300) {
        try {
          const body = await response.json();
          operation = {
            operationId: guid(body?.operationId) ? body.operationId : null,
            conversationId: guid(body?.conversationId) ? body.conversationId : null,
            viewId: guid(body?.viewId) ? body.viewId : null,
          };
        } catch { /* retain only status if response is not JSON */ }
      }
      if (path.endsWith('/confirm')) {
        try {
          const body = await response.json();
          safe.confirmState = ['PENDING', 'COMMITTED', 'CANCELLED', 'EXPIRED'].includes(body?.status) ? body.status : 'UNKNOWN';
          accountId = guid(body?.resultUserId) ? body.resultUserId : null;
          committed = response.status() === 200 && safe.confirmState === 'COMMITTED';
        } catch { safe.confirmState = 'UNREADABLE'; }
      }
    });

    const input = page.locator('input[name="question"]');
    const send = async value => {
      await input.fill(value);
      await page.locator('form').last().getByRole('button').last().click();
    };
    const waitPrompt = text => page.waitForFunction(expected =>
      document.querySelector('input[name="question"]')?.getAttribute('placeholder') === expected,
    text, { timeout: 20000 });

    stage = 'OPEN_ADMIN';
    await page.goto(safe.url, { waitUntil: 'domcontentloaded' });
    await page.getByText('Asistente MarVirtualAI').waitFor({ timeout: 20000 });
    stage = 'OPEN_REGISTRATION';
    await send('Da de alta un usuario');
    await page.getByRole('heading', { name: 'Capturando usuario' }).waitFor();
    await waitPrompt('¿Cuál es el correo del usuario?');
    stage = 'CAPTURE_EMAIL';
    await send(email);
    await waitPrompt('¿A qué aplicación tendrá acceso? Escribe para buscar y selecciona una coincidencia.');
    stage = 'SELECT_APPLICATION';
    await send(appCode);
    const appOption = page.getByRole('button', { name: /HINEBA.*\(HINEBA\)/u }).last();
    await appOption.waitFor({ timeout: 20000 });
    await appOption.click();
    stage = 'SELECT_ROLE';
    const roleOption = page.getByRole('button', { name: /HINVENTAS.*pantallas activas/iu });
    await roleOption.waitFor({ timeout: 20000 });
    await roleOption.click();
    await waitPrompt('¿Cuál es el nombre de la cuenta nueva?');
    stage = 'CAPTURE_NAME';
    await send(name);
    await waitPrompt('¿Cuál es el teléfono de la cuenta nueva?');
    stage = 'CAPTURE_PHONE';
    await send(phone);
    const review = page.getByRole('region', { name: 'Resumen del usuario' });
    await review.waitFor({ timeout: 20000 });
    const reviewText = await review.innerText();
    safe.checks.review = {
      newAccount: reviewText.includes('cuenta nueva'),
      emailMatches: reviewText.includes(email),
      applicationMatches: reviewText.includes(appCode),
      roleMatches: reviewText.includes(roleName),
      nameMatches: reviewText.includes(name),
      phoneMatches: reviewText.includes(phone),
    };
    safe.checks.reviewPassed = Object.values(safe.checks.review).every(Boolean);
    if (!safe.checks.reviewPassed) throw new Error('REVIEW_MISMATCH');
    stage = 'CAPTURE_PASSWORD';
    const passwordInput = page.locator('input[name="question"][type="password"]');
    await passwordInput.waitFor({ timeout: 20000 });
    safe.checks.passwordFieldMasked = await passwordInput.getAttribute('type') === 'password';
    safe.checks.passwordFieldPrompt = (await passwordInput.getAttribute('placeholder')) === 'Escribe la contraseña inicial (mínimo 8 caracteres). Se enviará de forma segura y no aparecerá en el chat.';
    await send(password);
    await page.getByText(/Contraseña capturada de forma segura\./u).waitFor({ timeout: 20000 });
    safe.checks.passwordInTranscript = (await page.locator('body').innerText()).includes(password);
    const confirmPromise = page.waitForResponse(response =>
      new URL(response.url()).pathname.toLowerCase() === `${api}/confirm` && response.request().method() === 'POST',
    { timeout: 30000 }).catch(() => null);
    stage = 'CONFIRM';
    await page.getByRole('button', { name: 'Guardar', exact: true }).click();
    const confirmResponse = await confirmPromise;
    safe.confirmStatus = confirmResponse?.status() ?? null;
    if (!committed && safe.confirmStatus === 200) {
      try {
        const body = await confirmResponse.json();
        safe.confirmState = ['PENDING', 'COMMITTED', 'CANCELLED', 'EXPIRED'].includes(body?.status) ? body.status : 'UNKNOWN';
        accountId = guid(body?.resultUserId) ? body.resultUserId : null;
        committed = safe.confirmState === 'COMMITTED';
      } catch { safe.confirmState = 'UNREADABLE'; }
    }
    if (!committed || !accountId) throw new Error('CONFIRM_NOT_COMMITTED_OR_CORRELATED');
    await page.getByText('Usuario registrado y acceso concedido.', { exact: true }).waitFor({ timeout: 20000 });
    stage = 'HINEBA_LOGIN_AND_SCREENS';
    const auth = await page.evaluate(async ({ userName, secret, applicationCode }) => {
      let payload;
      let accessToken = '';
      let refreshToken = '';
      let loginStatus = null;
      let screensStatus = null;
      let screenCodes = [];
      let logoutStatus = null;
      try {
        const login = await fetch('/api/Auth/login', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userName, password: secret, applicationCode }),
          cache: 'no-store', redirect: 'manual',
        });
        loginStatus = login.status;
        if (login.status === 200) {
          payload = await login.json();
          accessToken = typeof payload?.accessToken === 'string' ? payload.accessToken : typeof payload?.token === 'string' ? payload.token : '';
          refreshToken = typeof payload?.refreshToken === 'string' ? payload.refreshToken : '';
          if (accessToken) {
            const screens = await fetch('/api/Auth/my-screens', { headers: { Authorization: `Bearer ${accessToken}` }, cache: 'no-store' });
            screensStatus = screens.status;
            if (screens.status === 200) {
              const data = await screens.json();
              screenCodes = Array.isArray(data?.screens) ? data.screens.map(x => x?.code ?? x?.Code ?? x?.screenCode ?? x?.ScreenCode).filter(x => typeof x === 'string') : [];
            }
          }
          if (refreshToken) {
            const logout = await fetch('/api/Auth/logout', {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ refreshToken, applicationCode }), cache: 'no-store', redirect: 'manual',
            });
            logoutStatus = logout.status;
          }
        }
      } finally {
        if (payload && typeof payload === 'object') for (const key of Object.keys(payload)) payload[key] = null;
        payload = null; accessToken = ''; refreshToken = '';
      }
      return { loginStatus, screensStatus, screenCodes, logoutStatus };
    }, { userName: email, secret: password, applicationCode: appCode });
    safe.applicationLogin = { status: auth.loginStatus };
    safe.myScreens = { status: auth.screensStatus, codes: auth.screenCodes };
    safe.logout = { status: auth.logoutStatus };
    safe.checks.applicationLoginPassed = auth.loginStatus === 200;
    safe.checks.myScreensPassed = auth.screensStatus === 200;
    safe.checks.expectedScreenVisible = auth.screenCodes.includes(expectedScreen);
    safe.checks.unrelatedScreenAbsent = !auth.screenCodes.includes(unrelatedScreen);
    safe.state = 'E2E_COMPLETE';
  }).catch(error => {
    safe.failureStage = stage;
    safe.failure = ['REVIEW_MISMATCH', 'CONFIRM_NOT_COMMITTED_OR_CORRELATED'].includes(error?.message) ? error.message : 'SANITIZED_E2E_FAILURE';
    safe.correlation = operation;
    safe.accountIdPresent = Boolean(accountId);
    safe.state = 'PARTIAL';
  });
  safe.durationMs = Date.now() - started;
}

async function verifyAndCleanup() {
  const lookup = await runSqlAction(fixtureLookupSql(), 2);
  if (lookup.state !== 'SQL_OK') {
    safe.cleanup = { state: 'BLOCKED_FIXTURE_LOOKUP', error: lookup.error ?? lookup.state, sqlErrorNumber: lookup.sqlErrorNumber ?? null };
    return;
  }
  const count = Number(lookup.fields[0]);
  const id = lookup.fields[1];
  if (count === 0) {
    safe.cleanup = { state: committed ? 'BLOCKED_COMMITTED_FIXTURE_NOT_FOUND' : 'NO_ACCOUNT_CREATED' };
    return;
  }
  if (count !== 1 || !guid(id) || (accountId && accountId.toLowerCase() !== id.toLowerCase())) {
    safe.cleanup = { state: 'BLOCKED_AMBIGUOUS_OR_CORRELATION_MISMATCH', exactRows: count, userIdMatchesConfirm: accountId ? false : null };
    return;
  }
  safe.fixtureCorrelation = { userId: id, email, operationId: operation.operationId, conversationId: operation.conversationId };
  const post = await runSqlAction(postcheckSql(id), 6);
  if (post.state !== 'SQL_OK') {
    safe.cleanup = { state: 'BLOCKED_POSTCHECK_FAILED', error: post.error ?? post.state, sqlErrorNumber: post.sqlErrorNumber ?? null };
    return;
  }
  const f = post.fields.map(Number);
  safe.postcheckBeforeCleanup = {
    userRows: f[0], expectedUserRows: f[1], hinebaMembershipRows: f[2], expectedRoleRows: f[3],
    otherApplicationRoleRows: f[4], revokedRefreshTokenRows: f[5],
  };
  const postPassed = f[0] === 1 && f[1] === 1 && f[2] === 1 && f[3] === 1 && f[4] === 0 && f[5] >= 1;
  safe.checks.sqlPostcheckPassed = postPassed;
  if (!postPassed) {
    safe.cleanup = { state: 'BLOCKED_POSTCHECK_MISMATCH' };
    return;
  }
  const result = await sql(cleanupSql(id));
  if (result.state !== 'SQL_OK' || !result.stdout.split(/\r?\n/u).some(line => line.trim() === 'CLEANED')) {
    safe.cleanup = { state: 'CLEANUP_FAILED', error: result.error ?? (result.state === 'SQL_OK' ? 'CLEANUP_RECEIPT_MISSING' : result.state), sqlErrorNumber: result.sqlErrorNumber ?? null };
    return;
  }
  const after = await runSqlAction(`SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51400,'T022 SQL identity mismatch.',1;
DECLARE @UserId UNIQUEIDENTIFIER=${quote(id)};
SELECT (SELECT COUNT(*) FROM security.Users WHERE Id=@UserId) AS UserRows,
       (SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId=@UserId) AS ApplicationMembershipRows,
       (SELECT COUNT(*) FROM security.UserRoles WHERE UserId=@UserId) AS UserRoleRows,
       (SELECT COUNT(*) FROM security.RefreshTokens WHERE UserId=@UserId) AS RefreshTokenRows;`, 4);
  if (after.state !== 'SQL_OK') {
    safe.cleanup = { state: 'CLEANED_POSTCHECK_UNVERIFIED', error: after.error ?? after.state, sqlErrorNumber: after.sqlErrorNumber ?? null };
    return;
  }
  const zeros = after.fields.map(Number);
  safe.postcheckAfterCleanup = { userRows: zeros[0], applicationMembershipRows: zeros[1], userRoleRows: zeros[2], refreshTokenRows: zeros[3] };
  safe.cleanup = { state: zeros.every(value => value === 0) ? 'CLEANED' : 'RESIDUAL_DETECTED', transaction: true };
  safe.checks.cleanupPassed = safe.cleanup.state === 'CLEANED';
}

await mkdir(evidenceDir, { recursive: true });
try {
  await executeE2E();
  if (accountId) await verifyAndCleanup();
  else safe.cleanup = { state: 'NO_ACCOUNT_CREATED_OR_NO_CORRELATABLE_ID' };
} catch {
  safe.state = 'BLOCKED';
  safe.failure = 'SANITIZED_RUNNER_OR_SQL_FAILURE';
  safe.cleanup ??= { state: 'UNKNOWN' };
} finally {
  safe.completedAt = new Date().toISOString();
  const expectedPassed = safe.checks.reviewPassed && safe.checks.passwordFieldMasked && safe.checks.passwordFieldPrompt && safe.checks.passwordInTranscript === false && safe.checks.applicationLoginPassed && safe.checks.myScreensPassed && safe.checks.expectedScreenVisible && safe.checks.unrelatedScreenAbsent && safe.checks.sqlPostcheckPassed;
  if (expectedPassed && safe.cleanup?.state === 'CLEANED') safe.state = 'PASS_FOCAL_QA';
  else if (safe.state === 'E2E_COMPLETE') safe.state = 'PARTIAL';
  safe.candidateAttribution = 'DEV_REPORT_AND_T021_RECEIPT; runtime tag/digest independently not observed';
  password = '';
  await writeFile(evidencePath, `${JSON.stringify(safe, null, 2)}\n`, { flag: 'wx' });
}
console.log(JSON.stringify({ state: safe.state, evidence: evidencePath, confirmStatus: safe.confirmStatus ?? null, appLoginStatus: safe.applicationLogin?.status ?? null, myScreensStatus: safe.myScreens?.status ?? null, cleanup: safe.cleanup?.state ?? 'UNKNOWN' }));
