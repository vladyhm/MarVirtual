import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateExpectation } from '../src/expectations.mjs';

test('A-CHAT PASS requires authentication, protected UI/history, screens and normal cleanup', () => {
  assert.deepEqual(evaluateExpectation('A-CHAT', 200, 200, null, 200, 204, 200, 1, '/administracion-accesos', ['/login', '/administracion-accesos']), {
    authentication: 'AUTHENTICATED', authorization: 'PROTECTED_HISTORY_ALLOWED', pass: true,
  });
  for (const invalidLogin of [401, null]) {
    assert.equal(evaluateExpectation('A-CHAT', invalidLogin, 200, null, 200, 204, 200, 1, '/administracion-accesos', ['/login', '/administracion-accesos']).pass, false);
  }
  for (const invalidHistory of [403, 401, null]) {
    assert.equal(evaluateExpectation('A-CHAT', 200, invalidHistory, null, 200, 204, 200, 1, '/administracion-accesos', ['/login', '/administracion-accesos']).pass, false);
  }
  for (const invalidCleanup of [null, 401, 403]) {
    assert.equal(evaluateExpectation('A-CHAT', 200, 200, null, invalidCleanup, 204, 200, 1, '/administracion-accesos', ['/login', '/administracion-accesos']).pass, false);
    assert.equal(evaluateExpectation('A-CHAT', 200, 200, null, 200, invalidCleanup, 200, 1, '/administracion-accesos', ['/login', '/administracion-accesos']).pass, false);
  }
  assert.equal(evaluateExpectation('A-CHAT', 200, 200, null, 200, 204, 200, 0, '/login', ['/login']).pass, false);
});

for (const alias of ['A-SIN-CHAT', 'A-MFRIOS']) {
  test(`${alias} PASS requires login, empty-screen UI guard and both exact server denials`, () => {
    const uiGuard = ['/login', '/administracion-accesos', '/login'];
    assert.equal(evaluateExpectation(alias, 200, 403, 403, 200, null, 200, 0, '/login', uiGuard).pass, true);
    assert.equal(evaluateExpectation(alias, 401, 403, 403, 200, null, 200, 0, '/login', uiGuard).pass, false);
    assert.equal(evaluateExpectation(alias, 200, 401, 403, 200, null, 200, 0, '/login', uiGuard).pass, false);
    assert.equal(evaluateExpectation(alias, 200, 200, 403, 200, null, 200, 0, '/login', uiGuard).pass, false);
    for (const invalidConfirm of [200, 401, null]) {
      assert.equal(evaluateExpectation(alias, 200, 403, invalidConfirm, 200, null, 200, 0, '/login', uiGuard).pass, false);
    }
    assert.equal(evaluateExpectation(alias, 200, 403, 403, null, null, 200, 0, '/login', uiGuard).pass, false);
    assert.equal(evaluateExpectation(alias, 200, 403, 403, 200, null, 401, null, '/login', uiGuard).pass, false);
    assert.equal(evaluateExpectation(alias, 200, 403, 403, 200, null, 200, 1, '/administracion-accesos', uiGuard).pass, false);
    assert.equal(evaluateExpectation(alias, 200, null, null, null, null, null, null, '/login', ['/login']).pass, false);
  });
}
