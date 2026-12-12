import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openDevQaSession } from '../../../../tools/faro-qa-runner/src/login-dev.mjs';

const outDir = resolve('handoffs/007-alta-compania-chat/evidence/TEST-D005-20261208');
await mkdir(outDir, { recursive: false }).catch((error) => { if (error.code !== 'EEXIST') throw error; });
const chatScope = ['POST /api/RAG-MarVirtual/chat'];
const queries = [
  ['implicit', 'busca los roles de HINEBA'],
  ['canonical', 'lista los roles de la aplicación HINEBA'],
];

async function run(id, question) {
  const session = await openDevQaSession({ alias: 'A-CHAT', allowedEndpoints: chatScope });
  const { page, result } = session;
  const record = {
    id,
    alias: 'A-CHAT',
    route: '/administracion-accesos',
    question,
    candidateUrl: result.loginUrl,
    candidateAngularAssetCount: result.observedRuntime?.assets?.length ?? null,
    candidateAngularAssets: result.observedRuntime?.assets?.map(({ path, sha256 }) => ({ path, sha256 })) ?? [],
    nodeVersion: result.nodeVersion,
    browserVersion: result.browserVersion,
    authentication: result.authentication,
    loginStatus: result.loginStatus ?? null,
    queryStatus: null,
    queryRequestCount: 0,
    intent: null,
    filter: 'NOT_EXPOSED_BY_CHAT_RESPONSE_UI',
    foundry: 'NOT_OBSERVED',
    apiVersionHeaders: {},
    cleanup: null,
  };
  try {
    if (result.authentication !== 'AUTHENTICATED') {
      record.stage = 'AUTHENTICATION_NOT_CONFIRMED';
      return record;
    }
    await page.waitForURL((url) => url.pathname === '/administracion-accesos', { timeout: 10000 });
    const input = page.getByRole('textbox', { name: 'Consulta para el asistente' });
    await input.fill(question);
    const send = page.getByRole('button', { name: 'Enviar consulta' });
    const chatRequests = [];
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (request.method() === 'POST' && url.origin === 'http://localhost:4200' && url.pathname.toLowerCase() === '/api/rag-marvirtual/chat') chatRequests.push(request);
    });
    const chatResponsePromise = page.waitForResponse((response) => {
      const url = new URL(response.url());
      return response.request().method() === 'POST' && url.origin === 'http://localhost:4200' && url.pathname.toLowerCase() === '/api/rag-marvirtual/chat';
    }, { timeout: 90000 });
    await send.click();
    const chatResponse = await chatResponsePromise;
    const headers = await chatResponse.allHeaders();
    const versionHeaders = ['x-api-version', 'x-service-version', 'x-build-sha', 'x-image-id', 'x-package-sha256', 'x-deployment'];
    const selectedVersionHeaders = Object.fromEntries(versionHeaders.filter((name) => headers[name]).map((name) => [name, headers[name]]));
    await page.locator('.ai-assistant-message').last().waitFor({ state: 'visible', timeout: 90000 });
    record.queryRequestCount = chatRequests.length;
    record.queryStatus = chatResponse.status();
    record.apiVersionHeaders = selectedVersionHeaders;
    record.intent = await page.evaluate(() => {
      const element = document.querySelector('app-access-admin-page');
      const component = window.ng?.getComponent?.(element);
      const messages = component?.messages?.();
      const lastAssistant = Array.isArray(messages) ? messages.findLast((message) => message?.role === 'assistant') : null;
      return typeof lastAssistant?.intent === 'string' ? lastAssistant.intent : null;
    });
    record.stage = 'QUERY_COMPLETED';
  } catch {
    record.stage ??= 'QUERY_EXECUTION_BLOCKED';
  } finally {
    await session.close();
    record.cleanup = {
      contextClearStatus: result.cleanup.contextClearStatus ?? null,
      logoutStatus: result.cleanup.logoutStatus ?? null,
      browserClosed: result.cleanup.browserClosed,
      cleanupError: result.cleanup.error ?? null,
    };
    record.completedAt = result.completedAt;
  }
  const file = `${id}.json`;
  await writeFile(resolve(outDir, file), `${JSON.stringify(record, null, 2)}\n`, { flag: 'wx' });
  return record;
}

const results = [];
for (const [id, question] of queries) results.push(await run(id, question));
process.stdout.write(`${JSON.stringify(results.map(({ id, authentication, loginStatus, queryStatus, queryRequestCount, intent, filter, foundry, apiVersionHeaders, stage, cleanup }) => ({ id, authentication, loginStatus, queryStatus, queryRequestCount, intent, filter, foundry, apiVersionHeaders, stage, cleanup })), null, 2)}\n`);
