import { spawn } from 'node:child_process';
import { createHmac, randomBytes, createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

// Q022 Tester runner. Uses a clean Edge profile and the Angular chat form.
// Evidence contains no credentials, tokens, raw answers, or catalog rows.
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..', '..');
const base = process.env.SPEC006_BASE_URL ?? 'http://localhost:4200';
const candidate = process.env.SPEC006_Q022_CANDIDATE_SHA ?? '';
const targetCase = process.env.SPEC006_Q022_TARGET_CASE ?? '';
const relationKeyFilter = process.env.SPEC006_Q022_RELATION_KEY ?? '';
const relationCaseFilter = process.env.SPEC006_Q022_RELATION_CASE_INDEX ?? '';
const focusedOnly = process.env.SPEC006_Q022_FOCUSED_ONLY === '1';
const evidencePath = process.env.SPEC006_Q022_EVIDENCE_PATH ?? path.join(here, 'TESTER-Q022-DEV-20261203.json');
const secretPath = path.join(root, '.secrets', 'Credenciales.env');
const edgePath = process.env.SPEC006_EDGE_PATH ?? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const profile = await mkdtemp(path.join(os.tmpdir(), 'spec006-q022-tester-'));
const debugPort = 13200 + Math.floor(Math.random() * 500);
const hmacKey = randomBytes(32);
const evidence = {
  startedAt: new Date().toISOString(), suite: 'SPEC006 / Q-022 / T066', baseUrl: base,
  candidateSha256DeclaredByCoordinator: candidate.toUpperCase(), candidateIndependentlyVerified: false,
  testerOwnAngularSession: true, isolatedEdgeProfile: true, fixtureReadOnly: true,
  mode: focusedOnly ? 'FOCUSED_ONLY' : relationCaseFilter ? `RELATION_CASE:${relationKeyFilter}:${relationCaseFilter}` : relationKeyFilter ? `RELATION_BATCH:${relationKeyFilter}` : targetCase ? `TARGETED:${targetCase}` : 'FULL_MATRIX',
  syntheticFixturePrefix: 'SPEC006CHAT68QA', credentialsOrTokensStored: false,
  rawPromptsOrAnswersOrRowsStored: false, hmacKeyStored: false,
  agentCallHeader: 'X-Faro-Agent-Calls', cases: [], result: 'BLOCKED',
};
let browser;
let socket;
let loggedIn = false;
let cdpId = 0;
const pending = new Map();

function readQaCredentials(text) {
  const lines = text.split(/\r?\n/);
  const index = lines.findIndex((line) => line.trim() === '# Usuario ADMIN portal FARO (QA)');
  if (index < 0) throw new Error('QA_ENTRY_UNAVAILABLE');
  const values = {};
  for (const line of lines.slice(index + 1)) {
    const trimmed = line.trim();
    if (trimmed.startsWith('#')) break;
    const match = trimmed.match(/^([^=]+)=(.*)$/);
    if (match) values[match[1].trim()] = match[2].trim().replace(/^['"]|['"]$/g, '');
  }
  if (!values.userName || !values.password || (values.applicationCode ?? 'ELFARO') !== 'ELFARO')
    throw new Error('QA_ENTRY_INCOMPLETE');
  return { userName: values.userName, password: values.password, applicationCode: 'ELFARO' };
}

function cdp(method, params = {}) {
  const id = ++cdpId;
  return new Promise((resolve, reject) => { pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params })); });
}
async function evaluate(expression) {
  const response = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (response.exceptionDetails) throw new Error('Angular_EVALUATION_FAILED');
  return response.result?.value;
}
async function waitFor(check, label, timeoutMs = 45000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const result = await check().catch(() => false);
    if (result) return result;
    await delay(150);
  }
  throw new Error(`${label}_TIMEOUT`);
}

