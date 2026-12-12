import { access, mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openDevQaSession } from './login-dev.mjs';

const sourceRoot = dirname(fileURLToPath(import.meta.url));
const evidenceRoot = resolve(sourceRoot, '../../../handoffs/008-alta-compania-guiada/evidence/qa-local');
const receiptPath = resolve(evidenceRoot, 'PO-008-024-F2.json');
const outputFor = status => status === 200 || status === 404 ? `F2_HTTP=${status}` : 'F2_HTTP=NOT_OBSERVED';

/** One-shot PO-008-024 status check. The target and receipt stay fixed. */
export async function runF2StatusOnly({
  openSession = openDevQaSession,
  receipt = receiptPath,
  accessFile = access,
  makeDirectory = mkdir,
  write = writeFile,
  now = () => new Date().toISOString(),
} = {}) {
  try {
    await accessFile(receipt);
    return { output: 'F2_HTTP=NOT_OBSERVED', exitCode: 3 };
  } catch (error) {
    if (error?.code !== 'ENOENT') return { output: 'F2_HTTP=NOT_OBSERVED', exitCode: 3 };
  }

  let session;
  let receiptClaimed = false;
  let observed = 'NOT_OBSERVED';
  let exitCode = 3;
  try {
    session = await openSession({ alias: 'A-CHAT' });
    if (session.result.authentication !== 'AUTHENTICATED' || typeof session.readF2HttpStatusOnly !== 'function') {
      return { output: 'F2_HTTP=NOT_OBSERVED', exitCode: 3 };
    }
    await makeDirectory(dirname(receipt), { recursive: true });
    await write(receipt, `${JSON.stringify({ authorization: 'PO-008-024', reference: 'F2', state: 'CLAIMED', at: now() })}\n`, {
      encoding: 'utf8', mode: 0o600, flag: 'wx',
    });
    receiptClaimed = true;

    const status = await session.readF2HttpStatusOnly();
    if (status === 200 || status === 404) {
      observed = status;
      exitCode = 0;
    }
  } catch {
    observed = 'NOT_OBSERVED';
  } finally {
    await session?.close().catch(() => undefined);
    if (receiptClaimed) {
      try {
        await write(receipt, `${JSON.stringify({ authorization: 'PO-008-024', reference: 'F2', state: 'ATTEMPTED', http: observed, at: now() })}\n`, {
          encoding: 'utf8', mode: 0o600,
        });
      } catch {
        observed = 'NOT_OBSERVED';
        exitCode = 3;
      }
    }
  }
  return { output: outputFor(observed), exitCode };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const result = await runF2StatusOnly();
  process.stdout.write(`${result.output}\n`);
  process.exitCode = result.exitCode;
}
