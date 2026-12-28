import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const fixture = JSON.parse(await readFile(resolve(process.argv[2]), 'utf8'));
if (fixture.state !== 'READY' || fixture.caseId !== 'TP-013-01') throw new Error('FIXTURE_NOT_READY');
const attempt = process.env.SPEC013_ATTEMPT ?? '01';
const reportPath = resolve(here, `T018-partial-${fixture.companyCode}-attempt${attempt}.json`);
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
const result = { caseId:'TP-013-02', producer:'Tester', state:'NOT_RUN', companyCode:fixture.companyCode, applicationCode:fixture.applicationCode, captureRagRequests:0, saveRequests:0 };
let stage = 'SESSION';
try {
  const session = await runLocalQaCase({ alias:'A-CHAT', allowedEndpoints }, async (page) => {
    let inCapture = false;
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (inCapture && url.pathname === '/api/RAG-MarVirtual/chat') result.captureRagRequests++;
      if (url.pathname.endsWith('/company-application-link/v1/save')) result.saveRequests++;
    });
    await page.goto('http://localhost:4200/administracion-accesos', { waitUntil:'domcontentloaded' });
    await page.getByRole('heading', { name:'Asistente para acceso a los sistemas' }).waitFor();
    const sendChat = async (text) => {
      const input = page.getByRole('textbox', { name:'Consulta para el asistente' });
      await input.fill(text);
      await page.getByRole('button', { name:'Enviar consulta' }).click();
      await page.waitForLoadState('networkidle', { timeout:10000 }).catch(() => undefined);
    };
    stage = 'SELECT_ONLY_COMPANY';
    await sendChat('enlista las compañías');
    const company = page.locator('[data-selectable-entity="COMPANY"]').filter({ hasText:fixture.companyName }).last();
    await company.waitFor({ state:'visible', timeout:20000 });
    await company.click();
    await page.locator('[data-clipboard-box="COMPANY"]').waitFor({ state:'visible' });
    if (await page.locator('[data-clipboard-box="APPLICATION"]').count() !== 0) throw new Error('APPLICATION_SHOULD_BE_UNSELECTED');
    const chatBeforeCapture = await page.locator('[data-chat-message]').count().catch(() => null);
    stage = 'OPEN_AND_ASK_ONLY_APPLICATION';
    inCapture = true;
    await page.getByRole('button', { name:'Vincular compañía con aplicación' }).click();
    await page.getByRole('heading', { name:'Capturando vínculo' }).waitFor();
    await page.getByPlaceholder('¿Seleccione la aplicación? Escribe para buscar y elige una coincidencia.').waitFor();
    if (await page.getByText('¿Seleccione la compañía?', { exact:true }).count() !== 0) throw new Error('REASKED_COMPANY');
    stage = 'SEARCH_APPLICATION_IN_CAPTURE';
    const input = page.locator('input[name="question"]');
    await input.fill(fixture.applicationName);
    await page.getByRole('button', { name:'Enviar consulta' }).click();
    const candidate = page.getByRole('button', { name:`${fixture.applicationName} (${fixture.applicationCode})`, exact:true });
    await candidate.waitFor({ state:'visible', timeout:20000 });
    await candidate.click();
    await page.getByRole('region', { name:'Resumen del vínculo' }).waitFor();
    await page.getByRole('button', { name:'Guardar', exact:true }).waitFor({ state:'visible' });
    if (result.captureRagRequests !== 0 || result.saveRequests !== 0) throw new Error('CAPTURE_SENT_TO_GENERAL_CHAT_OR_SAVED');
    result.state = 'PASS_QA_FOCAL';
    result.onlyMissingApplicationAsked = true;
    result.selectedCompanyPreserved = true;
    result.captureSearchUsedLinkCatalog = true;
    result.summaryReached = true;
    result.chatBeforeCaptureCount = chatBeforeCapture;
    await mkdir(resolve(here, 'screenshots'), { recursive:true });
    await page.screenshot({ path:resolve(here, 'screenshots', `T018-${fixture.companyCode}-partial.png`), fullPage:false });
    stage = 'CANCEL_CLEAN';
    await page.getByRole('button', { name:'Cancelar', exact:true }).click();
    await page.getByRole('heading', { name:'Capturando vínculo' }).waitFor({ state:'detached' });
    result.chatRestored = true;
    return { routePath:new URL(page.url()).pathname };
  });
  result.sessionAuthentication = session.authentication;
  result.sessionAuthorization = session.authorization;
  result.sessionCleanup = session.cleanup;
} catch (error) {
  result.state = 'FAIL_QA';
  result.failureStage = stage;
  result.failureCode = String(error?.message ?? 'QA_FAILED').replace(/[^A-Z0-9_:-]/gi, '_').slice(0,100);
}
result.completedAt = new Date().toISOString();
await writeFile(reportPath, `${JSON.stringify(result, null, 2)}\n`, { flag:'wx' });
console.log(JSON.stringify({ state:result.state, caseId:result.caseId, stage:result.failureStage ?? 'COMPLETE', captureRagRequests:result.captureRagRequests, saveRequests:result.saveRequests, reportPath }));
if (result.state !== 'PASS_QA_FOCAL') process.exitCode = 1;
