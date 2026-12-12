import test from 'node:test';
import assert from 'node:assert/strict';
import { safeSqlError } from '../src/t016-http-fixture.mjs';

test('T016 SQL failure keeps only allowlisted process code, numeric exit and SQL Msg number', () => {
  const result = safeSqlError({
    code: 1,
    status: 1,
    stdout: 'T016_FIXTURE_FAIL|secret-canary',
    stderr: 'Msg 547, Level 16, State 0, Server private-host, Line 1\nsecret-canary',
    message: 'private error secret-canary',
  });

  assert.deepEqual(result, {
    code: 'SQLCMD_NONZERO',
    execFileCode: null,
    exitCode: 1,
    sqlErrorNumber: 547,
  });
  assert.equal(JSON.stringify(result).includes('secret-canary'), false);
});

test('T016 timeout is classified without preserving raw error text', () => {
  const result = safeSqlError({ code: 'ETIMEDOUT', message: 'private timeout detail' });
  assert.deepEqual(result, {
    code: 'SQL_TIMEOUT',
    execFileCode: 'ETIMEDOUT',
    exitCode: null,
    sqlErrorNumber: null,
  });
});

test('T016 unknown process error code is dropped', () => {
  const result = safeSqlError({ code: 'PRIVATE_CODE', message: 'private detail' });
  assert.deepEqual(result, {
    code: 'SQLCMD_FAILED',
    execFileCode: null,
    exitCode: null,
    sqlErrorNumber: null,
  });
});

test('T016 ambiguous SQL Msg numbers fail closed', () => {
  const result = safeSqlError({
    code: 1,
    status: 1,
    stderr: 'Msg 547, Level 16\nMsg 2627, Level 14',
  });
  assert.equal(result.sqlErrorNumber, null);
});