const aliases = {
  COMPANY: { singular: ['compañía', 'empresa'], plural: ['compañías', 'empresas'], globalIntent: 'COMPANY_APPLICATION' },
  APPLICATION: { singular: ['aplicación', 'app'], plural: ['aplicaciones', 'apps'], globalIntent: 'COMPANY_APPLICATION' },
  SCREEN: { singular: ['pantalla', 'vista'], plural: ['pantallas', 'vistas'], globalIntent: 'APPLICATION_SCREEN' },
  ROLE: { singular: ['rol'], plural: ['roles'], globalIntent: 'ROLE_DESCRIPTION' },
  USER: { singular: ['usuario', 'cuenta'], plural: ['usuarios', 'cuentas'], globalIntent: 'APPLICATION_USER' },
  DEVICE: { singular: ['dispositivo', 'dispositivo registrado'], plural: ['dispositivos', 'dispositivos registrados'], globalIntent: 'USER_DEVICE' },
};
const allPatterns = [
  'Dame {x}', 'Tráeme {x}', 'Traime {x}', 'Dime {x}', 'Pásame {x}', 'Muéstrame {x}', 'Enséñame {x}',
  'Lístame {x}', 'Enumérame {x}', 'Quiero ver {x}', '¿Qué {x} tenemos?', '¿Cuáles son {x}?',
  '¿Con qué {x} contamos?', 'Lista de {x}', 'Catálogo de {x}', '{x} disponibles', '{x}',
];
const relations = [
  { key: 'COMPANY_APPLICATION/LTR', source: 'COMPANY', target: 'APPLICATION', anchor: 'SPEC006CHAT68QA_COMPANY', intent: 'COMPANY_APPLICATION', output: 'APPLICATION', marker: 'SPEC006CHAT68QA App A' },
  { key: 'COMPANY_APPLICATION/RTL', source: 'APPLICATION', target: 'COMPANY', anchor: 'SPEC006CHAT68QA_APP_A', intent: 'COMPANY_APPLICATION', output: 'COMPANY', marker: 'SPEC006CHAT68QA Company' },
  { key: 'APPLICATION_SCREEN/LTR', source: 'APPLICATION', target: 'SCREEN', anchor: 'SPEC006CHAT68QA_APP_A', intent: 'APPLICATION_SCREEN', output: 'SCREEN', marker: 'SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A' },
  { key: 'APPLICATION_SCREEN/RTL', source: 'SCREEN', target: 'APPLICATION', anchor: 'SPEC006CHAT68QA_SCREEN', app: true, intent: 'APPLICATION_SCREEN', output: 'APPLICATION', marker: 'SPEC006CHAT68QA App A' },
  { key: 'SCREEN_ROLE/LTR', source: 'SCREEN', target: 'ROLE', anchor: 'SPEC006CHAT68QA_SCREEN', app: true, intent: 'SCREEN_ROLE', output: 'ROLE', marker: 'SPEC006CHAT68QA_ADMIN' },
  { key: 'SCREEN_ROLE/RTL', source: 'ROLE', target: 'SCREEN', anchor: 'SPEC006CHAT68QA_ADMIN', app: true, intent: 'SCREEN_ROLE', output: 'SCREEN', marker: 'SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A' },
  { key: 'ROLE_USER/LTR', source: 'ROLE', target: 'USER', anchor: 'SPEC006CHAT68QA_ADMIN', app: true, intent: 'ROLE_USER', output: 'USER', marker: 'SPEC006CHAT68QA_VLADY' },
  { key: 'ROLE_USER/RTL', source: 'USER', target: 'ROLE', anchor: 'qa.chat68.vlady@example.test', app: true, intent: 'ROLE_USER', output: 'ROLE', marker: 'SPEC006CHAT68QA_ADMIN' },
  { key: 'APPLICATION_USER/LTR', source: 'APPLICATION', target: 'USER', anchor: 'SPEC006CHAT68QA_APP_A', intent: 'APPLICATION_USER', output: 'USER', marker: 'SPEC006CHAT68QA_VLADY' },
  { key: 'APPLICATION_USER/RTL', source: 'USER', target: 'APPLICATION', anchor: 'qa.chat68.vlady@example.test', intent: 'APPLICATION_USER', output: 'APPLICATION', marker: 'SPEC006CHAT68QA App A' },
  { key: 'USER_DEVICE/LTR', source: 'USER', target: 'DEVICE', anchor: 'qa.chat68.01@example.test', intent: 'USER_DEVICE', output: 'DEVICE', marker: 'SPEC006QA' },
  { key: 'USER_DEVICE/RTL', source: 'DEVICE', target: 'USER', anchor: 'SPEC006QA', intent: 'USER_DEVICE', output: 'USER', marker: 'SPEC006CHAT68QA_USER01' },
  { key: 'USER_VISIBLE_SCREENS/LTR', source: 'USER', target: 'SCREEN', anchor: 'qa.chat68.vlady@example.test', app: true, visible: true, intent: 'USER_VISIBLE_SCREENS', output: 'SCREEN', marker: 'SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A' },
];
const queryForms = [
  (t,s,a) => `Dame ${t} de ${s} ${a}`,
  (t,s,a) => `Tráeme ${t} de ${s} ${a}`,
  (t,s,a) => `Traime ${t} de ${s} ${a}`,
  (t,s,a) => `Dime ${t} de ${s} ${a}`,
  (t,s,a) => `Pásame ${t} de ${s} ${a}`,
  (t,s,a) => `Muéstrame ${t} de ${s} ${a}`,
  (t,s,a) => `Enséñame ${t} de ${s} ${a}`,
  (t,s,a) => `Lístame ${t} de ${s} ${a}`,
  (t,s,a) => `Enumérame ${t} de ${s} ${a}`,
  (t,s,a) => `Quiero ver ${t} de ${s} ${a}`,
  (t,s,a) => `¿Qué ${t} de ${s} ${a} tenemos?`,
  (t,s,a) => `¿Cuáles son ${t} de ${s} ${a}?`,
  (t,s,a) => `¿Con qué ${t} cuenta ${articleFor(s)} ${s} ${a}?`,
  (t,s,a) => `Lista de ${t} de ${s} ${a}`,
  (t,s,a) => `Catálogo de ${t} de ${s} ${a}`,
  (t,s,a) => `${t} disponibles de ${s} ${a}`,
  (t,s,a) => `${t} de ${s} ${a}`,
];
function articleFor(alias) {
  return /^(compañ|empresa|pantalla|vista|aplicaci|app|cuenta)/i.test(alias) ? 'la' : 'el';
}
function relationPrompt(item, index) {
  const targetAliases = [...aliases[item.target].singular, ...aliases[item.target].plural];
  const sourceAliases = [...aliases[item.source].singular, ...aliases[item.source].plural];
  const target = targetAliases[index % targetAliases.length];
  const source = sourceAliases[(index * 3 + 1) % sourceAliases.length];
  let query;
  if (item.visible) {
    const forms = [
      a => `Dame pantallas visibles del usuario ${a}`,
      a => `Tráeme vistas visibles de la cuenta ${a}`,
      a => `Traime pantallas visibles del usuario ${a}`,
      a => `Dime pantallas visibles del usuario ${a}`,
      a => `Pásame vistas visibles de la cuenta ${a}`,
      a => `Muéstrame pantallas visibles del usuario ${a}`,
      a => `Enséñame vistas visibles de la cuenta ${a}`,
      a => `Lístame pantallas visibles del usuario ${a}`,
      a => `Enumérame vistas visibles de la cuenta ${a}`,
      a => `Quiero ver pantallas visibles del usuario ${a}`,
      a => `¿Qué pantallas visibles del usuario ${a} tenemos?`,
      a => `¿Cuáles son pantallas visibles de la cuenta ${a}?`,
      a => `¿Con qué pantallas visibles cuenta el usuario ${a}?`,
      a => `Lista de pantallas visibles del usuario ${a}`,
      a => `Catálogo de vistas visibles de la cuenta ${a}`,
      a => `Pantallas visibles disponibles del usuario ${a}`,
      a => `Pantallas visibles del usuario ${a}`,
    ];
    query = forms[index](item.anchor);
  } else {
    const suffix = item.app ? ' en la aplicación SPEC006CHAT68QA_APP_A' : '';
    query = queryForms[index](target, source, item.anchor) + suffix;
  }
  return query;
}

