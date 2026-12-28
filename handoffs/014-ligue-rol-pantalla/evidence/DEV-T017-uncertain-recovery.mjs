import { promisify } from 'node:util';
import { execFile as execFileCallback } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFile = promisify(execFileCallback);
const root = resolve('handoffs/014-ligue-rol-pantalla/evidence');
const base = '/api/RAG-MarVirtual/role-screen-link/v1';
const marker = randomUUID().replaceAll('-', '').slice(0, 8).toUpperCase();
const name = `SPEC014_U_${marker}`;
const routePath = `/spec014-u/${marker}`;
const credential = await readDatabaseCredential('secrets/Credenciales.env', 'DB-DEV');
const env = { ...process.env, SQLCMDPASSWORD: credential.password };
const args = ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-r1','-W','-h','-1','-s','|','-t','60','-Q'];
const result = { spec:'014-ligue-rol-pantalla', case:'TP-014-07 save accepted but client response interrupted; recover via status', environment:'DEV Angular localhost:4200 -> tunnel API localhost:15009 -> SQL DEV', alias:'A-CHAT', marker, requests:[], writes:0, startedAt:new Date().toISOString() };
let fixture = null;

async function sql(query) {
  const { stdout } = await execFile('sqlcmd.exe', [...args, query], { env, windowsHide:true, encoding:'utf8', timeout:80000, maxBuffer:1024*1024 });
  return String(stdout).split(/\r?\n/u).map(line=>line.trim()).filter(Boolean);
}

async function saveResult() {
  result.completedAt = new Date().toISOString();
  await mkdir(root, { recursive:true });
  await writeFile(resolve(root, 'DEV-T017-uncertain-recovery-result.json'), `${JSON.stringify(result,null,2)}\n`, { flag:'wx' });
}

