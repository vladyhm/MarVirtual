import { createHash } from 'node:crypto';
import { openDevQaSession } from '../../../../tools/faro-qa-runner/src/login-dev.mjs';

const origin = 'http://localhost:4200';
const fixtures = [
  { ref: 'SPEC008-T004-F1', id: '3a7d433e-f36b-1410-89c5-007abd9c3a9b', count: 2, hash: 'A6C48B178E94022223739259210B6D8BA4668C23013D36E171BE5D8F86FFECF8' },
  { ref: 'SPEC008-T004-F2', id: '3e7d433e-f36b-1410-89c5-007abd9c3a9b', count: 2, hash: 'F8FE5910B039CEEF9C22D8E5E9E8DA0BE6CA09FB446432CD00C7CE78DF7AF9AA' },
  { ref: 'SPEC008-T004-F3', id: '457d433e-f36b-1410-89c5-007abd9c3a9b', count: 2, hash: 'F0FED2644E513D875BE9B813517FABFB9D1DF24578F239D9E60CDA65DC985E41' },
];
const result = { auth: null, historyChecks: [], forbiddenWrites: { chat: 0, view: 0, capture: 0, confirm: 0, reject: 0 }, stage: 'NOT_STARTED' };
let session;
let expectedId = null;
const allowedIds = new Set(fixtures.map(item => item.id));
const guard = [];
const pathOf = request => {
  try { const url = new URL(request.url()); return url.origin === origin ? url.pathname.toLowerCase() : ''; }
  catch { return ''; }
};
const digestMessages = async page => {
  const messages = await page.locator('.ai-chat .ai-msg').evaluateAll(nodes => nodes.map(node => `${node.className}\u0000${(node.textContent ?? '').normalize('NFC')}`));
  const count = messages.length;
  const sha256 = createHash('sha256').update(JSON.stringify(messages), 'utf8').digest('hex').toUpperCase();
  messages.fill('');
  return { count, sha256 };
};
try {
  session = await openDevQaSession({ alias: 'A-CHAT', headless: true, allowedEndpoints: ['POST /api/RAG-MarVirtual/conversations/open'] });
  const page = session.page;
  result.auth = { loginStatus: session.result.loginStatus ?? null, myScreensStatus: session.result.myScreensStatus ?? null, historyStatus: session.result.historyStatus ?? null };
  page.on('request', request => {
    if (request.method() !== 'POST') return;
    const path = pathOf(request);
    if (path === '/api/rag-marvirtual/chat') result.forbiddenWrites.chat++;
    if (path.endsWith('/company-registration/v1/view')) result.forbiddenWrites.view++;
    if (path.endsWith('/company-registration/v1/capture')) result.forbiddenWrites.capture++;
    if (path.endsWith('/company-registration/v1/confirm')) result.forbiddenWrites.confirm++;
    if (path.endsWith('/company-registration/v1/reject')) result.forbiddenWrites.reject++;
  });
  await page.route(/\/api\/RAG-MarVirtual\/conversations\/open$/iu, async route => {
    let id = null;
    try { id = route.request().postDataJSON()?.conversationId ?? null; } catch { }
    const allowed = allowedIds.has(id) && id === expectedId;
    guard.push({ allowed });
    if (allowed) await route.continue(); else await route.abort('blockedbyclient');
  });
  if (session.result.loginStatus !== 200 || session.result.myScreensStatus !== 200 || session.result.historyStatus !== 200) throw new Error('AUTH_PRECONDITION');
  await page.locator('.entity-relationships').waitFor({ state: 'visible', timeout: 15000 });
  for (const fixture of fixtures) {
    expectedId = fixture.id;
    const link = page.locator('.ai-conversation a[role="listitem"]').filter({ hasText: fixture.ref });
    if (await link.count() !== 1) throw new Error('FIXTURE_LINK_NOT_UNIQUE');
    const responsePromise = page.waitForResponse(response => response.request().method() === 'POST' && pathOf(response.request()) === '/api/rag-marvirtual/conversations/open', { timeout: 20000 });
    await link.click();
    const response = await responsePromise;
    if (response.status() !== 200 || guard.at(-1)?.allowed !== true) throw new Error('OPEN_FAILED');
    await page.locator('.ai-chat .ai-msg').nth(1).waitFor({ state: 'visible', timeout: 15000 });
    const digest = await digestMessages(page);
    result.historyChecks.push({ ref: fixture.ref, status: response.status(), count: digest.count, sha256: digest.sha256, baselineSha256: fixture.hash, matchesBaseline: digest.count === fixture.count && digest.sha256 === fixture.hash });
  }
  result.stage = 'READ_ONLY_HISTORY_CHECK_COMPLETE';
} catch (error) {
  result.stage = 'READ_ONLY_HISTORY_CHECK_PARTIAL';
  result.errorClass = ['AUTH_PRECONDITION', 'FIXTURE_LINK_NOT_UNIQUE', 'OPEN_FAILED'].includes(error?.message) ? error.message : 'SANITIZED_READ_ONLY_ERROR';
} finally {
  result.openGuards = guard;
  if (session) {
    await session.close();
    result.cleanup = { contextClosed: session.result.cleanup.browserClosed, contextClearStatus: session.result.cleanup.contextClearStatus, logoutStatus: session.result.cleanup.logoutStatus };
  }
  process.stdout.write(`${JSON.stringify(result)}\n`);
}


