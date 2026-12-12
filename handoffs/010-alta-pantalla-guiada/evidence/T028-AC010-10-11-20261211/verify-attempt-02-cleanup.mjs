import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFileAsync = promisify(execFile);
const dir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T028-AC010-10-11-20261211');
const result = { preflight: null, postcheck: null, failure: null };
let credential;
let env;
try {
  const preflight = await execFileAsync('node', [resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs')], {
    windowsHide: true, encoding: 'utf8', timeout: 45000,
  });
  result.preflight = preflight.stdout.split(/\r?\n/u).map(value => value.trim()).find(value => value.startsWith('SQL_PREFLIGHT=')) ?? 'NO_SANITIZED_RESULT';
  if (result.preflight !== 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0') throw new Error('PREFLIGHT_NOT_PASS');
  credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
  env = { ...process.env, SQLCMDPASSWORD: credential.password };
  credential.password = '';
  const sql = `SET NOCOUNT ON; DECLARE @StartUtc datetime2(7)=CONVERT(datetime2(7),'2026-12-11T16:42:07.2709053'),@EndUtc datetime2(7)=CONVERT(datetime2(7),'2026-12-11T16:46:07.2709053'); DECLARE @ActorId uniqueidentifier=(SELECT Id FROM security.Users WHERE Email=N'vladyhm@gmail.com'),@SessionAppId uniqueidentifier=(SELECT Id FROM security.Applications WHERE Code=N'ELFARO'); IF @ActorId IS NULL OR @SessionAppId IS NULL THROW 51920,'Exact postcheck identity/context absent or non-unique.',1; WITH ExactOperation AS (SELECT OperationId,ConversationId,ViewId,Status,CurrentStep,Revision,ResultScreenId FROM MARVIRTUAL.ScreenRegistrationOperations WHERE UserId=@ActorId AND SessionApplicationId=@SessionAppId AND CreatedAtUtc>=@StartUtc AND CreatedAtUtc<@EndUtc AND LEFT(CONVERT(varchar(36),OperationId),8)='3b51f00d' AND RIGHT(CONVERT(varchar(36),OperationId),12)='90ae71fb4a83' AND LEFT(CONVERT(varchar(36),ConversationId),8)='05365da8' AND RIGHT(CONVERT(varchar(36),ConversationId),12)='78f3f935fafc' AND LEFT(CONVERT(varchar(36),ViewId),8)='aad52753' AND RIGHT(CONVERT(varchar(36),ViewId),12)='865fe93882aa') SELECT CONCAT(N'POSTCHECK|',(SELECT COUNT_BIG(*) FROM ExactOperation),N'|',COALESCE((SELECT MAX(Status) FROM ExactOperation),N''),N'|',COALESCE((SELECT MAX(CurrentStep) FROM ExactOperation),N''),N'|',COALESCE((SELECT CONVERT(varchar(12),MAX(Revision)) FROM ExactOperation),N''),N'|',COALESCE((SELECT MAX(CONVERT(varchar(20),ResultScreenId)) FROM ExactOperation),N''),N'|',(SELECT COUNT_BIG(s.Id) FROM ExactOperation o LEFT JOIN security.Screens s ON s.Id=o.ResultScreenId),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations c INNER JOIN ExactOperation o ON o.ConversationId=c.ConversationId),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages m INNER JOIN ExactOperation o ON o.ConversationId=m.ConversationId));`;
  const queried = await execFileAsync('sqlcmd', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','4096','-W','-s','|','-Q',sql], {
    env, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024,
  });
  const rows = queried.stdout.split(/\r?\n/u).map(value => value.trim()).filter(value => value.startsWith('POSTCHECK|'));
  if (rows.length !== 1) throw new Error('OUTPUT_SHAPE_INVALID');
  const cells = rows[0].split('|');
  if (cells.length !== 9 || cells[0] !== 'POSTCHECK' || cells[1] !== '1') throw new Error('OUTPUT_SHAPE_INVALID');
  const pass = cells[2] === 'CANCELLED' && cells[3] === 'APPLICATION' && cells[4] === '1' && cells[5] === '' && cells[6] === '0' && cells[7] === '0' && cells[8] === '0';
  result.postcheck = { operationCount: cells[1], status: cells[2], currentStep: cells[3], revision: cells[4], resultScreenId: cells[5] === '' ? null : 'PRESENT', relatedScreenCount: cells[6], conversationCount: cells[7], messageCount: cells[8], outcome: pass ? 'PASS_EXACT_TOMBSTONE_AND_ZERO_RELATED_ROWS' : 'FAIL_GUARD' };
} catch (error) {
  result.failure = ['PREFLIGHT_NOT_PASS','OUTPUT_SHAPE_INVALID'].includes(error?.message) ? error.message : 'SANITIZED_FAILURE';
} finally {
  if (env) delete env.SQLCMDPASSWORD;
  if (credential) credential.password = '';
  await writeFile(resolve(dir, 'attempt-02-postcheck.json'), `${JSON.stringify(result, null, 2)}\n`);
  process.stdout.write(`preflight=${result.preflight ?? 'NONE'} postcheck=${JSON.stringify(result.postcheck)} failure=${result.failure ?? 'NONE'}\n`);
}
