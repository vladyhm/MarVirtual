import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFileAsync = promisify(execFile);
const dir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T028-AC010-10-11-20261211');
const result = { stage: 'PREFLIGHT', preflight: null, postcheck: null };
let credential;
let env;

try {
  const preflight = await execFileAsync('node', [resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs')], {
    windowsHide: true, encoding: 'utf8', timeout: 45000,
  });
  result.preflight = preflight.stdout.split(/\r?\n/u).map(value => value.trim()).find(value => value.startsWith('SQL_PREFLIGHT=')) ?? 'NO_SANITIZED_RESULT';
  if (result.preflight !== 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0') throw new Error('PREFLIGHT_NOT_PASS');
  result.stage = 'ONE_EXACT_POSTCHECK';
  credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
  env = { ...process.env, SQLCMDPASSWORD: credential.password };
  credential.password = '';
  const sql = `SET NOCOUNT ON; DECLARE @StartUtc datetime2(7)=CONVERT(datetime2(7),'2026-12-11T16:34:08.7743670'),@EndUtc datetime2(7)=CONVERT(datetime2(7),'2026-12-11T16:38:08.7743670'); DECLARE @ActorId uniqueidentifier=(SELECT Id FROM security.Users WHERE Email=N'vladyhm@gmail.com'),@SessionAppId uniqueidentifier=(SELECT Id FROM security.Applications WHERE Code=N'ELFARO'); IF @ActorId IS NULL OR @SessionAppId IS NULL THROW 51920,'Recovery identity/context absent or non-unique.',1; WITH Candidate AS (SELECT OperationId,CreationRequestId,ConversationId,ViewId,Status,CurrentStep,Revision,ResultScreenId FROM MARVIRTUAL.ScreenRegistrationOperations WHERE UserId=@ActorId AND SessionApplicationId=@SessionAppId AND CreatedAtUtc>=@StartUtc AND CreatedAtUtc<@EndUtc), UniqueCandidate AS (SELECT * FROM Candidate WHERE (SELECT COUNT_BIG(*) FROM Candidate)=1) SELECT (SELECT COUNT_BIG(*) FROM Candidate),CASE WHEN (SELECT COUNT_BIG(*) FROM Candidate)=1 THEN (SELECT CONVERT(varchar(36),OperationId) FROM UniqueCandidate) ELSE '' END,CASE WHEN (SELECT COUNT_BIG(*) FROM Candidate)=1 THEN (SELECT CONVERT(varchar(36),CreationRequestId) FROM UniqueCandidate) ELSE '' END,CASE WHEN (SELECT COUNT_BIG(*) FROM Candidate)=1 THEN (SELECT CONVERT(varchar(36),ConversationId) FROM UniqueCandidate) ELSE '' END,CASE WHEN (SELECT COUNT_BIG(*) FROM Candidate)=1 THEN (SELECT CONVERT(varchar(36),ViewId) FROM UniqueCandidate) ELSE '' END,CASE WHEN (SELECT COUNT_BIG(*) FROM Candidate)=1 THEN (SELECT Status FROM UniqueCandidate) ELSE '' END,CASE WHEN (SELECT COUNT_BIG(*) FROM Candidate)=1 THEN (SELECT CurrentStep FROM UniqueCandidate) ELSE '' END,CASE WHEN (SELECT COUNT_BIG(*) FROM Candidate)=1 THEN (SELECT CONVERT(varchar(12),Revision) FROM UniqueCandidate) ELSE '' END,CASE WHEN (SELECT COUNT_BIG(*) FROM Candidate)=1 THEN COALESCE((SELECT CONVERT(varchar(20),ResultScreenId) FROM UniqueCandidate),'') ELSE '' END,(SELECT COUNT_BIG(s.Id) FROM UniqueCandidate c LEFT JOIN security.Screens s ON s.Id=c.ResultScreenId),(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations cc INNER JOIN UniqueCandidate c ON c.ConversationId=cc.ConversationId),(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages cm INNER JOIN UniqueCandidate c ON c.ConversationId=cm.ConversationId);`;
  const queried = await execFileAsync('sqlcmd', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','4096','-W','-s','|','-Q',sql], {
    env, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024,
  });
  const rows = queried.stdout.split(/\r?\n/u).map(value => value.trim()).filter(value => /^\d+\|/u.test(value));
  if (rows.length !== 1) throw new Error('OUTPUT_SHAPE_INVALID');
  const cells = rows[0].split('|').map(value => value.trim());
  if (cells.length !== 12 || !/^\d+$/.test(cells[0])) throw new Error('OUTPUT_SHAPE_INVALID');
  const count = Number(cells[0]);
  const ids = cells.slice(1, 5);
  const guid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
  if (count === 1 && !ids.every(value => guid.test(value))) throw new Error('ID_SHAPE_INVALID');
  const fragment = value => `${value.slice(0,8)}-…-${value.slice(-12)}`;
  const unique = count === 1;
  result.postcheck = {
    candidateCount: count,
    ids: unique ? ids.map(fragment) : [],
    status: unique ? cells[5] : null,
    currentStep: unique ? cells[6] : null,
    revision: unique ? Number(cells[7]) : null,
    resultScreenId: unique && cells[8] !== '' ? cells[8] : null,
    relatedScreenCount: unique ? cells[9] : null,
    conversationCount: unique ? cells[10] : null,
    messageCount: unique ? cells[11] : null,
    outcome: unique && cells[5] === 'CANCELLED' && cells[8] === '' && cells[9] === '0' && cells[10] === '0' && cells[11] === '0'
      ? 'PASS_EXACT_TOMBSTONE_AND_ZERO_RELATED_ROWS' : 'NOT_PASS',
  };
  result.stage = 'COMPLETE';
} catch (error) {
  result.failure = ['PREFLIGHT_NOT_PASS','OUTPUT_SHAPE_INVALID','ID_SHAPE_INVALID'].includes(error?.message) ? error.message : 'SANITIZED_FAILURE';
} finally {
  if (env) delete env.SQLCMDPASSWORD;
  if (credential) credential.password = '';
  await writeFile(resolve(dir, 'postcheck-result.json'), `${JSON.stringify(result, null, 2)}\n`);
  process.stdout.write(`${result.stage} preflight=${result.preflight ?? 'NONE'} postcheck=${JSON.stringify(result.postcheck)} failure=${result.failure ?? 'NONE'}\n`);
}
