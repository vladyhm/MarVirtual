import { mkdir, realpath, writeFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDevQaSession } from './login-dev.mjs';

const repoRoot = resolve(fileURLToPath(new URL('../../../', import.meta.url)));
const handoff = resolve(repoRoot, 'handoffs/008-alta-compania-guiada');
const evidenceRoot = resolve(handoff, 'evidence/qa-local');
const receipt = resolve(evidenceRoot, 'PO-008-028-T012-retest-name.json');

async function main() {
  let session;
  let outcome = { authorization: 'PO-008-017+PO-008-028', resultLabel: 'observado en DEV; imagen exacta no verificada', conversationId: '7a7d433e-f36b-1410-89c5-007abd9c3a9b', viewStatus: null, captureStatus: null, viewErrorCode: null, captureErrorCode: null, correlationId: null, startedAt: new Date().toISOString() };
  await mkdir(evidenceRoot, { recursive: true });
  if (!(await realpath(evidenceRoot)).startsWith(`${handoff}${sep}`)) throw new Error('EVIDENCE_PATH_INVALID');
  let reserved = false;
  try {
    await writeFile(receipt, 'T012 retest reserved; one /view and one Name capture only.\n', { flag: 'wx' });
    reserved = true;
  } catch (error) {
    if (error?.code !== 'EEXIST') throw error;
    const previous = JSON.parse(await (await import('node:fs/promises')).readFile(receipt, 'utf8'));
    if (previous.viewStatus !== null || previous.captureStatus !== null || previous.errorCode !== 'QA_SESSION_NOT_READY') throw new Error('RETEST_ALREADY_CONSUMED');
    reserved = true;
  }
  try {
    session = await openDevQaSession({ alias: 'A-CHAT', headless: true });
    outcome.loginStatus = session.result.loginStatus;
    outcome.historyStatus = session.result.historyStatus;
    outcome.myScreensStatus = session.result.myScreensStatus;
    outcome.routePath = session.result.routePath;
    if (session.result.loginStatus !== 200 || session.result.myScreensStatus !== 200 || session.result.routePath !== '/administracion-accesos') {
      outcome.errorCode = 'QA_SESSION_NOT_READY';
    } else {
      const response = await session.retestT012Name();
      outcome = { ...outcome, ...response };
    }
  } catch (error) {
    outcome.errorCode = error?.result?.stage ? `SESSION_${String(error.result.stage).replace(/[^A-Za-z0-9_-]/g, '_').toUpperCase()}` : 'QA_SESSION_FAILED';
  } finally {
    if (session) await session.close();
    outcome.completedAt = new Date().toISOString();
    if (reserved) await writeFile(receipt, `${JSON.stringify(outcome, null, 2)}\n`, { flag: 'w' });
  }
  process.stdout.write(`T012_VIEW=${outcome.viewStatus ?? 'NOT_OBSERVED'} T012_NAME_CAPTURE=${outcome.captureStatus ?? 'NOT_OBSERVED'} ${outcome.viewErrorCode ?? outcome.captureErrorCode ?? outcome.errorCode ?? 'NO_ERROR_CODE'}\n`);
  if (outcome.viewStatus !== 200 || outcome.captureStatus !== 200) process.exitCode = 5;
}

main().catch(() => { process.stderr.write('T012_RETEST_FAILED SANITIZED\n'); process.exitCode = 3; });