async function installProbe() {
  await evaluate(`(() => {
    window.__q022Probe=[]; window.__q022Refs=[];
    window.__q022HmacKey=${JSON.stringify(hmacKey.toString('hex'))};
    const original=window.fetch.bind(window);
    window.fetch=async (...args)=>{
      const response=await original(...args);
      const url=typeof args[0]==='string'?args[0]:args[0]?.url??'';
      if(!url.toLowerCase().includes('/api/rag-marvirtual/chat')) return response;
      try {
        const request=typeof args[1]?.body==='string'?JSON.parse(args[1].body):{};
        const data=await response.clone().json();
        const selectables=data.presentation?.selectableContent??{};
        const fragments=[...(selectables.items??[]),...(selectables.groups??[]).flatMap(group=>group.items??[])];
        const refs=fragments.flatMap(fragment=>Array.isArray(fragment)?fragment:[fragment])
          .flatMap(fragment=>fragment?.entity?[fragment.entity]:[])
          .filter(ref=>['COMPANY','APPLICATION','SCREEN','ROLE','USER','DEVICE'].includes(ref.entityType)
            &&typeof ref.entityId==='string'&&typeof ref.displayLabel==='string'&&typeof ref.insertionText==='string');
        const keyBytes=Uint8Array.from(window.__q022HmacKey.match(/.{2}/g).map(value=>parseInt(value,16)));
        const key=await crypto.subtle.importKey('raw',keyBytes,{name:'HMAC',hash:'SHA-256'},false,['sign']);
        const identityCanonical=refs.map(ref=>JSON.stringify([ref.entityType,ref.entityId])).sort().join('\\n');
        const identityDigest=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(identityCanonical));
        const identityHmac=Array.from(new Uint8Array(identityDigest)).map(value=>value.toString(16).padStart(2,'0')).join('').toUpperCase();
        const catalogCanonical=refs.map(ref=>JSON.stringify([ref.entityType,ref.displayLabel,ref.insertionText])).sort().join('\\n');
        const catalogDigest=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(catalogCanonical));
        const catalogHmac=Array.from(new Uint8Array(catalogDigest)).map(value=>value.toString(16).padStart(2,'0')).join('').toUpperCase();
        const canonical=[String(data.intent??''),String(data.presentation?.kind??''),String(data.answer??''),
          ...refs.map(ref=>JSON.stringify([ref.entityType,ref.displayLabel,ref.insertionText])).sort()].join('\\n');
        const digest=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(canonical));
        const hmac=Array.from(new Uint8Array(digest)).map(value=>value.toString(16).padStart(2,'0')).join('').toUpperCase();
        const keys=Object.keys(request);
        window.__q022Refs.push(refs);
        window.__q022Probe.push({status:response.status,intent:data.intent??null,kind:data.presentation?.kind??null,
          count:refs.length,types:[...new Set(refs.map(ref=>ref.entityType))].sort(),hmac,identityHmac,catalogHmac,
          calls:response.headers.get('X-Faro-Agent-Calls'),questionMatches:request.question===window.__q022Expected,
          hiddenFilterKeys:keys.filter(name=>/(filter|selected|clipboard|companyid|applicationid|screenid|roleid|userid|deviceid)/i.test(name))});
      } catch { window.__q022Probe.push({status:response.status,intent:null,kind:null,count:0,types:[],hmac:null,identityHmac:null,catalogHmac:null,calls:response.headers.get('X-Faro-Agent-Calls'),questionMatches:false,hiddenFilterKeys:[]}); window.__q022Refs.push([]); }
      return response;
    };
    return true;
  })()`);
}

