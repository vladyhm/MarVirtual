import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

test('unknown credential-like CLI arguments are rejected without echoing their value', () => {
  const here = dirname(fileURLToPath(import.meta.url));
  const cli = resolve(here, '..', 'src', 'cli.mjs');
  const canary = 'SYNTHETIC-CLI-CREDENTIAL-CANARY';
  const child = spawnSync(process.execPath, [cli, '--password', canary], { encoding: 'utf8', timeout: 10000 });
  assert.equal(child.status, 3);
  assert.equal(child.stdout, '');
  assert.equal(child.stderr, 'RUNNER_ERROR RUNNER_ERROR_SANITIZED\n');
  assert.equal(child.stderr.includes(canary), false);
});

test('A-MFRIOS is explicitly authorized only for the suite-scoped negative endpoints', async () => {
  const here = dirname(fileURLToPath(import.meta.url));
  const suite = JSON.parse(await readFile(resolve(here, '..', 'suites', '007.json'), 'utf8'));
  assert.equal(suite.readerAliases.includes('A-MFRIOS'), true);
  assert.equal(suite.authorizedAliases.includes('A-MFRIOS'), true);
  assert.deepEqual(suite.endpointAllowlist['A-MFRIOS'].slice(-2), ['history-list', 'company-confirm']);
  assert.equal(suite.expectations['A-MFRIOS'].historyList.requiredStatus, 403);
  assert.equal(suite.expectations['A-MFRIOS'].companyConfirm.requiredStatus, 403);
});
