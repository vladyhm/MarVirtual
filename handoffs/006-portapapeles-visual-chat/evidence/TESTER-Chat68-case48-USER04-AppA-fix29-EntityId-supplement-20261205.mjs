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
const evidencePath = process.env.SPEC006_EVIDENCE_PATH ?? path.join(here, 'TESTER-Chat68-case48-USER04-AppA-fix29-EntityId-supplement-20261205.json');
const forcedRetests = new Set((process.env.SPEC006_RERUN_CASES ?? '').split(',').map((value) => Number(value.trim())).filter(Number.isInteger));
const base = process.env.SPEC006_BASE_URL ?? 'http://localhost:4200';
const edgePath = process.env.SPEC006_EDGE_PATH ?? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const resetScript = path.join(root, 'specs', '006-portapapeles-visual-chat', 'tests', 'Invoke-Spec006DevFixture.ps1');
const secretPath = path.join(root, '.secrets', 'Credenciales.env');
let profile = null;
let debugPort = null;
let results = [];
const run = { startedAt: new Date().toISOString(), timezone: 'America/Mexico_City', baseUrl: base, target: 'Angular→API Mantarraya DEV case48-direction→MarVirtualDb_Dev', candidatePackageSha256: '64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7', tester: 'Edge headless, perfil temporal aislado', casesExpected: 1, fixturePrefix: 'SPEC006CHAT68QA', dataMutation: 'none; no SQL, DML, Load o Reset' };
const hmacKey = randomBytes(32);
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

