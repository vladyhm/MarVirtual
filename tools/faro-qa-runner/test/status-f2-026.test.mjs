import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { runF2Status026 } from '../src/status-f2-026.mjs';

async function withTempReceipt(run) {
  const dir = await mkdtemp(join(tmpdir(), 'faro-f2-026-'));
  try { await run(dir); }
  finally { await rm(dir, { recursive: true, force: true }); }
}

test('PO-008-026 claims its dedicated receipt with wx before one fixed status call', async () => {
  await withTempReceipt(async dir => {
    const receipt = join(dir, 'PO-008-026-F2.json');
    const events = [];
    const result = await runF2Status026({
      receipt,
      now: () => '2026-12-09T00:00:00.000Z',
      write: async (...args) => { events.push({ op: 'write', flag: args[2]?.flag ?? null }); return writeFile(...args); },
      openSession: async options => {
        assert.deepEqual(options, { alias: 'A-CHAT' });
        return {
          result: { authentication: 'AUTHENTICATED' },
          async readF2HttpStatusOnly() {
            events.push({ op: 'request' });
            const claim = JSON.parse(await readFile(receipt, 'utf8'));
            assert.equal(claim.authorization, 'PO-008-026');
            assert.equal(claim.reference, 'F2');
            assert.equal(claim.state, 'CLAIMED');
            return 200;
          },
          async close() { events.push({ op: 'close' }); },
        };
      },
    });
    assert.deepEqual(result, { output: 'F2_HTTP=200', exitCode: 0 });
    assert.equal(events.filter(event => event.op === 'request').length, 1);
    assert.equal(events[0].op, 'write');
    assert.equal(events[0].flag, 'wx');
    assert.ok(events.findIndex(event => event.op === 'write') < events.findIndex(event => event.op === 'request'));
    const finalReceipt = JSON.parse(await readFile(receipt, 'utf8'));
    assert.deepEqual(Object.keys(finalReceipt).sort(), ['at', 'authorization', 'http', 'reference', 'state']);
    assert.equal(finalReceipt.authorization, 'PO-008-026');
    assert.equal(finalReceipt.http, 200);
  });
});

test('consumed PO-008-026 receipt blocks before opening the A-CHAT session', async () => {
  await withTempReceipt(async dir => {
    const receipt = join(dir, 'PO-008-026-F2.json');
    await writeFile(receipt, '{"authorization":"PO-008-026","state":"CLAIMED"}\n', { flag: 'wx' });
    let opens = 0;
    const result = await runF2Status026({ receipt, openSession: async () => { opens += 1; throw new Error('must-not-run'); } });
    assert.deepEqual(result, { output: 'F2_HTTP=NOT_OBSERVED', exitCode: 3 });
    assert.equal(opens, 0);
  });
});
