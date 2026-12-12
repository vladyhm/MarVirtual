const { spawn } = require('node:child_process');
const { writeFileSync } = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const os = require('node:os');

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const outDir = __dirname;
const cases = [
  { name: 'desktop-angular-1440x900', width: 1440, height: 900, port: 9351 },
  { name: 'mobile-angular-390x844', width: 390, height: 844, port: 9352 },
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

async function capture({ name, width, height, port }) {
  const profile = path.join(os.tmpdir(), `faro-t018-angular-${randomUUID()}`);
  const browser = spawn(edge, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    `--user-data-dir=${profile}`, `--remote-debugging-port=${port}`,
    '--remote-allow-origins=*', `--window-size=${width},${height}`,
    'http://127.0.0.1:4317/?scenario=capturing',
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
    const evaluate = async expression => {
      const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (result.exceptionDetails) throw new Error(`Browser evaluation failed: ${result.exceptionDetails.text}`);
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
      const ready = await evaluate(`!!document.querySelector('a[role="listitem"]')`);
      if (ready) break;
      await delay(100);
    }
    if (width === 1440) {
      await evaluate('document.fonts.ready');
      const infoState = await evaluate(`(() => {
        const alerts = [...document.querySelectorAll('.ai-main-card .alert')];
        return { viewport: { width: innerWidth, height: innerHeight }, alertCountInChat: alerts.length,
          alertClasses: alerts.map(element => element.className), alertText: alerts.map(element => element.textContent.trim()),
          duplicateLeftAlertCount: document.querySelectorAll('.ai-history-card .alert').length };
      })()`);
      const infoScreenshot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
      writeFileSync(path.join(outDir, 'desktop-info-angular-1440x900.png'), Buffer.from(infoScreenshot.data, 'base64'));
      writeFileSync(path.join(outDir, 'desktop-info-angular-1440x900.json'), JSON.stringify(infoState, null, 2));
      if (infoState.alertCountInChat !== 1 || infoState.duplicateLeftAlertCount !== 0 || !infoState.alertClasses[0].includes('alert-info') || !infoState.alertClasses[0].includes('border-info')) {
        throw new Error('El estado Info de consulta no está en el encabezado único');
      }
    }
    await evaluate(`document.querySelector('a[role="listitem"]')?.click()`);
    await delay(150);
    await evaluate(`document.querySelector('.entity-card button[aria-label="Dar de alta una compañía"]')?.click()`);
    await delay(50);
    await evaluate(`(() => { const input=document.querySelector('.card-footer [name="question"]'); if(!input) return false; input.value='Dar de alta una compañía'; input.dispatchEvent(new Event('input',{bubbles:true})); input.closest('form')?.dispatchEvent(new SubmitEvent('submit',{bubbles:true,cancelable:true})); return true; })()`);
    for (let attempt = 0; attempt < 100; attempt++) {
      const ready = await evaluate(`!!document.querySelector('aside[aria-label="Captura de compañía"] .company-guided-capture') && !!document.querySelector('.ai-main-card .card-header .alert-success')`);
      if (ready) break;
      await delay(100);
    }
    await evaluate(`(() => { const input=document.querySelector('.card-footer [name="question"]'); if(!input) return false; input.value='Compañía sintética'; input.dispatchEvent(new Event('input',{bubbles:true})); input.closest('form')?.dispatchEvent(new SubmitEvent('submit',{bubbles:true,cancelable:true})); return true; })()`);
    for (let attempt = 0; attempt < 100; attempt++) {
      const ready = await evaluate(`document.querySelectorAll('.company-guided-capture .border-circle.company-step-complete').length === 1`);
      if (ready) break;
      await delay(100);
    }
    await evaluate('document.fonts.ready; document.activeElement?.blur(); document.documentElement.style.scrollBehavior="auto"; document.body.style.scrollBehavior="auto"; window.scrollTo(0,0); document.documentElement.scrollTop=0; document.body.scrollTop=0');
    await delay(300);
    const report = await evaluate(`(() => {
      const alerts = [...document.querySelectorAll('.ai-main-card .alert')];
      const panel = document.querySelector('.ai-history-card');
      const panelRect = panel.getBoundingClientRect();
      const timeline = document.querySelector('.company-guided-capture');
      const timelineRect = timeline.getBoundingClientRect();
      const steps = [...document.querySelectorAll('.company-guided-capture .border-circle')];
      return {
        environment: 'Angular real AccessAdminPage con harness temporal T018 y servicios sintéticos in-memory; proxy vacío; sin DEV/API/SQL/SECRET',
        route: location.pathname,
        viewport: { width: innerWidth, height: innerHeight },
        scroll: { windowY: window.scrollY, documentTop: document.documentElement.scrollTop, bodyTop: document.body.scrollTop },
        alertCountInChat: alerts.length,
        alertClasses: alerts.map(element => element.className),
        alertText: alerts.map(element => element.textContent.trim()),
        duplicateLeftAlertCount: document.querySelectorAll('.ai-history-card .alert').length,
        panel: { left: panelRect.left, width: panelRect.width, centerX: panelRect.left + panelRect.width / 2 },
        timeline: { left: timelineRect.left, width: timelineRect.width, centerX: timelineRect.left + timelineRect.width / 2,
          computedWidth: getComputedStyle(timeline).width },
        timelineMarkers: steps.map(element => {
          const rect = element.getBoundingClientRect();
          const computed = getComputedStyle(element);
          const pseudo = getComputedStyle(element, '::before');
          const circleLeft = rect.left + parseFloat(pseudo.left);
          const circleWidth = parseFloat(pseudo.width);
          const lineX = rect.left + parseFloat(computed.borderLeftWidth) / 2;
          const circleCenterX = circleLeft + circleWidth / 2;
          return {
            complete: element.classList.contains('company-step-complete'),
            element: { left: rect.left, width: rect.width },
            textLeft: element.querySelector('p')?.getBoundingClientRect().left ?? null,
            line: { x: lineX, width: computed.borderLeftWidth, style: computed.borderLeftStyle, color: computed.borderLeftColor },
            circle: { content: pseudo.content, left: circleLeft, centerX: circleCenterX, width: pseudo.width, height: pseudo.height,
              color: pseudo.color, background: pseudo.backgroundColor, borderColor: pseudo.borderColor },
            centerDeltaPx: Math.round((lineX - circleCenterX) * 100) / 100,
          };
        }),
        syntheticCounts: window.__SPEC008_T018__?.getSnapshot?.() ?? null,
      };
    })()`);
    const screenshot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    writeFileSync(path.join(outDir, `${name}.png`), Buffer.from(screenshot.data, 'base64'));
    if (width < 600) {
      const fullPageScreenshot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
      writeFileSync(path.join(outDir, 'mobile-angular-full-page.png'), Buffer.from(fullPageScreenshot.data, 'base64'));
    }
    writeFileSync(path.join(outDir, `${name}.json`), JSON.stringify(report, null, 2));
    if (report.alertCountInChat !== 1 || report.duplicateLeftAlertCount !== 0 || Math.abs(report.timeline.centerX - report.panel.centerX) > 0.5 || report.timelineMarkers.length !== 2 || report.timelineMarkers.some(item => item.circle.width !== '24px' || item.circle.height !== '24px' || item.centerDeltaPx !== 0) || report.timelineMarkers.filter(item => item.complete).length !== 1 || report.syntheticCounts?.send !== 0 || report.syntheticCounts?.confirm !== 0 || report.syntheticCounts?.reject !== 0) {
      throw new Error(`Invariante visual de alerta/Timeline falló en ${name}`);
    }
    process.stdout.write(`${name}: panelCenter=${report.panel.centerX}, timelineCenter=${report.timeline.centerX}, alertCount=${report.alertCountInChat}, leftAlerts=${report.duplicateLeftAlertCount}, lineCenterDeltas=${report.timelineMarkers.map(item => item.centerDeltaPx).join(',')}, synthetic=${JSON.stringify(report.syntheticCounts)}\n`);
  } finally {
    try { socket?.close(); } catch {}
    browser.kill();
  }
}

(async () => {
  for (const item of cases) await capture(item);
})().catch(error => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
