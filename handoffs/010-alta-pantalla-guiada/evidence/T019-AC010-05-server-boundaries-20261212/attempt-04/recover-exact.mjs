import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFileAsync = promisify(execFile);
const apiPath = '/api/RAG-MarVirtual/screen-registration/v1/cancel';
const email = 'vladyhm@gmail.com';
const fragments = {
  operationId: ['f9840bb8', '798559bcd1a4'],
  creationRequestId: ['d2668ec0', 'aa33484ba670'],
  conversationId: ['d9c27f5d', 'd472ffaacd81'],
  viewId: ['7d9a67b6', 'cfa923c02d8f'],
};
const out = { case: 'T019 attempt-04 exact recovery', preflight: 'NOT_RUN', read: 'NOT_RUN', count: null, observedStatus: null, resultScreenIdPresent: null, cancel: 'NOT_RUN', postcheck: 'NOT_RUN', outcome: 'BLOCKED' };
let credential;
let env;

async function preflight() {
  const { stdout } = await execFileAsync('node', [resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs')], { windowsHide: true, encoding: 'utf8', timeout: 45000, maxBuffer: 1024 * 1024 });
  const line = stdout.split(/\r?\n/u).map(x => x.trim()).find(x => x.startsWith('SQL_PREFLIGHT=')) ?? 'SQL_PREFLIGHT=NO_RESULT';
  out.preflight = line;
  if (line !== 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0') throw new Error('PREFLIGHT_FAILED');
}

async function sql(text) {
  if (!credential) {
    credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
    env = { ...process.env, SQLCMDPASSWORD: credential.password };
    credential.password = '';
  }
  const { stdout } = await execFileAsync('sqlcmd', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','2048','-W','-s','|','-Q',text], { env, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024 });
  return stdout.split(/\r?\n/u).map(x => x.trim()).filter(Boolean);
}

async function main() {
  await preflight();
  const [opPrefix, opSuffix] = fragments.operationId;
  const [reqPrefix, reqSuffix] = fragments.creationRequestId;
  const [convPrefix, convSuffix] = fragments.conversationId;
  const [viewPrefix, viewSuffix] = fragments.viewId;
  const readSql = `SET NOCOUNT ON; DECLARE @UserId uniqueidentifier=(SELECT Id FROM security.Users WHERE Email=N'${email}'), @App uniqueidentifier=(SELECT Id FROM security.Applications WHERE Code=N'HINEBA' AND IsActive=1); WITH X AS (SELECT OperationId,CreationRequestId,ConversationId,ViewId,TargetApplicationId,Status,ResultScreenId,CreatedAtUtc FROM MARVIRTUAL.ScreenRegistrationOperations WHERE UserId=@UserId AND TargetApplicationId=@App AND CreatedAtUtc>='2026-12-12T03:16:45' AND CreatedAtUtc<='2026-12-12T03:20:45' AND LEFT(CONVERT(varchar(36),OperationId),8)=N'${opPrefix}' AND RIGHT(CONVERT(varchar(36),OperationId),12)=N'${opSuffix}' AND LEFT(CONVERT(varchar(36),CreationRequestId),8)=N'${reqPrefix}' AND RIGHT(CONVERT(varchar(36),CreationRequestId),12)=N'${reqSuffix}' AND LEFT(CONVERT(varchar(36),ConversationId),8)=N'${convPrefix}' AND RIGHT(CONVERT(varchar(36),ConversationId),12)=N'${convSuffix}' AND LEFT(CONVERT(varchar(36),ViewId),8)=N'${viewPrefix}' AND RIGHT(CONVERT(varchar(36),ViewId),12)=N'${viewSuffix}') SELECT CONCAT(N'COUNT|',COUNT_BIG(*)) FROM X; WITH X AS (SELECT OperationId,CreationRequestId,ConversationId,ViewId,TargetApplicationId,Status,ResultScreenId,CreatedAtUtc FROM MARVIRTUAL.ScreenRegistrationOperations WHERE UserId=@UserId AND TargetApplicationId=@App AND CreatedAtUtc>='2026-12-12T03:16:45' AND CreatedAtUtc<='2026-12-12T03:20:45' AND LEFT(CONVERT(varchar(36),OperationId),8)=N'${opPrefix}' AND RIGHT(CONVERT(varchar(36),OperationId),12)=N'${opSuffix}' AND LEFT(CONVERT(varchar(36),CreationRequestId),8)=N'${reqPrefix}' AND RIGHT(CONVERT(varchar(36),CreationRequestId),12)=N'${reqSuffix}' AND LEFT(CONVERT(varchar(36),ConversationId),8)=N'${convPrefix}' AND RIGHT(CONVERT(varchar(36),ConversationId),12)=N'${convSuffix}' AND LEFT(CONVERT(varchar(36),ViewId),8)=N'${viewPrefix}' AND RIGHT(CONVERT(varchar(36),ViewId),12)=N'${viewSuffix}') SELECT CONCAT(N'ROW|',CONVERT(varchar(36),OperationId),N'|',CONVERT(varchar(36),CreationRequestId),N'|',CONVERT(varchar(36),ConversationId),N'|',CONVERT(varchar(36),ViewId),N'|',Status,N'|',CASE WHEN ResultScreenId IS NULL THEN N'0' ELSE N'1' END,N'|',CONVERT(varchar(33),CreatedAtUtc,126)) FROM X;`;
  const lines = await sql(readSql);
  out.read = 'COMPLETE';
  const countLine = lines.find(x => x.startsWith('COUNT|'));
  out.count = countLine ? Number(countLine.split('|')[1]) : null;
  const rows = lines.filter(x => x.startsWith('ROW|')).map(x => x.split('|').slice(1));
  if (out.count !== rows.length) { out.outcome = 'READ_COUNT_MISMATCH'; return; }
  if (rows.length !== 1) { out.outcome = rows.length === 0 ? 'NO_MATCH_NO_MUTATION' : 'MULTIPLE_MATCHES_NO_MUTATION'; return; }
  const [operationId, creationRequestId, conversationId, viewId, status, resultPresent] = rows[0];
  out.observedStatus = status;
  out.resultScreenIdPresent = resultPresent === '1';
  const ids = [operationId, creationRequestId, conversationId, viewId];
  const guid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;
  if (!ids.every(x => guid.test(x))) { out.outcome = 'INVALID_CORRELATION_NO_MUTATION'; return; }

  if (status === 'PENDING' && resultPresent === '0') {
    let requestObserved = false;
    let response = { state: 'NOT_CAPTURED', status: null, code: null, field: null };
    await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints: [`POST ${apiPath}`] }, async page => {
      page.on('request', req => { try { if (req.method() === 'POST' && new URL(req.url()).pathname.toLowerCase() === apiPath.toLowerCase()) requestObserved = true; } catch {} });
      response = await page.evaluate(async ({ operationId, conversationId, viewId }) => {
        const cmp = window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));
        const api = cmp?.screenRegistrationApi;
        if (!api || typeof api.cancel !== 'function') return { state: 'SERVICE_UNAVAILABLE', status: null, code: null, field: null };
        try {
          const value = await api.cancel({ operationId, conversationId, viewId });
          return { state: 'RESOLVED', status: value?.status ?? null, operationIdMatches: value?.operationId?.toLowerCase() === operationId.toLowerCase(), resultScreenIdNull: value?.resultScreenId == null, code: null, field: null };
        } catch (e) {
          const safeCode = typeof e?.error?.code === 'string' && /^[A-Z0-9_]{1,60}$/u.test(e.error.code) ? e.error.code : null;
          const safeField = typeof e?.error?.field === 'string' && /^[A-Za-z]{1,30}$/u.test(e.error.field) ? e.error.field : null;
          return { state: 'REJECTED', status: Number.isInteger(e?.status) ? e.status : null, code: safeCode, field: safeField };
        }
      }, { operationId, conversationId, viewId });
    });
    out.cancelRequestObserved = requestObserved;
    out.cancel = response;
  } else if (status === 'CANCELLED') {
    out.cancel = 'ALREADY_CANCELLED_NO_RETRY';
  } else {
    out.cancel = 'NOT_ELIGIBLE_NO_MUTATION';
  }

  await preflight();
  const postSql = `SET NOCOUNT ON; DECLARE @UserId uniqueidentifier=(SELECT Id FROM security.Users WHERE Email=N'${email}'), @App uniqueidentifier=(SELECT Id FROM security.Applications WHERE Code=N'HINEBA' AND IsActive=1), @Op uniqueidentifier='${operationId}', @Req uniqueidentifier='${creationRequestId}', @Conv uniqueidentifier='${conversationId}', @View uniqueidentifier='${viewId}'; WITH X AS (SELECT * FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND UserId=@UserId AND TargetApplicationId=@App) SELECT CONCAT(N'POSTCHECK|',(SELECT COUNT_BIG(*) FROM X),N'|',(SELECT COUNT_BIG(*) FROM X WHERE Status='CANCELLED' AND ResultScreenId IS NULL),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE Id IN (SELECT ResultScreenId FROM X WHERE ResultScreenId IS NOT NULL)),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens WHERE ScreenId IN (SELECT ResultScreenId FROM X WHERE ResultScreenId IS NOT NULL)),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conv),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conv));`;
  const postLines = await sql(postSql);
  out.postcheck = postLines.find(x => x.startsWith('POSTCHECK|')) ?? 'NO_RESULT';
  out.outcome = out.postcheck === 'POSTCHECK|1|1|0|0|0|0' ? 'CANCELLED_POSTCHECK_PASS' : 'POSTCHECK_NOT_CLEAN_OR_NOT_CANCELLED';
}

try { await main(); } catch (error) { out.outcome = error?.message === 'PREFLIGHT_FAILED' ? 'BLOCKED_PREFLIGHT' : 'READ_OR_RECOVERY_FAILED'; }
finally {
  if (env) delete env.SQLCMDPASSWORD;
  if (credential) credential.password = '';
  process.stdout.write(`${JSON.stringify(out)}\n`);
}
