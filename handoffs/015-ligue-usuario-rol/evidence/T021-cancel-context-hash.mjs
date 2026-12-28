import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const observed = { spec: 'SPEC015', task: 'T021', state: 'PASS', case: 'TP-015-10 cancel restores selected conversation/messages/draft/clipboard', recordedAt: new Date().toISOString() };
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints: [] }, async (page, session) => {
  if (session.authentication !== 'AUTHENTICATED' || session.loginStatus !== 200) throw new Error('A_CHAT_LOGIN_NOT_VERIFIED');
  await page.waitForURL(/administracion-accesos/u, { timeout: 20000 });
  const root = page.locator('app-access-admin-page');
  const readContext = () => root.evaluate(el => {
    const c = window.ng?.getComponent(el);
    if (!c) throw new Error('ANGULAR_COMPONENT_UNAVAILABLE');
    return {
      conversationId: c.selectedConversationId(),
      messages: c.messages().map(m => ({ role: m.role, content: m.content, intent: m.intent ?? null })),
      conversationIds: c.conversations().map(x => x.conversationId ?? x.id ?? null),
      question: c.question(),
      clipboard: Object.fromEntries(Object.entries(c.clipboard()).map(([key, value]) => [key, value ? { entityId: value.entityId, insertionText: value.insertionText } : null]))
    };
  });
  const before = await readContext();
  await page.getByRole('button', { name: 'Vincular usuario con rol' }).click();
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await page.getByRole('button', { name: 'Vincular usuario con rol' }).waitFor({ state: 'visible' });
  const after = await readContext();
  const beforeHash = digest(before), afterHash = digest(after);
  if (beforeHash !== afterHash) throw new Error('CANCEL_CONTEXT_HASH_MISMATCH');
  observed.loginStatus = session.loginStatus;
  observed.authentication = session.authentication;
  observed.beforeHash = beforeHash;
  observed.afterHash = afterHash;
  observed.messages = before.messages.length;
  observed.conversations = before.conversationIds.length;
  observed.questionLength = before.question.length;
  observed.clipboardSelections = Object.values(before.clipboard).filter(Boolean).length;
});
const target = resolve('handoffs/015-ligue-usuario-rol/evidence', 'T021-cancel-context-hash.json');
await writeFile(target, `${JSON.stringify(observed, null, 2)}\n`, { flag: 'wx' });
console.log(JSON.stringify({ state: observed.state, beforeHash: observed.beforeHash, afterHash: observed.afterHash, evidence: target }));
