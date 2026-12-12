import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFileAsync = promisify(execFile);
const outPath = resolve('handoffs/010-alta-pantalla-guiada/evidence/T014-AC010-01-20261211/recovery-by-fragment-20261211-result.json');
const email = 'vladyhm@gmail.com';
const prefix = 'A7B22E66';
const suffix = 'E26E6D4E5CC1';
const apiPath = '/api/RAG-MarVirtual/screen-registration/v1/cancel';
const guid = v => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(v);
const safeGuid = v => guid(v) ? `${v.slice(0, 8)}-…-${v.slice(-12)}` : null;
const result = { task: 'T014 bounded correlation recovery', preflight: 'NOT_RUN', read: 'NOT_RUN', candidateCount: null, ids: null, cancelRequestObserved: false, cancel: 'NOT_RUN', postcheck: 'NOT_RUN', outcome: 'BLOCKED' };
let credential;
let env;
async function preflight() {
  const { stdout } = await execFileAsync('node', [resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs')], { windowsHide: true, encoding: 'utf8', timeout: 45000, maxBuffer: 1024 * 1024 });
  const line = stdout.split(/\r?\n/u).map(x => x.trim()).find(x => x.startsWith('SQL_PREFLIGHT=')) ?? 'SQL_PREFLIGHT=NO_RESULT';
  result.preflight = line;
  if (line !== 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0') throw new Error('PREFLIGHT_FAILED');
}
async function query(sqlText) {
  if (!credential) {
    credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
    env = { ...process.env, SQLCMDPASSWORD: credential.password };
    credential.password = '';
  }
  const { stdout } = await execFileAsync('sqlcmd', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','2048','-W','-s','|','-Q',sqlText], { env, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024 });
  return stdout.split(/\r?\n/u).map(x => x.trim()).filter(Boolean);
}
try {
  await preflight();
  const readSql = `SET NOCOUNT ON; DECLARE @UserId uniqueidentifier=(SELECT Id FROM security.Users WHERE Email=N'${email}'); SELECT CONCAT(N'ACTOR_COUNT|',(SELECT COUNT_BIG(*) FROM security.Users WHERE Email=N'${email}')); SELECT CONCAT(N'CANDIDATE_COUNT|',COUNT_BIG(*)) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE UserId=@UserId AND Status='PENDING' AND CurrentStep='APPLICATION' AND TargetApplicationId IS NULL AND Code IS NULL AND Route IS NULL AND CreatedAtUtc>='2026-12-11T20:04:00' AND CreatedAtUtc<='2026-12-11T20:06:00' AND LEFT(CONVERT(varchar(36),OperationId),8)=N'${prefix}' AND RIGHT(CONVERT(varchar(36),OperationId),12)=N'${suffix}'; SELECT CONCAT(N'ROW|',CONVERT(varchar(36),OperationId),N'|',CONVERT(varchar(36),CreationRequestId),N'|',CONVERT(varchar(36),ConversationId),N'|',CONVERT(varchar(36),ViewId)) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE UserId=@UserId AND Status='PENDING' AND CurrentStep='APPLICATION' AND TargetApplicationId IS NULL AND Code IS NULL AND Route IS NULL AND CreatedAtUtc>='2026-12-11T20:04:00' AND CreatedAtUtc<='2026-12-11T20:06:00' AND LEFT(CONVERT(varchar(36),OperationId),8)=N'${prefix}' AND RIGHT(CONVERT(varchar(36),OperationId),12)=N'${suffix}';`;
  const lines = await query(readSql);
  result.read = 'COMPLETE';
  const actor = Number(lines.find(x => x.startsWith('ACTOR_COUNT|'))?.split('|')[1]);
  result.candidateCount = Number(lines.find(x => x.startsWith('CANDIDATE_COUNT|'))?.split('|')[1]);
  const rows = lines.filter(x => x.startsWith('ROW|')).map(x => x.split('|').slice(1));
  if (actor !== 1 || result.candidateCount !== rows.length) result.outcome = 'READ_RESULT_INVALID';
  else if (rows.length === 0) result.outcome = 'NO_MATCH_NO_CANCEL';
  else if (rows.length > 1) { result.outcome = 'MULTIPLE_MATCHES_NO_CANCEL'; result.ids = rows.map(r => r.map(safeGuid)); }
  else if (!rows[0].every(guid)) result.outcome = 'INVALID_IDS_NO_CANCEL';
  else {
    const [operationId, creationRequestId, conversationId, viewId] = rows[0];
    result.ids = { operationId: safeGuid(operationId), creationRequestId: safeGuid(creationRequestId), conversationId: safeGuid(conversationId), viewId: safeGuid(viewId) };
    let observed = false;
    let cancelResponse;
    try {
      await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints: [`POST ${apiPath}`] }, async page => {
        page.on('request', req => {
          try { if (req.method() === 'POST' && new URL(req.url()).pathname.toLowerCase() === apiPath.toLowerCase()) observed = true; } catch { /* no raw URL output */ }
        });
        const body = await page.evaluate(async ({ operationId, conversationId, viewId }) => {
          const cmp = window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));
          const api = cmp?.screenRegistrationApi;
          if (!api || typeof api.cancel !== 'function') return { kind: 'SERVICE_UNAVAILABLE' };
          try {
            const response = await api.cancel({ operationId, conversationId, viewId });
            return { kind: 'RESPONSE', status: response?.status ?? null, operationId: response?.operationId ?? null, resultScreenId: response?.resultScreenId ?? null };
          } catch { return { kind: 'REQUEST_FAILED' }; }
        }, { operationId, conversationId, viewId });
        cancelResponse = body;
      });
      result.cancelRequestObserved = observed;
      if (cancelResponse?.kind === 'RESPONSE') {
        result.cancel = { status: cancelResponse.status, operationIdMatch: typeof cancelResponse.operationId === 'string' && cancelResponse.operationId.toLowerCase() === operationId.toLowerCase(), resultScreenIdNull: cancelResponse.resultScreenId === null };
      } else result.cancel = cancelResponse?.kind ?? 'UNKNOWN';
      if (result.cancel?.status === 'CANCELLED' && result.cancel.operationIdMatch && result.cancel.resultScreenIdNull) {
        await preflight();
        const postSql = `SET NOCOUNT ON; DECLARE @UserId uniqueidentifier=(SELECT Id FROM security.Users WHERE Email=N'${email}'),@Op uniqueidentifier='${operationId}',@Req uniqueidentifier='${creationRequestId}',@Conv uniqueidentifier='${conversationId}',@View uniqueidentifier='${viewId}'; WITH X AS(SELECT * FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND UserId=@UserId) SELECT CONCAT(N'POSTCHECK|',(SELECT COUNT_BIG(*) FROM X WHERE Status='CANCELLED' AND CurrentStep='APPLICATION' AND TargetApplicationId IS NULL AND Code IS NULL AND Route IS NULL AND ResultScreenId IS NULL),N'|',(SELECT COUNT_BIG(*) FROM X),(N'|'),(SELECT COUNT_BIG(*) FROM security.Screens WHERE Id IN (SELECT ResultScreenId FROM X WHERE ResultScreenId IS NOT NULL)),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens WHERE ScreenId IN (SELECT ResultScreenId FROM X WHERE ResultScreenId IS NOT NULL)),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conv),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conv));`;
        const postLines = await query(postSql);
        result.postcheck = postLines.find(x => x.startsWith('POSTCHECK|')) ?? 'POSTCHECK|NO_RESULT';
        result.outcome = result.postcheck === 'POSTCHECK|1|1|0|0|0|0' ? 'CANCEL_AND_POSTCHECK_PASS' : 'POSTCHECK_MISMATCH';
      } else result.outcome = observed ? 'CANCEL_RESPONSE_NOT_VERIFIED' : 'CANCEL_NOT_SENT_SESSION_BLOCKED';
    } catch {
      result.cancelRequestObserved = observed;
      result.cancel = observed ? 'REQUEST_OBSERVED_NO_VERIFIED_RESPONSE' : 'SESSION_BLOCKED_BEFORE_CANCEL';
      result.outcome = observed ? 'CANCEL_RESPONSE_NOT_VERIFIED' : 'CANCEL_NOT_SENT_SESSION_BLOCKED';
    }
  }
} catch (error) {
  result.outcome = error?.message === 'PREFLIGHT_FAILED' ? 'BLOCKED_PREFLIGHT' : 'READ_FAILED';
}
finally {
  if (env) delete env.SQLCMDPASSWORD;
  if (credential) credential.password = '';
  await writeFile(outPath, `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
  process.stdout.write(`OUTCOME=${result.outcome} PREFLIGHT=${result.preflight} READ=${result.read} CANDIDATES=${result.candidateCount ?? 'NONE'} CANCEL_REQUEST_OBSERVED=${result.cancelRequestObserved} CANCEL=${typeof result.cancel === 'object' ? result.cancel.status : result.cancel} POSTCHECK=${result.postcheck}\n`);
}
