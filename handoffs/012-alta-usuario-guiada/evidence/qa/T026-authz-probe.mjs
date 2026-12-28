import { writeFile } from 'node:fs/promises';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const output = new URL('./T026-authz-result.json', import.meta.url);
const result = await runLocalQaCase({
  alias: 'A-SIN-CHAT',
  allowedEndpoints: [
    'POST /api/RAG-MarVirtual/role-registration/v1/open',
    'POST /api/RAG-MarVirtual/role-registration/v1/cancel',
  ],
  roleRegistrationAuthorizationProbe: true,
}, async (_page, session) => ({
  loginStatus: session.loginStatus,
  authentication: session.authentication,
  probe: session.roleRegistrationAuthorizationProbeResult,
}));

const safe = {
  executedAt: new Date().toISOString(),
  loginStatus: Number.isInteger(result.loginStatus) ? result.loginStatus : null,
  authentication: ['AUTHENTICATED', 'REJECTED', 'NOT_VERIFIED', 'UNVERIFIED'].includes(result.authentication)
    ? result.authentication : 'NOT_VERIFIED',
  openStatus: Number.isInteger(result.probe?.status) ? result.probe.status : null,
  openCode: typeof result.probe?.code === 'string' && /^[A-Z][A-Z0-9_]{0,63}$/u.test(result.probe.code)
    ? result.probe.code : null,
  cancelStatus: Number.isInteger(result.probe?.cancelStatus) ? result.probe.cancelStatus : null,
  cancelState: ['CANCELLED', 'COMMITTED', 'EXPIRED', 'PENDING', 'UNKNOWN', 'NOT_ATTEMPTED', 'NOT_APPLICABLE', 'UNVERIFIED'].includes(result.probe?.cancelState)
    ? result.probe.cancelState : 'UNKNOWN',
  cancelSameOperation: typeof result.probe?.cancelSameOperation === 'boolean' ? result.probe.cancelSameOperation : null,
};
await writeFile(output, `${JSON.stringify(safe, null, 2)}\n`, { flag: 'wx' });
process.stdout.write(`login=${safe.loginStatus ?? 'NONE'} auth=${safe.authentication} open=${safe.openStatus ?? 'NONE'} cancel=${safe.cancelStatus ?? 'N/A'} state=${safe.cancelState}\n`);
