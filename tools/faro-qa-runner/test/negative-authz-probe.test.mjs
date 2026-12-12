import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyNegativeAuthorization, probeNegativeAuthorization, readMyScreensCount } from '../src/login-dev.mjs';

test('my-screens stores only an integer count and erases parsed identity/screen details', async () => {
  const payload = {
    userId: 'SYNTHETIC-USER-CANARY', applicationId: 'SYNTHETIC-APP-CANARY',
    screens: [{ Id: 'SYNTHETIC-ID-CANARY', Code: 'SYNTHETIC-CODE-CANARY', Route: '/private', Title: 'SYNTHETIC-TITLE-CANARY', SortOrder: 1 }],
  };
  const count = await readMyScreensCount({ json: async () => payload });
  assert.equal(count, 1);
  assert.deepEqual(payload, { userId: null, applicationId: null, screens: null });
  assert.equal(JSON.stringify({ myScreensCount: count, myScreensStatus: 200, myScreensDurationMs: 12 }).includes('CANARY'), false);
  assert.equal(await readMyScreensCount({ json: async () => ({ userId: 'CANARY', screens: [] }) }), 0);
});

test('my-screens malformed bodies fail closed without returning payload details', async () => {
  for (const payload of [null, [], {}, { screens: 'not-an-array' }, { screens: null }]) {
    assert.equal(await readMyScreensCount({ json: async () => payload }), null);
  }
  assert.equal(await readMyScreensCount({ json: async () => { throw new Error('SYNTHETIC-SECRET-CANARY'); } }), null);
});

test('negative probe uses only the two exact routes and returns status/duration without body', async () => {
  const calls = [];
  let cancelled = 0;
  const result = await probeNegativeAuthorization({ alias: 'A-MFRIOS', accessToken: 'SYNTHETIC-BEARER-CANARY', now: (() => { let value = 100; return () => value += 7; })(),
    fetchImpl: async (url, options) => {
      calls.push({ url: String(url), options });
      return { status: 403, body: { cancel: async () => { cancelled++; } } };
    },
  });
  assert.deepEqual(calls.map(call => call.url), [
    'http://localhost:4200/api/RAG-MarVirtual/conversations/list',
    'http://localhost:4200/api/RAG-MarVirtual/company-registration/v1/confirm',
  ]);
  assert.deepEqual(calls.map(call => call.options.method), ['POST', 'POST']);
  assert.ok(calls.every(call => call.options.headers.Authorization === 'Bearer SYNTHETIC-BEARER-CANARY'));
  assert.deepEqual(JSON.parse(calls[0].options.body), {});
  const confirm = JSON.parse(calls[1].options.body);
  for (const field of ['conversationId', 'viewId', 'operationId']) assert.match(confirm[field], /^[0-9a-f-]{36}$/i);
  assert.equal(confirm.revision, 1);
  assert.ok(calls.every(call => call.options.redirect === 'manual'));
  assert.equal(cancelled, 2);
  assert.deepEqual(result, { history: { status: 403, durationMs: 7 }, 'company-confirm': { status: 403, durationMs: 7 } });
  assert.equal(JSON.stringify(result).includes('CANARY'), false);
});

test('negative probe fails closed for positive aliases and never accepts a caller supplied path', async () => {
  let invoked = false;
  await assert.rejects(probeNegativeAuthorization({ alias: 'A-CHAT', accessToken: 'CANARY', fetchImpl: async () => { invoked = true; } }), /NEGATIVE_PROBE_PRECONDITION_FAILED/);
  assert.equal(invoked, false);
  await assert.rejects(probeNegativeAuthorization({ alias: 'A-SIN-CHAT', accessToken: '', fetchImpl: async () => { invoked = true; } }), /NEGATIVE_PROBE_PRECONDITION_FAILED/);
  assert.equal(invoked, false);
});

test('probe transport failures are sanitized and body cancellation errors do not leak data', async () => {
  const errors = [];
  const result = await probeNegativeAuthorization({ alias: 'A-SIN-CHAT', accessToken: 'SYNTHETIC-SECRET-CANARY', fetchImpl: async () => { throw new Error('SYNTHETIC-SECRET-CANARY https://private.invalid/path'); } });
  errors.push(JSON.stringify(result));
  assert.deepEqual(result, { history: { status: null, durationMs: result.history.durationMs }, 'company-confirm': { status: null, durationMs: result['company-confirm'].durationMs } });
  assert.equal(errors.join('').includes('SYNTHETIC-SECRET-CANARY'), false);
  assert.equal(errors.join('').includes('private.invalid'), false);
  const cancellation = await probeNegativeAuthorization({ alias: 'A-MFRIOS', accessToken: 'CANARY', fetchImpl: async () => ({ status: 403, body: { cancel: async () => { throw new Error('CANARY BODY'); } } }) });
  assert.deepEqual(cancellation, { history: { status: null, durationMs: cancellation.history.durationMs }, 'company-confirm': { status: null, durationMs: cancellation['company-confirm'].durationMs } });
});

test('negative authorization requires login success and exact 403 on both endpoints', () => {
  const bothDenied = { history: { status: 403 }, 'company-confirm': { status: 403 } };
  assert.deepEqual(classifyNegativeAuthorization(200, bothDenied), { authentication: 'AUTHENTICATED', authorization: 'BOTH_ENDPOINTS_DENIED', pass: true });
  for (const status of [null, 400, 401, 302, 200, 500]) {
    assert.equal(classifyNegativeAuthorization(200, { history: { status }, 'company-confirm': { status: 403 } }).pass, false);
    assert.equal(classifyNegativeAuthorization(200, { history: { status: 403 }, 'company-confirm': { status } }).pass, false);
  }
  assert.equal(classifyNegativeAuthorization(401, bothDenied).pass, false);
  assert.equal(classifyNegativeAuthorization(null, bothDenied).authentication, 'NOT_VERIFIED');
  assert.equal(classifyNegativeAuthorization(200, { history: { status: 401 }, 'company-confirm': { status: 403 } }).authorization, 'AUTHENTICATED_BUT_ENDPOINT_UNAUTHENTICATED');
  assert.equal(classifyNegativeAuthorization(200, { history: { status: 403 }, 'company-confirm': { status: 400 } }).authorization, 'REQUEST_VALIDATION_FAILED');
  assert.equal(classifyNegativeAuthorization(200, { history: { status: 403 }, 'company-confirm': { status: 302 } }).authorization, 'REDIRECTED');
});
