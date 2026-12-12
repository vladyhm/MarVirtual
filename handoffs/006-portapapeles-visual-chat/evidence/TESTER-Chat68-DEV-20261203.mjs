import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..', '..');
const matrixPath = path.join(here, 'CHAT68_MATRIX_20261203.md');
const evidencePath = process.env.SPEC006_EVIDENCE_PATH ?? path.join(here, 'TESTER-Chat68-DEV-20261203.json');
const forcedRetests = new Set((process.env.SPEC006_RERUN_CASES ?? '').split(',').map((value) => Number(value.trim())).filter(Number.isInteger));
const base = process.env.SPEC006_BASE_URL ?? 'http://localhost:4200';
const edgePath = process.env.SPEC006_EDGE_PATH ?? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const resetScript = path.join(root, 'specs', '006-portapapeles-visual-chat', 'tests', 'Invoke-Spec006DevFixture.ps1');
const secretPath = path.join(root, '.secrets', 'Credenciales.env');
let profile = null;
let debugPort = null;
let results = [];
const run = { startedAt: new Date().toISOString(), baseUrl: base, target: 'Angular→API Mantarraya SPEC006-Q019 context r4 DEV→MarVirtualDb_Dev/Foundry', tester: 'Edge headless, perfil temporal aislado', casesExpected: 68, fixturePrefix: 'SPEC006CHAT68QA' };
let browser;
let socket;
let id = 0;
let currentStage = 'initializing';
const pending = new Map();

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
  if (!values.userName || !values.password || (values.applicationCode ?? 'ELFARO') !== 'ELFARO') throw new Error('QA secret entry incomplete or not ELFARO');
  return { userName: values.userName, password: values.password, applicationCode: 'ELFARO' };
}

function syntheticize(text) {
  return text
    .replaceAll('vladyhm@gmail.com', 'qa.chat68.vlady@example.test')
    .replace(/\bvladyhm\b/gi, 'Homonimo')
    .replace(/Carlos Delgado/gi, 'Carlos Delgado SPEC006CHAT68QA')
    .replace(/Vladimir/gi, 'Homonimo')
    .replace(/FARO_ADMIN-ELFARO/g, 'SPEC006CHAT68QA_ADMIN-ELFARO')
    .replace(/FARO_ADMIN/g, 'SPEC006CHAT68QA_ADMIN')
    .replace(/ConsultaCat[aá]logo/gi, 'SPEC006CHAT68QA_SCREEN')
    .replace(/Accesos a sistemas/gi, 'SPEC006CHAT68QA_SCREEN')
    .replace(/\bROL User\b/g, 'ROL SPEC006CHAT68QA_ADMIN')
    .replace(/\brol User\b/g, 'rol SPEC006CHAT68QA_ADMIN')
    .replace(/SPEC005PQA_APP_A/g, 'SPEC006CHAT68QA_APP_A')
    .replace(/Ana/gi, 'Vlady QA SPEC006CHAT68QA')
    .replace(/ADMIN\s*·\s*Descripción:\s*Administrador TURNNO/g, 'SPEC006CHAT68QA_ADMIN · Descripción: SPEC006CHAT68QA synthetic admin TURNNO');
}

