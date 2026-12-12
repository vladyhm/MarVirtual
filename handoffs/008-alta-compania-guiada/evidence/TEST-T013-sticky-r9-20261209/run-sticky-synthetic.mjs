import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const out = dirname(fileURLToPath(import.meta.url));
process.env.PLAYWRIGHT_BROWSERS_PATH = '0';
const { chromium } = await import(pathToFileURL(resolve(out, '../../../../tools/faro-qa-runner/node_modules/playwright/index.mjs')).href);
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true, args: ['--disable-background-networking', '--no-first-run'] });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const css = `
    * { box-sizing: border-box; }
    html, body { margin: 0; font: 14px Arial, sans-serif; color: #0a1b39; }
    .topbar { height: 52px; background: #0b0d0e; color: white; padding: 16px; }
    app-entity-relationships { display: block; height: 180px; padding: 20px; background: #fff; border: 1px solid #dfe3e8; }
    @media (max-width: 560px) { app-entity-relationships.registration-entity-anchor { position: sticky; top: 0; z-index: 2; } }
    .workspace { min-height: 1200px; background: #f5f6f8; padding: 14px; }
    .panel { height: 500px; background: white; border: 1px solid #dfe3e8; padding: 16px; }
    .spacer { height: 700px; }
  `;
  await page.setContent(`<style>${css}</style><header class="topbar">Administración de accesos</header><app-entity-relationships id="entities"><b>ENTIDADES Y SUS RELACIONES</b><p>Compañías · Aplicaciones · Pantallas · Roles · Usuarios · Dispositivos</p></app-entity-relationships><main class="workspace"><section class="panel">Capturando compañías · Timeline sintético</section><div class="spacer"></div><button id="cancel">Cancelar</button></main>`);
  const measure = () => page.evaluate(() => {
    const el = document.querySelector('#entities');
    const rect = el.getBoundingClientRect();
    return { viewport: innerWidth, scrollY, top: Math.round(rect.top), bottom: Math.round(rect.bottom), computedPosition: getComputedStyle(el).position, classActive: el.classList.contains('registration-entity-anchor') };
  });

  await page.locator('#entities').evaluate(el => el.classList.add('registration-entity-anchor'));
  await page.evaluate(() => scrollTo(0, 260));
  await page.waitForTimeout(50);
  const mobileActive = await measure();
  await page.screenshot({ path: resolve(out, '01-mobile-sticky-active.png'), fullPage: false });

  await page.locator('#cancel').click();
  await page.locator('#entities').evaluate(el => el.classList.remove('registration-entity-anchor'));
  await page.waitForTimeout(50);
  const mobileClosed = await measure();

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.evaluate(() => scrollTo(0, 260));
  await page.waitForTimeout(50);
  await page.locator('#entities').evaluate(el => el.classList.add('registration-entity-anchor'));
  const desktopActive = await measure();

  const result = {
    check: 'Synthetic offline geometry check of the exact source sticky selector; not Angular/DEV runtime',
    sourceRule: 'app-entity-relationships.registration-entity-anchor { position: sticky; top: 0; z-index: 2 } inside max-width:560px',
    noNetworkOrBusinessCalls: true,
    mobileActive,
    mobileClosed,
    desktopActive,
    verdict: {
      mobileHeldAtTopDuringScroll: mobileActive.computedPosition === 'sticky' && mobileActive.top === 0,
      stickyReleasedAfterCancel: !mobileClosed.classActive && mobileClosed.computedPosition !== 'sticky' && mobileClosed.top < 0,
      desktopDoesNotStick: desktopActive.computedPosition !== 'sticky' && desktopActive.top < 0,
    },
  };
  await writeFile(resolve(out, 'result.json'), JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
  process.stdout.write(JSON.stringify(result, null, 2) + '\n');
} finally {
  await browser.close();
}
