import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const evidencePath = resolve('handoffs/010-alta-pantalla-guiada/evidence/T047-dynamic-catalog-20261213/catalog-summary-result-02.json');
const result = {
  scenario: 'authenticated-readonly-catalog-summary',
  status: null,
  counts: null,
  cleanup: 'runner-finally',
  failure: null,
};

try {
  await runLocalQaCase({ alias: 'A-CHAT', allowedEndpoints: ['GET /api/RAG-MarVirtual/catalog/summary'] }, async page => {
    const responsePromise = page.waitForResponse(response => {
      const url = new URL(response.url());
      return response.request().method() === 'GET' && url.pathname === '/api/RAG-MarVirtual/catalog/summary';
    }, { timeout: 20000 });
    await page.reload({ waitUntil: 'domcontentloaded' });
    const response = await responsePromise;
    result.status = Number.isInteger(response.status()) ? response.status() : null;
    const body = response.status() === 200 ? await response.json() : null;
    if (response.status() === 200 && body &&
        ['applications', 'screens', 'roles', 'users', 'devices'].every(key => Number.isInteger(body[key]) && body[key] >= 0)) {
      result.counts = body;
    } else {
      result.failure = response.status === 200 ? 'RESPONSE_SHAPE_INVALID' : 'HTTP_NOT_200';
    }
  });
} catch (error) {
  result.failure = error?.result?.stage === 'open-form' ? 'LOGIN_OR_PREFLIGHT_FAILED' : 'QA_CASE_FAILED';
}

await writeFile(evidencePath, `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
process.stdout.write(`SUMMARY_HTTP=${result.status ?? 'NONE'} COUNTS_VALID=${result.counts !== null} FAILURE=${result.failure ?? 'NONE'}\n`);
process.exitCode = result.status === 200 && result.counts !== null ? 0 : 1;
