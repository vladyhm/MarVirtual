import test from 'node:test';
import assert from 'node:assert/strict';
import { buildResult } from '../src/safe-output.mjs';

test('public output is allow-listed and drops synthetic credential canaries', () => {
  const canary = 'SYNTHETIC-CREDENTIAL-CANARY-DO-NOT-LEAK';
  const result = buildResult({
    spec: '007',
    alias: 'A-CHAT',
    candidateSha256: 'a'.repeat(64),
    candidateUrl: 'http://127.0.0.1:4218',
    mode: 'run',
    stage: 'login-submit',
    authentication: 'NOT_RUN',
    access: 'NOT_RUN',
    events: [{ endpoint: 'auth-login', status: 200, durationMs: 25, body: canary, token: canary, cookie: canary, headers: canary }],
    rawError: canary,
    password: canary,
    username: canary,
    outcome: 'PREFLIGHT_READY',
  });
  const serialized = JSON.stringify(result);
  assert.equal(serialized.includes(canary), false);
  assert.equal(Object.hasOwn(result, 'rawError'), false);
  assert.deepEqual(Object.keys(result.events[0]).sort(), ['durationMs', 'endpoint', 'status']);
  assert.equal(result.events[0].status, 200);
});
