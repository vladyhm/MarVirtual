import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const dir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T008-AC010-01-20261211');
const execFileAsync = promisify(execFile);
const code = `QA010_${randomUUID().replaceAll('-', '')}`;
const route = `/__qa/spec010/${randomUUID().replaceAll('-', '')}`;
const appCode = 'HINEBA';
const apiBase = '/api/RAG-MarVirtual';
const allowedEndpoints = [
  `POST ${apiBase}/application-selector/v1/search`,
  ...['open','capture','view','confirm','status','cancel'].map(action => `POST ${apiBase}/screen-registration/v1/${action}`),
];
let dbCredential;
let childEnv;
let result = { code, route, appCode, phases: [], endpoints: [], screenshots: [], cleanup: null };

async function sql(query) {
  if (!dbCredential) {
    dbCredential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
    childEnv = { ...process.env, SQLCMDPASSWORD: dbCredential.password };
    dbCredential.password = '';
  }
  const { stdout } = await execFileAsync('sqlcmd', [
    '-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','4096','-W','-s','|','-Q',query,
  ], { env: childEnv, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024*1024 });
  return stdout.split(/\r?\n/u).map(line => line.trim()).filter(line => line && !/^[-| ]+$/u.test(line));
}
const validGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(value);
const esc = value => String(value).replaceAll("'", "''");
const endpointResponse = (page, action, timeout=25000) => page.waitForResponse(r => {
  const u = new URL(r.url());
  return r.request().method() === 'POST' && u.pathname.toLowerCase() === `${apiBase}/screen-registration/v1/${action}`.toLowerCase();
}, { timeout });
async function capture(page, value) {
  const responsePromise = endpointResponse(page, 'capture');
  await page.locator('input[name="question"]').fill(value);
  await page.getByRole('button', { name: 'Capturar dato de pantalla' }).click();
  const response = await responsePromise;
  result.endpoints.push({ action: 'capture', status: response.status() });
  if (!response.ok()) throw new Error(`CAPTURE_HTTP_${response.status()}`);
  const body = await response.json();
  return body;
}

