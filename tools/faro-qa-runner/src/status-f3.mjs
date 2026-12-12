import { openDevQaSession } from './login-dev.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const conversationId = '457d433e-f36b-1410-89c5-007abd9c3a9b';
let session;
const evidenceRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../../../handoffs/008-alta-compania-guiada/evidence/qa-local');
const receiptPath = resolve(evidenceRoot, 'PO-008-022-F3.json');
let claimed = false;
let observed = 'NOT_OBSERVED';

try {
  session = await openDevQaSession({ alias: 'A-CHAT' });
  if (session.result.authentication !== 'AUTHENTICATED') {
    process.stdout.write('F3_HTTP=NOT_OBSERVED\n');
    process.exitCode = 3;
  } else {
    await mkdir(evidenceRoot, { recursive: true });
    // Durable claim before the request: a crash or uncertain response must not
    // cause a second consumption of the PO's one-call authorization.
    await writeFile(receiptPath, `${JSON.stringify({ authorization: 'PO-008-022', state: 'CLAIMED', at: new Date().toISOString() })}\n`, { flag: 'wx' });
    claimed = true;
    const status = await session.readConversationHttpStatusOnly(conversationId);
    if (status === 200 || status === 404) {
      observed = status;
      process.stdout.write(`F3_HTTP=${status}\n`);
    } else {
      process.stdout.write('F3_HTTP=NOT_OBSERVED\n');
      process.exitCode = 3;
    }
  }
} catch {
  process.stdout.write('F3_HTTP=NOT_OBSERVED\n');
  process.exitCode = 3;
} finally {
  await session?.close();
  if (claimed) {
    await writeFile(receiptPath, `${JSON.stringify({ authorization: 'PO-008-022', state: 'ATTEMPTED', http: observed, at: new Date().toISOString() })}\n`).catch(() => { process.exitCode = 3; });
  }
}
