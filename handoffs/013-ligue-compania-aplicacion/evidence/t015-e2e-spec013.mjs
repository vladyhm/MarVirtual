import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const fixture = JSON.parse(await readFile(resolve(process.argv[2]), 'utf8'));
if (fixture.state !== 'READY' || fixture.caseId !== 'TP-013-01') throw new Error('FIXTURE_NOT_READY');
const attempt = process.env.SPEC013_ATTEMPT ?? '02';
const producer = process.env.SPEC013_PRODUCER ?? 'Development';
const reportPrefix = producer === 'Tester' ? 'T016-tester-e2e' : 'T015-e2e';
const reportPath = resolve(here, `${reportPrefix}-${fixture.companyCode}-attempt${attempt}.json`);
const screenshotDir = resolve(here, 'screenshots');
await mkdir(screenshotDir, { recursive:true });
const allowedEndpoints = [
  'GET /api/RAG-MarVirtual/catalog/summary',
  'POST /api/RAG-MarVirtual/conversations/list',
  'POST /api/RAG-MarVirtual/conversations/open',
  'POST /api/RAG-MarVirtual/chat',
  'POST /api/RAG-MarVirtual/context/clear',
  'POST /api/RAG-MarVirtual/company-application-link/v1/companies/search',
  'POST /api/RAG-MarVirtual/company-application-link/v1/applications/search',
  'POST /api/RAG-MarVirtual/company-application-link/v1/status',
  'POST /api/RAG-MarVirtual/company-application-link/v1/save',
];
let stage = 'SESSION';
const observations = { caseId:'TP-013-01', producer, state:'NOT_RUN', companyCode:fixture.companyCode, applicationCode:fixture.applicationCode, linkResponses:[], statusPayloadMatchesFixture:false, savePayloadMatchesFixture:false };
try {
  const session = await runLocalQaCase({ alias:'A-CHAT', allowedEndpoints }, async (page) => {
    const responses = [];
    let statusPayloadMatchesFixture = false;
    let savePayloadMatchesFixture = false;
    page.on('response', async (response) => {
      const url = new URL(response.url());
      if (url.origin === 'http://localhost:4200' && url.pathname.includes('/company-application-link/v1/')) {
        responses.push({ method:response.request().method(), path:url.pathname, http:response.status() });
      }
    });
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (url.origin !== 'http://localhost:4200' || request.method() !== 'POST') return;
      if (!url.pathname.endsWith('/company-application-link/v1/status') && !url.pathname.endsWith('/company-application-link/v1/save')) return;
      try {
        const body = JSON.parse(request.postData() ?? '{}');
        const matches = body.companyId?.toLowerCase() === fixture.companyId.toLowerCase() && body.applicationId?.toLowerCase() === fixture.applicationId.toLowerCase();
        if (url.pathname.endsWith('/status')) statusPayloadMatchesFixture = matches;
        if (url.pathname.endsWith('/save')) savePayloadMatchesFixture = matches;
      } catch { /* Record only whether the request carried the two expected fixture IDs. */ }
    });
    stage = 'OPEN_ACCESS_ADMIN';
    await page.goto('http://localhost:4200/administracion-accesos', { waitUntil:'domcontentloaded' });
    await page.getByRole('heading', { name:'Asistente para acceso a los sistemas' }).waitFor();
    const send = async (text) => {
      stage = 'CHAT_SEARCH';
      const input = page.getByRole('textbox', { name:'Consulta para el asistente' });
      await input.fill(text);
      await page.getByRole('button', { name:'Enviar consulta' }).click();
      await page.waitForLoadState('networkidle', { timeout:10000 }).catch(() => undefined);
    };
    stage = 'SELECT_COMPANY';
    await send('enlista las compañías');
    const companyReference = page.locator('[data-selectable-entity="COMPANY"]').filter({ hasText:fixture.companyName }).last();
    await companyReference.waitFor({ state:'visible', timeout:20000 });
    await companyReference.click();
    const selectedCompany = page.locator('[data-clipboard-box="COMPANY"]');
    await selectedCompany.waitFor({ state:'visible' });
    observations.topCompanyReferenceIdMatchedCatalog = (await selectedCompany.getAttribute('data-entity-id'))?.toLowerCase() === fixture.companyId.toLowerCase();

    stage = 'SELECT_APPLICATION';
    await send('enlista las aplicaciones');
    const applicationReference = page.locator('[data-selectable-entity="APPLICATION"]').filter({ hasText:fixture.applicationName }).last();
    await applicationReference.waitFor({ state:'visible', timeout:20000 });
    await applicationReference.click();
    const selectedApplication = page.locator('[data-clipboard-box="APPLICATION"]');
    await selectedApplication.waitFor({ state:'visible' });
    observations.topApplicationReferenceIdMatchedCatalog = (await selectedApplication.getAttribute('data-entity-id'))?.toLowerCase() === fixture.applicationId.toLowerCase();

    stage = 'START_LINK';
    await page.getByRole('button', { name:'Vincular compañía con aplicación' }).click();
    await page.getByRole('heading', { name:'Capturando vínculo' }).waitFor();
    await page.getByRole('region', { name:'Resumen del vínculo' }).waitFor();
    await page.getByRole('button', { name:'Guardar', exact:true }).waitFor({ state:'visible' });
    if (!statusPayloadMatchesFixture) throw new Error('STATUS_DID_NOT_USE_CANONICAL_FIXTURE_IDS');
    const review = await page.getByRole('region', { name:'Resumen del vínculo' }).innerText();
    if (!review.includes(fixture.companyName) || !review.includes(fixture.applicationName)) throw new Error('REVIEW_CONTENT_MISMATCH');
    await page.screenshot({ path:resolve(screenshotDir, `T015-${fixture.companyCode}-attempt${attempt}-review.png`), fullPage:false });

    stage = 'SAVE_ONCE';
    await page.getByRole('button', { name:'Guardar', exact:true }).click();
    const successText = page.getByText(`Vínculo creado: ${fixture.companyName} (${fixture.companyCode}) con ${fixture.applicationName} (${fixture.applicationCode}).`, { exact:true });
    await successText.waitFor({ timeout:20000 });
    observations.successAlert = await page.getByRole('alert').evaluate((element) => {
      const style = getComputedStyle(element);
      return { className:element.className, backgroundColor:style.backgroundColor, color:style.color, text:element.innerText };
    });
    if (!observations.successAlert.className.includes('alert-success')) throw new Error('SUCCESS_ALERT_STYLE_MISMATCH');
    await page.screenshot({ path:resolve(screenshotDir, `T015-${fixture.companyCode}-attempt${attempt}-success.png`), fullPage:false });
    observations.linkResponses = responses;
    observations.statusPayloadMatchesFixture = statusPayloadMatchesFixture;
    observations.savePayloadMatchesFixture = savePayloadMatchesFixture;
    const saveResponse = responses.findLast((item) => item.method === 'POST' && item.path.endsWith('/save'));
    if (!saveResponse || saveResponse.http !== 201) throw new Error('SAVE_HTTP_NOT_CREATED');
    if (!savePayloadMatchesFixture) throw new Error('SAVE_DID_NOT_USE_CANONICAL_FIXTURE_IDS');
    observations.state = producer === 'Tester' ? 'PASS_QA_FOCAL' : 'PASS_DEV';
    observations.visibleSuccess = true;
    observations.saveHttp = saveResponse.http;
    observations.statusHttp = responses.find((item) => item.path.endsWith('/status'))?.http ?? null;
    return { routePath:new URL(page.url()).pathname, observations };
  });
  observations.sessionAuthentication = session.authentication;
  observations.sessionAuthorization = session.authorization;
  observations.sessionCleanup = session.cleanup;
} catch (error) {
  observations.state = producer === 'Tester' ? 'FAIL_QA' : 'FAIL_DEV';
  observations.failureStage = stage;
  observations.failureCode = String(error?.message ?? 'E2E_FAILED').replace(/[^A-Z0-9_:-]/gi, '_').slice(0,100);
}
observations.completedAt = new Date().toISOString();
await writeFile(reportPath, `${JSON.stringify(observations, null, 2)}\n`, { flag:'wx' });
console.log(JSON.stringify({ state:observations.state, caseId:observations.caseId, stage:observations.failureStage ?? 'COMPLETE', statusHttp:observations.statusHttp ?? null, saveHttp:observations.saveHttp ?? null, visibleSuccess:observations.visibleSuccess ?? false, successAlert:observations.successAlert?.className ?? null, reportPath }));
if (observations.state !== (producer === 'Tester' ? 'PASS_QA_FOCAL' : 'PASS_DEV')) process.exitCode = 1;
