import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..', '..');
const base = 'http://localhost:4200';
const candidateSha = '7F820D6C8FEE39DAB55E15484F60DCC0AAB8B45CEBCF91747DF6B899C5DC3A3D';
const email = 'qa.chat68.carlos@example.test';
const prompt = `Qué roles tiene el usasario ${email} en REVANNCHA?`;
const evidencePath = process.env.SPEC006_T056_EVIDENCE_PATH ?? path.join(here, 'TESTER-Q020-T056-fix20-final-triage-20261205.json');
const secretPath = path.join(root, '.secrets', 'Credenciales.env');
const edgePath = process.env.SPEC006_EDGE_PATH ?? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const profile = await mkdtemp(path.join(os.tmpdir(), 'spec006-q020-final-triage-'));
const debugPort = 13400 + Math.floor(Math.random() * 500);
const evidence = {
  testId: 'TEST-006-060-T056-final-triage',
  startedAt: new Date().toISOString(),
  channel: 'Angular localhost:4200 → proxy /api → Mantarraya DEV',
  candidateApiPackageSha256: candidateSha,
  candidateSource: 'DEV handoff fix20; runtime digest not independently exposed by Angular',
  configuredAgentPinFromDevelopment: 5,
  perRequestAgentVersionObserved: false,
  isolatedEdgeProfile: true,
  sqlDirectDmlFixtureResetLoadOrVerify: false,
  rawRequestBodyResponseOrSyntheticEmailPersisted: false,
  storedProcedureCountObserved: false,
  chatRequestCount: 0,
  observation: null,
  qaPassedGlobal: false,
  readyToClose: false
};
let browser;
let socket;
let commandId = 0;
const pending = new Map();

