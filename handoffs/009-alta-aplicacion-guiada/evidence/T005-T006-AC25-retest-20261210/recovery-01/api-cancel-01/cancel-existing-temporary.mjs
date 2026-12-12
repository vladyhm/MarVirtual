import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const output = resolve(here, 'run-01');
await mkdir(output, { recursive: false });
const correlation = JSON.parse(await readFile(resolve(here, '../../run-01/correlation.json'), 'utf8'));
const validGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(value);
if (correlation.case !== 'AC-009-25' || correlation.flowKind !== 'APPLICATION_REGISTRATION' || ![correlation.creationRequestId, correlation.cancelRequestId, correlation.conversationId].every(validGuid)) throw new Error('CORRELATION_PRECONDITION_FAILED');
const result = { authentication: null, authorization: null, refreshStatus: null, cancelRequestCount: 0, cancelHttp: null, cancelState: null, cancelCode: null, sqlCleanup: 'NOT_RUN', cleanupCounts: null, stage: null };
await writeFile(resolve(output, 'target-correlation.json'), `${JSON.stringify({ case: correlation.case, flowKind: correlation.flowKind, creationRequestId: correlation.creationRequestId, cancelRequestId: correlation.cancelRequestId, conversationId: correlation.conversationId }, null, 2)}\n`, { flag: 'wx' });
let bearer = '';
const pathOf = request => new URL(request.url()).pathname.toLowerCase();
const resultFromLogin = await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints: ['POST /api/RAG-MarVirtual/guided-conversation/v1/cancel'] }, async (page, login) => {
  result.authentication = login.authentication;
  result.authorization = login.authorization;
  if (login.authentication !== 'AUTHENTICATED' || login.authorization !== 'HISTORY_ALLOWED') { result.stage = 'AUTHORIZATION_PRECONDITION_FAILED'; return; }
  await page.route('**/api/**', async route => {
    const request = route.request();
    const path = pathOf(request);
    if (['/auth/refresh', '/auth/my-screens', '/auth/logout', '/context/clear'].some(suffix => path.endsWith(suffix))) { await route.continue(); return; }
    if (path.endsWith('/guided-conversation/v1/cancel') && request.method() === 'POST') {
      let body = {};
      try { body = request.postDataJSON(); } catch { await route.abort(); return; }
      if (result.cancelRequestCount !== 0 || body.conversationId !== correlation.conversationId || body.cancelRequestId !== correlation.cancelRequestId) { await route.abort(); return; }
      result.cancelRequestCount += 1;
      await route.continue();
      return;
    }
    await route.abort();
  });
  const refreshPromise = page.waitForResponse(response => pathOf(response.request()).endsWith('/auth/refresh'), { timeout: 15000 }).catch(() => null);
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => undefined);
  const refresh = await refreshPromise;
  if (!refresh) { result.stage = 'AUTH_REFRESH_NOT_OBSERVED'; return; }
  result.refreshStatus = refresh.status();
  if (refresh.status() < 200 || refresh.status() >= 300) { result.stage = 'AUTH_REFRESH_REJECTED'; return; }
  let payload = {};
  try { payload = await refresh.json(); } catch { result.stage = 'AUTH_REFRESH_BODY_INVALID'; return; }
  bearer = typeof payload.accessToken === 'string' && payload.accessToken ? payload.accessToken : typeof payload.token === 'string' && payload.token ? payload.token : '';
  for (const key of Object.keys(payload)) payload[key] = null;
  payload = null;
  if (!bearer) { result.stage = 'ACCESS_TOKEN_NOT_PRESENT'; return; }
  const cancel = await page.evaluate(async ({ conversationId, cancelRequestId, token }) => {
    const response = await fetch('/api/RAG-MarVirtual/guided-conversation/v1/cancel', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ conversationId, cancelRequestId }), cache: 'no-store', redirect: 'manual',
    });
    let body = {};
    try { body = await response.json(); } catch { /* status only */ }
    const state = typeof body?.state === 'string' && /^[A-Z_]{1,40}$/u.test(body.state) ? body.state : null;
    const rawCode = body?.code ?? body?.errorCode;
    const code = typeof rawCode === 'string' && /^[A-Z0-9_]{1,48}$/u.test(rawCode) ? rawCode : null;
    for (const key of Object.keys(body)) body[key] = null;
    body = null;
    return { status: response.status, state, code };
  }, { conversationId: correlation.conversationId, cancelRequestId: correlation.cancelRequestId, token: bearer });
  result.cancelHttp = cancel.status;
  result.cancelState = cancel.state;
  result.cancelCode = cancel.code;
  result.stage = 'CANCEL_POST_OBSERVED';
});
bearer = '';
if (resultFromLogin !== undefined) result.sessionResult = { authentication: result.authentication, authorization: result.authorization };

const credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
try {
  if (credential.userName !== 'marvirtual_dev') throw new Error('EXPECTED_PRINCIPAL_MISMATCH');
  const query = `SET NOCOUNT ON;
DECLARE @ConversationId UNIQUEIDENTIFIER='${correlation.conversationId}';
DECLARE @CreationRequestId UNIQUEIDENTIFIER='${correlation.creationRequestId}';
DECLARE @CancelRequestId UNIQUEIDENTIFIER='${correlation.cancelRequestId}';
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' BEGIN SELECT 'AC25_CANCEL_CLEANUP|BLOCKED|DB_CONTEXT'; RETURN; END;
DECLARE @LifeCount INT,@CancelledCount INT;
SELECT @LifeCount=COUNT(*),@CancelledCount=SUM(CASE WHEN State='CANCELLED' AND CancelRequestId=@CancelRequestId THEN 1 ELSE 0 END) FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@ConversationId AND CreationRequestId=@CreationRequestId AND FlowKind='APPLICATION_REGISTRATION';
DECLARE @TombstoneCount INT=(SELECT COUNT(*) FROM MARVIRTUAL.GuidedConversationCancellations c JOIN MARVIRTUAL.GuidedConversationLifecycle l ON l.ConversationId=c.ConversationId AND l.OperatorUserId=c.OperatorUserId AND l.OperatorApplicationId=c.OperatorApplicationId WHERE c.ConversationId=@ConversationId AND c.CancelRequestId=@CancelRequestId AND c.ResultState='CANCELLED_AND_DELETED' AND l.CreationRequestId=@CreationRequestId AND l.FlowKind='APPLICATION_REGISTRATION' AND l.State='CANCELLED');
SELECT CONCAT('AC25_CANCEL_CLEANUP|LIFECYCLE=',@LifeCount,'|STATE_CANCELLED=',COALESCE(@CancelledCount,0),'|TOMBSTONE=',@TombstoneCount,'|CONVERSATION=',(SELECT COUNT(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@ConversationId),'|MESSAGES=',(SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@ConversationId),'|VIEWS=',(SELECT COUNT(*) FROM MARVIRTUAL.ApplicationRegistrationViews WHERE ConversationId=@ConversationId),'|OPERATIONS=',(SELECT COUNT(*) FROM MARVIRTUAL.ApplicationRegistrationOperations o JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId));`;
  const { stdout } = await promisify(execFile)('sqlcmd', ['-S','127.0.0.1,11433','-U',credential.userName,'-d','MarVirtualDb_Dev','-b','-w','4096','-Q',query], { env: { ...process.env, SQLCMDPASSWORD: credential.password }, windowsHide: true, encoding: 'utf8', timeout: 30000 });
  const lines = stdout.split(/\r?\n/u).map(line => line.trim()).filter(line => /^AC25_CANCEL_CLEANUP\|/u.test(line));
  const m = lines.length === 1 && lines[0].match(/^AC25_CANCEL_CLEANUP\|LIFECYCLE=(\d+)\|STATE_CANCELLED=(\d+)\|TOMBSTONE=(\d+)\|CONVERSATION=(\d+)\|MESSAGES=(\d+)\|VIEWS=(\d+)\|OPERATIONS=(\d+)$/u);
  if (m) { result.cleanupCounts = { lifecycle: +m[1], cancelled: +m[2], tombstone: +m[3], conversations: +m[4], messages: +m[5], views: +m[6], operations: +m[7] }; result.sqlCleanup = m[1] === '1' && m[2] === '1' && m[3] === '1' && m.slice(4).every(v => v === '0') ? 'PASS' : 'RESIDUAL_OR_MISMATCH'; }
  else result.sqlCleanup = 'QUERY_RESULT_NOT_RECOGNIZED';
} catch { result.sqlCleanup = 'QUERY_FAILED'; }
finally { credential.userName = ''; credential.password = ''; }
await writeFile(resolve(output, 'result.json'), `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
process.stdout.write(`AUTH=${result.authentication ?? 'UNKNOWN'} CHAT=${result.authorization ?? 'UNKNOWN'} REFRESH=${result.refreshStatus ?? 'NONE'} CANCEL_COUNT=${result.cancelRequestCount} CANCEL=${result.cancelHttp ?? 'NONE'} STATE=${result.cancelState ?? 'NONE'} SQL_CLEANUP=${result.sqlCleanup} STAGE=${result.stage ?? 'NONE'}\n`);
