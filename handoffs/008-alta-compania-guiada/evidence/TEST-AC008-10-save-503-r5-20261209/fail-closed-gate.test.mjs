import test from 'node:test';
import assert from 'node:assert/strict';
import { createUnexpectedApiGate, waitUnlessUnexpectedApi } from './fail-closed-gate.mjs';

test('unexpectedApiBlocked > 0 detiene avance y evita Guardar', async () => {
  const gate = createUnexpectedApiGate();
  let continued = false;
  let saveClicks = 0;
  let finish;
  const nextStep = new Promise(resolve => { finish = resolve; }).then(value => { continued = true; return value; });
  const observed = waitUnlessUnexpectedApi(nextStep, gate.firstBlocked);
  gate.record({ method: 'POST', path: '/api/rag-marvirtual/conversations/list', reason: 'NOT_ALLOWLISTED' });
  const result = await observed;
  assert.equal(gate.blockedCount(), 1);
  assert.deepEqual(result, { stopped: true, event: { method: 'POST', path: '/api/rag-marvirtual/conversations/list', reason: 'NOT_ALLOWLISTED' } });
  assert.equal(continued, false);
  if (!result.stopped && gate.blockedCount() === 0) saveClicks += 1;
  assert.equal(saveClicks, 0);
  finish('late step completion');
});

test('sin ruta bloqueada el paso termina normalmente', async () => {
  const gate = createUnexpectedApiGate();
  assert.deepEqual(await waitUnlessUnexpectedApi(Promise.resolve('ok'), gate.firstBlocked), { stopped: false, value: 'ok' });
  assert.equal(gate.blockedCount(), 0);
});
