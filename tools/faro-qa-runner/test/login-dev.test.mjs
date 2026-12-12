import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { DEV_LOGIN_URL, parseLoginArgs } from '../src/login-dev.mjs';

test('local login uses the PO URL and accepts the three approved QA aliases', () => {
  assert.equal(DEV_LOGIN_URL, 'http://localhost:4200/login');
  for (const alias of ['A-CHAT', 'A-SIN-CHAT', 'A-MFRIOS']) assert.equal(parseLoginArgs(['--alias', alias]).alias, alias);
  assert.deepEqual(parseLoginArgs([]), { alias: 'A-CHAT' });
});

test('credentials and traversal cannot be supplied through local login arguments', () => {
  for (const args of [['--password', 'CANARY'], ['--url', 'https://example.test'], ['--spec', '../escape'], ['--output', '../escape'], ['--alias', 'someone'], ['--alias', 'A-CHAT', '--alias', 'A-MFRIOS']]) assert.throws(() => parseLoginArgs(args));
  const child = spawnSync(process.execPath, [fileURLToPath(new URL('../src/login-dev.mjs', import.meta.url)), '--password', 'SYNTHETIC-LOCAL-LOGIN-CANARY'], { encoding: 'utf8', timeout: 10000 });
  assert.equal(child.status, 3);
  assert.equal(child.stdout, '');
  assert.equal(child.stderr, 'LOGIN_DEV_ERROR SANITIZED\n');
});
