import { mkdir, realpath, writeFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openDevQaSession } from './login-dev.mjs';

const repoRoot = resolve(fileURLToPath(new URL('../../../', import.meta.url)));
const handoff = resolve(repoRoot, 'handoffs/008-alta-compania-guiada');
const evidenceRoot = resolve(handoff, 'evidence/qa-local');
const receipt = resolve(evidenceRoot, 'PO-008-031-T012-retest-name.json');
const allowedEndpoints = [
  'POST /api/RAG-MarVirtual/company-registration/v1/view',
  'POST /api/RAG-MarVirtual/company-registration/v1/capture',
];

async function main() {
  let session;
  let claimed = false;
  const outcome = {
    authorization: 'PO-008-031',
    resultLabel: 'observado en DEV; imagen exacta no verificada',
    candidatePackageSha256: '92DCA58DC9363DB6DBC3ED19FC9491E19ACB22D117CEFB6DA8AD7FF3D983FED5',
    conversationId: '7a7d433e-f36b-1410-89c5-007abd9c3a9b',
    synthetic: true,
    viewStatus: null,
    captureStatus: null,
    viewErrorCode: null,
    captureErrorCode: null,
    correlationId: null,
    startedAt: new Date().toISOString(),
  };

  await mkdir(evidenceRoot, { recursive: true });
  const actualRoot = await realpath(evidenceRoot);
  const actualHandoff = await realpath(handoff);
  if (!actualRoot.startsWith(`${actualHandoff}${sep}`)) throw new Error('EVIDENCE_PATH_INVALID');

  try {
    await writeFile(receipt, `${JSON.stringify({ ...outcome, state: 'CLAIMED' }, null, 2)}\n`, { flag: 'wx' });
    claimed = true;
  } catch (error) {
    if (error?.code === 'EEXIST') throw new Error('RETEST_ALREADY_CLAIMED');
    throw new Error('RECEIPT_CLAIM_FAILED');
  }

  try {
    session = await openDevQaSession({ alias: 'A-CHAT', headless: true, allowedEndpoints });
    outcome.loginStatus = session.result.loginStatus;
    outcome.myScreensStatus = session.result.myScreensStatus;
    outcome.historyStatus = session.result.historyStatus;
    outcome.routePath = session.result.routePath;
    if (session.result.loginStatus !== 200 || session.result.myScreensStatus !== 200 ||
        session.result.historyStatus !== 200 || session.result.routePath !== '/administracion-accesos') {
      outcome.errorCode = 'QA_SESSION_NOT_READY';
    } else {
      const retest = await session.retestT012Name();
      Object.assign(outcome, retest);
    }
  } catch {
    outcome.errorCode = 'QA_SESSION_FAILED_SANITIZED';
  } finally {
    if (session) await session.close();
    outcome.completedAt = new Date().toISOString();
    if (claimed) await writeFile(receipt, `${JSON.stringify(outcome, null, 2)}\n`, { flag: 'w' });
  }

  process.stdout.write(`T012_VIEW=${outcome.viewStatus ?? 'NOT_OBSERVED'} T012_NAME_CAPTURE=${outcome.captureStatus ?? 'NOT_OBSERVED'} ${outcome.viewErrorCode ?? outcome.captureErrorCode ?? outcome.errorCode ?? 'NO_ERROR_CODE'}\n`);
  if (outcome.viewStatus !== 200 || outcome.captureStatus !== 200) process.exitCode = 5;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  await main().catch(error => {
    process.stderr.write(error?.message === 'RETEST_ALREADY_CLAIMED' ? 'T012_RETEST_ALREADY_CLAIMED\n' : 'T012_RETEST_FAILED_SANITIZED\n');
    process.exitCode = 3;
  });
}
