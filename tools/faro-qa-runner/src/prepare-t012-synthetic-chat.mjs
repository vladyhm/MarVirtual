import { access, mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openDevQaSession } from './login-dev.mjs';

const sourceRoot = dirname(fileURLToPath(import.meta.url));
const evidenceRoot = resolve(sourceRoot, '../../../handoffs/008-alta-compania-guiada/evidence/qa-local');
const receiptPath = resolve(evidenceRoot, 'PO-008-027-T012-conversation-corrected.json');
const receiptId = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function prepareT012SyntheticChat({
  openSession = openDevQaSession,
  receipt = receiptPath,
  accessFile = access,
  makeDirectory = mkdir,
  write = writeFile,
  now = () => new Date().toISOString(),
} = {}) {
  try {
    await accessFile(receipt);
    return { output: 'SYNTHETIC_CHAT_NOT_OBSERVED', exitCode: 3 };
  } catch (error) {
    if (error?.code !== 'ENOENT') return { output: 'SYNTHETIC_CHAT_NOT_OBSERVED', exitCode: 3 };
  }

  let session;
  let claimed = false;
  let record = { httpStatus: null, conversationId: null, error: 'NOT_OBSERVED' };
  let exitCode = 3;
  try {
    session = await openSession({ alias: 'A-CHAT' });
    if (session.result.authentication !== 'AUTHENTICATED' || typeof session.createT012SyntheticConversation !== 'function') {
      return { output: 'SYNTHETIC_CHAT_NOT_OBSERVED', exitCode: 3 };
    }
    await makeDirectory(dirname(receipt), { recursive: true });
    await write(receipt, `${JSON.stringify({ authorization: 'PO-008-027', reference: 'T012-synthetic-chat', state: 'CLAIMED', at: now() })}\n`, {
      encoding: 'utf8', mode: 0o600, flag: 'wx',
    });
    claimed = true;

    const result = await session.createT012SyntheticConversation();
    record = {
      httpStatus: result.status,
      conversationId: result.conversationId && receiptId.test(result.conversationId) ? result.conversationId : null,
      error: result.error ?? null,
    };
    exitCode = result.status === 200 && record.conversationId ? 0 : 3;
  } catch {
    record = { httpStatus: null, conversationId: null, error: 'SYNTHETIC_CHAT_PREPARATION_FAILED' };
  } finally {
    await session?.close().catch(() => undefined);
    if (claimed) {
      try {
        await write(receipt, `${JSON.stringify({ authorization: 'PO-008-027', reference: 'T012-synthetic-chat', synthetic: true, state: 'ATTEMPTED', ...record, at: now() })}\n`, {
          encoding: 'utf8', mode: 0o600,
        });
      } catch {
        record = { httpStatus: record.httpStatus, conversationId: record.conversationId, error: 'RECEIPT_FINALIZATION_FAILED' };
        exitCode = 3;
      }
    }
  }
  const status = record.httpStatus ?? 'NONE';
  const output = record.httpStatus === 200 && record.conversationId
    ? `SYNTHETIC_CHAT_HTTP=${status} CONVERSATION_ID=${record.conversationId}`
    : `SYNTHETIC_CHAT_HTTP=${status} ERROR=${record.error ?? 'NOT_OBSERVED'}`;
  return { output, exitCode };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const result = await prepareT012SyntheticChat();
  process.stdout.write(`${result.output}\n`);
  process.exitCode = result.exitCode;
}
