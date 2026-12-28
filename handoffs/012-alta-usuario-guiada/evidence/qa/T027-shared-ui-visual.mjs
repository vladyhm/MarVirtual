import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const dir = new URL('./', import.meta.url);
const receipt = new URL('./T027-shared-ui-result.json', dir);
const desktopPng = new URL('./T027-relationships-desktop-1440x900.png', dir);
const mobilePng = new URL('./T027-relationships-mobile-390x844.png', dir);

const result = await runLocalQaCase({
  alias: 'A-CHAT',
  allowedEndpoints: ['GET /api/RAG-MarVirtual/catalog/summary'],
}, async (page, session) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://localhost:4200/administracion-accesos', { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'Asistente para acceso a los sistemas' }).waitFor({ timeout: 20000 });
  await page.locator('app-entity-relationships .entity-card').first().waitFor({ state: 'visible', timeout: 15000 });
  await page.waitForFunction(() => {
    const card = document.querySelector('app-entity-relationships .entity-card:nth-child(4)');
    return !!card && !/Cargando/u.test(card.textContent ?? '');
  }, { timeout: 15000 }).catch(() => undefined);

  const inspect = async () => page.evaluate(() => {
    const root = document.querySelector('app-entity-relationships');
    const viewport = root?.querySelector('.diagram-viewport');
    const cards = Array.from(root?.querySelectorAll('.entity-card') ?? []);
    const roleButton = root?.querySelector('button[aria-label="Dar de alta un rol"]');
    const composer = document.querySelector('.ai-main-card .card-footer input[name="question"]');
    const chat = document.querySelector('.ai-main-card .ai-chat');
    const rect = element => {
      if (!element) return null;
      const r = element.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height), visible: r.width > 0 && r.height > 0 };
    };
    return {
      documentLang: document.documentElement.lang || null,
      cards: cards.map(card => ({
        title: card.querySelector('h3')?.textContent?.trim() ?? null,
        detail: card.querySelector('.entity-copy p')?.textContent?.trim() ?? null,
      })),
      roleButtonPresent: !!roleButton,
      roleButtonName: roleButton?.getAttribute('aria-label') ?? null,
      roleButtonRect: rect(roleButton),
      roleButtonKeyboardFocused: !!roleButton?.matches(':focus-visible'),
      roleButtonOutlineStyle: roleButton ? getComputedStyle(roleButton).outlineStyle : null,
      roleButtonOutlineWidth: roleButton ? getComputedStyle(roleButton).outlineWidth : null,
      diagram: viewport ? { width: Math.round(viewport.clientWidth), scrollWidth: Math.round(viewport.scrollWidth), scrollLeft: Math.round(viewport.scrollLeft), scrollable: viewport.scrollWidth > viewport.clientWidth } : null,
      composer: rect(composer),
      chat: chat ? { clientHeight: chat.clientHeight, scrollHeight: chat.scrollHeight, scrollTop: chat.scrollTop, overflowY: getComputedStyle(chat).overflowY } : null,
      pageHorizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  });

  const desktop = await inspect();
  await page.locator('app-entity-relationships').screenshot({ path: fileURLToPath(desktopPng) });
  const roleButton = page.getByRole('button', { name: 'Dar de alta un rol' });
  await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur());
  let keyboardRoleFound = false;
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press('Tab');
    if (await roleButton.evaluate(element => element === document.activeElement)) { keyboardRoleFound = true; break; }
  }
  const desktopFocus = await roleButton.evaluate(element => ({
    focused: element === document.activeElement,
    focusVisible: element.matches(':focus-visible'),
    outlineStyle: getComputedStyle(element).outlineStyle,
    outlineWidth: getComputedStyle(element).outlineWidth,
  }));
  await roleButton.press('Tab');
  const keyboardNext = await page.evaluate(() => {
    const el = document.activeElement;
    return el ? { tag: el.tagName, label: el.getAttribute('aria-label'), text: (el.textContent ?? '').trim().slice(0, 48) } : null;
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(250);
  const mobile = await inspect();
  await page.locator('app-entity-relationships').screenshot({ path: fileURLToPath(mobilePng) });
  await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur());
  let mobileRoleFound = false;
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press('Tab');
    if (await roleButton.evaluate(element => element === document.activeElement)) { mobileRoleFound = true; break; }
  }
  const mobileFocus = await roleButton.evaluate(element => {
    const r = element.getBoundingClientRect();
    const viewport = element.closest('app-entity-relationships')?.querySelector('.diagram-viewport');
    return {
      focused: element === document.activeElement,
      focusVisible: element.matches(':focus-visible'),
      inViewport: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight,
      diagramScrollLeft: viewport ? Math.round(viewport.scrollLeft) : null,
    };
  });
  return {
    loginStatus: session.loginStatus,
    authentication: session.authentication,
    desktop, desktopFocus: { keyboardReachedRole: keyboardRoleFound, ...desktopFocus }, keyboardNext,
    mobile, mobileFocus: { keyboardReachedRole: mobileRoleFound, ...mobileFocus },
  };
});

const safe = {
  executedAt: new Date().toISOString(),
  loginStatus: result.loginStatus ?? null,
  authentication: result.authentication ?? 'NOT_VERIFIED',
  desktop: result.desktop,
  desktopFocus: result.desktopFocus,
  keyboardNext: result.keyboardNext,
  mobile: result.mobile,
  mobileFocus: result.mobileFocus,
};
await writeFile(receipt, `${JSON.stringify(safe, null, 2)}\n`, { flag: 'wx' });
process.stdout.write(`login=${safe.loginStatus ?? 'NONE'} auth=${safe.authentication} desktopCards=${safe.desktop.cards.length} mobileCards=${safe.mobile.cards.length} desktopKeyboardRole=${safe.desktopFocus.keyboardReachedRole} mobileKeyboardRole=${safe.mobileFocus.keyboardReachedRole} mobileScroll=${safe.mobile.diagram?.scrollable ?? false}\n`);