async function openChat() {
  await cdp('Page.navigate', { url: `${base}/administracion-accesos` });
  await waitFor(() => evaluate(`location.pathname==='/administracion-accesos'&&!!document.querySelector('[aria-label="Consulta para el asistente"]')`), 'ANGULAR_CHAT_START');
  await installProbe();
}

async function send(prompt, id, expectedIntent, expectedType, expectedMarker,
  { fresh = false, expectedKind = 'results', allowEmpty = false } = {}) {
  if (fresh) await openChat();
  const before = await evaluate('window.__q022Probe.length');
  const promptHash = createHash('sha256').update(prompt, 'utf8').digest('hex').toUpperCase();
  await evaluate(`(() => {
    window.__q022Expected=${JSON.stringify(prompt)};
    const input=document.querySelector('[aria-label="Consulta para el asistente"]');
    if(!input) throw new Error('ANGULAR_CHAT_INPUT_MISSING');
    const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;
    set.call(input,${JSON.stringify(prompt)}); input.dispatchEvent(new Event('input',{bubbles:true})); input.form.requestSubmit(); return true;
  })()`);
  await waitFor(() => evaluate(`window.__q022Probe.length>${before}`), `${id}_API`, 65000);
  const observation = await evaluate(`window.__q022Probe[${before}]`);
  const markerVisible = expectedMarker ? await evaluate(`(()=>{const refs=window.__q022Refs[${before}]??[];return refs.some(ref=>ref.displayLabel.includes(${JSON.stringify(expectedMarker)})||ref.insertionText.includes(${JSON.stringify(expectedMarker)}))})()`) : null;
  const appScope = await evaluate(`(()=>{const refs=window.__q022Refs[${before}]??[];const text=refs.map(ref=>ref.displayLabel+' '+ref.insertionText).join('\\n');return {appA:text.includes('SPEC006CHAT68QA_APP_A')||text.includes('SPEC006CHAT68QA App A'),appB:text.includes('SPEC006CHAT68QA_APP_B')||text.includes('SPEC006CHAT68QA App B')}})()`);
  const expectedTypes = expectedType ? [expectedType] : [];
  const typePass = !expectedType || (observation.types.length === 1 && observation.types[0] === expectedType);
  const pass = observation.status === 200 && (!expectedIntent || observation.intent === expectedIntent) &&
    (expectedKind === 'any' || observation.kind === expectedKind) &&
    (allowEmpty ? true : observation.count > 0) && typePass && observation.calls === '0' && observation.questionMatches &&
    observation.hiddenFilterKeys.length === 0 && (markerVisible === null || markerVisible);
  return { id, result: pass ? 'PASS' : 'FAIL', status: observation.status, intent: observation.intent,
    expectedIntent, presentation: observation.kind, count: observation.count, entityTypes: observation.types,
    resultHmac: observation.hmac, identityHmac: observation.identityHmac, catalogHmac: observation.catalogHmac, agentCalls: observation.calls, requestQuestionMatches: observation.questionMatches,
    hiddenFilterKeys: observation.hiddenFilterKeys, expectedMarkerVisible: markerVisible, syntheticAppScopeMarkers: appScope, promptSha256: promptHash };
}

