import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const stages = new Set([
  'run-start', 'authenticated', 'home-ready', 'before-plus', 'after-plus', 'after-chat', 'after-view',
  'before-name-submit', 'after-name-submit', 'after-name-response', 'after-name-ui',
  'before-code-submit', 'after-code-submit', 'after-code-response', 'after-code-ui', 'run-failed',
]);
const operations = new Set(['plus-click', 'chat', 'list', 'view', 'capture', 'capture-name', 'capture-code']);
const phases = new Set(['started', 'returned', 'request-observed', 'response-observed', 'failed']);
const endpoints = new Set(['chat', 'list', 'view', 'capture']);
const labels = new Set(['NOT_OBSERVED', 'AUTHENTICATED', 'NOT_AUTHENTICATED']);
const correlations = /^[A-Za-z0-9._:-]{8,128}$/;
const errorCodes = /^[A-Z0-9_]{1,48}$/;
const correlationHeaderNames = ['x-correlation-id', 'x-request-id', 'traceparent'];

export function safeCorrelationFromHeaders(headers) {
  if (!headers || typeof headers !== 'object' || Array.isArray(headers)) return null;
  const names = Object.keys(headers);
  for (const expected of correlationHeaderNames) {
    const actual = names.find((name) => name.toLowerCase() === expected);
    if (!actual) continue;
    const value = headers[actual];
    if (typeof value === 'string' && correlations.test(value)) return value;
  }
  return null;
}

export function addOperationEvent(target, event) {
  if (!Array.isArray(target) || !event || !operations.has(event.operation) || !phases.has(event.phase)) {
    throw new Error('INVALID_OPERATION_EVENT');
  }
  const safe = { operation: event.operation, phase: event.phase };
  if (endpoints.has(event.endpoint)) safe.endpoint = event.endpoint;
  if (event.field === 'name' || event.field === 'code') safe.field = event.field;
  if (typeof event.exactCommand === 'boolean') safe.exactCommand = event.exactCommand;
  if (Number.isInteger(event.status) && event.status >= 100 && event.status <= 599) safe.status = event.status;
  if (typeof event.errorCode === 'string' && errorCodes.test(event.errorCode)) safe.errorCode = event.errorCode;
  if (typeof event.correlationId === 'string' && correlations.test(event.correlationId)) safe.correlationId = event.correlationId;
  target.push(safe);
  return safe;
}

export function safeCheckpointPayload(state) {
  const auth = state?.authentication;
  const conversation = state?.conversation;
  return {
    schemaVersion: 1,
    checkpoint: stages.has(state?.checkpoint) ? state.checkpoint : 'run-failed',
    authentication: auth ? {
      authentication: labels.has(auth.authentication) ? auth.authentication : 'NOT_OBSERVED',
      loginStatus: Number.isInteger(auth.loginStatus) ? auth.loginStatus : null,
      myScreensStatus: Number.isInteger(auth.myScreensStatus) ? auth.myScreensStatus : null,
      historyStatus: Number.isInteger(auth.historyStatus) ? auth.historyStatus : null,
      authorization: auth.authorization === 'HISTORY_ALLOWED' ? 'HISTORY_ALLOWED' : 'NOT_OBSERVED',
    } : null,
    conversation: conversation ? {
      syntheticIntent: conversation.syntheticIntent === true,
      createdByPlus: typeof conversation.createdByPlus === 'boolean' ? conversation.createdByPlus : 'NOT_OBSERVED',
      exactCommandPostCount: Number.isInteger(conversation.exactCommandPostCount)
        ? Math.max(0, conversation.exactCommandPostCount) : null,
      exactCommandBubbleCount: Number.isInteger(conversation.exactCommandBubbleCount)
        ? Math.max(0, conversation.exactCommandBubbleCount) : null,
    } : null,
    operations: Array.isArray(state?.operations)
      ? state.operations.slice(0, 40).map((event) => addOperationEvent([], event))
      : [],
    checks: state?.checks && typeof state.checks === 'object' ? Object.fromEntries(
      Object.entries(state.checks).slice(0, 20).map(([group, values]) => [
        /^[A-Za-z][A-Za-z0-9]{0,40}$/.test(group) && values && typeof values === 'object'
          ? group : 'other',
        Object.fromEntries(Object.entries(values ?? {}).slice(0, 20).map(([key, value]) => [
          /^[A-Za-z][A-Za-z0-9]{0,40}$/.test(key) ? key : 'other', typeof value === 'boolean' ? value : null,
        ])),
      ]),
    ) : {},
    stopReason: typeof state?.stopReason === 'string' && /^[A-Z0-9_]{1,80}$/.test(state.stopReason)
      ? state.stopReason : null,
    cleanup: state?.cleanup?.performedByRunLocalQaCase === true
      ? { performedByRunLocalQaCase: true } : null,
  };
}

export async function writeOperationCheckpoint(directory, sequence, state, write = writeFile) {
  if (!Number.isSafeInteger(sequence) || sequence < 1) throw new Error('INVALID_CHECKPOINT_SEQUENCE');
  if (!stages.has(state?.checkpoint)) throw new Error('INVALID_CHECKPOINT_STAGE');
  await mkdir(directory, { recursive: true });
  const file = `checkpoint-${String(sequence).padStart(2, '0')}-${state.checkpoint}.json`;
  const path = resolve(directory, file);
  await write(path, `${JSON.stringify(safeCheckpointPayload(state), null, 2)}\n`, { flag: 'wx' });
  return file;
}
