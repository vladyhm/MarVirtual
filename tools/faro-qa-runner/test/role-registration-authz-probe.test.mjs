import test from 'node:test';
import assert from 'node:assert/strict';
import { openDevQaSession, probeRoleRegistrationAuthorization, probeRoleRegistrationApplicationEligibility } from '../src/login-dev.mjs';

const openPath = 'http://localhost:4200/api/RAG-MarVirtual/role-registration/v1/open';
const cancelPath = 'http://localhost:4200/api/RAG-MarVirtual/role-registration/v1/cancel';
const capturePath = 'http://localhost:4200/api/RAG-MarVirtual/role-registration/v1/capture';
const appProbeEndpoints = ['open', 'capture', 'cancel'].map(name => `POST /api/RAG-MarVirtual/role-registration/v1/${name}`);

test('T020 application probe is opt-in, A-CHAT-only, and restricted to exact routes', async () => {
  await assert.rejects(openDevQaSession({ alias: 'A-SIN-CHAT', allowedEndpoints: appProbeEndpoints, roleRegistrationApplicationEligibilityProbe: true }), /ROLE_REGISTRATION_APPLICATION_PROBE_SCOPE_INVALID/);
  await assert.rejects(openDevQaSession({ alias: 'A-CHAT', allowedEndpoints: appProbeEndpoints.slice(0, 2), roleRegistrationApplicationEligibilityProbe: true }), /ROLE_REGISTRATION_APPLICATION_PROBE_SCOPE_INVALID/);
  await assert.rejects(openDevQaSession({ alias: 'A-CHAT', allowedEndpoints: [...appProbeEndpoints, 'POST /api/RAG-MarVirtual/role-registration/v1/confirm'], roleRegistrationApplicationEligibilityProbe: true }), /ROLE_REGISTRATION_APPLICATION_PROBE_SCOPE_INVALID/);
  await assert.rejects(openDevQaSession({ alias: 'A-CHAT', allowedEndpoints: appProbeEndpoints, roleRegistrationApplicationEligibilityProbe: 'yes' }), /ROLE_REGISTRATION_APPLICATION_PROBE_OPTION_INVALID/);
});

test('T020 retries uncertain open with same id, captures synthetic missing application, and exact-cancels', async () => {
  const calls = [];
  let opens = 0;
  const ids = {
    operationId: '01234567-89ab-4cde-8fab-0123456789ab',
    conversationId: '11234567-89ab-4cde-8fab-0123456789ab',
    viewId: '21234567-89ab-4cde-8fab-0123456789ab', revision: 1,
  };
  const result = await probeRoleRegistrationApplicationEligibility({ alias: 'A-CHAT', accessToken: 'BEARER-CANARY', fetchImpl: async (url, options) => {
    calls.push({ url: String(url), options, body: JSON.parse(options.body) });
    if (String(url) === openPath && ++opens === 1) return { status: 503, json: async () => ({ message: 'PRIVATE-CANARY' }), body: { cancel: async () => {} } };
    if (String(url) === openPath) return { status: 200, json: async () => ({ ...ids }), body: { cancel: async () => {} } };
    if (String(url) === capturePath) return { status: 404, json: async () => ({ code: 'APPLICATION_NOT_ELIGIBLE', message: 'PRIVATE-CANARY' }), body: { cancel: async () => {} } };
    return { status: 200, json: async () => ({ ...ids, status: 'CANCELLED' }), body: { cancel: async () => {} } };
  }});
  assert.deepEqual(calls.map(call => call.url), [openPath, openPath, capturePath, cancelPath]);
  assert.deepEqual(calls[0].body, calls[1].body);
  assert.match(calls[0].body.creationRequestId, /^[0-9a-f-]{36}$/i);
  assert.equal(calls[0].options.headers.Authorization, 'Bearer BEARER-CANARY');
  assert.equal(calls[2].body.field, 'APPLICATION');
  assert.match(calls[2].body.value, /^[0-9a-f-]{36}$/i);
  assert.deepEqual(calls[3].body, { operationId: ids.operationId, conversationId: ids.conversationId, viewId: ids.viewId });
  assert.equal(result.openAttempts, 2);
  assert.equal(result.openState, 'CORRELATED');
  assert.equal(result.captureStatus, 404);
  assert.equal(result.captureCode, 'APPLICATION_NOT_ELIGIBLE');
  assert.equal(result.captureExpected, true);
  assert.equal(result.cancelState, 'CANCELLED');
  assert.equal(result.cancelSameOperation, true);
  for (const secret of ['BEARER-CANARY', 'PRIVATE-CANARY', ids.operationId, ids.conversationId, ids.viewId, calls[0].body.creationRequestId, calls[2].body.value]) {
    assert.equal(JSON.stringify(result).includes(secret), false);
  }
});

