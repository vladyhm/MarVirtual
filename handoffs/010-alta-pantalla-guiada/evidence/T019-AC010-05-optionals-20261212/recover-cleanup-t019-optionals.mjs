import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const dir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T019-AC010-05-optionals-20261212');
const out = resolve(dir, 'recovery-result.json');
const execFileAsync = promisify(execFile);
const appCode = 'HINEBAAPP';
const code = 'QA010_OPT_c4c45989fb174a60a0a162d98cf2780f';
const route = '/__qa/spec010/t019-optionals/c4c45989fb174a60a0a162d98cf2780f';
let credential;
let childEnv;
const result = { case: 'T019 optional fields — recovery exact postcheck/cleanup', preflight: 'NOT_RUN', candidate: 'NOT_RUN', cleanup: 'NOT_RUN', postcheck: 'NOT_RUN' };
const isGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
const safeId = value => isGuid(value) ? `${value.slice(0, 8)}-…-${value.slice(-12)}` : 'INVALID';
const esc = value => String(value).replaceAll("'", "''");

async function sql(query) {
  if (!credential) {
    credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
    childEnv = { ...process.env, SQLCMDPASSWORD: credential.password };
    credential.password = '';
  }
  const { stdout } = await execFileAsync('sqlcmd', [
    '-S', '127.0.0.1,11433', '-U', 'marvirtual_dev', '-d', 'MarVirtualDb_Dev', '-b', '-h', '-1', '-w', '4096', '-W', '-s', '|', '-Q', query,
  ], { env: childEnv, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024 });
  return stdout.split(/\r?\n/u).map(line => line.trim()).filter(Boolean);
}

