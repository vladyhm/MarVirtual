import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const outDir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T015-selector-smoke-20261212');
const outPath = resolve(outDir, 'result.json');
const execFileAsync = promisify(execFile);
const apiPath = '/api/RAG-MarVirtual/application-selector/v1/search';
const result = {
  task: 'T015 smoke DEV — selector Application read-only',
  observedAt: new Date().toISOString(),
  preflight: 'NOT_RUN',
  authentication: 'NOT_RUN',
  authorization: 'NOT_RUN',
  routePath: 'NOT_RUN',
  selector: { status: null, resultCount: null, options: [], hinebaPresent: null },
  chatRequestCountDuringProbe: null,
  applicationOpenRequestCountDuringProbe: null,
  outcome: 'BLOCKED',
};

const isGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);

try {
  const preflightScript = resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs');
  const preflight = await execFileAsync(process.execPath, [preflightScript], { windowsHide: true, encoding: 'utf8', timeout: 45000, maxBuffer: 1024 * 1024 });
  result.preflight = preflight.stdout.split(/\r?\n/u).map(line => line.trim()).find(line => line.startsWith('SQL_PREFLIGHT=')) ?? 'SQL_PREFLIGHT=NO_RESULT';
  if (result.preflight !== 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0') throw new Error('SQL_PREFLIGHT_FAILED');

  await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints: [`POST ${apiPath}`] }, async (page, session) => {
    result.authentication = session.authentication ?? 'NOT_REPORTED';
    result.authorization = session.authorization ?? 'NOT_REPORTED';
    result.routePath = session.routePath ?? 'NOT_REPORTED';
    if (result.authentication !== 'AUTHENTICATED' || result.authorization !== 'HISTORY_ALLOWED') throw new Error('A_CHAT_SESSION_NOT_VERIFIED');

    let selectorResponseStatus = null;
    let chatRequestCount = 0;
    let openRequestCount = 0;
    page.on('request', request => {
      try {
        if (request.method() !== 'POST') return;
        const path = new URL(request.url()).pathname.toLowerCase();
        if (path === '/api/rag-marvirtual/chat') chatRequestCount++;
        if (path === '/api/rag-marvirtual/screen-registration/v1/open') openRequestCount++;
      } catch { /* never persist URL or request payload */ }
    });
    page.on('response', response => {
      try {
        if (response.request().method() === 'POST' && new URL(response.url()).pathname.toLowerCase() === apiPath.toLowerCase()) selectorResponseStatus = response.status();
      } catch { /* only status for the allowlisted path is retained */ }
    });

    const projection = await page.evaluate(async () => {
      const host = document.querySelector('app-access-admin-page');
      const component = window.ng?.getComponent?.(host);
      const selector = component?.screenRegistrationApi;
      if (!selector || typeof selector.searchApplications !== 'function') return { state: 'SELECTOR_SERVICE_UNAVAILABLE' };
      try {
        const options = await selector.searchApplications('HINEBA');
        return {
          state: 'SEARCH_COMPLETE',
          options: Array.isArray(options) ? options.map(option => ({ name: option.name, code: option.code })) : [],
        };
      } catch {
        return { state: 'SEARCH_FAILED' };
      }
    });

    result.selector.status = selectorResponseStatus;
    result.selector.options = Array.isArray(projection?.options)
      ? projection.options.filter(option => typeof option?.name === 'string' && typeof option?.code === 'string')
          .map(option => ({ name: option.name, code: option.code }))
      : [];
    result.selector.resultCount = result.selector.options.length;
    result.selector.hinebaPresent = result.selector.options.some(option => option.name === 'HINEBA' && option.code === 'HINEBA');
    result.chatRequestCountDuringProbe = chatRequestCount;
    result.applicationOpenRequestCountDuringProbe = openRequestCount;
    result.selector.projectionState = projection?.state ?? 'NO_RESULT';

    if (projection?.state !== 'SEARCH_COMPLETE' || selectorResponseStatus !== 200) throw new Error('SELECTOR_HTTP_OR_SHAPE_FAILED');
    if (!result.selector.hinebaPresent) throw new Error('HINEBA_NOT_IN_ACTIVE_SELECTOR');
    if (chatRequestCount !== 0 || openRequestCount !== 0) throw new Error('UNEXPECTED_CHAT_OR_OPEN_REQUEST');
    result.outcome = 'PASS_FOCAL_READ_ONLY_SELECTOR';
  });
} catch (error) {
  result.outcome = error?.message === 'SQL_PREFLIGHT_FAILED' ? 'BLOCKED_SQL_PREFLIGHT'
    : error?.message === 'A_CHAT_SESSION_NOT_VERIFIED' ? 'BLOCKED_SESSION'
      : 'PARTIAL';
  result.error = /^[A-Z0-9_]{1,64}$/u.test(String(error?.message ?? '')) ? error.message : 'UNCLASSIFIED_FAILURE';
  if (error?.result && typeof error.result === 'object') {
    result.sessionDiagnostic = {
      authentication: error.result.authentication ?? null,
      authorization: error.result.authorization ?? null,
      routePath: error.result.routePath ?? null,
      formHttpStatus: error.result.formHttpStatus ?? null,
    };
  }
} finally {
  result.helperSha256 = createHash('sha256').update(await readFile(fileURLToPath(import.meta.url))).digest('hex');
  await mkdir(outDir, { recursive: true });
  await writeFile(outPath, `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
  process.stdout.write(`${JSON.stringify({ preflight: result.preflight, authentication: result.authentication, authorization: result.authorization, routePath: result.routePath, selector: result.selector, chatRequestCountDuringProbe: result.chatRequestCountDuringProbe, applicationOpenRequestCountDuringProbe: result.applicationOpenRequestCountDuringProbe, outcome: result.outcome, error: result.error ?? null })}\n`);
}