try {
  const created = await sql(`SET NOCOUNT ON; SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51460,'SPEC014 T017 context mismatch.',1;
DECLARE @AppId UNIQUEIDENTIFIER,@RoleId INT,@ScreenId INT;
SELECT @AppId=Id FROM security.Applications WHERE Code=N'ELFARO' AND IsActive=1;
IF @AppId IS NULL THROW 51461,'SPEC014 application unavailable.',1;
IF EXISTS(SELECT 1 FROM security.Roles WHERE ApplicationId=@AppId AND Name=N'${name}') OR EXISTS(SELECT 1 FROM security.Screens WHERE ApplicationId=@AppId AND Code=N'${name}') THROW 51462,'SPEC014 fixture marker collision.',1;
BEGIN TRANSACTION;
INSERT security.Roles(ApplicationId,Name,Description) VALUES(@AppId,N'${name}',N'Synthetic SPEC014 uncertain-recovery fixture'); SET @RoleId=CONVERT(INT,SCOPE_IDENTITY());
INSERT security.Screens(ApplicationId,Code,Route,Title,IsActive) VALUES(@AppId,N'${name}',N'${routePath}',N'SPEC014 recovery ${marker}',1); SET @ScreenId=CONVERT(INT,SCOPE_IDENTITY());
COMMIT TRANSACTION;
SELECT 'SPEC014_T017_FIXTURE|'+CONVERT(VARCHAR(12),@RoleId)+'|'+CONVERT(VARCHAR(12),@ScreenId)+'|'+CONVERT(VARCHAR(36),@AppId);`);
  const line = created.find(value=>/^SPEC014_T017_FIXTURE\|[1-9]\d*\|[1-9]\d*\|[0-9a-fA-F-]{36}$/u.test(value));
  if (!line) throw new Error('FIXTURE_SETUP_UNVERIFIED');
  const [,roleId,screenId,applicationId] = line.split('|');
  fixture = { roleId:Number(roleId), screenId:Number(screenId), applicationId };
  result.fixture = { applicationCode:'ELFARO', roleId:fixture.roleId, screenId:fixture.screenId };

  await runLocalQaCase({ alias:'A-CHAT', allowedEndpoints:[
    'GET /api/RAG-MarVirtual/catalog/summary',
    `POST ${base}/roles/search`, `POST ${base}/screens/search`, `POST ${base}/status`, `POST ${base}/save`,
  ] }, async page => {
    page.on('response', response => {
      const path = new URL(response.url()).pathname.toLowerCase();
      if (path.startsWith(base.toLowerCase())) result.requests.push({ path:path.slice(base.length), status:response.status() });
    });
    await page.goto('http://localhost:4200/administracion-accesos', { waitUntil:'domcontentloaded' });
    await page.getByRole('button', { name:'Vincular rol con pantalla' }).click();
    const input = page.locator('input[name="question"]');
    await input.waitFor({ state:'visible' });
    await input.fill(name);
    await page.getByRole('button', { name:'Buscar rol' }).click();
    const roles = page.locator('[aria-label="Roles encontrados"] button');
    await roles.first().waitFor({ state:'visible' });
    if (await roles.count() !== 1 || !(await roles.first().innerText()).includes(name)) throw new Error('ROLE_SEARCH_NOT_EXACT');
    await roles.first().click();
    await input.fill(name);
    await page.getByRole('button', { name:'Buscar pantalla' }).click();
    const screens = page.locator('[aria-label="Pantallas encontradas"] button');
    await screens.first().waitFor({ state:'visible' });
    if (await screens.count() !== 1 || !(await screens.first().innerText()).includes(name)) throw new Error('SCREEN_SEARCH_NOT_EXACT');
    await screens.first().click();
    await page.getByRole('button', { name:'Guardar' }).waitFor({ state:'visible' });
    await page.route(`**${base}/save`, async route => {
      const upstream = await route.fetch();
      result.upstreamSaveStatus = upstream.status();
      result.writes = upstream.status() === 201 ? 1 : 0;
      await route.fulfill({ response:upstream, status:502, body:JSON.stringify({ message:'Synthetic client transport interruption.' }) });
    });
    await page.getByRole('button', { name:'Guardar' }).click();
    await page.getByText('No se confirmó el guardado. Consulta el estado de la misma pareja antes de reintentar.', { exact:true }).waitFor({ state:'visible' });
    result.uncertainStateShown = true;
    await page.getByRole('button', { name:'Consultar estado' }).click();
    await page.getByText('Este rol ya tiene asignada esa pantalla; no se duplicó.', { exact:true }).waitFor({ state:'visible' });
    result.recoveredLinkedStateShown = true;
  });

  const post = await sql(`SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51463,'SPEC014 postcheck context mismatch.',1;
DECLARE @AppId UNIQUEIDENTIFIER='${fixture.applicationId}',@RoleId INT=${fixture.roleId},@ScreenId INT=${fixture.screenId};
SELECT 'SPEC014_T017_POST|'+CONVERT(VARCHAR(1),(SELECT COUNT(*) FROM security.Roles WHERE Id=@RoleId AND ApplicationId=@AppId AND Name=N'${name}'))+'|'+CONVERT(VARCHAR(1),(SELECT COUNT(*) FROM security.Screens WHERE Id=@ScreenId AND ApplicationId=@AppId AND Code=N'${name}' AND Route=N'${routePath}' AND IsActive=1))+'|'+CONVERT(VARCHAR(1),(SELECT COUNT(*) FROM security.RoleScreens WHERE RoleId=@RoleId AND ScreenId=@ScreenId))+'|'+CONVERT(VARCHAR(1),(SELECT COUNT(*) FROM security.RoleScreens WHERE RoleId=@RoleId OR ScreenId=@ScreenId));`);
  const postLine = post.find(value=>/^SPEC014_T017_POST\|\d\|\d\|\d\|\d$/u.test(value));
  result.postcheck = postLine?.split('|').slice(1).map(Number) ?? null;
  result.exactlyOneCommittedLink = postLine === 'SPEC014_T017_POST|1|1|1|1';
  result.state = result.upstreamSaveStatus === 201 && result.uncertainStateShown && result.recoveredLinkedStateShown && result.exactlyOneCommittedLink ? 'PASS' : 'FAIL';
} catch (error) {
  result.state = 'FAIL';
  result.error = ['FIXTURE_SETUP_UNVERIFIED','ROLE_SEARCH_NOT_EXACT','SCREEN_SEARCH_NOT_EXACT'].includes(error?.message) ? error.message : 'SCENARIO_FAILED';
} finally {
  if (fixture) {
    try {
      const cleaned = await sql(`SET NOCOUNT ON; SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51464,'SPEC014 cleanup context mismatch.',1;
DECLARE @AppId UNIQUEIDENTIFIER='${fixture.applicationId}',@RoleId INT=${fixture.roleId},@ScreenId INT=${fixture.screenId},@EdgeCount INT,@DeleteCount INT=0;
IF NOT EXISTS(SELECT 1 FROM security.Roles WHERE Id=@RoleId AND ApplicationId=@AppId AND Name=N'${name}') OR NOT EXISTS(SELECT 1 FROM security.Screens WHERE Id=@ScreenId AND ApplicationId=@AppId AND Code=N'${name}' AND Route=N'${routePath}') THROW 51465,'SPEC014 cleanup ownership mismatch.',1;
IF EXISTS(SELECT 1 FROM security.RoleScreens WHERE (RoleId=@RoleId OR ScreenId=@ScreenId) AND NOT(RoleId=@RoleId AND ScreenId=@ScreenId)) THROW 51466,'SPEC014 unexpected fixture edge.',1;
BEGIN TRANSACTION;
DELETE FROM security.RoleScreens WHERE RoleId=@RoleId AND ScreenId=@ScreenId; SET @DeleteCount=@@ROWCOUNT;
DELETE FROM security.Screens WHERE Id=@ScreenId AND ApplicationId=@AppId AND Code=N'${name}' AND Route=N'${routePath}'; SET @DeleteCount=@DeleteCount+@@ROWCOUNT;
DELETE FROM security.Roles WHERE Id=@RoleId AND ApplicationId=@AppId AND Name=N'${name}'; SET @DeleteCount=@DeleteCount+@@ROWCOUNT;
IF @DeleteCount NOT IN(2,3) THROW 51467,'SPEC014 cleanup count mismatch.',1;
COMMIT TRANSACTION;
IF EXISTS(SELECT 1 FROM security.RoleScreens WHERE RoleId=@RoleId OR ScreenId=@ScreenId) OR EXISTS(SELECT 1 FROM security.Screens WHERE Id=@ScreenId) OR EXISTS(SELECT 1 FROM security.Roles WHERE Id=@RoleId) THROW 51468,'SPEC014 cleanup postcheck failed.',1;
SELECT 'SPEC014_T017_CLEANUP|'+CONVERT(VARCHAR(1),@DeleteCount);`);
      const line = cleaned.find(value=>/^SPEC014_T017_CLEANUP\|[23]$/u.test(value));
      result.cleanup = line ? { state:'PASS', rowsDeleted:Number(line.split('|')[1]), exactOwnership:true, postcheckAbsent:true } : { state:'UNVERIFIED' };
    } catch {
      result.cleanup = { state:'UNVERIFIED', error:'EXACT_CLEANUP_NOT_CONFIRMED' };
      result.state = 'FAIL';
    }
  }
  credential.userName=''; credential.password=''; env.SQLCMDPASSWORD=''; delete env.SQLCMDPASSWORD;
  try { await saveResult(); } catch { result.evidenceWrite='FAILED'; }
}

process.stdout.write(JSON.stringify({ state:result.state, upstreamSaveStatus:result.upstreamSaveStatus??null, requests:result.requests, uncertainStateShown:result.uncertainStateShown??false, recoveredLinkedStateShown:result.recoveredLinkedStateShown??false, exactlyOneCommittedLink:result.exactlyOneCommittedLink??false, cleanup:result.cleanup??null, error:result.error??null })+'\n');
if (result.state !== 'PASS' || result.cleanup?.state !== 'PASS') process.exitCode = 1;
