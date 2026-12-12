import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { randomUUID, createHash } from 'node:crypto';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const dir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T027-mobile-review-20261212/attempt-02');
const execFileAsync = promisify(execFile);
const apiBase = '/api/RAG-MarVirtual';
const applicationCode = 'HINEBAAPP';
const suffix = randomUUID().replaceAll('-', '').toLowerCase();
const code = `QA010_T027M_${suffix}`;
const route = `/__qa/spec010/t027-mobile/${suffix}`;
const screenshotPath = resolve(dir, 'review-mobile-390x844.png');
const allowedEndpoints = [
  `POST ${apiBase}/application-selector/v1/search`,
  ...['open', 'capture', 'cancel'].map(action => `POST ${apiBase}/screen-registration/v1/${action}`),
];
const result = {
  case: 'T027 — REVIEW móvil 390×844; panel/timeline/alerta/composer',
  observedAt: new Date().toISOString(),
  viewport: { width: 390, height: 844 },
  fixture: { applicationCode, codeLength: code.length, codeSha256: createHash('sha256').update(code).digest('hex'), route },
  runtimeImageIdentity: 'NOT_OBSERVED', sqlPreflight: 'NOT_RUN', baseline: 'NOT_RUN', phases: [], endpoints: [],
  review: 'NOT_RUN', computedStyles: 'NOT_RUN', cancel: 'NOT_RUN', postcheck: 'NOT_RUN', outcome: 'BLOCKED_BEFORE_OPEN',
};
let credential;
let childEnv;
let appId;
let ids;
let cancelAttempted = false;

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
  result.sqlPreflight = stdout.split(/\r?\n/u).map(value => value.trim()).find(value => value.startsWith('SQL_PREFLIGHT=')) ?? 'SQL_PREFLIGHT=NO_RESULT';
  if (result.sqlPreflight !== 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0') throw new Error('SQL_PREFLIGHT_FAILED');
}

async function baseline() {
  const query = `SET NOCOUNT ON; DECLARE @Count bigint=(SELECT COUNT_BIG(*) FROM security.Applications WHERE Code=N'${applicationCode}' AND IsActive=1); DECLARE @App uniqueidentifier=(SELECT Id FROM security.Applications WHERE Code=N'${applicationCode}' AND IsActive=1); SELECT CONCAT(N'APP|',@Count,N'|',COALESCE(CONVERT(varchar(36),@App),N'')); SELECT CONCAT(N'CODE_SCREEN|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Code=N'${esc(code)}')); SELECT CONCAT(N'ROUTE_SCREEN|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Route=N'${esc(route)}')); SELECT CONCAT(N'CODE_OP|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE TargetApplicationId=@App AND Code=N'${esc(code)}')); SELECT CONCAT(N'ROUTE_OP|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE TargetApplicationId=@App AND Route=N'${esc(route)}')); SELECT CONCAT(N'DELETE_PERMS|',COALESCE(HAS_PERMS_BY_NAME(N'MARVIRTUAL.ScreenRegistrationOperations',N'OBJECT',N'DELETE'),0),N'|',COALESCE(HAS_PERMS_BY_NAME(N'security.Screens',N'OBJECT',N'DELETE'),0));`;
  const lines = await sql(query);
  const row = key => lines.find(line => line.startsWith(`${key}|`))?.split('|') ?? [];
  const app = row('APP'); const perms = row('DELETE_PERMS');
  if (app[1] !== '1' || !isGuid(app[2]) || row('CODE_SCREEN')[1] !== '0' || row('ROUTE_SCREEN')[1] !== '0' || row('CODE_OP')[1] !== '0' || row('ROUTE_OP')[1] !== '0' || perms[1] !== '1' || perms[2] !== '1') throw new Error('EXACT_BASELINE_FAILED');
  appId = app[2];
  result.baseline = { activeApplicationCount: 1, applicationId: safeId(appId), codeScreenCount: 0, routeScreenCount: 0, codeOperationCount: 0, routeOperationCount: 0, exactCleanupPermissions: true };
}

