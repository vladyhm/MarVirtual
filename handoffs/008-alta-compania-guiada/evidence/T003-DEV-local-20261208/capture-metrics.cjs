const { spawn } = require('node:child_process');
const { mkdirSync, writeFileSync } = require('node:fs');
const path = require('node:path');

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const outDir = __dirname;
const pageUrl = 'file:///D:/Proyectos/MarVirtualPlatform/handoffs/008-alta-compania-guiada/evidence/T003-DEV-local-20261208/compare.html';
const cases = [
  { variant: 'original', width: 1440, height: 900, port: 9331 },
  { variant: 'angular', width: 1440, height: 900, port: 9332 },
  { variant: 'original', width: 390, height: 844, port: 9333 },
  { variant: 'angular', width: 390, height: 844, port: 9334 },
];

function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }

async function waitForPage(port) {
  for (let tries = 0; tries < 80; tries++) {
    try {
      const tabs = await fetch(`http://127.0.0.1:${port}/json/list`).then(r => r.json());
      const page = tabs.find(tab => tab.type === 'page');
      if (page?.webSocketDebuggerUrl) return page;
    } catch {}
    await sleep(100);
  }
  throw new Error(`CDP page unavailable on port ${port}`);
}

async function runCase({ variant, width, height, port }) {
  const caseName = `${variant}-${width}x${height}`;
  const profile = path.join(outDir, `profile-${caseName}-cdp`);
  mkdirSync(profile, { recursive: true });
  const proc = spawn(edge, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    `--user-data-dir=${profile}`, `--remote-debugging-port=${port}`,
    '--remote-allow-origins=*', '--allow-file-access-from-files',
    `--window-size=${width},${height}`,
    `${pageUrl}?variant=${variant}&screenshot=1`,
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
    for (let i = 0; i < 50; i++) {
      const ready = await send('Runtime.evaluate', { expression: 'document.body.dataset.ready === "true"', returnByValue: true });
      if (ready.result?.value) break;
      await sleep(100);
    }
    await send('Runtime.evaluate', { expression: 'document.activeElement?.blur(); document.fonts.ready', awaitPromise: true, returnByValue: true });
    const screenshot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    writeFileSync(path.join(outDir, `${caseName}.png`), Buffer.from(screenshot.data, 'base64'));
    const dom = await send('DOM.getDocument', { depth: -1 });
    const button = await send('DOM.querySelector', { nodeId: dom.root.nodeId, selector: '#accept' });
    const box = await send('DOM.getBoxModel', { nodeId: button.nodeId });
    const quad = box.model.border;
    const x = (quad[0] + quad[2] + quad[4] + quad[6]) / 4;
    const y = (quad[1] + quad[3] + quad[5] + quad[7]) / 4;
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    await sleep(400);
    const hover = await send('Runtime.evaluate', { expression: `(() => { const e=document.querySelector('#accept'), c=getComputedStyle(e); return {matches:e.matches(':hover'), color:c.color, backgroundColor:c.backgroundColor, borderColor:c.borderColor, boxShadow:c.boxShadow}; })()`, returnByValue: true });
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: width - 2, y: height - 2 });
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    await sleep(400);
    const metrics = await send('Runtime.evaluate', { expression: `(() => { const s=e=>{const c=getComputedStyle(e),p=getComputedStyle(e,'::before');return {className:e.className,fontFamily:c.fontFamily,fontSize:c.fontSize,lineHeight:c.lineHeight,color:c.color,backgroundColor:c.backgroundColor,borderColor:c.borderColor,borderWidth:c.borderWidth,outlineStyle:c.outlineStyle,outlineWidth:c.outlineWidth,boxShadow:c.boxShadow,opacity:c.opacity,cursor:c.cursor,focusVisible:e.matches(':focus-visible'),before:{content:p.content,color:p.color,borderColor:p.borderColor,width:p.width,height:p.height,left:p.left,backgroundColor:p.backgroundColor}}}; const a=document.querySelector('#accept'),r=document.querySelector('#reject'),d=document.querySelector('#disabled'); d.disabled=true; return {viewport:{width:innerWidth,height:innerHeight},variant:${JSON.stringify(variant)},alerts:[...document.querySelectorAll('.alert')].map(s),timeline:s(document.querySelector('.border-circle')),focus:{active:document.activeElement===a,...s(a)},hover:${JSON.stringify(hover.result?.value ?? null)},accept:s(a),reject:s(r),disabled:s(d)}; })()`, returnByValue: true });
    writeFileSync(path.join(outDir, `${caseName}.json`), JSON.stringify(metrics.result?.value ?? metrics.result, null, 2));
  } finally {
    try { socket?.close(); } catch {}
    proc.kill();
  }
}

(async () => {
  for (const item of cases) await runCase(item);
  console.log('4 viewport/state captures completed');
})().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
