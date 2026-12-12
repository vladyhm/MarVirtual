import { spawn } from 'node:child_process';
import { access, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const base = 'http://localhost:4200';
const here = path.dirname(fileURLToPath(import.meta.url));
const evidencePath = path.join(here, 'TESTER-Q021-T061-preflight-20261204.json');
const screenshotPath = path.join(here, 'TESTER-Q021-T061-login-entry-20261204.png');
const edgePath = process.env.SPEC006_EDGE_PATH ?? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const profile = await mkdtemp(path.join(os.tmpdir(), 'spec006-q021-preflight-'));
const debugPort = 12700 + Math.floor(Math.random() * 500);
const browser = spawn(edgePath, ['--headless=new','--disable-gpu','--disable-background-networking','--no-first-run','--no-default-browser-check','--remote-allow-origins=*',`--remote-debugging-port=${debugPort}`,`--user-data-dir=${profile}`,'about:blank'], { windowsHide: true, stdio: 'ignore' });
const evidence = {
  test: 'SPEC006 Q021 T061 Angular startup preflight',
  at: new Date().toISOString(),
  command: 'npm run start -- --configuration development --host localhost --port 4200',
  url: `${base}/login`,
  edgeVersion: null,
  edgeHeadless: true,
  freshTemporaryProfile: true,
  renderedLoginEntry: false,
  apiCalled: false,
  fixtureExecuted: false,
  foundryCalled: false,
  personalBrowserUsed: false,
  angularServerLeftRunning: false,
  profileCleaned: false,
  screenshot: path.basename(screenshotPath),
};

let socket;
let id = 0;
const pending = new Map();
function command(method, params = {}) {
  const requestId = ++id;
  return new Promise((resolve, reject) => {
    pending.set(requestId, { resolve, reject });
    socket.send(JSON.stringify({ id: requestId, method, params }));
  });
}
async function evaluate(expression) {
  const result = await command('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error('isolated browser page evaluation failed');
  return result.result?.value;
}

try {
  const http = await fetch(`${base}/login`);
  evidence.httpStatus = http.status;
  evidence.entryHtmlLoaded = http.ok && (await http.text()).includes('<app-root');

  let tab;
  for (let attempt = 0; attempt < 40 && !tab; attempt++) {
    try {
      const response = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
      if (response.ok) tab = (await response.json()).find((item) => item.type === 'page' && item.webSocketDebuggerUrl);
    } catch {}
    if (!tab) await delay(250);
  }
  if (!tab) throw new Error('isolated Edge DevTools endpoint did not become ready');
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    const item = pending.get(message.id);
    if (!item) return;
    pending.delete(message.id);
    message.error ? item.reject(new Error('isolated Edge command failed')) : item.resolve(message.result);
  });
  await command('Page.enable');
  await command('Runtime.enable');
  await command('Page.navigate', { url: `${base}/login` });

  let page = null;
  for (let attempt = 0; attempt < 80; attempt++) {
    page = await evaluate(`(() => {
      const main=document.querySelector('main.login-page');
      const text=main?.innerText??'';
      return {path:location.pathname,main:!!main,security:text.includes('Centro de seguridad'),login:text.includes('Inicia sesión')};
    })()`);
    if (page?.path === '/login' && page.main && page.security && page.login) break;
    await delay(250);
  }
  evidence.renderedLoginEntry = page?.path === '/login' && page.main && page.security && page.login;
  evidence.angularServerLeftRunning = evidence.entryHtmlLoaded;
  if (!evidence.renderedLoginEntry) throw new Error('Angular login component did not render in isolated Edge');
  const screenshot = await command('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await writeFile(screenshotPath, Buffer.from(screenshot.data, 'base64'));
} catch (error) {
  evidence.error = String(error?.message ?? 'preflight error').slice(0, 160);
} finally {
  if (socket?.readyState === WebSocket.OPEN) {
    await command('Browser.close').catch(() => {});
    socket.close();
  }
  if (!browser.killed) browser.kill();
  await rm(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 300 }).catch(() => {});
  try { await access(profile); evidence.profileCleaned = false; } catch { evidence.profileCleaned = true; }
  evidence.finishedAt = new Date().toISOString();
  await writeFile(evidencePath, `${JSON.stringify(evidence, null, 2)}\n`, 'utf8');
  process.stdout.write(`${evidence.renderedLoginEntry ? 'PASS' : 'BLOCKED'} HTTP=${evidence.httpStatus ?? 'NA'} EDGE_RENDER=${evidence.renderedLoginEntry}\n`);
  process.exitCode = evidence.renderedLoginEntry && evidence.entryHtmlLoaded ? 0 : 1;
}