function responseFor(page, action, timeout = 30000) {
  const path = `${apiBase}/screen-registration/v1/${action}`.toLowerCase();
  return page.waitForResponse(response => response.request().method() === 'POST' && new URL(response.url()).pathname.toLowerCase() === path, { timeout });
}

async function capture(page, value) {
  const pending = responseFor(page, 'capture');
  await page.locator('.ai-main-card input[name="question"]').fill(value);
  await page.getByRole('button', { name: 'Capturar dato de pantalla', exact: true }).click();
  const response = await pending;
  result.endpoints.push({ action: 'capture', status: response.status() });
  if (!response.ok()) throw new Error(`CAPTURE_HTTP_${response.status()}`);
  return response.json();
}

async function exactCancelPostcheck() {
  await preflight();
  const query = `SET NOCOUNT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'); WITH X AS(SELECT OperationId,CreationRequestId,ConversationId,ViewId,TargetApplicationId,Code,Route,Title,SortOrder,Status,ResultScreenId FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View) SELECT CONCAT(N'POSTCHECK|',(SELECT COUNT_BIG(*) FROM X WHERE TargetApplicationId=@App AND Code=N'${esc(code)}' AND Route=N'${esc(route)}' AND Title IS NULL AND SortOrder IS NULL AND Status='CANCELLED' AND ResultScreenId IS NULL),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Code=N'${esc(code)}'),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND Route=N'${esc(route)}'),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE s.ApplicationId=@App AND (s.Code=N'${esc(code)}' OR s.Route=N'${esc(route)}')),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conv),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conv));`;
  const lines = await sql(query);
  result.postcheck = lines.find(line => line.startsWith('POSTCHECK|')) ?? 'NO_POSTCHECK_ROW';
  result.postcheckPass = result.postcheck === 'POSTCHECK|1|0|0|0|0|0';
  if (!result.postcheckPass) throw new Error('EXACT_CANCEL_POSTCHECK_FAILED');
}

async function cancelOnce(page) {
  if (cancelAttempted || !ids || !Object.values(ids).every(isGuid)) throw new Error('CANCEL_CORRELATION_UNAVAILABLE');
  cancelAttempted = true;
  let response = null; let body = null;
  try {
    const pending = responseFor(page, 'cancel');
    await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
    response = await pending;
    body = response.ok() ? await response.json() : null;
  } catch { /* preserve the one attempt; exact postcheck still resolves persisted state */ }
  result.endpoints.push({ action: 'cancel-once', status: response?.status() ?? 'NO_RESPONSE' });
  result.cancel = { status: body?.status ?? null, operationIdMatches: body?.operationId === ids.operationId, resultScreenIdNull: body?.resultScreenId == null };
  await exactCancelPostcheck();
}

