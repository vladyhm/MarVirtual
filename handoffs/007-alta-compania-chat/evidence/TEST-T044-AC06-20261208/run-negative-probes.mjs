import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openDevQaSession } from '../../../../tools/faro-qa-runner/src/login-dev.mjs';

const outDir = resolve('handoffs/007-alta-compania-chat/evidence/TEST-T044-AC06-20261208');
await mkdir(outDir, { recursive: false }).catch((error) => { if (error.code !== 'EEXIST') throw error; });
const records = [];
for (const alias of ['A-MFRIOS', 'A-SIN-CHAT']) {
  const session = await openDevQaSession({ alias });
  const { result } = session;
  const record = {
    alias,
    loginUrl: result.loginUrl,
    formHttpStatus: result.formHttpStatus ?? null,
    submitCount: result.submitCount,
    authentication: result.authentication,
    loginStatus: result.loginStatus ?? null,
    myScreensStatus: result.myScreensStatus ?? null,
    myScreensCount: Number.isInteger(result.myScreensCount) ? result.myScreensCount : null,
    routePath: result.routePath ?? null,
    navigationPaths: Array.isArray(result.navigationPaths) ? result.navigationPaths : [],
    authorizationProbe: result.authorizationProbe ?? null,
    protectedApiProbes: result.protectedApiProbes ?? null,
    companyWrites: 0,
    candidateAngularAssetCount: result.observedRuntime?.assets?.length ?? null,
    candidateAngularAssets: result.observedRuntime?.assets?.map(({ path, sha256 }) => ({ path, sha256 })) ?? [],
    nodeVersion: result.nodeVersion,
    browserVersion: result.browserVersion,
    cleanup: null,
  };
  await session.close();
  record.cleanup = {
    contextClearStatus: result.cleanup.contextClearStatus ?? null,
    logoutStatus: result.cleanup.logoutStatus ?? null,
    browserClosed: result.cleanup.browserClosed,
    cleanupError: result.cleanup.error ?? null,
  };
  record.completedAt = result.completedAt;
  const file = `${alias}-automatic-negative-probes.json`;
  await writeFile(resolve(outDir, file), `${JSON.stringify(record, null, 2)}\n`, { flag: 'wx' });
  records.push(record);
}
process.stdout.write(`${JSON.stringify(records.map(({ alias, submitCount, authentication, loginStatus, myScreensStatus, myScreensCount, routePath, authorizationProbe, protectedApiProbes, companyWrites, cleanup }) => ({ alias, submitCount, authentication, loginStatus, myScreensStatus, myScreensCount, routePath, authorizationProbe, protectedApiProbes, companyWrites, cleanup })), null, 2)}\n`);
