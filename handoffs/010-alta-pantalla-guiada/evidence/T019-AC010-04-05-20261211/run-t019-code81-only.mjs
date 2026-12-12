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
  task: 'T019 / AC-010-05 — Code81 inválido y corrección Code80; sin Confirm',
  observedAt: new Date().toISOString(), viewport: { width: 1440, height: 900 }, browser: null,
  preflight: 'NOT_RUN', stage: 'NOT_STARTED', outcome: 'PARTIAL',
  openStatus: null, selector: { noResults: null, ambiguous: null, unique: null, noAutoSelect: null, labels: [] },
  invalid: { code81: null },
  accepted: { code80: null },
  generalChatRequestsDuringCapture: 0, captureStatusCodes: [],
  testLengths: null,
  cancelStatus: null, cancelState: null, operationIdMatch: null, postcheck: 'NOT_RUN', noConfirm: true, errorCode: null,
};
let ids;
let cancelAttempted = false;
const captureRequestCount = { value: 0 };
const appOption = item => ({ name: item?.name, code: item?.code, applicationId: guid(item?.applicationId) ? item.applicationId : null });

try {
  await preflight(); result.preflight = 'PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0';
  const code80 = `T019${randomUUID().replaceAll('-', '').repeat(3).slice(0, 76)}`;
  const code81 = `${code80}X`;
  result.testLengths = { code81: code81.length, code80: code80.length };
  if (code81.length !== 81 || code80.length !== 80) throw new Error('FIXTURE_LENGTH_GUARD_FAILED');
  const inputSelector = '.ai-main-card input[name="question"]';

  await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints }, async (page, session) => {
    result.browser = session.browserVersion ?? null;
    await page.setViewportSize(result.viewport);
    page.on('request', req => {
      if (req.method() === 'POST' && getPath(req) === `${screen}/capture`.toLowerCase()) captureRequestCount.value++;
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
      return { beforeCalls, errorText: await page.locator('.ai-history-card [role="alert"]').innerText().catch(() => ''), stepText: await page.locator('.company-guided-capture').innerText() };
    };
    result.stage = 'CODE_81_INVALID';
    const invalidCode = await pressCapture(code81);
    result.invalid.code81 = {
      correctionMessage: /c[oó]digo/iu.test(invalidCode.errorText) && invalidCode.errorText.includes('80'),
      captureCalls: captureRequestCount.value - invalidCode.beforeCalls,
      applicationRetained: invalidCode.stepText.includes('HINEBA (HINEBA)'),
      codeStillPending: /Código\s+Pendiente/iu.test(invalidCode.stepText),
    };
    if (!result.invalid.code81.correctionMessage || result.invalid.code81.captureCalls !== 0 || !result.invalid.code81.applicationRetained || !result.invalid.code81.codeStillPending) throw new Error('CODE_81_VALIDATION_FAILED');

    result.stage = 'CODE_80_ACCEPTED';
    const c80 = response(page, '/screen-registration/v1/capture');
    await page.locator(inputSelector).fill(code80); await page.getByRole('button', { name: 'Capturar dato de pantalla', exact: true }).click();
    const codeResp = await c80; result.captureStatusCodes.push(codeResp.status());
    result.accepted.code80 = codeResp.ok() && (await codeResp.json()).currentStep === 'ROUTE';
    if (!result.accepted.code80) throw new Error('CODE_80_ACCEPTANCE_FAILED');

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
result.outcome = result.postcheck === 'PASS_FOCAL' && result.cancelState === 'CANCELLED' && result.operationIdMatch === true &&
  result.accepted.code80 === true && result.invalid.code81?.correctionMessage === true && result.invalid.code81.captureCalls === 0 &&
  result.invalid.code81.applicationRetained === true && result.invalid.code81.codeStillPending === true ? 'PASS_FOCAL' : 'PARTIAL';
await mkdir(dir, { recursive: true });
await writeFile(resolve(dir, 'code81-only-result.json'), `${JSON.stringify(result, null, 2)}\n`);
process.stdout.write(`${result.outcome} code81=${result.invalid.code81?.correctionMessage ?? 'NOT_RUN'} captureCalls=${result.invalid.code81?.captureCalls ?? 'NOT_RUN'} code80=${result.accepted.code80 ?? 'NOT_RUN'} cancel=${result.cancelState ?? 'NONE'} postcheck=${result.postcheck}\n`);