async function preflight() {
  const script = resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs');
  const { stdout } = await execFileAsync(process.execPath, [script], { windowsHide: true, encoding: 'utf8', timeout: 45000, maxBuffer: 1024 * 1024 });
  result.preflight = stdout.split(/\r?\n/u).map(value => value.trim()).find(value => value.startsWith('SQL_PREFLIGHT=')) ?? 'SQL_PREFLIGHT=NO_RESULT';
  if (result.preflight !== 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0') throw new Error('SQL_PREFLIGHT_FAILED');
}

try {
  await preflight();
  const lookup = await sql(`SET NOCOUNT ON; DECLARE @AppCount bigint=(SELECT COUNT_BIG(*) FROM security.Applications WHERE Code=N'${appCode}' AND IsActive=1); DECLARE @App uniqueidentifier=(SELECT Id FROM security.Applications WHERE Code=N'${appCode}' AND IsActive=1); WITH O AS (SELECT * FROM MARVIRTUAL.ScreenRegistrationOperations WHERE TargetApplicationId=@App AND Code=N'${esc(code)}' AND Route=N'${esc(route)}'),S AS (SELECT * FROM security.Screens WHERE ApplicationId=@App AND Code=N'${esc(code)}' AND Route=N'${esc(route)}') SELECT CONCAT(N'CANDIDATE|',@AppCount,N'|',(SELECT COUNT_BIG(*) FROM O),N'|',(SELECT COUNT_BIG(*) FROM S),N'|',COALESCE(CONVERT(varchar(36),(SELECT TOP(1) OperationId FROM O)),N''),N'|',COALESCE(CONVERT(varchar(36),(SELECT TOP(1) CreationRequestId FROM O)),N''),N'|',COALESCE(CONVERT(varchar(36),(SELECT TOP(1) ConversationId FROM O)),N''),N'|',COALESCE(CONVERT(varchar(36),(SELECT TOP(1) ViewId FROM O)),N''),N'|',COALESCE(CONVERT(varchar(36),(SELECT TOP(1) TargetApplicationId FROM O)),N''),N'|',COALESCE(CONVERT(varchar(36),(SELECT TOP(1) ResultScreenId FROM O)),N''),N'|',COALESCE(CONVERT(varchar(20),(SELECT TOP(1) Id FROM S)),N''),N'|',(SELECT COUNT_BIG(*) FROM O WHERE Status='COMMITTED' AND CurrentStep='DONE' AND Title IS NULL AND SortOrder IS NULL AND ResultScreenId=(SELECT TOP(1) Id FROM S)),N'|',(SELECT COUNT_BIG(*) FROM S WHERE Title IS NULL AND SortOrder IS NULL AND IsActive=1 AND CreatedAt IS NOT NULL),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens rs WHERE rs.ScreenId=(SELECT TOP(1) Id FROM S)));`);
  const line = lookup.find(value => value.startsWith('CANDIDATE|')) ?? '';
  const p = line.split('|');
  const ids = { operationId: p[4], creationRequestId: p[5], conversationId: p[6], viewId: p[7], targetApplicationId: p[8], resultScreenId: p[9], screenId: p[10] };
  result.candidate = { activeApplicationCount: p[1], operationCount: p[2], screenCount: p[3], committedWithNullOptionals: p[11], screenHasNullOptionalsAndDefaults: p[12], roleScreenCount: p[13], ids: Object.fromEntries(Object.entries(ids).map(([key, value]) => [key, key === 'screenId' ? (/^\d+$/u.test(value) ? value : 'INVALID') : safeId(value)])) };
  if (p[1] !== '1' || p[2] !== '1' || p[3] !== '1' || !Object.entries(ids).every(([key, value]) => isGuidExceptScreen(value, key)) || p[11] !== '1' || p[12] !== '1' || p[13] !== '0') throw new Error('EXACT_COMMITTED_CANDIDATE_NOT_UNIQUE_OR_MISMATCH');

  const cleanup = await sql(`SET NOCOUNT ON; SET XACT_ABORT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.targetApplicationId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'),@Screen int=${ids.screenId}; BEGIN TRY BEGIN TRANSACTION; IF (SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App AND ResultScreenId=@Screen AND Code=N'${esc(code)}' AND Route=N'${esc(route)}' AND Title IS NULL AND SortOrder IS NULL AND Status='COMMITTED' AND CurrentStep='DONE')<>1 THROW 51910,'Cleanup exact operation guard mismatch.',1; IF (SELECT COUNT_BIG(*) FROM security.Screens WHERE Id=@Screen AND ApplicationId=@App AND Code=N'${esc(code)}' AND Route=N'${esc(route)}' AND Title IS NULL AND SortOrder IS NULL AND IsActive=1 AND CreatedAt IS NOT NULL)<>1 THROW 51911,'Cleanup exact Screen guard mismatch.',1; IF EXISTS(SELECT 1 FROM security.RoleScreens WHERE ScreenId=@Screen) THROW 51912,'Cleanup guard: Screen has RoleScreens.',1; DELETE FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App AND ResultScreenId=@Screen AND Code=N'${esc(code)}' AND Route=N'${esc(route)}' AND Title IS NULL AND SortOrder IS NULL AND Status='COMMITTED'; DECLARE @DeletedOperation int=@@ROWCOUNT; IF @DeletedOperation<>1 THROW 51913,'Cleanup expected one operation delete.',1; DELETE FROM security.Screens WHERE Id=@Screen AND ApplicationId=@App AND Code=N'${esc(code)}' AND Route=N'${esc(route)}' AND Title IS NULL AND SortOrder IS NULL AND IsActive=1 AND CreatedAt IS NOT NULL AND NOT EXISTS(SELECT 1 FROM security.RoleScreens WHERE ScreenId=@Screen); DECLARE @DeletedScreen int=@@ROWCOUNT; IF @DeletedScreen<>1 THROW 51914,'Cleanup expected one Screen delete.',1; COMMIT TRANSACTION; SELECT CONCAT(N'CLEANUP|',@DeletedOperation,N'|',@DeletedScreen); END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK TRANSACTION; THROW; END CATCH;`);
  result.cleanup = cleanup.find(value => value.startsWith('CLEANUP|')) ?? 'NO_CLEANUP_ROW';
  if (result.cleanup !== 'CLEANUP|1|1') throw new Error('EXACT_CLEANUP_FAILED');

  const post = await sql(`SET NOCOUNT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.targetApplicationId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@Screen int=${ids.screenId}; SELECT CONCAT(N'ABSENT|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE Id=@Screen AND ApplicationId=@App AND Code=N'${esc(code)}' AND Route=N'${esc(route)}'),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Code=N'${esc(code)}'),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Route=N'${esc(route)}'),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens WHERE ScreenId=@Screen),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conv),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conv));`);
  result.postcheck = post.find(value => value.startsWith('ABSENT|')) ?? 'NO_POSTCHECK_ROW';
  if (result.postcheck !== 'ABSENT|0|0|0|0|0|0|0') throw new Error('EXACT_ABSENCE_POSTCHECK_FAILED');
  result.outcome = 'PERSISTED_DEFAULTS_VERIFIED_CLEANUP_PASS';
} catch (error) {
  result.outcome = 'PARTIAL';
  result.failure = /^[A-Z0-9_]{1,64}$/u.test(String(error?.message ?? '')) ? error.message : 'SANITIZED_SQL_FAILURE';
} finally {
  if (childEnv) delete childEnv.SQLCMDPASSWORD;
  childEnv = undefined;
  if (credential) credential.password = '';
  await writeFile(out, `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' }).catch(() => undefined);
  process.stdout.write(`${result.outcome} preflight=${result.preflight} candidate=${JSON.stringify(result.candidate)} cleanup=${result.cleanup} postcheck=${result.postcheck} failure=${result.failure ?? 'NONE'}\n`);
}

function isGuidExceptScreen(value, key) {
  return key === 'screenId' || key === 'resultScreenId' ? /^\d+$/u.test(value) : isGuid(value);
}
