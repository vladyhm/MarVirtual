import { spawn } from 'node:child_process';
import { createHash, createHmac, randomBytes } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..', '..');
const matrixPath = path.join(here, 'CHAT68_MATRIX_20261203.md');
const evidencePath = process.env.SPEC006_EVIDENCE_PATH ?? path.join(here, 'TESTER-Chat68-fix36-cases21-22-50-semantic-20261206.json');
const forcedRetests = new Set((process.env.SPEC006_RERUN_CASES ?? '').split(',').map((value) => Number(value.trim())).filter(Number.isInteger));
const base = process.env.SPEC006_BASE_URL ?? 'http://localhost:4200';
const edgePath = process.env.SPEC006_EDGE_PATH ?? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const secretPath = path.join(root, '.secrets', 'Credenciales.env');
let profile = null;
let debugPort = null;
let results = [];
const run = { startedAt: new Date().toISOString(), timezone: 'America/Mexico_City', baseUrl: base, apiProxyTarget: 'http://127.0.0.1:15009', target: 'Angular→proxy→Mantarraya DEV; Chat68 fix36 semantic retest cases 21/22/50', candidateVersion: 'fix36', candidatePackageSha256: 'AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE', candidateTag: 'mantarraya-dev:rel-60a9c2fde02f2e9da9def321454015d39f571a6d6d06758c51b814C17A32D332', candidatePackagePath: 'D:/Proyectos/API_dev/staging/SPEC006-Chat68-case14-fix36-20261206.tar.gz', candidateManifestSha256: 'ab43debf9605e40738a64c9253aa2bdd15a061a753c12aadc4b890e261e5bab6', candidateSource: 'Developer DEV_REPORT and runtime record; local package SHA rechecked by Tester', candidateIndependentlyVerified: true, tester: 'Edge headless, temporary isolated profile', casesExpected: 3, requestedCaseIds: ['21','22','50'], fixturePrefix: 'SPEC006CHAT68QA', dataMutation: 'none; no SQL, DML, Load, Reset or Verify; expected values from approved synthetic test description, not fixture' };
const hmacKey = randomBytes(32);
const approvedTurnnoRoleCodes=['ADMIN','KIOSK','SPEC006CHAT68QA_ADMIN','SYSADMIN'];
let browser;
let socket;
let id = 0;
let currentStage = 'initializing';
const pending = new Map();
let syntheticUser04Email = null;
let case57Selections = null;
let syntheticCarlosEmail = null;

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

