import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const dir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T050-role-screen-query-20261213');
const api = '/api/RAG-MarVirtual';
const query = 'treme las pantallas del rol HINADMIN-HINEBA';
const allowedEndpoints = [`POST ${api}/chat`, `POST ${api}/conversations/list`];
const pathOf = request => { try { return new URL(request.url()).pathname.toLowerCase(); } catch { return ''; } };
const result = { task: 'T050 variante «treme» registrada desde la captura; una solicitud sintética de lectura', observedAt: new Date().toISOString(), authentication: 'NOT_RUN', authorization: 'NOT_RUN', initialMessageCount: null, requestCount: 0, requestMatchesExactQuery: null, httpStatus: null, apiResponseText: null, visibleResponseText: null, visibleMatchesApi: null, outcome: 'NOT_OBSERVED', error: null };
try {
  await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints }, async (page, session) => {
    result.authentication = session.authentication ?? 'NOT_REPORTED';
    result.authorization = session.authorization ?? 'NOT_REPORTED';
    if (result.authentication !== 'AUTHENTICATED' || result.authorization !== 'HISTORY_ALLOWED' || session.routePath !== '/administracion-accesos') throw new Error('A_CHAT_SESSION_NOT_VERIFIED');
    const input = page.locator('.ai-main-card input[name="question"]');
    await input.waitFor({ state: 'visible', timeout: 15000 });
    const messages = page.locator('.ai-main-card .ai-chat .ai-msg');
    result.initialMessageCount = await messages.count();
    if (result.initialMessageCount !== 0) throw new Error('QA_CHAT_NOT_EMPTY');
    const requestPromise = page.waitForRequest(request => request.method() === 'POST' && pathOf(request) === `${api}/chat`.toLowerCase(), { timeout: 20000 });
    const responsePromise = page.waitForResponse(response => response.request().method() === 'POST' && pathOf(response.request()) === `${api}/chat`.toLowerCase(), { timeout: 30000 });
    await input.fill(query);
    await page.getByRole('button', { name: 'Enviar consulta', exact: true }).click();
    const [request, response] = await Promise.all([requestPromise, responsePromise]);
    result.requestCount = 1;
    result.requestMatchesExactQuery = request.postDataJSON()?.question === query;
    result.httpStatus = response.status();
    if (!response.ok()) throw new Error(`CHAT_HTTP_${response.status()}`);
    const body = await response.json();
    result.apiResponseText = typeof body?.answer === 'string' ? body.answer.trim().slice(0, 1200) : '';
    await page.waitForFunction(() => document.querySelectorAll('.ai-main-card .ai-chat .ai-msg').length >= 2, null, { timeout: 20000 });
    result.visibleResponseText = ((await messages.allInnerTexts()).at(-1) ?? '').trim().slice(0, 1200);
    result.visibleMatchesApi = result.visibleResponseText === result.apiResponseText;
    result.outcome = result.requestMatchesExactQuery && result.httpStatus === 200 && result.visibleMatchesApi ? 'OBSERVED_FOCAL' : 'PARTIAL';
  });
} catch (error) {
  result.error = /^[A-Z0-9_:-]{1,80}$/u.test(String(error?.message ?? '')) ? error.message : 'RUNTIME_QUERY_FAILED';
  result.outcome = result.requestCount === 0 ? 'BLOCKED' : 'PARTIAL';
} finally {
  result.helperSha256 = createHash('sha256').update(await readFile(fileURLToPath(import.meta.url))).digest('hex').toUpperCase();
  await mkdir(dir, { recursive: true });
  await writeFile(resolve(dir, 'typo-alias-result.json'), `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
  process.stdout.write(`${JSON.stringify(result)}\n`);
}