try {
  await mkdir(dir, { recursive: true });
  await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints }, async (page, sessionResult) => {
    result.browser = sessionResult.browserVersion;
    result.login = { status: sessionResult.loginStatus, authorization: sessionResult.authorization, routePath: sessionResult.routePath };
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Dar de alta una pantalla' }).waitFor({ state: 'visible' });

    let openRequest;
    page.on('request', request => {
      const u = new URL(request.url());
      if (request.method() === 'POST' && u.pathname.toLowerCase() === `${apiBase}/screen-registration/v1/open`) openRequest = request;
    });
    const openResponsePromise = endpointResponse(page, 'open');
    result.phases.push('OPEN_STARTED');
    await page.getByRole('button', { name: 'Dar de alta una pantalla' }).click();
    const openResponse = await openResponsePromise;
    result.endpoints.push({ action: 'open', status: openResponse.status() });
    if (!openResponse.ok() || !openRequest) throw new Error(`OPEN_NOT_VERIFIABLE_${openResponse.status()}`);
    const openPayload = openRequest.postDataJSON();
    const openSnapshot = await openResponse.json();
    const ids = {
      creationRequestId: openPayload?.creationRequestId,
      operationId: openSnapshot?.operationId,
      conversationId: openSnapshot?.conversationId,
      viewId: openSnapshot?.viewId,
    };
    if (!Object.values(ids).every(validGuid) || openSnapshot?.status !== 'PENDING') throw new Error('OPEN_IDS_OR_STATE_INVALID');
    result.ids = ids;
    result.openState = { status: openSnapshot.status, step: openSnapshot.currentStep, revision: openSnapshot.revision };
    result.phases.push('OPEN_PENDING');

    // Search/explicit selection via the UI; exact match avoids selecting HINEBAAPP.
    const searchResponsePromise = page.waitForResponse(r => {
      const u = new URL(r.url());
      return r.request().method() === 'POST' && u.pathname.toLowerCase() === `${apiBase}/application-selector/v1/search`;
    }, { timeout: 25000 });
    await page.locator('input[name="question"]').fill(appCode);
    await page.getByRole('button', { name: 'Buscar aplicación' }).click();
    const searchResponse = await searchResponsePromise;
    result.endpoints.push({ action: 'application-search', status: searchResponse.status() });
    if (!searchResponse.ok()) throw new Error(`SEARCH_HTTP_${searchResponse.status()}`);
    const option = page.getByRole('button', { name: 'HINEBA (HINEBA)', exact: true });
    await option.waitFor({ state: 'visible', timeout: 15000 });
    const selectResponsePromise = endpointResponse(page, 'capture');
    await option.click();
    const selectedResponse = await selectResponsePromise;
    result.endpoints.push({ action: 'select-application', status: selectedResponse.status() });
    if (!selectedResponse.ok()) throw new Error(`SELECT_APPLICATION_HTTP_${selectedResponse.status()}`);
    const selectedBody = await selectedResponse.json();
    const appId = selectedBody?.targetApplicationId;
    if (!validGuid(appId) || selectedBody?.status !== 'PENDING') throw new Error('SELECTED_APPLICATION_STATE_INVALID');
    result.application = { code: appCode, name: 'HINEBA', idSanitized: `${appId.slice(0,8)}-…-${appId.slice(-12)}` };
    if (appId.toLowerCase() !== '1f617abd-04d7-f111-bf5b-000d3afbe155') throw new Error('APPLICATION_ID_DIFFERS_FROM_BASELINE');
    result.phases.push('APPLICATION_SELECTED_EXACT');

    await capture(page, code);
    await capture(page, route);
    await page.getByRole('button', { name: 'Omitir título' }).click();
    result.phases.push('TITLE_SKIPPED');
    await page.getByRole('button', { name: 'Omitir orden' }).click();
    result.phases.push('OPTIONALS_SKIPPED');
    const summary = page.getByRole('region', { name: 'Resumen de pantalla' });
    await summary.waitFor({ state: 'visible' });
    const summaryText = await summary.innerText();
    if (!summaryText.includes('HINEBA (HINEBA)') || !summaryText.includes(code) || !summaryText.includes(route)) throw new Error('REVIEW_DOES_NOT_MATCH_FIXTURE');
    result.review = { application: 'HINEBA (HINEBA)', code, route, title: 'Omitido', sortOrder: 'Omitido', text: summaryText };
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.screenshot({ path: resolve(dir, 'review-desktop-1440x900.png'), fullPage: true });
    result.screenshots.push('review-desktop-1440x900.png');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(500);
    await page.screenshot({ path: resolve(dir, 'review-mobile-390x844.png'), fullPage: true });
    result.screenshots.push('review-mobile-390x844.png');
    await page.setViewportSize({ width: 1440, height: 900 });

    // Re-correlate exact runtime IDs and cleanup feasibility before Confirm.
    const gateQuery = `SET NOCOUNT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'), @Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'), @Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'), @Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'), @View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'); SELECT CONCAT(N'GATE|', (SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App AND Code=N'${esc(code)}' AND Route=N'${esc(route)}' AND Status='PENDING' AND CurrentStep='REVIEW' AND ResultScreenId IS NULL), N'|', (SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND (Code=N'${esc(code)}' OR Route=N'${esc(route)}')), N'|', (SELECT COUNT_BIG(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE s.ApplicationId=@App AND (s.Code=N'${esc(code)}' OR s.Route=N'${esc(route)}')), N'|', HAS_PERMS_BY_NAME(N'MARVIRTUAL.ScreenRegistrationOperations',N'OBJECT',N'DELETE'), N'|', HAS_PERMS_BY_NAME(N'security.Screens',N'OBJECT',N'DELETE'));`;
    const gateLines = await sql(gateQuery);
    const gate = gateLines.find(line => line.startsWith('GATE|'));
    result.preconfirmGate = gate ?? 'NO_GATE_ROW';
    if (gate !== 'GATE|1|0|0|1|1' || selectedBody?.targetApplicationId?.toLowerCase() !== appId.toLowerCase()) {
      throw new Error('PRECONFIRM_GATE_FAILED');
    }
    result.phases.push('PRECONFIRM_GATE_PASS');

    process.stdout.write(`PRECONFIRM_REVIEW_REQUIRED ${JSON.stringify({
      application: 'HINEBA (HINEBA)', applicationIdSanitized: result.application.idSanitized,
      creationRequestId: ids.creationRequestId, operationId: ids.operationId,
      conversationId: ids.conversationId, viewId: ids.viewId, code, route,
      pendingGate: gate, cleanupPlan: 'exact operation→Screen; rowcounts 1/1; RoleScreens=0; absence postcheck',
    })}\nType CONTINUE to confirm once, or CANCEL to cancel without insertion: `);
    const readline = createInterface({ input: stdin, output: stdout });
    const decision = (await readline.question('')).trim();
    readline.close();
    if (decision !== 'CONTINUE') {
      const cancelResponsePromise = endpointResponse(page, 'cancel');
      await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
      const cancelResponse = await cancelResponsePromise;
      result.endpoints.push({ action: 'cancel-before-confirm', status: cancelResponse.status() });
      const cancelled = cancelResponse.ok() ? await cancelResponse.json() : null;
      result.cancelledBeforeConfirm = { status: cancelled?.status ?? null };
      result.phases.push('CANCELLED_BEFORE_CONFIRM');
      return;
    }

    const confirmPromise = endpointResponse(page, 'confirm');
    await summary.getByRole('button', { name: 'Guardar', exact: true }).click();
    const confirmResponse = await confirmPromise;
    result.endpoints.push({ action: 'confirm', status: confirmResponse.status() });
    if (!confirmResponse.ok()) throw new Error(`CONFIRM_HTTP_${confirmResponse.status()}`);
    const committed = await confirmResponse.json();
    if (committed?.status !== 'COMMITTED' || !Number.isInteger(committed?.resultScreenId)) throw new Error('CONFIRM_RESULT_INVALID');
    const screenId = committed.resultScreenId;
    result.result = { status: committed.status, resultScreenId: screenId, code: committed.code, route: committed.route, revision: committed.revision };
    result.phases.push('CONFIRM_COMMITTED');

    const verifyQuery = `SET NOCOUNT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'), @Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'), @Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'), @Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'), @View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'), @Screen int=${screenId}; SELECT CONCAT(N'VERIFY|', (SELECT COUNT_BIG(*) FROM security.Screens WHERE Id=@Screen AND ApplicationId=@App AND Code=N'${esc(code)}' AND Route=N'${esc(route)}'), N'|', (SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App AND ResultScreenId=@Screen AND Code=N'${esc(code)}' AND Route=N'${esc(route)}' AND Status='COMMITTED'), N'|', (SELECT COUNT_BIG(*) FROM security.RoleScreens WHERE ScreenId=@Screen));`;
    const verifyLines = await sql(verifyQuery);
    const verify = verifyLines.find(line => line.startsWith('VERIFY|'));
    result.persistedVerification = verify ?? 'NO_VERIFY_ROW';
    if (verify !== 'VERIFY|1|1|0') throw new Error('PERSISTED_VERIFICATION_FAILED');
    result.phases.push('PERSISTED_VERIFICATION_PASS');

    const cleanupQuery = `SET NOCOUNT ON; SET XACT_ABORT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'), @Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'), @Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'), @Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'), @View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'), @Screen int=${screenId}; BEGIN TRY BEGIN TRANSACTION; IF (SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App AND ResultScreenId=@Screen AND Code=N'${esc(code)}' AND Route=N'${esc(route)}' AND Status='COMMITTED')<>1 THROW 51910,'Cleanup operation guard mismatch.',1; IF (SELECT COUNT_BIG(*) FROM security.Screens WHERE Id=@Screen AND ApplicationId=@App AND Code=N'${esc(code)}' AND Route=N'${esc(route)}')<>1 THROW 51911,'Cleanup screen guard mismatch.',1; IF EXISTS(SELECT 1 FROM security.RoleScreens WHERE ScreenId=@Screen) THROW 51912,'Cleanup RoleScreens guard mismatch.',1; DELETE FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App AND ResultScreenId=@Screen AND Code=N'${esc(code)}' AND Route=N'${esc(route)}' AND Status='COMMITTED'; DECLARE @DeletedOperation int=@@ROWCOUNT; IF @DeletedOperation<>1 THROW 51913,'Expected one operation delete.',1; DELETE FROM security.Screens WHERE Id=@Screen AND ApplicationId=@App AND Code=N'${esc(code)}' AND Route=N'${esc(route)}' AND NOT EXISTS(SELECT 1 FROM security.RoleScreens WHERE ScreenId=@Screen); DECLARE @DeletedScreen int=@@ROWCOUNT; IF @DeletedScreen<>1 THROW 51914,'Expected one screen delete.',1; COMMIT TRANSACTION; SELECT CONCAT(N'CLEANUP|',@DeletedOperation,N'|',@DeletedScreen); END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK TRANSACTION; THROW; END CATCH;`;
    const cleanupLines = await sql(cleanupQuery);
    const cleanup = cleanupLines.find(line => line.startsWith('CLEANUP|'));
    if (cleanup !== 'CLEANUP|1|1') throw new Error('CLEANUP_RESULT_INVALID');
    const absentQuery = `SET NOCOUNT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'), @Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'), @Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'), @Screen int=${screenId}; SELECT CONCAT(N'ABSENT|', (SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req), N'|', (SELECT COUNT_BIG(*) FROM security.Screens WHERE Id=@Screen AND ApplicationId=@App AND Code=N'${esc(code)}' AND Route=N'${esc(route)}'), N'|', (SELECT COUNT_BIG(*) FROM security.RoleScreens WHERE ScreenId=@Screen));`;
    const absentLines = await sql(absentQuery);
    const absent = absentLines.find(line => line.startsWith('ABSENT|'));
    result.cleanup = { rows: cleanup, postVerification: absent };
    if (absent !== 'ABSENT|0|0|0') throw new Error('CLEANUP_ABSENCE_NOT_VERIFIED');
    result.phases.push('CLEANUP_PASS');
    await writeFile(resolve(dir, 'review-after-cleanup.png'), await page.screenshot({ fullPage: true }), { flag: 'wx' });
    result.screenshots.push('review-after-cleanup.png');
  });
  result.outcome = result.phases.includes('CLEANUP_PASS') ? 'PASS_FOCAL_AC01001' : 'PARTIAL';
} catch (error) {
  result.outcome = 'PARTIAL';
  result.failure = String(error?.message ?? 'UNSPECIFIED').slice(0, 120);
  if (error?.result && typeof error.result === 'object') result.sessionFailure = error.result;
} finally {
  if (childEnv) delete childEnv.SQLCMDPASSWORD;
  childEnv = undefined;
  if (dbCredential) dbCredential.password = '';
  await writeFile(resolve(dir, 'result.json'), `${JSON.stringify(result, null, 2)}\n`, { flag: 'w' }).catch(() => undefined);
  process.stdout.write(`${result.outcome} phases=${result.phases.join(',')} endpoints=${JSON.stringify(result.endpoints)} cleanup=${JSON.stringify(result.cleanup)} failure=${result.failure ?? 'NONE'}\n`);
}
