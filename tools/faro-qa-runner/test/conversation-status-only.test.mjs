import test from 'node:test';
import assert from 'node:assert/strict';
import { createConversationStatusOnlyReader, createF1StatusOnlyReader, createF2StatusOnlyReader, createT012SyntheticConversationWriter } from '../src/login-dev.mjs';

const F3_ID = '457d433e-f36b-1410-89c5-007abd9c3a9b';
const F1_ID = '3a7d433e-f36b-1410-89c5-007abd9c3a9b';
const F2_ID = '3e7d433e-f36b-1410-89c5-007abd9c3a9b';

function fakeResponse(status) {
  const calls = { cancel: 0, json: 0, text: 0 };
  return {
    calls,
    response: {
      status,
      body: {
        async cancel() { calls.cancel += 1; },
      },
      async json() { calls.json += 1; throw new Error('BODY_READ_FORBIDDEN'); },
      async text() { calls.text += 1; throw new Error('BODY_READ_FORBIDDEN'); },
    },
  };
}

test('T012 reader makes exactly one fixed authenticated POST and cancels body without parsing', async () => {
  const synthetic = fakeResponse(200);
  const calls = [];
  const readStatus = createConversationStatusOnlyReader({
    alias: 'A-CHAT',
    getAccessToken: () => 'synthetic-in-memory-token',
    fetchImpl: async (url, options) => {
      calls.push({ url: String(url), options });
      return synthetic.response;
    },
  });

  assert.equal(await readStatus(F3_ID), 200);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'http://localhost:4200/api/RAG-MarVirtual/conversations/open');
  assert.equal(calls[0].options.method, 'POST');
  assert.deepEqual(JSON.parse(calls[0].options.body), { conversationId: F3_ID });
  assert.equal(calls[0].options.headers.Authorization, 'Bearer synthetic-in-memory-token');
  assert.equal(synthetic.calls.cancel, 1);
  assert.equal(synthetic.calls.json, 0);
  assert.equal(synthetic.calls.text, 0);
});

test('T012 reader accepts 404 and sanitizes other statuses and request failures', async () => {
  const notFound = fakeResponse(404);
  const other = fakeResponse(403);
  const reader = response => createConversationStatusOnlyReader({
    alias: 'A-CHAT', getAccessToken: () => 'synthetic-token', fetchImpl: async () => response.response,
  });
  assert.equal(await reader(notFound)(F3_ID), 404);
  assert.equal(notFound.calls.cancel, 1);
  assert.equal(await reader(other)(F3_ID), 'HTTP_STATUS_OTHER');
  assert.equal(other.calls.cancel, 1);
  const failed = createConversationStatusOnlyReader({
    alias: 'A-CHAT', getAccessToken: () => 'synthetic-token', fetchImpl: async () => { throw new Error('secret-bearing error'); },
  });
  assert.equal(await failed(F3_ID), 'REQUEST_FAILED');
});

test('T012 reader rejects other identities before making a request', async () => {
  let calls = 0;
  const reader = createConversationStatusOnlyReader({
    alias: 'A-CHAT', getAccessToken: () => 'synthetic-token', fetchImpl: async () => { calls += 1; throw new Error('unexpected'); },
  });
  assert.equal(await reader('00000000-0000-0000-0000-000000000000'), 'CONVERSATION_ID_NOT_ALLOWED');
  assert.equal(calls, 0);
  assert.throws(() => createConversationStatusOnlyReader({ alias: 'A-SIN-CHAT', getAccessToken: () => 'x' }), /STATUS_ONLY_READER_PRECONDITION_FAILED/);
});

test('PO-008-023 F1 reader has one fixed ID and cancels without parsing', async () => {
  const synthetic = fakeResponse(200);
  const calls = [];
  const readStatus = createF1StatusOnlyReader({
    alias: 'A-CHAT',
    getAccessToken: () => 'synthetic-in-memory-token',
    fetchImpl: async (url, options) => {
      calls.push({ url: String(url), options });
      return synthetic.response;
    },
  });
  assert.equal(readStatus.length, 0, 'F1 method accepts no caller-supplied ID');
  assert.equal(await readStatus(), 200);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'http://localhost:4200/api/RAG-MarVirtual/conversations/open');
  assert.equal(calls[0].options.method, 'POST');
  assert.deepEqual(JSON.parse(calls[0].options.body), { conversationId: F1_ID });
  assert.equal(synthetic.calls.cancel, 1);
  assert.equal(synthetic.calls.json, 0);
  assert.equal(synthetic.calls.text, 0);
});