await mkdir(dir, { recursive: true });
try {
  await preflight();
  result.phases.push('SQL_PREFLIGHT_PASS');
  process.stdout.write('SQL_PREFLIGHT_PASS\n');
  await baseline();
  result.phases.push('EXACT_BASELINE_PASS');
  process.stdout.write('EXACT_BASELINE_PASS\n');
  await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints }, async (page, session) => {
    result.browser = session.browserVersion;
    result.login = { status: session.loginStatus, authorization: session.authorization, routePath: session.routePath };
    await page.setViewportSize({ width: 390, height: 844 });
    try {
      let openRequest;
      page.on('request', request => {
        if (request.method() === 'POST' && new URL(request.url()).pathname.toLowerCase() === `${apiBase}/screen-registration/v1/open`.toLowerCase()) openRequest = request;
      });
      const openPending = responseFor(page, 'open');
      await page.getByRole('button', { name: 'Dar de alta una pantalla', exact: true }).waitFor({ state: 'visible' });
      await page.getByRole('button', { name: 'Dar de alta una pantalla', exact: true }).click();
      const open = await openPending;
      result.endpoints.push({ action: 'open', status: open.status() });
      const opened = open.ok() ? await open.json() : null;
      const payload = (openRequest ?? open.request())?.postDataJSON?.();
      ids = { creationRequestId: payload?.creationRequestId, operationId: opened?.operationId, conversationId: opened?.conversationId, viewId: opened?.viewId };
      if (!open.ok() || !Object.values(ids).every(isGuid) || opened?.status !== 'PENDING' || opened?.currentStep !== 'APPLICATION') throw new Error('OPEN_CORRELATION_OR_STATE_INVALID');
      result.ids = Object.fromEntries(Object.entries(ids).map(([key, value]) => [key, safeId(value)]));
      result.phases.push('OPEN_CORRELATED');

      const searchPending = page.waitForResponse(response => response.request().method() === 'POST' && new URL(response.url()).pathname.toLowerCase() === `${apiBase}/application-selector/v1/search`.toLowerCase(), { timeout: 30000 });
      await page.locator('.ai-main-card input[name="question"]').fill(applicationCode);
      await page.getByRole('button', { name: 'Buscar aplicación', exact: true }).click();
      const search = await searchPending;
      result.endpoints.push({ action: 'application-search', status: search.status() });
      if (!search.ok()) throw new Error(`SEARCH_HTTP_${search.status()}`);
      const option = page.getByRole('button', { name: 'HINEBAAPP (HINEBAAPP)', exact: true });
      await option.waitFor({ state: 'visible' });
      const selectionPending = responseFor(page, 'capture');
      await option.click();
      const selectedResponse = await selectionPending;
      result.endpoints.push({ action: 'select-application', status: selectedResponse.status() });
      if (!selectedResponse.ok()) throw new Error(`SELECT_HTTP_${selectedResponse.status()}`);
      const selected = await selectedResponse.json();
      if (selected?.targetApplicationId?.toLowerCase() !== appId.toLowerCase() || selected?.currentStep !== 'CODE') throw new Error('APPLICATION_SELECTION_MISMATCH');

      const codeSnapshot = await capture(page, code);
      if (codeSnapshot?.currentStep !== 'ROUTE' || codeSnapshot?.code !== code) throw new Error('CODE_CAPTURE_INVALID');
      const routeSnapshot = await capture(page, route);
      if (routeSnapshot?.currentStep !== 'TITLE_OPTIONAL' || routeSnapshot?.route !== route) throw new Error('ROUTE_CAPTURE_INVALID');
      const titlePending = responseFor(page, 'capture');
      await page.getByRole('button', { name: 'Omitir título', exact: true }).click();
      const titleSkipped = await titlePending;
      result.endpoints.push({ action: 'skip-title', status: titleSkipped.status() });
      const titleState = titleSkipped.ok() ? await titleSkipped.json() : null;
      if (!titleSkipped.ok() || titleState?.title !== null || titleState?.currentStep !== 'SORT_ORDER_OPTIONAL') throw new Error('TITLE_SKIP_INVALID');
      const sortPending = responseFor(page, 'capture');
      await page.getByRole('button', { name: 'Omitir orden', exact: true }).click();
      const sortSkipped = await sortPending;
      result.endpoints.push({ action: 'skip-sort-order', status: sortSkipped.status() });
      const review = sortSkipped.ok() ? await sortSkipped.json() : null;
      if (!sortSkipped.ok() || review?.title !== null || review?.sortOrder !== null || review?.currentStep !== 'REVIEW') throw new Error('REVIEW_STATE_INVALID');
      result.phases.push('REVIEW_REACHED');
      await page.waitForTimeout(200);

      const styleData = await page.evaluate(() => {
        const rect = element => {
          if (!element) return null;
          const r = element.getBoundingClientRect();
          return { x: Math.round(r.x * 100) / 100, y: Math.round(r.y * 100) / 100, width: Math.round(r.width * 100) / 100, height: Math.round(r.height * 100) / 100,
            intersectsViewport: r.width > 0 && r.height > 0 && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight };
        };
        const styles = (element, properties) => element ? Object.fromEntries(properties.map(property => [property, getComputedStyle(element).getPropertyValue(property)])) : null;
        const panel = document.querySelector('aside[aria-label="Captura de pantalla"] .ai-history-card');
        const workspace = document.querySelector('.workspace.guided-registration-active');
        const layoutRow = workspace?.querySelector(':scope > .row[aria-label="Asistente MarVirtualAI"]');
        const chatColumn = panel?.closest('aside')?.nextElementSibling;
        const timeline = document.querySelector('.company-guided-capture[aria-label="Seguimiento de captura de pantalla"]');
        const alert = document.querySelector('.ai-main-card .card-header [role="alert"].alert-info');
        const composer = document.querySelector('.ai-main-card form.input-group');
        const input = composer?.querySelector('input[name="question"]');
        const steps = timeline ? [...timeline.querySelectorAll('.border-circle')] : [];
        return {
          viewport: { width: innerWidth, height: innerHeight, scrollX, scrollY },
          mobileLayout: { workspace: { rect: rect(workspace), scrollHeight: workspace?.scrollHeight ?? null, clientHeight: workspace?.clientHeight ?? null, overflowY: workspace ? getComputedStyle(workspace).overflowY : null }, row: rect(layoutRow), chatColumn: { rect: rect(chatColumn), height: chatColumn ? getComputedStyle(chatColumn).height : null, minHeight: chatColumn ? getComputedStyle(chatColumn).minHeight : null } },
          panel: { found: Boolean(panel), rect: rect(panel), styles: styles(panel, ['display','width','min-height','height','overflow-y','box-sizing','padding']) },
          timeline: { found: Boolean(timeline), rect: rect(timeline), styles: styles(timeline, ['display','width','max-width','margin-inline-start','margin-inline-end','box-sizing']),
            stepCount: steps.length, completedSteps: steps.filter(step => step.classList.contains('company-step-complete')).length,
            stepMarkers: steps.map(step => ({ rect: rect(step), borderColor: getComputedStyle(step).borderLeftColor, markerBackground: getComputedStyle(step, '::before').backgroundColor, markerBorder: getComputedStyle(step, '::before').borderColor })) },
          alert: { found: Boolean(alert), rect: rect(alert), classes: alert ? [...alert.classList].filter(value => ['alert','alert-info','alert-success'].includes(value)) : [], styles: styles(alert, ['display','color','background-color','border-top-color','border-right-color','border-bottom-color','border-left-color','padding-top','padding-right','padding-bottom','padding-left']) },
          composer: { found: Boolean(composer), rect: rect(composer), styles: styles(composer, ['display','width','height','overflow','box-sizing']), input: { rect: rect(input), styles: styles(input, ['display','width','height','font-family','font-size','line-height','padding-left','padding-right']) } },
        };
      });
      result.computedStyles = styleData;
      result.review = { currentStep: review.currentStep, titleNull: review.title === null, sortOrderNull: review.sortOrder === null, viewportScreenshot: 'review-mobile-390x844.png' };
      await page.screenshot({ path: screenshotPath, fullPage: false });
      result.screenshots = ['review-mobile-390x844.png'];
      result.phases.push('MOBILE_REVIEW_CAPTURED');
      await cancelOnce(page);
      result.phases.push('CANCEL_POSTCHECK_PASS');
    } finally {
      if (ids && Object.values(ids).every(isGuid) && !cancelAttempted) await cancelOnce(page);
    }
  });
  result.outcome = result.postcheckPass && result.review?.currentStep === 'REVIEW' ? 'PASS_FOCAL' : 'PARTIAL';
} catch (error) {
  result.outcome = 'PARTIAL';
  result.failure = /^[A-Z0-9_]{1,64}$/u.test(String(error?.message ?? '')) ? error.message : 'UNCLASSIFIED_FAILURE';
  if (error?.result && typeof error.result === 'object') result.sessionFailure = error.result;
} finally {
  if (childEnv) delete childEnv.SQLCMDPASSWORD;
  childEnv = undefined;
  if (credential) credential.password = '';
  await writeFile(resolve(dir, 'result.json'), `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' }).catch(() => undefined);
  process.stdout.write(`${result.outcome} phases=${result.phases.join(',')} endpoints=${JSON.stringify(result.endpoints)} postcheck=${result.postcheck} failure=${result.failure ?? 'NONE'}\n`);
}
