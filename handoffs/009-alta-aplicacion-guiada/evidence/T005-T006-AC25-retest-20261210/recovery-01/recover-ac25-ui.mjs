import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const output = resolve(here, 'run-01');
await mkdir(output, { recursive: false });
const source = JSON.parse(await readFile(resolve(here, '../run-01/correlation.json'), 'utf8'));
const validGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(value);
if (source.case !== 'AC-009-25' || source.flowKind !== 'APPLICATION_REGISTRATION' || !validGuid(source.creationRequestId) || !validGuid(source.cancelRequestId) || !validGuid(source.conversationId)) throw new Error('CORRELATION_PRECONDITION_FAILED');
const correlation = { case: source.case, flowKind: source.flowKind, creationRequestId: source.creationRequestId, cancelRequestId: source.cancelRequestId, conversationId: source.conversationId };
await writeFile(resolve(output, 'target-correlation.json'), `${JSON.stringify(correlation, null, 2)}\n`, { flag: 'wx' });
const result = { authentication: null, authorization: null, listStatus: null, targetInOwnedList: false, targetVisibleInRecentItems: false, selectedDetailStatus: null, selectedExactTarget: false, applicationPanelVisible: false, cancelClicked: false, cancelStatus: null, cancelState: null, cleanupSql: 'NOT_RUN', cleanupCounts: null, stage: null };
const allowedEndpoints = [
  'POST /api/RAG-MarVirtual/conversations/list',
  'POST /api/RAG-MarVirtual/conversations/open',
  'POST /api/RAG-MarVirtual/guided-conversation/v1/cancel',
];
let listPromise;
let selectedPromise;
const pathOf = request => new URL(request.url()).pathname.toLowerCase();
const run = await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints }, async (page, login) => {
  result.authentication = login.authentication;
  result.authorization = login.authorization;
  if (login.authentication !== 'AUTHENTICATED' || login.authorization !== 'HISTORY_ALLOWED') { result.stage = 'AUTHORIZATION_PRECONDITION_FAILED'; return; }
  let listed = [];
  await page.route('**/api/**', async route => {
    const request = route.request();
    const path = pathOf(request);
    if (['/auth/refresh', '/auth/my-screens', '/auth/logout', '/context/clear'].some(suffix => path.endsWith(suffix))) { await route.continue(); return; }
    if (path.endsWith('/conversations/list') && request.method() === 'POST') { await route.continue(); return; }
    if (path.endsWith('/conversations/open') && request.method() === 'POST') {
      let body = {};
      try { body = request.postDataJSON(); } catch { await route.abort(); return; }
      if (body.conversationId !== correlation.conversationId) { await route.abort(); return; }
      await route.continue();
      return;
    }
    if (path.endsWith('/guided-conversation/v1/cancel') && request.method() === 'POST') {
      let body = {};
      try { body = request.postDataJSON(); } catch { await route.abort(); return; }
      if (body.conversationId !== correlation.conversationId) { await route.abort(); return; }
      await route.continue({ postData: JSON.stringify({ conversationId: correlation.conversationId, cancelRequestId: correlation.cancelRequestId }) });
      return;
    }
    await route.abort();
  });
  page.on('response', response => {
    const path = pathOf(response.request());
    if (path.endsWith('/conversations/list')) result.listStatus = response.status();
    if (path.endsWith('/conversations/open')) result.selectedDetailStatus = response.status();
  });
  const listPromise = page.waitForResponse(response => pathOf(response.request()).endsWith('/conversations/list'), { timeout: 15000 }).catch(() => null);
  await page.goto('http://localhost:4200/administracion-accesos', { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'Asistente para acceso a los sistemas', exact: true }).waitFor({ state: 'visible', timeout: 20000 });
  // The page loads history on route activation; if it finished before the waiter, the visible list remains authoritative.
  const response = await listPromise;
  if (response) {
    const payload = await response.json().catch(() => []);
    listed = Array.isArray(payload) ? payload.filter(item => item && typeof item.conversationId === 'string' && typeof item.title === 'string') : [];
  }
  if (!response) { result.stage = 'HISTORY_LIST_NOT_OBSERVED'; return; }
  const target = listed.find(item => item.conversationId === correlation.conversationId);
  result.targetInOwnedList = Boolean(target);
  if (!target) { result.stage = 'TARGET_NOT_IN_OWNED_HISTORY'; return; }
  const recentItems = page.locator('a[role="listitem"]');
  const match = recentItems.filter({ has: page.getByRole('heading', { name: target.title, exact: true }) });
  result.targetVisibleInRecentItems = await match.count() === 1;
  if (!result.targetVisibleInRecentItems) { result.stage = 'TARGET_NOT_UNIQUELY_VISIBLE_IN_RECENT_ITEMS'; return; }
  const detailPromise = page.waitForResponse(response => pathOf(response.request()).endsWith('/conversations/open'), { timeout: 15000 }).catch(() => null);
  await match.click();
  const detail = await detailPromise;
  if (!detail || detail.status() < 200 || detail.status() >= 300) { result.stage = 'TARGET_DETAIL_NOT_OPENED'; return; }
  result.selectedExactTarget = true;
  const panel = page.locator('aside[aria-label="Captura de aplicación"]');
  result.applicationPanelVisible = await panel.isVisible().catch(() => false);
  const cancel = panel.getByRole('button', { name: 'Cancelar', exact: true });
  if (!result.applicationPanelVisible || !await cancel.isVisible().catch(() => false)) { result.stage = 'TARGET_SELECTED_CANCEL_NOT_EXPOSED'; return; }
  const cancelResponse = page.waitForResponse(response => pathOf(response.request()).endsWith('/guided-conversation/v1/cancel'), { timeout: 15000 }).catch(() => null);
  await cancel.click();
  result.cancelClicked = true;
  const cancelled = await cancelResponse;
  if (cancelled) {
    result.cancelStatus = cancelled.status();
    const body = await cancelled.json().catch(() => ({}));
    result.cancelState = typeof body.state === 'string' && /^[A-Z_]{1,40}$/u.test(body.state) ? body.state : null;
  }
  result.stage = 'RECOVERY_UI_ATTEMPTED';
});

const credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
try {
  if (credential.userName !== 'marvirtual_dev') throw new Error('EXPECTED_PRINCIPAL_MISMATCH');
  const query = `SET NOCOUNT ON;
DECLARE @ConversationId UNIQUEIDENTIFIER='${correlation.conversationId}';
DECLARE @CreationRequestId UNIQUEIDENTIFIER='${correlation.creationRequestId}';
DECLARE @CancelRequestId UNIQUEIDENTIFIER='${correlation.cancelRequestId}';
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' BEGIN SELECT 'AC25_RECOVERY|BLOCKED|DB_CONTEXT'; RETURN; END;
DECLARE @LifeCount INT,@CancelledCount INT;
SELECT @LifeCount=COUNT(*),@CancelledCount=SUM(CASE WHEN State='CANCELLED' AND CancelRequestId=@CancelRequestId THEN 1 ELSE 0 END)
FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@ConversationId AND CreationRequestId=@CreationRequestId AND FlowKind='APPLICATION_REGISTRATION';
DECLARE @TombstoneCount INT=(SELECT COUNT(*) FROM MARVIRTUAL.GuidedConversationCancellations c JOIN MARVIRTUAL.GuidedConversationLifecycle l ON l.ConversationId=c.ConversationId AND l.OperatorUserId=c.OperatorUserId AND l.OperatorApplicationId=c.OperatorApplicationId WHERE c.ConversationId=@ConversationId AND c.CancelRequestId=@CancelRequestId AND c.ResultState='CANCELLED_AND_DELETED' AND l.CreationRequestId=@CreationRequestId AND l.FlowKind='APPLICATION_REGISTRATION' AND l.State='CANCELLED');
SELECT CONCAT('AC25_RECOVERY|LIFECYCLE=',@LifeCount,'|STATE_CANCELLED=',COALESCE(@CancelledCount,0),'|TOMBSTONE=',@TombstoneCount,'|CONVERSATION=',(SELECT COUNT(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@ConversationId),'|MESSAGES=',(SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@ConversationId),'|VIEWS=',(SELECT COUNT(*) FROM MARVIRTUAL.ApplicationRegistrationViews WHERE ConversationId=@ConversationId),'|OPERATIONS=',(SELECT COUNT(*) FROM MARVIRTUAL.ApplicationRegistrationOperations o JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId));`;
  const { stdout } = await promisify(execFile)('sqlcmd', ['-S','127.0.0.1,11433','-U',credential.userName,'-d','MarVirtualDb_Dev','-b','-w','4096','-Q',query], { env: { ...process.env, SQLCMDPASSWORD: credential.password }, windowsHide: true, encoding: 'utf8', timeout: 30000 });
  const lines = stdout.split(/\r?\n/u).map(line => line.trim()).filter(line => /^AC25_RECOVERY\|/u.test(line));
  const m = lines.length === 1 && lines[0].match(/^AC25_RECOVERY\|LIFECYCLE=(\d+)\|STATE_CANCELLED=(\d+)\|TOMBSTONE=(\d+)\|CONVERSATION=(\d+)\|MESSAGES=(\d+)\|VIEWS=(\d+)\|OPERATIONS=(\d+)$/u);
  if (m) { result.cleanupCounts = { lifecycle: +m[1], cancelled: +m[2], tombstone: +m[3], conversations: +m[4], messages: +m[5], views: +m[6], operations: +m[7] }; result.cleanupSql = m[1] === '1' && m[2] === '1' && m[3] === '1' && m.slice(4).every(v => v === '0') ? 'PASS' : 'RESIDUAL_OR_MISMATCH'; }
  else result.cleanupSql = 'QUERY_RESULT_NOT_RECOGNIZED';
} catch { result.cleanupSql = 'QUERY_FAILED'; }
finally { credential.userName = ''; credential.password = ''; }

await writeFile(resolve(output, 'result.json'), `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
process.stdout.write(`AUTH=${result.authentication ?? 'UNKNOWN'} CHAT=${result.authorization ?? 'UNKNOWN'} LIST=${result.listStatus ?? 'NONE'} TARGET_FOUND=${result.targetInOwnedList} SELECTED=${result.selectedExactTarget} PANEL=${result.applicationPanelVisible} CANCEL=${result.cancelStatus ?? 'NONE'} CANCEL_STATE=${result.cancelState ?? 'NONE'} CLEANUP=${result.cleanupSql} STAGE=${result.stage ?? 'NONE'}\n`);