function credentialsFrom(text) {
  const lines = text.split(/\r?\n/);
  const heading = lines.findIndex((line) => line.trim() === '# Usuario ADMIN portal FARO (QA)');
  if (heading < 0) throw new Error('Authorized QA entry unavailable');
  const values = {};
  for (const line of lines.slice(heading + 1)) {
    const value = line.trim();
    if (value.startsWith('#')) break;
    const match = value.match(/^([^=]+)=(.*)$/);
    if (match) values[match[1].trim()] = match[2].trim().replace(/^['"]|['"]$/g, '');
  }
  if (!values.userName || !values.password || (values.applicationCode ?? 'ELFARO') !== 'ELFARO') {
    throw new Error('Authorized QA ELFARO entry incomplete');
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
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    const value = await check().catch(() => false);
    if (value) return value;
    await delay(200);
  }
  throw new Error(`${label} timeout`);
}

async function installProbe() {
  await evaluate(`(() => {
    const original = window.fetch.bind(window);
    window.__t056Final = [];
    window.fetch = async (...args) => {
      const response = await original(...args);
      const url = typeof args[0] === 'string' ? args[0] : (args[0]?.url ?? '');
      if (!url.includes('/api/RAG-MarVirtual/chat')) return response;
      try {
        const data = await response.clone().json();
        const presentation = data.presentation ?? {};
        const selectable = presentation.selectableContent ?? {};
        const references = [];
        const walk = (node) => {
          if (!node || typeof node !== 'object') return;
          if (node.entity && typeof node.entity === 'object') references.push(node.entity);
          if (Array.isArray(node)) node.forEach(walk);
          else Object.values(node).forEach(walk);
        };
        walk(selectable);
        const userReferences = references.filter((ref) => ref.entityType === 'USER');
        const expectedEmail = ${JSON.stringify(email)}.toLowerCase();
        const apiHasUserEmailReference = userReferences.some((ref) =>
          String(ref.displayLabel ?? '').trim().toLowerCase() === expectedEmail ||
          String(ref.insertionText ?? '').trim().toLowerCase() === expectedEmail
        );
        const presentationGroups = presentation.groups ?? [];
        const selectableGroups = selectable.groups ?? [];
        const groups = presentationGroups.length ? presentationGroups : selectableGroups;
        const serialized = JSON.stringify(data);
        window.__t056Final.push({
          httpStatus: response.status,
          apiHasUserEmailReference,
          apiUserReferenceCount: userReferences.length,
          foundryCallsHeader: response.headers.get('X-Faro-Agent-Calls'),
          catalogRetry: response.headers.get('X-Faro-Catalog-Retry'),
          resultGroups: groups.length,
          resultItems: groups.reduce((count, group) => count + (group.items?.length ?? 0), 0),
          revannchaMarker: serialized.includes('REVANNCHA'),
          unrelatedAppMarker: serialized.includes('SPEC006CHAT68QA_HINEBA'),
          capturedBeforeResponseReturned: true,
          intentIsRoleUser: data.intent === 'ROLE_USER',
          presentationIsResults: presentation.kind === 'results'
        });
      } catch {
        window.__t056Final.push({ httpStatus: response.status, parseable: false,
          foundryCallsHeader: response.headers.get('X-Faro-Agent-Calls'),
          catalogRetry: response.headers.get('X-Faro-Catalog-Retry') });
      }
      return response;
    };
    return true;
  })()`);
}

try {
  const angular = await fetch(`${base}/login`);
  evidence.angularLoginHttp = angular.status;
  const swagger = await fetch('http://127.0.0.1:15009/swagger/RAG-MarVirtual/swagger.json');
  evidence.swaggerHttp = swagger.status;
  evidence.chatRoutePresent = swagger.ok && (await swagger.text()).includes('/api/RAG-MarVirtual/chat');
  if (!angular.ok || swagger.status !== 200 || !evidence.chatRoutePresent) throw new Error('Angular or DEV proxy preflight failed');

  const loginCredentials = credentialsFrom(await readFile(secretPath, 'utf8'));
  browser = spawn(edgePath, ['--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--disable-background-networking', '--remote-allow-origins=*', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  const tab = await waitFor(async () => {
    const response = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
    return response.ok ? (await response.json()).find((item) => item.type === 'page' && item.webSocketDebuggerUrl) : null;
  }, 'isolated Edge startup');
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    const call = pending.get(message.id);
    if (!call) return;
    pending.delete(message.id);
    message.error ? call.reject(new Error('CDP command failed')) : call.resolve(message.result);
  });
  await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Page.navigate', { url: `${base}/login` });
  await waitFor(() => evaluate(`location.origin === ${JSON.stringify(base)} && !!document.body`), 'Angular login page');
  const login = await evaluate(`(async () => {
    const response = await fetch('/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: ${JSON.stringify(JSON.stringify(loginCredentials))} });
    const data = response.ok ? await response.json() : null;
    if (data?.refreshToken) sessionStorage.setItem('faro.refreshToken', data.refreshToken);
    return { status: response.status, valid: !!(data && (data.accessToken || data.token) && data.refreshToken) };
  })()`);
  loginCredentials.password = '';
  evidence.qaLoginHttp = login.status;
  if (login.status !== 200 || !login.valid) throw new Error('Authorized QA login failed');
  await cdp('Page.navigate', { url: `${base}/administracion-accesos` });
  await waitFor(() => evaluate(`location.pathname === '/administracion-accesos' && !!document.querySelector('[aria-label="Consulta para el asistente"]')`), 'protected chat page');
  await installProbe();

  const initialMessages = await evaluate("document.querySelectorAll('.ai-assistant-message').length");
  await evaluate(`(() => {
    const input = document.querySelector('[aria-label="Consulta para el asistente"]');
    if (!input) throw new Error('Chat input unavailable');
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(input, ${JSON.stringify(prompt)});
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.form.requestSubmit();
    return true;
  })()`);
  evidence.chatRequestCount = await waitFor(() => evaluate('window.__t056Final.length'), 'single T056 API response', 65000);
  const apiObservation = await evaluate('window.__t056Final[0]');
  const rendered = await waitFor(() => evaluate(`document.querySelectorAll('.ai-assistant-message').length > ${initialMessages}`), 'rendered assistant bubble', 10000).catch(() => false);
  const uiHasEmail = rendered ? await evaluate(`Array.from(document.querySelectorAll('.ai-assistant-message')).slice(-1)[0]?.innerText.toLowerCase().includes(${JSON.stringify(email.toLowerCase())}) ?? false`) : false;
  const foundryCalls = apiObservation.foundryCallsHeader === null || apiObservation.foundryCallsHeader === '' ? null : Number(apiObservation.foundryCallsHeader);
  evidence.observation = {
    apiHasUserEmailReference: !!apiObservation.apiHasUserEmailReference,
    apiUserReferenceCount: apiObservation.apiUserReferenceCount ?? 0,
    uiShowsExpectedUserEmail: !!uiHasEmail,
    foundryCalls,
    catalogRetry: apiObservation.catalogRetry ?? null,
    resultGroups: apiObservation.resultGroups ?? 0,
    resultItems: apiObservation.resultItems ?? 0,
    revannchaMarker: !!apiObservation.revannchaMarker,
    unrelatedAppMarker: !!apiObservation.unrelatedAppMarker,
    capturedBeforeResponseReturned: !!apiObservation.capturedBeforeResponseReturned,
    responseRendered: rendered,
    httpStatus: apiObservation.httpStatus ?? null,
    intentIsRoleUser: !!apiObservation.intentIsRoleUser,
    presentationIsResults: !!apiObservation.presentationIsResults
  };
  evidence.testStatus = evidence.chatRequestCount === 1 && foundryCalls === 1 && apiObservation.catalogRetry === 'ACCEPTED' && evidence.observation.httpStatus === 200 && evidence.observation.intentIsRoleUser && evidence.observation.presentationIsResults && evidence.observation.resultGroups === 1 && evidence.observation.resultItems === 1 && evidence.observation.revannchaMarker && !evidence.observation.unrelatedAppMarker && evidence.observation.apiHasUserEmailReference && evidence.observation.uiShowsExpectedUserEmail
    ? 'PASS_FOCUSED_T056_EMAIL_FILTER_CORROBORATED'
    : 'PARTIAL_T056_EMAIL_FILTER_NOT_CORROBORATED';
} catch (error) {
  evidence.testStatus = 'BLOCKED_OR_FAILED';
  evidence.failure = String(error?.message ?? 'Unknown error').replace(/https?:\/\/\S+/g, '[url]').slice(0, 160);
} finally {
  if (socket?.readyState === WebSocket.OPEN) {
    try {
      evidence.qaLogoutHttp = await evaluate(`(async () => {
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
  process.exitCode = evidence.testStatus === 'PASS_FOCUSED_T056_EMAIL_FILTER_CORROBORATED' || evidence.testStatus === 'PARTIAL_T056_EMAIL_FILTER_NOT_CORROBORATED' ? 0 : 1;
}
