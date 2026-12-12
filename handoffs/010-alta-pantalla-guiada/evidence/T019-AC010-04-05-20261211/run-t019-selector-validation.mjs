import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFileAsync = promisify(execFile);
const dir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T019-AC010-04-05-20261211');
const api = '/api/RAG-MarVirtual';
const screen = `${api}/screen-registration/v1`;
const allowedEndpoints = [
  `POST ${api}/application-selector/v1/search`, `POST ${screen}/open`,
  `POST ${screen}/capture`, `POST ${screen}/cancel`,
];
const guid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
const getPath = req => { try { return new URL(req.url()).pathname.toLowerCase(); } catch { return ''; } };
const response = (page, endpoint) => page.waitForResponse(r => r.request().method() === 'POST' && getPath(r.request()) === `${api}${endpoint}`.toLowerCase(), { timeout: 30000 });
const preflight = async () => {
  const { stdout } = await execFileAsync('node', [resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs')], { windowsHide: true, encoding: 'utf8', timeout: 45000 });
  if (!stdout.trim().split(/\r?\n/u).includes('SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0')) throw new Error('PREFLIGHT_FAILED');
};
const postcheck = async ids => {
  await preflight();
  const credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
  const env = { ...process.env, SQLCMDPASSWORD: credential.password }; credential.password = '';
  try {
    const sql = `SET NOCOUNT ON; DECLARE @O uniqueidentifier='${ids.operationId}',@C uniqueidentifier='${ids.conversationId}',@V uniqueidentifier='${ids.viewId}'; WITH X AS(SELECT OperationId,ConversationId,ViewId,Status,ResultScreenId FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@O AND ConversationId=@C AND ViewId=@V) SELECT CONCAT(N'POSTCHECK|',(SELECT COUNT_BIG(*) FROM X),N'|',COALESCE((SELECT MAX(Status) FROM X),N''),N'|',COALESCE((SELECT MAX(CONVERT(varchar(20),ResultScreenId)) FROM X),N''),N'|',(SELECT COUNT_BIG(s.Id) FROM X LEFT JOIN security.Screens s ON s.Id=X.ResultScreenId),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations c JOIN X ON X.ConversationId=c.ConversationId),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages m JOIN X ON X.ConversationId=m.ConversationId));`;
    const { stdout } = await execFileAsync('sqlcmd', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','4096','-W','-s','|','-Q',sql], { env, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024 });
    const fields = stdout.split(/\r?\n/u).map(s => s.trim()).find(s => s.startsWith('POSTCHECK|'))?.split('|') ?? [];
    return fields.length === 7 && fields[1] === '1' && fields[2] === 'CANCELLED' && fields[3] === '' && fields[4] === '0' && fields[5] === '0' && fields[6] === '0';
  } finally { delete env.SQLCMDPASSWORD; }
};

const result = {
  task: 'T019 / AC-010-04/05 — selector sin resultados/ambiguo y límites; sin Confirm',
  observedAt: new Date().toISOString(), viewport: { width: 1440, height: 900 }, browser: null,
  preflight: 'NOT_RUN', stage: 'NOT_STARTED', outcome: 'PARTIAL',
  openStatus: null, selector: { noResults: null, ambiguous: null, unique: null, noAutoSelect: null, labels: [] },
  invalid: { code81: null, route201: null, title121: null },
  accepted: { code80: null, route200: null, title120: null, sortOrderOmitted: null, reviewSummary: null },
  generalChatRequestsDuringCapture: 0, captureStatusCodes: [],
  cancelStatus: null, cancelState: null, operationIdMatch: null, postcheck: 'NOT_RUN', noConfirm: true, errorCode: null,
};
let ids;
let cancelAttempted = false;
const captureRequestCount = { value: 0 };
const appOption = item => ({ name: item?.name, code: item?.code, applicationId: guid(item?.applicationId) ? item.applicationId : null });

try {
  await preflight(); result.preflight = 'PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0';
  const token = randomUUID().replaceAll('-', '').slice(0, 16);
  const noHitQuery = `T019-NO-MATCH-${token}`;
  const code80 = `T019${randomUUID().replaceAll('-', '').slice(0, 76)}`;
  const route200 = `/qa/t019/${randomUUID().replaceAll('-', '').repeat(2).slice(0, 191)}`;
  const title120 = `T019 Ñandú ${'á'.repeat(109)}`.slice(0, 120);
  const code81 = `${code80}X`;
  const route201 = `${route200}X`;
  const title121 = `${title120}X`;
  const inputSelector = '.ai-main-card input[name="question"]';

  await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints }, async (page, session) => {
    result.browser = session.browserVersion ?? null;
    await page.setViewportSize(result.viewport);
    page.on('request', req => {
      const path = getPath(req);
      if (req.method() === 'POST' && path === `${api}/chat`.toLowerCase()) result.generalChatRequestsDuringCapture++;
      if (req.method() === 'POST' && path === `${screen}/capture`.toLowerCase()) captureRequestCount.value++;
    });
    result.stage = 'OPEN';
    const openPromise = response(page, '/screen-registration/v1/open');
    await page.getByRole('button', { name: 'Dar de alta una pantalla', exact: true }).waitFor({ state: 'visible', timeout: 20000 });
    await page.getByRole('button', { name: 'Dar de alta una pantalla', exact: true }).click();
    const openedResp = await openPromise; result.openStatus = openedResp.status();
    if (!openedResp.ok()) throw new Error('OPEN_FAILED');
    const opened = await openedResp.json();
    if (opened?.status !== 'PENDING' || opened?.currentStep !== 'APPLICATION' || !guid(opened?.operationId) || !guid(opened?.conversationId) || !guid(opened?.viewId)) throw new Error('OPEN_SHAPE_INVALID');
    ids = { operationId: opened.operationId, conversationId: opened.conversationId, viewId: opened.viewId };

    try {

    const search = async query => {
      const promise = response(page, '/application-selector/v1/search');
      await page.locator(inputSelector).fill(query);
      await page.getByRole('button', { name: 'Buscar aplicación', exact: true }).click();
      const res = await promise;
      if (!res.ok()) throw new Error(`SEARCH_HTTP_${res.status()}`);
      const body = await res.json();
      if (!Array.isArray(body?.items)) throw new Error('SEARCH_SHAPE_INVALID');
      return body.items.map(appOption);
    };
    const optionButtons = () => page.getByRole('region', { name: 'Aplicaciones encontradas' }).getByRole('button');
    result.stage = 'SELECTOR_NO_RESULTS';
    const none = await search(noHitQuery);
    const noneButtons = await optionButtons().count().catch(() => 0);
    result.selector.noResults = { resultCount: none.length, visibleButtons: noneButtons, promptVisible: (await page.locator('.ai-chat').innerText()).includes('No hay aplicaciones activas coincidentes') };
    if (none.length !== 0 || noneButtons !== 0 || !result.selector.noResults.promptVisible) throw new Error('NO_RESULTS_CHECK_FAILED');

    result.stage = 'SELECTOR_AMBIGUOUS';
    const ambiguousItems = await search('HINE');
    const ambiguousCount = await optionButtons().count().catch(() => 0);
    result.selector.ambiguous = { resultCount: ambiguousItems.length, visibleButtons: ambiguousCount };
    result.selector.labels = ambiguousItems.map(({name,code}) => ({name,code}));
    if (ambiguousItems.length > 1) {
      const current = await page.locator('.ai-main-card').innerText();
      result.selector.noAutoSelect = current.includes('Pendiente') && ambiguousCount === ambiguousItems.length && ambiguousItems.every(i => i.name && i.code);
      if (!result.selector.noAutoSelect) throw new Error('AMBIGUOUS_AUTOSELECTION_OR_LABELS');
    } else result.selector.noAutoSelect = ambiguousCount === ambiguousItems.length;

    result.stage = 'SELECTOR_UNIQUE';
    const uniqueItems = await search('HINEBA');
    const matches = uniqueItems.filter(x => x.name === 'HINEBA' && x.code === 'HINEBA' && guid(x.applicationId));
    result.selector.unique = { resultCount: uniqueItems.length, exactMatchCount: matches.length };
    if (matches.length !== 1) throw new Error('HINEBA_NOT_UNIQUE');
    const selectPromise = response(page, '/screen-registration/v1/capture');
    await page.getByRole('button', { name: 'HINEBA (HINEBA)', exact: true }).click();
    const selected = await selectPromise; result.captureStatusCodes.push(selected.status());
    if (!selected.ok() || (await selected.json()).currentStep !== 'CODE') throw new Error('APPLICATION_SELECTION_FAILED');

    const pressCapture = async value => {
      const beforeCalls = captureRequestCount.value;
      const button = page.getByRole('button', { name: 'Capturar dato de pantalla', exact: true });
      await page.locator(inputSelector).fill(value); await button.click();
      return { beforeCalls, errorText: await page.getByRole('alert').innerText().catch(() => ''), stepText: await page.locator('.company-guided-capture').innerText() };
    };
    result.stage = 'CODE_81_INVALID';
    const invalidCode = await pressCapture(code81);
    result.invalid.code81 = { correctionMessage: invalidCode.errorText.includes('Código admite hasta 80'), captureCalls: captureRequestCount.value - invalidCode.beforeCalls, applicationRetained: invalidCode.stepText.includes('HINEBA (HINEBA)') };
    if (!result.invalid.code81.correctionMessage || result.invalid.code81.captureCalls !== 0 || !result.invalid.code81.applicationRetained) throw new Error('CODE_81_VALIDATION_FAILED');
    result.stage = 'CODE_80_ACCEPTED';
    const c80 = response(page, '/screen-registration/v1/capture');
    await page.locator(inputSelector).fill(code80); await page.getByRole('button', { name: 'Capturar dato de pantalla', exact: true }).click();
    const codeResp = await c80; result.captureStatusCodes.push(codeResp.status());
    result.accepted.code80 = codeResp.ok() && (await codeResp.json()).currentStep === 'ROUTE';
    if (!result.accepted.code80) throw new Error('CODE_80_ACCEPTANCE_FAILED');

    result.stage = 'ROUTE_201_INVALID';
    const invalidRoute = await pressCapture(route201);
    result.invalid.route201 = { correctionMessage: invalidRoute.errorText.includes('Ruta admite hasta 200'), captureCalls: captureRequestCount.value - invalidRoute.beforeCalls, codeRetained: invalidRoute.stepText.includes(code80) };
    if (!result.invalid.route201.correctionMessage || result.invalid.route201.captureCalls !== 0 || !result.invalid.route201.codeRetained) throw new Error('ROUTE_201_VALIDATION_FAILED');
    result.stage = 'ROUTE_200_ACCEPTED';
    const r200 = response(page, '/screen-registration/v1/capture');
    await page.locator(inputSelector).fill(route200); await page.getByRole('button', { name: 'Capturar dato de pantalla', exact: true }).click();
    const routeResp = await r200; result.captureStatusCodes.push(routeResp.status());
    result.accepted.route200 = routeResp.ok() && (await routeResp.json()).currentStep === 'TITLE_OPTIONAL';
    if (!result.accepted.route200) throw new Error('ROUTE_200_ACCEPTANCE_FAILED');

    result.stage = 'TITLE_121_INVALID';
    const invalidTitle = await pressCapture(title121);
    result.invalid.title121 = { correctionMessage: invalidTitle.errorText.includes('Título admite hasta 120'), captureCalls: captureRequestCount.value - invalidTitle.beforeCalls, codeRetained: invalidTitle.stepText.includes(code80), routeRetained: invalidTitle.stepText.includes(route200) };
    if (!result.invalid.title121.correctionMessage || result.invalid.title121.captureCalls !== 0 || !result.invalid.title121.codeRetained || !result.invalid.title121.routeRetained) throw new Error('TITLE_121_VALIDATION_FAILED');
    result.stage = 'TITLE_120_ACCEPTED';
    const t120 = response(page, '/screen-registration/v1/capture');
    await page.locator(inputSelector).fill(title120); await page.getByRole('button', { name: 'Capturar dato de pantalla', exact: true }).click();
    const titleResp = await t120; result.captureStatusCodes.push(titleResp.status());
    result.accepted.title120 = titleResp.ok() && (await titleResp.json()).currentStep === 'SORT_ORDER_OPTIONAL';
    if (!result.accepted.title120) throw new Error('TITLE_120_ACCEPTANCE_FAILED');

    result.stage = 'OPTIONAL_SORT_ORDER';
    const skip = response(page, '/screen-registration/v1/capture');
    await page.getByRole('button', { name: 'Omitir orden', exact: true }).click();
    const skipResp = await skip; result.captureStatusCodes.push(skipResp.status());
    result.accepted.sortOrderOmitted = skipResp.ok() && (await skipResp.json()).currentStep === 'REVIEW';
    if (!result.accepted.sortOrderOmitted) throw new Error('SORT_ORDER_SKIP_FAILED');
    const summary = await page.getByRole('region', { name: 'Resumen de pantalla' }).innerText();
    result.accepted.reviewSummary = summary.includes('HINEBA') && summary.includes(code80) && summary.includes(route200) && summary.includes(title120) && summary.includes('Orden: Omitido');
    if (!result.accepted.reviewSummary) throw new Error('REVIEW_SUMMARY_MISMATCH');

    result.stage = 'CANCEL'; cancelAttempted = true;
    const cancel = response(page, '/screen-registration/v1/cancel');
    await page.getByRole('button', { name: 'Cancelar', exact: true }).click({ timeout: 10000 });
    const cancelResp = await cancel; result.cancelStatus = cancelResp.status();
    if (!cancelResp.ok()) throw new Error('CANCEL_HTTP_FAILED');
    const cancelled = await cancelResp.json(); result.cancelState = cancelled?.status ?? null;
    result.operationIdMatch = cancelled?.operationId?.toLowerCase() === ids.operationId.toLowerCase();
    } catch (error) {
      if (ids && !cancelAttempted) {
        cancelAttempted = true;
        try {
          const cleanupPromise = response(page, '/screen-registration/v1/cancel');
          await page.getByRole('button', { name: 'Cancelar', exact: true }).click({ timeout: 10000 });
          const cleanup = await cleanupPromise; result.cancelStatus = cleanup.status();
          if (cleanup.ok()) {
            const cancelled = await cleanup.json(); result.cancelState = cancelled?.status ?? null;
            result.operationIdMatch = cancelled?.operationId?.toLowerCase() === ids.operationId.toLowerCase();
          }
        } catch { result.cancelState ??= 'CANCEL_RESULT_NOT_OBSERVED'; }
      }
      throw error;
    }
  });
} catch (error) {
  result.errorCode = /^[A-Z0-9_]{1,64}$/u.test(error?.message ?? '') ? error.message : 'SCENARIO_FAILED';
}

if (ids && cancelAttempted && result.cancelState === 'CANCELLED' && result.operationIdMatch) {
  try { result.postcheck = await postcheck(ids) ? 'PASS_FOCAL' : 'FAIL'; }
  catch (error) { result.postcheck = 'NOT_RUN'; result.errorCode ??= /^[A-Z0-9_]{1,64}$/u.test(error?.message ?? '') ? error.message : 'POSTCHECK_FAILED'; }
}
result.outcome = result.postcheck === 'PASS_FOCAL' && result.cancelState === 'CANCELLED' && result.operationIdMatch && result.accepted.reviewSummary && result.invalid.code81?.correctionMessage && result.invalid.route201?.correctionMessage && result.invalid.title121?.correctionMessage ? 'PASS_FOCAL' : 'PARTIAL';
await mkdir(dir, { recursive: true });
await writeFile(resolve(dir, 'result.json'), `${JSON.stringify(result, null, 2)}\n`);
process.stdout.write(`${result.outcome} stage=${result.stage} noResults=${result.selector.noResults?.resultCount ?? 'NOT_RUN'} ambiguous=${result.selector.ambiguous?.resultCount ?? 'NOT_RUN'} code81=${result.invalid.code81?.correctionMessage ?? 'NOT_RUN'} route201=${result.invalid.route201?.correctionMessage ?? 'NOT_RUN'} title121=${result.invalid.title121?.correctionMessage ?? 'NOT_RUN'} cancel=${result.cancelState ?? 'NONE'} postcheck=${result.postcheck}\n`);
