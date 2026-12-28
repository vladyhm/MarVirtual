import { writeFile } from 'node:fs/promises';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const allowedEndpoints = [
  'POST /api/RAG-MarVirtual/role-screen-link/v1/roles/search',
  'POST /api/RAG-MarVirtual/role-screen-link/v1/screens/search',
  'POST /api/RAG-MarVirtual/role-screen-link/v1/status',
  'POST /api/RAG-MarVirtual/role-screen-link/v1/save',
];
const result = await runLocalQaCase({ alias:'A-SIN-CHAT', headless:true, allowedEndpoints, roleScreenLinkAuthorizationProbe:true }, async (_page, session) => ({
  case:'TP-014-06 negative authorization', authentication:session.authentication, loginStatus:session.loginStatus, authorization:session.roleScreenLinkAuthorizationProbeResult?.authorization ?? 'NOT_VERIFIED', routes:session.roleScreenLinkAuthorizationProbeResult ?? null, writes:0,
}));
const record={spec:'014',testerIndependent:true,environment:'DEV localhost:4200 -> tunnel API -> SQL DEV',...result,completedAt:new Date().toISOString(),secretValuesRecorded:false};
await writeFile('handoffs/014-ligue-rol-pantalla/evidence/TEST-T022-authz-negative.json',JSON.stringify(record,null,2)+'\n',{flag:'wx'});
process.stdout.write(JSON.stringify(record)+'\n');
