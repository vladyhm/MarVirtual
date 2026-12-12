import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { addOperationEvent, safeCheckpointPayload, safeCorrelationFromHeaders, writeOperationCheckpoint } from '../src/operation-checkpoints.mjs';

test('correlation extraction reads only an allowlisted header value and drops every other header/body', () => {
  const correlation = 'opaque-correlation-20261209';
  const canary = 'AUTH-COOKIE-BODY-CANARY-DO-NOT-LEAK';
  const reads = [];
  const headers = new Proxy({
    Authorization: canary,
    'Set-Cookie': canary,
    'X-Correlation-Id': correlation,
    'X-Request-Id': 'secondary-correlation-12345',
  }, {
    get(target, property, receiver) {
      reads.push(String(property));
      return Reflect.get(target, property, receiver);
    },
  });

  const result = safeCorrelationFromHeaders(headers);

  assert.equal(result, correlation);
  assert.deepEqual(reads, ['X-Correlation-Id']);
  assert.equal(JSON.stringify({ correlationId: result }).includes(canary), false);
  assert.equal(safeCorrelationFromHeaders({ 'x-request-id': 'too short' }), null);
});

test('operation checkpoints preserve only stage, observed request metadata, and response status', async () => {
  const canary = 'PRIVATE-BODY-TOKEN-DO-NOT-LEAK';
  const operations = [];
  addOperationEvent(operations, { operation: 'plus-click', phase: 'started', token: canary });
  addOperationEvent(operations, { operation: 'chat', phase: 'request-observed', endpoint: 'chat', exactCommand: true, body: canary });
  addOperationEvent(operations, { operation: 'view', phase: 'response-observed', endpoint: 'view', status: 200, headers: canary });
  const payload = safeCheckpointPayload({
    checkpoint: 'after-view',
    authentication: { authentication: 'AUTHENTICATED', loginStatus: 200, historyStatus: 200, password: canary },
    conversation: { syntheticIntent: true, createdByPlus: true, exactCommandPostCount: 1, commandBody: canary },
    operations,
    stopReason: 'VIEW_NOT_200',
    rawError: canary,
  });
  const serialized = JSON.stringify(payload);
  assert.equal(serialized.includes(canary), false);
  assert.deepEqual(payload.operations.map(({ operation, phase }) => [operation, phase]), [
    ['plus-click', 'started'], ['chat', 'request-observed'], ['view', 'response-observed'],
  ]);
  assert.equal(payload.operations[2].status, 200);
  assert.equal(payload.conversation.exactCommandPostCount, 1);
  assert.equal(Object.hasOwn(payload, 'rawError'), false);
});

test('checkpoint files use exclusive creation and reject an existing checkpoint', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'faro-checkpoint-'));
  try {
    const state = { checkpoint: 'before-plus', conversation: { syntheticIntent: true }, operations: [] };
    const file = await writeOperationCheckpoint(directory, 1, state);
    assert.equal(file, 'checkpoint-01-before-plus.json');
    const text = await readFile(join(directory, file), 'utf8');
    assert.equal(JSON.parse(text).checkpoint, 'before-plus');
    await assert.rejects(writeOperationCheckpoint(directory, 1, state), { code: 'EEXIST' });
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('unobserved actions remain explicitly unknown and unsafe checkpoint identifiers are rejected', async () => {
  const payload = safeCheckpointPayload({
    checkpoint: 'home-ready',
    conversation: { syntheticIntent: true, createdByPlus: 'unknown', exactCommandPostCount: null },
  });
  assert.equal(payload.conversation.createdByPlus, 'NOT_OBSERVED');
  assert.equal(payload.conversation.exactCommandPostCount, null);
  assert.throws(() => addOperationEvent([], { operation: 'arbitrary-url', phase: 'started' }), /INVALID_OPERATION_EVENT/);
  await assert.rejects(writeOperationCheckpoint(tmpdir(), 1, { checkpoint: '../outside' }), /INVALID_CHECKPOINT_STAGE/);
});
