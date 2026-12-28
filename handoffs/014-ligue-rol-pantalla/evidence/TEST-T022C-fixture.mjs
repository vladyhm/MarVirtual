import { promisify } from 'node:util';
import { execFile as execFileCallback } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFile = promisify(execFileCallback);
const root = resolve('handoffs/014-ligue-rol-pantalla/evidence');
const fixtureFile = resolve(root, 'TEST-T022C-role-screen-fixture.json');
const credential = await readDatabaseCredential('secrets/Credenciales.env', 'DB-DEV');
const env = { ...process.env, SQLCMDPASSWORD: credential.password };
const args = ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-r1','-W','-h','-1','-s','|','-t','45','-Q'];

function failIfUnsafe(source) {
  const code = typeof source === 'string' ? source : '';
  if (!/^[A-F0-9]{8}$/u.test(code)) throw new Error('FIXTURE_MARKER_INVALID');
  return code;
}

async function run(query) {
  const { stdout } = await execFile('sqlcmd.exe', [...args, query], { env, windowsHide:true, encoding:'utf8', timeout:60000, maxBuffer:1024*1024 });
  return String(stdout).split(/\r?\n/u).map(line=>line.trim()).filter(Boolean);
}

try {
  if (process.argv.includes('--postcheck')) {
    const fixture = JSON.parse(await readFile(fixtureFile, 'utf8'));
    const marker = failIfUnsafe(fixture.marker);
    if (!Number.isSafeInteger(fixture.roleId) || fixture.roleId <= 0 || !Number.isSafeInteger(fixture.screenId) || fixture.screenId <= 0 || !/^[0-9a-fA-F-]{36}$/u.test(fixture.applicationId)) throw new Error('FIXTURE_IDS_INVALID');
    const query = `SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51424,'SPEC014 postcheck context mismatch.',1;
DECLARE @AppId UNIQUEIDENTIFIER='${fixture.applicationId}',@RoleId INT=${fixture.roleId},@ScreenId INT=${fixture.screenId};
DECLARE @RoleCount INT=(SELECT COUNT(*) FROM security.Roles WHERE Id=@RoleId AND ApplicationId=@AppId AND Name=N'SPEC014_QA_${marker}');
DECLARE @ScreenCount INT=(SELECT COUNT(*) FROM security.Screens WHERE Id=@ScreenId AND ApplicationId=@AppId AND Code=N'SPEC014_QA_${marker}' AND Route=N'/spec014-qa/${marker}' AND IsActive=1);
DECLARE @PairCount INT=(SELECT COUNT(*) FROM security.RoleScreens WHERE RoleId=@RoleId AND ScreenId=@ScreenId);
DECLARE @EdgeCount INT=(SELECT COUNT(*) FROM security.RoleScreens WHERE RoleId=@RoleId OR ScreenId=@ScreenId);
SELECT 'SPEC014_POSTCHECK|'+CONVERT(VARCHAR(1),CASE WHEN EXISTS(SELECT 1 FROM security.Applications WHERE Id=@AppId AND Code=N'RUTTO' AND IsActive=1) THEN 1 ELSE 0 END)
+'|'+CONVERT(VARCHAR(1),@RoleCount)+'|'+CONVERT(VARCHAR(1),@ScreenCount)+'|'+CONVERT(VARCHAR(1),@PairCount)+'|'+CONVERT(VARCHAR(1),@EdgeCount);`;
    const lines = await run(query);
    const line = lines.find(value=>/^SPEC014_POSTCHECK\|[01]\|\d\|\d\|\d\|\d$/u.test(value));
    const pass = line === 'SPEC014_POSTCHECK|1|1|1|1|1';
    if (!pass) throw new Error('FIXTURE_POSTCHECK_FAILED');
    await writeFile(resolve(root, 'TEST-T022C-sql-postcheck.json'), `${JSON.stringify({ state:'PASS', applicationCode:'RUTTO', roleId:fixture.roleId, screenId:fixture.screenId, roleCount:1, screenCount:1, exactPairCount:1, allFixtureEdges:1, completedAt:new Date().toISOString() },null,2)}\n`, { flag:'wx' });
    process.stdout.write('FIXTURE_POSTCHECK=PASS ROLE=1 SCREEN=1 EXACT_LINK=1 TOTAL_FIXTURE_EDGES=1\n');
  } else if (process.argv.includes('--cleanup')) {
    const fixture = JSON.parse(await readFile(fixtureFile, 'utf8'));
    const marker = failIfUnsafe(fixture.marker);
    if (!Number.isSafeInteger(fixture.roleId) || fixture.roleId <= 0 || !Number.isSafeInteger(fixture.screenId) || fixture.screenId <= 0) throw new Error('FIXTURE_IDS_INVALID');
    const query = `SET NOCOUNT ON; SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'SPEC014 cleanup context mismatch.',1;
DECLARE @RoleId INT=${fixture.roleId},@ScreenId INT=${fixture.screenId},@Marker VARCHAR(8)='${marker}',@AppId UNIQUEIDENTIFIER;
SELECT @AppId=Id FROM security.Applications WHERE Code=N'RUTTO' AND IsActive=1;
IF @AppId IS NULL OR NOT EXISTS(SELECT 1 FROM security.Roles WHERE Id=@RoleId AND ApplicationId=@AppId AND Name=N'SPEC014_QA_${marker}')
 OR NOT EXISTS(SELECT 1 FROM security.Screens WHERE Id=@ScreenId AND ApplicationId=@AppId AND Code=N'SPEC014_QA_${marker}' AND Route=N'/spec014-qa/${marker}')
 THROW 51421,'SPEC014 cleanup ownership guard failed.',1;
IF EXISTS(SELECT 1 FROM security.RoleScreens WHERE (RoleId=@RoleId OR ScreenId=@ScreenId) AND NOT(RoleId=@RoleId AND ScreenId=@ScreenId))
 THROW 51422,'SPEC014 cleanup found unexpected relation.',1;
BEGIN TRANSACTION;
DELETE FROM security.RoleScreens WHERE RoleId=@RoleId AND ScreenId=@ScreenId;
DELETE FROM security.Screens WHERE Id=@ScreenId AND ApplicationId=@AppId AND Code=N'SPEC014_QA_${marker}' AND Route=N'/spec014-qa/${marker}';
DELETE FROM security.Roles WHERE Id=@RoleId AND ApplicationId=@AppId AND Name=N'SPEC014_QA_${marker}';
IF EXISTS(SELECT 1 FROM security.RoleScreens WHERE RoleId=@RoleId OR ScreenId=@ScreenId)
 OR EXISTS(SELECT 1 FROM security.Screens WHERE Id=@ScreenId)
 OR EXISTS(SELECT 1 FROM security.Roles WHERE Id=@RoleId)
 THROW 51423,'SPEC014 cleanup postcheck failed.',1;
COMMIT TRANSACTION;
SELECT 'SPEC014_FIXTURE_CLEANUP|PASS';`;
    const lines = await run(query);
    if (!lines.includes('SPEC014_FIXTURE_CLEANUP|PASS')) throw new Error('FIXTURE_CLEANUP_UNVERIFIED');
    await writeFile(resolve(root, 'TEST-T022C-fixture-cleanup.json'), `${JSON.stringify({ state:'PASS', roleId:fixture.roleId, screenId:fixture.screenId, applicationCode:'RUTTO', relationsDeleted:1, endpointsDeleted:2, completedAt:new Date().toISOString() },null,2)}\n`, { flag:'wx' });
    process.stdout.write('FIXTURE_CLEANUP=PASS RELATION_AND_OWNED_CATALOG_ROWS=REMOVED\n');
  } else {
    const marker = randomUUID().replaceAll('-','').slice(0,8).toUpperCase();
    const query = `SET NOCOUNT ON; SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51410,'SPEC014 fixture context mismatch.',1;
DECLARE @AppId UNIQUEIDENTIFIER,@RoleId INT,@ScreenId INT,@Marker VARCHAR(8)='${marker}';
SELECT @AppId=Id FROM security.Applications WHERE Code=N'RUTTO' AND IsActive=1;
IF @AppId IS NULL THROW 51411,'SPEC014 fixture application unavailable.',1;
IF EXISTS(SELECT 1 FROM security.Roles WHERE ApplicationId=@AppId AND Name=N'SPEC014_QA_${marker}')
 OR EXISTS(SELECT 1 FROM security.Screens WHERE ApplicationId=@AppId AND Code=N'SPEC014_QA_${marker}')
 THROW 51412,'SPEC014 fixture marker collision.',1;
BEGIN TRANSACTION;
INSERT security.Roles(ApplicationId,Name,Description) VALUES(@AppId,N'SPEC014_QA_${marker}',N'Synthetic DEV fixture SPEC014');
SET @RoleId=CONVERT(INT,SCOPE_IDENTITY());
INSERT security.Screens(ApplicationId,Code,Route,Title,IsActive) VALUES(@AppId,N'SPEC014_QA_${marker}',N'/spec014-qa/${marker}',N'SPEC014 QA ${marker}',1);
SET @ScreenId=CONVERT(INT,SCOPE_IDENTITY());
IF EXISTS(SELECT 1 FROM security.RoleScreens WHERE RoleId=@RoleId OR ScreenId=@ScreenId) THROW 51413,'SPEC014 fixture baseline is not empty.',1;
COMMIT TRANSACTION;
SELECT 'SPEC014_FIXTURE_READY|'+CONVERT(VARCHAR(12),@RoleId)+'|'+CONVERT(VARCHAR(12),@ScreenId)+'|'+CONVERT(VARCHAR(36),@AppId)+'|'+@Marker;`;
    const lines = await run(query);
    const line = lines.find(value=>/^SPEC014_FIXTURE_READY\|[1-9]\d*\|[1-9]\d*\|[0-9a-fA-F-]{36}\|[A-F0-9]{8}$/u.test(value));
    if (!line) throw new Error('FIXTURE_SETUP_UNVERIFIED');
    const [,roleId,screenId,applicationId,returnedMarker] = line.split('|');
    if (returnedMarker !== marker) throw new Error('FIXTURE_MARKER_MISMATCH');
    const fixture = { state:'READY', spec:'014', applicationCode:'RUTTO', applicationId, roleId:Number(roleId), screenId:Number(screenId), marker, roleName:`SPEC014_QA_${marker}`, screenCode:`SPEC014_QA_${marker}`, screenRoute:`/spec014-qa/${marker}`, createdAt:new Date().toISOString(), cleanup:'DEV-T016-fixture.mjs --cleanup; exact ownership guard required' };
    await mkdir(root,{recursive:true});
    await writeFile(fixtureFile,`${JSON.stringify(fixture,null,2)}\n`,{flag:'wx'});
    process.stdout.write(JSON.stringify({ state:fixture.state, applicationCode:fixture.applicationCode, marker, roleId:fixture.roleId, screenId:fixture.screenId, fixtureFile:'TEST-T022C-role-screen-fixture.json' })+'\n');
  }
} catch (error) {
  const safe = ['FIXTURE_MARKER_INVALID','FIXTURE_IDS_INVALID','FIXTURE_CLEANUP_UNVERIFIED','FIXTURE_SETUP_UNVERIFIED','FIXTURE_MARKER_MISMATCH'].includes(error?.message) ? error.message
    : Number.isInteger(error?.code) ? `SQLCMD_EXIT_${error.code}` : 'SQLCMD_FAILED';
  process.stderr.write(`${safe}\n`);
  process.exitCode = 1;
} finally {
  credential.userName=''; credential.password=''; env.SQLCMDPASSWORD=''; delete env.SQLCMDPASSWORD;
}