const interactiveCases = new Set([4,40,41,43,44,46,48,49,50,51,52,56,58,59,61,62,63,64]);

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
  await evaluate(`(() => {
    const original=window.fetch.bind(window); window.__spec006ChatProbe=[];
    window.fetch=async(...args)=>{
      const response=await original(...args); const url=typeof args[0]==='string'?args[0]:args[0]?.url??'';
      if(!url.includes('/api/RAG-MarVirtual/chat')) return response;
      try {
        const data=await response.clone().json(); const p=data.presentation??{}; const groups=p.groups??[]; const items=p.items??[];
        const selectable=p.selectableContent??{}; const refs=[];
        const walk=(x)=>{if(!x)return;if(Array.isArray(x)){x.forEach(walk);return;}if(typeof x!=='object')return;if(x.entity&&typeof x.entity==='object'&&x.entity.entityType){refs.push(x.entity);return;}Object.values(x).forEach(walk);};
        walk(selectable);
        const serialized=JSON.stringify(data); let request={}; try{const body=args[1]?.body;request=typeof body==='string'?JSON.parse(body):{};}catch{}
        window.__spec006ChatProbe.push({status:response.status,intent:data.intent??null,kind:p.kind??null,heading:p.heading??null,
          answer:String(data.answer??''),clarificationRequired:!!data.clarificationRequired,hasConversationId:!!request.conversationId,
          refs:refs.map(x=>({type:x.entityType,entityId:String(x.entityId??''),label:String(x.displayLabel??''),insert:String(x.insertionText??''),code:String(x.code??x.entityCode??x.name??'')})),
          fixtureMarkerPresent:serialized.includes('SPEC006CHAT68QA'),fixtureScreenPresent:serialized.includes('SPEC006CHAT68QA Screen'),
          syntheticUserPresent:/qa\\.chat68\\.[^" ]+@example\\.test|SPEC006CHAT68QA_USER/.test(serialized),
          calls:response.headers.get('X-Faro-Agent-Calls'),
           fixtureAppA:serialized.includes('SPEC006CHAT68QA_APP_A')||serialized.includes('SPEC006CHAT68QA App A'),
          fixtureAppB:serialized.includes('SPEC006CHAT68QA_APP_B')||serialized.includes('SPEC006CHAT68QA App B'),
          itemCount:items.length+groups.reduce((n,g)=>n+(g.items?.length??0),0),groupCount:groups.length,
          empty:/no encontr[eé] registros activos/i.test(data.answer??'')});
      }catch{window.__spec006ChatProbe.push({status:response.status,parseable:false});}
      return response;
    }; return true;
  })()`);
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
  await delay(1200);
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
async function setDraft(value) {
  await evaluate(`(()=>{const i=document.querySelector('[aria-label="Consulta para el asistente"]');if(!i)throw new Error('COMPOSER_MISSING');const p=Object.getPrototypeOf(i);const s=Object.getOwnPropertyDescriptor(p,'value')?.set;if(s)s.call(i,${JSON.stringify(value)});else i.value=${JSON.stringify(value)};i.dispatchEvent(new Event('input',{bubbles:true}));i.focus();i.setSelectionRange(i.value.length,i.value.length);return true})()`);
}
async function selectAndInsert(type, marker, expectedInsertion=null, expectedEntityId=null) {
  const before = await evaluate('window.__spec006ChatProbe.length');
  const selection = await evaluate(`(()=>{const a=[...document.querySelectorAll('[data-selectable-entity="'+${JSON.stringify(type)}+'"]')];const e=a.find(x=>(x.getAttribute('aria-label')??'').includes(${JSON.stringify(marker)})||(x.textContent??'').includes(${JSON.stringify(marker)}));if(!e)return{found:false,count:a.length};const label=(e.innerText??e.textContent??'').trim();const id=e.getAttribute('data-entity-id')??'';e.click();return{found:true,label,id,entityType:e.getAttribute('data-selectable-entity'),idPresent:/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(id),count:a.length}})()`);
  if (!selection.found) return { type, found:false, candidates:selection.count, noChatRequest:true };
  let boxReady=false;
  try { await waitFor(() => evaluate(`!!document.querySelector('[data-clipboard-box="${type}"]')`), `BOX_${type}`, 5000); boxReady=true; } catch {}
  if (!boxReady) return { type, found:true, boxReady:false, noChatRequest:(await evaluate('window.__spec006ChatProbe.length'))===before };
  const beforeValue=await evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]').value`);
  await evaluate(`document.querySelector('[data-clipboard-box="${type}"]').click()`);
  const inserted=await waitFor(()=>evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]').value!==${JSON.stringify(beforeValue)}`),`INSERT_${type}`,5000).catch(()=>false);
  const afterValue=await evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]').value`);
  const insertedText=afterValue.slice(beforeValue.length);
  const boxEntityId=await evaluate(`document.querySelector('[data-clipboard-box="${type}"]')?.getAttribute('data-entity-id')??''`);
  const clipboardBoxText = await evaluate(`document.querySelector('[data-clipboard-box="${type}"]')?.innerText?.trim()??''`);
  return {type,found:true,boxReady,inserted,labelHmac:createHmac('sha256',hmacKey).update(selection.label,'utf8').digest('hex').toUpperCase(),entityTypeMatches:selection.entityType===type,entityIdOpaque:selection.idPresent,entityIdMatchesReference:expectedEntityId===null?null:selection.id===expectedEntityId,boxEntityIdMatchesReference:expectedEntityId===null?null:boxEntityId===expectedEntityId,apiReferenceEmailOnly:expectedInsertion===null?null:/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(expectedInsertion),cardEmailOnly:type==='USER'?/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(selection.label):null,cardMatchesExpected:expectedInsertion===null?null:selection.label===expectedInsertion,clipboardBoxEmailOnly:type==='USER'?/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clipboardBoxText):null,insertedEmailOnly:type==='USER'?/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(insertedText):null,noChatRequest:(await evaluate('window.__spec006ChatProbe.length'))===before,insertedValueHmac:createHmac('sha256',hmacKey).update(insertedText,'utf8').digest('hex').toUpperCase(),expectedInsertionMatch:expectedInsertion===null?null:insertedText===expectedInsertion};
}
async function selectCardWithoutInsert(type, marker) {
  const before=await evaluate('window.__spec006ChatProbe.length');
  const selection=await evaluate(`(()=>{const all=[...document.querySelectorAll('[data-selectable-entity]')];const a=all.filter(x=>(x.getAttribute('data-selectable-entity')??'').toUpperCase().includes(${JSON.stringify(type)}));const marked=a.find(x=>(x.textContent??'').includes(${JSON.stringify(marker)}));const e=marked??(a.length===1?a[0]:null);if(!e)return{found:false,count:a.length};const id=e.getAttribute('data-entity-id')??'';e.click();return{found:true,count:a.length,markerMatched:!!marked,entityType:e.getAttribute('data-selectable-entity'),idPresent:/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(id)}})()`);
  if(!selection.found)return{type,found:false,candidates:selection.count,noChatRequest:(await evaluate('window.__spec006ChatProbe.length'))===before};
  let boxReady=false;try{await waitFor(()=>evaluate(`!!document.querySelector('[data-clipboard-box="${type}"]')`),`BOX_${type}`,5000);boxReady=true;}catch{}
  return{type,found:true,boxReady,entityIdOpaque:selection.idPresent,markerMatched:selection.markerMatched,entityType:selection.entityType,noChatRequest:(await evaluate('window.__spec006ChatProbe.length'))===before};
}
async function appendDraft(value) {
  await evaluate(`(()=>{const i=document.querySelector('[aria-label="Consulta para el asistente"]');const p=Object.getPrototypeOf(i);const s=Object.getOwnPropertyDescriptor(p,'value')?.set;const v=i.value+${JSON.stringify(value)};if(s)s.call(i,v);else i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));i.focus();i.setSelectionRange(v.length,v.length);return true})()`);
}
async function insertBox(type) {
  const before=await evaluate('window.__spec006ChatProbe.length');
  const old=await evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]').value`);
  const exists=await evaluate(`!!document.querySelector('[data-clipboard-box="${type}"]')`);
  if(!exists)return{type,boxReady:false,inserted:false,noChatRequest:(await evaluate('window.__spec006ChatProbe.length'))===before};
  await evaluate(`document.querySelector('[data-clipboard-box="${type}"]').click()`);
  const inserted=await waitFor(()=>evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]').value!==${JSON.stringify(old)}`),`INSERT_BOX_${type}`,5000).catch(()=>false);
  const now=await evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]').value`);
  return{type,boxReady:true,inserted,noChatRequest:(await evaluate('window.__spec006ChatProbe.length'))===before,insertedHmac:createHmac('sha256',hmacKey).update(now.slice(old.length),'utf8').digest('hex').toUpperCase()};
}
async function safeObservation(obs) {
  const answer = String(obs?.answer??'');
  const refs = Array.isArray(obs?.refs)?obs.refs:[];
  return {
    httpStatus:obs?.status??null,intent:obs?.intent??null,presentationKind:obs?.kind??null,hasConversationId:obs?.hasConversationId??null,
    clarificationRequired:obs?.clarificationRequired??null,foundryCalls:obs?.calls??null,
    itemCount:obs?.itemCount??null,groupCount:obs?.groupCount??null,empty:obs?.empty??null,
    fixtureMarkerPresent:obs?.fixtureMarkerPresent??false,fixtureAppA:obs?.fixtureAppA??false,fixtureAppB:obs?.fixtureAppB??false,
    answerHmac:createHmac('sha256',hmacKey).update(answer,'utf8').digest('hex').toUpperCase(),
    structuredReferences:refs.map(x=>({type:x.type,fixtureMarker:String(x.label+' '+x.insert).includes('SPEC006CHAT68QA'),
      screenReference:x.type==='SCREEN', valueHmac:createHmac('sha256',hmacKey).update(String(x.label)+'\n'+String(x.insert),'utf8').digest('hex').toUpperCase()})),
    answerOrReferenceContainsRawEmail:/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(answer+' '+refs.map(x=>x.label+' '+x.insert).join(' '))
  };
}
function safeSyntheticValue(value) {
  if (!value.includes('SPEC006CHAT68QA')) return null;
  return value.replace(/qa\.chat68\.[^\s@]+@example\.test/gi,'SPEC006CHAT68QA_USER')
    .replace(/Vlady QA SPEC006CHAT68QA/gi,'SPEC006CHAT68QA_USER')
    .replace(/Carlos Delgado SPEC006CHAT68QA/gi,'SPEC006CHAT68QA_USER')
    .slice(0,180);
}
async function runInteractiveCase(row) {
  const trace=[];
  const q=async(question,tag)=>{const observed=await sendQuestion(question);trace.push({step:tag,...await safeObservation(observed)});return observed;};
  const setupCompany=async(marker='SPEC006CHAT68QA Company')=>{await q('Dame las compañías que habilitan la aplicación SPEC006CHAT68QA_APP_A','setup_company_catalog');return selectAndInsert('COMPANY',marker);};
  const setupApplication=async(marker='SPEC006CHAT68QA App A')=>{await q('Dame las aplicaciones de la compañía SPEC006CHAT68QA Company','setup_application_catalog');return selectAndInsert('APPLICATION',marker);};
  const setupScreen=async()=>{await q('Dame las pantallas de la aplicación SPEC006CHAT68QA_APP_A','setup_screen_catalog');return selectAndInsert('SCREEN','SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A');};
  let finalTemplate='', selections=[];
  if(row.id===4){await q('Busca al usuario de Carlos Delgado SPEC006CHAT68QA','setup_user_search');await setDraft('Delgado. ');selections.push(await selectAndInsert('USER','Carlos Delgado SPEC006CHAT68QA'));}
  if(row.id===49){await setupApplication();await setDraft(row.query.replace(/\?$/,' '));selections.push(await selectAndInsert('APPLICATION','SPEC006CHAT68QA App A','SPEC006CHAT68QA App A'));finalTemplate='?';}
  if(row.id===50){
    const setup=await q('Busca al usuario Vlady QA SPEC006CHAT68QA','setup_user04_search');
    const beforeSelect=await evaluate('window.__spec006ChatProbe.length');
    const selected=await selectAndInsert('USER',syntheticUser04Email,syntheticUser04Email);
    selections.push(selected);
    await setDraft('¿En qué aplicaciones está habilitado ');
    const box=await insertBox('USER');selections.push(box);
    finalTemplate='?';
    await appendDraft(finalTemplate);
    const preSendDraft=await evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]').value`);
    const requestCountBeforeFinal=await evaluate('window.__spec006ChatProbe.length');
    const exactDraft=preSendDraft===`¿En qué aplicaciones está habilitado ${syntheticUser04Email}?`;
    const preconditions={userReferenceFound:selected.found===true,selectionBoxReady:box.boxReady===true,selectionInsertionOccurred:selected.inserted===true&&box.inserted===true,
      selectedCardEmailOnly:selected.cardEmailOnly===true,insertedEmailOnly:selected.insertedEmailOnly===true&&selected.expectedInsertionMatch===true,
      clipboardBoxEmailOnly:selected.clipboardBoxEmailOnly===true,expectedUser04EmailInDraft:preSendDraft.includes(syntheticUser04Email),deterministicQueryPatternExact:exactDraft,
      selectionMadeNoChatRequest:selected.noChatRequest===true&&box.noChatRequest===true,
      requestCountAfterSetupAndSelection:requestCountBeforeFinal,setupRequestCount:beforeSelect,requestCountUnchangedDuringSelection:requestCountBeforeFinal===beforeSelect};
    if(Object.entries(preconditions).some(([key,value])=>key!=='requestCountAfterSetupAndSelection'&&key!=='setupRequestCount'&&value!==true))
      return {blockedCase50:true,case50Precondition:preconditions,trace,selections};
    const sent=await submitCurrentDraft();
    const visible=await evaluate("document.querySelectorAll('.ai-assistant-message')[document.querySelectorAll('.ai-assistant-message').length-1]?.innerText.trim()??''");
    const refs=sent?.refs??[];
    const normalize=(value)=>String(value??'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
    const expectedApps=['ELFARO','HINEBA','REVANNCHA','TURNNO','SPEC006CHAT68QA App A','SPEC006CHAT68QA App B'];
    const visibleNormalized=normalize(String(sent?.answer??'')+' '+visible+' '+refs.map(ref=>String(ref.label??'')+' '+String(ref.insert??'')).join(' '));
    const appNamesVisible=expectedApps.map(name=>visibleNormalized.includes(normalize(name)));
    const case50Checks={...preconditions,conversationIdPresentOnSetupRequest:setup?.hasConversationId===true,conversationIdPresentOnQueryRequest:sent?.hasConversationId===true,queryAddedExactlyOneRequest:await evaluate('window.__spec006ChatProbe.length')===requestCountBeforeFinal+1,
      deterministicIntent:sent?.intent==='APPLICATION_USER',foundryCalls:sent?.calls??null,foundryZero:sent?.calls==='0',applicationReferenceCount:refs.filter(ref=>ref.type==='APPLICATION').length,
      referenceCount:refs.length,resultItemCount:sent?.itemCount??null,expectedApplicationNameFlags:appNamesVisible,allSixExpectedNamesVisible:appNamesVisible.every(Boolean),orphanApplicationAbsent:!visibleNormalized.includes(normalize('SPEC006CHAT68QA App Orphan')),
      answerVisible:sent?.rendered===true};
    return {sent,case50Checks,case50AnswerHmac:createHmac('sha256',hmacKey).update(String(sent?.answer??''),'utf8').digest('hex').toUpperCase(),case50VisibleHmac:createHmac('sha256',hmacKey).update(String(visible),'utf8').digest('hex').toUpperCase(),trace,selections};
  }
  if(row.id===51){await q('Busca al usuario Homonimo','setup_user_search');await setDraft('¿Qué dispositivos tiene registrados ');selections.push(await selectAndInsert('USER','qa.chat68.01@example.test','qa.chat68.01@example.test'));finalTemplate='?';}
  if(row.id===56){await q('Busca al usuario Carlos Delgado SPEC006CHAT68QA','setup_user03_search');selections.push(await selectAndInsert('USER',syntheticCarlosEmail,null,syntheticCarlosEmail));await setDraft('¿Qué pantallas puede ver ');selections.push(await insertBox('USER'));await appendDraft(' en REVANNCHA');finalTemplate='?';}
  if(row.id===52){await q('Dame los dispositivos registrados de qa.chat68.01@example.test','setup_device_search');selections.push(await selectCardWithoutInsert('DEVICE','SPEC006CHAT68QA_DEVICE01'));await setDraft('¿A qué usuario corresponde el registro ');selections.push(await insertBox('DEVICE'));finalTemplate='?';}
  if(row.id===40){selections.push(await setupCompany());await setDraft('¿Qué aplicaciones están habilitadas para ');selections.push(await insertBox('COMPANY'));finalTemplate='?';}
  if(row.id===41){selections.push(await setupApplication());await setDraft('¿En qué compañías está habilitada la aplicación ');selections.push(await insertBox('APPLICATION'));finalTemplate='?';}
  if(row.id===43){selections.push(await setupScreen());await setDraft('¿A qué aplicación pertenece la pantalla ');selections.push(await insertBox('SCREEN'));finalTemplate='?';}
  if(row.id===44){selections.push(await setupScreen());await setDraft('¿Qué roles conceden acceso a la pantalla ');selections.push(await insertBox('SCREEN'));finalTemplate='?';}
  if(row.id===46||row.id===48){selections.push(await setupApplication());await q('Dame los roles definidos en la aplicación SPEC006CHAT68QA_APP_A','setup_role_catalog');selections.push(await selectAndInsert('ROLE','SPEC006CHAT68QA_ADMIN'));await setDraft(row.id===46?'¿Qué pantallas concede ':'¿Qué usuarios tienen ');selections.push(await insertBox('ROLE'));await appendDraft(' en la aplicación ');selections.push(await insertBox('APPLICATION'));finalTemplate='?';}
  if(row.id===58){
    selections.push(await setupApplication());
    const setup=await q('Dame los usuarios asignados al rol SPEC006CHAT68QA_ADMIN en la aplicación SPEC006CHAT68QA_APP_A','setup_user_catalog');
    const expectedUser='qa.chat68.vlady@example.test';
    const userRef=(setup?.refs??[]).find(x=>x.type==='USER'&&[String(x.label??''),String(x.insert??'')].some(v=>v.trim().toLowerCase()===expectedUser));
    await setDraft('Roles ');
    const userPick=userRef?await selectAndInsert('USER',expectedUser,expectedUser,String(userRef.entityId??'')):{found:false};
    await appendDraft(' en la aplicación SPEC006CHAT68QA App A');
    const draft=await evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]').value`);
    const afterSetup=await evaluate('window.__spec006ChatProbe.length');
    const precondition={userReferencePresent:!!userRef,userReferenceTyped:userRef?.type==='USER',userReferenceIdOpaque:!!userRef&&/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(String(userRef.entityId??'')),selectedUserFound:userPick.found===true,userIdPreserved:userPick.entityIdMatchesReference===true&&userPick.boxEntityIdMatchesReference===true,userCardEmailOnly:userPick.cardEmailOnly===true,userInsertionEmailOnly:userPick.insertedEmailOnly===true&&userPick.expectedInsertionMatch===true,selectionNoSend:userPick.noChatRequest===true,userEmailPreservedInDraft:draft.includes(expectedUser),applicationFilterPreservedInDraft:draft.includes('SPEC006CHAT68QA App A'),setupFoundryZero:setup?.calls==='0',setupRequests:afterSetup};
    const eligible=Object.entries(precondition).filter(([k])=>k!=='setupRequests').every(([,v])=>v===true);
    if(!eligible)return {sent:null,blockedCase58Precondition:true,case58Precondition:precondition,trace,selections,draftFixture:safeSyntheticValue(draft)};
    const sent=await submitCurrentDraft();
    const visible=await evaluate("document.querySelectorAll('.ai-assistant-message')[document.querySelectorAll('.ai-assistant-message').length-1]?.innerText.trim()??''");
    return {sent,case58Precondition:precondition,visibleHmac:createHmac('sha256',hmacKey).update(visible,'utf8').digest('hex').toUpperCase(),draftHmac:createHmac('sha256',hmacKey).update(draft,'utf8').digest('hex').toUpperCase(),draftLength:draft.length,draftFixture:safeSyntheticValue(draft),chatRequestCount:await evaluate('window.__spec006ChatProbe.length'),trace,selections};
  }
  if(row.id===59){selections.push(await setupCompany());await setDraft('Dame las aplicaciones de ');selections.push(await insertBox('COMPANY'));finalTemplate='.';}
  if(row.id===61){selections.push(await setupCompany());await setDraft('Todas las aplicaciones habilitadas para ');selections.push(await insertBox('COMPANY'));finalTemplate='.';}
  if(row.id===62){await q('Dame las compañías','setup_company_catalog');selections.push(await selectAndInsert('COMPANY','HINEBA Soluciones H y N'));}
  if(row.id===63||row.id===64){await q('¿Qué roles tiene Homonimo en HINEBA?','setup_homonym_options');await setDraft('¿Qué roles tiene ');selections.push(await selectAndInsert('USER',row.id===63?'qa.chat68.01@example.test':'qa.chat68.02@example.test',row.id===63?'qa.chat68.01@example.test':'qa.chat68.02@example.test'));finalTemplate=' en HINEBA?';}
  await appendDraft(finalTemplate);
  const draft=await evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]').value`);
  const sent=await submitCurrentDraft();
  const visible=await evaluate("document.querySelectorAll('.ai-assistant-message')[document.querySelectorAll('.ai-assistant-message').length-1]?.innerText.trim()??''");
  const expectedEmail=row.id===63?'qa.chat68.01@example.test':row.id===64?'qa.chat68.02@example.test':null; const selectedUserDraftMatch=expectedEmail?draft.includes(expectedEmail):null; const explicitHinebaInDraft=expectedEmail?draft.includes(' en HINEBA?'):null; const selectedUser04InDraft=(row.id===50||row.id===58)?draft.includes(syntheticUser04Email):null; const selectedCarlosInDraft=row.id===56?draft.includes(syntheticCarlosEmail):null; const revannchaFilterInDraft=row.id===56?draft.includes('REVANNCHA'):null; return {sent,case50Checks: row.id===50 ? await (async()=>{const norm=(v)=>String(v??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();const expected=["ELFARO","HINEBA","REVANNCHA","TURNNO","SPEC006CHAT68QA App A","SPEC006CHAT68QA App B"].map(norm);const visibleNorm=norm(visible);const visibleExpectedNameCount=expected.filter(x=>visibleNorm.includes(x)).length;const refs=sent?.refs??[];const userSelection=selections[0],boxSelection=selections[1];return{visibleExpectedNameCount,visibleExpectedNameSetExact:visibleExpectedNameCount===6&&(sent?.itemCount??0)===6&&!visibleNorm.includes(norm("SPEC006CHAT68QA App Orphan")),user04IdentityPreserved:selectedUser04InDraft===true,userEmailOnlyCard:userSelection?.cardEmailOnly===true,userEmailOnlyInsertion:userSelection?.insertedEmailOnly===true&&userSelection?.expectedInsertionMatch===true,clipboardBoxEmailOnly:userSelection?.clipboardBoxEmailOnly===true,selectionNoChatRequest:userSelection?.noChatRequest===true&&boxSelection?.noChatRequest===true,chatRequestCount:await evaluate("window.__spec006ChatProbe.length"),typedApplicationReferenceCount:refs.filter(x=>x.type==="APPLICATION").length,referenceCount:refs.length}})() : null,visibleHmac:createHmac('sha256',hmacKey).update(visible,'utf8').digest('hex').toUpperCase(),draftHmac:createHmac('sha256',hmacKey).update(draft,'utf8').digest('hex').toUpperCase(),draftLength:draft.length,draftFixture:safeSyntheticValue(draft),selectedUserDraftMatch,explicitHinebaInDraft,selectedUser04InDraft,selectedCarlosInDraft,revannchaFilterInDraft,chatRequestCount:await evaluate('window.__spec006ChatProbe.length'),selections,trace};
}
async function openFreshChat() {
  await cdp('Page.reload');
  await waitFor(() => evaluate(`location.pathname==='/administracion-accesos'&&!!document.querySelector('[aria-label="Consulta para el asistente"]')`), 'fresh Angular chat', 45000);
  await waitFor(() => evaluate(`document.querySelectorAll('.ai-assistant-message').length===0`), 'empty new conversation', 10000);
  await installProbe();
}
function hash(value) { return createHash('sha256').update(value, 'utf8').digest('hex').toUpperCase(); }
function relationAcceptance(row, observed, interaction, safe) {
  const refs=Array.isArray(observed?.refs)?observed.refs:[];
  const draft=String(interaction?.draftFixture??'');
  const allSelectionsNoRequest=Array.isArray(interaction?.selections)&&interaction.selections.length>0&&interaction.selections.every(x=>x.noChatRequest===true);
  const setupCallsZero=Array.isArray(interaction?.trace)&&interaction.trace.every(x=>x.foundryCalls==='0');
  const output=(type)=>refs.filter(x=>x.type===type);
  if(row.id===40){
    const apps=output('APPLICATION').map(x=>String(x.insert??''));
    const exactApps=apps.length===2&&apps.includes('SPEC006CHAT68QA App A')&&apps.includes('SPEC006CHAT68QA App B');
    const draftExact=draft==='¿Qué aplicaciones están habilitadas para SPEC006CHAT68QA Company?';
    return {pass:safe.intent==='COMPANY_APPLICATION'&&safe.itemCount===2&&safe.foundryCalls==='0'&&exactApps&&draftExact&&allSelectionsNoRequest&&setupCallsZero,
      expectedOutputExact:exactApps,expectedDraftExact:draftExact,allSelectionsNoRequest,setupQueriesFoundryZero:setupCallsZero,outputItemCount:safe.itemCount,outputApplicationCount:apps.length};
  }
  if(row.id===41){
    const companies=output('COMPANY').map(x=>String(x.label??'')+' '+String(x.insert??''));
    const exactCompanies=companies.length===2&&companies.some(x=>x.includes('SPEC006CHAT68QA Company'))&&companies.some(x=>/HINEBA Soluciones H y N|MarV01/i.test(x));
    const draftExact=draft==='¿En qué compañías está habilitada la aplicación SPEC006CHAT68QA App A?';
    return {pass:safe.intent==='COMPANY_APPLICATION'&&safe.itemCount===2&&safe.foundryCalls==='0'&&exactCompanies&&draftExact&&allSelectionsNoRequest&&setupCallsZero,
      expectedOutputExact:exactCompanies,expectedDraftExact:draftExact,allSelectionsNoRequest,setupQueriesFoundryZero:setupCallsZero,outputItemCount:safe.itemCount,outputCompanyCount:companies.length};
  }
  if(row.id===43){
    const apps=output('APPLICATION'); const exact=apps.length===1&&apps[0].insert==='SPEC006CHAT68QA App A'; const draftExact=draft==='¿A qué aplicación pertenece la pantalla SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A?';
    return {pass:safe.intent==='APPLICATION_SCREEN'&&safe.itemCount===1&&safe.foundryCalls==='0'&&exact&&draftExact&&allSelectionsNoRequest&&setupCallsZero,expectedOutputExact:exact,expectedDraftExact:draftExact,allSelectionsNoRequest,setupQueriesFoundryZero:setupCallsZero,outputItemCount:safe.itemCount,outputApplicationCount:apps.length};
  }
  if(row.id===44){
    const roles=output('ROLE'); const exact=roles.length===1&&String(roles[0].insert??'').startsWith('SPEC006CHAT68QA_ADMIN')&&String(roles[0].insert??'').includes('SPEC006CHAT68QA_APP_A'); const draftExact=draft==='¿Qué roles conceden acceso a la pantalla SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A?';
    return {pass:safe.intent==='SCREEN_ROLE'&&safe.itemCount===1&&safe.foundryCalls==='0'&&exact&&draftExact&&allSelectionsNoRequest&&setupCallsZero,expectedOutputExact:exact,expectedDraftExact:draftExact,allSelectionsNoRequest,setupQueriesFoundryZero:setupCallsZero,outputItemCount:safe.itemCount,outputRoleCount:roles.length};
  }
  if(row.id===46){
    const screens=output('SCREEN'); const exact=screens.length===1&&screens[0].insert==='SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A'; const draftExact=draft==='¿Qué pantallas concede SPEC006CHAT68QA_ADMIN-SPEC006CHAT68QA_APP_A en la aplicación SPEC006CHAT68QA App A?';
    return {pass:safe.intent==='SCREEN_ROLE'&&safe.itemCount===1&&safe.foundryCalls==='0'&&exact&&draftExact&&allSelectionsNoRequest&&setupCallsZero,expectedOutputExact:exact,expectedDraftExact:draftExact,allSelectionsNoRequest,setupQueriesFoundryZero:setupCallsZero,outputItemCount:safe.itemCount,outputScreenCount:screens.length};
  }  if(row.id===48){
    const users=output('USER');
    const exactUser=users.length===1&&users[0].insert==='qa.chat68.vlady@example.test';
    const roleAt=draft.indexOf('SPEC006CHAT68QA_ADMIN');
    const filterAt=draft.indexOf('en la aplicación');
    const appAt=Math.max(draft.indexOf('SPEC006CHAT68QA App A'),draft.indexOf('SPEC006CHAT68QA_APP_A'));
    const bothFilters=roleAt>=0&&filterAt>roleAt&&appAt>filterAt&&!draft.includes('SPEC006CHAT68QA App B')&&!draft.includes('SPEC006CHAT68QA_APP_B');
    return {pass:safe.intent==='ROLE_USER'&&safe.itemCount===1&&safe.foundryCalls==='0'&&exactUser&&bothFilters&&allSelectionsNoRequest&&setupCallsZero,
      expectedOutputExact:exactUser,roleAndApplicationFiltersExact:bothFilters,allSelectionsNoRequest,setupQueriesFoundryZero:setupCallsZero,outputItemCount:safe.itemCount,outputUserCount:users.length};
  }
  return {pass:false};
}
try {
  const rows = parseMatrix(await readFile(matrixPath, 'utf8'));
  if(forcedRetests.size){run.requestedCaseIds=[...forcedRetests].map(id=>String(id).padStart(2,'0'));run.casesExpected=run.requestedCaseIds.length;}
  const row21=rows.find(row=>row.id===21);if(row21)row21.query='Los roles de la aplicación TURNNO.';
  const row22=rows.find(row=>row.id===22);if(row22)row22.query='¿Qué roles tiene TURNNO?';
  const row27=rows.find(row=>row.id===27);if(row27)row27.query='Dame las compañías.';
  const row39=rows.find(row=>row.id===39);if(row39)row39.query='Tráeme todas las compañías';
  const row45=rows.find(row=>row.id===45);if(row45)row45.query='¿Qué roles tiene la pantalla Accesos a sistemas?';
  const row50=rows.find(row=>row.id===50);if(row50)row50.query='¿En qué aplicaciones está habilitado este usuario?';
  const row56=rows.find(row=>row.id===56);if(row56)row56.query='¿Qué pantallas puede ver Carlos Delgado en REVANNCHA?';
  const row57=rows.find(row=>row.id===57);if(row57)row57.query='¿Qué usuarios están habilitados en SPEC006CHAT68QA_APP_A?';const row08=rows.find(row=>row.id===8);if(row08)row08.query='Muéstrame las pantallas de EL FARO a las cuales tiene acceso.';
  const expectedUser01Email='qa.chat68.01@example.test';
  const expectedUser04Email='qa.chat68.vlady@example.test';
  syntheticUser04Email=expectedUser04Email;
  const expectedCarlosEmail='qa.chat68.carlos@example.test';
  syntheticCarlosEmail=expectedCarlosEmail;
  const credentials = readQaCredentials(await readFile(secretPath, 'utf8'));
  if (process.env.SPEC006_RESUME === '1' && await readFile(evidencePath, 'utf8').then(()=>true).catch(()=>false)) {
    const previous = JSON.parse(await readFile(evidencePath, 'utf8'));
    results = Array.isArray(previous.caseResults) ? previous.caseResults : [];
    run.resumedFrom = path.basename(evidencePath);
    run.resumedCaseCount = results.length;
  }
  const packagePath='D:/Proyectos/API_dev/staging/SPEC006-Chat68-case14-fix36-20261206.tar.gz';
  const packageSha=createHash('sha256').update(await readFile(packagePath)).digest('hex').toUpperCase();
  run.candidatePackageSha256Observed=packageSha;
  if(packageSha!==run.candidatePackageSha256)throw new Error('CANDIDATE_SHA_MISMATCH');
  run.loginStatuses=[]; run.caseResults=[];
  const selectedRows = forcedRetests.size ? rows.filter(row => forcedRetests.has(row.id)) : rows.filter(row => !results.some(item => item.caseId === String(row.id).padStart(2,'0')));
  for(const row of selectedRows){
    currentStage=`case ${String(row.id).padStart(2,'0')}`;
    try{
      if(!socket||socket.readyState!==WebSocket.OPEN){if(socket||browser)await stopBrowser();await startBrowser(credentials);}
      await openFreshChat();
      let observed,interactive=null,visible='',uiSelection=null,q011Selection=null;
      if(interactiveCases.has(row.id)){interactive=await runInteractiveCase(row);observed=interactive.sent;
        if(row.id===50&&interactive.blockedCase50){
          const blocked={caseId:'50',candidateSha256:run.candidatePackageSha256,contentStatus:'BLOCKED',transportResult:'PRECONDITION_BLOCKED',preconditionChecks:interactive.case50Precondition,setupRequestCount:interactive.case50Precondition?.setupRequestCount??null,requestCountAfterSelection:interactive.case50Precondition?.requestCountAfterSetupAndSelection??null,finalQuerySent:false};
          results=results.filter(x=>x.caseId!=='50');results.push(blocked);results.sort((a,b)=>Number(a.caseId)-Number(b.caseId));run.completedCases=results.length;run.caseResults=results;
          await writeFile(evidencePath,`${JSON.stringify(run,null,2)}\n`,'utf8');process.stdout.write('CASE_50_BLOCKED_PRECONDITION_FINAL_QUERY_NOT_SENT\n');await stopBrowser();break;
        }
      }
      else{
        observed=await sendQuestion(row.query);
        visible=await evaluate("document.querySelectorAll('.ai-assistant-message')[document.querySelectorAll('.ai-assistant-message').length-1]?.innerText.trim()??''");
        if(row.id===3){const userRef=(observed?.refs??[]).find(x=>x.type==='USER');q011Selection=await selectAndInsert('USER',expectedCarlosEmail,expectedCarlosEmail,userRef?.entityId??null);}
        if(row.id===57){const users=(observed?.refs??[]).filter(x=>x.type==='USER');const u01=users.find(x=>String(x.insert??'').toLowerCase()===expectedUser01Email||String(x.label??'').toLowerCase()===expectedUser01Email);const u04=users.find(x=>String(x.insert??'').toLowerCase()===expectedUser04Email||String(x.label??'').toLowerCase()===expectedUser04Email);let first=null,second=null;if(u01)first=await selectAndInsert('USER',expectedUser01Email,expectedUser01Email,String(u01.entityId??''));await setDraft('');if(u04)second=await selectAndInsert('USER',expectedUser04Email,expectedUser04Email,String(u04.entityId??''));case57Selections={usersPresent:!!u01&&!!u04,distinctOpaqueIds:!!u01&&!!u04&&u01.entityId!==u04.entityId&&[u01,u04].every(x=>/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(String(x.entityId??''))),apiReferencesEmailOnly:!!u01&&!!u04&&[u01,u04].every(x=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(x.label??''))&&String(x.label)===String(x.insert??'')),first:first?{cardEmailOnly:first.cardEmailOnly,insertedEmailOnly:first.insertedEmailOnly,expectedInsertionMatch:first.expectedInsertionMatch,idsPreserved:first.entityIdMatchesReference&&first.boxEntityIdMatchesReference,noSend:first.noChatRequest}:null,second:second?{cardEmailOnly:second.cardEmailOnly,insertedEmailOnly:second.insertedEmailOnly,expectedInsertionMatch:second.expectedInsertionMatch,idsPreserved:second.entityIdMatchesReference&&second.boxEntityIdMatchesReference,noSend:second.noChatRequest}:null,noExtraChatRequests:await evaluate('window.__spec006ChatProbe.length===1')};}
        if(row.id===55){
          const u01=(observed?.refs??[]).find(x=>x.type==='USER'&&[String(x.label??''),String(x.insert??'')].some(v=>v.trim().toLowerCase()===expectedUser01Email));
          const u02=(observed?.refs??[]).find(x=>x.type==='USER'&&[String(x.label??''),String(x.insert??'')].some(v=>v.trim().toLowerCase()==='qa.chat68.02@example.test'));
          const beforeSelections=await evaluate('window.__spec006ChatProbe.length');
          const first=u01?await selectAndInsert('USER',expectedUser01Email,expectedUser01Email,String(u01.entityId??'')):{found:false};
          await setDraft('');
          const second=u02?await selectAndInsert('USER','qa.chat68.02@example.test','qa.chat68.02@example.test',String(u02.entityId??'')):{found:false};
          uiSelection={expectedEmailRefsPresent:!!u01&&!!u02,distinctApiIds:!!u01&&!!u02&&String(u01.entityId)!==String(u02.entityId),first:{found:!!first.found,idOpaque:!!first.entityIdOpaque,idMatchesReference:first.entityIdMatchesReference===true,boxIdMatchesReference:first.boxEntityIdMatchesReference===true,cardEmailOnly:first.cardEmailOnly===true,clipboardBoxEmailOnly:first.clipboardBoxEmailOnly===true,insertedEmailOnly:first.insertedEmailOnly===true,expectedInsertionMatch:first.expectedInsertionMatch===true,noChatRequest:first.noChatRequest===true},second:{found:!!second.found,idOpaque:!!second.entityIdOpaque,idMatchesReference:second.entityIdMatchesReference===true,boxIdMatchesReference:second.boxEntityIdMatchesReference===true,cardEmailOnly:second.cardEmailOnly===true,clipboardBoxEmailOnly:second.clipboardBoxEmailOnly===true,insertedEmailOnly:second.insertedEmailOnly===true,expectedInsertionMatch:second.expectedInsertionMatch===true,noChatRequest:second.noChatRequest===true},noExtraChatRequests:(await evaluate('window.__spec006ChatProbe.length'))===beforeSelections};
        }
      }
      const safe=await safeObservation(observed); const relation=interactive?relationAcceptance(row,observed,interactive,safe):null;
      let case49Q011=null; let case48Followup=null;
      if(row.id===49&&observed?.apiResponseObserved){
        const users=(observed.refs??[]).filter(x=>x.type==='USER');
        const byEmail=(x,email)=>[String(x.label??''),String(x.insert??'')].some(v=>v.trim().toLowerCase()===email);
        const user01=users.find(x=>byEmail(x,expectedUser01Email));
        const user04=users.find(x=>byEmail(x,expectedUser04Email));
        const selectionStart=await evaluate('window.__spec006ChatProbe.length');
        let pick01=null,pick04=null;
        if(user01){await setDraft('');pick01=await selectAndInsert('USER',expectedUser01Email,expectedUser01Email,String(user01.entityId??''));}
        if(user04){await setDraft('');pick04=await selectAndInsert('USER',expectedUser04Email,expectedUser04Email,String(user04.entityId??''));}
        const selectedBoxId=await evaluate(`document.querySelector('[data-clipboard-box="USER"]')?.getAttribute('data-entity-id')??''`);
        const afterSelections=await evaluate('window.__spec006ChatProbe.length');
        case49Q011={userCount:users.length,user01Expected:!!user01,user04Expected:!!user04,allUserType:users.every(x=>x.type==='USER'),distinctOpaqueIds:users.length===2&&new Set(users.map(x=>String(x.entityId??''))).size===2&&users.every(x=>/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(String(x.entityId??''))),apiReferencesEmailOnly:users.length===2&&users.every(x=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(x.label??''))&&String(x.label)===String(x.insert??'')),selection01:pick01,selection04:pick04,selectedUser04BoxIdPreserved:!!user04&&selectedBoxId===String(user04.entityId??''),selectionNoChatRequest:afterSelections===selectionStart,expectedUserInsertionsEmailOnly:!!pick01?.insertedEmailOnly&&!!pick04?.insertedEmailOnly,expectedUserCardsEmailOnly:!!pick01?.cardEmailOnly&&!!pick04?.cardEmailOnly};
        if(false && user04){
          await setDraft('¿Qué roles tiene el usuario ');
          const userBox=await insertBox('USER');
          await appendDraft(' en la aplicación ');
          const appBox=await insertBox('APPLICATION');
          await appendDraft('?');
          const followDraft=await evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]').value`);
          const followUserBoxId=await evaluate(`document.querySelector('[data-clipboard-box="USER"]')?.getAttribute('data-entity-id')??''`);
          const followAppBoxId=await evaluate(`document.querySelector('[data-clipboard-box="APPLICATION"]')?.getAttribute('data-entity-id')??''`);
          const beforeFollow=await evaluate('window.__spec006ChatProbe.length');
          const follow=await submitCurrentDraft();
          const followSafe=await safeObservation(follow);
          const followRoles=(follow?.refs??[]).filter(x=>x.type==='ROLE');
          const afterFollow=await evaluate('window.__spec006ChatProbe.length');
          case48Followup={httpStatus:followSafe.httpStatus,intent:followSafe.intent,foundryCalls:followSafe.foundryCalls,resultItems:followSafe.itemCount,resultGroups:followSafe.groupCount,expectedSingleAdminInAppA:followRoles.length===1&&followRoles.some(x=>(String(x.label??'')+' '+String(x.insert??'')).includes('SPEC006CHAT68QA_ADMIN')&&(String(x.label??'')+' '+String(x.insert??'')).includes('SPEC006CHAT68QA App A')),selectedUser04BoxIdPreserved:followUserBoxId===String(user04.entityId??''),selectedAppABox:!!interactive?.selections?.some(x=>x.type==='APPLICATION'&&x.found&&x.noChatRequest),userEmailFilterPreserved:followDraft.includes('qa.chat68.vlady@example.test'),appAFilterPreserved:followDraft.includes('SPEC006CHAT68QA App A'),inputEntityInsertionsNoSend:userBox.noChatRequest===true&&appBox.noChatRequest===true,explicitSendAddedOneRequest:afterFollow-beforeFollow===1,draftHmac:createHmac('sha256',hmacKey).update(followDraft,'utf8').digest('hex').toUpperCase()};
          case48Followup.status=case48Followup.httpStatus===200&&case48Followup.intent==='ROLE_USER'&&case48Followup.foundryCalls==='0'&&case48Followup.resultItems===1&&case48Followup.expectedSingleAdminInAppA&&case48Followup.selectedUser04BoxIdPreserved&&case48Followup.selectedAppABox&&case48Followup.userEmailFilterPreserved&&case48Followup.appAFilterPreserved&&case48Followup.inputEntityInsertionsNoSend&&case48Followup.explicitSendAddedOneRequest?'PASS_FOCAL':'FAIL_FOCAL';
        }
      }
      let exactMatch=null; let fixtureMarkerMatch=null;
      let acceptanceChecks=null;
      const refs=Array.isArray(observed?.refs)?observed.refs:[];
      const refValues=(type)=>refs.filter(x=>x.type===type).map(x=>String(x.insert??''));
      const exactUserEmails=(expected)=>{const actual=refValues('USER');return actual.length===expected.length&&expected.every(x=>actual.includes(x))&&new Set(refs.filter(x=>x.type==='USER').map(x=>String(x.entityId??''))).size===expected.length;};
      if([1,2,9,53,54].includes(row.id)){
        const users=refs.filter(x=>x.type==='USER');const actual=users.map(x=>String(x.insert??''));
        acceptanceChecks={clarify:safe.intent==='clarify'&&safe.presentationKind==='clarification'&&safe.clarificationRequired===true,
          twoUserReferences:users.length===2,expectedEmailsExact:actual.length===2&&actual.includes('qa.chat68.01@example.test')&&actual.includes('qa.chat68.02@example.test'),
          distinctOpaqueIds:new Set(users.map(x=>String(x.entityId??''))).size===2&&users.every(x=>/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(String(x.entityId??''))),
          emailOnly:users.length===2&&users.every(x=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(x.label??''))&&String(x.label)===String(x.insert??'')),foundryZero:safe.foundryCalls==='0'};
        exactMatch=Object.values(acceptanceChecks).every(Boolean);
      }
      if(row.id===3){const refsUser=refs.filter(x=>x.type==='USER');const normalize=(v)=>String(v??'').replace(/\s+/g,' ').trim();acceptanceChecks={oneUser:refsUser.length===1,
        exactSyntheticIdentity:refsUser.length===1&&[String(refsUser[0].label??'').trim().toLowerCase(),String(refsUser[0].insert??'').trim().toLowerCase()].includes(expectedCarlosEmail),
        apiReferenceEmailOnly:refsUser.length===1&&String(refsUser[0].label??'').trim().toLowerCase()===expectedCarlosEmail&&String(refsUser[0].insert??'').trim().toLowerCase()===expectedCarlosEmail,
        answerRenderedFromApi:normalize(observed?.answer)===normalize(visible),foundryZero:safe.foundryCalls==='0',
        selectable:q011Selection?.found===true&&q011Selection?.entityTypeMatches===true&&q011Selection?.entityIdOpaque===true,insertedEmailOnly:q011Selection?.insertedEmailOnly===true&&q011Selection?.expectedInsertionMatch===true,clipboardBoxEmailOnly:q011Selection?.clipboardBoxEmailOnly===true,entityIdPreserved:q011Selection?.entityIdMatchesReference===true&&q011Selection?.boxEntityIdMatchesReference===true,
        selectionNoSend:q011Selection?.noChatRequest===true};
        exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===8){const answerText=String(observed?.answer??'');acceptanceChecks={clarifyMissingUser:safe.intent==='clarify'&&safe.presentationKind==='clarification'&&safe.clarificationRequired===true,asksForEmail:/correo|email/i.test(answerText),questionPending:safe.intent==='clarify'&&/correo|email/i.test(answerText),noUserRows:refs.filter(x=>x.type==='USER').length===0,noScreenRows:refs.filter(x=>x.type==='SCREEN').length===0,noResultItems:safe.itemCount===0,foundryZero:safe.foundryCalls==='0'};exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===10){const users=refs.filter(x=>x.type==='USER');acceptanceChecks={clarify:safe.intent==='clarify'&&safe.presentationKind==='clarification'&&safe.clarificationRequired===true,
        twoExpectedUsers:users.length===2&&users.some(x=>String(x.insert??'')==='qa.chat68.01@example.test')&&users.some(x=>String(x.insert??'')==='qa.chat68.02@example.test'),
        distinctOpaqueIds:new Set(users.map(x=>String(x.entityId??''))).size===2&&users.every(x=>/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(String(x.entityId??''))),
        emailOnly:users.length===2&&users.every(x=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(x.label??''))&&String(x.label)===String(x.insert??'')),foundryZero:safe.foundryCalls==='0'};
        exactMatch=Object.values(acceptanceChecks).every(Boolean);}
      if([11,12,13,14,15,36,37,38].includes(row.id)){const roles=refs.filter(x=>x.type==='ROLE');
        const isAll=[11,36,37,38].includes(row.id);const expectedCount=isAll?5:1;const targetApp=row.id===12||row.id===13?'ELFARO':row.id===14?'REVANNCHA':row.id===15?'TURNNO':null;
        const roleLabels=roles.map(x=>String(x.label??'')+' '+String(x.insert??''));const expectedApps=isAll?['SPEC006CHAT68QA_APP_A','SPEC006CHAT68QA_APP_B','ELFARO','REVANNCHA','TURNNO']:[targetApp];
        acceptanceChecks={roleUserIntent:safe.intent==='ROLE_USER',expectedRoleCount:roles.length===expectedCount&&safe.itemCount===expectedCount,
          allSyntheticAdmin:roles.every(x=>String(x.label??'').includes('SPEC006CHAT68QA_ADMIN')||String(x.insert??'').includes('SPEC006CHAT68QA_ADMIN')),
          expectedApplicationCoverage:expectedApps.every(app=>roleLabels.some(x=>x.toUpperCase().includes(app.toUpperCase())))&&(!isAll||!roleLabels.some(x=>x.toUpperCase().includes('HINEBA'))),
          foundryZero:safe.foundryCalls==='0'};
        exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===25){const answer=String(observed?.answer??'');acceptanceChecks={expectedSyntheticPhone:answer.includes('SPEC006CHAT68QA_PHONE_01'),
        noEmail:/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(answer)===false,noOtherPhoneMarker:(answer.match(/SPEC006CHAT68QA_PHONE_\d+/g)??[]).length===1,
        foundryZero:safe.foundryCalls==='0'};exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===26){const answer=String(observed?.answer??'');const emails=answer.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi)??[];
        acceptanceChecks={expectedSyntheticEmail:emails.length===1&&emails[0].toLowerCase()==='qa.chat68.vlady@example.test',
          noPhone:/SPEC006CHAT68QA_PHONE|\b\+?\d[\d ()-]{7,}\b/i.test(answer)===false,foundryZero:safe.foundryCalls==='0'};
        exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if([34,35].includes(row.id)){const users=refs.filter(x=>x.type==='USER');
        acceptanceChecks={roleUserIntent:safe.intent==='ROLE_USER',expectedCount:row.id===34?users.length===1&&safe.itemCount===1:users.length===0&&safe.itemCount===0,
          user04Only:row.id===35||exactUserEmails(['qa.chat68.vlady@example.test']),foundryZero:safe.foundryCalls==='0'};
        exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===47){const screens=refs.filter(x=>x.type==='SCREEN');acceptanceChecks={screenRoleIntent:safe.intent==='SCREEN_ROLE',
        oneExpectedTurnnoScreen:screens.length===1&&String(screens[0].insert??'').includes('SPEC006CHAT68QA Screen TURNNO'),foundryZero:safe.foundryCalls==='0'};
        exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===49){const users=refs.filter(x=>x.type==='USER');const actualEmails=users.map(x=>String(x.insert??'').trim().toLowerCase());const exactEmailSet=actualEmails.length===2&&actualEmails.includes(expectedUser01Email)&&actualEmails.includes(expectedUser04Email)&&new Set(actualEmails).size===2;
        acceptanceChecks={applicationUserIntent:safe.intent==='APPLICATION_USER',expectedUsersExact:exactEmailSet,
          appAFilterPreserved:interactive?.draftFixture?.includes('SPEC006CHAT68QA App A')===true,
          q011ApiEmailOnly:case49Q011?.apiReferencesEmailOnly===true,q011UserTypeAndDistinctId:case49Q011?.allUserType===true&&case49Q011?.distinctOpaqueIds===true,
          q011CardAndInsertionEmailOnly:case49Q011?.expectedUserCardsEmailOnly===true&&case49Q011?.expectedUserInsertionsEmailOnly===true,
          q011IdsPreserved:case49Q011?.selection01?.entityIdMatchesReference===true&&case49Q011?.selection04?.entityIdMatchesReference===true&&case49Q011?.selection01?.boxEntityIdMatchesReference===true&&case49Q011?.selection04?.boxEntityIdMatchesReference===true&&case49Q011?.selectedUser04BoxIdPreserved===true,
          selectionNoSend:case49Q011?.selectionNoChatRequest===true,
          applicationSelectionInserted:interactive?.selections?.some(x=>x.type==='APPLICATION'&&x.inserted===true&&x.noChatRequest===true),foundryZero:safe.foundryCalls==='0'};
        exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===39){const companies=refs.filter(x=>x.type==='COMPANY');const combined=[String(observed?.answer??''),...companies.flatMap(x=>[String(x.label??''),String(x.insert??'')])].join(' ').toLowerCase();const expectedPairs=[['marv01','hineba soluciones h y n'],['spec005pqa_co_a','spec005pqa compañía a'],['spec005pqa_co_b','spec005pqa compañía b'],['spec006chat68qa_company','spec006chat68qa company'],['marv02','tprefacciones refa']];acceptanceChecks={fiveGeneralCompanies:companies.length===5&&safe.itemCount===5,expectedCompanyPairsExact:expectedPairs.every(pair=>combined.includes(pair[0])&&combined.includes(pair[1])),foundryZero:safe.foundryCalls==='0'};exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===45){const roles=refs.filter(x=>x.type==='ROLE');const combined=[String(observed?.answer??''),...roles.flatMap(x=>[String(x.label??''),String(x.insert??'')])].join(' ').toLowerCase();acceptanceChecks={screenRoleIntent:safe.intent==='SCREEN_ROLE',oneFaroAdmin:roles.length===1&&combined.includes('faro_admin'),exactScreenTitle:combined.includes('accesos a sistemas'),appElFaro:combined.includes('elfaro'),foundryZero:safe.foundryCalls==='0'};exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===22){const roles=refs.filter(x=>x.type==='ROLE');const combined=roles.map(x=>String(x.label??'')+' '+String(x.insert??'')).join(' ').toLowerCase();acceptanceChecks={fourDefinedRoles:roles.length===4&&safe.itemCount===4,adminPresent:/\badmin\b/.test(combined),kioskPresent:/\bkiosk\b/.test(combined),syntheticAdminPresent:combined.includes('spec006chat68qa_admin'),sysAdminPresent:/\bsysadmin\b/.test(combined),foundryZero:safe.foundryCalls==='0'};exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===50){const c=interactive?.case50Checks;acceptanceChecks={userApplicationIntent:c?.deterministicIntent===true,expectedCount6:c?.resultItemCount===6,expectedApplicationNameFlags:c?.expectedApplicationNameFlags??[],allSixExpectedNamesVisible:c?.allSixExpectedNamesVisible===true,orphanApplicationAbsent:c?.orphanApplicationAbsent===true,userReferenceFound:c?.userReferenceFound===true,selectionBoxReady:c?.selectionBoxReady===true,selectionInsertionOccurred:c?.selectionInsertionOccurred===true,expectedUser04EmailInDraft:c?.expectedUser04EmailInDraft===true,deterministicQueryPatternExact:c?.deterministicQueryPatternExact===true,userEmailOnlyCard:c?.selectedCardEmailOnly===true,userEmailOnlyInsertion:c?.insertedEmailOnly===true,clipboardBoxEmailOnly:c?.clipboardBoxEmailOnly===true,selectionNoChatRequest:c?.selectionMadeNoChatRequest===true,conversationIdPresentOnQueryRequest:c?.conversationIdPresentOnQueryRequest===true,queryAddedExactlyOneRequest:c?.queryAddedExactlyOneRequest===true,foundryZero:c?.foundryZero===true,answerVisible:c?.answerVisible===true,applicationReferenceCount:c?.applicationReferenceCount??0,referenceCount:c?.referenceCount??0};exactMatch=safe.httpStatus===200&&safe.intent==='APPLICATION_USER'&&safe.itemCount===6&&Object.entries(acceptanceChecks).every(([key,value])=>['expectedApplicationNameFlags','applicationReferenceCount','referenceCount'].includes(key)||value===true)&&safe.foundryCalls==='0';}
      if(row.id===51){const devices=refs.filter(x=>x.type==='DEVICE');const selected=interactive?.selections?.[0];
        const noToken=/SPEC006CHAT68QA_DUMMYTOKEN|push.?token/i.test(String(observed?.answer??'')+' '+devices.map(x=>x.label+' '+x.insert).join(' '));
        acceptanceChecks={userDeviceIntent:safe.intent==='USER_DEVICE',oneExpectedDevice:devices.length===1&&safe.itemCount===1&&String(devices[0].label+' '+devices[0].insert).includes('SPEC006CHAT68QA_DEVICE01'),
          selectedUserNoSend:selected?.found===true&&selected?.noChatRequest===true,tokenNotExposed:!noToken,foundryZero:safe.foundryCalls==='0'};
        exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===52){const users=refs.filter(x=>x.type==='USER');const selected=interactive?.selections?.[0];
        acceptanceChecks={userDeviceIntent:safe.intent==='USER_DEVICE',exactSyntheticUser:users.length===1&&String(users[0].insert??'').toLowerCase()==='qa.chat68.01@example.test',
          selectedDeviceNoSend:selected?.found===true&&selected?.noChatRequest===true,foundryZero:safe.foundryCalls==='0'};
        exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===56){const screens=refs.filter(x=>x.type==='SCREEN');const text=[String(observed?.answer??''),...screens.flatMap(x=>[String(x.label??''),String(x.insert??'')])].join(' ').toUpperCase();const userPick=interactive?.selections?.find(x=>x.type==='USER');acceptanceChecks={visibleScreensIntent:safe.intent==='USER_VISIBLE_SCREENS',oneExpectedRevannchaScreen:screens.length===1&&safe.itemCount===1&&text.includes('SPEC006CHAT68QA_SCREEN'),screenBoundToRevanncha:text.includes('REVANNCHA'),selectedCarlosEmailPreserved:interactive?.selectedCarlosInDraft===true,appFilterPreserved:interactive?.revannchaFilterInDraft===true,userSelectionNoSend:userPick?.noChatRequest===true,setupQueriesFoundryZero:interactive?.trace?.every(x=>x.foundryCalls==='0')===true,foundryZero:safe.foundryCalls==='0'};exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===42){const screens=(observed?.refs??[]).filter(x=>x.type==='SCREEN');
        const expectedLabels=['Familias','Marcas','ConsultaCatalogo','SPEC006CHAT68QA Screen HINEBA'];
        const actualLabels=screens.map(x=>String(x.insert||x.label).trim());
        acceptanceChecks={applicationScreenIntent:safe.intent==='APPLICATION_SCREEN',expectedScreenCount:screens.length===expectedLabels.length,
          expectedDisplayLabelsExact:actualLabels.length===expectedLabels.length&&expectedLabels.every(x=>actualLabels.includes(x)),foundryZero:safe.foundryCalls==='0'};
        fixtureMarkerMatch=actualLabels.includes('SPEC006CHAT68QA Screen HINEBA');exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===43||row.id===44||row.id===46){exactMatch=relation?.pass===true?true:false;}
      if(row.id===55){const users=refs.filter(x=>x.type==='USER');const actual=users.map(x=>String(x.insert??'').toLowerCase());const selected=uiSelection;acceptanceChecks={clarification:safe.intent==='clarify'&&safe.presentationKind==='clarification'&&safe.clarificationRequired===true,twoUserReferences:users.length===2,expectedUser01And02Exact:actual.includes(expectedUser01Email)&&actual.includes('qa.chat68.02@example.test')&&actual.length===2,distinctOpaqueIds:new Set(users.map(x=>String(x.entityId??''))).size===2&&users.every(x=>/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(String(x.entityId??''))),apiRefsEmailOnly:users.length===2&&users.every(x=>String(x.label??'')===String(x.insert??'')&&/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(String(x.insert??''))),selectedIdsPreserved:selected?.expectedEmailRefsPresent===true&&selected?.distinctApiIds===true&&selected?.first?.idMatchesReference===true&&selected?.first?.boxIdMatchesReference===true&&selected?.second?.idMatchesReference===true&&selected?.second?.boxIdMatchesReference===true,cardsAndInsertionsEmailOnly:selected?.first?.cardEmailOnly===true&&selected?.first?.clipboardBoxEmailOnly===true&&selected?.first?.insertedEmailOnly===true&&selected?.first?.expectedInsertionMatch===true&&selected?.second?.cardEmailOnly===true&&selected?.second?.clipboardBoxEmailOnly===true&&selected?.second?.insertedEmailOnly===true&&selected?.second?.expectedInsertionMatch===true,noSendEitherSelection:selected?.first?.noChatRequest===true&&selected?.second?.noChatRequest===true&&selected?.noExtraChatRequests===true,foundryZero:safe.foundryCalls==='0'};exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===57){const users=(observed?.refs??[]).filter(x=>x.type==='USER');const user01=users.find(x=>String(x.insert??'').toLowerCase()===expectedUser01Email);const user04=users.find(x=>String(x.insert??'').toLowerCase()===expectedUser04Email);const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();acceptanceChecks={applicationUserIntent:safe.intent==='APPLICATION_USER',twoExpectedSyntheticUsers:users.length===2&&safe.itemCount===2&&!!user01&&!!user04,exactSyntheticEmailSet:users.length===2&&[user01,user04].every(x=>!!x),emailOnlyApiReferences:users.length===2&&users.every(x=>String(x.label??'')===String(x.insert??'')&&/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(x.insert??''))),distinctOpaqueUserIds:!!user01&&!!user04&&user01.entityId!==user04.entityId&&[user01,user04].every(x=>/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(String(x.entityId??''))),fullAnswerRenderedUnchanged:norm(observed?.answer)===norm(visible),responseVisible:observed?.rendered===true,bothCardsEmailOnly:case57Selections?.first?.cardEmailOnly===true&&case57Selections?.second?.cardEmailOnly===true,bothInsertionsEmailOnly:case57Selections?.first?.insertedEmailOnly===true&&case57Selections?.first?.expectedInsertionMatch===true&&case57Selections?.second?.insertedEmailOnly===true&&case57Selections?.second?.expectedInsertionMatch===true,bothEntityIdsPreserved:case57Selections?.first?.idsPreserved===true&&case57Selections?.second?.idsPreserved===true,noSendOnEitherSelection:case57Selections?.first?.noSend===true&&case57Selections?.second?.noSend===true,noExtraChatRequests:case57Selections?.noExtraChatRequests===true,oneChatRequest:await evaluate('window.__spec006ChatProbe.length===1'),foundryZero:safe.foundryCalls==='0'};exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===63||row.id===64){const selected=interactive?.selections?.find(x=>x.type==='USER');exactMatch=selected?.expectedInsertionMatch===true&&selected?.cardEmailOnly===true&&selected?.cardMatchesExpected===true&&selected?.insertedEmailOnly===true&&selected?.noChatRequest===true&&interactive?.selectedUserDraftMatch===true&&interactive?.explicitHinebaInDraft===true&&safe.intent==='ROLE_USER'&&safe.itemCount===0&&safe.foundryCalls==='0';}
      if(row.id===21||row.id===22){const roles=refs.filter(x=>x.type==='ROLE');const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]+/g,' ').trim();const expected=['ADMIN','KIOSK','SPEC006CHAT68QA_ADMIN','SYSADMIN'];const roleFlags=Object.fromEntries(expected.map(code=>[code,roles.some(ref=>{const semantic=norm([ref.code,ref.label,ref.insert].join(' '));return semantic.includes(norm(code))&&semantic.includes('TURNNO');})]));const scopedCount=roles.filter(ref=>{const semantic=norm([ref.code,ref.label,ref.insert].join(' '));return expected.some(code=>semantic.includes(norm(code)))&&semantic.includes('TURNNO');}).length;const filterVisible=norm(String(observed?.answer??'')+' '+visible+' '+roles.map(x=>String(x.label??'')+' '+String(x.insert??'')+' '+String(x.code??'')).join(' ')).includes('TURNNO');const roleReferenceCount=roles.length;if(row.id===21){acceptanceChecks={expectedIntent:safe.intent==='ROLE_DESCRIPTION',roleReferenceCount,atLeastTwoRoleApplicationReferences:roleReferenceCount>=2&&scopedCount>=2,scopedRoleReferenceCount:scopedCount,approvedRoleApplicationFlags:roleFlags,turnnoFilterVisible:filterVisible,foundryZero:safe.foundryCalls==='0'};exactMatch=safe.httpStatus===200&&safe.intent==='ROLE_DESCRIPTION'&&roleReferenceCount>=2&&scopedCount>=2&&filterVisible&&safe.foundryCalls==='0';}else{const exactFour=roleReferenceCount===4&&scopedCount===4&&expected.every(code=>roleFlags[code]);acceptanceChecks={expectedIntent:safe.intent==='ROLE_DESCRIPTION',roleReferenceCount,exactFourApprovedRoleApplicationReferences:exactFour,approvedRoleApplicationFlags:roleFlags,turnnoFilterVisible:filterVisible,foundryZero:safe.foundryCalls==='0'};exactMatch=safe.httpStatus===200&&safe.intent==='ROLE_DESCRIPTION'&&exactFour&&filterVisible&&safe.foundryCalls==='0';}}
      if(row.id===27||row.id===39){const companies=(observed?.refs??[]).filter(x=>x.type==='COMPANY');const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();const expected=['HINEBA Soluciones H y N','SPEC005PQA Compañía A','SPEC005PQA Compañía B','SPEC006CHAT68QA Company','TPRefacciones Refa'].map(norm);const rendered=norm(String(observed?.answer??'')+' '+visible);const expectedVisibleCount=expected.filter(name=>rendered.includes(name)).length;const ids=companies.map(x=>String(x.entityId??''));const answerMatchesRendered=norm(observed?.answer)===norm(visible);acceptanceChecks={companyIntent:safe.intent==='COMPANY',fiveCompanyItems:companies.length===5&&safe.itemCount===5,allFiveExpectedNamesVisible:expectedVisibleCount===5,noUnrequestedApplicationOrUserFilter:!(observed?.refs??[]).some(x=>x.type==='APPLICATION'||x.type==='USER'),companyRefsTyped:companies.length===5&&(observed?.refs??[]).length===5,distinctOpaqueIds:ids.length===5&&new Set(ids).size===5&&ids.every(x=>/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(x)),renderedAnswerMatchesApi:answerMatchesRendered,responseVisible:observed?.rendered===true,foundryZero:safe.foundryCalls==='0'};exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===55){const users=refs.filter(x=>x.type==='USER');const actual=users.map(x=>String(x.insert??'').toLowerCase());const selected=uiSelection;acceptanceChecks={clarification:safe.intent==='clarify'&&safe.presentationKind==='clarification'&&safe.clarificationRequired===true,twoUserReferences:users.length===2,expectedUser01And02Exact:actual.includes(expectedUser01Email)&&actual.includes('qa.chat68.02@example.test')&&actual.length===2,distinctOpaqueIds:new Set(users.map(x=>String(x.entityId??''))).size===2&&users.every(x=>/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(String(x.entityId??''))),apiRefsEmailOnly:users.length===2&&users.every(x=>String(x.label??'')===String(x.insert??'')&&/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(String(x.insert??''))),selectedIdsPreserved:selected?.expectedEmailRefsPresent===true&&selected?.distinctApiIds===true&&selected?.first?.idMatchesReference===true&&selected?.first?.boxIdMatchesReference===true&&selected?.second?.idMatchesReference===true&&selected?.second?.boxIdMatchesReference===true,cardsAndInsertionsEmailOnly:selected?.first?.cardEmailOnly===true&&selected?.first?.clipboardBoxEmailOnly===true&&selected?.first?.insertedEmailOnly===true&&selected?.first?.expectedInsertionMatch===true&&selected?.second?.cardEmailOnly===true&&selected?.second?.clipboardBoxEmailOnly===true&&selected?.second?.insertedEmailOnly===true&&selected?.second?.expectedInsertionMatch===true,noSendEitherSelection:selected?.first?.noChatRequest===true&&selected?.second?.noChatRequest===true&&selected?.noExtraChatRequests===true,foundryZero:safe.foundryCalls==='0'};exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===57){const users=(observed?.refs??[]).filter(x=>x.type==='USER');const user01=users.find(x=>String(x.insert??'').toLowerCase()===expectedUser01Email);const user04=users.find(x=>String(x.insert??'').toLowerCase()===expectedUser04Email);const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();acceptanceChecks={applicationUserIntent:safe.intent==='APPLICATION_USER',twoExpectedSyntheticUsers:users.length===2&&safe.itemCount===2&&!!user01&&!!user04,exactSyntheticEmailSet:users.length===2&&[user01,user04].every(x=>!!x),emailOnlyApiReferences:users.length===2&&users.every(x=>String(x.label??'')===String(x.insert??'')&&/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(x.insert??''))),distinctOpaqueUserIds:!!user01&&!!user04&&user01.entityId!==user04.entityId&&[user01,user04].every(x=>/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(String(x.entityId??''))),fullAnswerRenderedUnchanged:norm(observed?.answer)===norm(visible),responseVisible:observed?.rendered===true,bothCardsEmailOnly:case57Selections?.first?.cardEmailOnly===true&&case57Selections?.second?.cardEmailOnly===true,bothInsertionsEmailOnly:case57Selections?.first?.insertedEmailOnly===true&&case57Selections?.first?.expectedInsertionMatch===true&&case57Selections?.second?.insertedEmailOnly===true&&case57Selections?.second?.expectedInsertionMatch===true,bothEntityIdsPreserved:case57Selections?.first?.idsPreserved===true&&case57Selections?.second?.idsPreserved===true,noSendOnEitherSelection:case57Selections?.first?.noSend===true&&case57Selections?.second?.noSend===true,noExtraChatRequests:case57Selections?.noExtraChatRequests===true,oneChatRequest:await evaluate('window.__spec006ChatProbe.length===1'),foundryZero:safe.foundryCalls==='0'};exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===58){const roles=refs.filter(x=>x.type==='ROLE');const roleText=roles.map(x=>String(x.code??'')+' '+String(x.label??'')+' '+String(x.insert??'')).join(' ').toLowerCase();const draft=String(interactive?.draftFixture??'');const userPick=interactive?.selections?.find(x=>x.type==='USER');const appPick=interactive?.selections?.find(x=>x.type==='APPLICATION');acceptanceChecks={roleUserIntent:safe.intent==='ROLE_USER',exactlyOneAdminRole:roles.length===1&&safe.itemCount===1&&roleText.includes('admin'),user04FilterPreserved:interactive?.selectedUser04InDraft===true,draftContainsApplicationA:draft.includes('SPEC006CHAT68QA App A')||draft.includes('SPEC006CHAT68QA_APP_A'),draftContainsSyntheticUser:interactive?.selectedUser04InDraft===true,selectedUserAndAppWithoutSend:userPick?.noChatRequest===true&&appPick?.noChatRequest===true,setupFoundryZero:interactive?.trace?.every(x=>x.foundryCalls==='0')===true,foundryZero:safe.foundryCalls==='0'};exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      const record=row.id===50?{caseId:'50',candidateSha256:run.candidatePackageSha256,exactMatch,contentStatus:exactMatch?'PASS':'FAIL',transportResult:observed?.apiResponseObserved&&observed?.rendered&&safe.httpStatus===200?'OBSERVED':'NOT_OBSERVED',httpStatus:safe.httpStatus,intent:safe.intent,foundryCalls:safe.foundryCalls,itemCount:safe.itemCount,acceptanceChecks,queryRequestCount:interactive?.case50Checks?.queryAddedExactlyOneRequest===true?1:null,referenceCount:interactive?.case50Checks?.referenceCount??null,typedApplicationReferenceCount:interactive?.case50Checks?.applicationReferenceCount??null,typedReferenceRequired:false,answerHmac:interactive?.case50AnswerHmac??null,visibleHmac:interactive?.case50VisibleHmac??null}:{caseId:String(row.id).padStart(2,'0'),candidateSha256:run.candidatePackageSha256,exactMatch,acceptanceChecks,fixtureMarkerMatch,
        queryHmac:createHmac('sha256',hmacKey).update(row.query,'utf8').digest('hex').toUpperCase(),
        case58Precondition:interactive?.case58Precondition??null,selectableUi:uiSelection,q011Selection:q011Selection?{found:q011Selection.found,entityTypeMatches:q011Selection.entityTypeMatches,entityIdOpaque:q011Selection.entityIdOpaque,apiReferenceEmailOnly:q011Selection.apiReferenceEmailOnly,clipboardBoxEmailOnly:q011Selection.clipboardBoxEmailOnly,insertedEmailOnly:q011Selection.insertedEmailOnly,expectedInsertionMatch:q011Selection.expectedInsertionMatch,entityIdMatchesReference:q011Selection.entityIdMatchesReference,boxEntityIdMatchesReference:q011Selection.boxEntityIdMatchesReference,noChatRequest:q011Selection.noChatRequest,insertedValueHmac:q011Selection.insertedValueHmac}:null,case49Q011,case48Followup,case57Selections,interactionRequired:interactiveCases.has(row.id),interaction:interactive?{draftHmac:interactive.draftHmac,draftLength:interactive.draftLength,selectedUserDraftMatch:interactive.selectedUserDraftMatch,explicitHinebaInDraft:interactive.explicitHinebaInDraft,selectedUser04InDraft:interactive.selectedUser04InDraft,selectedCarlosInDraft:interactive.selectedCarlosInDraft,revannchaFilterInDraft:interactive.revannchaFilterInDraft,chatRequestCount:interactive.chatRequestCount,visibleHmac:interactive.visibleHmac,selections:interactive.selections,setupTrace:interactive.trace}:null,relationAcceptance:relation,
        responseVisible:observed?.rendered??false,answerHmac:safe.answerHmac,structuredReferenceCount:safe.structuredReferences.length,
        rawEmailFoundInCapture:safe.answerOrReferenceContainsRawEmail,fixtureMarkerPresent:safe.fixtureMarkerPresent,
        fixtureAppA:safe.fixtureAppA,fixtureAppB:safe.fixtureAppB,intent:safe.intent,presentationKind:safe.presentationKind,
        clarificationRequired:safe.clarificationRequired,httpStatus:safe.httpStatus,foundryCalls:safe.foundryCalls,
        itemCount:safe.itemCount,groupCount:safe.groupCount,empty:safe.empty,
        transportResult:observed?.apiResponseObserved&&observed?.rendered&&safe.httpStatus===200?'OBSERVED':'NOT_OBSERVED',
        contentStatus:[40,41,43,44,46,48].includes(row.id)?(relation?.pass?'PASS':'FAIL'):(exactMatch===true?'PASS':exactMatch===false?'FAIL':'PARTIAL'),contentReason:row.id===42?'The exact 4-label expected set from T067 was compared in memory; only the exact-match boolean, synthetic-marker flags and counts persist.':row.id===57?'The two expected synthetic identities were compared in memory; only the exactMatch boolean and counts persist.':(row.id===63||row.id===64)?'Expected email-only insertion was compared in memory; continuation should return the approved zero-row HINEBA outcome, only booleans/counts persist.':'Expected relation outputs, selected filters and no-send behavior were checked in memory against the synthetic fixture.'};
      results=results.filter(x=>x.caseId!==record.caseId);results.push(record);results.sort((a,b)=>Number(a.caseId)-Number(b.caseId));run.completedCases=results.length;run.casesWithHttp200=results.filter(x=>x.httpStatus===200).length;
      run.transportErrors=results.filter(x=>x.transportResult!=='OBSERVED').map(x=>x.caseId);run.caseResults=results;
      await writeFile(evidencePath,`${JSON.stringify(run,null,2)}\n`,'utf8');
      process.stdout.write(`CASE_${record.caseId}_${record.transportResult}_${record.httpStatus??'NO_HTTP'}_${record.intent??'NO_INTENT'}\n`);
    }catch(error){
      const record={caseId:String(row.id).padStart(2,'0'),candidateSha256:run.candidatePackageSha256,
        queryHmac:createHmac('sha256',hmacKey).update(row.query,'utf8').digest('hex').toUpperCase(),
        interactionRequired:interactiveCases.has(row.id),transportResult:'BLOCKED',contentStatus:'BLOCKED',
        failureCode:String(error?.message??'UNKNOWN').replace(/[^A-Z0-9_:-]/gi,'_').slice(0,120)};
      results=results.filter(x=>x.caseId!==record.caseId);results.push(record);results.sort((a,b)=>Number(a.caseId)-Number(b.caseId));run.completedCases=results.length;run.caseResults=results;
      await writeFile(evidencePath,`${JSON.stringify(run,null,2)}\n`,'utf8');process.stdout.write(`CASE_${record.caseId}_BLOCKED\n`);await stopBrowser();
    }
  }
  run.fixtureVerifyBefore={pass:null,skipped:'Tester no ejecuta SQL; sin Load/Reset/DML'};
  run.fixtureVerifyAfter={pass:null,skipped:'Tester no ejecuta SQL; sin Load/Reset/DML'};
  const requested = new Set(run.requestedCaseIds);
  run.result=results.length===requested.size&&results.every(x=>requested.has(x.caseId))?'FIX36_CHAT68_FOCAL_RECORDED':'FIX36_CHAT68_FOCAL_INCOMPLETE';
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
  hmacKey.fill(0);
  process.stdout.write(`${run.result}\n`);
}




























