import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { readDatabaseCredential } from '../../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFileAsync = promisify(execFile);
const outputPath = resolve('handoffs/010-alta-pantalla-guiada/evidence/T019-AC010-05-server-boundaries-20261212/attempt-05/postcheck-result.json');
const privatePath = resolve(tmpdir(), 'spec010-t019-boundary-attempt-05-correlation.json');
const out = { case: 'T019 attempt-05 exact corrected postcheck', preflight: 'NOT_RUN', correlator: 'NOT_RUN', read: 'NOT_RUN', outputProjection: 'COUNTS_AND_STATUS_ONLY', outcome: 'BLOCKED' };
let credential;
let env;

try {
  let ids;
  try { ids = JSON.parse(await readFile(privatePath, 'utf8')); }
  catch { out.correlator = 'PRIVATE_CORRELATOR_NOT_AVAILABLE'; out.outcome = 'STOPPED_NO_QUERY'; }
  if (ids) {
    const guid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;
    if (![ids.ids?.operationId, ids.ids?.creationRequestId, ids.ids?.conversationId, ids.ids?.viewId, ids.applicationId].every(x => typeof x === 'string' && guid.test(x)) || !ids.code80 || !ids.route200) {
      out.correlator = 'INVALID_PRIVATE_CORRELATOR'; out.outcome = 'STOPPED_NO_QUERY';
    } else {
      out.correlator = 'AVAILABLE_EXACT';
      const dbPreflight = resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs');
      const p = await execFileAsync(process.execPath, [dbPreflight], { windowsHide: true, encoding: 'utf8', timeout: 45000, maxBuffer: 1024 * 1024 });
      out.preflight = p.stdout.split(/\r?\n/u).map(x => x.trim()).find(x => x.startsWith('SQL_PREFLIGHT=')) ?? 'SQL_PREFLIGHT=NO_RESULT';
      if (out.preflight !== 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0') throw new Error('PREFLIGHT_FAILED');
      credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
      env = { ...process.env, SQLCMDPASSWORD: credential.password };
      credential.password = '';
      const quote = v => v.replaceAll("'", "''");
      const qCode = quote(ids.code80);
      const qRoute = quote(ids.route200);
      const { operationId, creationRequestId, conversationId, viewId } = ids.ids;
      const sql = `SET NOCOUNT ON; DECLARE @UserId uniqueidentifier=(SELECT Id FROM security.Users WHERE Email=N'vladyhm@gmail.com'), @App uniqueidentifier='${ids.applicationId}', @Op uniqueidentifier='${operationId}', @Req uniqueidentifier='${creationRequestId}', @Conv uniqueidentifier='${conversationId}', @View uniqueidentifier='${viewId}'; WITH X AS (SELECT * FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND UserId=@UserId AND TargetApplicationId=@App) SELECT CONCAT(N'POSTCHECK|OP_COUNT=',(SELECT COUNT_BIG(*) FROM X),N'|STATUS=',COALESCE((SELECT TOP(1) Status FROM X),N'NONE'),N'|RESULT_NULL=',(SELECT COUNT_BIG(*) FROM X WHERE ResultScreenId IS NULL),N'|SCREEN=',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND (Code=N'${qCode}' OR Route=N'${qRoute}')),N'|ROLESCREEN=',(SELECT COUNT_BIG(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE s.ApplicationId=@App AND (s.Code=N'${qCode}' OR s.Route=N'${qRoute}')),N'|CONVERSATION=',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conv),N'|MESSAGES=',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conv));`;
      const { stdout } = await execFileAsync('sqlcmd', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','2048','-W','-Q',sql], { env, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024 });
      const lines = stdout.split(/\r?\n/u).map(x => x.trim()).filter(Boolean);
      const line = lines.find(x => x.startsWith('POSTCHECK|'));
      if (!line || lines.length !== 1) throw new Error('POSTCHECK_RESULT_INVALID');
      const fields = Object.fromEntries(line.split('|').slice(1).map(x => { const i=x.indexOf('='); return [x.slice(0,i),x.slice(i+1)]; }));
      out.read = 'COMPLETE';
      out.summary = {
        operationCount: Number(fields.OP_COUNT),
        status: ['PENDING','CANCELLED','COMMITTED','EXPIRED'].includes(fields.STATUS) ? fields.STATUS : 'OTHER',
        resultScreenIdNullCount: Number(fields.RESULT_NULL),
        screenCount: Number(fields.SCREEN), roleScreenCount: Number(fields.ROLESCREEN),
        conversationCount: Number(fields.CONVERSATION), messageCount: Number(fields.MESSAGES),
      };
      out.outcome = out.summary.operationCount === 1 && out.summary.status === 'CANCELLED' && out.summary.resultScreenIdNullCount === 1 && out.summary.screenCount === 0 && out.summary.roleScreenCount === 0 && out.summary.conversationCount === 0 && out.summary.messageCount === 0
        ? 'CANCELLED_CLEANUP_PASS' : 'POSTCHECK_MISMATCH_STOPPED';
    }
  }
} catch (e) {
  out.outcome = e?.message === 'PREFLIGHT_FAILED' ? 'BLOCKED_PREFLIGHT' : 'POSTCHECK_FAILED';
  out.error = ['POSTCHECK_RESULT_INVALID'].includes(e?.message) ? e.message : 'UNCLASSIFIED_FAILURE';
} finally {
  if (env) delete env.SQLCMDPASSWORD;
  if (credential) credential.password = '';
  await writeFile(outputPath, `${JSON.stringify(out, null, 2)}\n`, { flag: 'wx' });
  process.stdout.write(`${JSON.stringify(out)}\n`);
}
