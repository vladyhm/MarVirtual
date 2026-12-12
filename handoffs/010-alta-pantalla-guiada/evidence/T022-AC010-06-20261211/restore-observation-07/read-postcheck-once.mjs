import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { readDatabaseCredential } from '../../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFileAsync = promisify(execFile);
const outputPath = resolve('handoffs/010-alta-pantalla-guiada/evidence/T022-AC010-06-20261211/restore-observation-07/read-postcheck-once-result.json');
const dbPreflightScript = resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs');
const fragments = {
  operationId: { prefix: '4b99f4c3', suffix: 'bedc89c0444e' },
  creationRequestId: { prefix: '79ca74f5', suffix: '252923987072' },
  conversationId: { prefix: 'd9e19af8', suffix: 'ddfb70ec0b90' },
  viewId: { prefix: 'fae86ecb', suffix: '4bd6df0b7354' },
};
const result = {
  task: 'T022 attempt-07 exact bounded read-only postcheck',
  timeWindowUtc: ['2026-12-12T01:05:08Z', '2026-12-12T01:09:08Z'],
  applicationCode: 'HINEBA',
  identity: 'A-CHAT',
  preflight: 'NOT_RUN',
  read: 'NOT_RUN',
  outputProjection: 'COUNTS_AND_TERMINAL_STATE_ONLY',
};

let credential;
let childEnv;
try {
  const preflight = await execFileAsync(process.execPath, [dbPreflightScript], {
    windowsHide: true, encoding: 'utf8', timeout: 45000, maxBuffer: 1024 * 1024,
  });
  result.preflight = preflight.stdout.split(/\r?\n/u).map(line => line.trim()).find(line => line.startsWith('SQL_PREFLIGHT=')) ?? 'SQL_PREFLIGHT=NO_RESULT';
  if (result.preflight !== 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0') throw new Error('PREFLIGHT_FAILED');

  credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
  childEnv = { ...process.env, SQLCMDPASSWORD: credential.password };
  credential.password = '';
  const conditions = Object.entries(fragments).map(([column, fragment]) =>
    `LEFT(CONVERT(varchar(36),o.${column}),8)=N'${fragment.prefix}' AND RIGHT(CONVERT(varchar(36),o.${column}),12)=N'${fragment.suffix}'`).join(' AND ');
  const sql = `SET NOCOUNT ON; DECLARE @UserId uniqueidentifier=(SELECT Id FROM security.Users WHERE Email=N'vladyhm@gmail.com'); DECLARE @AppId uniqueidentifier=(SELECT Id FROM security.Applications WHERE Code=N'HINEBA'); WITH C AS (SELECT o.* FROM MARVIRTUAL.ScreenRegistrationOperations o WHERE o.UserId=@UserId AND o.TargetApplicationId=@AppId AND o.CreatedAtUtc>='2026-12-12T01:05:08' AND o.CreatedAtUtc<='2026-12-12T01:09:08' AND ${conditions}) SELECT CONCAT(N'READ|ACTOR=',(SELECT COUNT_BIG(*) FROM security.Users WHERE Email=N'vladyhm@gmail.com'),N'|APP=',(SELECT COUNT_BIG(*) FROM security.Applications WHERE Code=N'HINEBA'),N'|MATCH=',(SELECT COUNT_BIG(*) FROM C),N'|CANCELLED_NULLSTEP_NULLRESULT=',(SELECT COUNT_BIG(*) FROM C WHERE Status='CANCELLED' AND CurrentStep IS NULL AND ResultScreenId IS NULL),N'|OP_STATE=',COALESCE((SELECT TOP(1) CONCAT(Status,N'/',COALESCE(CurrentStep,N'NULL'),N'/',CASE WHEN ResultScreenId IS NULL THEN N'NULL' ELSE N'PRESENT' END) FROM C),N'NONE'),N'|SCREEN_BY_CODE_ROUTE=',(SELECT COUNT_BIG(*) FROM security.Screens s JOIN C ON s.ApplicationId=C.TargetApplicationId AND s.Code=C.Code AND s.Route=C.Route),N'|ROLESCREEN_BY_CODE_ROUTE=',(SELECT COUNT_BIG(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId JOIN C ON s.ApplicationId=C.TargetApplicationId AND s.Code=C.Code AND s.Route=C.Route),N'|CONVERSATION=',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations cv JOIN C ON cv.ConversationId=C.ConversationId),N'|MESSAGES=',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages m JOIN C ON m.ConversationId=C.ConversationId));`;
  result.querySha256 = createHash('sha256').update(sql, 'utf8').digest('hex');
  const queryResult = await execFileAsync('sqlcmd', [
    '-S', '127.0.0.1,11433', '-U', 'marvirtual_dev', '-d', 'MarVirtualDb_Dev', '-b', '-h', '-1', '-w', '2048', '-W', '-Q', sql,
  ], { env: childEnv, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024 });
  const lines = queryResult.stdout.split(/\r?\n/u).map(line => line.trim()).filter(Boolean);
  const readLine = lines.find(line => line.startsWith('READ|'));
  if (!readLine || lines.length !== 1) throw new Error('READ_RESULT_INVALID');
  const fields = Object.fromEntries(readLine.split('|').slice(1).map(value => {
    const index = value.indexOf('=');
    return [value.slice(0, index), value.slice(index + 1)];
  }));
  result.read = 'COMPLETE';
  result.summary = {
    actorCount: Number(fields.ACTOR),
    applicationCount: Number(fields.APP),
    exactCandidateCount: Number(fields.MATCH),
    cancelledCurrentStepNullResultNullCount: Number(fields.CANCELLED_NULLSTEP_NULLRESULT),
    operationState: fields.OP_STATE,
    screenCountForOperationCodeRoute: Number(fields.SCREEN_BY_CODE_ROUTE),
    roleScreenCountForOperationCodeRoute: Number(fields.ROLESCREEN_BY_CODE_ROUTE),
    conversationCount: Number(fields.CONVERSATION),
    messageCount: Number(fields.MESSAGES),
  };
  result.outcome = result.summary.actorCount === 1 && result.summary.applicationCount === 1 && result.summary.exactCandidateCount === 1
    ? 'EXACT_MATCH_READ_COMPLETE'
    : 'NON_UNIQUE_OR_MISSING_MATCH_STOPPED';
} catch (error) {
  result.outcome = error?.message === 'PREFLIGHT_FAILED' ? 'BLOCKED_PREFLIGHT' : 'READ_FAILED';
  result.error = /^[A-Z0-9_]{1,64}$/u.test(String(error?.message ?? '')) ? error.message : 'UNCLASSIFIED_FAILURE';
  if (error?.stdout) {
    const preflightLine = error.stdout.split(/\r?\n/u).map(line => line.trim()).find(line => line.startsWith('SQL_PREFLIGHT='));
    if (preflightLine) result.preflight = preflightLine;
  }
} finally {
  if (childEnv) delete childEnv.SQLCMDPASSWORD;
  if (credential) credential.password = '';
  await writeFile(outputPath, `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
  process.stdout.write(`${JSON.stringify({ preflight: result.preflight, read: result.read, outcome: result.outcome, summary: result.summary ?? null, error: result.error ?? null, querySha256: result.querySha256 ?? null })}\n`);
}
