import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const base = process.env.SPEC006_BASE_URL ?? 'http://localhost:4200';
const secretPath = path.join(repoRoot, '.secrets', 'Credenciales.env');
const resetScript = path.join(repoRoot, 'specs', '006-portapapeles-visual-chat', 'tests', 'Invoke-Spec006DevFixture.ps1');
const evidencePath = path.join(path.dirname(fileURLToPath(import.meta.url)), 'TESTER-ChatQA-reset-smoke-20261203.json');
const edgePath = process.env.SPEC006_EDGE_PATH ?? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const profile = await mkdtemp(path.join(os.tmpdir(), 'spec006-chatqa-smoke-'));
const debugPort = 10417 + Math.floor(Math.random() * 700);
const query = 'Dame las aplicaciones de SPEC006CHAT68QA_COMPANY';
const evidence = { startedAt: new Date().toISOString(), baseUrl: base, target: 'Angular→API DEV / MarVirtualDb_Dev', query, isolatedEdgeProfile: true };
let browser;
let socket;
let id = 0;
const pending = new Map();
const chatResponses = [];

function readQaCredentials(text) {
  const lines = text.split(/\r?\n/);
  const heading = lines.findIndex((line) => line.trim() === '# Usuario ADMIN portal FARO (QA)');
  if (heading < 0) throw new Error('QA secret entry not found');
  const values = {};
  for (const line of lines.slice(heading + 1)) {
    const value = line.trim();
    if (value.startsWith('#')) break;
    const match = value.match(/^([^=]+)=(.*)$/);
    if (match) values[match[1].trim()] = match[2].trim().replace(/^['"]|['"]$/g, '');
  }
  if (!values.userName || !values.password) throw new Error('QA secret entry is incomplete');
  if ((values.applicationCode ?? 'ELFARO') !== 'ELFARO') throw new Error('QA secret is not scoped to ELFARO');
  return { userName: values.userName, password: values.password, applicationCode: 'ELFARO' };
}

async function cdp(method, params = {}) {
  const commandId = ++id;
  return new Promise((resolve, reject) => {
    pending.set(commandId, { resolve, reject });
    socket.send(JSON.stringify({ id: commandId, method, params }));
  });
}

async function evaluate(expression) {
  const result = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error('Browser evaluation failed');
  return result.result?.value;
}

async function waitFor(check, label, timeoutMs = 35000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const found = await check().catch(() => false);
    if (found) return found;
    await delay(250);
  }
  throw new Error(`${label} timeout`);
}

async function askAndRead() {
  const before = await evaluate("document.querySelectorAll('.ai-assistant-message').length");
  await evaluate(`(() => { const input=document.querySelector('[aria-label="Consulta para el asistente"]'); const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; setter.call(input,${JSON.stringify(query)}); input.dispatchEvent(new Event('input',{bubbles:true})); input.form.requestSubmit(); return true; })()`);
  await waitFor(() => evaluate(`document.querySelectorAll('.ai-assistant-message').length > ${before}`), 'assistant response');
  return await evaluate(`document.querySelectorAll('.ai-assistant-message')[document.querySelectorAll('.ai-assistant-message').length - 1].innerText.trim()`);
}

async function installSafeChatProbe() {
  await evaluate(`(() => {
    const original = window.fetch.bind(window);
    window.__spec006ChatProbe = [];
    window.fetch = async (...args) => {
      const response = await original(...args);
      const requestUrl = typeof args[0] === 'string' ? args[0] : args[0]?.url ?? '';
      if (requestUrl.includes('/api/RAG-MarVirtual/chat')) {
        try {
          const data = await response.clone().json();
          const serialized = JSON.stringify(data);
          const groups = data.presentation?.groups ?? [];
          const directItems = data.presentation?.items ?? [];
          const groupedItems = groups.reduce((total, group) => total + (group.items?.length ?? 0), 0);
          window.__spec006ChatProbe.push({ status: response.status, intent: data.intent ?? null,
            presentationKind: data.presentation?.kind ?? null, heading: data.presentation?.heading ?? null,
            fixtureAppsPresent: serialized.includes('SPEC006CHAT68QA App A') && serialized.includes('SPEC006CHAT68QA App B'),
            fixtureCompanyPresent: serialized.includes('SPEC006CHAT68QA Company'),
            fixtureMarkerPresent: serialized.includes('SPEC006CHAT68QA'),
            itemCount: directItems.length + groupedItems, groupCount: groups.length,
            answerLength: (data.answer ?? '').length,
            emptyResult: /no encontr[eé] registros activos/i.test(data.answer ?? '') });
        } catch { window.__spec006ChatProbe.push({ status: response.status, parseable: false }); }
      }
      return response;
    };
    return true;
  })()`);
}

function digest(text) { return createHash('sha256').update(text, 'utf8').digest('hex').toUpperCase(); }
function classify(text) {
  if (text.includes('SPEC006CHAT68QA App A') && text.includes('SPEC006CHAT68QA App B')) return 'EXPECTED_FIXTURE_APPS';
  if (/no encontr[eé] registros activos/i.test(text)) return 'NO_ACTIVE_MATCH';
  if (/¿de cu[aá]l|indica|especifica/i.test(text)) return 'CLARIFICATION';
  return 'UNEXPECTED_RESPONSE_SHAPE';
}

try {
  const credentials = readQaCredentials(await readFile(secretPath, 'utf8'));
  browser = spawn(edgePath, ['--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--disable-background-networking', '--remote-allow-origins=*', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  const tab = await waitFor(async () => {
    const response = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
    return response.ok ? (await response.json()).find((item) => item.type === 'page' && item.webSocketDebuggerUrl) : null;
  }, 'isolated Edge startup');
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (message.method === 'Network.responseReceived') {
      const url = message.params?.response?.url ?? '';
      if (url.includes('/api/RAG-MarVirtual/chat')) chatResponses.push({ status: message.params.response.status });
    }
    const item = pending.get(message.id);
    if (!item) return;
    pending.delete(message.id);
    message.error ? item.reject(new Error('CDP command failed')) : item.resolve(message.result);
  });
  await cdp('Page.enable');
  await cdp('Runtime.enable');
  await cdp('Network.enable');
  await cdp('Page.navigate', { url: `${base}/login` });
  await waitFor(() => evaluate(`location.origin === ${JSON.stringify(base)} && !!document.body`), 'Angular login page');
  const login = await evaluate(`(async()=>{const r=await fetch('/api/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(${JSON.stringify(credentials)})});const d=r.ok?await r.json():null;if(d)sessionStorage.setItem('faro.refreshToken',d.refreshToken);return{status:r.status,ok:!!(d&&(d.accessToken||d.token)&&d.refreshToken)}})()`);
  evidence.loginStatus = login.status;
  if (login.status !== 200 || !login.ok) throw new Error('QA login failed through Angular DEV proxy');
  await cdp('Page.navigate', { url: `${base}/administracion-accesos` });
  await waitFor(() => evaluate(`location.pathname === '/administracion-accesos' && !!document.querySelector('[aria-label="Consulta para el asistente"]')`), 'protected chat route');
  await installSafeChatProbe();

  const first = await askAndRead();
  evidence.firstApiShape = await evaluate(`window.__spec006ChatProbe.at(-1) ?? null`);
  evidence.firstResponseSha256 = digest(first);
  evidence.firstResponseCategory = classify(first);
  evidence.firstResponseHasFixtureApps = evidence.firstResponseCategory === 'EXPECTED_FIXTURE_APPS';
  if (chatResponses.at(-1)?.status !== 200) throw new Error('First chat response was not HTTP 200 through the DEV proxy');
  evidence.firstChatStatus = chatResponses.at(-1).status;

  const reset = spawn('pwsh.exe', ['-NoProfile', '-File', resetScript, '-Action', 'Reset'], { cwd: repoRoot, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
  let resetOut = '';
  let resetErr = '';
  reset.stdout.on('data', (chunk) => { resetOut += chunk.toString(); });
  reset.stderr.on('data', (chunk) => { resetErr += chunk.toString(); });
  const resetCode = await new Promise((resolve) => reset.once('close', resolve));
  evidence.resetExitCode = resetCode;
  evidence.resetPass = resetCode === 0 && resetOut.includes('RESET_PASS');
  if (!evidence.resetPass) throw new Error(`Fixture Reset failed (${resetCode}); ${resetErr.slice(0, 160)}`);
  const verify = spawn('pwsh.exe', ['-NoProfile', '-File', resetScript, '-Action', 'Verify'], { cwd: repoRoot, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
  let verifyOut = '';
  let verifyErr = '';
  verify.stdout.on('data', (chunk) => { verifyOut += chunk.toString(); });
  verify.stderr.on('data', (chunk) => { verifyErr += chunk.toString(); });
  const verifyCode = await new Promise((resolve) => verify.once('close', resolve));
  evidence.verifyExitCode = verifyCode;
  evidence.verifyPass = verifyCode === 0 && verifyOut.includes('VERIFY_PASS');
  if (!evidence.verifyPass) throw new Error(`Fixture Verify failed (${verifyCode}); ${verifyErr.slice(0, 160)}`);

  const second = await askAndRead();
  evidence.secondApiShape = await evaluate(`window.__spec006ChatProbe.at(-1) ?? null`);
  evidence.secondResponseSha256 = digest(second);
  evidence.secondResponseCategory = classify(second);
  evidence.secondResponseHasFixtureApps = evidence.secondResponseCategory === 'EXPECTED_FIXTURE_APPS';
  evidence.secondChatStatus = chatResponses.at(-1)?.status ?? null;
  evidence.responsesMatch = first === second;
  if (evidence.firstChatStatus !== 200 || evidence.secondChatStatus !== 200 || !evidence.firstResponseHasFixtureApps || !evidence.secondResponseHasFixtureApps || !evidence.responsesMatch) throw new Error('Repeat query after reset did not return the expected fixture results identically');
  evidence.finishedAt = new Date().toISOString();
  evidence.result = 'PASS_QUERY_RESET_REPEAT';
} catch (error) {
  evidence.result = String(error?.message ?? '').startsWith('Repeat query after reset did not return the expected fixture results')
    ? 'FAIL_EXPECTED_FIXTURE_DATA_MISMATCH'
    : 'BLOCKED_OR_FAIL';
  evidence.failure = String(error?.message ?? 'Unknown failure').replace(/https?:\/\/\S+/g, '[url]').slice(0, 180);
} finally {
  if (socket?.readyState === WebSocket.OPEN) {
    try {
      evidence.logoutStatus = await evaluate(`(async()=>{const token=sessionStorage.getItem('faro.refreshToken');sessionStorage.removeItem('faro.refreshToken');if(!token)return null;const r=await fetch('/api/auth/logout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({refreshToken:token,applicationCode:'ELFARO'})});return r.status})()`);
      await cdp('Browser.close').catch(() => {});
    } catch {}
    socket.close();
  }
  if (browser && !browser.killed) browser.kill();
  await rm(profile, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 });
  evidence.cleanedIsolatedProfile = true;
  evidence.credentialsAndTokensPersisted = false;
  evidence.chatResponseStatuses = chatResponses;
  await writeFile(evidencePath, `${JSON.stringify(evidence, null, 2)}\n`, 'utf8');
  process.stdout.write(`${evidence.result}\n`);
}
