import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..', '..');
const base = 'http://localhost:4200';
const candidate = '7F820D6C8FEE39DAB55E15484F60DCC0AAB8B45CEBCF91747DF6B899C5DC3A3D';
const evidencePath = process.env.SPEC006_T056_EVIDENCE_PATH ?? path.join(here, 'TESTER-Q020-T056-fix20-angular-20261205.json');
const secretPath = path.join(root, '.secrets', 'Credenciales.env');
const edgePath = process.env.SPEC006_EDGE_PATH ?? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const profile = await mkdtemp(path.join(os.tmpdir(), 'spec006-q020-tester-fix20-'));
const debugPort = 12700 + Math.floor(Math.random() * 700);
const scenarios = [
  { id: 'known-catalog-no-agent', prompt: 'Dame las aplicaciones de SPEC006CHAT68QA_COMPANY', expectedCalls: 0 },
  { id: 'typo-role-user-retry-v5', prompt: 'Qué roles tiene el usasario qa.chat68.carlos@example.test en REVANNCHA?', expectedCalls: 1 }
];
const selectedScenarios = process.env.SPEC006_T056_ONLY_TYPO === 'YES' ? scenarios.filter((item) => item.id === 'typo-role-user-retry-v5') : scenarios;
const evidence = {
  testId: 'TEST-006-060',
  startedAt: new Date().toISOString(),
  baseUrl: base,
  target: 'Angular → proxy /api → Mantarraya DEV; QA ELFARO; synthetic queries; no fixture Load/Reset/Verify',
  candidateApiPackageSha256: candidate,
  candidateSource: 'DEV handoff fix20 package/deployment record; runtime package digest is not independently exposed by Angular',
  configuredAgentPin: 'v5 per DEV handoff; no per-request agent version telemetry observed',
  selectedCaseIds: selectedScenarios.map((item) => item.id),
  isolatedEdgeProfile: true,
  cases: [],
  secretsOrTokensPersisted: false,
  rawAnswersOrSyntheticEmailPersisted: false,
  sqlDirectlyQueried: false,
  fixtureLoadResetVerifyExecuted: false,
  storedProcedureCallsObserved: false,
  qaPassedGlobal: false,
  readyToClose: false
};
let browser;
let socket;
let commandId = 0;
const pending = new Map();

