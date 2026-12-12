import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { runF1Status025 } from '../src/status-f1-025.mjs';

async function withTempReceipt(run) {
  const dir = await mkdtemp(join(tmpdir(), 'faro-f1-025-'));
  try { await run(dir); }
  finally { await rm(dir, { recursive: true, force: true }); }
}

test('PO-008-025 claims its own receipt with wx before one fixed F1 status request', async () => {
  await withTempReceipt(async dir => {
    const receipt = join(dir, 'PO-008-025-F1.json');
    const calls = [];
    const result = await runF1Status025({
      receipt,
      now: () => '2026-12-09T00:00:00.000Z',
      write: async (...args) => { calls.push({ op: 'write', flag: args[2]?.flag ?? null }); return writeFile(...args); },
      openSession: async options => {
        assert.deepEqual(options, { alias: 'A-CHAT' });
        return {
          result: { authentication: 'AUTHENTICATED' },
          async readF1HttpStatusOnly() {
            calls.push({ op: 'request' });
            const claim = JSON.parse(await readFile(receipt, 'utf8'));
            assert.equal(claim.authorization, 'PO-008-025');
            assert.equal(claim.reference, 'F1');
            assert.equal(claim.state, 'CLAIMED');
            return 404;
          },
          async close() { calls.push({ op: 'close' }); },
        };
      },
    });
    assert.deepEqual(result, { output: 'F1_HTTP=404', exitCode: 0 });
    assert.equal(calls.filter(call => call.op === 'request').length, 1);
    assert.equal(calls[0].op, 'write');
    assert.equal(calls[0].flag, 'wx');
    assert.ok(calls.findIndex(call => call.op === 'write') < calls.findIndex(call => call.op === 'request'));
    const receiptBody = JSON.parse(await readFile(receipt, 'utf8'));
    assert.deepEqual(Object.keys(receiptBody).sort(), ['at', 'authorization', 'http', 'reference', 'state']);
    assert.equal(receiptBody.authorization, 'PO-008-025');
    assert.equal(receiptBody.http, 404);
  });
});

test('consumed PO-008-025 receipt blocks before starting a login session', async () => {
  await withTempReceipt(async dir => {
    const receipt = join(dir, 'PO-008-025-F1.json');
    await writeFile(receipt, '{"authorization":"PO-008-025","state":"CLAIMED"}\n', { flag: 'wx' });
    let opens = 0;
    const result = await runF1Status025({ receipt, openSession: async () => { opens += 1; throw new Error('must-not-run'); } });
    assert.deepEqual(result, { output: 'F1_HTTP=NOT_OBSERVED', exitCode: 3 });
    assert.equal(opens, 0);
  });
});
