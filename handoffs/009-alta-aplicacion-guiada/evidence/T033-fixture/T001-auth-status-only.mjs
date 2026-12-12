import { writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const output = resolve(dirname(fileURLToPath(import.meta.url)), 'T001-application-capture-instrumented', 'auth-status-only.json');
const result = await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints: [] }, async (page, session) => ({
  authentication: session.authentication,
  authorization: session.authorization,
  loginStatus: session.loginStatus ?? null,
  myScreensStatus: session.myScreensStatus ?? null,
  historyStatus: session.historyStatus ?? null,
  route: new URL(page.url()).pathname,
  eventStatuses: session.events.map(event => ({ endpoint: event.endpoint, status: event.status })),
}));
await writeFile(output, `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
process.stdout.write(`AUTH=${result.authentication} LOGIN=${result.loginStatus ?? 'NONE'} SCREENS=${result.myScreensStatus ?? 'NONE'} HISTORY=${result.historyStatus ?? 'NONE'} AUTHORIZATION=${result.authorization} ROUTE=${result.route} EVENTS=${result.eventStatuses.map(event => `${event.endpoint}:${event.status}`).join(',')}\n`);
