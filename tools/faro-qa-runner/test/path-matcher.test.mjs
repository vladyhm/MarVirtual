import test from 'node:test';
import assert from 'node:assert/strict';
import { samePathname } from '../src/path-matcher.mjs';

test('samePathname ignores case in API route segments but requires an exact path', () => {
  const expected = '/api/RAG-MarVirtual/user-registration/v1/capture';
  assert.equal(samePathname('/api/rag-marvirtual/user-registration/v1/capture', expected), true);
  assert.equal(samePathname('/API/RAG-MARVIRTUAL/USER-REGISTRATION/V1/CAPTURE', expected), true);
  assert.equal(samePathname('/api/RAG-MarVirtual/user-registration/v1/view', expected), false);
  assert.equal(samePathname(`${expected}/extra`, expected), false);
  assert.equal(samePathname(null, expected), false);
  assert.equal(samePathname(expected, undefined), false);
});
