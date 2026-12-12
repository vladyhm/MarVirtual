import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { runF1StatusOnly } from '../src/status-f1.mjs';

async function withTempReceipt(run) {
  const dir = await mkdtemp(join(tmpdir(), 'faro-f1-status-'));
  try { await run(dir); }
  finally { await rm(dir, { recursive: true, force: true }); }
}

test('F1 status receipt is claimed with wx before one query and output is allow-listed', async () => {
  await withTempReceipt(async dir => {
    const receipt = join(dir, 'PO-008-023-F1.json');
    const order = [];
    let sessionOpens = 0;
    const result = await runF1StatusOnly({
      receipt,
      now: () => '2026-12-09T00:00:00.000Z',
      write: async (...args) => {
        order.push({ op: 'write', flag: args[2]?.flag ?? null });
        return writeFile(...args);
      },
      openSession: async options => {
        sessionOpens += 1;
        assert.deepEqual(options, { alias: 'A-CHAT' });
        return {
          result: { authentication: 'AUTHENTICATED' },
          async readF1HttpStatusOnly() {
            order.push({ op: 'post' });
            const claim = JSON.parse(await readFile(receipt, 'utf8'));
            assert.equal(claim.authorization, 'PO-008-023');
            assert.equal(claim.reference, 'F1');
            assert.equal(claim.state, 'CLAIMED');
            return 404;
          },
          async close() { order.push({ op: 'close' }); },
        };
      },
    });
    assert.deepEqual(result, { output: 'F1_HTTP=404', exitCode: 0 });
    assert.equal(sessionOpens, 1);
    assert.equal(order.filter(item => item.op === 'post').length, 1);
    assert.equal(order[0].op, 'write');
    assert.equal(order[0].flag, 'wx');
    assert.ok(order.findIndex(item => item.op === 'write') < order.findIndex(item => item.op === 'post'));
    const finalReceipt = JSON.parse(await readFile(receipt, 'utf8'));
    assert.deepEqual(Object.keys(finalReceipt).sort(), ['at', 'authorization', 'http', 'reference', 'state']);
    assert.equal(finalReceipt.state, 'ATTEMPTED');
    assert.equal(finalReceipt.http, 404);
  });
});

test('an existing F1 receipt blocks before opening a session or making a request', async () => {
  await withTempReceipt(async dir => {
    const receipt = join(dir, 'PO-008-023-F1.json');
    await writeFile(receipt, '{"authorization":"PO-008-023","state":"CLAIMED"}\n', { flag: 'wx' });
    let sessionOpens = 0;
    const result = await runF1StatusOnly({ receipt, openSession: async () => { sessionOpens += 1; throw new Error('must-not-run'); } });
    assert.deepEqual(result, { output: 'F1_HTTP=NOT_OBSERVED', exitCode: 3 });
    assert.equal(sessionOpens, 0);
  });
});
