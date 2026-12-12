import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const output = resolve(here, 'run-02');
await mkdir(output, { recursive: true });
const creationRequestId = randomUUID();
const flowKind = 'SPEC009_UNREGISTERED_FLOW_NEGATIVE';
await writeFile(resolve(output, 'attempt-receipt.json'), `${JSON.stringify({ case: 'AC-009-23-NEG', flowKind, creationRequestId, createdAt: new Date().toISOString(), state: 'PREPARED_BEFORE_POST' }, null, 2)}\n`, { flag: 'wx' });
const result = { authentication: null, authorization: null, flowKindSent: flowKind, openRequestCount: 0, openStatus: null, errorCode: null, unexpectedCode: false, responseHasConversationId: null, visibleHistoryCountBefore: null, visibleHistoryCountAfter: null, visibleHistoryUnchanged: null, unexpectedApiRequests: 0 };
const allowedApiPaths = new Set(['/api/auth/refresh','/api/auth/my-screens','/api/auth/logout','/api/RAG-MarVirtual/conversations/list','/api/RAG-MarVirtual/guided-conversation/v1/open','/api/RAG-MarVirtual/context/clear'].map(path => path.toLowerCase()));
const allowedCodes = new Set(['INVALID_REQUEST','UNSUPPORTED_FLOW','FLOW_NOT_SUPPORTED']);
const validGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(value);
await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints: ['POST /api/RAG-MarVirtual/conversations/list','POST /api/RAG-MarVirtual/guided-conversation/v1/open'] }, async (page, login) => {
  result.authentication = login.authentication;
  result.authorization = login.authorization;
  if (login.authentication !== 'AUTHENTICATED' || login.authorization !== 'HISTORY_ALLOWED') throw new Error('AUTHORIZATION_PRECONDITION_FAILED');
  await page.route('**/api/**', async route => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.toLowerCase();
    if (url.origin !== 'http://localhost:4200' || !allowedApiPaths.has(path)) { result.unexpectedApiRequests += 1; await route.abort(); return; }
    if (path.endsWith('/guided-conversation/v1/open') && request.method() === 'POST') {
      let body = {};
      try { body = request.postDataJSON(); } catch { await route.abort(); return; }
      if (result.openRequestCount !== 0 || body.flowKind !== 'APPLICATION_REGISTRATION') { result.unexpectedApiRequests += 1; await route.abort(); return; }
      result.openRequestCount += 1;
      await route.continue({ postData: JSON.stringify({ flowKind, creationRequestId }) });
      return;
    }
    if (path.endsWith('/guided-conversation/v1/open')) { result.unexpectedApiRequests += 1; await route.abort(); return; }
    await route.continue();
  });
  await page.setViewportSize({ width: 1280, height: 800 });
  const historyResponsePromise = page.waitForResponse(response => new URL(response.url()).pathname.toLowerCase().endsWith('/conversations/list'), { timeout: 15000 }).catch(() => null);
  await page.goto('http://localhost:4200/administracion-accesos', { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'Asistente para acceso a los sistemas', exact: true }).waitFor({ state: 'visible', timeout: 20000 });
  await historyResponsePromise;
  result.visibleHistoryCountBefore = await page.locator('.ai-history-card a[role="listitem"]').count();
  const openResponsePromise = page.waitForResponse(response => new URL(response.url()).pathname.toLowerCase().endsWith('/guided-conversation/v1/open'), { timeout: 15000 }).catch(() => null);
  await page.getByRole('button', { name: 'Dar de alta una aplicación', exact: true }).click();
  const response = await openResponsePromise;
  if (response) {
    result.openStatus = response.status();
    let body = {};
    try { body = await response.json(); } catch { /* status only */ }
    const rawCode = body?.code ?? body?.errorCode;
    result.errorCode = typeof rawCode === 'string' && allowedCodes.has(rawCode) ? rawCode : null;
    result.unexpectedCode = typeof rawCode === 'string' && !allowedCodes.has(rawCode);
    result.responseHasConversationId = validGuid(body?.conversationId);
    for (const key of Object.keys(body)) body[key] = null;
    body = null;
  }
  result.visibleHistoryCountAfter = await page.locator('.ai-history-card a[role="listitem"]').count();
  result.visibleHistoryUnchanged = result.visibleHistoryCountBefore === result.visibleHistoryCountAfter;
});
await writeFile(resolve(output, 'result.json'), `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
process.stdout.write(`AUTH=${result.authentication ?? 'UNKNOWN'} CHAT=${result.authorization ?? 'UNKNOWN'} OPEN_COUNT=${result.openRequestCount} HTTP=${result.openStatus ?? 'NONE'} CODE=${result.errorCode ?? 'NOT_ALLOWLISTED_OR_NONE'} HAS_CONVERSATION_ID=${result.responseHasConversationId ?? 'UNKNOWN'} HISTORY_VISIBLE=${result.visibleHistoryCountBefore ?? 'NONE'}>${result.visibleHistoryCountAfter ?? 'NONE'} UNCHANGED=${result.visibleHistoryUnchanged ?? 'UNKNOWN'} EXTRA_API=${result.unexpectedApiRequests}\n`);
