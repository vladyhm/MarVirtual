import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const fixture = JSON.parse(await readFile(resolve(process.argv[2]), 'utf8'));
if (fixture.state !== 'READY' || fixture.caseId !== 'TP-013-01') throw new Error('FIXTURE_NOT_READY');
const reportPath = resolve(here, `T017-active-${fixture.companyCode}.json`);
const allowedEndpoints = [
  'GET /api/RAG-MarVirtual/catalog/summary',
  'POST /api/RAG-MarVirtual/conversations/list',
  'POST /api/RAG-MarVirtual/conversations/open',
  'POST /api/RAG-MarVirtual/chat',
  'POST /api/RAG-MarVirtual/context/clear',
  'POST /api/RAG-MarVirtual/company-application-link/v1/companies/search',
  'POST /api/RAG-MarVirtual/company-application-link/v1/applications/search',
  'POST /api/RAG-MarVirtual/company-application-link/v1/status',
];
const result = { caseId:'TP-013-03', producer:'Development', state:'NOT_RUN', companyCode:fixture.companyCode, applicationCode:fixture.applicationCode, statusPayloadMatchesFixture:false, saveRequests:0 };
let stage = 'SESSION';
try {
  const session = await runLocalQaCase({ alias:'A-CHAT', allowedEndpoints }, async (page) => {
    let statusPayloadMatchesFixture = false;
    let statusHttp = null;
    let state = null;
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (!url.pathname.endsWith('/company-application-link/v1/status')) return;
      try {
        const body = JSON.parse(request.postData() ?? '{}');
        statusPayloadMatchesFixture = body.companyId?.toLowerCase() === fixture.companyId.toLowerCase() && body.applicationId?.toLowerCase() === fixture.applicationId.toLowerCase();
      } catch { /* Keep only the correlation boolean. */ }
    });
    page.on('response', async (response) => {
      const url = new URL(response.url());
      if (!url.pathname.endsWith('/company-application-link/v1/status')) return;
      statusHttp = response.status();
      try { state = (await response.json())?.state ?? null; } catch { state = null; }
    });
    await page.goto('http://localhost:4200/administracion-accesos', { waitUntil:'domcontentloaded' });
    await page.getByRole('heading', { name:'Asistente para acceso a los sistemas' }).waitFor();
    const send = async (text) => {
      const input = page.getByRole('textbox', { name:'Consulta para el asistente' });
      await input.fill(text);
      await page.getByRole('button', { name:'Enviar consulta' }).click();
      await page.waitForLoadState('networkidle', { timeout:10000 }).catch(() => undefined);
    };
    stage = 'SELECT_COMPANY';
    await send('enlista las compañías');
    const company = page.locator('[data-selectable-entity="COMPANY"]').filter({ hasText:fixture.companyName }).last();
    await company.waitFor({ state:'visible', timeout:20000 });
    await company.click();
    await page.locator('[data-clipboard-box="COMPANY"]').waitFor({ state:'visible' });
    stage = 'SELECT_APPLICATION';
    await send('enlista las aplicaciones');
    const application = page.locator('[data-selectable-entity="APPLICATION"]').filter({ hasText:fixture.applicationName }).last();
    await application.waitFor({ state:'visible', timeout:20000 });
    await application.click();
    await page.locator('[data-clipboard-box="APPLICATION"]').waitFor({ state:'visible' });
    stage = 'CHECK_EXISTING_LINK';
    await page.getByRole('button', { name:'Vincular compañía con aplicación' }).click();
    await page.getByRole('heading', { name:'Capturando vínculo' }).waitFor();
    const review = page.getByRole('region', { name:'Resumen del vínculo' });
    await review.waitFor();
    await page.getByText('Esta relación ya está activa; no se insertó otra.', { exact:true }).waitFor({ timeout:20000 });
    const saveVisible = await review.getByRole('button', { name:'Guardar', exact:true }).count();
    if (!statusPayloadMatchesFixture || statusHttp !== 200 || state !== 'ACTIVE' || saveVisible !== 0) throw new Error('ACTIVE_LINK_NOT_BLOCKED');
    await page.screenshot({ path:resolve(here, 'screenshots', `T017-${fixture.companyCode}-active.png`), fullPage:false });
    result.state = 'PASS_DEV';
    result.statusPayloadMatchesFixture = statusPayloadMatchesFixture;
    result.statusHttp = statusHttp;
    result.statusState = state;
    result.saveButtonVisible = saveVisible > 0;
    return { routePath:new URL(page.url()).pathname };
  });
  result.sessionAuthentication = session.authentication;
  result.sessionAuthorization = session.authorization;
  result.sessionCleanup = session.cleanup;
} catch (error) {
  result.state = 'FAIL_DEV';
  result.failureStage = stage;
  result.failureCode = String(error?.message ?? 'E2E_FAILED').replace(/[^A-Z0-9_:-]/gi, '_').slice(0,100);
}
result.completedAt = new Date().toISOString();
await mkdir(dirname(reportPath), { recursive:true });
await writeFile(reportPath, `${JSON.stringify(result, null, 2)}\n`, { flag:'wx' });
console.log(JSON.stringify({ state:result.state, caseId:result.caseId, stage:result.failureStage ?? 'COMPLETE', statusHttp:result.statusHttp ?? null, statusState:result.statusState ?? null, reportPath }));
if (result.state !== 'PASS_DEV') process.exitCode = 1;
