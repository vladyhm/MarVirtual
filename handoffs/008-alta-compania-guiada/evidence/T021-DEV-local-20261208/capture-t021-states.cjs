const { spawn } = require('node:child_process');
const { writeFileSync } = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const os = require('node:os');

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const outDir = __dirname;
const cases = [
  { label: 'desktop', width: 1440, height: 900, port: 9371 },
  { label: 'mobile', width: 390, height: 844, port: 9372 },
];
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function capture({ label, width, height, port }) {
  const profile = path.join(os.tmpdir(), `faro-t021-${randomUUID()}`);
  const browser = spawn(edge, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    `--user-data-dir=${profile}`, `--remote-debugging-port=${port}`, '--remote-allow-origins=*',
    `--window-size=${width},${height}`, 'http://127.0.0.1:4317/',
  ], { windowsHide: true, stdio: 'ignore' });
  let socket;
  try {
    let page;
    for (let attempt = 0; attempt < 100; attempt++) {
      try {
        page = (await fetch(`http://127.0.0.1:${port}/json/list`).then(response => response.json()))
          .find(item => item.type === 'page' && item.webSocketDebuggerUrl);
      } catch {}
      if (page) break;
      await delay(100);
    }
    if (!page) throw new Error(`NO_CDP_PAGE_${port}`);
    socket = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      socket.addEventListener('open', resolve, { once: true });
      socket.addEventListener('error', reject, { once: true });
    });
    let id = 0;
    const pending = new Map();
    socket.addEventListener('message', event => {
      const message = JSON.parse(event.data);
      const waiter = pending.get(message.id);
      if (!waiter) return;
      pending.delete(message.id);
      message.error ? waiter.reject(new Error(message.error.message)) : waiter.resolve(message.result);
    });
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const requestId = ++id;
      pending.set(requestId, { resolve, reject });
      socket.send(JSON.stringify({ id: requestId, method, params }));
    });
    const evaluate = async expression => {
      const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
      return result.result?.value;
    };
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Network.enable');
    await send('Network.setBlockedURLs', { urls: [
      'https://accounts.google.com/*', 'https://fonts.googleapis.com/*', 'https://fonts.gstatic.com/*',
    ] });
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
    for (let attempt = 0; attempt < 100; attempt++) {
      if (await evaluate(`!!document.querySelector('a[role="listitem"]')`)) break;
      await delay(100);
    }
    await evaluate('document.fonts.ready');
    const inspectAlert = () => `(() => {
      const alerts=[...document.querySelectorAll('.ai-main-card .card-header .alert')];
      return { route:location.pathname, viewport:{width:innerWidth,height:innerHeight}, alertCount:alerts.length,
        alertClasses:alerts.map(item=>item.className), roles:alerts.map(item=>item.getAttribute('role')),
        text:alerts.map(item=>item.textContent.trim()), duplicateLeftAlertCount:document.querySelectorAll('.ai-history-card .alert').length,
        entitiesVisible:!!document.querySelector('app-entity-relationships') };
    })()`;
    const captureState = async state => {
      const metrics = await evaluate(inspectAlert());
      const screenshot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
      writeFileSync(path.join(outDir, `${label}-${state}-${width}x${height}.png`),
        Buffer.from(screenshot.data, 'base64'));
      writeFileSync(path.join(outDir, `${label}-${state}.json`), JSON.stringify({
        environment: 'Angular AccessAdminPage + SPEC008 T021 synthetic-only harness; no DEV/API/SQL/SECRET',
        state, ...metrics,
      }, null, 2));
      const expectedClass = state === 'info' ? 'alert-info' : 'alert-success';
      if (metrics.alertCount !== 1 || metrics.duplicateLeftAlertCount !== 0 || !metrics.entitiesVisible ||
          metrics.roles[0] !== 'alert' || metrics.alertClasses[0].includes('border') || !metrics.alertClasses[0].includes(expectedClass)) {
        throw new Error(`ALERT_STATE_ASSERTION_${label}_${state}`);
      }
    };
    await captureState('info');
    await evaluate(`document.querySelector('a[role="listitem"]')?.click()`);
    await delay(150);
    await evaluate(`document.querySelector('.entity-card button[aria-label="Dar de alta una compañía"]')?.click()`);
    for (let attempt = 0; attempt < 100; attempt++) {
      if (await evaluate(`!!document.querySelector('aside[aria-label="Captura de compañía"] .company-guided-capture') && !!document.querySelector('.ai-main-card .card-header .alert-success')`)) break;
      await delay(100);
    }
    if (!await evaluate(`!!document.querySelector('aside[aria-label="Captura de compañía"] .company-guided-capture') && !!document.querySelector('.ai-main-card .card-header .alert-success')`)) {
      throw new Error(`ALTA_NOT_ACTIVE_${label}`);
    }
    await evaluate('document.activeElement?.blur()');
    await evaluate('window.scrollTo(0,0)');
    await captureState('success');
    process.stdout.write(`${label}: Info and Success PASS; one alert, role=alert, no border, no left duplicate.\n`);
  } finally {
    try { socket?.close(); } catch {}
    browser.kill();
  }
}

(async () => { for (const item of cases) await capture(item); })().catch(error => {
  process.stderr.write(`${String(error.message).replace(/[^A-Z0-9_:-]/gi, '_').slice(0, 220)}\n`);
  process.exitCode = 1;
});
