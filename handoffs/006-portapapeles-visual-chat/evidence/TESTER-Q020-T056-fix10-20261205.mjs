import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..', '..');
const base = process.env.SPEC006_BASE_URL ?? 'http://localhost:4200';
const secretPath = path.join(root, '.secrets', 'Credenciales.env');
const fixtureScript = path.join(root, 'specs', '006-portapapeles-visual-chat', 'tests', 'Invoke-Spec006DevFixture.ps1');
const evidencePath = process.env.SPEC006_EVIDENCE_PATH ?? path.join(here, 'TESTER-Q020-DEV-20261203.json');
const edgePath = process.env.SPEC006_EDGE_PATH ?? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const profile = await mkdtemp(path.join(os.tmpdir(), 'spec006-q020-tester-'));
const debugPort = 11800 + Math.floor(Math.random() * 900);

const scenarios = [
  {
    id: 'direct-catalog-no-agent',
    scope: 'direct',
    prompt: 'Dame las aplicaciones de SPEC006CHAT68QA_COMPANY',
    calls: 0,
    expected: (item) => item.status === 200 && item.intent === 'COMPANY_APPLICATION' && item.appsMarker,
    required: true
  },
  {
    id: 'agent-reformulation-catalog-result',
    scope: 'agent',
    prompt: 'Dame las aplicasiones de la compañia SPEC006CHAT68QA_COMPANY',
    calls: 1,
    expected: (item) => item.status === 200 && item.intent === 'COMPANY_APPLICATION' && item.presentationKind === 'results' && item.appsMarker,
    required: true
  },
  {
    id: 'agent-clarification',
    scope: 'agent',
    prompt: '¿Qué roles tiene?',
    calls: 1,
    expected: (item) => item.status === 200 && item.presentationKind === 'clarification',
    required: false
  },
  {
    id: 'agent-out-of-scope',
    scope: 'agent',
    prompt: '¿Cuál es la capital de Francia?',
    calls: 1,
    expected: (item) => item.status === 200 && item.presentationKind === 'message',
    required: false
  },
  {
    id: 'known-deterministic-regression-no-agent',
    scope: 'direct',
    prompt: 'Qué roles tiene qa.chat68.carlos@example.test en REVANNCHA',
    calls: 0,
    expected: (item) => item.status === 200 && item.intent === 'ROLE_USER' && item.roleMarker && item.targetUserMarker && item.applicationMarker,
    required: true
  },
  {
    id: 'valid-deterministic-zero-rows-no-agent',
    scope: 'direct',
    prompt: 'Qué roles tiene qa.chat68.carlos@example.test en HINEBA',
    calls: 0,
    expected: (item) => item.status === 200 && item.intent === 'ROLE_USER' && item.emptyResult,
    required: true
  }
];

const runMode = process.env.SPEC006_T056_MODE ?? 'FULL';
const selectedScenarios = runMode === 'DIRECT_ONLY_INVESTIGATION'
  ? scenarios.filter((scenario) => scenario.scope === 'direct')
  : runMode === 'FOCUSED_INVESTIGATION'
    ? scenarios.filter((scenario) => ['direct-catalog-no-agent', 'agent-reformulation-catalog-result'].includes(scenario.id))
    : scenarios;

const evidence = {
  startedAt: new Date().toISOString(),
  baseUrl: base,
  target: runMode === 'DIRECT_ONLY_INVESTIGATION'
    ? 'Angular → proxy Mantarraya DEV r3 (Coordinator-reported) → MarVirtualDb_Dev; Foundry scenarios excluded'
    : runMode === 'FOCUSED_INVESTIGATION'
      ? 'Angular → proxy Mantarraya DEV r4 (Coordinator-reported) → MarVirtualDb_Dev; direct plus one agent-backup case'
      : 'Angular → proxy Mantarraya DEV → API Q020 → MarVirtualDb_Dev / Foundry agent',
  candidate: null,
  suiteMode: runMode,
  isolatedEdgeProfile: true,
  syntheticFixturePrefix: 'SPEC006CHAT68QA',
  testStatus: 'PREPARED_NOT_EXECUTED',
  agentCallsHeader: 'X-Faro-Agent-Calls',
  agentVersionObservedFromBrowser: false,
  storedProcedureCountObservedFromBrowser: false,
  cases: []
};

let browser;
let socket;
let id = 0;
const pending = new Map();
const chatObservations = [];