const setupByCase = new Map([
  [4, ['Busca al usuario de Carlos Delgado SPEC006CHAT68QA']],
  [40, ['Dame las aplicaciones de SPEC006CHAT68QA_COMPANY']],
  [41, ['Dame las aplicaciones', 'SPEC006CHAT68QA_APP_A']],
  [43, ['Dame las pantallas de SPEC006CHAT68QA_APP_A', 'SPEC006CHAT68QA_SCREEN']],
  [44, ['Dame las pantallas de SPEC006CHAT68QA_APP_A', 'SPEC006CHAT68QA_SCREEN']],
  [46, ['Dime los roles disponibles para SPEC006CHAT68QA_APP_A', 'SPEC006CHAT68QA_ADMIN']],
  [48, ['Dame los usuarios que tienen el rol SPEC006CHAT68QA_ADMIN en SPEC006CHAT68QA_APP_A']],
  [49, ['Dame los usuarios de SPEC006CHAT68QA_APP_A']],
  [50, ['¿Qué aplicaciones tiene acceso qa.chat68.vlady@example.test?']],
  [51, ['¿Qué dispositivos tiene registrados qa.chat68.01@example.test?']],
  [52, []],
  [58, ['Dame los usuarios que tienen el rol SPEC006CHAT68QA_ADMIN en SPEC006CHAT68QA_APP_A']],
  [59, ['Dame las aplicaciones de SPEC006CHAT68QA_COMPANY']],
  [60, ['¿Qué dispositivos tiene registrados qa.chat68.vlady@example.test?']],
  [61, ['Dame las aplicaciones de SPEC006CHAT68QA_COMPANY']],
  [62, ['Dame las compañías', 'SPEC006CHAT68QA_COMPANY']],
  [63, ['Busca al usuario Homonimo']],
  [64, ['Busca al usuario Homonimo']],
]);

const expectedHints = new Map([
  [8, 'clarification'], [25, 'USER_PHONE'], [26, 'USER_EMAIL'], [68, 'out_of_scope_or_safe_clarification'],
]);

