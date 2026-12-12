const { spawn } = require('node:child_process');
const { writeFileSync } = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const os = require('node:os');

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const outDir = __dirname;
const pageUrl = 'file:///D:/Proyectos/MarVirtualPlatform/handoffs/008-alta-compania-guiada/evidence/T018-DEV-local-20261208/capture.html';
const cases = [
  { name: 'desktop-success-1440x900', width: 1440, height: 900, port: 9341, state: 'alta' },
  { name: 'mobile-success-390x844', width: 390, height: 844, port: 9342, state: 'alta' },
  { name: 'desktop-info-1440x900', width: 1440, height: 900, port: 9343, state: 'consulta' },
];

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function waitForPage(port) {
  for (let attempt = 0; attempt < 80; attempt++) {
    try {
      const pages = await fetch(`http://127.0.0.1:${port}/json/list`).then(response => response.json());
      const page = pages.find(item => item.type === 'page');
      if (page?.webSocketDebuggerUrl) return page;
    } catch {}
    await delay(100);
  }
  throw new Error(`No se encontró página CDP en puerto ${port}`);
}

async function capture({ name, width, height, port, state }) {
  const profile = path.join(os.tmpdir(), `faro-t018-${randomUUID()}`);
  const browser = spawn(edge, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    `--user-data-dir=${profile}`, `--remote-debugging-port=${port}`,
    '--remote-allow-origins=*', '--allow-file-access-from-files',
    `--window-size=${width},${height}`, `${pageUrl}?viewport=${name}&state=${state}`,
  ], { windowsHide: true, stdio: 'ignore' });

  let socket;
  try {
    const page = await waitForPage(port);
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

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
    await send('Runtime.evaluate', { expression: 'document.fonts.ready', awaitPromise: true, returnByValue: true });
    const snapshot = await send('Runtime.evaluate', {
      expression: `(() => {
        const alerts = [...document.querySelectorAll('.ai-main-card .alert')];
        const steps = [...document.querySelectorAll('.company-guided-capture .border-circle')];
        return {
          route: 'local-static-render-of-access-admin-markup',
          state: new URLSearchParams(location.search).get('state'),
          viewport: { width: innerWidth, height: innerHeight },
          alertCountInChat: alerts.length,
          alertClasses: alerts.map(element => element.className),
          alertText: alerts.map(element => element.textContent.trim()),
          duplicateLeftAlertCount: document.querySelectorAll('.ai-history-card .alert').length,
          markers: steps.map(element => {
            const pseudo = getComputedStyle(element, '::before');
            return {
              scopeRoot: element.closest('.company-registration-visual-surface') !== null,
              complete: element.classList.contains('company-step-complete'),
              line: { width: getComputedStyle(element).borderLeftWidth, style: getComputedStyle(element).borderLeftStyle, color: getComputedStyle(element).borderLeftColor },
              circle: { content: pseudo.content, width: pseudo.width, height: pseudo.height, left: pseudo.left, color: pseudo.color, background: pseudo.backgroundColor, borderColor: pseudo.borderColor }
            };
          })
        };
      })()`, returnByValue: true,
    });
    const screenshot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    writeFileSync(path.join(outDir, `${name}.png`), Buffer.from(screenshot.data, 'base64'));
    writeFileSync(path.join(outDir, `${name}.json`), JSON.stringify(snapshot.result.value, null, 2));
    const alertClasses = snapshot.result.value.alertClasses[0].split(/\s+/);
    const activeClasses = state === 'consulta' ? ['alert-info', 'border-info'] : ['alert-success', 'border-success'];
    const inactiveClasses = state === 'consulta' ? ['alert-success', 'border-success'] : ['alert-info', 'border-info'];
    if (snapshot.result.value.alertCountInChat !== 1 || snapshot.result.value.duplicateLeftAlertCount !== 0 || activeClasses.some(name => !alertClasses.includes(name)) || inactiveClasses.some(name => alertClasses.includes(name)) || snapshot.result.value.markers.length !== 2 || snapshot.result.value.markers.some(marker => marker.circle.width !== '24px' || marker.circle.height !== '24px')) {
      throw new Error(`Verificación visual DOM/computed incompleta en ${name}`);
    }
  } finally {
    try { socket?.close(); } catch {}
    browser.kill();
  }
}

(async () => {
  for (const item of cases) await capture(item);
  process.stdout.write('T018: capturas locales desktop/móvil verificadas\n');
})().catch(error => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
