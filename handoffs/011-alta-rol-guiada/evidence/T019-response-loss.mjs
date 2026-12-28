import { writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const evidenceDir = resolve(root, 'handoffs/011-alta-rol-guiada/evidence');
const roleName = process.env.SPEC011_ROLE_NAME ?? 'SPEC011QA_ROLE_20261212_R3_LOST';
const applicationId = 'A22F433E-F36B-1410-89C6-007ABD9C3A9B';
const requests = [];
const responseTasks = [];
const statusResponses = [];
let upstreamConfirmStatus = null;
let upstreamConfirmOperationId = null;
let upstreamResultRoleId = null;
let statusOperationId = null;
const allowedEndpoints = [
  'POST /api/RAG-MarVirtual/application-selector/v1/search',
  'POST /api/RAG-MarVirtual/role-registration/v1/open',
  'POST /api/RAG-MarVirtual/role-registration/v1/view',
  'POST /api/RAG-MarVirtual/role-registration/v1/capture',
  'POST /api/RAG-MarVirtual/role-registration/v1/confirm',
  'POST /api/RAG-MarVirtual/role-registration/v1/status',
  'POST /api/RAG-MarVirtual/role-registration/v1/cancel',
];

const result = await runLocalQaCase({ alias: 'A-CHAT', allowedEndpoints }, async (page, session) => {
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.pathname.toLowerCase().includes('/role-registration/v1/')) {
      const action = url.pathname.split('/').at(-1);
      requests.push({ method: request.method(), path: url.pathname, action });
      if (action === 'status') {
        try { statusOperationId = request.postDataJSON()?.operationId ?? null; } catch { statusOperationId = null; }
      }
    }
  });
  page.on('response', response => {
    const url = new URL(response.url());
    if (url.pathname.toLowerCase().endsWith('/role-registration/v1/status')) statusResponses.push(response.status());
    if (url.pathname.toLowerCase().endsWith('/role-registration/v1/confirm')) {
      responseTasks.push((async () => {
        const row = { status: response.status(), operationId: null, resultRoleId: null };
        if (response.status() === 200) {
          try {
            const payload = await response.json();
            row.operationId = typeof payload?.operationId === 'string' ? payload.operationId : null;
            row.resultRoleId = Number.isSafeInteger(payload?.resultRoleId) ? payload.resultRoleId : null;
          } catch { /* keep only the status */ }
        }
        return row;
      })());
    }
  });

  await page.goto('http://localhost:4200/administracion-accesos', { waitUntil: 'domcontentloaded', timeout: 20000 });
  await page.route('**/api/RAG-MarVirtual/role-registration/v1/confirm', async route => {
    const upstream = await route.fetch();
    upstreamConfirmStatus = upstream.status();
    try {
      const payload = await upstream.json();
      upstreamConfirmOperationId = typeof payload?.operationId === 'string' ? payload.operationId : null;
      upstreamResultRoleId = Number.isSafeInteger(payload?.resultRoleId) ? payload.resultRoleId : null;
    } catch { /* store no response body */ }
    await route.abort('failed'); // server commits, but the browser intentionally loses the response
  });
  await page.getByRole('button', { name: 'Dar de alta un rol' }).click();
  const input = page.locator('.ai-main-card input[name="question"]');
  await page.locator('input[name="question"][placeholder="¿En qué aplicación? Escribe para buscar y selecciona una coincidencia."]').waitFor({ state: 'visible', timeout: 20000 });
  await input.fill('1111');
  await page.locator('.ai-main-card button[type="submit"]').click();
  await page.getByRole('complementary', { name: 'Captura de rol' }).getByText('¿Cuál es el nombre del rol?', { exact: true }).first().waitFor({ state: 'visible', timeout: 15000 });
  await input.fill(roleName);
  await page.locator('.ai-main-card button[type="submit"]').click();
  await page.getByRole('complementary', { name: 'Captura de rol' }).getByText('¿Qué descripción tendrá? (Opcional)', { exact: true }).first().waitFor({ state: 'visible', timeout: 15000 });
  await input.fill('Rol sintético para verificar alta guiada SPEC011.');
  await page.locator('.ai-main-card button[type="submit"]').click();
  const summary = page.locator('section[aria-label="Resumen del rol"]');
  await summary.waitFor({ state: 'visible', timeout: 15000 });
  const summaryText = (await summary.innerText()).replace(/\s+/gu, ' ').trim();
  if (!summaryText.includes('11 (1111)') || !summaryText.includes(roleName) || !summaryText.includes('Rol sintético para verificar alta guiada SPEC011.')) {
    throw new Error('SUMMARY_ASSERTION_FAILED');
  }
  await summary.getByRole('button', { name: 'Guardar' }).click();
  // Confirm's server response is intentionally lost. Recover only with status on the same operation.
  const verify = page.getByRole('button', { name: 'Verificar estado del guardado' });
  await verify.waitFor({ state: 'visible', timeout: 15000 });
  await verify.click();
  await page.getByText(`Rol ${roleName} registrado.`, { exact: true }).waitFor({ state: 'visible', timeout: 20000 });
  const confirm = { upstreamStatus: upstreamConfirmStatus, responseDeliveredToBrowser: false, resultRoleId: upstreamResultRoleId };
  if (upstreamConfirmStatus !== 200 || statusResponses.length !== 1 || statusResponses[0] !== 200 || requests.filter(item => item.action === 'confirm').length !== 1 || !upstreamConfirmOperationId || statusOperationId !== upstreamConfirmOperationId) throw new Error('STATUS_RECOVERY_ASSERTION_FAILED');
  await page.screenshot({ path: resolve(evidenceDir, 'T019-response-loss.png'), fullPage: false });
  return {
    qaSession: session,
    application: { applicationId, name: '11', code: '1111' },
    roleName,
    summaryText,
    confirm,
    roleRegistrationRequests: requests,
    statusRecovery: { statusHttp: statusResponses[0], sameOperation: statusOperationId === upstreamConfirmOperationId, confirmRequests: requests.filter(item => item.action === 'confirm').length },
  };
});

const safe = {
  dateUtc: new Date().toISOString(),
  caseId: 'AC-011-01',
  candidateSha256: '1020A11528F0B41D9570D1E0AEC93125A625D6160969D4D5AB9E2C6169B1E93D',
  application: result.application,
  roleName: result.roleName,
  summaryMatched: true,
  confirm: result.confirm,
  roleRegistrationRequests: result.roleRegistrationRequests.map(({ method, action }) => ({ method, action })),
  statusRecovery: result.statusRecovery,
  loginStatus: result.qaSession.loginStatus,
  authentication: result.qaSession.authentication,
  cleanup: result.qaSession.cleanup,
};
await writeFile(resolve(evidenceDir, 'T019-response-loss.json'), `${JSON.stringify(safe, null, 2)}\n`, { flag: 'wx' });
process.stdout.write(`T019_RECOVERY=PASS LOGIN=${safe.loginStatus} CONFIRM_UPSTREAM=${safe.confirm.upstreamStatus} STATUS=${safe.statusRecovery.statusHttp} SAME_OPERATION=${safe.statusRecovery.sameOperation} CONFIRM_POSTS=${safe.statusRecovery.confirmRequests} ROLE_ID=${safe.confirm.resultRoleId ?? 'NONE'} CLEANUP_CONTEXT=${safe.cleanup.contextClearStatus} LOGOUT=${safe.cleanup.logoutStatus} BROWSER_CLOSED=${safe.cleanup.browserClosed}\n`);

