const { spawn } = require('node:child_process');
const { writeFileSync } = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const os = require('node:os');

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const outDir = __dirname;
const cases = [
  { scenario: 'empty', name: 'desktop-empty-1440x900', width: 1440, height: 900, port: 9371 },
  { scenario: 'draft', name: 'desktop-draft-1440x900', width: 1440, height: 900, port: 9372 },
  { scenario: 'empty', name: 'mobile-empty-390x844', width: 390, height: 844, port: 9373 },
  { scenario: 'draft', name: 'mobile-draft-390x844', width: 390, height: 844, port: 9374 },
];
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function capture(testCase) {
  const profile = path.join(os.tmpdir(), `faro-t020-${randomUUID()}`);
  const browser = spawn(edge, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    `--user-data-dir=${profile}`, `--remote-debugging-port=${testCase.port}`,
    '--remote-allow-origins=*', `--window-size=${testCase.width},${testCase.height}`,
    'http://127.0.0.1:4320/',
  ], { windowsHide: true, stdio: 'ignore' });
  let socket;
  try {
    let page;
    for (let attempt = 0; attempt < 100; attempt++) {
      try {
        page = (await fetch(`http://127.0.0.1:${testCase.port}/json/list`).then(response => response.json()))
          .find(item => item.type === 'page' && item.webSocketDebuggerUrl);
      } catch {}
      if (page) break;
      await delay(100);
    }
    if (!page) throw new Error(`NO_CDP_PAGE_${testCase.port}`);
    socket = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      socket.addEventListener('open', resolve, { once: true });
      socket.addEventListener('error', reject, { once: true });
    });
    let nextId = 1;
    const pending = new Map();
    socket.addEventListener('message', event => {
      const message = JSON.parse(event.data);
      if (!message.id) return;
      const waiter = pending.get(message.id);
      if (!waiter) return;
      pending.delete(message.id);
      message.error ? waiter.reject(new Error(message.error.message)) : waiter.resolve(message.result);
    });
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });
    const evaluate = async expression => {
      const result = await send('Runtime.evaluate', {
        expression, awaitPromise: true, returnByValue: true, userGesture: true,
      });
      if (result.exceptionDetails) throw new Error(`BROWSER_EVALUATION_FAILED_${result.exceptionDetails.text}`);
      return result.result?.value;
    };
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Network.enable');
    await send('Network.setBlockedURLs', { urls: [
      'https://accounts.google.com/*', 'https://fonts.googleapis.com/*', 'https://fonts.gstatic.com/*',
    ] });
    await send('Emulation.setDeviceMetricsOverride', {
      width: testCase.width, height: testCase.height, deviceScaleFactor: 1, mobile: testCase.width < 600,
    });
    for (let attempt = 0; attempt < 100; attempt++) {
      if (await evaluate(`!!document.querySelector('#t020-run-${testCase.scenario}') && !!document.querySelector('app-access-admin-page')`)) break;
      await delay(100);
    }
    const started = await evaluate(`(() => { const button = document.querySelector('#t020-run-${testCase.scenario}'); if (!button) return false; button.click(); return true; })()`);
    if (!started) throw new Error('T020_RUN_BUTTON_MISSING');

    let result = null;
    for (let attempt = 0; attempt < 100; attempt++) {
      result = await evaluate(`window.__T020_RESULT__ ?? null`);
      if (result?.scenario === testCase.scenario) break;
      await delay(100);
    }
    if (!result || result.scenario !== testCase.scenario) throw new Error('T020_RESULT_TIMEOUT');
    const externalPageStable = result.before.pageY === result.after.pageY &&
      result.before.documentY === result.after.documentY &&
      JSON.stringify(result.before.entities) === JSON.stringify(result.after.entities);
    const metrics = {
      environment: 'Angular real AccessAdminPage con harness temporal T020 y servicios sintéticos in-memory; proxy vacío; sin DEV/API/SQL/SECRET',
      route: '/', viewport: { width: testCase.width, height: testCase.height }, ...result,
      externalPageStable,
      oneCommandOnly: result.scenario === 'empty' ? result.commandCount === 1 : result.commandCount === 0,
      noBusinessQuery: result.counts.send === 0,
    };
    const screenshot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
    writeFileSync(path.join(outDir, `${testCase.name}.png`), Buffer.from(screenshot.data, 'base64'));
    if (testCase.name.startsWith('mobile-')) {
      const full = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: true });
      writeFileSync(path.join(outDir, `${testCase.name}-full-page.png`), Buffer.from(full.data, 'base64'));
    }
    writeFileSync(path.join(outDir, `${testCase.name}.json`), JSON.stringify(metrics, null, 2));
    process.stdout.write(JSON.stringify({ scenario: metrics.scenario, viewport: metrics.viewport,
      active: metrics.registrationActive, step: metrics.registrationStep, question: metrics.after.question,
      notice: metrics.notice, commandCount: metrics.commandCount, viewCalls: metrics.counts.view,
      sendCalls: metrics.counts.send, externalPageStable: metrics.externalPageStable }) + '\n');
  } finally {
    try { socket?.close(); } catch {}
    browser.kill();
  }
}

(async () => { for (const testCase of cases) await capture(testCase); })().catch(error => {
  process.stderr.write(error.message.replace(/[^A-Z0-9_:-]/gi, '_').slice(0, 180) + '\n');
  process.exitCode = 1;
});
