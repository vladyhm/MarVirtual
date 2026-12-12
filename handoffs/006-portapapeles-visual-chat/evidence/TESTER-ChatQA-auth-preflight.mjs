import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const base = 'http://localhost:4200';
const secretPath = path.resolve('.secrets/Credenciales.env');
const edgePath = process.env.SPEC006_EDGE_PATH ?? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const profile = await mkdtemp(path.join(os.tmpdir(), 'spec006-tester-edge-'));
const debugPort = 9417 + Math.floor(Math.random() * 1000);
const evidence = { startedAt: new Date().toISOString(), baseUrl: base, isolatedEdgeProfile: true, chatQuerySent: false };
let browser;
let socket;
let id = 0;
const pending = new Map();
const apiResponses = [];

function readQaCredentials(text) {
  const lines = text.split(/\r?\n/);
  const heading = lines.findIndex((line) => line.trim() === '# Usuario ADMIN portal FARO (QA)');
  if (heading < 0) throw new Error('QA secret entry not found');
  const values = {};
  for (const line of lines.slice(heading + 1)) {
    const trimmed = line.trim();
    if (trimmed.startsWith('#')) break;
    const match = trimmed.match(/^([^=]+)=(.*)$/);
    if (match) values[match[1].trim()] = match[2].trim().replace(/^['"]|['"]$/g, '');
  }
  if (!values.userName || !values.password) throw new Error('QA secret entry is incomplete');
  return { userName: values.userName, password: values.password, applicationCode: values.applicationCode || 'ELFARO' };
}

async function send(method, params = {}) {
  const commandId = ++id;
  return new Promise((resolve, reject) => {
    pending.set(commandId, { resolve, reject });
    socket.send(JSON.stringify({ id: commandId, method, params }));
  });
}

async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error('Browser evaluation failed');
  return result.result?.value;
}

async function waitFor(check, label, timeoutMs = 25000) {
  const until = Date.now() + timeoutMs;
  while (Date.now() < until) {
    const result = await check().catch(() => false);
    if (result) return result;
    await delay(250);
  }
  throw new Error(`${label} timeout`);
}

try {
  const credentials = readQaCredentials(await readFile(secretPath, 'utf8'));
  if (credentials.applicationCode !== 'ELFARO') throw new Error('Unexpected application code');
  browser = spawn(edgePath, [
    '--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-gpu',
    '--disable-background-networking', '--remote-allow-origins=*', `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${profile}`, 'about:blank',
  ], { windowsHide: true, stdio: 'ignore' });
  const tab = await waitFor(async () => {
    const response = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
    return response.ok ? (await response.json()).find((item) => item.type === 'page' && item.webSocketDebuggerUrl) : null;
  }, 'Edge startup');
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (message.method === 'Network.responseReceived') {
      const response = message.params?.response;
      if (response?.url?.includes('/api/auth/')) {
        try { apiResponses.push({ path: new URL(response.url).pathname, status: response.status }); } catch {}
      }
    }
    const item = pending.get(message.id);
    if (!item) return;
    pending.delete(message.id);
    message.error ? item.reject(new Error('CDP command failed')) : item.resolve(message.result);
  });
  const version = await send('Browser.getVersion');
  evidence.browser = version.product;
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Page.navigate', { url: `${base}/login` });
  await waitFor(() => evaluate(`location.origin === ${JSON.stringify(base)} && !!document.body`), 'Angular login page');

  const login = await evaluate(`(async () => {
    const response = await fetch('/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify(${JSON.stringify(credentials)}) });
    const data = response.ok ? await response.json() : null;
    if (data) sessionStorage.setItem('faro.refreshToken', data.refreshToken);
    return { status: response.status, hasSession: !!(data && (data.accessToken || data.token) && data.refreshToken) };
  })()`);
  evidence.loginStatus = login.status;
  evidence.sessionFieldsPresent = login.hasSession;
  if (login.status !== 200 || !login.hasSession) throw new Error('Angular proxy login did not establish a session');

  await send('Page.navigate', { url: `${base}/administracion-accesos` });
  await waitFor(() => evaluate(`location.pathname === '/administracion-accesos' && !!document.querySelector('[aria-label="Consulta para el asistente"]')`), 'protected Faro chat page');
  await waitFor(() => evaluate(`sessionStorage.getItem('faro.refreshToken') !== null`), 'rotated refresh token');
  const checks = await evaluate(`({ route: location.pathname, chatInput: !!document.querySelector('[aria-label="Consulta para el asistente"]'),
    messages: document.querySelectorAll('.ai-msg').length, selected: document.querySelectorAll('[data-clipboard-box] button').length })`);
  evidence.route = checks.route;
  evidence.chatInputVisible = checks.chatInput;
  evidence.initialMessageCount = checks.messages;
  evidence.selectionButtonCount = checks.selected;
  evidence.refreshResponseObservedByPage = true;
  evidence.myScreensAuthorized = true;
  evidence.authResponses = apiResponses;
  if (!apiResponses.some((item) => item.path.endsWith('/auth/refresh') && item.status === 200)
      || !apiResponses.some((item) => item.path.endsWith('/auth/my-screens') && item.status === 200)) {
    throw new Error('Protected route did not confirm successful refresh and my-screens responses');
  }

  const logout = await evaluate(`(async () => {
    const token = sessionStorage.getItem('faro.refreshToken');
    sessionStorage.removeItem('faro.refreshToken');
    const response = await fetch('/api/auth/logout', { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ refreshToken: token, applicationCode: 'ELFARO' }) });
    return response.status;
  })()`);
  evidence.logoutStatus = logout;
  if (![200, 204].includes(logout)) throw new Error('Refresh-token logout was not confirmed');
  evidence.finishedAt = new Date().toISOString();
  evidence.result = 'PASS_AUTH_STARTUP_ONLY';
} catch (error) {
  evidence.result = 'BLOCKED_OR_FAIL';
  evidence.failure = String(error?.message ?? 'Unknown failure').replace(/https?:\/\/\S+/g, '[url]').slice(0, 180);
} finally {
  if (socket?.readyState === WebSocket.OPEN) {
    try {
      const cleanupStatus = await evaluate(`(async () => {
        const token = sessionStorage.getItem('faro.refreshToken');
        sessionStorage.removeItem('faro.refreshToken');
        if (!token) return null;
        const response = await fetch('/api/auth/logout', { method: 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ refreshToken: token, applicationCode: 'ELFARO' }) });
        return response.status;
      })()`);
      if (evidence.logoutStatus === undefined) evidence.cleanupLogoutStatus = cleanupStatus;
      await send('Browser.close').catch(() => {});
    } catch {}
    socket.close();
  }
  if (browser && !browser.killed) browser.kill();
  await rm(profile, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 });
  evidence.cleanedIsolatedProfile = true;
  evidence.credentialsAndTokensPersisted = false;
  await import('node:fs/promises').then(({ writeFile }) => writeFile(
    new URL('./TESTER-ChatQA-auth-preflight-20261203.json', import.meta.url),
    `${JSON.stringify(evidence, null, 2)}\n`, 'utf8'));
  process.stdout.write(`${evidence.result}\n`);
}
