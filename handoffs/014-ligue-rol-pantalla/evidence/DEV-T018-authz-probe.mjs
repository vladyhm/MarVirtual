import { access, mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openDevQaSession } from '../../../tools/faro-qa-runner/src/login-dev.mjs';

const root = resolve('handoffs/014-ligue-rol-pantalla/evidence');
const resultPath = resolve(root,'DEV-T018-authz-probe-result.json');
try { await access(resultPath); process.stderr.write('EVIDENCE_ALREADY_EXISTS\n'); process.exit(2); }
catch (error) { if (error?.code !== 'ENOENT') throw error; }
const allowedEndpoints = ['roles/search','screens/search','status','save'].map(name => `POST /api/RAG-MarVirtual/role-screen-link/v1/${name}`);
let session;
const result = { spec:'014-ligue-rol-pantalla', case:'TP-014-06/05 negative identity endpoint authorization', alias:'A-SIN-CHAT', startedAt:new Date().toISOString() };
try {
  session = await openDevQaSession({ alias:'A-SIN-CHAT', allowedEndpoints, roleScreenLinkAuthorizationProbe:true });
  const probe = session.result.roleScreenLinkAuthorizationProbeResult;
  result.authentication = session.result.authentication;
  result.loginStatus = session.result.loginStatus;
  result.myScreensStatus = session.result.myScreensStatus;
  result.historyStatus = session.result.historyStatus;
  result.routes = probe ? Object.fromEntries(['roles','screens','status','save'].map(key=>[key,probe[key]?.status??null])) : null;
  result.authorization = probe?.authorization ?? 'NOT_OBSERVED';
  result.state = session.result.authentication === 'AUTHENTICATED' && result.loginStatus === 200 && probe?.pass === true ? 'PASS' : 'FAIL';
} catch {
  result.state = 'FAIL';
  result.error = 'QA_AUTHORIZATION_PROBE_FAILED';
} finally {
  if (session) {
    await session.close().catch(()=>undefined);
    result.cleanup = { logoutStatus:session.result.cleanup?.logoutStatus??null, contextClearStatus:session.result.cleanup?.contextClearStatus??null, browserClosed:session.result.cleanup?.browserClosed===true };
  }
  result.completedAt = new Date().toISOString();
  await mkdir(root,{recursive:true});
  await writeFile(resultPath,`${JSON.stringify(result,null,2)}\n`,{flag:'wx'});
}
process.stdout.write(JSON.stringify({ state:result.state, authentication:result.authentication??'NOT_VERIFIED', routes:result.routes??null, authorization:result.authorization??null, cleanup:result.cleanup??null, error:result.error??null })+'\n');
if(result.state!=='PASS') process.exitCode=1;