test('T020 stops after two uncertain opens without capture or cancel', async () => {
  const calls = [];
  const result = await probeRoleRegistrationApplicationEligibility({ alias: 'A-CHAT', accessToken: 'CANARY', fetchImpl: async (url, options) => {
    calls.push({ url: String(url), body: options.body }); throw new Error('UNCERTAIN-CANARY');
  }});
  assert.deepEqual(calls.map(call => call.url), [openPath, openPath]);
  assert.equal(calls[0].body, calls[1].body);
  assert.equal(result.openState, 'UNVERIFIED');
  assert.equal(result.cancelState, 'NOT_ATTEMPTED');
  assert.equal(JSON.stringify(result).includes('CANARY'), false);
});

test('T020 retries only identical exact cancel when terminal cancellation is not verified', async () => {
  const ids = { operationId: '31234567-89ab-4cde-8fab-0123456789ab', conversationId: '41234567-89ab-4cde-8fab-0123456789ab', viewId: '51234567-89ab-4cde-8fab-0123456789ab', revision: 1 };
  const cancels = [];
  const result = await probeRoleRegistrationApplicationEligibility({ alias: 'A-CHAT', accessToken: 'CANARY', fetchImpl: async (url, options) => {
    if (String(url) === openPath) return { status: 200, json: async () => ({ ...ids }), body: { cancel: async () => {} } };
    if (String(url) === capturePath) return { status: 404, json: async () => ({ code: 'APPLICATION_NOT_ELIGIBLE' }), body: { cancel: async () => {} } };
    cancels.push(JSON.parse(options.body));
    if (cancels.length === 1) return { status: 503, json: async () => ({}), body: { cancel: async () => {} } };
    return { status: 200, json: async () => ({ ...ids, status: 'CANCELLED' }), body: { cancel: async () => {} } };
  }});
  assert.equal(cancels.length, 2);
  assert.deepEqual(cancels[1], cancels[0]);
  assert.equal(result.cancelAttempts, 2);
  assert.equal(result.cancelState, 'CANCELLED');
  assert.equal(result.cancelSameOperation, true);
});

test('SPEC011 negative probe is opt-in, alias-bound, and requires exact endpoint scope', async () => {
  const endpoints = ['POST /api/RAG-MarVirtual/role-registration/v1/open', 'POST /api/RAG-MarVirtual/role-registration/v1/cancel'];
  await assert.rejects(openDevQaSession({ alias: 'A-CHAT', allowedEndpoints: endpoints, roleRegistrationAuthorizationProbe: true }), /ROLE_REGISTRATION_PROBE_SCOPE_INVALID/);
  for (const alias of ['A-SIN-CHAT', 'A-MFRIOS']) {
    await assert.rejects(openDevQaSession({ alias, allowedEndpoints: [endpoints[0]], roleRegistrationAuthorizationProbe: true }), /ROLE_REGISTRATION_PROBE_SCOPE_INVALID/);
  }
  await assert.rejects(openDevQaSession({ alias: 'A-SIN-CHAT', allowedEndpoints: endpoints, roleRegistrationAuthorizationProbe: 'yes' }), /ROLE_REGISTRATION_PROBE_OPTION_INVALID/);
});

test('T020 sends only authenticated open and reports status/code without response body', async () => {
  const calls = [];
  let time = 100;
  const result = await probeRoleRegistrationAuthorization({
    alias: 'A-SIN-CHAT', accessToken: 'SYNTHETIC-BEARER-CANARY', now: () => time += 9,
    fetchImpl: async (url, options) => {
      calls.push({ url: String(url), options });
      return { status: 403, json: async () => ({ code: 'FARO_ADMIN_REQUIRED', message: 'SENSITIVE-CANARY' }), body: { cancel: async () => {} } };
    },
  });
  assert.deepEqual(calls.map(call => call.url), [openPath]);
  assert.equal(calls[0].options.method, 'POST');
  assert.equal(calls[0].options.headers.Authorization, 'Bearer SYNTHETIC-BEARER-CANARY');
  const openBody = JSON.parse(calls[0].options.body);
  assert.deepEqual(Object.keys(openBody), ['creationRequestId']);
  assert.match(openBody.creationRequestId, /^[0-9a-f-]{36}$/i);
  assert.equal(calls[0].options.redirect, 'manual');
  assert.equal(result.status, 403);
  assert.equal(result.code, 'FARO_ADMIN_REQUIRED');
  assert.equal(result.cancelStatus, null);
  assert.equal(result.cancelState, 'NOT_APPLICABLE');
  assert.equal(JSON.stringify(result).includes('CANARY'), false);
  assert.equal(JSON.stringify(result).includes(openBody.creationRequestId), false);
});

