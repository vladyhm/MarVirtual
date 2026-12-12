import test from 'node:test';
import assert from 'node:assert/strict';
import { parseLocalArgs } from '../src/local-executor.mjs';

test('local executor accepts only fixed actions and QA aliases', () => {
  assert.deepEqual(parseLocalArgs(['preflight']), { action: 'preflight', alias: 'A-CHAT' });
  assert.deepEqual(parseLocalArgs(['login', '--alias', 'A-SIN-CHAT']), { action: 'login', alias: 'A-SIN-CHAT' });
  assert.deepEqual(parseLocalArgs(['f3-status']), { action: 'f3-status', alias: 'A-CHAT' });
  assert.deepEqual(parseLocalArgs(['f1-status']), { action: 'f1-status', alias: 'A-CHAT' });
  assert.deepEqual(parseLocalArgs(['f2-status']), { action: 'f2-status', alias: 'A-CHAT' });
  assert.deepEqual(parseLocalArgs(['f1-status-025']), { action: 'f1-status-025', alias: 'A-CHAT' });
  assert.deepEqual(parseLocalArgs(['f2-status-026']), { action: 'f2-status-026', alias: 'A-CHAT' });
  assert.deepEqual(parseLocalArgs(['prepare-t012-synthetic-chat']), { action: 'prepare-t012-synthetic-chat', alias: 'A-CHAT' });
});
test('local executor rejects arbitrary programs, URLs, credentials and F3 arguments', () => {
  for (const args of [[], ['cmd'], ['login', '--password', 'canary'], ['login', '--alias', 'ROOT'],
    ['preflight', '--url', 'https://example.org'], ['f3-status', '--alias', 'A-CHAT'],
    ['f1-status', '--conversation-id', 'arbitrary'], ['f1-status', '--alias', 'A-SIN-CHAT'],
    ['f2-status', '--conversation-id', 'arbitrary'], ['f2-status', '--alias', 'A-SIN-CHAT'],
    ['f1-status-025', '--conversation-id', 'arbitrary'], ['f1-status-025', '--alias', 'A-SIN-CHAT'],
    ['f2-status-026', '--conversation-id', 'arbitrary'], ['f2-status-026', '--alias', 'A-SIN-CHAT'],
    ['prepare-t012-synthetic-chat', '--conversation-id', 'arbitrary'], ['prepare-t012-synthetic-chat', '--alias', 'A-SIN-CHAT'],
    ['login', '--alias', 'A-CHAT', '--eval', 'canary']]) {
    assert.throws(() => parseLocalArgs(args));
  }
});
