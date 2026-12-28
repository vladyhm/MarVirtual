import { spawnSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const root = resolve(fileURLToPath(new URL('../../../../', import.meta.url)));
const evidence = resolve(root, 'handoffs/012-alta-usuario-guiada/evidence/qa');
const restricted = resolve(evidence, 'restricted');
const fixturePath = resolve(root, 'handoffs/012-alta-usuario-guiada/evidence/dev/restricted/T026-existing-account-fixture-recovered.json');
const receiptPath = resolve(restricted, 'T026-existing-reuse-replay-qa.json');
const fixture = JSON.parse(await readFile(fixturePath, 'utf8'));
if (fixture.state !== 'PASS' || fixture.account?.applicationCode !== 'HINEBA' || fixture.account?.previousRoleName !== 'HINADMIN') throw new Error('FIXTURE_GUARD_FAILED');
const { userId, email, applicationId, previousRoleName } = fixture.account;
const api = '/api/RAG-MarVirtual/user-registration/v1';
const safe = {
  schemaVersion: 1,
  caseId: 'SPEC012 T026 / TP-012-02 + TP-012-09 independent QA',
  state: 'RUNNING',
  startedAt: new Date().toISOString(),
  environment: 'DEV localhost:4200 / SQL MarVirtualDb_Dev',
  fixtureEmail: email,
  fixtureUserId: userId,
  applicationCode: 'HINEBA',
  existingRoleBefore: previousRoleName,
  stages: [],
  checks: {},
  events: [],
};
const guid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(value);
const writeSafe = async () => { await mkdir(restricted, { recursive: true }); await writeFile(receiptPath, JSON.stringify(safe, null, 2) + '\n'); };
const querySnapshot = async () => {
  const sql = `SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T026 QA SQL identity mismatch.',1; DECLARE @UserId UNIQUEIDENTIFIER=N'${userId}',@Email NVARCHAR(256)=N'${email}',@AppId UNIQUEIDENTIFIER=N'${applicationId}'; SELECT (SELECT COUNT(*) FROM security.Users WHERE Id=@UserId AND Email=@Email AND UserName=@Email) AS UserRows,(SELECT COUNT(*) FROM security.Users WHERE Id=@UserId AND Email=@Email AND UserName=@Email AND Name=N'SPEC012 T026 existing synthetic' AND Phone=N'${fixture.account.phone}' AND CompanyId IS NULL AND IsActive=1 AND EmailActivated=1 AND EmailActivatedAt IS NOT NULL AND SalesActivationStatus=1) AS ProfileRows,(SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId=@UserId AND ApplicationId=@AppId AND IsActive=1) AS AppMemberships,(SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId=@UserId) AS AllMemberships,(SELECT COUNT(*) FROM security.UserRoles ur JOIN security.Roles r ON r.Id=ur.RoleId WHERE ur.UserId=@UserId AND ur.ApplicationId=@AppId AND r.Name=N'HINADMIN') AS HINADMIN,(SELECT COUNT(*) FROM security.UserRoles ur JOIN security.Roles r ON r.Id=ur.RoleId WHERE ur.UserId=@UserId AND ur.ApplicationId=@AppId AND r.Name=N'HINVENTAS') AS HINVENTAS,(SELECT COUNT(*) FROM security.UserRoles WHERE UserId=@UserId) AS AllRoles,CONVERT(VARCHAR(64),HASHBYTES('SHA2_256',CONCAT(CONVERT(VARCHAR(MAX),PasswordHash,2),':',CONVERT(VARCHAR(MAX),PasswordSalt,2))),2) AS CredentialFingerprint FROM security.Users WHERE Id=@UserId AND Email=@Email AND UserName=@Email;`;
  const { password } = await readDatabaseCredential(new URL('../../../../.secrets/Credenciales.env', import.meta.url), 'DB-DEV');
  const env = { ...process.env, SQLCMDPASSWORD: password };
  const result = spawnSync('sqlcmd.exe', ['-S', '127.0.0.1,11433', '-U', 'marvirtual_dev', '-d', 'MarVirtualDb_Dev', '-b', '-h', '-1', '-W', '-s', '|', '-Q', sql], { env, encoding: 'utf8', windowsHide: true, timeout: 45000, maxBuffer: 1024 * 1024 });
  env.SQLCMDPASSWORD = ''; delete env.SQLCMDPASSWORD;
  if (result.error || result.status !== 0) return { ok: false, error: result.error?.code ?? 'SQLCMD_FAILED' };
  const line = String(result.stdout ?? '').split(/\r?\n/u).map(x => x.trim()).find(x => /^1\|/u.test(x));
  if (!line) return { ok: false, error: 'SQL_ROW_NOT_FOUND_OR_SHAPE' };
  const parts = line.split('|');
  if (parts.length !== 8) return { ok: false, error: 'SQL_COLUMN_COUNT_MISMATCH' };
  const [userRows, profileRows, appMemberships, allMemberships, h, v, allRoles] = parts.slice(0, 7).map(Number);
  return { ok: true, snapshot: { userRows, profileRows, appMemberships, allMemberships, HINADMIN: h, HINVENTAS: v, allRoles }, credentialFingerprint: parts[7] };
};

const before = await querySnapshot();
if (!before.ok || before.snapshot.userRows !== 1 || before.snapshot.profileRows !== 1 || before.snapshot.appMemberships !== 1 || before.snapshot.allMemberships !== 1 || before.snapshot.HINADMIN !== 1 || before.snapshot.HINVENTAS !== 0 || before.snapshot.allRoles !== 1) throw new Error(`FIXTURE_BASELINE_MISMATCH_${before.error ?? 'COUNTS'}`);
const baselineCredentialFingerprint = before.credentialFingerprint;
safe.checks.baseline = before.snapshot;
safe.state = 'RUNNING_UI';
await writeSafe();

let operation = null;
let confirmPayload = null;
let confirmBearer = null;
let confirmResponse = null;
let replayResult = null;
let statusResult = null;
let caughtError = null;

try {
  const allowedEndpoints = [
    `POST ${api}/open`, `POST ${api}/capture`, `POST ${api}/roles`, `POST ${api}/view`,
    `POST ${api}/confirm`, `POST ${api}/status`, `POST ${api}/cancel`,
    'POST /api/RAG-MarVirtual/chat', 'POST /api/RAG-MarVirtual/application-selector/v1/search',
  ];
  await runLocalQaCase({ alias: 'A-CHAT', allowedEndpoints }, async (page, session) => {
    safe.qaSession = { authentication: session.authentication, loginStatus: session.loginStatus, authorization: session.authorization, formHttpStatus: session.formHttpStatus };
    await page.setViewportSize({ width: 1440, height: 900 });
    page.on('response', async response => {
      try {
        const url = new URL(response.url());
        if (url.origin !== 'http://localhost:4200' || !url.pathname.toLowerCase().startsWith(`${api.toLowerCase()}/`)) return;
        const endpoint = url.pathname.slice(api.length + 1).toLowerCase();
        safe.events.push({ endpoint, http: response.status(), at: new Date().toISOString() });
        if (endpoint === 'open' && response.ok()) {
          const body = await response.json();
          operation = { operationId: body.operationId, conversationId: body.conversationId, viewId: body.viewId, revision: body.revision };
          if (!guid(operation.operationId) || !guid(operation.conversationId) || !guid(operation.viewId)) operation = null;
        }
        if (endpoint === 'confirm') {
          const body = await response.json();
          confirmResponse = { http: response.status(), status: body.status, resultUserId: body.resultUserId };
        }
      } catch { /* raw bodies are deliberately not retained */ }
    });
    page.on('request', request => {
      try {
        const url = new URL(request.url());
        if (url.pathname.toLowerCase() !== `${api}/confirm` || request.method() !== 'POST') return;
        const payload = request.postDataJSON();
        if (payload?.password === null && guid(payload?.operationId) && guid(payload?.conversationId) && guid(payload?.viewId) && Number.isInteger(payload?.revision)) {
          confirmPayload = { operationId: payload.operationId, conversationId: payload.conversationId, viewId: payload.viewId, revision: payload.revision, password: null };
          confirmBearer = request.headers()['authorization'] ?? null;
        }
      } catch { /* no raw request data is retained */ }
    });

    await page.goto('http://localhost:4200/administracion-accesos', { waitUntil: 'domcontentloaded' });
    await page.getByText('Asistente MarVirtualAI').waitFor({ timeout: 20000 });
    const input = page.locator('input[name="question"]');
    const send = async value => { await input.fill(value); await page.locator('form').last().getByRole('button').last().click(); };
    const waitPrompt = text => page.waitForFunction(expected => document.querySelector('input[name="question"]')?.getAttribute('placeholder') === expected, text, { timeout: 20000 });
    await send('Da de alta un usuario');
    await page.getByRole('heading', { name: 'Capturando usuario' }).waitFor({ timeout: 20000 });
    await waitPrompt('¿Cuál es el correo del usuario?');
    safe.stages.push('OPEN_UI');
    await send(email);
    await waitPrompt('¿A qué aplicación tendrá acceso? Escribe para buscar y selecciona una coincidencia.');
    safe.stages.push('EMAIL_EXISTING');
    await input.fill('HINEBA');
    await page.locator('form').last().getByRole('button').last().click();
    const appOption = page.getByRole('button', { name: /HINEBA.*\(HINEBA\)/u }).last();
    await appOption.waitFor({ timeout: 20000 });
    await appOption.click();
    const roles = page.getByRole('region', { name: 'Roles disponibles' });
    await roles.waitFor({ timeout: 20000 });
    const roleOption = roles.getByRole('button', { name: /^HINVENTAS(?:\s|$)/u }).first();
    await roleOption.waitFor({ timeout: 20000 });
    await roleOption.click();
    const review = page.getByRole('region', { name: 'Resumen del usuario' });
    await review.waitFor({ timeout: 20000 });
    const reviewText = await review.innerText();
    const prompt = await input.getAttribute('placeholder');
    safe.checks.review = {
      existingUser: reviewText.includes('cuenta existente; se reutilizará'),
      emailMatches: reviewText.includes(email),
      applicationMatches: reviewText.includes('HINEBA'),
      newRoleMatches: reviewText.includes('HINVENTAS'),
      previousRolePreservedInSummary: reviewText.includes('HINADMIN') || reviewText.includes('roles anteriores'),
      nameNotRequested: !reviewText.includes('Nombre:'),
      phoneNotRequested: !reviewText.includes('Teléfono:'),
      passwordNotRequested: !reviewText.includes('Contraseña:') && !/contraseña|nombre de la cuenta|teléfono de la cuenta/iu.test(prompt ?? ''),
    };
    safe.stages.push('REVIEW');
    if (!Object.values(safe.checks.review).every(Boolean)) throw new Error('EXISTING_ACCOUNT_REVIEW_MISMATCH');
    if (!operation) throw new Error('OPEN_CORRELATION_MISSING');

    const confirmPromise = page.waitForResponse(r => new URL(r.url()).pathname.toLowerCase() === `${api}/confirm` && r.request().method() === 'POST', { timeout: 30000 });
    await page.getByRole('button', { name: 'Guardar', exact: true }).click();
    await confirmPromise;
    if (!confirmResponse || confirmResponse.http !== 200 || confirmResponse.status !== 'COMMITTED' || confirmResponse.resultUserId !== userId) throw new Error('FIRST_CONFIRM_NOT_COMMITTED_FOR_FIXTURE');
    if (!confirmPayload || confirmPayload.password !== null || confirmPayload.operationId !== operation.operationId) throw new Error('CONFIRM_PAYLOAD_OR_CORRELATION_MISMATCH');
    safe.checks.confirm = { http: confirmResponse.http, status: confirmResponse.status, sameUser: confirmResponse.resultUserId === userId, passwordNull: confirmPayload.password === null, operationMatchesOpen: confirmPayload.operationId === operation.operationId };
    safe.correlations = { open: operation, confirm: confirmPayload };

    // Replay only via the same Angular API service and the exact captured action body.
    replayResult = await page.evaluate(async ({ operation, password }) => {
      const host = document.querySelector('app-access-admin-page');
      const component = host && window.ng?.getComponent?.(host);
      const apiService = component?.userRegistrationApi;
      if (!apiService?.confirm) return { available: false };
      const snapshot = { operationId: operation.operationId, conversationId: operation.conversationId, viewId: operation.viewId, revision: operation.revision };
      const result = await apiService.confirm(snapshot, password);
      return { available: true, status: result.status, resultUserId: result.resultUserId, operationId: result.operationId };
    }, { operation: confirmPayload, password: null });
    if (!replayResult?.available || replayResult.status !== 'COMMITTED' || replayResult.resultUserId !== userId || replayResult.operationId !== operation.operationId) throw new Error('ANGULAR_SERVICE_REPLAY_MISMATCH');
    safe.checks.replay = { via: 'UserRegistrationApiService.confirm/HttpClient', sameBody: true, http: 200, status: replayResult.status, sameUser: replayResult.resultUserId === userId, sameOperation: replayResult.operationId === operation.operationId };

    statusResult = await page.evaluate(async ({ operationId }) => {
      const host = document.querySelector('app-access-admin-page');
      const component = host && window.ng?.getComponent?.(host);
      const apiService = component?.userRegistrationApi;
      if (!apiService?.status) return { available: false };
      const result = await apiService.status(operationId);
      return { available: true, status: result.status, resultUserId: result.resultUserId, operationId: result.operationId };
    }, { operationId: operation.operationId });
    if (!statusResult?.available || statusResult.status !== 'COMMITTED' || statusResult.resultUserId !== userId || statusResult.operationId !== operation.operationId) throw new Error('STATUS_POST_REPLAY_MISMATCH');
    safe.checks.status = { via: 'UserRegistrationApiService.status/HttpClient', http: 200, status: statusResult.status, sameUser: statusResult.resultUserId === userId, sameOperation: statusResult.operationId === operation.operationId };
    safe.stages.push('COMMITTED_REPLAYED_STATUS');
  });
} catch (error) {
  caughtError = String(error?.message ?? error).replace(/[^A-Z0-9_:-]/giu, '_').slice(0, 160);
}

const after = await querySnapshot();
safe.sqlPostcheck = after.ok ? after.snapshot : { error: after.error };
safe.checks.credentialFingerprintUnchanged = after.ok && after.credentialFingerprint === baselineCredentialFingerprint;
safe.checks.profileUnchanged = after.ok && after.snapshot.profileRows === 1 && after.snapshot.userRows === 1 && after.snapshot.appMemberships === 1 && after.snapshot.allMemberships === 1;
safe.checks.rolesAfter = after.ok ? { HINADMIN: after.snapshot.HINADMIN, HINVENTAS: after.snapshot.HINVENTAS, allRoles: after.snapshot.allRoles } : null;
safe.error = caughtError;
safe.finishedAt = new Date().toISOString();
safe.state = safe.checks.confirm?.status === 'COMMITTED' && safe.checks.replay?.sameBody === true && safe.checks.status?.status === 'COMMITTED' && safe.checks.credentialFingerprintUnchanged === true && safe.checks.profileUnchanged === true && safe.sqlPostcheck?.HINADMIN === 1 && safe.sqlPostcheck?.HINVENTAS === 1 && safe.sqlPostcheck?.allRoles === 2 ? 'PASS_FOCAL_QA' : (safe.checks.confirm?.status === 'COMMITTED' ? 'PARTIAL_COMMITTED_CLEANUP_REQUIRED' : 'PARTIAL');
safe.credentialFingerprintUnchanged = safe.checks.credentialFingerprintUnchanged;
await mkdir(restricted, { recursive: true });
await writeFile(receiptPath, JSON.stringify(safe, null, 2) + '\n', { flag: 'wx' });
const bytes = await readFile(receiptPath);
console.log(JSON.stringify({ state: safe.state, stages: safe.stages, eventStatuses: safe.events.map(x => ({ endpoint: x.endpoint, http: x.http })), review: safe.checks.review, confirm: safe.checks.confirm, replay: safe.checks.replay, status: safe.checks.status, postcheck: safe.checks.rolesAfter, profileUnchanged: safe.checks.profileUnchanged, credentialFingerprintUnchanged: safe.checks.credentialFingerprintUnchanged, error: safe.error, evidence: receiptPath, sha256: createHash('sha256').update(bytes).digest('hex').toUpperCase() }));
