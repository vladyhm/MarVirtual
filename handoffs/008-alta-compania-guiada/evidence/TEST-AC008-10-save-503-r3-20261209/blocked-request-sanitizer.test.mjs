import test from 'node:test';
import assert from 'node:assert/strict';
import { recordBlockedRequest, sanitizeBlockedRequest } from './blocked-request-sanitizer.mjs';

test('registra método y ruta conocida sin query ni datos de URL', () => {
  const row = sanitizeBlockedRequest('POST', 'http://localhost:4200/api/RAG-MarVirtual/chat?email=synthetic%40example.test&token=CANARY', 'NOT_ALLOWLISTED');
  assert.deepEqual(row, { method: 'POST', path: '/api/rag-marvirtual/chat', reason: 'NOT_ALLOWLISTED' });
  assert.equal(JSON.stringify(row).includes('CANARY'), false);
  assert.equal(JSON.stringify(row).includes('synthetic'), false);
});

test('no expone segmentos dinámicos de rutas que no estén en allowlist', () => {
  assert.deepEqual(sanitizeBlockedRequest('POST', 'http://localhost:4200/api/RAG-MarVirtual/conversations/00000000-0000-0000-0000-000000000000?x=CANARY', 'NOT_ALLOWLISTED'), {
    method: 'POST', path: 'UNCLASSIFIED_API_PATH', reason: 'NOT_ALLOWLISTED',
  });
});

test('agrega duplicados y limita cantidad de entradas sin guardar URL', () => {
  const rows = [];
  recordBlockedRequest(rows, 'GET', 'http://localhost:4200/api/auth/my-screens?token=CANARY', 'ORIGIN_MISMATCH');
  recordBlockedRequest(rows, 'GET', 'http://localhost:4200/api/auth/my-screens?token=OTHER', 'ORIGIN_MISMATCH');
  recordBlockedRequest(rows, 'POST', 'http://localhost:4200/api/RAG-MarVirtual/chat', 'NOT_ALLOWLISTED', 1);
  assert.deepEqual(rows, [{ key: 'GET /api/auth/my-screens ORIGIN_MISMATCH', method: 'GET', path: '/api/auth/my-screens', reason: 'ORIGIN_MISMATCH', count: 2 }]);
});
