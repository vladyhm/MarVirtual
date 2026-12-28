import { promisify } from 'node:util';
import { execFile as execFileCallback } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFile = promisify(execFileCallback);
const root = resolve('handoffs/014-ligue-rol-pantalla/evidence');
const marker = randomUUID().replaceAll('-', '').slice(0, 8).toUpperCase();
const roleName = `SPEC014_C_${marker}`;
const routePath = `/spec014-c/${marker}`;
const credential = await readDatabaseCredential('secrets/Credenciales.env', 'DB-DEV');
const env = { ...process.env, SQLCMDPASSWORD:credential.password };
const baseArgs = ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-r1','-W','-h','-1','-s','|','-t','60','-Q'];
const result = { spec:'014-ligue-rol-pantalla', case:'TP-014-07 concurrent SAVE requests for one synthetic pair', environment:'SQL DEV through approved tunnel', marker, startedAt:new Date().toISOString() };
let fixture = null;

async function run(query, timeout=80000) {
  const { stdout } = await execFile('sqlcmd.exe', [...baseArgs, query], { env, windowsHide:true, encoding:'utf8', timeout, maxBuffer:1024*1024 });
  return String(stdout).split(/\r?\n/u).map(line=>line.trim()).filter(Boolean);
}

try {
  const created = await run(`SET NOCOUNT ON; SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51470,'SPEC014 concurrency context mismatch.',1;
DECLARE @AppId UNIQUEIDENTIFIER,@RoleId INT,@ScreenId INT;
SELECT @AppId=Id FROM security.Applications WHERE Code=N'ELFARO' AND IsActive=1;
IF @AppId IS NULL THROW 51471,'SPEC014 application unavailable.',1;
IF EXISTS(SELECT 1 FROM security.Roles WHERE ApplicationId=@AppId AND Name=N'${roleName}') OR EXISTS(SELECT 1 FROM security.Screens WHERE ApplicationId=@AppId AND Code=N'${roleName}') THROW 51472,'SPEC014 marker collision.',1;
BEGIN TRANSACTION;
INSERT security.Roles(ApplicationId,Name,Description) VALUES(@AppId,N'${roleName}',N'Synthetic SPEC014 concurrent-save fixture'); SET @RoleId=CONVERT(INT,SCOPE_IDENTITY());
INSERT security.Screens(ApplicationId,Code,Route,Title,IsActive) VALUES(@AppId,N'${roleName}',N'${routePath}',N'SPEC014 concurrency ${marker}',1); SET @ScreenId=CONVERT(INT,SCOPE_IDENTITY());
COMMIT TRANSACTION;
SELECT 'SPEC014_T019_FIXTURE|'+CONVERT(VARCHAR(12),@RoleId)+'|'+CONVERT(VARCHAR(12),@ScreenId)+'|'+CONVERT(VARCHAR(36),@AppId);`);
  const line = created.find(value=>/^SPEC014_T019_FIXTURE\|[1-9]\d*\|[1-9]\d*\|[0-9a-fA-F-]{36}$/u.test(value));
  if (!line) throw new Error('FIXTURE_SETUP_UNVERIFIED');
  const [,roleId,screenId,applicationId] = line.split('|');
  fixture = { roleId:Number(roleId), screenId:Number(screenId), applicationId };
  result.applicationCode = 'ELFARO';

  const saveSql = `SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51473,'SPEC014 concurrent SAVE context mismatch.',1; EXEC MARVIRTUAL.RoleScreenLink_v1 @Action='SAVE',@RoleId=${fixture.roleId},@ScreenId=${fixture.screenId};`;
  const saves = await Promise.allSettled([run(saveSql), run(saveSql)]);
  const states = saves.map(item => {
    if (item.status !== 'fulfilled') return 'REQUEST_FAILED';
    return item.value.find(value=>/^(?:CREATED|ALREADY_LINKED)\|[1-9]\d*\|[1-9]\d*\|[0-9a-fA-F-]{36}$/u.test(value))?.split('|')[0] ?? 'RESPONSE_UNRECOGNIZED';
  });
  result.saveStates = states;
  result.requestCount = saves.length;

  const post = await run(`SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51474,'SPEC014 concurrency postcheck context mismatch.',1;
DECLARE @RoleId INT=${fixture.roleId},@ScreenId INT=${fixture.screenId};
SELECT 'SPEC014_T019_POST|'+CONVERT(VARCHAR(1),(SELECT COUNT(*) FROM security.RoleScreens WHERE RoleId=@RoleId AND ScreenId=@ScreenId))+'|'+CONVERT(VARCHAR(1),(SELECT COUNT(*) FROM security.RoleScreens WHERE RoleId=@RoleId OR ScreenId=@ScreenId));`);
  const postLine = post.find(value=>/^SPEC014_T019_POST\|\d\|\d$/u.test(value));
  result.postcheck = postLine?.split('|').slice(1).map(Number) ?? null;
  result.exactlyOneRelationship = postLine === 'SPEC014_T019_POST|1|1';
  result.state = states.includes('CREATED') && states.includes('ALREADY_LINKED') && result.exactlyOneRelationship ? 'PASS' : 'FAIL';
} catch (error) {
  result.state = 'FAIL';
  result.error = error?.message === 'FIXTURE_SETUP_UNVERIFIED' ? 'FIXTURE_SETUP_UNVERIFIED' : 'CONCURRENCY_SCENARIO_FAILED';
} finally {
  if (fixture) {
    try {
      const cleaned = await run(`SET NOCOUNT ON; SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51475,'SPEC014 cleanup context mismatch.',1;
DECLARE @AppId UNIQUEIDENTIFIER='${fixture.applicationId}',@RoleId INT=${fixture.roleId},@ScreenId INT=${fixture.screenId},@Edges INT,@Deletes INT=0;
IF NOT EXISTS(SELECT 1 FROM security.Roles WHERE Id=@RoleId AND ApplicationId=@AppId AND Name=N'${roleName}') OR NOT EXISTS(SELECT 1 FROM security.Screens WHERE Id=@ScreenId AND ApplicationId=@AppId AND Code=N'${roleName}' AND Route=N'${routePath}') THROW 51476,'SPEC014 cleanup ownership mismatch.',1;
IF EXISTS(SELECT 1 FROM security.RoleScreens WHERE (RoleId=@RoleId OR ScreenId=@ScreenId) AND NOT(RoleId=@RoleId AND ScreenId=@ScreenId)) THROW 51477,'SPEC014 unexpected fixture edge.',1;
SELECT @Edges=COUNT(*) FROM security.RoleScreens WHERE RoleId=@RoleId OR ScreenId=@ScreenId;
IF @Edges>1 THROW 51478,'SPEC014 relation count is unexpected.',1;
BEGIN TRANSACTION;
DELETE FROM security.RoleScreens WHERE RoleId=@RoleId AND ScreenId=@ScreenId; SET @Deletes=@@ROWCOUNT;
DELETE FROM security.Screens WHERE Id=@ScreenId AND ApplicationId=@AppId AND Code=N'${roleName}' AND Route=N'${routePath}'; SET @Deletes=@Deletes+@@ROWCOUNT;
DELETE FROM security.Roles WHERE Id=@RoleId AND ApplicationId=@AppId AND Name=N'${roleName}'; SET @Deletes=@Deletes+@@ROWCOUNT;
IF @Deletes NOT IN(2,3) THROW 51479,'SPEC014 cleanup count mismatch.',1;
COMMIT TRANSACTION;
IF EXISTS(SELECT 1 FROM security.RoleScreens WHERE RoleId=@RoleId OR ScreenId=@ScreenId) OR EXISTS(SELECT 1 FROM security.Screens WHERE Id=@ScreenId) OR EXISTS(SELECT 1 FROM security.Roles WHERE Id=@RoleId) THROW 51480,'SPEC014 cleanup postcheck failed.',1;
SELECT 'SPEC014_T019_CLEANUP|'+CONVERT(VARCHAR(1),@Deletes);`);
      const cleanLine = cleaned.find(value=>/^SPEC014_T019_CLEANUP\|[23]$/u.test(value));
      result.cleanup = cleanLine ? { state:'PASS', rowsDeleted:Number(cleanLine.split('|')[1]), exactOwnership:true, postcheckAbsent:true } : { state:'UNVERIFIED' };
    } catch {
      result.cleanup = { state:'UNVERIFIED', error:'EXACT_CLEANUP_NOT_CONFIRMED' };
      result.state = 'FAIL';
    }
  }
  result.completedAt = new Date().toISOString();
  credential.userName=''; credential.password=''; env.SQLCMDPASSWORD=''; delete env.SQLCMDPASSWORD;
  try { await mkdir(root,{recursive:true}); await writeFile(resolve(root,'TEST-T022-concurrency-result.json'),`${JSON.stringify(result,null,2)}\n`,{flag:'wx'}); } catch { result.evidenceWrite='FAILED'; }
}

process.stdout.write(JSON.stringify({ state:result.state, saveStates:result.saveStates??[], postcheck:result.postcheck??null, cleanup:result.cleanup??null, error:result.error??null })+'\n');
if (result.state !== 'PASS' || result.cleanup?.state !== 'PASS') process.exitCode = 1;

