import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { prepareT012SyntheticChat } from '../src/prepare-t012-synthetic-chat.mjs';

async function withTempReceipt(run) {
  const dir = await mkdtemp(join(tmpdir(), 'faro-t012-chat-'));
  try { await run(dir); }
  finally { await rm(dir, { recursive: true, force: true }); }
}

test('PO-008-027 creates the exclusive receipt before one synthetic chat turn and stores metadata only', async () => {
  await withTempReceipt(async dir => {
    const receipt = join(dir, 'PO-008-027-T012-conversation-corrected.json');
    const operations = [];
    const conversationId = '00000000-0000-4000-8000-000000000027';
    const result = await prepareT012SyntheticChat({
      receipt,
      now: () => '2026-12-09T00:00:00.000Z',
      write: async (...args) => { operations.push({ op: 'write', flag: args[2]?.flag ?? null }); return writeFile(...args); },
      openSession: async options => {
        assert.deepEqual(options, { alias: 'A-CHAT' });
        return {
          result: { authentication: 'AUTHENTICATED' },
          async createT012SyntheticConversation() {
            operations.push({ op: 'chat' });
            const claim = JSON.parse(await readFile(receipt, 'utf8'));
            assert.equal(claim.authorization, 'PO-008-027');
            assert.equal(claim.state, 'CLAIMED');
            return { status: 200, conversationId, error: null };
          },
          async close() { operations.push({ op: 'close' }); },
        };
      },
    });
    assert.deepEqual(result, { output: `SYNTHETIC_CHAT_HTTP=200 CONVERSATION_ID=${conversationId}`, exitCode: 0 });
    assert.equal(operations.filter(op => op.op === 'chat').length, 1);
    assert.equal(operations[0].op, 'write');
    assert.equal(operations[0].flag, 'wx');
    assert.ok(operations.findIndex(op => op.op === 'write') < operations.findIndex(op => op.op === 'chat'));
    const finalReceipt = JSON.parse(await readFile(receipt, 'utf8'));
    assert.deepEqual(Object.keys(finalReceipt).sort(), ['at', 'authorization', 'conversationId', 'error', 'httpStatus', 'reference', 'state', 'synthetic']);
    assert.equal(finalReceipt.synthetic, true);
    assert.equal(finalReceipt.conversationId, conversationId);
    assert.equal(finalReceipt.httpStatus, 200);
    assert.equal(JSON.stringify(finalReceipt).includes('message content'), false);
  });
});

test('existing PO-008-027 receipt prevents a second session or chat request', async () => {
  await withTempReceipt(async dir => {
    const receipt = join(dir, 'PO-008-027-T012-conversation-corrected.json');
    await writeFile(receipt, '{"authorization":"PO-008-027","state":"CLAIMED"}\n', { flag: 'wx' });
    let sessions = 0;
    const result = await prepareT012SyntheticChat({ receipt, openSession: async () => { sessions += 1; throw new Error('must-not-run'); } });
    assert.deepEqual(result, { output: 'SYNTHETIC_CHAT_NOT_OBSERVED', exitCode: 3 });
    assert.equal(sessions, 0);
  });
});