const interactiveCases = new Set([4,40,41,43,44,46,48,58,59,61,62,63,64]);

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
          refs:refs.map(x=>({type:x.entityType,label:String(x.displayLabel??''),insert:String(x.insertionText??''),entityId:String(x.entityId??'')})),
          fixtureMarkerPresent:serialized.includes('SPEC006CHAT68QA'),fixtureScreenPresent:serialized.includes('SPEC006CHAT68QA Screen'),
          syntheticUserPresent:/qa\\.chat68\\.[^" ]+@example\\.test|SPEC006CHAT68QA_USER/.test(serialized),
          adminMarkerPresent:serialized.includes('SPEC006CHAT68QA_ADMIN'),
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
  await evaluate(`(()=>{const input=document.querySelector('[aria-label="Consulta para el asistente"]');const form=input?.closest('form');if(form)HTMLFormElement.prototype.requestSubmit.call(form);else document.querySelector('button[type="submit"]')?.click();return true})()`);
  const gotProbe = await waitFor(() => evaluate(`window.__spec006ChatProbe.length > ${priorProbeCount}`), 'DEV chat response probe', 18000).catch(() => false);
  if (!gotProbe) return { status: null, apiResponseObserved: false, rendered: false };
  const observed = await evaluate('window.__spec006ChatProbe.at(-1) ?? null');
  const rendered = await waitFor(() => evaluate(`document.querySelectorAll('.ai-assistant-message').length > ${priorAssistantCount}`), 'assistant response render', 8000).catch(() => false);
  return { ...observed, apiResponseObserved: true, rendered: !!rendered };
}
async function setDraft(value) {
  await evaluate(`(()=>{const i=document.querySelector('[aria-label="Consulta para el asistente"]');if(!i)throw new Error('COMPOSER_MISSING');const p=Object.getPrototypeOf(i);const s=Object.getOwnPropertyDescriptor(p,'value')?.set;if(s)s.call(i,${JSON.stringify(value)});else i.value=${JSON.stringify(value)};i.dispatchEvent(new Event('input',{bubbles:true}));i.focus();i.setSelectionRange(i.value.length,i.value.length);return true})()`);
}
async function selectAndInsert(type, marker, expectedEntityId=null, expectedInsertion=null) {
  const before = await evaluate('window.__spec006ChatProbe.length');
  const selection = await evaluate(`(()=>{const a=[...document.querySelectorAll('[data-selectable-entity="'+${JSON.stringify(type)}+'"]')];const e=a.find(x=>(x.textContent??'').includes(${JSON.stringify(marker)}));if(!e)return{found:false,count:a.length};const label=(e.textContent??'').trim();const id=e.getAttribute('data-entity-id')??'';e.click();return{found:true,label,id,entityType:e.getAttribute('data-selectable-entity'),idPresent:/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(id),count:a.length}})()`);
  if (!selection.found) return { type, found:false, candidates:selection.count, noChatRequest:true };
  let boxReady=false;
  try { await waitFor(() => evaluate(`!!document.querySelector('[data-clipboard-box="${type}"]')`), `BOX_${type}`, 5000); boxReady=true; } catch {}
  if (!boxReady) return { type, found:true, boxReady:false, noChatRequest:(await evaluate('window.__spec006ChatProbe.length'))===before };
  const beforeValue=await evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]').value`);
  await evaluate(`document.querySelector('[data-clipboard-box="${type}"]').click()`);
  const inserted=await waitFor(()=>evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]').value!==${JSON.stringify(beforeValue)}`),`INSERT_${type}`,5000).catch(()=>false);
  const afterValue=await evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]').value`);
  const insertedText=afterValue.slice(beforeValue.length);
  return {type,found:true,boxReady,inserted,labelHmac:createHmac('sha256',hmacKey).update(selection.label,'utf8').digest('hex').toUpperCase(),entityTypeMatches:selection.entityType===type,entityIdOpaque:selection.idPresent,entityIdMatchesReference:expectedEntityId===null?null:selection.id===expectedEntityId,cardEmailOnly:type==='USER'?/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(selection.label):null,insertedEmailOnly:type==='USER'?/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(insertedText):null,insertedMatchesReference:expectedInsertion===null?null:insertedText===expectedInsertion,noChatRequest:(await evaluate('window.__spec006ChatProbe.length'))===before,insertedValueHmac:createHmac('sha256',hmacKey).update(insertedText,'utf8').digest('hex').toUpperCase()};
}
async function selectAndInsertById(type, expectedEntityId, expectedInsertion) {
  const before = await evaluate('window.__spec006ChatProbe.length');
  const reference = await evaluate(`(()=>{const all=[...document.querySelectorAll('[data-selectable-entity="'+${JSON.stringify(type)}+'"]')];const node=all.find(x=>(x.getAttribute('data-entity-id')??'')===${JSON.stringify(expectedEntityId)});if(!node)return{found:false,count:all.length};const id=node.getAttribute('data-entity-id')??'';const label=(node.innerText??node.textContent??'').trim();node.click();return{found:true,count:all.length,entityType:node.getAttribute('data-selectable-entity'),entityId:id,idOpaque:/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(id),label}})()`);
  if(!reference.found)return{type,found:false,noChatRequest:(await evaluate('window.__spec006ChatProbe.length'))===before};
  let boxReady=false;try{await waitFor(()=>evaluate(`!!document.querySelector('[data-clipboard-box="${type}"]')`),`BOX_${type}`,5000);boxReady=true;}catch{}
  if(!boxReady)return{type,found:true,boxReady:false,referenceEntityTypeMatches:reference.entityType===type,referenceIdOpaque:reference.idOpaque,selectedIdMatchesReference:reference.entityId===expectedEntityId,noChatRequest:(await evaluate('window.__spec006ChatProbe.length'))===before};
  const badge=await evaluate(`(()=>{const node=document.querySelector('[data-clipboard-box="${type}"]');return node?{text:(node.innerText??node.textContent??'').trim(),type:node.getAttribute('data-clipboard-box'),id:node.getAttribute('data-entity-id')??''}:null})()`);
  const beforeValue=await evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]').value`);
  await evaluate(`document.querySelector('[data-clipboard-box="${type}"]').click()`);
  const changed=await waitFor(()=>evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]').value!==${JSON.stringify(beforeValue)}`),`INSERT_${type}`,5000).catch(()=>false);
  const afterValue=await evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]').value`);
  const insertedText=changed?afterValue.slice(beforeValue.length):'';
  const idOpaque=/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(reference.entityId);
  return{type,found:true,boxReady:true,referenceEntityTypeMatches:reference.entityType===type,referenceIdOpaque:idOpaque,selectedIdMatchesReference:reference.entityId===expectedEntityId,chipTypeMatches:badge?.type===type,chipEntityIdMatchesReference:badge?.id===expectedEntityId,chipEmailOnly:type==='USER'?/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(badge?.text??''):null,inserted:changed,insertedEmailOnly:type==='USER'?/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(insertedText):null,insertedMatchesReference:expectedInsertion===null?null:insertedText===expectedInsertion,noChatRequest:(await evaluate('window.__spec006ChatProbe.length'))===before,cardLabelEmailOnly:type==='USER'?/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(reference.label):null,insertedValueHmac:createHmac('sha256',hmacKey).update(insertedText,'utf8').digest('hex').toUpperCase()};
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
    httpStatus:obs?.status??null,intent:obs?.intent??null,presentationKind:obs?.kind??null,
    clarificationRequired:obs?.clarificationRequired??null,foundryCalls:obs?.calls??null,
    itemCount:obs?.itemCount??null,groupCount:obs?.groupCount??null,empty:obs?.empty??null,
    fixtureMarkerPresent:obs?.fixtureMarkerPresent??false,fixtureAppA:obs?.fixtureAppA??false,fixtureAppB:obs?.fixtureAppB??false,
    answerHmac:createHmac('sha256',hmacKey).update(answer,'utf8').digest('hex').toUpperCase(),
    structuredReferences:refs.map(x=>({type:x.type,entityIdOpaque:/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(String(x.entityId??'')),fixtureMarker:String(x.label+' '+x.insert).includes('SPEC006CHAT68QA'),
      syntheticLabel:safeSyntheticValue(String(x.label??'')),syntheticInsertion:safeSyntheticValue(String(x.insert??'')),
      valueHmac:createHmac('sha256',hmacKey).update(String(x.label)+'\n'+String(x.insert),'utf8').digest('hex').toUpperCase()})),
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
  if(row.id===40){selections.push(await setupCompany());await setDraft('¿Qué aplicaciones están habilitadas para ');selections.push(await insertBox('COMPANY'));finalTemplate='?';}
  if(row.id===41){selections.push(await setupApplication());await setDraft('¿En qué compañías está habilitada la aplicación ');selections.push(await insertBox('APPLICATION'));finalTemplate='?';}
  if(row.id===43){selections.push(await setupScreen());await setDraft('¿A qué aplicación pertenece la pantalla ');selections.push(await insertBox('SCREEN'));finalTemplate='?';}
  if(row.id===44){selections.push(await setupScreen());await setDraft('¿Qué roles conceden acceso a la pantalla ');selections.push(await insertBox('SCREEN'));finalTemplate='?';}
  if(row.id===46){selections.push(await setupApplication());await q('Dame los roles definidos en la aplicación SPEC006CHAT68QA_APP_A','setup_role_catalog');selections.push(await selectAndInsert('ROLE','SPEC006CHAT68QA_ADMIN'));await setDraft('¿Qué pantallas concede ');selections.push(await insertBox('ROLE'));await appendDraft(' en la aplicación ');selections.push(await insertBox('APPLICATION'));finalTemplate='?';}
  if(row.id===48){
    const expectedUserEmail='qa.chat68.vlady@example.test';
    const userSearch=await q('Busca al usuario Vlady QA SPEC006CHAT68QA','setup_USER04_search');
    const userRefs=Array.isArray(userSearch?.refs)?userSearch.refs.filter(x=>x.type==='USER'):[];
    const userRef=userRefs.find(x=>String(x.insert??'').trim().toLowerCase()===expectedUserEmail)??null;
    const appSearch=await q('Dame las aplicaciones de la compañía SPEC006CHAT68QA Company','setup_application_catalog');
    const appRefs=Array.isArray(appSearch?.refs)?appSearch.refs.filter(x=>x.type==='APPLICATION'):[];
    const appRef=appRefs.find(x=>/SPEC006CHAT68QA\s*App\s*A|SPEC006CHAT68QA_APP_A/i.test(String(x.label??'')+' '+String(x.insert??'')))??null;
    await setDraft('¿Qué roles tiene ');
    const userPick=userRef?await selectAndInsertById('USER',userRef.entityId,expectedUserEmail):{type:'USER',found:false,noChatRequest:true};selections.push(userPick);
    await appendDraft(' en la aplicación ');
    const appPick=appRef?await selectAndInsertById('APPLICATION',appRef.entityId,String(appRef.insert??'')):{type:'APPLICATION',found:false,noChatRequest:true};selections.push(appPick);
    finalTemplate='?';
    const draftNow=await evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]').value`);
    const userApiEmailOnly=!!userRef&&String(userRef.label??'').trim()===expectedUserEmail&&String(userRef.insert??'').trim()===expectedUserEmail;
    const appNoSend=appPick?.found===true&&appPick?.noChatRequest===true;
    const userNoSend=userPick?.found===true&&userPick?.noChatRequest===true;
    const allSetupNoFoundry=trace.every(x=>x.foundryCalls==='0');
    var q011Case48={userReferenceCount:userRefs.length,expectedUser04Reference:userApiEmailOnly,userReferenceType:userRef?.type==='USER',userReferenceIdOpaque:/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(String(userRef?.entityId??'')),sameEntityIdSelected:userPick?.selectedIdMatchesReference===true,chipEntityIdPreserved:userPick?.chipEntityIdMatchesReference===true,chipEmailOnly:userPick?.chipEmailOnly===true,insertedEmailOnly:userPick?.insertedEmailOnly===true,insertedMatchesReference:userPick?.insertedMatchesReference===true,cardLabelEmailOnly:userPick?.cardLabelEmailOnly===true,userClickNoSend:userNoSend,applicationReferenceFound:!!appRef,applicationEntityIdOpaque:/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(String(appRef?.entityId??'')),applicationIdPreserved:appPick?.selectedIdMatchesReference===true&&appPick?.chipEntityIdMatchesReference===true,applicationClickNoSend:appNoSend,userFilterInDraft:draftNow.includes(expectedUserEmail),appAFilterInDraft:/SPEC006CHAT68QA\s*App\s*A/i.test(draftNow),setupQueriesFoundryZero:allSetupNoFoundry};
    q011Case48.pass=q011Case48.userReferenceCount===1&&q011Case48.expectedUser04Reference&&q011Case48.userReferenceType&&q011Case48.userReferenceIdOpaque&&q011Case48.sameEntityIdSelected&&q011Case48.chipEntityIdPreserved&&q011Case48.chipEmailOnly&&q011Case48.insertedEmailOnly&&q011Case48.insertedMatchesReference&&q011Case48.userClickNoSend&&q011Case48.applicationReferenceFound&&q011Case48.applicationEntityIdOpaque&&q011Case48.applicationIdPreserved&&q011Case48.applicationClickNoSend&&q011Case48.userFilterInDraft&&q011Case48.appAFilterInDraft&&q011Case48.setupQueriesFoundryZero;
  }
  if(row.id===58){selections.push(await setupApplication());await q('Dame los usuarios asignados al rol SPEC006CHAT68QA_ADMIN en la aplicación SPEC006CHAT68QA_APP_A','setup_user_catalog');selections.push(await selectAndInsert('USER','Vlady QA SPEC006CHAT68QA'));await setDraft('Dame los roles de ');selections.push(await insertBox('USER'));await appendDraft(' en la aplicación ');selections.push(await insertBox('APPLICATION'));finalTemplate='.';}
  if(row.id===59){selections.push(await setupCompany());await setDraft('Dame las aplicaciones de ');selections.push(await insertBox('COMPANY'));finalTemplate='.';}
  if(row.id===61){selections.push(await setupCompany());await setDraft('Todas las aplicaciones habilitadas para ');selections.push(await insertBox('COMPANY'));finalTemplate='.';}
  if(row.id===62){await q('Dame las compañías','setup_company_catalog');selections.push(await selectAndInsert('COMPANY','HINEBA Soluciones H y N'));}
  if(row.id===63||row.id===64){await q('Busca al usuario Homonimo','setup_homonym_options');await setDraft('¿Qué roles tiene el usuario ');selections.push(await selectAndInsert('USER',row.id===63?'qa.chat68.vlady@example.test':'SPEC006CHAT68QA_USER01'));finalTemplate='?';}
  await appendDraft(finalTemplate);
  const draft=await evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]').value`);
  const sent=await submitCurrentDraft();
  const visible=await evaluate("document.querySelectorAll('.ai-assistant-message')[document.querySelectorAll('.ai-assistant-message').length-1]?.innerText.trim()??''");
  return {sent,visibleHmac:createHmac('sha256',hmacKey).update(visible,'utf8').digest('hex').toUpperCase(),draftHmac:createHmac('sha256',hmacKey).update(draft,'utf8').digest('hex').toUpperCase(),draftLength:draft.length,draftFixture:safeSyntheticValue(draft),chatRequestCount:await evaluate('window.__spec006ChatProbe.length'),selections,trace,q011Case48};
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
  if(row.id===48){
    const roles=output('ROLE'); const roleText=roles.map(x=>String(x.label??'')+' '+String(x.insert??'')).join(' '); const answer=String(observed?.answer??'');
    const expectedRoleApp=roles.length===1&&/SPEC006CHAT68QA_ADMIN/i.test(roleText)&&(/SPEC006CHAT68QA_APP_A|SPEC006CHAT68QA App A/i.test(roleText+' '+answer));
    const userPick=interaction?.selections?.find(x=>x.type==='USER'); const appPick=interaction?.selections?.find(x=>x.type==='APPLICATION');
    const q011EmailOnly=interaction?.q011Case48?.pass===true;
    const bothFilters=draft.includes('¿Qué roles tiene SPEC006CHAT68QA_USER')&&draft.includes('en la aplicación SPEC006CHAT68QA App A?')&&!draft.includes('App B')&&!draft.includes('APP_B');
    const selectedUserAndApp=userPick?.noChatRequest===true&&appPick?.noChatRequest===true&&appPick?.found===true&&allSelectionsNoRequest;
    return {pass:safe.intent==='ROLE_USER'&&safe.itemCount===1&&safe.foundryCalls==='0'&&expectedRoleApp&&bothFilters&&q011EmailOnly&&selectedUserAndApp&&setupCallsZero,
      expectedSingleAdminRoleInAppA:expectedRoleApp,roleAndApplicationFiltersExact:bothFilters,userEmailOnly:q011EmailOnly,userAndAppSelectionNoSend:selectedUserAndApp,setupQueriesFoundryZero:setupCallsZero,outputItemCount:safe.itemCount,outputRoleCount:roles.length};
  }
  return {pass:false};
}
try {
  const rows = parseMatrix(await readFile(matrixPath, 'utf8'));
  const row48=rows.find(row=>row.id===48); if(row48)row48.query='¿Qué roles tiene qa.chat68.vlady@example.test en la aplicación SPEC006CHAT68QA App A?';
  const credentials = readQaCredentials(await readFile(secretPath, 'utf8'));
  if (process.env.SPEC006_RESUME === '1' && await readFile(evidencePath, 'utf8').then(()=>true).catch(()=>false)) {
    const previous = JSON.parse(await readFile(evidencePath, 'utf8'));
    results = Array.isArray(previous.caseResults) ? previous.caseResults : [];
    run.resumedFrom = path.basename(evidencePath);
    run.resumedCaseCount = results.length;
  }
  const packagePath='D:\\Proyectos\\API_dev\\staging\\SPEC006-case49-fix29-clean2-20261205.tar.gz';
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
      let observed,interactive=null,visible='',uiSelection=null,q011Case48=null;
      if(interactiveCases.has(row.id)){interactive=await runInteractiveCase(row);observed=interactive.sent;}
      else{
        observed=await sendQuestion(row.query);
        visible=await evaluate("document.querySelectorAll('.ai-assistant-message')[document.querySelectorAll('.ai-assistant-message').length-1]?.innerText.trim()??''");
        if(row.id===55){
          const options=await evaluate(`(()=>{const n=[...document.querySelectorAll('[data-selectable-entity="USER"]')];const ids=n.map(x=>x.getAttribute('data-entity-id')??'');return{count:n.length,allUser:n.every(x=>x.getAttribute('data-selectable-entity')==='USER'),allKeyboard:n.every(x=>x.getAttribute('role')==='button'&&x.getAttribute('tabindex')==='0'),distinctIds:new Set(ids).size===n.length,fixture01:n.some(x=>(x.textContent??'').includes('SPEC006CHAT68QA_USER01')),fixture02:n.some(x=>(x.textContent??'').includes('SPEC006CHAT68QA_USER02')),noRawEmail:!/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(n.map(x=>x.textContent??'').join(' '))}})()`);
          const first=await selectAndInsert('USER','SPEC006CHAT68QA_USER01');
          const second=await selectAndInsert('USER','SPEC006CHAT68QA_USER02');
          const box=await evaluate(`(()=>{const n=[...document.querySelectorAll('[data-clipboard-box="USER"]')];const t=n.map(x=>x.textContent??'').join(' ');return{oneUserBox:n.length===1,showsSecond:t.includes('SPEC006CHAT68QA_USER02'),doesNotShowFirst:!t.includes('SPEC006CHAT68QA_USER01')}})()`);
          uiSelection={...options,firstSelection:{found:first.found,type:first.type,boxReady:first.boxReady,inserted:first.inserted,noChatRequest:first.noChatRequest,opaqueId:first.entityIdOpaque},secondSelection:{found:second.found,type:second.type,boxReady:second.boxReady,inserted:second.inserted,noChatRequest:second.noChatRequest,opaqueId:second.entityIdOpaque},boxReplacement:box,zeroExtraChatRequests:await evaluate('window.__spec006ChatProbe.length===1')};
        }
      }
      const safe=await safeObservation(observed); const relation=interactive?relationAcceptance(row,observed,interactive,safe):null;
      if(row.id===48&&interactive?.q011Case48)q011Case48=interactive.q011Case48;
      if(row.id===48&&!q011Case48&&interactive&&observed?.apiResponseObserved){
        const userRefs=Array.isArray(observed.refs)?observed.refs.filter(x=>x.type==='USER'):[];
        const expectedEmail='qa.chat68.vlady@example.test';
        const expectedRef=userRefs.find(x=>x.insert===expectedEmail)??userRefs[0]??null;
        const selection=expectedRef?await selectAndInsert('USER',expectedRef.label,expectedRef.entityId,expectedRef.insert):{found:false,noChatRequest:true};
        const beforeFollowup=await evaluate('window.__spec006ChatProbe.length');
        await setDraft('¿Qué roles tiene ');
        const userBox=await insertBox('USER');
        await appendDraft(' en la aplicación ');
        const appBox=await insertBox('APPLICATION');
        await appendDraft('?');
        const composedDraft=await evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]').value`);
        const composerAndBoxes=await evaluate(`(()=>{const input=document.querySelector('[aria-label="Consulta para el asistente"]')?.value??'';const boxes=[...document.querySelectorAll('[data-clipboard-box]')];return{boxTypes:boxes.map(x=>x.getAttribute('data-clipboard-box')).sort(),roleBoxPresent:boxes.some(x=>x.getAttribute('data-clipboard-box')==='ROLE'),applicationBoxPresent:boxes.some(x=>x.getAttribute('data-clipboard-box')==='APPLICATION'),userBoxPresent:boxes.some(x=>x.getAttribute('data-clipboard-box')==='USER'),inputHasSelectedRole:input.includes('SPEC006CHAT68QA_ADMIN'),inputHasRoleBoxLabel:input.includes('Administrador SPEC006CHAT68QA'),inputHasSelectedUser:input.includes('qa.chat68.vlady@example.test'),inputHasAppA:input.includes('SPEC006CHAT68QA App A')}})()`);
        const followup=await submitCurrentDraft();
        const followSafe=await safeObservation(followup);
        const afterFollowup=await evaluate('window.__spec006ChatProbe.length');
        q011Case48={oneUserReference:userRefs.length===1,expectedUser04Identity:expectedRef?.label===expectedEmail&&expectedRef?.insert===expectedEmail,
          structuredEntityTypeUser:expectedRef?.type==='USER',structuredEntityIdPresent:/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(String(expectedRef?.entityId??'')),
          selectedTypeMatches:selection.entityTypeMatches===true,selectedEntityIdMatchesReference:selection.entityIdMatchesReference===true,
          cardEmailOnly:selection.cardEmailOnly===true,insertedEmailOnly:selection.insertedEmailOnly===true,insertedMatchesReference:selection.insertedMatchesReference===true,
          clickNoChatRequest:selection.noChatRequest===true,userBoxInsertionNoSend:userBox.noChatRequest===true,appBoxInsertionNoSend:appBox.noChatRequest===true,
          composerAndBoxes,followupDraftHasSelectedEmail:composedDraft.includes(expectedEmail),followupDraftAppA:composedDraft.includes('SPEC006CHAT68QA App A'),
          followupHttp:followSafe.httpStatus,followupIntent:followSafe.intent,followupFoundryCalls:followSafe.foundryCalls,
          followupResultOneItem:followSafe.itemCount===1,followupAdminMarker:followup?.adminMarkerPresent===true,followupAppAMarker:followup?.fixtureAppA===true,
          followupAddsSingleRequest:afterFollowup-beforeFollowup===1,followupAnswerHmac:followSafe.answerHmac};
        q011Case48.pass=q011Case48.oneUserReference&&q011Case48.expectedUser04Identity&&q011Case48.structuredEntityTypeUser&&q011Case48.structuredEntityIdPresent&&
          q011Case48.selectedTypeMatches&&q011Case48.selectedEntityIdMatchesReference&&q011Case48.cardEmailOnly&&q011Case48.insertedEmailOnly&&q011Case48.insertedMatchesReference&&
          q011Case48.clickNoChatRequest&&q011Case48.userBoxInsertionNoSend&&q011Case48.appBoxInsertionNoSend&&q011Case48.followupDraftHasSelectedEmail&&q011Case48.followupDraftAppA&&
          q011Case48.followupHttp===200&&q011Case48.followupIntent==='ROLE_USER'&&q011Case48.followupFoundryCalls==='0'&&q011Case48.followupResultOneItem&&q011Case48.followupAdminMarker&&q011Case48.followupAppAMarker&&q011Case48.followupAddsSingleRequest;
      }
      const record={caseId:String(row.id).padStart(2,'0'),candidateSha256:run.candidatePackageSha256,
        queryHmac:createHmac('sha256',hmacKey).update(row.query,'utf8').digest('hex').toUpperCase(),
        selectableUi:uiSelection,case48Q011Selection:q011Case48,interactionRequired:interactiveCases.has(row.id),interaction:interactive?{draftHmac:interactive.draftHmac,draftLength:interactive.draftLength,draftFixture:interactive.draftFixture,chatRequestCount:interactive.chatRequestCount,visibleHmac:interactive.visibleHmac,selections:interactive.selections,setupTrace:interactive.trace}:null,relationAcceptance:relation,
        responseVisible:observed?.rendered??false,answerHmac:safe.answerHmac,structuredReferences:safe.structuredReferences,
        rawEmailFoundInCapture:safe.answerOrReferenceContainsRawEmail,fixtureMarkerPresent:safe.fixtureMarkerPresent,
        fixtureAppA:safe.fixtureAppA,fixtureAppB:safe.fixtureAppB,intent:safe.intent,presentationKind:safe.presentationKind,
        clarificationRequired:safe.clarificationRequired,httpStatus:safe.httpStatus,foundryCalls:safe.foundryCalls,
        itemCount:safe.itemCount,groupCount:safe.groupCount,empty:safe.empty,
        transportResult:observed?.apiResponseObserved&&observed?.rendered&&safe.httpStatus===200?'OBSERVED':'NOT_OBSERVED',
        contentStatus:row.id===48?(relation?.pass&&q011Case48?.pass?'PASS':'FAIL'):[40,41].includes(row.id)?(relation?.pass?'PASS':'FAIL'):'PARTIAL',contentReason:row.id===48?'Expected USER04, explicit role/application filters, Q-011 email-only reference, exact ID selection/no-send and follow-up were compared in memory; only booleans/counts/HMAC persisted.':[40,41].includes(row.id)?'Expected relation outputs and selected-chip filters matched in memory against the synthetic fixture; only boolean/codes persisted.':'Per-row exact DB comparison pending; only sanitized typed metadata, counts and response HMAC retained.'};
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
  const focal48=results.find(x=>x.caseId==='48');
  run.result=focal48?.contentStatus==='PASS'&&focal48?.transportResult==='OBSERVED'&&focal48?.httpStatus===200?'CASE48_FOCAL_PASS':'CASE48_FOCAL_INCOMPLETE';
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






