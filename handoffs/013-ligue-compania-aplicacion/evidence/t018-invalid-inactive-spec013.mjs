import { readFile, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const fixture = JSON.parse(await readFile(resolve(process.argv[2]), 'utf8'));
if (fixture.state !== 'READY' || fixture.caseId !== 'TP-013-01') throw new Error('FIXTURE_NOT_READY');
const attempt = process.env.SPEC013_ATTEMPT ?? '01';
const reportPath = resolve(here, `T018-invalid-${fixture.companyCode}-attempt${attempt}.json`);
const allowedEndpoints = [
  'GET /api/RAG-MarVirtual/catalog/summary',
  'POST /api/RAG-MarVirtual/conversations/list',
  'POST /api/RAG-MarVirtual/conversations/open',
  'POST /api/RAG-MarVirtual/company-application-link/v1/status',
  'POST /api/RAG-MarVirtual/company-application-link/v1/save',
];
const result = { caseId:'TP-013-04', producer:'Tester', state:'NOT_RUN', companyCode:fixture.companyCode, applicationCode:fixture.applicationCode, companyIsActive:fixture.companyIsActive, applicationIsActive:fixture.applicationIsActive, probes:[] };
let stage = 'SESSION';
try {
  const session = await runLocalQaCase({ alias:'A-CHAT', allowedEndpoints }, async (page) => {
    await page.goto('http://localhost:4200/administracion-accesos', { waitUntil:'domcontentloaded' });
    await page.getByRole('heading', { name:'Asistente para acceso a los sistemas' }).waitFor();
    const invoke = async (method, companyId, applicationId, expectedHttp) => {
      const response = await page.evaluate(async ({ method, companyId, applicationId }) => {
        const host = document.querySelector('app-access-admin-page');
        const service = window.ng?.getComponent(host)?.companyApplicationLinkApi;
        if (!service) throw new Error('ANGULAR_LINK_SERVICE_NOT_EXPOSED');
        try { await service[method](companyId, applicationId); return { http:200 }; }
        catch (error) { return { http:Number(error?.status ?? 0) }; }
      }, { method, companyId, applicationId });
      result.probes.push({ method, http:response.http, expectedHttp, passed:response.http === expectedHttp });
      if (response.http !== expectedHttp) throw new Error(`UNEXPECTED_${method.toUpperCase()}_HTTP_${response.http}`);
    };
    stage = 'MISSING_COMPANY';
    const missingId='00000000-0000-4000-8000-000000000001';
    await invoke('status', missingId, fixture.applicationId, 404);
    await invoke('save', missingId, fixture.applicationId, 404);
    stage = 'MISSING_APPLICATION';
    const missingApp='00000000-0000-4000-8000-000000000002';
    await invoke('status', fixture.companyId, missingApp, 404);
    await invoke('save', fixture.companyId, missingApp, 404);
    if (fixture.companyIsActive === 0) {
      stage = 'INACTIVE_COMPANY';
      await invoke('status', fixture.companyId, fixture.applicationId, 404);
      await invoke('save', fixture.companyId, fixture.applicationId, 404);
    } else if (fixture.applicationIsActive === 0) {
      stage = 'INACTIVE_APPLICATION';
      await invoke('status', fixture.companyId, fixture.applicationId, 404);
      await invoke('save', fixture.companyId, fixture.applicationId, 404);
    } else throw new Error('FIXTURE_MUST_HAVE_ONE_INACTIVE_ENDPOINT');
    result.state = result.probes.length === 6 && result.probes.every((probe) => probe.passed) ? 'PASS_QA_FOCAL' : 'FAIL_QA';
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
console.log(JSON.stringify({ state:result.state, caseId:result.caseId, stage:result.failureStage ?? 'COMPLETE', probes:result.probes.length, passed:result.probes.filter((x)=>x.passed).length, reportPath }));
if (result.state !== 'PASS_QA_FOCAL') process.exitCode=1;
