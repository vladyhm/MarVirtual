import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFileAsync = promisify(execFile);
const outputPath = resolve('handoffs/010-alta-pantalla-guiada/evidence/T014-AC010-01-20261211/bounded-open-recovery-20261211-result.json');
const email = 'vladyhm@gmail.com'; // Cuenta QA A-CHAT; usada solo para derivar UserId, nunca emitida.
const startUtc = '2026-12-11T20:04:00';
const endUtc = '2026-12-11T20:06:00';
const api = '/api/RAG-MarVirtual/screen-registration/v1/cancel';
const guid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
const fragment = value => guid(value) ? `${value.slice(0, 8)}-…-${value.slice(-12)}` : null;
const result = {
  task: 'T014 bounded recovery of uncorrelated Open',
  preflight: 'NOT_RUN', read: 'NOT_RUN', actorMatchCount: null, candidateCount: null,
  candidate: null, cancel: 'NOT_RUN', postcheck: 'NOT_RUN', outcome: 'BLOCKED',
};
let credential;
let env;
const sql = async query => {
  if (!credential) {
    credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
    env = { ...process.env, SQLCMDPASSWORD: credential.password };
    credential.password = '';
  }
  const { stdout } = await execFileAsync('sqlcmd', [
    '-S', '127.0.0.1,11433', '-U', 'marvirtual_dev', '-d', 'MarVirtualDb_Dev',
    '-b', '-h', '-1', '-w', '2048', '-W', '-s', '|', '-Q', query,
  ], { env, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024 });
  return stdout.split(/\r?\n/u).map(line => line.trim()).filter(Boolean);
};
const runPreflight = async () => {
  const { stdout } = await execFileAsync('node', [resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs')], {
    windowsHide: true, encoding: 'utf8', timeout: 45000, maxBuffer: 1024 * 1024,
  });
  const line = stdout.split(/\r?\n/u).map(value => value.trim()).find(value => value.startsWith('SQL_PREFLIGHT=')) ?? 'SQL_PREFLIGHT=NO_RESULT';
  result.preflight = line;
  if (line !== 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0') throw new Error('SQL_PREFLIGHT_NOT_PASS');
};
try {
  await runPreflight();
  const readQuery = `SET NOCOUNT ON; DECLARE @AChatUserId uniqueidentifier=(SELECT Id FROM security.Users WHERE Email=N'${email}'); SELECT CONCAT(N'ACTOR_COUNT|',(SELECT COUNT_BIG(*) FROM security.Users WHERE Email=N'${email}')); SELECT CONCAT(N'CANDIDATE_COUNT|',COUNT_BIG(*)) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE UserId=@AChatUserId AND Status='PENDING' AND CurrentStep='APPLICATION' AND TargetApplicationId IS NULL AND Code IS NULL AND Route IS NULL AND CreatedAtUtc>='${startUtc}' AND CreatedAtUtc<='${endUtc}'; SELECT CONCAT(N'CANDIDATE|',CONVERT(varchar(36),OperationId),N'|',CONVERT(varchar(36),CreationRequestId),N'|',CONVERT(varchar(36),ConversationId),N'|',CONVERT(varchar(36),ViewId)) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE UserId=@AChatUserId AND Status='PENDING' AND CurrentStep='APPLICATION' AND TargetApplicationId IS NULL AND Code IS NULL AND Route IS NULL AND CreatedAtUtc>='${startUtc}' AND CreatedAtUtc<='${endUtc}';`;
  const lines = await sql(readQuery);
  result.read = 'COMPLETE';
  const actorCountLine = lines.find(line => line.startsWith('ACTOR_COUNT|'))?.split('|')[1];
  const candidateCountLine = lines.find(line => line.startsWith('CANDIDATE_COUNT|'))?.split('|')[1];
  result.actorMatchCount = /^\d+$/u.test(actorCountLine ?? '') ? Number(actorCountLine) : null;
  result.candidateCount = /^\d+$/u.test(candidateCountLine ?? '') ? Number(candidateCountLine) : null;
  const rows = lines.filter(line => line.startsWith('CANDIDATE|')).map(line => line.split('|').slice(1));
  if (result.actorMatchCount !== 1 || result.candidateCount !== rows.length) {
    result.outcome = 'READ_RESULT_INVALID';
  } else if (rows.length === 0) {
    result.outcome = 'NO_MATCH_NO_CANCEL';
  } else if (rows.length > 1) {
    result.outcome = 'MULTIPLE_MATCHES_NO_CANCEL';
    result.candidate = rows.map(row => ({ operationId: fragment(row[0]), creationRequestId: fragment(row[1]), conversationId: fragment(row[2]), viewId: fragment(row[3]) }));
  } else {
    const row = rows[0];
    if (!row.every(guid)) {
      result.outcome = 'INVALID_GUID_NO_CANCEL';
    } else {
      const ids = { operationId: row[0], creationRequestId: row[1], conversationId: row[2], viewId: row[3] };
      result.candidate = Object.fromEntries(Object.entries(ids).map(([key, value]) => [key, fragment(value)]));
      try {
        await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints: [`POST ${api}`] }, async page => {
          const body = await page.evaluate(async ({ operationId, conversationId, viewId }) => {
            const component = window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));
            const service = component?.screenRegistrationApi;
            if (!service || typeof service.cancel !== 'function') return { kind: 'SERVICE_UNAVAILABLE' };
            try {
              const response = await service.cancel({ operationId, conversationId, viewId });
              return { kind: 'RESPONSE', status: response?.status ?? null, operationId: response?.operationId ?? null, resultScreenId: response?.resultScreenId ?? null };
            } catch { return { kind: 'REQUEST_FAILED' }; }
          }, { operationId: ids.operationId, conversationId: ids.conversationId, viewId: ids.viewId });
          result.cancel = body?.kind === 'RESPONSE'
            ? { status: body.status, operationIdMatch: typeof body.operationId === 'string' && body.operationId.toLowerCase() === ids.operationId.toLowerCase(), resultScreenIdNull: body.resultScreenId === null }
            : body?.kind ?? 'UNKNOWN';
        });
        if (result.cancel?.status === 'CANCELLED' && result.cancel.operationIdMatch === true && result.cancel.resultScreenIdNull === true) {
          await runPreflight();
          const postQuery = `SET NOCOUNT ON; DECLARE @Op uniqueidentifier='${ids.operationId}',@Req uniqueidentifier='${ids.creationRequestId}',@Conv uniqueidentifier='${ids.conversationId}',@View uniqueidentifier='${ids.viewId}'; WITH X AS(SELECT * FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND UserId=(SELECT Id FROM security.Users WHERE Email=N'${email}')) SELECT CONCAT(N'POSTCHECK|',(SELECT COUNT_BIG(*) FROM X WHERE Status='CANCELLED' AND CurrentStep='APPLICATION' AND TargetApplicationId IS NULL AND Code IS NULL AND Route IS NULL AND ResultScreenId IS NULL),N'|',(SELECT COUNT_BIG(*) FROM X),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE Id IN (SELECT ResultScreenId FROM X WHERE ResultScreenId IS NOT NULL)),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens WHERE ScreenId IN (SELECT ResultScreenId FROM X WHERE ResultScreenId IS NOT NULL)),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conv),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conv));`;
          const postLines = await sql(postQuery);
          const postRow = postLines.find(line => line.startsWith('POSTCHECK|')) ?? 'POSTCHECK|NO_RESULT';
          result.postcheck = postRow;
          result.outcome = postRow === 'POSTCHECK|1|1|0|0|0|0' ? 'CANCEL_AND_POSTCHECK_PASS' : 'POSTCHECK_MISMATCH';
        } else {
          result.outcome = 'CANCEL_NOT_CONFIRMED';
        }
      } catch {
        result.cancel = 'NOT_COMPLETED_SESSION_OR_API_BLOCKED';
        result.outcome = 'UNIQUE_MATCH_CLEANUP_NOT_VERIFIED';
      }
    }
  }
} catch (error) {
  result.outcome = error?.message === 'SQL_PREFLIGHT_NOT_PASS' ? 'BLOCKED_PREFLIGHT' : 'READ_FAILED';
}
finally {
  if (env) delete env.SQLCMDPASSWORD;
  if (credential) credential.password = '';
  await writeFile(outputPath, `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
  process.stdout.write(`OUTCOME=${result.outcome} PREFLIGHT=${result.preflight} READ=${result.read} ACTOR_COUNT=${result.actorMatchCount ?? 'NONE'} CANDIDATES=${result.candidateCount ?? 'NONE'} CANCEL=${typeof result.cancel === 'object' ? result.cancel.status : result.cancel} POSTCHECK=${result.postcheck}\n`);
}

