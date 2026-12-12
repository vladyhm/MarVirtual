import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..', '..');
const base = 'http://127.0.0.1:4200';
const expectedCandidate = '64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7';
const expectedManifest = 'sha256:7c886b239a74e4833aa574f875243d71dbdc7b785ccc5d77efb6d580a9584622';
const candidatePackagePath = 'D:\\Proyectos\\API_dev\\staging\\SPEC006-case49-fix29-clean2-20261205.tar.gz';
const pinnedAgentVersion = 5;
const email = 'qa.chat68.carlos@example.test';
const prompt = `Qué roles tiene el usasario ${email} en REVANNCHA?`;
const evidencePath = path.join(here, 'TESTER-Q020-T056-fix29-structured-angular-20261205.json');
const secretPath = path.join(root, '.secrets', 'Credenciales.env');
const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const profile = await mkdtemp(path.join(os.tmpdir(), 'spec006-q020-fix29-'));
const debugPort = 13900 + Math.floor(Math.random() * 500);
const evidence = {
  testId: 'TEST-006-T056-fix29-ROLE_USER-structured-angular-focal',
  startedAt: new Date().toISOString(),
  channel: 'Angular localhost:4200 → proxy /api → Mantarraya DEV',
  candidateApiPackageSha256: expectedCandidate,
  candidateOciManifestList: expectedManifest,
  pinnedAgent: 'faro-control-accesos',
  pinnedAgentVersion,
  candidateSource: 'Development deployment handoff and smoke evidence; Angular does not expose runtime image digest per request',
  developmentApiSmokeReviewed: 'PASS_SMOKE_ONLY',
  agentVersionPinSource: 'fix29 package code and prior T056 v5 preflight; no runtime version header',
  isolatedEdgeProfile: true,
  sqlFixtureDmlLoadResetOrVerify: false,
  rawRequestResponseEmailOrEntityIdPersisted: false,
  chatRequestCount: 0,
  observation: null,
  qaPassedGlobal: false,
  readyToClose: false,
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
    window.__t056Fix29 = { chatRequests: 0, responses: [] };
    window.fetch = async (...args) => {
      const url = typeof args[0] === 'string' ? args[0] : (args[0]?.url ?? '');
      const isChat = url.includes('/api/RAG-MarVirtual/chat');
      if (isChat) window.__t056Fix29.chatRequests += 1;
      const response = await original(...args);
      if (!isChat) return response;
      try {
        const data = await response.clone().json();
        const presentation = data.presentation ?? {};
        const selectable = presentation.selectableContent ?? {};
        const answerText = String(data.answer ?? '');
        const references = [];
        const walk = (node) => {
          if (!node || typeof node !== 'object') return;
          if (node.entity && typeof node.entity === 'object') references.push(node.entity);
          if (Array.isArray(node)) node.forEach(walk);
          else Object.values(node).forEach(walk);
        };
        walk(selectable);
        const roles = references.filter((ref) => ref.entityType === 'ROLE');
        const structuredRoleText = roles.map((ref) => String(ref.displayLabel ?? '') + ' ' + String(ref.insertionText ?? '')).join(' ');
        const serializedData = JSON.stringify(data);
        const expectedRoleSetExact = roles.length === 1 && /\\bSPEC006CHAT68QA_ADMIN\\b/.test(structuredRoleText);
        const structuredRoleApplicationExact = roles.length === 1 && /REVANNCHA/i.test(serializedData) && !/SPEC006CHAT68QA_HINEBA/i.test(serializedData);
        const expectedEmail = ${JSON.stringify(email)}.toLowerCase();
        const users = references.filter((ref) => ref.entityType === 'USER');
        const user = users.find((ref) => String(ref.displayLabel ?? '').trim().toLowerCase() === expectedEmail ||
          String(ref.insertionText ?? '').trim().toLowerCase() === expectedEmail) ?? users[0] ?? null;
        const groups = presentation.groups ?? selectable.groups ?? [];
        window.__t056Fix29.responses.push({
          status: response.status,
          expectedRoleSetExact,
          roleReferenceCount: roles.length,
          structuredRoleApplicationExact,
          userReferenceCount: users.length,
          userReferencePresent: !!user,
          userReferenceEmailOnly: !!user && String(user.displayLabel ?? '').trim() === ${JSON.stringify(email)} && String(user.insertionText ?? '').trim() === ${JSON.stringify(email)},
          userEntityType: user?.entityType ?? null,
          userEntityId: user?.entityId ?? null,
          groupCount: groups.length,
          itemCount: groups.reduce((n, group) => n + (group.items?.length ?? 0), 0),
          intent: data.intent ?? null,
          presentationKind: presentation.kind ?? null,
          foundryCalls: response.headers.get('X-Faro-Agent-Calls'),
          catalogRetry: response.headers.get('X-Faro-Catalog-Retry'),
          revannchaMarker: JSON.stringify(data).includes('REVANNCHA'),
          unrelatedAppMarker: JSON.stringify(data).includes('SPEC006CHAT68QA_HINEBA')
        });
      } catch {
        window.__t056Fix29.responses.push({ status: response.status, parseable: false });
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
  if (!angular.ok || swagger.status !== 200 || !evidence.chatRoutePresent) throw new Error('Angular or DEV API preflight failed');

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

  const beforeMessages = await evaluate("document.querySelectorAll('.ai-assistant-message').length");
  await evaluate(`(() => {
    const input = document.querySelector('[aria-label="Consulta para el asistente"]');
    if (!input) throw new Error('Chat input unavailable');
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(input, ${JSON.stringify(prompt)});
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.form.requestSubmit();
    return true;
  })()`);
  evidence.chatRequestCount = await waitFor(() => evaluate('window.__t056Fix29.responses.length'), 'single T056 API response', 65000);
  const api = await evaluate('window.__t056Fix29.responses[0]');
  const bubbleReady = await waitFor(() => evaluate(`document.querySelectorAll('.ai-assistant-message').length > ${beforeMessages}`), 'rendered assistant bubble', 12000).catch(() => false);
  let visibleTextBefore = null;
  let selection = { clicked: false, badgeReady: false, badgeEmailOnly: false, badgeTypeAndIdPreserved: false, insertionEmailOnly: false, visibleAnswerUnchanged: false, chatRequestCountAfterActions: null };
  if (bubbleReady && api?.userReferencePresent && typeof api.userEntityId === 'string' && api.userEntityId.length > 0) {
    visibleTextBefore = await evaluate("Array.from(document.querySelectorAll('.ai-assistant-message')).slice(-1)[0]?.innerText ?? null");
    selection.clicked = await evaluate(`(() => {
      const node = Array.from(document.querySelectorAll('[data-selectable-entity="USER"]'))
        .find((candidate) => candidate.getAttribute('data-entity-id') === ${JSON.stringify(api.userEntityId)});
      if (!node) return false;
      node.click();
      return true;
    })()`);
    if (selection.clicked) {
      const badge = await waitFor(() => evaluate(`(() => {
        const node = document.querySelector('[data-clipboard-box="USER"]');
        if (!node) return null;
        return {
          text: node.innerText.trim(),
          idMatches: node.getAttribute('data-entity-id') === ${JSON.stringify(api.userEntityId)},
          ariaMatches: node.getAttribute('aria-label') === 'Insertar ' + ${JSON.stringify(email)} + ' en la consulta'
        };
      })()`), 'USER badge render', 10000).catch(() => null);
      selection.badgeReady = !!badge;
      selection.badgeEmailOnly = badge?.text === email;
      selection.badgeTypeAndIdPreserved = !!badge?.idMatches && !!badge?.ariaMatches;
      if (badge) {
        await evaluate(`(() => document.querySelector('[data-clipboard-box="USER"]')?.click())()`);
        selection.insertionEmailOnly = await waitFor(() => evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]')?.value === ${JSON.stringify(email)}`), 'email-only insertion', 5000).catch(() => false);
        selection.visibleAnswerUnchanged = await evaluate(`(Array.from(document.querySelectorAll('.ai-assistant-message')).slice(-1)[0]?.innerText ?? null) === ${JSON.stringify(visibleTextBefore)}`);
        await delay(500);
        selection.chatRequestCountAfterActions = await evaluate('window.__t056Fix29.chatRequests');
      }
    }
  }
  const foundryCalls = api?.foundryCalls === null || api?.foundryCalls === '' ? null : Number(api?.foundryCalls);
  evidence.observation = {
    httpStatus: api?.status ?? null,
    intentIsRoleUser: api?.intent === 'ROLE_USER',
    expectedRoleSetExact: api?.expectedRoleSetExact === true,
    structuredRoleReferenceCount: api?.roleReferenceCount ?? 0,
    structuredRoleApplicationExact: api?.structuredRoleApplicationExact === true,
    presentationIsResults: api?.presentationKind === 'results',
    foundryCalls,
    catalogRetry: api?.catalogRetry ?? null,
    resultGroups: api?.groupCount ?? 0,
    resultItems: api?.itemCount ?? 0,
    revannchaMarker: !!api?.revannchaMarker,
    unrelatedAppMarker: !!api?.unrelatedAppMarker,
    apiUserReferenceCount: api?.userReferenceCount ?? 0,
    apiUserReferencePresent: !!api?.userReferencePresent,
    apiUserEmailOnly: !!api?.userReferenceEmailOnly,
    apiUserEntityTypePreserved: api?.userEntityType === 'USER',
    uiShowsExpectedUserEmail: !!selection.badgeEmailOnly,
    uiUserTypeAndIdPreserved: !!selection.badgeTypeAndIdPreserved,
    responseBubbleRendered: !!bubbleReady,
    responseTextUnchangedAfterSelectionAndInsert: !!selection.visibleAnswerUnchanged,
    insertionIsExpectedEmailOnly: !!selection.insertionEmailOnly,
    referenceClickSucceeded: !!selection.clicked,
    chatRequestsAfterSelectionAndInsert: selection.chatRequestCountAfterActions,
    selectionAndInsertSentNoChatRequest: selection.chatRequestCountAfterActions === 1,
    chatRequestsForScenario: evidence.chatRequestCount,
    candidateDeclared: expectedCandidate,
    manifestDeclared: expectedManifest,
    candidateVisibleInResponse: false,
  };
  const o = evidence.observation;
  evidence.testStatus = evidence.chatRequestCount === 1 && o.httpStatus === 200 && o.intentIsRoleUser && o.expectedRoleSetExact && o.structuredRoleReferenceCount === 1 && o.structuredRoleApplicationExact && o.presentationIsResults && o.foundryCalls === 1 && o.catalogRetry === 'ACCEPTED' && o.resultGroups === 1 && o.resultItems === 1 && o.revannchaMarker && !o.unrelatedAppMarker && o.apiUserReferenceCount === 1 && o.apiUserReferencePresent && o.apiUserEmailOnly && o.apiUserEntityTypePreserved && o.uiShowsExpectedUserEmail && o.uiUserTypeAndIdPreserved && o.responseBubbleRendered && o.responseTextUnchangedAfterSelectionAndInsert && o.insertionIsExpectedEmailOnly && o.referenceClickSucceeded && o.selectionAndInsertSentNoChatRequest
    ? 'PASS_FOCUSED_T056_FIX29'
    : 'PARTIAL_T056_FIX29_FOCAL';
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
  process.exitCode = evidence.testStatus === 'PASS_FOCUSED_T056_FIX29' || evidence.testStatus === 'PARTIAL_T056_FIX29_FOCAL' ? 0 : 1;
}




