import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const out = fileURLToPath(new URL('.', import.meta.url));
const expectedInfo = 'Consultas y alta de compañías · Sin cambios automáticos';
const sizes = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
];
const result = {
  spec: '008',
  task: 'T013 independent local UI checks',
  layer: 'local Angular UI only; not integration/candidate PASS',
  case: 'AC-008-20 normal Info state and visible entity strip (partial visual precheck)',
  alias: 'A-CHAT',
  screenshots: [],
  viewCaptureConfirmCounts: { view: 0, capture: 0, confirm: 0 },
  businessWrites: false,
  observations: [],
};

await runLocalQaCase({ alias: 'A-CHAT' }, async (page, login) => {
  result.loginStatus = login.loginStatus;
  result.myScreensStatus = login.events.findLast(event => event.endpoint === 'my-screens')?.status ?? null;
  result.historyStatus = login.events.findLast(event => event.endpoint === 'history')?.status ?? null;
  result.authorization = login.authorization;
  result.routePath = login.routePath;
  result.browserVersion = login.browserVersion;
  result.runtimeFingerprintAvailable = !!login.observedRuntime;
  const businessCalls = [];
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.pathname.toLowerCase().includes('/company-registration/')) {
      businessCalls.push({ method: request.method(), path: url.pathname.toLowerCase() });
    }
  });

  for (const size of sizes) {
    await page.setViewportSize({ width: size.width, height: size.height });
    await page.waitForTimeout(250);
    const alert = page.locator('section[aria-label="Asistente MarVirtualAI"] .ai-main-card .card-header [role="alert"]');
    const entityStrip = page.locator('app-entity-relationships');
    const alertCount = await alert.count();
    const entityCount = await entityStrip.count();
    const alertData = alertCount === 1 ? await alert.evaluate(el => {
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return {
        role: el.getAttribute('role'),
        classes: [...el.classList].sort(),
        text: (el.textContent ?? '').trim().replace(/\s+/g, ' '),
        color: style.color,
        backgroundColor: style.backgroundColor,
        fontFamily: style.fontFamily,
        fontSize: style.fontSize,
        rect: { x: Math.round(rect.x), y: Math.round(rect.y), width: Math.round(rect.width), height: Math.round(rect.height) },
      };
    }) : null;
    const entityData = entityCount === 1 ? await entityStrip.evaluate(el => {
      const rect = el.getBoundingClientRect();
      const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
      return {
        visible: rect.width > 0 && rect.height > 0,
        width: Math.round(rect.width),
        height: Math.round(rect.height),
        labelsPresent: ['Compañías', 'Aplicaciones', 'Pantallas', 'Roles', 'Usuarios', 'Dispositivos'].filter(label => text.includes(label)),
      };
    }) : null;
    const check = {
      viewport: size,
      alertCount,
      alertData,
      alertMatchesInfo: alertData?.role === 'alert' && alertData.classes.includes('alert-info') && !alertData.classes.includes('alert-success') && alertData.text === expectedInfo,
      entityCount,
      entityData,
      entityStripVisible: entityData?.visible === true,
      horizontalOverflow: await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth),
    };
    result.observations.push(check);
    const base = resolve(out, `${size.name}`);
    await page.locator('app-entity-relationships').screenshot({ path: `${base}-entities.png` });
    await page.locator('section[aria-label="Asistente MarVirtualAI"] .ai-main-card .card-header').screenshot({ path: `${base}-chat-header.png` });
    result.screenshots.push(`${size.name}-entities.png`, `${size.name}-chat-header.png`);
  }
  result.businessCallsObserved = businessCalls;
});

result.result = result.observations.every(item => item.alertMatchesInfo && item.entityStripVisible && item.entityData.labelsPresent.length === 6 && !item.horizontalOverflow)
  ? 'PASS_LOCAL_UI_ONLY'
  : 'PARTIAL_LOCAL_UI_ONLY';
await writeFile(resolve(out, 'result-final.json'), `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
process.stdout.write(`${result.result} login=${result.loginStatus} history=${result.authorization} desktop/mobile checked; business_calls=${result.businessCallsObserved?.length ?? 0}\n`);