try {
  if (!/^[a-f\d]{64}$/i.test(candidate)) throw new Error('CANDIDATE_SHA_REQUIRED');
  evidence.candidateSha256DeclaredByCoordinator = candidate.toUpperCase();
  const packageBytes=await readFile('D:/Proyectos/API_dev/staging/SPEC006-Chat68-case14-fix36-20261206.tar.gz');
  const observedPackageSha=createHash('sha256').update(packageBytes).digest('hex').toUpperCase();
  evidence.candidatePackageSha256Observed=observedPackageSha;
  if(observedPackageSha!==candidate.toUpperCase())throw new Error('CANDIDATE_SHA_MISMATCH');
  evidence.candidateIndependentlyVerified=true;
  const loginRoute = await fetch(`${base}/login`);
  evidence.angularLoginRouteStatus = loginRoute.status;
  if (!loginRoute.ok) throw new Error('ANGULAR_ROUTE_UNAVAILABLE');
  const swagger = await fetch('http://127.0.0.1:15009/swagger/RAG-MarVirtual/swagger.json');
  evidence.swaggerStatus = swagger.status;
  evidence.chatRoutePresent = swagger.ok && (await swagger.text()).includes('/api/RAG-MarVirtual/chat');
  if (!swagger.ok || !evidence.chatRoutePresent) throw new Error('DEV_CHAT_ROUTE_UNAVAILABLE');
  const credentials = readQaCredentials(await readFile(secretPath, 'utf8'));
  browser = spawn(edgePath, ['--headless=new','--no-first-run','--no-default-browser-check','--disable-gpu','--disable-background-networking','--remote-allow-origins=*',`--remote-debugging-port=${debugPort}`,`--user-data-dir=${profile}`,'about:blank'], { windowsHide: true, stdio: 'ignore' });
  const tab = await waitFor(async () => {
    const response = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
    return response.ok ? (await response.json()).find(item => item.type === 'page' && item.webSocketDebuggerUrl) : null;
  }, 'ISOLATED_EDGE_START');
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  socket.addEventListener('message', ({ data }) => { const message=JSON.parse(data); const entry=pending.get(message.id); if(!entry)return; pending.delete(message.id); message.error?entry.reject(new Error('CDP_ERROR')):entry.resolve(message.result); });
  await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Page.navigate', { url: `${base}/login` });
  await waitFor(() => evaluate(`location.origin===${JSON.stringify(base)}&&!!document.body`), 'ANGULAR_LOGIN_VIEW');
  const login = await evaluate(`(async()=>{const r=await fetch('/api/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(${JSON.stringify(credentials)})});const d=r.ok?await r.json():null;if(d?.refreshToken)sessionStorage.setItem('faro.refreshToken',d.refreshToken);return {status:r.status,valid:!!(d&&(d.accessToken||d.token)&&d.refreshToken)}})()`);
  credentials.userName=''; credentials.password='';
  evidence.loginStatus = login.status;
  if (login.status !== 200 || !login.valid) throw new Error('QA_LOGIN_FAILED');
  loggedIn = true;
  await openChat();

  // All 17 approved request forms × all six catalogs; aliases rotate so singular/plural and synonyms are exercised.
  for (const [type, entity] of (focusedOnly || relationKeyFilter || relationCaseFilter ? [] : Object.entries(aliases))) {
    if (!targetCase || targetCase.startsWith(`GLOBAL-${type}-`)) await openChat();
    let baseline = null;
    const names = [...entity.singular, ...entity.plural];
    for (let index = 0; index < allPatterns.length; index++) {
      const alias = index === 16 ? entity.plural[index % entity.plural.length] : names[index % names.length];
      const caseId = `GLOBAL-${type}-${String(index+1).padStart(2,'0')}`;
      if (targetCase && !caseId.startsWith(targetCase)) continue;
      const prompt = allPatterns[index].replace('{x}', alias);
      if (index === 16) await openChat();
      const item = await send(prompt, caseId, entity.globalIntent, type,
        type === 'COMPANY' ? 'SPEC006CHAT68QA Company' : type === 'APPLICATION' ? 'SPEC006CHAT68QA App A' :
        type === 'SCREEN' ? 'SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A' : type === 'ROLE' ? 'SPEC006CHAT68QA_ADMIN' :
        type === 'USER' ? 'qa.chat68.vlady@example.test' : 'SPEC006QA');
      item.aliasClass = names[index % names.length] === alias ? (entity.singular.includes(alias) ? 'singular' : 'plural') : 'plural';
      item.sameCatalogAsFirstVariant = baseline === null ? true : item.catalogHmac === baseline.catalogHmac && item.count === baseline.count;
      if (baseline === null) baseline = item;
      if (!item.sameCatalogAsFirstVariant) item.result = 'FAIL';
      evidence.cases.push(item);
    }
  }

  // All 17 request forms × the 13 allowed directed relationship operations.
  for (const relation of (focusedOnly || targetCase ? [] : relationKeyFilter ? relations.filter(item => item.key === relationKeyFilter) : relations)) {
    let baseline = null;
    for (let index = 0; index < queryForms.length; index++) {
      const caseIndex = String(index+1).padStart(2,'0');
      if (relationCaseFilter && caseIndex !== relationCaseFilter.padStart(2,'0')) continue;
      await openChat();
      const prompt = relationPrompt(relation, index);
      const item = await send(prompt, `REL-${relation.key}-${caseIndex}`,
        relation.intent, relation.output, relation.marker);
      item.operation = relation.key;
      item.sameResultAsFirstVariant = baseline === null ? true : item.catalogHmac === baseline.catalogHmac && item.count === baseline.count;
      if (baseline === null) baseline = item;
      if (!item.sameResultAsFirstVariant) item.result = 'FAIL';
      evidence.cases.push(item);
    }
  }

  // Paired role/user filters, homonym clarification, exact no-match, missing anchor, unsupported route, and badge/global isolation.
  if (focusedOnly || (!targetCase && !relationKeyFilter && !relationCaseFilter)) {
  const paired = await send('Dime roles del usuario qa.chat68.vlady@example.test en la aplicación SPEC006CHAT68QA_APP_A',
    'FILTER-ROLE-USER-APP', 'ROLE_USER', 'ROLE', 'SPEC006CHAT68QA_ADMIN');
  evidence.cases.push(paired);
  const homonymPrompt = 'Dime aplicaciones del usuario Spec006 Chat68 Homonimo';
  const homonymBefore = await evaluate('window.__q022Probe.length');
  await evaluate(`(()=>{const input=document.querySelector('[aria-label="Consulta para el asistente"]');const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(input,${JSON.stringify(homonymPrompt)});input.dispatchEvent(new Event('input',{bubbles:true}));input.form.requestSubmit()})()`);
  await waitFor(() => evaluate(`window.__q022Probe.length>${homonymBefore}`), 'HOMONYM_API', 65000);
  const homonymObservation = await evaluate(`window.__q022Probe[${homonymBefore}]`);
  evidence.cases.push({ id: 'HOMONYM-USER-CLARIFICATION', result: homonymObservation.status===200 && homonymObservation.calls==='0' && homonymObservation.kind==='clarification' ? 'PASS':'FAIL',
    status:homonymObservation.status,intent:homonymObservation.intent,presentation:homonymObservation.kind,agentCalls:homonymObservation.calls,
    homonymPromptSha256:createHash('sha256').update(homonymPrompt).digest('hex').toUpperCase() });
  const missing = await send('Dame aplicaciones de la compañía', 'MISSING-ANCHOR', null, null, null,
    { expectedKind:'clarification', allowEmpty:true });
  missing.expectedClarification = true; evidence.cases.push(missing);
  const notFound = await send('Dime roles de la pantalla SPEC006CHAT68QA_SCREEN_NOEXISTE en la aplicación SPEC006CHAT68QA_APP_A',
    'EXACT-NO-MATCH', 'SCREEN_ROLE', null, null, { expectedKind:'any', allowEmpty:true });
  notFound.expectedNoMatch = true; if(notFound.count!==0 || notFound.agentCalls!=='0')notFound.result='FAIL'; evidence.cases.push(notFound);
  const unsupportedPrompt='Dame dispositivos de la pantalla SPEC006CHAT68QA_SCREEN';
  const unsupported=await send(unsupportedPrompt,'UNSUPPORTED-RELATION','clarify',null,null,
    { expectedKind:'clarification', allowEmpty:true });
  evidence.cases.push(unsupported);

  await openChat();
  const followSeed = await send('Dime roles del usuario qa.chat68.vlady@example.test en la aplicación SPEC006CHAT68QA_APP_A',
    'FOLLOWUP-ROLE-USER-SEED','ROLE_USER','ROLE','SPEC006CHAT68QA_ADMIN');
  const follow = await send('Roles','FOLLOWUP-BARE-ROLES','ROLE_USER','ROLE','SPEC006CHAT68QA_ADMIN');
  follow.sameResultAsSeed = follow.catalogHmac===followSeed.catalogHmac && follow.count===followSeed.count;
  if(!follow.sameResultAsSeed)follow.result='FAIL';
  evidence.cases.push(followSeed,follow);

  await openChat();
  await openChat();
  const appABaselineFocused = await send('Dime roles del usuario qa.chat68.vlady@example.test en la aplicación SPEC006CHAT68QA_APP_A',
    'EXPLICIT-FILTER-BASELINE-APP-A','ROLE_USER','ROLE','SPEC006CHAT68QA_ADMIN');
  await openChat();
  const appBContext = await send('Dime roles del usuario qa.chat68.vlady@example.test en la aplicación SPEC006CHAT68QA_APP_B',
    'EXPLICIT-FILTER-CONTEXT-APP-B','ROLE_USER','ROLE','SPEC006CHAT68QA_ADMIN');
  const appAExplicit = await send('Dime roles del usuario qa.chat68.vlady@example.test en la aplicación SPEC006CHAT68QA_APP_A',
    'EXPLICIT-FILTER-OVERRIDES-APP-B','ROLE_USER','ROLE','SPEC006CHAT68QA_ADMIN');
  appAExplicit.explicitApplicationOverridesContext = appAExplicit.catalogHmac===appABaselineFocused.catalogHmac;
  if(!appAExplicit.explicitApplicationOverridesContext)appAExplicit.result='FAIL';
  evidence.cases.push(appABaselineFocused,appBContext,appAExplicit);

  // Click a selectable application from the same Angular response, then verify an explicit global catalog is not filtered by the badge.
  await openChat();
  const globalApplicationBaseline = await send('Dame aplicaciones','GLOBAL-APPLICATION-BASELINE','COMPANY_APPLICATION','APPLICATION','SPEC006CHAT68QA App A');
  await openChat();
  const badgeSeed = await send('Dame las aplicaciones de la compañía SPEC006CHAT68QA_COMPANY','BADGE-SEED','COMPANY_APPLICATION','APPLICATION','SPEC006CHAT68QA App A');
  const clickResult = await evaluate(`(()=>{const refs=window.__q022Refs.at(-1)??[];const target=[...document.querySelectorAll('[data-selectable-entity="APPLICATION"][data-entity-id]')].find(x=>(x.textContent??'').trim()==='SPEC006CHAT68QA App A');if(!target)return {clicked:false};const id=target.getAttribute('data-entity-id');if(!refs.some(x=>x.entityType==='APPLICATION'&&x.entityId===id&&x.displayLabel==='SPEC006CHAT68QA App A'))return {clicked:false};window.__q022BadgeId=id;target.click();return {clicked:true}})()`);
  const badgeVisible = clickResult.clicked ? await waitFor(()=>evaluate(`(()=>{const x=document.querySelector('[data-clipboard-box="APPLICATION"]');return !!x&&x.getAttribute('data-entity-id')===window.__q022BadgeId})()`),'BADGE_RENDER',12000).catch(()=>false) : false;
  const globalAfterBadge = await send('Dame todas las aplicaciones','GLOBAL-AFTER-BADGE','COMPANY_APPLICATION','APPLICATION','SPEC006CHAT68QA App A');
  globalAfterBadge.badgeSelected = badgeVisible;
  globalAfterBadge.noHiddenFilter = globalAfterBadge.hiddenFilterKeys.length===0;
  globalAfterBadge.sameResultAsGlobalBaseline = globalApplicationBaseline.catalogHmac===globalAfterBadge.catalogHmac;
  if(!badgeVisible||!globalAfterBadge.noHiddenFilter||!globalAfterBadge.sameResultAsGlobalBaseline)globalAfterBadge.result='FAIL';
  evidence.cases.push(globalApplicationBaseline,{...badgeSeed,id:'BADGE-SEED-LIST',operation:'COMPANY_APPLICATION/LTR'});
  evidence.cases.push(globalAfterBadge);
  }

  const globalCases = evidence.cases.filter(item => /^GLOBAL-(COMPANY|APPLICATION|SCREEN|ROLE|USER|DEVICE)-\d{2}$/.test(item.id)).length;
  const relationCases = evidence.cases.filter(item => item.id.startsWith('REL-')).length;
  const matrixGlobalCases = evidence.cases.filter(item => /^GLOBAL-(COMPANY|APPLICATION|SCREEN|ROLE|USER|DEVICE)-\d{2}$/.test(item.id));
  evidence.matrix = { globalFormsPerEntity: 17, globalEntities: new Set(matrixGlobalCases.map(item => item.id.split('-')[1])).size,
    globalCases, relationFormsPerOperation: 17, directedOperations: new Set(evidence.cases.filter(item => item.id.startsWith('REL-')).map(item => item.operation)).size,
    relationCases, focusedCases: evidence.cases.length - globalCases - relationCases };
  evidence.result = evidence.cases.every(item=>item.result==='PASS') ? 'PASS_Q022_T066_ACCEPTANCE' : 'FAIL_Q022_T066';
} catch (error) {
  evidence.result = 'BLOCKED_OR_FAILED';
  evidence.failureCode = String(error?.message ?? 'UNKNOWN_FAILURE').replace(/[^A-Z0-9_:-]/gi,'_').slice(0,120);
} finally {
  if (browser && socket?.readyState===WebSocket.OPEN) {
    if(loggedIn) {
      try { evidence.logoutStatus=await evaluate(`(async()=>{const token=sessionStorage.getItem('faro.refreshToken');sessionStorage.removeItem('faro.refreshToken');if(!token)return null;const r=await fetch('/api/auth/logout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({refreshToken:token,applicationCode:'ELFARO'})});return r.status})()`); } catch { evidence.logoutStatus=null; }
    }
    await cdp('Browser.close').catch(()=>{}); socket.close();
  }
  if(browser&&!browser.killed)browser.kill();
  await rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:200}).catch(()=>{evidence.profileRemovalCompleted=false;});
  hmacKey.fill(0);
  evidence.cleanedIsolatedProfile=true; evidence.finishedAt=new Date().toISOString();
  await writeFile(evidencePath,`${JSON.stringify(evidence,null,2)}\n`,'utf8');
  process.stdout.write(JSON.stringify({result:evidence.result,caseCount:evidence.cases.length,matrix:evidence.matrix,
    loginStatus:evidence.loginStatus,logoutStatus:evidence.logoutStatus,failureCode:evidence.failureCode??null})+'\n');
}
if(evidence.result!=='PASS_Q022_T066_ACCEPTANCE')process.exitCode=1;


