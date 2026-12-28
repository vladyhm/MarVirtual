import { readFile, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const fixture = JSON.parse(await readFile(resolve(process.argv[2]), 'utf8'));
if (fixture.state !== 'READY' || fixture.caseId !== 'TP-013-01' || fixture.companyIsActive !== 1 || fixture.applicationIsActive !== 1) throw new Error('ACTIVE_FIXTURE_REQUIRED');
const attempt = process.env.SPEC013_ATTEMPT ?? 'attempt02';
const reportPath = resolve(here, `T018-authz-${fixture.companyCode}-${attempt}.json`);
const allowedEndpoints = [
  'POST /api/RAG-MarVirtual/company-application-link/v1/status',
  'POST /api/RAG-MarVirtual/company-application-link/v1/save',
];
const result = { caseId:'TP-013-05', producer:'Tester', state:'NOT_RUN', alias:'A-SIN-CHAT', companyCode:fixture.companyCode, applicationCode:fixture.applicationCode, probes:[] };
try {
  await runLocalQaCase({
    alias:'A-SIN-CHAT', allowedEndpoints,
    companyApplicationLinkAuthorizationProbe: { companyId:fixture.companyId, applicationId:fixture.applicationId },
  }, async (_page, session) => {
    const probe = session.companyApplicationLinkAuthorizationProbeResult;
    for (const name of ['status', 'save']) {
      const observed = probe?.[name];
      result.probes.push({ method:name, http:observed?.status ?? null, durationMs:observed?.durationMs ?? null, expected:403, passed:observed?.status===403 });
    }
    result.authentication=session.authentication;
    result.sessionAuthorization=session.authorization;
    result.state=result.probes.length===2 && result.probes.every(item=>item.passed) ? 'PASS_QA_FOCAL' : 'FAIL_QA';
  });
} catch (error) {
  result.state='FAIL_QA';
  result.failureStage=error?.result?.stage ?? 'SESSION';
  result.failureCode=String(error?.message ?? 'QA_FAILED').replace(/[^A-Z0-9_:-]/gi,'_').slice(0,100);
  if (error?.result) result.sessionDiagnostics=error.result;
}
result.completedAt=new Date().toISOString();
await writeFile(reportPath, `${JSON.stringify(result,null,2)}\n`, { flag:'wx' });
console.log(JSON.stringify({ state:result.state, caseId:result.caseId, authentication:result.authentication ?? result.sessionDiagnostics?.authentication ?? 'NOT_VERIFIED', probes:result.probes.length, reportPath }));
if(result.state!=='PASS_QA_FOCAL') process.exitCode=1;