function readQaCredentials(text) {
  const lines = text.split(/\r?\n/);
  const heading = lines.findIndex((line) => line.trim() === '# Usuario ADMIN portal FARO (QA)');
  if (heading < 0) throw new Error('Authorized QA credential entry unavailable');
  const values = {};
  for (const line of lines.slice(heading + 1)) {
    const value = line.trim();
    if (value.startsWith('#')) break;
    const match = value.match(/^([^=]+)=(.*)$/);
    if (match) values[match[1].trim()] = match[2].trim().replace(/^['"]|['"]$/g, '');
  }
  if (!values.userName || !values.password || (values.applicationCode ?? 'ELFARO') !== 'ELFARO') {
    throw new Error('Authorized QA credential entry unavailable or not scoped to ELFARO');
  }
  return { userName: values.userName, password: values.password, applicationCode: 'ELFARO' };
}

function cdp(method, params = {}) {
  const id = ++commandId;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(expression) {
  const result = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error('Browser evaluation failed');
  return result.result?.value;
}

async function waitFor(check, label, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const value = await check().catch(() => false);
    if (value) return value;
    await delay(200);
  }
  throw new Error(`${label} timeout`);
}

async function installProbe() {
  await evaluate(`(() => {
    const original = window.fetch.bind(window);
    window.__t056Probe = [];
    window.fetch = async (...args) => {
      const response = await original(...args);
      const url = typeof args[0] === 'string' ? args[0] : (args[0]?.url ?? '');
      if (url.includes('/api/RAG-MarVirtual/chat')) {
        const calls = response.headers.get('X-Faro-Agent-Calls');
        const retry = response.headers.get('X-Faro-Catalog-Retry');
        try {
          const data = await response.clone().json();
          const presentation = data.presentation ?? {};
          const selectable = presentation.selectableContent ?? {};
          const groups = selectable.groups ?? [];
          const refs = [];
          const walk = (node) => {
            if (!node || typeof node !== 'object') return;
            if (node.entity && typeof node.entity === 'object') refs.push(node.entity);
            if (Array.isArray(node)) node.forEach(walk);
            else Object.values(node).forEach(walk);
          };
          walk(selectable);
          const text = JSON.stringify(data);
          const apiUsers = Array.isArray(data.users) ? data.users : [];
          window.__t056Probe.push({
            status: response.status,
            intent: data.intent ?? null,
            kind: presentation.kind ?? null,
            clarificationRequired: !!data.clarificationRequired,
            agentCalls: calls,
            catalogRetry: retry,
            appAMarker: text.includes('SPEC006CHAT68QA App A'),
            appBMarker: text.includes('SPEC006CHAT68QA App B'),
            roleMarker: text.includes('SPEC006CHAT68QA_ADMIN'),
            userMarker: text.includes('qa.chat68.carlos@example.test'),
            targetAppMarker: text.includes('REVANNCHA'),
            unrelatedAppMarker: text.includes('SPEC006CHAT68QA_HINEBA'),
            apiUserRecordCount: apiUsers.length,
            apiRoleCount: apiUsers.reduce((count, user) => count + (user.roles?.length ?? 0), 0),
            groupCount: groups.length,
            itemCount: groups.reduce((count, group) => count + (group.items?.length ?? 0), 0),
            roleReferenceCount: refs.filter((ref) => ref.entityType === 'ROLE').length,
            presentationText: (presentation.groups ?? []).flatMap(group => [group.heading, ...(group.items ?? [])]).join(' ')
          });
        } catch {
          window.__t056Probe.push({ status: response.status, parseable: false, agentCalls: calls, catalogRetry: retry });
        }
      }
      return response;
    };
    return true;
  })()`);
}

async function ask(scenario) {
  const bubbleCount = await evaluate("document.querySelectorAll('.ai-assistant-message').length");
  const probeIndex = await evaluate('window.__t056Probe.length');
  await evaluate(`(() => {
    const input = document.querySelector('[aria-label="Consulta para el asistente"]');
    if (!input) throw new Error('Chat input unavailable');
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(input, ${JSON.stringify(scenario.prompt)});
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.form.requestSubmit();
    return true;
  })()`);
  await waitFor(() => evaluate(`window.__t056Probe.length > ${probeIndex}`), `${scenario.id} API response`, 65000);
  const rendered = await waitFor(() => evaluate(`document.querySelectorAll('.ai-assistant-message').length > ${bubbleCount}`), `${scenario.id} rendered assistant response`, 5000).catch(() => false);
  const observed = await evaluate(`window.__t056Probe[${probeIndex}]`);
  const visibleText = await evaluate(`Array.from(document.querySelectorAll('.ai-assistant-message')).slice(-1)[0]?.innerText ?? ''`);
  const calls = observed.agentCalls === null || observed.agentCalls === '' ? null : Number(observed.agentCalls);
  const result = {
    id: scenario.id,
    httpStatus: observed.status ?? null,
    responseRendered: rendered,
    intent: observed.intent ?? null,
    presentationKind: observed.kind ?? null,
    agentCalls: calls,
    catalogRetry: observed.catalogRetry ?? null,
    expectedAgentCalls: scenario.expectedCalls,
    appAMarker: !!observed.appAMarker,
    appBMarker: !!observed.appBMarker,
    roleMarker: !!observed.roleMarker,
    userMarker: !!observed.userMarker,
    targetApplicationPresent: !!observed.targetAppMarker,
    unrelatedApplicationMarkerPresent: !!observed.unrelatedAppMarker,
    resultGroupCount: observed.groupCount ?? 0,
    resultItemCount: observed.itemCount ?? 0,
    roleReferenceCount: observed.roleReferenceCount ?? 0,
    visibleExpectedMarkers: scenario.id === 'known-catalog-no-agent'
      ? visibleText.includes('SPEC006CHAT68QA App A') && visibleText.includes('SPEC006CHAT68QA App B')
      : visibleText.includes('SPEC006CHAT68QA_ADMIN') && visibleText.includes('REVANNCHA') && visibleText.includes('qa.chat68.carlos@example.test'),
    apiUserRecordCount: observed.apiUserRecordCount ?? 0,
    apiRoleCount: observed.apiRoleCount ?? 0,
    pass: false
  };
  if (scenario.id === 'known-catalog-no-agent') {
    result.pass = observed.status === 200 && rendered && observed.intent === 'COMPANY_APPLICATION' && observed.kind === 'results' && calls === 0 && observed.groupCount === 1 && observed.itemCount === 2 && observed.appAMarker && observed.appBMarker && result.visibleExpectedMarkers;
  } else {
    result.pass = observed.status === 200 && rendered && observed.intent === 'ROLE_USER' && observed.kind === 'results' && calls === 1 && observed.catalogRetry === 'ACCEPTED' && observed.groupCount === 1 && observed.itemCount === 1 && observed.roleReferenceCount === 1 && observed.roleMarker && observed.userMarker && observed.targetAppMarker && !observed.unrelatedAppMarker && result.visibleExpectedMarkers;
  }
  result.verdict = result.pass ? 'PASS' : 'FAIL';
  return result;
}

try {
  const angular = await fetch(`${base}/login`);
  evidence.angularLoginRouteHttp = angular.status;
  const swagger = await fetch('http://127.0.0.1:15009/swagger/RAG-MarVirtual/swagger.json');
  evidence.swaggerHttp = swagger.status;
  evidence.chatRoutePresent = swagger.ok && (await swagger.text()).includes('/api/RAG-MarVirtual/chat');
  if (!angular.ok || swagger.status !== 200 || !evidence.chatRoutePresent) throw new Error('Angular or Mantarraya DEV chat proxy preflight failed');

  const credentials = readQaCredentials(await readFile(secretPath, 'utf8'));
  browser = spawn(edgePath, ['--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--disable-background-networking', '--remote-allow-origins=*', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  const tab = await waitFor(async () => {
    const response = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
    return response.ok ? (await response.json()).find((item) => item.type === 'page' && item.webSocketDebuggerUrl) : null;
  }, 'isolated Edge startup');
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    const pendingCall = pending.get(message.id);
    if (!pendingCall) return;
    pending.delete(message.id);
    message.error ? pendingCall.reject(new Error('CDP command failed')) : pendingCall.resolve(message.result);
  });
  await cdp('Page.enable'); await cdp('Runtime.enable');
  await cdp('Page.navigate', { url: `${base}/login` });
  await waitFor(() => evaluate(`location.origin === ${JSON.stringify(base)} && !!document.body`), 'Angular page load');
  const login = await evaluate(`(async () => {
    const response = await fetch('/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: ${JSON.stringify(JSON.stringify(credentials))} });
    const data = response.ok ? await response.json() : null;
    if (data) sessionStorage.setItem('faro.refreshToken', data.refreshToken);
    return { status: response.status, valid: !!(data && (data.accessToken || data.token) && data.refreshToken) };
  })()`);
  credentials.password = '';
  evidence.loginHttp = login.status;
  if (login.status !== 200 || !login.valid) throw new Error('Authorized QA login via DEV proxy failed');
  await cdp('Page.navigate', { url: `${base}/administracion-accesos` });
  await waitFor(() => evaluate(`location.pathname === '/administracion-accesos' && !!document.querySelector('[aria-label="Consulta para el asistente"]')`), 'protected chat route');
  await installProbe();
  for (const scenario of selectedScenarios) evidence.cases.push(await ask(scenario));
  evidence.testStatus = evidence.cases.every((item) => item.verdict === 'PASS') ? 'PASS_FOCUSED_T056_ANGULAR' : 'FAIL_FOCUSED_T056_ANGULAR';
} catch (error) {
  evidence.testStatus = 'BLOCKED_OR_FAILED';
  evidence.failure = String(error?.message ?? 'Unknown error').replace(/https?:\/\/\S+/g, '[url]').slice(0, 180);
} finally {
  if (socket?.readyState === WebSocket.OPEN) {
    try {
      evidence.logoutHttp = await evaluate(`(async () => {
        const token = sessionStorage.getItem('faro.refreshToken');
        sessionStorage.removeItem('faro.refreshToken');
        if (!token) return null;
        const response = await fetch('/api/auth/logout', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ refreshToken: token, applicationCode: 'ELFARO' }) });
        return response.status;
      })()`);
      await cdp('Browser.close').catch(() => {});
    } catch { /* sanitized cleanup */ }
    socket.close();
  }
  if (browser && !browser.killed) browser.kill();
  try { await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); evidence.isolatedProfileCleaned = true; }
  catch { evidence.isolatedProfileCleaned = false; }
  evidence.finishedAt = new Date().toISOString();
  await writeFile(evidencePath, `${JSON.stringify(evidence, null, 2)}\n`, 'utf8');
  process.stdout.write(`${evidence.testStatus}\n`);
  process.exitCode = evidence.testStatus === 'PASS_FOCUSED_T056_ANGULAR' ? 0 : 1;
}
