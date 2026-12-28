import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openDevQaSession } from '../../../tools/faro-qa-runner/src/login-dev.mjs';

const evidence = resolve('handoffs/011-alta-rol-guiada/evidence');
const out = resolve(evidence, 'T020-app-id-not-found-helper.json');
const route = '/api/RAG-MarVirtual/role-registration/v1';
const allowedEndpoints = ['open', 'capture', 'cancel'].map(name => `POST ${route}/${name}`);
const status = n => Number.isInteger(n) && n >= 100 && n <= 599 ? n : null;
const code = value => ['APPLICATION_NOT_ELIGIBLE', 'FORBIDDEN', 'UNAUTHORIZED', 'REQUEST_FAILED'].includes(value) ? value : null;
const result = {
  caseId: 'TP-011-09-APPLICATION-ID-NOT-FOUND', candidateSha256: '1020A11528F0B41D9570D1E0AEC93125A625D6160969D4D5AB9E2C6169B1E93D',
  sqlPreflight: 'PASS', sqlPreflightEvidence: 'T020-app-id-not-found-preflight.json', alias: 'A-CHAT',
  loginStatus: null, authentication: 'NOT_RUN', probe: null, cleanup: null, confirm: 'NOT_IN_SCOPE', blocker: null,
};
const safeProbe = raw => raw && typeof raw === 'object' ? {
  openAttempts: Number.isInteger(raw.openAttempts) ? raw.openAttempts : null,
  openStatus: status(raw.openStatus), openCode: code(raw.openCode), openState: ['NOT_RUN', 'CORRELATED', 'REJECTED', 'UNCERTAIN', 'UNVERIFIED'].includes(raw.openState) ? raw.openState : 'UNKNOWN',
  captureStatus: status(raw.captureStatus), captureCode: code(raw.captureCode), captureExpected: raw.captureExpected === true,
  cancelAttempts: Number.isInteger(raw.cancelAttempts) ? raw.cancelAttempts : null,
  cancelStatus: status(raw.cancelStatus), cancelCode: code(raw.cancelCode), cancelState: ['NOT_ATTEMPTED', 'CANCELLED', 'COMMITTED', 'EXPIRED', 'PENDING', 'UNKNOWN', 'UNVERIFIED'].includes(raw.cancelState) ? raw.cancelState : 'UNKNOWN',
  cancelSameOperation: typeof raw.cancelSameOperation === 'boolean' ? raw.cancelSameOperation : null,
} : null;

await writeFile(resolve(evidence, 'T020-app-id-not-found-helper-pre-request.json'), JSON.stringify({ caseId: result.caseId, sqlPreflight: 'PASS', runner: 'official openDevQaSession', alias: 'A-CHAT', allowedOperations: ['open', 'capture', 'cancel'], businessRequestsSent: false }, null, 2), { flag: 'wx' });
let session;
try {
  session = await openDevQaSession({ alias: 'A-CHAT', allowedEndpoints, roleRegistrationApplicationEligibilityProbe: true });
  result.loginStatus = status(session.result?.loginStatus);
  result.authentication = ['AUTHENTICATED', 'NOT_VERIFIED', 'REJECTED', 'UNVERIFIED'].includes(session.result?.authentication) ? session.result.authentication : 'NOT_VERIFIED';
  result.probe = safeProbe(session.result?.roleRegistrationApplicationEligibilityProbeResult);
  if (!result.probe) result.blocker = session.result?.stage === 'role-registration-application-eligibility-probe' ? 'PROBE_RESULT_MISSING' : 'PROBE_NOT_REACHED';
} catch (error) {
  const raw = safeProbe(error?.result?.roleRegistrationApplicationEligibilityProbeResult);
  result.probe = raw;
  result.loginStatus = status(error?.result?.loginStatus);
  result.authentication = ['AUTHENTICATED', 'NOT_VERIFIED', 'REJECTED', 'UNVERIFIED'].includes(error?.result?.authentication) ? error.result.authentication : 'NOT_VERIFIED';
  result.blocker = error?.message === 'QA_SESSION_SETUP_FAILED' ? 'QA_SESSION_SETUP_FAILED' : 'RUNNER_FAILED';
} finally {
  if (session) {
    await session.close();
    result.cleanup = {
      logoutStatus: status(session.result?.cleanup?.logoutStatus),
      contextClearStatus: status(session.result?.cleanup?.contextClearStatus),
      browserClosed: session.result?.cleanup?.browserClosed === true,
    };
  }
}
await writeFile(out, JSON.stringify(result, null, 2), { flag: 'wx' });
process.stdout.write(`T020_APP_ID_NOT_FOUND LOGIN=${result.loginStatus ?? 'NONE'}/${result.authentication} OPEN=${result.probe?.openStatus ?? 'NONE'}/${result.probe?.openState ?? 'NA'} CAPTURE=${result.probe?.captureStatus ?? 'NONE'}/${result.probe?.captureCode ?? 'NONE'}/EXPECTED=${result.probe?.captureExpected ?? false} CANCEL=${result.probe?.cancelStatus ?? 'NONE'}/${result.probe?.cancelState ?? 'NA'}/${result.probe?.cancelSameOperation ?? 'NA'} CLEANUP=${result.cleanup?.logoutStatus ?? 'NA'}/${result.cleanup?.contextClearStatus ?? 'NA'}/${result.cleanup?.browserClosed ?? false} BLOCKER=${result.blocker ?? 'NONE'}\n`);
