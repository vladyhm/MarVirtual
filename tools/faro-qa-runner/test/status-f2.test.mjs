import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { runF2StatusOnly } from '../src/status-f2.mjs';

async function withTempReceipt(run) {
  const dir = await mkdtemp(join(tmpdir(), 'faro-f2-status-'));
  try { await run(dir); }
  finally { await rm(dir, { recursive: true, force: true }); }
}

test('F2 receipt is exclusively claimed before one status-only request', async () => {
  await withTempReceipt(async dir => {
    const receipt = join(dir, 'PO-008-024-F2.json');
    const order = [];
    let sessions = 0;
    const result = await runF2StatusOnly({
      receipt,
      now: () => '2026-12-09T00:00:00.000Z',
      write: async (...args) => { order.push({ op: 'write', flag: args[2]?.flag ?? null }); return writeFile(...args); },
      openSession: async options => {
        sessions += 1;
        assert.deepEqual(options, { alias: 'A-CHAT' });
        return {
          result: { authentication: 'AUTHENTICATED' },
          async readF2HttpStatusOnly() {
            order.push({ op: 'request' });
            const claim = JSON.parse(await readFile(receipt, 'utf8'));
            assert.equal(claim.authorization, 'PO-008-024');
            assert.equal(claim.reference, 'F2');
            assert.equal(claim.state, 'CLAIMED');
            return 200;
          },
          async close() { order.push({ op: 'close' }); },
        };
      },
    });
    assert.deepEqual(result, { output: 'F2_HTTP=200', exitCode: 0 });
    assert.equal(sessions, 1);
    assert.equal(order.filter(item => item.op === 'request').length, 1);
    assert.equal(order[0].op, 'write');
    assert.equal(order[0].flag, 'wx');
    assert.ok(order.findIndex(item => item.op === 'write') < order.findIndex(item => item.op === 'request'));
    const finalReceipt = JSON.parse(await readFile(receipt, 'utf8'));
    assert.deepEqual(Object.keys(finalReceipt).sort(), ['at', 'authorization', 'http', 'reference', 'state']);
    assert.equal(finalReceipt.state, 'ATTEMPTED');
    assert.equal(finalReceipt.http, 200);
  });
});

test('an existing F2 receipt blocks before opening a session', async () => {
  await withTempReceipt(async dir => {
    const receipt = join(dir, 'PO-008-024-F2.json');
    await writeFile(receipt, '{"authorization":"PO-008-024","state":"CLAIMED"}\n', { flag: 'wx' });
    let sessions = 0;
    const result = await runF2StatusOnly({ receipt, openSession: async () => { sessions += 1; throw new Error('must-not-run'); } });
    assert.deepEqual(result, { output: 'F2_HTTP=NOT_OBSERVED', exitCode: 3 });
    assert.equal(sessions, 0);
  });
});
