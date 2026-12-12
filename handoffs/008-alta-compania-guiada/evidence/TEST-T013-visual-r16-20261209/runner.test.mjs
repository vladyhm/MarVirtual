import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { test } from 'node:test';
import { installT013R16Observers, T013_R16_ROUTES } from './runner.mjs';

test('r16 instala request/response listeners y arma response antes de activar el botón', async () => {
  const page = new EventEmitter();
  let waiter;
  page.waitForResponse = (predicate) => new Promise((resolve) => { waiter = { predicate, resolve }; });
  const observer = installT013R16Observers(page);
  let activated = false;
  const button = {
    async click() {
      assert.equal(page.listenerCount('request'), 1);
      assert.equal(page.listenerCount('response'), 1);
      assert.ok(waiter, 'response waiter is armed before click');
      activated = true;
      const request = {
        method: () => 'POST',
        url: () => `http://localhost:4200${T013_R16_ROUTES.companyView.path}`,
      };
      const response = {
        request: () => request,
        status: () => 200,
        headerValue: async (name) => name === 'x-correlation-id'
          ? '12345678-1234-1234-1234-123456789abc'
          : null,
        headers: () => { throw new Error('unallowlisted headers must not be read'); },
      };
      page.emit('request', request);
      page.emit('response', response);
      assert.equal(waiter.predicate(response), true);
      waiter.resolve(response);
    },
  };

  const result = await observer.activateAndWait('companyView', button);
  assert.equal(activated, true);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.deepEqual(result, {
    operation: 'companyView',
    method: 'POST',
    path: T013_R16_ROUTES.companyView.path,
    status: 200,
    correlationId: '12345678-1234-1234-1234-123456789abc',
  });
  assert.equal(JSON.stringify(result).includes('synthetic-secret-canary'), false);
  assert.equal(JSON.stringify(result).includes('body'), false);
  assert.equal(observer.observed.length, 1);
  assert.equal(observer.observed[0].operation, 'companyView');
  assert.equal(observer.observed[0].status, 200);
  assert.ok(Number.isInteger(observer.observed[0].durationMs));
  assert.equal(observer.observed[0].correlationId, '12345678-1234-1234-1234-123456789abc');
  observer.dispose();
});

test('r16 allowlist usa endpoints actuales exactos y rechaza rutas legacy', () => {
  assert.equal(T013_R16_ROUTES.open.path, '/api/RAG-MarVirtual/guided-conversation/v1/open');
  assert.equal(T013_R16_ROUTES.companyView.path, '/api/RAG-MarVirtual/company-registration/v1/view');
  assert.equal(T013_R16_ROUTES.companyCapture.path, '/api/RAG-MarVirtual/company-registration/v1/capture');
  assert.equal(T013_R16_ROUTES.cancel.path, '/api/RAG-MarVirtual/guided-conversation/v1/cancel');
  assert.equal(Object.values(T013_R16_ROUTES).some(({ path }) => path.endsWith('/chat')), false);
  assert.equal(Object.values(T013_R16_ROUTES).some(({ path }) => path.endsWith('/reject')), false);
});
