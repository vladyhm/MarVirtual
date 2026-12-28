import { randomBytes, randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const evidencePath = resolve('handoffs/012-alta-usuario-guiada/evidence/T021-e2e-final-result.json');
const email = `spec012-${randomUUID().replaceAll('-', '')}@example.invalid`;
const password = `${randomBytes(18).toString('base64url')}A1!`;
const applicationCode = 'HINEBA';
const expectedScreen = 'ConsultaCatalogo';
const unrelatedScreen = 'CatalogoFamilias';
const base = '/api/RAG-MarVirtual/user-registration/v1';
const safe = { schemaVersion: 1, caseId: 'TP-012-01', state: 'RUNNING', candidateSha256: '36E432979E081517BB2C450C87F3FF8A00906CD4FD3B8CCBC5D54BBAA4BEA9C8', statuses: [], account: { email, userId: null }, applicationCode, roleName: 'HINVENTAS', expectedScreen, unrelatedScreen, passwordInTranscript: null, applicationLoginStatus: null, myScreensStatus: null, screenCodes: [], expectedScreenVisible: null, unrelatedScreenVisible: null, logoutStatus: null, cleanup: 'PENDING' };
let stage = 'SESSION_SETUP';
const guid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
const record = (endpoint, status) => safe.statuses.push({ endpoint, status });

try {
  await runLocalQaCase({ alias: 'A-CHAT', allowedEndpoints: [
    `POST ${base}/open`, `POST ${base}/capture`, `POST ${base}/roles`, `POST ${base}/view`,
    `POST ${base}/confirm`, `POST ${base}/status`, `POST ${base}/cancel`,
    'POST /api/RAG-MarVirtual/application-selector/v1/search', 'POST /api/Auth/login',
    'GET /api/Auth/my-screens', 'POST /api/Auth/logout',
  ] }, async page => {
    stage = 'OPEN_ADMIN';
    const operation = { operationId: null, conversationId: null, viewId: null, resultUserId: null, confirmState: null };
    page.on('response', async response => {
      const path = new URL(response.url()).pathname.toLowerCase();
      const method = response.request().method();
      if (!path.startsWith(`${base.toLowerCase()}/`)) return;
      record(path.slice(base.length + 1), response.status());
      try {
        const body = await response.json();
        if (path.endsWith('/open') && guid(body?.operationId)) {
          operation.operationId = body.operationId;
          operation.conversationId = guid(body?.conversationId) ? body.conversationId : null;
          operation.viewId = guid(body?.viewId) ? body.viewId : null;
          safe.correlation = { operationId: operation.operationId, conversationId: operation.conversationId, viewId: operation.viewId };
        }
        if (path.endsWith('/confirm')) {
          operation.confirmState = ['PENDING','COMMITTED','CANCELLED','EXPIRED'].includes(body?.status) ? body.status : 'UNKNOWN';
          operation.resultUserId = guid(body?.resultUserId) ? body.resultUserId : null;
        }
      } catch { /* solo metadatos permitidos */ }
    });

    try {
    await page.goto('http://localhost:4200/administracion-accesos', { waitUntil: 'domcontentloaded' });
    const input = page.locator('input[name="question"]');
    const send = async value => {
      await input.fill(value);
      await page.locator('form').last().getByRole('button').last().click();
    };
    const waitPrompt = async text => page.waitForFunction(expected => {
      const node = document.querySelector('input[name="question"]');
      return node?.getAttribute('placeholder') === expected;
    }, text, { timeout: 20000 });

    await page.getByText('Asistente MarVirtualAI').waitFor({ timeout: 20000 });
    stage = 'OPEN_REGISTRATION';
    await send('Da de alta un usuario');
    await page.getByRole('heading', { name: 'Capturando usuario' }).waitFor();
    await waitPrompt('¿Cuál es el correo del usuario?');
    stage = 'CAPTURE_EMAIL';
    await send(email);
    await waitPrompt('¿A qué aplicación tendrá acceso? Escribe para buscar y selecciona una coincidencia.');
    stage = 'SEARCH_APPLICATION';
    await send(applicationCode);
    const appButton = page.getByRole('button', { name: /HINEBA.*\(HINEBA\)/ }).last();
    await appButton.waitFor({ timeout: 20000 });
    await appButton.click();
    stage = 'SELECT_ROLE';
    const roleButton = page.getByRole('button', { name: /HINVENTAS.*pantallas activas/i });
    await roleButton.waitFor({ timeout: 20000 });
    await roleButton.click();
    stage = 'CAPTURE_NAME_PHONE';
    await waitPrompt('¿Cuál es el nombre de la cuenta nueva?');
    await send('SPEC012 Synthetic Driver');
    await waitPrompt('¿Cuál es el teléfono de la cuenta nueva?');
    await send('5550102012');
    await page.getByRole('region', { name: 'Resumen del usuario' }).waitFor();
    stage = 'CAPTURE_PASSWORD';
    await page.locator('input[name="question"][type="password"]').waitFor({ timeout: 20000 });
    safe.passwordPrompt = await input.getAttribute('placeholder');
    const inputType = await input.getAttribute('type');
    await send(password);
    await page.getByText(/Contraseña capturada de forma segura\./).waitFor();
    safe.passwordInTranscript = (await page.locator('body').innerText()).includes(password);
    const reviewText = await page.getByRole('region', { name: 'Resumen del usuario' }).innerText();
    safe.review = {
      newAccount: reviewText.includes('cuenta nueva'),
      emailMatches: reviewText.includes(email),
      applicationMatches: reviewText.includes('HINEBA'),
      roleMatches: reviewText.includes('HINVENTAS'),
      assignedScreenMatches: reviewText.includes(expectedScreen),
      inputType,
    };
    const confirmResponse = page.waitForResponse(response => new URL(response.url()).pathname.toLowerCase() === `${base}/confirm` && response.request().method() === 'POST', { timeout: 30000 }).catch(() => null);
    await page.getByRole('button', { name: 'Guardar', exact: true }).click();
    stage = 'CONFIRM';
    const confirmation = await confirmResponse;
    if (confirmation && !operation.confirmState) {
      try {
        const body = await confirmation.json();
        operation.confirmState = ['PENDING','COMMITTED','CANCELLED','EXPIRED'].includes(body?.status) ? body.status : 'UNKNOWN';
        operation.resultUserId = guid(body?.resultUserId) ? body.resultUserId : null;
      } catch { /* sanitized */ }
    }
    if (operation.confirmState !== 'COMMITTED') {
      const recovery = page.getByRole('button', { name: 'Verificar estado del guardado' });
      if (await recovery.isVisible().catch(() => false)) {
        const statusResponse = page.waitForResponse(response => new URL(response.url()).pathname.toLowerCase() === `${base}/status` && response.request().method() === 'POST', { timeout: 20000 }).catch(() => null);
        await recovery.click();
        const observed = await statusResponse;
        record('status-recovery', observed?.status() ?? 0);
        if (observed) {
          try { const body = await observed.json(); operation.confirmState = ['PENDING','COMMITTED','CANCELLED','EXPIRED'].includes(body?.status) ? body.status : 'UNKNOWN'; operation.resultUserId = guid(body?.resultUserId) ? body.resultUserId : null; } catch { /* sanitized */ }
        }
      }
    }
    safe.confirmState = operation.confirmState;
    safe.account.userId = operation.resultUserId;
    safe.operationId = operation.operationId;
    if (operation.confirmState !== 'COMMITTED' || !operation.resultUserId) throw new Error('CONFIRM_NOT_COMMITTED');
    await page.getByText('Usuario registrado y acceso concedido.', { exact: true }).waitFor({ timeout: 20000 });
    stage = 'APPLICATION_LOGIN';

    // Inicia una sesión HINEBA con la cuenta sintética en memoria y consulta el
    // catálogo de pantallas del token. No devuelve ni conserva tokens/contraseña.
    const auth = await page.evaluate(async ({ userName, secret, applicationCode }) => {
      let accessToken = '';
      let refreshToken = '';
      const login = await fetch('/api/Auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userName, password: secret, applicationCode }),
        cache: 'no-store', redirect: 'manual',
      });
      let payload = null;
      try { payload = await login.json(); } catch { /* status only */ }
      accessToken = typeof payload?.accessToken === 'string' ? payload.accessToken : typeof payload?.token === 'string' ? payload.token : '';
      refreshToken = typeof payload?.refreshToken === 'string' ? payload.refreshToken : '';
      let screensStatus = null;
      let screenCodes = [];
      if (login.status === 200 && accessToken) {
        const screens = await fetch('/api/Auth/my-screens', { headers: { Authorization: `Bearer ${accessToken}` }, cache: 'no-store' });
        screensStatus = screens.status;
        if (screens.status === 200) {
          try {
            const result = await screens.json();
            screenCodes = Array.isArray(result?.screens) ? result.screens.map(item => item?.code ?? item?.Code ?? item?.screenCode ?? item?.ScreenCode).filter(code => typeof code === 'string') : [];
          } catch { /* no response bodies are retained */ }
        }
      }
      let logoutStatus = null;
      if (login.status === 200 && refreshToken) {
        const logout = await fetch('/api/Auth/logout', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken, applicationCode }), cache: 'no-store', redirect: 'manual',
        });
        logoutStatus = logout.status;
      }
      accessToken = ''; refreshToken = ''; payload = null;
      return { loginStatus: login.status, screensStatus, screenCodes, logoutStatus };
    }, { userName: email, secret: password, applicationCode });
    safe.applicationLoginStatus = auth.loginStatus;
    safe.myScreensStatus = auth.screensStatus;
    safe.screenCodes = auth.screenCodes;
    safe.expectedScreenVisible = auth.screenCodes.includes(expectedScreen);
    safe.unrelatedScreenVisible = auth.screenCodes.includes(unrelatedScreen);
    safe.logoutStatus = auth.logoutStatus;
    stage = 'E2E_COMPLETE';
    } catch (error) {
      safe.stage = stage;
      safe.error = /^[A-Z0-9_]{1,80}$/.test(String(error?.message ?? '')) ? String(error.message) : 'SANITIZED_E2E_FAILURE';
      safe.correlation = operation.operationId ? { operationId: operation.operationId, conversationId: operation.conversationId, viewId: operation.viewId } : null;
      if (operation.operationId && operation.confirmState !== 'COMMITTED') {
        const cancel = page.getByRole('button', { name: 'Cancelar', exact: true });
        if (await cancel.isVisible().catch(() => false)) {
          const cancelResponse = page.waitForResponse(response => new URL(response.url()).pathname.toLowerCase() === `${base}/cancel` && response.request().method() === 'POST', { timeout: 15000 }).catch(() => null);
          await cancel.click().catch(() => undefined);
          const response = await cancelResponse;
          safe.interruptedCancelHttp = response?.status() ?? null;
          if (response?.status() === 200) {
            try { const body = await response.json(); safe.interruptedCancelState = ['CANCELLED','COMMITTED','EXPIRED','PENDING'].includes(body?.status) ? body.status : 'UNKNOWN'; } catch { safe.interruptedCancelState = 'UNKNOWN'; }
          }
        }
      }
      throw error;
    }
  });

  safe.state = safe.confirmState === 'COMMITTED' && safe.applicationLoginStatus === 200 && safe.myScreensStatus === 200 && safe.expectedScreenVisible && !safe.unrelatedScreenVisible && safe.passwordInTranscript === false && safe.review?.newAccount && safe.review?.emailMatches && safe.review?.applicationMatches && safe.review?.roleMatches && safe.review?.assignedScreenMatches && safe.review?.inputType === 'password' ? 'PASS_FOCAL_DEV' : 'PARTIAL';
  safe.cleanup = 'REQUIRES_EXACT_SQL_CLEANUP';
} catch (error) {
  safe.state = 'PARTIAL';
  safe.error = /^[A-Z0-9_]{1,80}$/.test(String(error?.message ?? '')) ? String(error.message) : 'SANITIZED_E2E_FAILURE';
  safe.stage = stage;
  safe.cleanup = safe.confirmState === 'COMMITTED' ? 'REQUIRES_EXACT_SQL_CLEANUP' : 'NO_CONFIRMED_ACCOUNT';
} finally {
  // Exclude password by construction; synthetic email and opaque correlation are retained locally.
  await writeFile(evidencePath, `${JSON.stringify(safe, null, 2)}\n`, { flag: 'wx' });
  password.replace(/./g, '\0');
}
console.log(JSON.stringify({ state: safe.state, loginStatus: safe.applicationLoginStatus, myScreensStatus: safe.myScreensStatus, expectedScreenVisible: safe.expectedScreenVisible, unrelatedScreenVisible: safe.unrelatedScreenVisible, passwordInTranscript: safe.passwordInTranscript, userIdPresent: Boolean(safe.account.userId), logoutStatus: safe.logoutStatus, evidencePath }));