test('PO-008-023 F1 reader fails closed for other identities and transport results', async () => {
  assert.throws(() => createF1StatusOnlyReader({ alias: 'A-SIN-CHAT', getAccessToken: () => 'x' }), /F1_STATUS_READER_PRECONDITION_FAILED/);
  const other = fakeResponse(403);
  const reader = createF1StatusOnlyReader({ alias: 'A-CHAT', getAccessToken: () => 'synthetic-token', fetchImpl: async () => other.response });
  assert.equal(await reader(), 'HTTP_STATUS_OTHER');
  assert.equal(other.calls.cancel, 1);
  const failed = createF1StatusOnlyReader({ alias: 'A-CHAT', getAccessToken: () => 'synthetic-token', fetchImpl: async () => { throw new Error('synthetic-secret-canary'); } });
  assert.equal(await failed(), 'REQUEST_FAILED');
});

test('PO-008-024 F2 reader is fixed, single-call and cancels body without parsing', async () => {
  const synthetic = fakeResponse(404);
  const calls = [];
  const readStatus = createF2StatusOnlyReader({
    alias: 'A-CHAT',
    getAccessToken: () => 'synthetic-in-memory-token',
    fetchImpl: async (url, options) => { calls.push({ url: String(url), options }); return synthetic.response; },
  });
  assert.equal(readStatus.length, 0, 'F2 method accepts no caller-supplied ID');
  assert.equal(await readStatus(), 404);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'http://localhost:4200/api/RAG-MarVirtual/conversations/open');
  assert.equal(calls[0].options.method, 'POST');
  assert.deepEqual(JSON.parse(calls[0].options.body), { conversationId: F2_ID });
  assert.equal(synthetic.calls.cancel, 1);
  assert.equal(synthetic.calls.json, 0);
  assert.equal(synthetic.calls.text, 0);
});

test('PO-008-024 F2 reader fails closed for other identities and transport results', async () => {
  assert.throws(() => createF2StatusOnlyReader({ alias: 'A-SIN-CHAT', getAccessToken: () => 'x' }), /F2_STATUS_READER_PRECONDITION_FAILED/);
  const other = fakeResponse(403);
  const reader = createF2StatusOnlyReader({ alias: 'A-CHAT', getAccessToken: () => 'synthetic-token', fetchImpl: async () => other.response });
  assert.equal(await reader(), 'HTTP_STATUS_OTHER');
  assert.equal(other.calls.cancel, 1);
  const failed = createF2StatusOnlyReader({ alias: 'A-CHAT', getAccessToken: () => 'synthetic-token', fetchImpl: async () => { throw new Error('synthetic-secret-canary'); } });
  assert.equal(await failed(), 'REQUEST_FAILED');
});

test('PO-008-027 starts only the exact synthetic company command and returns only status plus ID', async () => {
  const calls = [];
  const id = '00000000-0000-4000-8000-000000000027';
  const writer = createT012SyntheticConversationWriter({
    alias: 'A-CHAT', getAccessToken: () => 'synthetic-token',
    fetchImpl: async (url, options) => {
      calls.push({ url: String(url), options });
      return { status: 200, async json() { return { conversationId: id, answer: 'synthetic message content', intent: 'COMPANY_REGISTRATION', users: ['do not persist'] }; } };
    },
  });
  assert.equal(writer.length, 0, 'no caller supplied conversation ID or text');
  assert.deepEqual(await writer(), { status: 200, conversationId: id, error: null });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'http://localhost:4200/api/RAG-MarVirtual/chat');
  assert.equal(calls[0].options.method, 'POST');
  const body = JSON.parse(calls[0].options.body);
  assert.equal(body.question, 'Dar de alta una compañía');
  assert.equal(body.conversationId, null);
  assert.equal(body.companyRegistration.version, 1);
  assert.match(body.companyRegistration.clientViewNonce, /^[0-9a-f-]{36}$/i);
  assert.match(body.companyRegistration.clientRequestId, /^[0-9a-f-]{36}$/i);
  assert.deepEqual(Object.keys(body.companyRegistration).sort(), ['clientRequestId', 'clientViewNonce', 'version']);
});

test('PO-008-027 writer rejects other identities and cancels non-200 body without parsing', async () => {
  assert.throws(() => createT012SyntheticConversationWriter({ alias: 'A-SIN-CHAT', getAccessToken: () => 'x' }), /SYNTHETIC_CHAT_WRITER_PRECONDITION_FAILED/);
  const calls = { cancel: 0, json: 0 };
  const writer = createT012SyntheticConversationWriter({ alias: 'A-CHAT', getAccessToken: () => 'synthetic-token', fetchImpl: async () => ({
    status: 422, body: { async cancel() { calls.cancel += 1; } }, async json() { calls.json += 1; throw new Error('body-read'); },
  }) });
  assert.deepEqual(await writer(), { status: 422, conversationId: null, error: 'CHAT_HTTP_NOT_200' });
  assert.equal(calls.cancel, 1);
  assert.equal(calls.json, 0);
});