function readQaCredentials(text) {
  const lines = text.split(/\r?\n/);
  const heading = lines.findIndex((line) => line.trim() === '# Usuario ADMIN portal FARO (QA)');
  if (heading < 0) throw new Error('QA secret entry unavailable');
  const values = {};
  for (const line of lines.slice(heading + 1)) {
    const value = line.trim();
    if (value.startsWith('#')) break;
    const match = value.match(/^([^=]+)=(.*)$/);
    if (match) values[match[1].trim()] = match[2].trim().replace(/^['"]|['"]$/g, '');
  }
  if (!values.userName || !values.password || (values.applicationCode ?? 'ELFARO') !== 'ELFARO') {
    throw new Error('Authorized QA secret entry unavailable or not scoped to ELFARO');
  }
  return { userName: values.userName, password: values.password, applicationCode: 'ELFARO' };
}

function cdp(method, params = {}) {
  const commandId = ++id;
  return new Promise((resolve, reject) => {
    pending.set(commandId, { resolve, reject });
    socket.send(JSON.stringify({ id: commandId, method, params }));
  });
}

async function evaluate(expression) {
  const result = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error('Angular browser evaluation failed');
  return result.result?.value;
}

async function waitFor(check, label, timeoutMs = 40000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const result = await check().catch(() => false);
    if (result) return result;
    await delay(250);
  }
  throw new Error(`${label} timeout`);
}

async function runFixture(action) {
  const child = spawn('pwsh.exe', ['-NoProfile', '-File', fixtureScript, '-Action', action], {
    cwd: root, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe']
  });
  let stdout = '';
  let stderr = '';
  child.stdout.on('data', (chunk) => { stdout += chunk.toString(); });
  child.stderr.on('data', (chunk) => { stderr += chunk.toString(); });
  const code = await new Promise((resolve) => child.once('close', resolve));
  const marker = action.toUpperCase() === 'VERIFY' ? 'VERIFY_PASS' : 'RESET_PASS';
  stdout = stdout.slice(-2000);
  stderr = stderr.replace(/(password|token|secret)[^\r\n]*/gi, '[redacted]').slice(0, 240);
  if (code !== 0 || !stdout.includes(marker)) throw new Error(`Fixture ${action} failed (${code}); ${stderr}`);
  return true;
}

async function installProbe() {
  await evaluate(`(() => {
    const original=window.fetch.bind(window); window.__q020Probe=[];
    window.fetch=async (...args)=>{
      const response=await original(...args);
      const url=typeof args[0]==='string'?args[0]:args[0]?.url??'';
      if(url.includes('/api/RAG-MarVirtual/chat')){
        try {
          const data=await response.clone().json();
          const serialized=JSON.stringify(data);
          const answer=data.answer??'';
          window.__q020Probe.push({
            status:response.status,
            intent:data.intent??null,
            presentationKind:data.presentation?.kind??null,
            agentCallsHeader:response.headers.get('X-Faro-Agent-Calls'),
            identityErrorCode:(new RegExp('^AADSTS[0-9]{6}$').test(response.headers.get('X-Faro-Identity-Error')??'')?response.headers.get('X-Faro-Identity-Error'):(response.headers.get('X-Faro-Identity-Error')?'UNRECOGNIZED_REDACTED':null)),
            roleMarker:serialized.includes('SPEC006CHAT68QA_ADMIN'),
            appsMarker:serialized.includes('SPEC006CHAT68QA App A')&&serialized.includes('SPEC006CHAT68QA App B'),
            targetUserMarker:serialized.includes('SPEC006CHAT68QA_CARLOS'),
            applicationMarker:serialized.includes('REVANNCHA'),
            emptyResult:/no encontr[eé] registros activos/i.test(answer),
            answerSha256:await crypto.subtle.digest('SHA-256',new TextEncoder().encode(answer)).then(buffer=>Array.from(new Uint8Array(buffer)).map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase())
          });
        } catch { window.__q020Probe.push({status:response.status,parseable:false,agentCallsHeader:response.headers.get('X-Faro-Agent-Calls'),identityErrorCode:(new RegExp('^AADSTS[0-9]{6}$').test(response.headers.get('X-Faro-Identity-Error')??'')?response.headers.get('X-Faro-Identity-Error'):(response.headers.get('X-Faro-Identity-Error')?'UNRECOGNIZED_REDACTED':null))}); }
      }
      return response;
    };
    return true;
  })()`);
}

async function ask(scenario) {
  const before = await evaluate("document.querySelectorAll('.ai-assistant-message').length");
  const probeBefore = await evaluate('window.__q020Probe?.length ?? 0');
  await evaluate(`(() => {
    const input=document.querySelector('[aria-label="Consulta para el asistente"]');
    if(!input) throw new Error('chat input unavailable');
    const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;
    setter.call(input,${JSON.stringify(scenario.prompt)});
    input.dispatchEvent(new Event('input',{bubbles:true})); input.form.requestSubmit(); return true;
  })()`);
  await waitFor(() => evaluate(`(window.__q020Probe?.length ?? 0) > ${probeBefore}`), `${scenario.id} HTTP response`);
  const assistantBubbleRendered = await waitFor(
    () => evaluate(`document.querySelectorAll('.ai-assistant-message').length > ${before}`),
    `${scenario.id} assistant bubble`, 2500
  ).catch(() => false);
  const observation = await evaluate(`window.__q020Probe?.[${probeBefore}] ?? null`);
  const item = {
    id: scenario.id,
    assistantBubbleRendered,
    status: observation?.status ?? null,
    intent: observation?.intent ?? null,
    presentationKind: observation?.presentationKind ?? null,
    agentCallsHeader: observation?.agentCallsHeader ?? null,
    identityErrorCode: observation?.identityErrorCode ?? null,
    expectedAgentCalls: scenario.calls,
    roleMarker: !!observation?.roleMarker,
    appsMarker: !!observation?.appsMarker,
    targetUserMarker: !!observation?.targetUserMarker,
    applicationMarker: !!observation?.applicationMarker,
    emptyResult: !!observation?.emptyResult,
    answerSha256: observation?.answerSha256 ?? null,
    expectedResult: !!observation && scenario.expected(observation)
  };
  item.observedAgentCalls = item.agentCallsHeader === null || item.agentCallsHeader === '' ? null : Number(item.agentCallsHeader);
  item.callCountMatches = item.observedAgentCalls === scenario.calls;
  item.result = item.expectedResult && item.callCountMatches ? 'PASS' : scenario.required ? 'FAIL' : 'NOT_EXERCISED_OR_FAIL';
  if (item.observedAgentCalls !== null && !Number.isInteger(item.observedAgentCalls)) item.result = 'BLOCKED_INVALID_CALL_COUNT_HEADER';
  if (item.agentCallsHeader === null || item.agentCallsHeader === '') item.result = 'BLOCKED_CALL_COUNT_HEADER_UNAVAILABLE';
  chatObservations.push(item);
  return item;
}

try {
  evidence.candidate = process.env.SPEC006_CANDIDATE ?? null;
  if (!evidence.candidate) throw new Error('Coordinator must provide the candidate package SHA-256 before execution');
  if (!/^[A-Fa-f0-9]{64}$/.test(evidence.candidate)) {
    throw new Error('SPEC006_CANDIDATE must be a 64-character package SHA-256');
  }
  if (runMode === 'DIRECT_ONLY_INVESTIGATION') {
    const expectedR3 = '6FEB3CA47326D540359A3284C73C526127D63D1775A4425F5DFA3D7EB8809CD1';
    if (evidence.candidate.toUpperCase() !== expectedR3) throw new Error('Direct-only investigation is scoped to Coordinator-reported r3 SHA only');
    evidence.candidateStatus = 'ACTIVE_R3_REPORTED_BY_COORDINATOR_NOT_INDEPENDENTLY_ATTESTED';
  } else if (runMode === 'FOCUSED_INVESTIGATION') {
    const expectedR4 = 'FF4030A759564A76036DAF5E46E8DD28BE46F93C7FE1BF1809F72C354380E02A';
    if (evidence.candidate.toUpperCase() !== expectedR4) throw new Error('Focused investigation is scoped to Coordinator-reported r4 SHA only');
    evidence.candidateStatus = 'ACTIVE_R4_REPORTED_BY_COORDINATOR_NOT_T055_READY';
    evidence.t055ReadyClaimed = false;
  } else if (process.env.SPEC006_T055_READY !== 'YES') {
    throw new Error('Coordinator T055 PASS handoff required for full integration mode');
  }
  evidence.fixtureInitialVerified = await runFixture('Verify');
  const swagger = await fetch('http://127.0.0.1:15009/swagger/RAG-MarVirtual/swagger.json');
  evidence.swaggerStatus = swagger.status;
  const swaggerText = swagger.ok ? await swagger.text() : '';
  evidence.chatRoutePresent = swaggerText.includes('/api/RAG-MarVirtual/chat');
  if (swagger.status !== 200 || !evidence.chatRoutePresent) throw new Error('T055 DEV candidate Swagger/chat route unavailable');

  const secretText = await readFile(secretPath, 'utf8');
  const credentials = readQaCredentials(secretText);
  browser = spawn(edgePath, ['--headless=new','--no-first-run','--no-default-browser-check','--disable-gpu','--disable-background-networking','--remote-allow-origins=*',`--remote-debugging-port=${debugPort}`,`--user-data-dir=${profile}`,'about:blank'], { windowsHide: true, stdio: 'ignore' });
  const tab = await waitFor(async () => {
    const response = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
    return response.ok ? (await response.json()).find((item) => item.type === 'page' && item.webSocketDebuggerUrl) : null;
  }, 'isolated Edge startup');
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener('open',resolve,{once:true}); socket.addEventListener('error',reject,{once:true}); });
  socket.addEventListener('message', ({data}) => {
    const message=JSON.parse(data); const item=pending.get(message.id); if(!item)return; pending.delete(message.id);
    message.error ? item.reject(new Error('CDP command failed')) : item.resolve(message.result);
  });
  await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Page.navigate',{url:`${base}/login`});
  await waitFor(() => evaluate(`location.origin===${JSON.stringify(base)}&&!!document.body`), 'Angular login');
  const login = await evaluate(`(async()=>{
    const r=await fetch('/api/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(${JSON.stringify(credentials)})});
    const d=r.ok?await r.json():null; if(d)sessionStorage.setItem('faro.refreshToken',d.refreshToken);
    return {status:r.status,valid:!!(d&&(d.accessToken||d.token)&&d.refreshToken)};
  })()`);
  credentials.password = '';
  evidence.loginStatus = login.status;
  if(login.status!==200||!login.valid) throw new Error('QA login failed through the DEV proxy');
  await cdp('Page.navigate',{url:`${base}/administracion-accesos`});
  await waitFor(() => evaluate(`location.pathname==='/administracion-accesos'&&!!document.querySelector('[aria-label="Consulta para el asistente"]')`), 'protected chat route');
  await installProbe();

  for (const scenario of selectedScenarios) {
    await runFixture('Reset'); await runFixture('Verify');
    const item = await ask(scenario);
    evidence.cases.push(item);
  }

  evidence.fixtureFinalReset = await runFixture('Reset');
  evidence.fixtureFinalVerified = await runFixture('Verify');
  const allPass = evidence.cases.every((item) => item.result === 'PASS');
  evidence.testStatus = allPass
    ? (runMode === 'DIRECT_ONLY_INVESTIGATION' ? 'PASS_LIMITED_DIRECT_ONLY' : runMode === 'FOCUSED_INVESTIGATION' ? 'PASS_LIMITED_FOCUSED' : 'PASS')
    : runMode === 'FOCUSED_INVESTIGATION' ? 'FAIL_LIMITED_FOCUSED' : 'PARTIAL_REQUIRES_REVIEW';
} catch (error) {
  evidence.testStatus = 'BLOCKED_OR_FAILED';
  evidence.failure = String(error?.message ?? 'Unknown failure').replace(/https?:\/\/\S+/g,'[url]').slice(0,180);
} finally {
  if (socket?.readyState === WebSocket.OPEN) {
    try {
      evidence.logoutStatus = await evaluate(`(async()=>{
        const token=sessionStorage.getItem('faro.refreshToken'); sessionStorage.removeItem('faro.refreshToken');
        if(!token)return null;
        const r=await fetch('/api/auth/logout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({refreshToken:token,applicationCode:'ELFARO'})});
        return r.status;
      })()`);
      await cdp('Browser.close').catch(()=>{});
    } catch { /* sanitized cleanup */ }
    socket.close();
  }
  if (browser && !browser.killed) browser.kill();
  try {
    await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:300});
    evidence.cleanedIsolatedProfile = true;
  } catch {
    // Edge may briefly retain CrashpadMetrics-active.pma; preserve test evidence and disclose cleanup.
    evidence.cleanedIsolatedProfile = false;
    evidence.cleanupNote = 'Isolated Edge profile could not be removed because a browser metrics file remained locked.';
  }
  evidence.credentialsAndTokensPersisted = false;
  evidence.agentCallsHeaderOnly = true;
  evidence.storedProcedureCallsObserved = false;
  evidence.agentVersionVerifiedAtRuntime = false;
  evidence.finishedAt = new Date().toISOString();
  await writeFile(evidencePath,`${JSON.stringify(evidence,null,2)}\n`,'utf8');
  process.stdout.write(`${evidence.testStatus}\n`);
  process.exitCode = evidence.testStatus === 'PASS' ? 0 : ['PASS_LIMITED_DIRECT_ONLY','PASS_LIMITED_FOCUSED'].includes(evidence.testStatus) ? 2 : 1;
}

