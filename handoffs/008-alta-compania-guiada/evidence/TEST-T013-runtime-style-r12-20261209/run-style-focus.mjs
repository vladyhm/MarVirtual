import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const out = dirname(fileURLToPath(import.meta.url));
await mkdir(out, { recursive: true });
const targetConversationId = '7a7d433e-f36b-1410-89c5-007abd9c3a9b';
const api = {
  list: '/api/rag-marvirtual/conversations/list',
  open: '/api/rag-marvirtual/conversations/open',
  view: '/api/rag-marvirtual/company-registration/v1/view',
  reject: '/api/rag-marvirtual/company-registration/v1/reject',
};
const allowedEndpoints = Object.values(api).map(path => `POST ${path}`);
const pathOf = request => { try { return new URL(request.url()).pathname.toLowerCase(); } catch { return ''; } };
const result = {
  task: 'T013 focal read-only UI plus cancellation of existing synthetic T012 draft; no company save',
  observedAt: new Date().toISOString(),
  environment: 'Faro Angular localhost:4200; candidate image exact identity unverified',
  viewport: { width: 390, height: 844 },
  targetConversationMatchedInList: false,
  targetConversationSelectedByUi: false,
  authentication: null,
  operations: [],
  measurements: {},
  focusSequence: [],
  prohibitedRequestsObserved: 0,
  verdict: 'BLOCKED',
  cleanup: 'runLocalQaCase closes only this QA browser context in finally',
};
const observed = await runLocalQaCase({ alias: 'A-CHAT', allowedEndpoints }, async (page, login) => {
  result.authentication = { state: login.authentication, loginStatus: login.loginStatus, myScreensStatus: login.myScreensStatus };
  await page.setViewportSize({ width: 390, height: 844 });
  const events = [];
  let targetTitle = '';
  let targetIndex = -1;
  let openedIdMatchesTarget = false;
  page.on('request', request => {
    const p = pathOf(request);
    if (p.startsWith('/api/')) events.push({ phase: 'request', path: p });
    if (p === api.open) {
      try { openedIdMatchesTarget = String(request.postDataJSON()?.conversationId ?? '').toLowerCase() === targetConversationId; }
      catch { openedIdMatchesTarget = false; }
    }
  });
  page.on('response', async response => {
    const p = pathOf(response.request());
    if (p === api.list && response.status() === 200) {
      try {
        const payload = await response.json();
        const items = Array.isArray(payload) ? payload : Array.isArray(payload?.conversations) ? payload.conversations : [];
        targetIndex = items.findIndex(item => String(item?.conversationId ?? '').toLowerCase() === targetConversationId);
        if (targetIndex >= 0) targetTitle = String(items[targetIndex]?.title ?? '');
      } catch { targetIndex = -1; targetTitle = ''; }
    }
    if (p.startsWith('/api/')) events.push({ phase: 'response', path: p, status: response.status() });
  });

  // Reload only the authenticated app shell to observe its list response; no chat is created.
  const listResponse = page.waitForResponse(r => pathOf(r.request()) === api.list, { timeout: 20000 });
  await page.reload({ waitUntil: 'domcontentloaded' });
  const list = await listResponse;
  result.operations.push({ operation: 'read-existing-conversation-list', status: list.status() });
  await page.locator('.ai-conversation').waitFor({ state: 'visible', timeout: 15000 });
  result.targetConversationMatchedInList = targetIndex >= 0 && !!targetTitle;
  if (targetIndex < 0 || !targetTitle) {
    result.operations.push({ operation: 'select-existing-target', status: 'NOT_FOUND_IN_HISTORY' });
    result.prohibitedRequestsObserved = events.filter(e => e.phase === 'request' && !Object.values(api).includes(e.path)).length;
    return result;
  }
  // The UI component exposes only the first three entries, then filters that slice by title.
  // If the exact existing target is outside the visible three, stop; never create a replacement.
  if (targetIndex >= 3) {
    result.operations.push({ operation: 'select-existing-target', status: 'NOT_IN_VISIBLE_RECENT_THREE' });
    result.prohibitedRequestsObserved = events.filter(e => e.phase === 'request' && !Object.values(api).includes(e.path)).length;
    targetTitle = '';
    return result;
  }
  const row = page.locator('.ai-conversation a').nth(targetIndex);
  const openWait = page.waitForResponse(r => pathOf(r.request()) === api.open, { timeout: 20000 });
  const viewWait = page.waitForResponse(r => pathOf(r.request()) === api.view, { timeout: 12000 }).catch(() => null);
  await row.click();
  const open = await openWait;
  result.operations.push({ operation: 'open-existing-synthetic-conversation', status: open.status() });
  result.targetConversationSelectedByUi = open.status() === 200 && openedIdMatchesTarget;

  await page.locator('app-entity-relationships').waitFor({ state: 'visible', timeout: 10000 });
  await page.waitForTimeout(150);
  result.measurements.beforeRegistration = await page.evaluate(() => {
    const el = document.querySelector('app-entity-relationships');
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    return { scrollY: Math.round(scrollY), top: Math.round(rect.top), bottom: Math.round(rect.bottom), visible: rect.bottom > 0 && rect.top < innerHeight, position: style.position, anchorClass: el.classList.contains('registration-entity-anchor') };
  });
  await page.waitForFunction(() => !!document.querySelector('section[aria-label="Seguimiento de captura de compañía"]'), { timeout: 10000 }).catch(() => undefined);
  const view = await viewWait;
  if (view) result.operations.push({ operation: 'view-existing-registration-draft', status: view.status() });
  if (!await page.locator('section[aria-label="Seguimiento de captura de compañía"]').count()) {
    result.operations.push({ operation: 'registration-ui', status: 'NOT_ACTIVE' });
    result.prohibitedRequestsObserved = events.filter(e => e.phase === 'request' && !Object.values(api).includes(e.path)).length;
    targetTitle = '';
    return result;
  }

  await page.evaluate(() => scrollTo(0, Math.min(260, document.documentElement.scrollHeight - innerHeight)));
  await page.waitForTimeout(120);
  result.measurements.activeScroll = await page.evaluate(() => {
    const entity = document.querySelector('app-entity-relationships');
    const rect = entity.getBoundingClientRect();
    const style = getComputedStyle(entity);
    const chat = document.querySelector('.ai-chat');
    const name = document.querySelector('.company-guided-capture .border-circle');
    const code = document.querySelectorAll('.company-guided-capture .border-circle')[1];
    const alert = document.querySelector('.ai-main-card .card-header [role="alert"]');
    const cancel = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Cancelar');
    const submit = document.querySelector('.ai-main-card form button[type="submit"]');
    const computed = el => el ? { color: getComputedStyle(el).color, background: getComputedStyle(el).backgroundColor, borderColor: getComputedStyle(el).borderColor, fontFamily: getComputedStyle(el).fontFamily, fontSize: getComputedStyle(el).fontSize, padding: getComputedStyle(el).padding, borderRadius: getComputedStyle(el).borderRadius } : null;
    const pseudo = el => el ? Object.fromEntries(['content','color','backgroundColor','borderColor','width','height','left','top'].map(k => [k, getComputedStyle(el,'::before')[k]])) : null;
    return {
      viewport: { width: innerWidth, height: innerHeight }, scrollY: Math.round(scrollY),
      entity: { top: Math.round(rect.top), bottom: Math.round(rect.bottom), visible: rect.bottom > 0 && rect.top < innerHeight, classActive: entity.classList.contains('registration-entity-anchor'), position: style.position, topStyle: style.top, zIndex: style.zIndex },
      chatScroll: chat ? { top: chat.scrollTop, clientHeight: chat.clientHeight, scrollHeight: chat.scrollHeight, overflow: chat.scrollHeight > chat.clientHeight } : null,
      timeline: { nameClass: name?.className ?? null, nameMarker: pseudo(name), codeClass: code?.className ?? null, codeMarker: pseudo(code) },
      alert: alert ? { role: alert.getAttribute('role'), className: alert.className, text: alert.textContent.trim(), ...computed(alert) } : null,
      cancelButton: computed(cancel), submitButton: computed(submit),
      buttonLabels: [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).map(x => x.getAttribute('aria-label') || x.textContent.trim()).filter(Boolean).slice(0,12),
    };
  });
  await page.screenshot({ path: resolve(out, '01-existing-registration-mobile.png'), fullPage: false, animations: 'disabled' });

  const cancel = page.getByRole('button', { name: 'Cancelar' });
  await cancel.focus();
  for (let i=0;i<5;i++) {
    await page.keyboard.press('Tab');
    result.focusSequence.push(await page.evaluate(() => {
      const el = document.activeElement;
      return { tag: el?.tagName ?? null, label: el?.getAttribute?.('aria-label') ?? null, type: el?.getAttribute?.('type') ?? null, text: (el?.textContent ?? '').trim().slice(0,45), focusVisible: !!el?.matches?.(':focus-visible'), outlineStyle: el ? getComputedStyle(el).outlineStyle : null, outlineWidth: el ? getComputedStyle(el).outlineWidth : null };
    }));
  }
  const cancelButton = page.getByRole('button', { name: 'Cancelar' });
  if (await cancelButton.count()) {
    const rejectWait = page.waitForResponse(r => pathOf(r.request()) === api.reject, { timeout: 12000 }).catch(() => null);
    await cancelButton.click();
    const reject = await rejectWait;
    if (reject) result.operations.push({ operation: 'cancel-existing-synthetic-draft', status: reject.status() });
    else result.operations.push({ operation: 'cancel-existing-synthetic-draft', status: 'NO_REJECT_RESPONSE' });
    await page.locator('section[aria-label="Seguimiento de captura de compañía"]').waitFor({ state: 'detached', timeout: 10000 }).catch(() => undefined);
    result.measurements.afterCancel = await page.evaluate((index) => {
      const rows = [...document.querySelectorAll('aside[aria-label="Conversaciones recientes"] .ai-conversation a')];
      const alert = document.querySelector('.ai-main-card .card-header [role="alert"]');
      return {
        registrationPanelVisible: !!document.querySelector('aside[aria-label="Captura de compañía"]'),
        targetRowStillRenderedAtPriorIndex: index >= 0 && index < rows.length,
        renderedConversationRows: rows.length,
        normalAlertClasses: alert?.className ?? null,
        serverDeletionVerified: false,
      };
    }, targetIndex);
  } else {
    result.operations.push({ operation: 'cancel-existing-synthetic-draft', status: 'NO_CANCEL_BUTTON' });
  }
  result.prohibitedRequestsObserved = events.filter(e => e.phase === 'request' && !Object.values(api).includes(e.path)).length;
  result.verdict = 'FOCAL_EXISTING_SYNTHETIC_UI_AND_CANCEL_OBSERVED';
  targetTitle = '';
  return result;
});

await writeFile(resolve(out, 'result.json'), JSON.stringify(observed, null, 2) + '\n', { flag: 'wx' });
process.stdout.write(JSON.stringify(observed, null, 2) + '\n');
