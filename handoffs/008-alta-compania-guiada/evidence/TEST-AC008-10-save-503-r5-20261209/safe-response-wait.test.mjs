import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyRunnerError, waitForPostResponseSafely } from './safe-response-wait.mjs';

test('timeout de un waiter concurrente queda observado mientras se espera otro evento', async () => {
  const page = { waitForResponse: () => Promise.reject(new Error('Timeout 20000ms exceeded. URL contained sensitive details')) };
  const first = waitForPostResponseSafely(page, '/api/company-registration/v1/view', 20000);
  const second = Promise.resolve('other operation');
  assert.equal(await second, 'other operation');
  assert.deepEqual(await first, { response: null, error: 'WAIT_TIMEOUT' });
});

test('matcher captura únicamente POST y ruta exacta', async () => {
  let predicate;
  const response = { request: () => ({ method: () => 'POST', url: () => 'http://localhost:4200/api/company-registration/v1/view' }) };
  const page = { waitForResponse: (matcher, options) => { predicate = matcher; assert.equal(options.timeout, 20); return Promise.resolve(response); } };
  const pending = waitForPostResponseSafely(page, '/api/company-registration/v1/view', 20);
  assert.equal(predicate(response), true);
  assert.equal(predicate({ request: () => ({ method: () => 'GET', url: () => 'http://localhost:4200/api/company-registration/v1/view' }) }), false);
  assert.equal((await pending).response, response);
});

test('errores del runner se reducen a código no sensible', () => {
  assert.equal(classifyRunnerError(new Error('Timeout 20s at https://host/?token=secret')), 'WAIT_TIMEOUT');
  assert.equal(classifyRunnerError(new Error('Bearer sensitive-value')), 'WAIT_FAILED');
});
