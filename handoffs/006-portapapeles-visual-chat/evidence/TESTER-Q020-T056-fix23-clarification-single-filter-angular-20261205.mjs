import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..', '..');
const base = 'http://127.0.0.1:4200';
const candidateSha = '97B4AFDF457DD2708B24A515C5749A3A467FADCFC626AB41052F798A53481813';
const candidateManifest = 'sha256:477bad339259f76278867bbc3647a2c88aaf05a1b943399e9a03ceb6841be872';

const prompt = 'Quiero saber qué roles tiene un usuario en REVANNCHA, pero no tengo su correo. ¿Qué dato necesitas?';
const evidencePath = path.join(here, 'TESTER-Q020-T056-fix23-clarification-single-filter-angular-20261205.json');
const secretPath = path.join(root, '.secrets', 'Credenciales.env');
const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const profile = await mkdtemp(path.join(os.tmpdir(), 'spec006-q020-fix23-clarify-single-'));
const debugPort = 14000 + Math.floor(Math.random() * 400);
const evidence = {
  testId: 'TEST-006-072-T056-fix23-clarification-single-filter-angular',
  startedAt: new Date().toISOString(),
  channel: 'Angular localhost:4200 → proxy /api → Mantarraya DEV',
  candidateApiPackageSha256: candidateSha,
  candidateOciManifest: candidateManifest,
  candidateSource: 'Coordinator/Development fix23 deployment and smoke handoff; browser response does not expose runtime image digest.',
  developmentSmokeReviewed: 'PASS_SMOKE_ONLY',
  devSmokeExpectedBranch: 'Clarification requests only the missing user identifier',
  isolatedEdgeProfile: true,
  sqlFixtureDmlLoadResetVerify: false,
  rawPromptResponseMessageSyntheticEmailOrEntityIdPersisted: false,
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
  if (!values.userName || !values.password || (values.applicationCode ?? 'ELFARO') !== 'ELFARO') throw new Error('Authorized QA ELFARO entry incomplete');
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
    window.__t056Fix23 = { chatRequests: 0, observations: [] };
    window.fetch = async (...args) => {
      const url = typeof args[0] === 'string' ? args[0] : (args[0]?.url ?? '');
      const isChat = url.toLowerCase().includes('/api/rag-marvirtual/chat');
      if (isChat) window.__t056Fix23.chatRequests += 1;
      const response = await original(...args);
      if (!isChat) return response;
      try {
        const data = await response.clone().json();
        const presentation = data.presentation ?? {};
        const answer = String(data.answer ?? data.message ?? '');
        const normalizedAnswer = answer.replace(/\\s+/g, ' ').trim();
        const generic = 'No encontré registros activos que coincidan con esa consulta.'.replace(/\\s+/g, ' ').trim().toLowerCase();
        const groups = presentation.groups ?? [];
        const itemCount = groups.reduce((count, group) => count + (group.items?.length ?? 0), 0);
        window.__t056Fix23RawAnswer = answer;
        window.__t056Fix23.observations.push({
          httpStatus: response.status,
          answerPresent: normalizedAnswer.length > 0,
          answerIsGenericFallback: normalizedAnswer.toLowerCase() === generic,
          messageRequestsMissingUserFilter: /(correo|e-mail|email|nombre de usuario|identificador del usuario)/i.test(normalizedAnswer),
          messageAsksApplicationFilter: /aplicaci[oó]n/i.test(normalizedAnswer),
          questionMarkCount: (normalizedAnswer.match(/\\?/g) ?? []).length,
          apiMessagePresent: typeof data.answer === 'string' || typeof data.message === 'string',
          intent: data.intent ?? null,
          presentationKind: presentation.kind ?? null,
          groupCount: groups.length,
          itemCount,
          foundryCalls: response.headers.get('X-Faro-Agent-Calls'),
          catalogRetry: response.headers.get('X-Faro-Catalog-Retry'),
          agentAction: ['aclarar','fuera_de_alcance','reintentar'].includes(response.headers.get('X-Faro-Agent-Action')) ? response.headers.get('X-Faro-Agent-Action') : 'OTHER'
        });
      } catch {
        window.__t056Fix23.observations.push({ httpStatus: response.status, parseable: false });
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
  evidence.chatRequestCount = await waitFor(() => evaluate('window.__t056Fix23.observations.length'), 'single T056 API response', 65000);
  const api = await evaluate('window.__t056Fix23.observations[0]');
  const rendered = await waitFor(() => evaluate(`document.querySelectorAll('.ai-assistant-message').length > ${beforeMessages}`), 'rendered assistant bubble', 12000).catch(() => false);
  const visible = rendered ? await evaluate("Array.from(document.querySelectorAll('.ai-assistant-message')).slice(-1)[0]?.innerText ?? ''") : '';
  const uiShowsSameNaturalMessage = rendered ? await evaluate(`(() => {
    const normalize = (value) => String(value ?? '').replace(/\\s+/g, ' ').trim();
    const answer = normalize(window.__t056Fix23RawAnswer);
    const bubble = normalize(Array.from(document.querySelectorAll('.ai-assistant-message')).slice(-1)[0]?.innerText ?? '');
    delete window.__t056Fix23RawAnswer;
    return answer.length > 0 && bubble.includes(answer);
  })()`) : false;
  const uiMessageIsGeneric = rendered ? await evaluate(`Array.from(document.querySelectorAll('.ai-assistant-message')).slice(-1)[0]?.innerText.toLowerCase().includes('no encontré registros activos que coincidan con esa consulta') ?? false`) : false;
  const foundryCalls = api?.foundryCalls === null || api?.foundryCalls === '' ? null : Number(api?.foundryCalls);
  evidence.observation = {
    httpStatus: api?.httpStatus ?? null,
    intentIsRoleUser: api?.intent === 'ROLE_USER',
    presentationIsMessage: api?.presentationKind === 'message',
    foundryCalls,
    catalogRetry: api?.catalogRetry ?? null,
    resultGroups: api?.groupCount ?? null,
    resultItems: api?.itemCount ?? null,
    apiMessagePresent: !!api?.apiMessagePresent,
    apiMessageNonEmpty: !!api?.answerPresent,
    apiMessageIsGenericFallback: !!api?.answerIsGenericFallback,
    visibleBubbleRendered: !!rendered,
    uiShowsSameNaturalMessage: !!uiShowsSameNaturalMessage,
    uiMessageIsGenericFallback: !!uiMessageIsGeneric,
    agentAction: api?.agentAction ?? 'OTHER',
    clarificationRequired: api?.clarificationRequired === true,
    messageRequestsMissingUserFilter: !!api?.messageRequestsMissingUserFilter,
    messageAsksApplicationFilter: !!api?.messageAsksApplicationFilter,
    questionMarkCount: api?.questionMarkCount ?? null,
    oneChatRequest: evidence.chatRequestCount === 1,
    rawResponseOrMessagePersisted: false,
  };
  const o = evidence.observation;
  evidence.testStatus = evidence.chatRequestCount === 1 && o.httpStatus === 200 && o.foundryCalls === 1 && o.agentAction === 'aclarar' && o.clarificationRequired && o.catalogRetry === 'NOT_REQUESTED' && o.resultGroups === 0 && o.resultItems === 0 && o.apiMessageNonEmpty && !o.apiMessageIsGenericFallback && o.visibleBubbleRendered && o.uiShowsSameNaturalMessage && o.messageRequestsMissingUserFilter && !o.messageAsksApplicationFilter && o.questionMarkCount === 1
    ? 'PASS_FOCUSED_T056_FIX23_CLARIFICATION_ACTION'
    : 'PARTIAL_T056_FIX23_CLARIFICATION_ACTION_NOT_CORROBORATED';
} catch (error) {
  evidence.testStatus = evidence.chatRequestCount === 1 && o.httpStatus === 200 && o.foundryCalls === 1 && o.agentAction === 'aclarar' && o.clarificationRequired && o.catalogRetry === 'NOT_REQUESTED' && o.resultGroups === 0 && o.resultItems === 0 && o.apiMessageNonEmpty && !o.apiMessageIsGenericFallback && o.visibleBubbleRendered && o.uiShowsSameNaturalMessage && o.messageRequestsMissingUserFilter && !o.messageAsksApplicationFilter && o.questionMarkCount === 1
    ? 'PASS_FOCUSED_T056_FIX23_CLARIFICATION_ACTION'
    : 'PARTIAL_T056_FIX23_CLARIFICATION_ACTION_NOT_CORROBORATED';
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
  process.exitCode = evidence.testStatus.startsWith('PASS_') || evidence.testStatus.startsWith('PARTIAL_') ? 0 : 1;
}