test('unexpected successful open is canceled only with the same correlation and exposes no identifiers', async () => {
  const operationId = '01234567-89ab-cdef-0123-456789abcdef';
  const conversationId = '11234567-89ab-cdef-0123-456789abcdef';
  const viewId = '21234567-89ab-cdef-0123-456789abcdef';
  const calls = [];
  const result = await probeRoleRegistrationAuthorization({
    alias: 'A-SIN-CHAT', accessToken: 'SYNTHETIC-BEARER-CANARY',
    fetchImpl: async (url, options) => {
      calls.push({ url: String(url), options });
      if (String(url) === openPath) return { status: 200, json: async () => ({ operationId, conversationId, viewId, revision: 1, name: 'PRIVATE-CANARY' }), body: { cancel: async () => {} } };
      return { status: 200, json: async () => ({ operationId, conversationId, viewId, status: 'CANCELLED' }), body: { cancel: async () => {} } };
    },
  });
  assert.deepEqual(calls.map(call => call.url), [openPath, cancelPath]);
  assert.ok(calls.every(call => call.options.headers.Authorization === 'Bearer SYNTHETIC-BEARER-CANARY'));
  assert.deepEqual(JSON.parse(calls[1].options.body), { operationId, conversationId, viewId });
  assert.equal(result.status, 200);
  assert.equal(result.cancelStatus, 200);
  assert.equal(result.cancelState, 'CANCELLED');
  assert.equal(result.cancelSameOperation, true);
  assert.equal(JSON.stringify(result).includes(operationId), false);
  assert.equal(JSON.stringify(result).includes(conversationId), false);
  assert.equal(JSON.stringify(result).includes(viewId), false);
  assert.equal(JSON.stringify(result).includes('PRIVATE-CANARY'), false);
});

test('probe does not call cancel without complete exact response correlation', async () => {
  let calls = 0;
  const result = await probeRoleRegistrationAuthorization({
    alias: 'A-SIN-CHAT', accessToken: 'SYNTHETIC-BEARER-CANARY',
    fetchImpl: async () => { calls++; return { status: 201, json: async () => ({ operationId: 'missing-view' }), body: { cancel: async () => {} } }; },
  });
  assert.equal(calls, 1);
  assert.equal(result.code, 'CORRELATION_MISSING');
  assert.equal(result.cancelStatus, null);
  assert.equal(result.cancelSameOperation, false);
});

test('lost cancel response retries only the identical correlated cancel in memory', async () => {
  const operationId = '31234567-89ab-cdef-0123-456789abcdef';
  const conversationId = '41234567-89ab-cdef-0123-456789abcdef';
  const viewId = '51234567-89ab-cdef-0123-456789abcdef';
  const cancelRequests = [];
  let opens = 0;
  const result = await probeRoleRegistrationAuthorization({
    alias: 'A-MFRIOS', accessToken: 'SYNTHETIC-BEARER-CANARY',
    fetchImpl: async (url, options) => {
      if (String(url) === openPath) {
        opens++;
        return { status: 201, json: async () => ({ operationId, conversationId, viewId }), body: { cancel: async () => {} } };
      }
      cancelRequests.push(JSON.parse(options.body));
      if (cancelRequests.length === 1) throw new Error('CANARY_LOST_RESPONSE');
      return { status: 200, json: async () => ({ operationId, conversationId, viewId, status: 'CANCELLED' }), body: { cancel: async () => {} } };
    },
  });
  assert.equal(opens, 1);
  assert.equal(cancelRequests.length, 2);
  assert.deepEqual(cancelRequests[0], { operationId, conversationId, viewId });
  assert.deepEqual(cancelRequests[1], cancelRequests[0]);
  assert.equal(result.cancelStatus, 200);
  assert.equal(result.cancelState, 'CANCELLED');
  assert.equal(result.cancelSameOperation, true);
  assert.equal(JSON.stringify(result).includes(operationId), false);
  assert.equal(JSON.stringify(result).includes('CANARY'), false);
});

test('T020 opt-in accepts each approved negative alias and sends at most one open', async () => {
  for (const alias of ['A-SIN-CHAT', 'A-MFRIOS']) {
    const calls = [];
    const result = await probeRoleRegistrationAuthorization({
      alias, accessToken: 'SYNTHETIC-BEARER-CANARY',
      fetchImpl: async url => {
        calls.push(String(url));
        return { status: 403, json: async () => ({ code: 'FARO_ADMIN_REQUIRED' }), body: { cancel: async () => {} } };
      },
    });
    assert.deepEqual(calls, [openPath]);
    assert.equal(result.status, 403);
    assert.equal(result.code, 'FARO_ADMIN_REQUIRED');
  }
});

test('probe rejects positive or unknown aliases before sending a request', async () => {
  for (const alias of ['A-CHAT', 'unknown']) {
    let called = false;
    await assert.rejects(probeRoleRegistrationAuthorization({ alias, accessToken: 'CANARY', fetchImpl: async () => { called = true; } }), /ROLE_REGISTRATION_PROBE_PRECONDITION_FAILED/);
    assert.equal(called, false);
  }
});
