import { promisify } from 'node:util';
import { execFile, spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFileAsync = promisify(execFile);
const evidenceDir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T028-AC010-10-11-20261211');
const apiBase = '/api/RAG-MarVirtual';
const endpoints = [
  `POST ${apiBase}/application-selector/v1/search`,
  ...['open', 'cancel'].map(action => `POST ${apiBase}/screen-registration/v1/${action}`),
];
const searchPath = `${apiBase}/application-selector/v1/search`.toLowerCase();
const isSearch = request => {
  try {
    const url = new URL(request.url());
    return request.method() === 'POST' && url.pathname.toLowerCase() === searchPath;
  } catch { return false; }
};
const validGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(value);
const lengthCategory = value => value.length <= 31 ? '0-31' : value.length === 32 ? '32' : value.length <= 35 ? '33-35' : value.length === 36 ? '36' : value.length <= 38 ? '37-38' : '>38';
const dotnetTryParseGuid = value => new Promise(resolveParse => {
  const command = "$s=[Console]::In.ReadToEnd(); $g=[guid]::Empty; if([guid]::TryParse($s,[ref]$g)){ $n=$g.ToString('N'); $v=$n.Substring(12,1) -match '^[1-8]$'; $r=$n.Substring(16,1) -match '^[89aAbB]$'; [Console]::Write(('PARSE=TRUE;VERSION=' + $v.ToString().ToUpper() + ';VARIANT=' + $r.ToString().ToUpper())) } else { [Console]::Write('PARSE=FALSE;VERSION=NA;VARIANT=NA') }";
  const child = spawn('powershell.exe', ['-NoProfile','-NonInteractive','-Command',command], { windowsHide: true, stdio: ['pipe','pipe','ignore'] });
  let output = '';
  child.stdout.setEncoding('utf8');
  child.stdout.on('data', chunk => { if (output.length < 96) output += chunk; });
  child.on('error', () => resolveParse(null));
  child.on('close', code => {
    if (code !== 0) return resolveParse(null);
    const match = /^PARSE=(TRUE|FALSE);VERSION=(TRUE|FALSE|NA);VARIANT=(TRUE|FALSE|NA)$/u.exec(output.trim());
    return resolveParse(match ? { parse: match[1] === 'TRUE', version: match[2] === 'TRUE' ? true : match[2] === 'FALSE' ? false : null, variant: match[3] === 'TRUE' ? true : match[3] === 'FALSE' ? false : null } : null);
  });
  child.stdin.end(value);
});
const viewports = [{ width: 1440, height: 900 }, { width: 390, height: 844 }];
const apiStatus = {};
const result = {
  case: 'T028 / AC-010-10/11 attempt-12',
  browser: null,
  viewports,
  selector: { itemCount: null, exactNameCodeCount: null, applicationIdPresent: null, applicationIdType: null, lengthCategory: null, canonicalGuidShape: null, dotnetGuidTryParse: null, versionValid: null, variantValid: null, consumerGuidValid: null },
  checks: { unicode: 'NOT_RUN', autoscroll: 'NOT_RUN', composer: 'NOT_RUN', cancel: 'NOT_RUN', postcheck: 'NOT_RUN' },
  scroll: [],
  apiStatus,
  cleanup: null,
  failureCode: null,
  stage: 'SETUP',
};
let page;
let ids;
let cancelAttempted = false;
const responseFor = action => page.waitForResponse(response => {
  const url = new URL(response.url());
  return response.request().method() === 'POST' && url.pathname.toLowerCase() === `${apiBase}/screen-registration/v1/${action}`.toLowerCase();
}, { timeout: 25000 });

await mkdir(evidenceDir, { recursive: true });
try {
  await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints: endpoints }, async (activePage, session) => {
    page = activePage;
    result.browser = session.browserVersion ?? null;
    try {
      result.stage = 'OPEN';
      await page.setViewportSize(viewports[0]);
      await page.getByRole('button', { name: 'Dar de alta una pantalla' }).waitFor({ state: 'visible', timeout: 20000 });
      const openPromise = responseFor('open');
      await page.getByRole('button', { name: 'Dar de alta una pantalla' }).click();
      const open = await openPromise;
      apiStatus.open = open.status();
      if (!open.ok()) throw new Error(`OPEN_HTTP_${open.status()}`);
      const opened = await open.json();
      const openBody = open.request().postDataJSON();
      ids = { operationId: opened?.operationId, conversationId: opened?.conversationId, viewId: opened?.viewId };
      if (![ids.operationId, ids.conversationId, ids.viewId, openBody?.creationRequestId].every(validGuid) || opened?.status !== 'PENDING') throw new Error('OPEN_STATE_INVALID');
      result.stage = 'SEARCH';
      const searchPromise = page.waitForResponse(response => isSearch(response.request()), { timeout: 25000 });
      await page.locator('input[name="question"]').fill('HINEBA');
      await page.getByRole('button', { name: 'Buscar aplicación' }).click();
      const search = await searchPromise;
      apiStatus.search = search.status();
      if (!search.ok()) throw new Error(`SEARCH_HTTP_${search.status()}`);
      const payload = await search.json();
      const items = Array.isArray(payload?.items) ? payload.items : [];
      const matching = items.filter(item => item && item.name === 'HINEBA' && item.code === 'HINEBA');
      result.selector.itemCount = items.length;
      result.selector.exactNameCodeCount = matching.length;
      result.selector.applicationIdPresent = matching.some(item => Object.prototype.hasOwnProperty.call(item, 'applicationId'));
      const idValue = matching.find(item => Object.prototype.hasOwnProperty.call(item, 'applicationId'))?.applicationId;
      const jsonType = idValue === null ? 'null' : Array.isArray(idValue) ? 'array' : typeof idValue;
      result.selector.applicationIdType = ['undefined','null','string','number','boolean','object','array'].includes(jsonType) ? jsonType : 'other';
      if (typeof idValue === 'string') {
        const parsed = await dotnetTryParseGuid(idValue);
        result.selector.lengthCategory = lengthCategory(idValue);
        result.selector.canonicalGuidShape = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(idValue.trim());
        result.selector.dotnetGuidTryParse = parsed?.parse ?? null;
        result.selector.versionValid = parsed?.version ?? null;
        result.selector.variantValid = parsed?.variant ?? null;
        result.selector.consumerGuidValid = validGuid(idValue);
      }
    } finally {
      if (ids && !cancelAttempted) {
        cancelAttempted = true;
        try {
          result.stage = 'CANCEL';
          const cancelPromise = responseFor('cancel');
          await page.getByRole('button', { name: 'Cancelar', exact: true }).click({ timeout: 8000 });
          const cancel = await cancelPromise;
          apiStatus.cancel = cancel.status();
          if (!cancel.ok()) throw new Error(`CANCEL_HTTP_${cancel.status()}`);
          const cancelled = await cancel.json();
          result.cleanup = { status: cancelled?.status ?? null, operationIdMatch: cancelled?.operationId?.toLowerCase() === ids.operationId.toLowerCase() };
          result.checks.cancel = cancelled?.status === 'CANCELLED' && result.cleanup.operationIdMatch ? 'PASS_FOCAL' : 'FAIL';
        } catch (error) {
          result.cleanup = { outcome: 'NOT_VERIFIED', code: /^[A-Z0-9_]{1,48}$/u.test(error?.message ?? '') ? error.message : 'CANCEL_NOT_VERIFIED' };
          result.checks.cancel = 'NOT_RUN';
        }
      }
    }
  });
} catch (error) {
  result.failureCode = /^[A-Z0-9_]{1,64}$/u.test(error?.message ?? '') ? error.message : 'UNCLASSIFIED_ERROR';
} finally {
  if (ids && cancelAttempted && result.checks.cancel === 'PASS_FOCAL') {
    try {
      const preflight = await execFileAsync('node', [resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs')], { windowsHide: true, encoding: 'utf8', timeout: 45000 });
      const line = preflight.stdout.trim().split(/\r?\n/u).find(value => value.startsWith('SQL_PREFLIGHT='));
      if (line !== 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0') throw new Error('POSTCHECK_PREFLIGHT_FAILED');
      const credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
      const env = { ...process.env, SQLCMDPASSWORD: credential.password };
      credential.password = '';
      const sql = `SET NOCOUNT ON; DECLARE @OperationId uniqueidentifier=CONVERT(uniqueidentifier,'${ids.operationId}'), @ConversationId uniqueidentifier=CONVERT(uniqueidentifier,'${ids.conversationId}'), @ViewId uniqueidentifier=CONVERT(uniqueidentifier,'${ids.viewId}'); WITH ExactOperation AS (SELECT OperationId,ConversationId,ViewId,Status,CurrentStep,ResultScreenId FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@OperationId AND ConversationId=@ConversationId AND ViewId=@ViewId) SELECT CONCAT(N'POSTCHECK|',(SELECT COUNT_BIG(*) FROM ExactOperation),N'|',COALESCE((SELECT MAX(Status) FROM ExactOperation),N''),N'|',COALESCE((SELECT MAX(CurrentStep) FROM ExactOperation),N''),N'|',COALESCE((SELECT MAX(CONVERT(varchar(20),ResultScreenId)) FROM ExactOperation),N''),N'|',(SELECT COUNT_BIG(s.Id) FROM ExactOperation o LEFT JOIN security.Screens s ON s.Id=o.ResultScreenId),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations c INNER JOIN ExactOperation o ON o.ConversationId=c.ConversationId),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages m INNER JOIN ExactOperation o ON o.ConversationId=m.ConversationId));`;
      const queried = await execFileAsync('sqlcmd', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','4096','-W','-s','|','-Q',sql], { env, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024 });
      delete env.SQLCMDPASSWORD;
      const lineResult = queried.stdout.split(/\r?\n/u).map(value => value.trim()).find(value => value.startsWith('POSTCHECK|'));
      const fields = lineResult?.split('|') ?? [];
      if (fields.length !== 8 || fields[1] !== '1' || fields[2] !== 'CANCELLED' || fields[4] !== '' || fields[5] !== '0' || fields[6] !== '0' || fields[7] !== '0') {
        result.checks.postcheck = 'FAIL';
      } else {
        result.checks.postcheck = 'PASS_FOCAL';
        result.postcheckSummary = { oneCancelledOperation: true, screenCount: 0, conversationCount: 0, messageCount: 0 };
      }
    } catch { result.checks.postcheck = 'NOT_RUN'; }
  }
  result.checks.composer = result.scroll.length && result.scroll.every(m => m.composerVisible && m.composerEnabled) ? 'PASS_FOCAL' : result.scroll.length ? 'PARTIAL' : 'NOT_RUN';
  result.outcome = Object.values(result.checks).every(value => value === 'PASS_FOCAL') ? 'PASS_FOCAL' : 'PARTIAL';
  await writeFile(resolve(evidenceDir, 'attempt-12-guid-shape-result.json'), `${JSON.stringify(result, null, 2)}\n`);
  process.stdout.write(`${result.outcome} selector=${JSON.stringify(result.selector)} checks=${JSON.stringify(result.checks)} api=${JSON.stringify(apiStatus)} failure=${result.failureCode ?? 'NONE'}\n`);
}
