import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const dir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T019-inactive-selector-20261212');
const outPath = resolve(dir, 'result.json');
const execFileAsync = promisify(execFile);
const selectorPath = '/api/RAG-MarVirtual/application-selector/v1/search';
const result = {
  task: 'T019 / AC-010-04 — Aplicación inactiva omitida del selector',
  observedAt: new Date().toISOString(),
  preflight: 'NOT_RUN', inactiveApplicationCount: null,
  authentication: 'NOT_RUN', authorization: 'NOT_RUN',
  selector: { status: null, resultCount: null, inactiveApplicationReturned: null },
  chatRequestCount: null, outcome: 'BLOCKED',
};

let credential;
let childEnv;

async function preflight() {
  const preflightPath = resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs');
  const { stdout } = await execFileAsync(process.execPath, [preflightPath], { windowsHide: true, encoding: 'utf8', timeout: 45000, maxBuffer: 1024 * 1024 });
  result.preflight = stdout.split(/\r?\n/u).map(line => line.trim()).find(line => line.startsWith('SQL_PREFLIGHT=')) ?? 'SQL_PREFLIGHT=NO_RESULT';
  if (result.preflight !== 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0') throw new Error('SQL_PREFLIGHT_FAILED');
}

async function readInactiveCandidate() {
  credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
  childEnv = { ...process.env, SQLCMDPASSWORD: credential.password };
  credential.password = '';
  const query = `SET NOCOUNT ON; SELECT CONCAT(N'INACTIVE|',(SELECT COUNT_BIG(*) FROM security.Applications WHERE IsActive=0),N'|',COALESCE((SELECT TOP(1) CONVERT(varchar(36),Id) AS id,IsActive AS isActive,Code AS code FROM security.Applications WHERE IsActive=0 ORDER BY Id FOR JSON PATH,WITHOUT_ARRAY_WRAPPER),N''));`;
  const { stdout } = await execFileAsync('sqlcmd', [
    '-S', '127.0.0.1,11433', '-U', 'marvirtual_dev', '-d', 'MarVirtualDb_Dev', '-b', '-h', '-1', '-w', '4096', '-W', '-s', '|', '-Q', query,
  ], { env: childEnv, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024 });
  const line = stdout.split(/\r?\n/u).map(item => item.trim()).find(item => item.startsWith('INACTIVE|'));
  if (!line) throw new Error('INACTIVE_READ_NO_RESULT');
  const split = line.indexOf('|', 'INACTIVE|'.length);
  const countText = line.slice('INACTIVE|'.length, split);
  const count = Number(countText);
  const json = line.slice(split + 1);
  if (!Number.isSafeInteger(count) || count < 0) throw new Error('INACTIVE_COUNT_INVALID');
  result.inactiveApplicationCount = count;
  if (count === 0) return null;
  const candidate = JSON.parse(json);
  if (typeof candidate?.id !== 'string' || candidate.isActive !== false || typeof candidate.code !== 'string' || candidate.code.trim().length === 0) throw new Error('INACTIVE_CANDIDATE_INVALID');
  return { id: candidate.id, code: candidate.code };
}

await mkdir(dir, { recursive: true });
try {
  await preflight();
  const candidate = await readInactiveCandidate();
  if (!candidate) {
    result.outcome = 'NOT_RUN_NO_INACTIVE_APPLICATION_FIXTURE';
  } else {
    const query = candidate.code.length <= 100 ? candidate.code : candidate.code.slice(0, 100);
    await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints: [`POST ${selectorPath}`] }, async (page, session) => {
      result.authentication = session.authentication ?? 'NOT_REPORTED';
      result.authorization = session.authorization ?? 'NOT_REPORTED';
      if (result.authentication !== 'AUTHENTICATED' || result.authorization !== 'HISTORY_ALLOWED') throw new Error('A_CHAT_SESSION_NOT_VERIFIED');

      let selectorStatus = null;
      let chatRequestCount = 0;
      page.on('request', request => {
        try {
          if (request.method() === 'POST' && new URL(request.url()).pathname.toLowerCase() === '/api/rag-marvirtual/chat') chatRequestCount++;
        } catch { /* no URLs/bodies stored */ }
      });
      page.on('response', response => {
        try {
          if (response.request().method() === 'POST' && new URL(response.url()).pathname.toLowerCase() === selectorPath.toLowerCase()) selectorStatus = response.status();
        } catch { /* status only */ }
      });

      const projection = await page.evaluate(async ({ queryText, applicationId }) => {
        const component = window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));
        const selector = component?.screenRegistrationApi;
        if (!selector || typeof selector.searchApplications !== 'function') return { state: 'SELECTOR_SERVICE_UNAVAILABLE' };
        try {
          const options = await selector.searchApplications(queryText);
          return {
            state: 'SEARCH_COMPLETE',
            resultCount: Array.isArray(options) ? options.length : null,
            targetReturned: Array.isArray(options) && options.some(option => String(option.applicationId).toLowerCase() === applicationId.toLowerCase()),
          };
        } catch { return { state: 'SEARCH_FAILED' }; }
      }, { queryText: query, applicationId: candidate.id });

      result.selector.status = selectorStatus;
      result.selector.resultCount = projection?.resultCount ?? null;
      result.selector.inactiveApplicationReturned = projection?.targetReturned ?? null;
      result.chatRequestCount = chatRequestCount;
      if (projection?.state !== 'SEARCH_COMPLETE' || selectorStatus !== 200) throw new Error('SELECTOR_HTTP_OR_SHAPE_FAILED');
      if (projection.targetReturned) throw new Error('INACTIVE_APPLICATION_RETURNED');
      if (chatRequestCount !== 0) throw new Error('UNEXPECTED_CHAT_REQUEST');
      result.outcome = 'PASS_FOCAL_INACTIVE_OMITTED';
    });
  }
} catch (error) {
  result.outcome = error?.message === 'SQL_PREFLIGHT_FAILED' ? 'BLOCKED_SQL_PREFLIGHT'
    : error?.message === 'A_CHAT_SESSION_NOT_VERIFIED' ? 'BLOCKED_SESSION' : 'PARTIAL';
  result.error = /^[A-Z0-9_]{1,64}$/u.test(String(error?.message ?? '')) ? error.message : 'UNCLASSIFIED_FAILURE';
} finally {
  if (childEnv) delete childEnv.SQLCMDPASSWORD;
  childEnv = undefined;
  if (credential) credential.password = '';
  result.helperSha256 = createHash('sha256').update(await readFile(fileURLToPath(import.meta.url))).digest('hex');
  await writeFile(outPath, `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
  process.stdout.write(`${JSON.stringify(result)}\n`);
}
