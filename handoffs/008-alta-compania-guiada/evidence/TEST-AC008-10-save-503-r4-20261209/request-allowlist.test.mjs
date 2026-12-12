import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPassThroughAllowlist, isPassThroughAllowed } from './request-allowlist.mjs';

const paths = {
  chat: '/api/rag-marvirtual/chat', view: '/api/rag-marvirtual/company-registration/v1/view',
  capture: '/api/rag-marvirtual/company-registration/v1/capture', status: '/api/rag-marvirtual/company-registration/v1/status',
  confirm: '/api/rag-marvirtual/company-registration/v1/confirm', reject: '/api/rag-marvirtual/company-registration/v1/reject',
  openConversation: '/api/rag-marvirtual/conversations/open', logout: '/api/auth/logout', contextClear: '/api/rag-marvirtual/context/clear',
};

test('r4 normaliza método y ruta para las ocho rutas ya autorizadas', () => {
  const allowed = buildPassThroughAllowlist(paths);
  for (const key of ['chat', 'view', 'capture', 'status', 'reject', 'openConversation', 'logout', 'contextClear']) {
    assert.equal(isPassThroughAllowed(allowed, 'POST', paths[key]), true, `${key} debe pasar`);
  }
});

test('confirm queda fuera del pass-through y un método distinto no pasa', () => {
  const allowed = buildPassThroughAllowlist(paths);
  assert.equal(isPassThroughAllowed(allowed, 'POST', paths.confirm), false);
  assert.equal(isPassThroughAllowed(allowed, 'GET', paths.chat), false);
});