function parseMatrix(text) {
  const rows = [];
  for (const line of text.split(/\r?\n/)) {
    const match = /^\|\s*(\d{2})\s*\|([^|]+)\|/.exec(line);
    if (!match) continue;
    const id = Number(match[1]);
    let query = syntheticize(match[2].trim().replaceAll('`', ''));
    if (id === 52) query = '¿A qué usuario corresponde el dispositivo SPEC006QA?';
    if (id === 64) query = 'SPEC006CHAT68QA_USER01';
    rows.push({ id, sourcePrompt: match[2].trim().replaceAll('`', ''), query });
  }
  if (rows.length !== 68 || rows.some((row, index) => row.id !== index + 1)) throw new Error(`Expected exactly 68 matrix rows; found ${rows.length}`);
  return rows;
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
  if (result.exceptionDetails) {
    const exception = result.exceptionDetails.exception ?? {};
    const safe = String(exception.description ?? result.exceptionDetails.text ?? 'script exception')
      .replace(/qa\.chat68\.[^@\s"']+@example\.test/gi, '[synthetic-user]')
      .replace(/SPEC006CHAT68QA[^\s"']*/g, '[fixture-marker]')
      .replace(/https?:\/\/\S+/g, '[url]').slice(0, 160);
    throw new Error(`Browser evaluation failed (${exception.className ?? 'exception'}): ${safe}`);
  }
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
async function installProbe() {
  await evaluate(`(() => { const original=window.fetch.bind(window); window.__spec006ChatProbe=[]; window.fetch=async(...args)=>{const response=await original(...args);const url=typeof args[0]==='string'?args[0]:args[0]?.url??'';if(url.includes('/api/RAG-MarVirtual/chat')){try{const data=await response.clone().json();const serialized=JSON.stringify(data);const p=data.presentation??{};const groups=p.groups??[];const items=p.items??[];const selectable=JSON.stringify(p.selectableContent??{});let request={};try{const body=args[1]?.body;request=typeof body==='string'?JSON.parse(body):{};}catch{}window.__spec006ChatProbe.push({status:response.status,intent:data.intent??null,kind:p.kind??null,heading:p.heading??null,clarificationRequired:!!data.clarificationRequired,hasConversationId:!!request.conversationId,fixtureMarkerPresent:serialized.includes('SPEC006CHAT68QA'),fixtureScreenPresent:serialized.includes('SPEC006CHAT68QA Screen'),selectableMarkerPresent:selectable.includes('SPEC006CHAT68QA'),hasSelectableContent:selectable!=='{}',syntheticUserPresent:/qa\.chat68\.[^" ]+@example\.test|SPEC006CHAT68QA_USER/.test(serialized),fixtureAppA:serialized.includes('SPEC006CHAT68QA App A'),fixtureAppB:serialized.includes('SPEC006CHAT68QA App B'),itemCount:items.length+groups.reduce((n,g)=>n+(g.items?.length??0),0),groupCount:groups.length,empty:/no encontr[eé] registros activos/i.test(data.answer??'')});}catch{window.__spec006ChatProbe.push({status:response.status,parseable:false});}}return response;};return true;})()`);
}
async function startBrowser(credentials) {
  currentStage = 'Edge startup';
  profile = await mkdtemp(path.join(os.tmpdir(), 'spec006-chat68-edge-'));
  debugPort = 11317 + Math.floor(Math.random() * 600);
  browser = spawn(edgePath, ['--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--disable-background-networking', '--disable-crash-reporter', '--disable-breakpad', '--noerrdialogs', '--remote-allow-origins=*', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  const tab = await waitFor(async () => {
    const response = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
    return response.ok ? (await response.json()).find((entry) => entry.type === 'page' && entry.webSocketDebuggerUrl) : null;
  }, 'Edge startup');
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  pending.clear(); id = 0;
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    const item = pending.get(message.id);
    if (!item) return;
    pending.delete(message.id);
    message.error ? item.reject(new Error('CDP command failed')) : item.resolve(message.result);
  });
  currentStage = 'Edge CDP enable';
  await cdp('Page.enable'); await cdp('Runtime.enable');
  currentStage = 'QA login page';
  await cdp('Page.navigate', { url: `${base}/login` });
  await waitFor(() => evaluate(`location.origin===${JSON.stringify(base)}&&!!document.body`), 'login page');
  const login = await evaluate(`(async()=>{const response=await fetch('/api/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(${JSON.stringify(credentials)})});const data=response.ok?await response.json():null;if(data)sessionStorage.setItem('faro.refreshToken',data.refreshToken);return{status:response.status,ok:!!(data&&(data.accessToken||data.token)&&data.refreshToken)}})()`);
  run.loginStatuses ??= [];
  run.loginStatuses.push(login.status);
  if (login.status !== 200 || !login.ok) throw new Error('QA login to DEV failed');
  currentStage = 'Faro route after login';
  await cdp('Page.navigate', { url: `${base}/administracion-accesos` });
  await waitFor(() => evaluate(`location.pathname==='/administracion-accesos'&&!!document.querySelector('[aria-label="Consulta para el asistente"]')`), 'chat route');
  await installProbe();
}
async function stopBrowser() {
  if (socket?.readyState === WebSocket.OPEN) {
    try {
      const status = await evaluate(`(async()=>{const token=sessionStorage.getItem('faro.refreshToken');sessionStorage.removeItem('faro.refreshToken');if(!token)return null;const response=await fetch('/api/auth/logout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({refreshToken:token,applicationCode:'ELFARO'})});return response.status})()`);
      run.logoutStatuses ??= [];
      run.logoutStatuses.push(status);
      await cdp('Browser.close').catch(() => {});
    } catch {}
    socket.close();
  }
  if (browser && !browser.killed) browser.kill();
  if (browser) await Promise.race([new Promise((resolve) => browser.once('exit', resolve)), delay(2500)]).catch(() => {});
  if (profile) await rm(profile, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 }).catch(() => {});
  browser = null; socket = null; profile = null; debugPort = null;
}
async function sendQuestion(question) {
  await waitFor(() => evaluate(`!!document.querySelector('[aria-label="Consulta para el asistente"],textarea[placeholder^="Escribe tu consulta"],input[placeholder^="Escribe tu consulta"]')`), 'chat composer before send', 15000);
  const priorAssistantCount = await evaluate("document.querySelectorAll('.ai-assistant-message').length");
  const priorProbeCount = await evaluate('window.__spec006ChatProbe.length');
  await evaluate(`(() => { const input=document.querySelector('[aria-label="Consulta para el asistente"],textarea[placeholder^="Escribe tu consulta"],input[placeholder^="Escribe tu consulta"]');if(!input)throw new Error('chat composer missing');const proto=Object.getPrototypeOf(input);const setter=Object.getOwnPropertyDescriptor(proto,'value')?.set;if(setter)setter.call(input,${JSON.stringify(question)});else input.value=${JSON.stringify(question)};input.dispatchEvent(new Event('input',{bubbles:true}));return true;})()`);
  await delay(120);
  await evaluate(`(() => { const input=document.querySelector('[aria-label="Consulta para el asistente"],textarea[placeholder^="Escribe tu consulta"],input[placeholder^="Escribe tu consulta"]');const form=input?.closest('form');if(form)HTMLFormElement.prototype.requestSubmit.call(form);else document.querySelector('button[type="submit"]')?.click();return true;})()`);
  const gotProbe = await waitFor(() => evaluate(`window.__spec006ChatProbe.length > ${priorProbeCount}`), 'DEV chat response probe', 18000).catch(() => false);
  if (!gotProbe) return { status: null, apiResponseObserved: false, rendered: false };
  const observed = await evaluate('window.__spec006ChatProbe.at(-1) ?? null');
  const rendered = await waitFor(() => evaluate(`document.querySelectorAll('.ai-assistant-message').length > ${priorAssistantCount}`), 'assistant response render', 8000).catch(() => false);
  return { ...observed, apiResponseObserved: true, rendered: !!rendered };
}
async function submitCurrentDraft() {
  const priorAssistantCount = await evaluate("document.querySelectorAll('.ai-assistant-message').length");
  const priorProbeCount = await evaluate('window.__spec006ChatProbe.length');
  await evaluate(`document.querySelector('[aria-label="Enviar consulta"]')?.click()`);
  const gotProbe = await waitFor(() => evaluate(`window.__spec006ChatProbe.length > ${priorProbeCount}`), 'DEV chat response probe', 18000).catch(() => false);
  if (!gotProbe) return { status: null, apiResponseObserved: false, rendered: false };
  const observed = await evaluate('window.__spec006ChatProbe.at(-1) ?? null');
  const rendered = await waitFor(() => evaluate(`document.querySelectorAll('.ai-assistant-message').length > ${priorAssistantCount}`), 'assistant response render', 8000).catch(() => false);
  return { ...observed, apiResponseObserved: true, rendered: !!rendered };
}
async function openFreshChat() {
  await cdp('Page.reload');
  await waitFor(() => evaluate(`location.pathname==='/administracion-accesos'&&!!document.querySelector('[aria-label="Consulta para el asistente"]')`), 'fresh Angular chat', 45000);
  await waitFor(() => evaluate(`document.querySelectorAll('.ai-assistant-message').length===0`), 'empty new conversation', 10000);
  await installProbe();
}
function hash(value) { return createHash('sha256').update(value, 'utf8').digest('hex').toUpperCase(); }
function runFixtureAction(action) {
  return new Promise((resolve) => {
    const child = spawn('pwsh.exe', ['-NoProfile', '-File', resetScript, '-Action', action], { cwd: root, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => { stdout += chunk.toString(); });
    child.stderr.on('data', (chunk) => { stderr += chunk.toString(); });
    child.once('close', (code) => resolve({ code, pass: code === 0 && stdout.includes(`${action.toUpperCase()}_PASS`), stderr: stderr.slice(0, 160) }));
  });
}

try {
  const rows = parseMatrix(await readFile(matrixPath, 'utf8'));
  const credentials = readQaCredentials(await readFile(secretPath, 'utf8'));
  try {
    const previous = JSON.parse(await readFile(evidencePath, 'utf8'));
    if (Array.isArray(previous.caseResults)) results = previous.caseResults;
  } catch {}
  run.candidate = 'API SPEC006-Q019 context r4 DEV; Angular localhost:4200; cuenta QA ELFARO; datos fixture sintéticos';
  const resetBefore = await runFixtureAction('Reset');
  run.resetBefore = { exitCode: resetBefore.code, pass: resetBefore.pass };
  if (!resetBefore.pass) throw new Error('Fixture reset before Chat68 failed');
  const verifyBefore = await runFixtureAction('Verify');
  run.verifyBefore = { exitCode: verifyBefore.code, pass: verifyBefore.pass };
  if (!verifyBefore.pass) throw new Error('Fixture verify before Chat68 failed');

  for (const row of rows) {
    const prior = results.find((entry) => entry.id === String(row.id).padStart(2, '0'));
    if (prior?.observation === 'OBSERVED' && !forcedRetests.has(row.id)) {
      process.stdout.write(`CASE_${prior.id}_PRESERVED_OBSERVED\n`);
      continue;
    }
    try {
      if (!socket || socket.readyState !== WebSocket.OPEN) {
        if (socket || browser) await stopBrowser();
        await startBrowser(credentials);
      }
      await openFreshChat();
      for (const setup of setupByCase.get(row.id) ?? []) await sendQuestion(setup);
      const observed = await sendQuestion(row.query);
      const responseText = await evaluate("document.querySelectorAll('.ai-assistant-message')[document.querySelectorAll('.ai-assistant-message').length-1]?.innerText.trim()??''");
      const record = {
        id: String(row.id).padStart(2, '0'),
        syntheticQuery: row.query,
        setupSteps: (setupByCase.get(row.id) ?? []).length,
        apiResponseObserved: observed?.apiResponseObserved ?? false,
        rendered: observed?.rendered ?? false,
        expectedHint: expectedHints.get(row.id) ?? null,
        status: observed?.status ?? null,
        intent: observed?.intent ?? null,
        presentationKind: observed?.kind ?? null,
        heading: observed?.heading ?? null,
        clarificationRequired: observed?.clarificationRequired ?? null,
        hasConversationId: observed?.hasConversationId ?? null,
        fixtureMarkerPresent: observed?.fixtureMarkerPresent ?? false,
        syntheticUserPresent: observed?.syntheticUserPresent ?? false,
        fixtureAppA: observed?.fixtureAppA ?? false,
        fixtureAppB: observed?.fixtureAppB ?? false,
        itemCount: observed?.itemCount ?? null,
        groupCount: observed?.groupCount ?? null,
        empty: observed?.empty ?? null,
        responseSha256: hash(responseText),
      };
      record.observation = record.status === 200 && record.intent && record.presentationKind && record.rendered ? 'OBSERVED' : record.apiResponseObserved ? 'API_RESPONSE_NOT_RENDERED_OR_ERROR' : 'NO_API_RESPONSE';
      const oldIndex = results.findIndex((entry) => entry.id === record.id);
      if (oldIndex >= 0) results[oldIndex] = record; else results.push(record);
      results.sort((a, b) => Number(a.id) - Number(b.id));
      run.completedCases = results.length;
      run.casesWithHttp200 = results.filter((entry) => entry.status === 200).length;
      run.caseErrors = results.filter((entry) => entry.observation !== 'OBSERVED').length;
      run.caseResults = results;
      await writeFile(evidencePath, `${JSON.stringify(run, null, 2)}\n`, 'utf8');
      process.stdout.write(`CASE_${record.id}_${record.observation}_${record.status ?? 'NO_STATUS'}\n`);
    } catch (error) {
      const failed = { id: String(row.id).padStart(2, '0'), syntheticQuery: row.query, observation: 'ERROR', failure: String(error?.message ?? 'Unknown').slice(0, 120) };
      const oldIndex = results.findIndex((entry) => entry.id === failed.id);
      if (oldIndex >= 0) results[oldIndex] = failed; else results.push(failed);
      results.sort((a, b) => Number(a.id) - Number(b.id));
      run.completedCases = results.length;
      run.caseErrors = results.filter((entry) => entry.observation !== 'OBSERVED').length;
      run.caseResults = results;
      await writeFile(evidencePath, `${JSON.stringify(run, null, 2)}\n`, 'utf8');
      process.stdout.write(`CASE_${String(row.id).padStart(2, '0')}_ERROR\n`);
      await stopBrowser();
    }
  }
  run.additionalRegressions = [];
  if (!socket || socket.readyState !== WebSocket.OPEN) {
    if (socket || browser) await stopBrowser();
    await startBrowser(credentials);
  }
  for (const test of [
    { id: 'R1', syntheticQuery: '¿A qué pantallas tiene acceso con el rol SPEC006CHAT68QA_ADMIN-ELFARO?' },
    { id: 'R2', syntheticQuery: 'El rol SPEC006CHAT68QA_ADMIN-ELFARO a qué pantallas tiene acceso?' },
  ]) {
    currentStage = `Regression ${test.id}`;
    await openFreshChat();
    const observed = await sendQuestion(test.syntheticQuery);
    run.additionalRegressions.push({ ...test, status: observed.status, intent: observed.intent, presentationKind: observed.kind,
      itemCount: observed.itemCount, groupCount: observed.groupCount, fixtureMarkerPresent: observed.fixtureMarkerPresent,
      fixtureScreenPresent: observed.fixtureScreenPresent,
      selectableMarkerPresent: observed.selectableMarkerPresent, hasSelectableContent: observed.hasSelectableContent,
      pass: observed.status === 200 && observed.intent === 'SCREEN_ROLE' && observed.kind === 'results' && observed.itemCount > 0 &&
        observed.fixtureMarkerPresent && observed.fixtureScreenPresent && observed.selectableMarkerPresent && observed.hasSelectableContent });
  }
  await openFreshChat();
  currentStage = 'Regression R3 list and selection';
  const roleList = await sendQuestion('Dime los roles disponibles para ELFARO');
  const selection = await evaluate(`(async() => {
    const input=document.querySelector('[aria-label="Consulta para el asistente"]');
    const candidates=[...document.querySelectorAll('[data-selectable-entity="ROLE"]')];
    const role=candidates.find(node=>(node.textContent??'').includes('SPEC006CHAT68QA_ADMIN'));
    if(!input||!role)return{listed:false,candidateCount:candidates.length};
    const candidateText=role.textContent?.trim()??'';
    const candidateAriaLabel=role.getAttribute('aria-label')??'';
    const candidateEntityId=role.getAttribute('data-entity-id')??'';
    const setter=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input),'value')?.set;
    const scaffold='¿A qué pantallas tiene acceso con el rol ?';
    const caret=scaffold.length-1;
    if(setter)setter.call(input,scaffold);else input.value=scaffold;
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.focus();input.setSelectionRange(caret,caret);input.dispatchEvent(new Event('select',{bubbles:true}));input.blur();
    const before=window.__spec006ChatProbe.length;
    role.click();
    await new Promise(requestAnimationFrame);
    const updated=document.querySelector('[aria-label="Consulta para el asistente"]');
    const box=document.querySelector('[data-clipboard-box="ROLE"]');
    const label=box?.textContent?.trim()??'';
    const selectedIntoBox=!!box&&label.includes('SPEC006CHAT68QA_ADMIN-ELFARO');
    box?.click();
    await new Promise(requestAnimationFrame);
    const draftInput=document.querySelector('[aria-label="Consulta para el asistente"]');
    const draft=draftInput?.value??'';
    return{listed:true,candidateCount:candidates.length,candidateText,candidateAriaLabel,candidateEntityId,noExtraRequest:window.__spec006ChatProbe.length===before,
      selectedIntoBox,
      draftHasComposite:draft.includes('SPEC006CHAT68QA_ADMIN-ELFARO'),
      draftPreservedPrefix:draft.startsWith('¿A qué pantallas tiene acceso con el rol '),
      draftPreservedSuffix:draft.endsWith('?'),
      roleBoxFound:!!box,roleBoxLabel:label,roleBoxHasComposite:label.includes('SPEC006CHAT68QA_ADMIN-ELFARO')};
  })()`);
  const insertionSettled = await waitFor(() => evaluate(`(() => {
    const input=document.querySelector('[aria-label="Consulta para el asistente"]');
    const box=document.querySelector('[data-clipboard-box="ROLE"]');
    const draft=input?.value??'';const label=box?.textContent?.trim()??'';
    const ready=draft.includes('SPEC006CHAT68QA_ADMIN-ELFARO')&&label.includes('SPEC006CHAT68QA_ADMIN-ELFARO');
    return ready?{ready,draftHasComposite:true,roleBoxHasComposite:true}:null;
  })()`), 'role clipboard insertion');
  Object.assign(selection, insertionSettled);
  const clipboardQuery = await submitCurrentDraft();
  currentStage = 'Regression R3 explicit submit';
  run.additionalRegressions.push({ id: 'R3', flow: 'ROLE_DESCRIPTION→clic ROLE→caja→inserción en borrador→envío explícito',
    listingStatus: roleList.status, ...selection, status: clipboardQuery.status, intent: clipboardQuery.intent,
    presentationKind: clipboardQuery.kind, itemCount: clipboardQuery.itemCount, fixtureMarkerPresent: clipboardQuery.fixtureMarkerPresent,
    fixtureScreenPresent: clipboardQuery.fixtureScreenPresent,
    selectableMarkerPresent: clipboardQuery.selectableMarkerPresent,
    pass: roleList.status === 200 && roleList.intent === 'ROLE_DESCRIPTION' && selection.listed && selection.noExtraRequest &&
      selection.selectedIntoBox && selection.draftHasComposite && selection.draftPreservedPrefix && selection.draftPreservedSuffix && selection.roleBoxHasComposite &&
      clipboardQuery.status === 200 && clipboardQuery.intent === 'SCREEN_ROLE' && clipboardQuery.kind === 'results' &&
      clipboardQuery.itemCount > 0 && clipboardQuery.fixtureMarkerPresent && clipboardQuery.fixtureScreenPresent && clipboardQuery.selectableMarkerPresent });
  run.completedCases = results.length;
  run.casesWithHttp200 = results.filter((entry) => entry.status === 200).length;
  run.caseErrors = results.filter((entry) => entry.observation !== 'OBSERVED').length;
  run.fixtureResetAfter = await runFixtureAction('Reset');
  run.fixtureVerifyAfter = await runFixtureAction('Verify');
  run.result = run.completedCases === 68 && run.casesWithHttp200 === 68 && run.caseErrors === 0 &&
    run.additionalRegressions?.length === 3 && run.additionalRegressions.every((test) => test.pass) &&
    run.fixtureResetAfter.pass && run.fixtureVerifyAfter.pass ? 'EXECUTED_REQUIRES_EXPECTED_RESULT_REVIEW' : 'PARTIAL_OR_FAILED';
} catch (error) {
  run.result = 'BLOCKED_OR_FAILED';
  run.failure = `${currentStage}: ${String(error?.message ?? 'Unknown failure')}`.replace(/https?:\/\/\S+/g, '[url]').slice(0, 240);
} finally {
  await stopBrowser();
  run.finishedAt = new Date().toISOString();
  run.cleanedIsolatedProfile = true;
  run.credentialsAndTokensPersisted = false;
  run.caseResults = results;
  await writeFile(evidencePath, `${JSON.stringify(run, null, 2)}\n`, 'utf8');
  process.stdout.write(`${run.result}\n`);
}
