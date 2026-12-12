const { spawn } = require('node:child_process');
const { writeFileSync } = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const os = require('node:os');

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const outDir = __dirname;
const cases = [
  { name: 'desktop-1440x900', width: 1440, height: 900, port: 9361 },
  { name: 'mobile-390x844', width: 390, height: 844, port: 9362 },
];
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function capture(testCase) {
  const profile = path.join(os.tmpdir(), `faro-t019-${randomUUID()}`);
  const browser = spawn(edge, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    `--user-data-dir=${profile}`, `--remote-debugging-port=${testCase.port}`,
    '--remote-allow-origins=*', `--window-size=${testCase.width},${testCase.height}`,
    'http://127.0.0.1:4319/',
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
      if (await evaluate(`!!document.querySelector('#t019-run') && !!document.querySelector('app-access-admin-page')`)) break;
      await delay(100);
    }
    const started = await evaluate(`(() => {
      const button = document.querySelector('#t019-run');
      if (!button) return false;
      button.click();
      return true;
    })()`);
    if (!started) throw new Error('T019_RUN_BUTTON_MISSING');

    let state = '';
    let result = null;
    for (let attempt = 0; attempt < 120; attempt++) {
      state = await evaluate(`document.querySelector('#t019-state')?.textContent?.trim() ?? ''`);
      result = await evaluate(`window.__T019_RESULT__ ?? null`);
      if (result || state.startsWith('unexpected') || state === 'component-unavailable') break;
      await delay(100);
    }
    if (!result) throw new Error(`T019_RUN_FAILED_${state || 'TIMEOUT'}`);
    await delay(200);
    const externalRectsStable = result.before.pageY === result.after.pageY &&
      result.before.documentY === result.after.documentY &&
      JSON.stringify(result.before.entityBand) === JSON.stringify(result.after.entityBand) &&
      JSON.stringify(result.before.capturePanel) === JSON.stringify(result.after.capturePanel);
    const metrics = {
      environment: 'Angular real AccessAdminPage con harness temporal T019 y servicios sintéticos in-memory; proxy vacío; sin DEV/API/SQL/SECRET',
      route: '/',
      viewport: { width: testCase.width, height: testCase.height },
      ...result,
      externalRectsStable,
      noBusinessWrites: result.counts.send === 0 && result.counts.confirm === 0 && result.counts.reject === 0,
    };

    const screenshot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
    writeFileSync(path.join(outDir, `${testCase.name}.png`), Buffer.from(screenshot.data, 'base64'));
    if (testCase.width < 600) {
      const full = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: true });
      writeFileSync(path.join(outDir, 'mobile-full-page.png'), Buffer.from(full.data, 'base64'));
    }
    writeFileSync(path.join(outDir, `${testCase.name}.json`), JSON.stringify(metrics, null, 2));
    return metrics;
  } finally {
    try { socket?.close(); } catch {}
    browser.kill();
  }
}

(async () => {
  for (const testCase of cases) {
    const metrics = await capture(testCase);
    process.stdout.write(JSON.stringify({ viewport: metrics.viewport, chat: metrics.after.chat,
      turnCount: metrics.turnCount, externalRectsStable: metrics.externalRectsStable,
      noBusinessWrites: metrics.noBusinessWrites, counts: metrics.counts }) + '\n');
  }
})().catch(error => {
  process.stderr.write(error.message.replace(/[^A-Z0-9_:-]/gi, '_').slice(0, 180) + '\n');
  process.exitCode = 1;
});
