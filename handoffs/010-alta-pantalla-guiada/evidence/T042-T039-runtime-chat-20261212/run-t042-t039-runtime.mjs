import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const evidenceDir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T042-T039-runtime-chat-20261212');
const api = '/api/RAG-MarVirtual';
const query = 'Dame las pantallas de la aplicación RUTTO WEB';
const expected = 'Esta aplicación no tiene pantallas asociadas.';
const allowedEndpoints = [`POST ${api}/chat`, `POST ${api}/conversations/list`];
const pathOf = request => { try { return new URL(request.url()).pathname.toLowerCase(); } catch { return ''; } };
const validGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
const result = {
  task: 'T042/T039-RUNTIME: una consulta sintética a pantallas de RUTTO WEB',
  observedAt: new Date().toISOString(),
  authentication: 'NOT_RUN', authorization: 'NOT_RUN', routePath: 'NOT_RUN',
  initialMessageCount: null,
  requestCount: 0, requestMatchesExactQuery: null, requestHadConversationId: null,
  httpStatus: null, responseConversationCreated: null, responseIntent: null,
  observedResponse: null, visibleMessageCount: null, visibleResponseMatches: null,
  transcriptRetainedAsOwnSyntheticQa: false,
  outcome: 'BLOCKED', error: null,
};

try {
  await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints }, async (page, session) => {
    result.authentication = session.authentication ?? 'NOT_REPORTED';
    result.authorization = session.authorization ?? 'NOT_REPORTED';
    result.routePath = session.routePath ?? 'NOT_REPORTED';
    if (result.authentication !== 'AUTHENTICATED' || result.authorization !== 'HISTORY_ALLOWED' || result.routePath !== '/administracion-accesos') throw new Error('A_CHAT_SESSION_NOT_VERIFIED');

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
    const body = request.postDataJSON();
    result.requestMatchesExactQuery = body?.question === query;
    result.requestHadConversationId = validGuid(body?.conversationId);
    result.httpStatus = response.status();
    if (!response.ok()) throw new Error(`CHAT_HTTP_${response.status()}`);

    const responseBody = await response.json();
    result.responseConversationCreated = validGuid(responseBody?.conversationId) && !result.requestHadConversationId;
    result.responseIntent = responseBody?.intent?.relationCode === 'APPLICATION_SCREEN' ? 'APPLICATION_SCREEN' : 'OTHER_OR_UNAVAILABLE';
    const answer = typeof responseBody?.answer === 'string' ? responseBody.answer.trim() : '';
    result.observedResponse = answer === expected ? expected : `UNEXPECTED_RESPONSE length=${answer.length} sha256=${createHash('sha256').update(answer).digest('hex').toUpperCase()}`;
    result.transcriptRetainedAsOwnSyntheticQa = true;

    await page.waitForFunction(() => document.querySelectorAll('.ai-main-card .ai-chat .ai-msg').length >= 2, null, { timeout: 20000 });
    const visible = (await messages.allInnerTexts()).at(-1)?.trim() ?? '';
    result.visibleMessageCount = await messages.count();
    result.visibleResponseMatches = visible === expected;
  });
  result.outcome = result.requestCount === 1 && result.requestMatchesExactQuery === true && result.httpStatus === 200 && result.responseConversationCreated === true && result.responseIntent === 'APPLICATION_SCREEN' && result.observedResponse === expected && result.visibleResponseMatches === true ? 'PASS_FOCAL' : 'FAIL_FOCAL';
} catch (error) {
  result.error = /^[A-Z0-9_:-]{1,80}$/u.test(String(error?.message ?? '')) ? error.message : 'RUNTIME_QUERY_FAILED';
  result.outcome = result.requestCount === 0 ? 'BLOCKED' : 'PARTIAL';
} finally {
  result.helperSha256 = createHash('sha256').update(await readFile(fileURLToPath(import.meta.url))).digest('hex').toUpperCase();
  await mkdir(evidenceDir, { recursive: true });
  await writeFile(resolve(evidenceDir, 'result.json'), `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
  process.stdout.write(`${JSON.stringify(result)}\n`);
}
