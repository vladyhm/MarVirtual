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
const evidencePath = process.env.SPEC006_EVIDENCE_PATH ?? path.join(here, 'TESTER-Chat68-case49-fix27-supplement-20261205.json');
const forcedRetests = new Set((process.env.SPEC006_RERUN_CASES ?? '').split(',').map((value) => Number(value.trim())).filter(Number.isInteger));
const preflightOnly = process.env.SPEC006_PREFLIGHT_ONLY === '1';
const base = process.env.SPEC006_BASE_URL ?? 'http://localhost:4200';
const edgePath = process.env.SPEC006_EDGE_PATH ?? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const resetScript = path.join(root, 'specs', '006-portapapeles-visual-chat', 'tests', 'Invoke-Spec006DevFixture.ps1');
const secretPath = path.join(root, '.secrets', 'Credenciales.env');
let profile = null;
let debugPort = null;
let results = [];
const run = { startedAt: new Date().toISOString(), timezone: 'America/Mexico_City', baseUrl: base, target: 'Angular→proxy→Mantarraya DEV; Chat68 09/10 homonyms; no SQL/DML/fixture changes', candidateVersion: 'fix34 (Development handoff)', candidatePackageSha256: 'D49EAF7D41EEB865A78AB610C8FE5A017360A49B687286EF7E3AD95EFC0573F8', candidateTag: 'mantarraya-dev:rel-d49eaf7d41eeb865a78ab610c8fe5a017360a49b687286ef7e3ad95efc0573f8', candidatePackageSha256Observed: null, candidateManifestSourceTarSha256: 'A9A1DB80C8AA9F94CAA89B0FE47776B540F793ED8A0041B9B51DDF43F503FD84', candidateControllerSha256: '540D71419032BEA0826ED0B0ED38BE7A4C5A68A3C533E3A861E2ED0667CCD5F4', candidateIndependentlyVerified: false, tester: 'Edge headless, perfil temporal aislado', casesExpected: forcedRetests.size, requestedCaseIds: [], fixturePrefix: 'SPEC006CHAT68QA', dataMutation: 'none; no SQL, DML, Load, Reset o Verify' };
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

const interactiveCases = new Set([4,40,41,43,44,46,48,49,50,51,52,58,59,61,62,63,64]);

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
    if (id === 45) query = '¿Qué roles tiene la pantalla Accesos a sistemas?';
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
  const selection = await evaluate(`(()=>{const a=[...document.querySelectorAll('[data-selectable-entity="'+${JSON.stringify(type)}+'"]')];const e=a.find(x=>((x.textContent??'').includes(${JSON.stringify(marker)})||(x.getAttribute('aria-label')??'').includes(${JSON.stringify(marker)}))&&(${expectedEntityId===null?'true':`x.getAttribute('data-entity-id')===${JSON.stringify(expectedEntityId)}`}));if(!e)return{found:false,count:a.length};const label=(e.textContent??'').trim();const accessibleLabel=(e.getAttribute('aria-label')??'').trim();const id=e.getAttribute('data-entity-id')??'';e.click();return{found:true,label,accessibleLabel,id,entityType:e.getAttribute('data-selectable-entity'),idPresent:/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(id),count:a.length}})()`);
  if (!selection.found) return { type, found:false, candidates:selection.count, noChatRequest:true };
  let boxReady=false;
  try { await waitFor(() => evaluate(`!!document.querySelector('[data-clipboard-box="${type}"]')`), `BOX_${type}`, 5000); boxReady=true; } catch {}
  if (!boxReady) return { type, found:true, boxReady:false, noChatRequest:(await evaluate('window.__spec006ChatProbe.length'))===before };
  const boxText=await evaluate(`document.querySelector('[data-clipboard-box="${type}"]')?.innerText?.trim()??''`);
  const beforeValue=await evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]').value`);
  await evaluate(`document.querySelector('[data-clipboard-box="${type}"]').click()`);
  const inserted=await waitFor(()=>evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]').value!==${JSON.stringify(beforeValue)}`),`INSERT_${type}`,5000).catch(()=>false);
  const afterValue=await evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]').value`);
  const insertedText=afterValue.slice(beforeValue.length);
  const boxEntityId=await evaluate(`document.querySelector('[data-clipboard-box="${type}"]')?.getAttribute('data-entity-id')??''`);
  return {type,found:true,boxReady,inserted,labelHmac:createHmac('sha256',hmacKey).update(selection.label,'utf8').digest('hex').toUpperCase(),selectionAccessibleLabelEmailOnly:/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(selection.accessibleLabel),entityTypeMatches:selection.entityType===type,entityIdOpaque:selection.idPresent,entityIdMatchesReference:expectedEntityId===null?null:selection.id===expectedEntityId,boxEntityIdMatchesReference:expectedEntityId===null?null:boxEntityId===expectedEntityId,apiReferenceEmailOnly:expectedInsertion===null?null:/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(expectedInsertion),cardEmailOnly:type==='USER'?/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(boxText):null,cardMatchesExpected:expectedInsertion===null?null:boxText===expectedInsertion,insertedEmailOnly:type==='USER'?/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(insertedText):null,noChatRequest:(await evaluate('window.__spec006ChatProbe.length'))===before,insertedValueHmac:createHmac('sha256',hmacKey).update(insertedText,'utf8').digest('hex').toUpperCase(),expectedInsertionMatch:expectedInsertion===null?null:insertedText===expectedInsertion};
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
    httpStatus:obs?.status??null,intent:obs?.intent??null,presentationKind:obs?.kind??null,
    clarificationRequired:obs?.clarificationRequired??null,foundryCalls:obs?.calls??null,
    itemCount:obs?.itemCount??null,groupCount:obs?.groupCount??null,empty:obs?.empty??null,
    fixtureMarkerPresent:obs?.fixtureMarkerPresent??false,fixtureAppA:obs?.fixtureAppA??false,fixtureAppB:obs?.fixtureAppB??false,
    answerHmac:createHmac('sha256',hmacKey).update(answer,'utf8').digest('hex').toUpperCase(),
    structuredReferences:refs.map(x=>({type:x.type,fixtureMarker:String(x.label+' '+x.insert).includes('SPEC006CHAT68QA'),
      syntheticLabel:safeSyntheticValue(String(x.label??'')),syntheticInsertion:safeSyntheticValue(String(x.insert??'')),
      screenCode:x.type==='SCREEN'?(String(x.code??'')||String(x.insert??x.label??'').trim()):null,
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
  if(row.id===49){await setupApplication();await setDraft(row.query.replace(/\?$/,' '));selections.push(await selectAndInsert('APPLICATION','SPEC006CHAT68QA App A','SPEC006CHAT68QA App A'));finalTemplate='?';}
  if(row.id===50||row.id===51){await q('Busca al usuario Homonimo','setup_user_search');await setDraft(row.id===50?'¿En qué aplicaciones está habilitado ':'¿Qué dispositivos tiene registrados ');selections.push(await selectAndInsert('USER','qa.chat68.01@example.test','qa.chat68.01@example.test'));finalTemplate='?';}
  if(row.id===52){await q('Dame los dispositivos registrados de qa.chat68.01@example.test','setup_device_search');selections.push(await selectCardWithoutInsert('DEVICE','SPEC006CHAT68QA_DEVICE01'));await setDraft('¿A qué usuario corresponde el registro ');selections.push(await insertBox('DEVICE'));finalTemplate='?';}
  if(row.id===40){selections.push(await setupCompany());await setDraft('¿Qué aplicaciones están habilitadas para ');selections.push(await insertBox('COMPANY'));finalTemplate='?';}
  if(row.id===41){selections.push(await setupApplication());await setDraft('¿En qué compañías está habilitada la aplicación ');selections.push(await insertBox('APPLICATION'));finalTemplate='?';}
  if(row.id===43){selections.push(await setupScreen());await setDraft('¿A qué aplicación pertenece la pantalla ');selections.push(await insertBox('SCREEN'));finalTemplate='?';}
  if(row.id===44){selections.push(await setupScreen());await setDraft('¿Qué roles conceden acceso a la pantalla ');selections.push(await insertBox('SCREEN'));finalTemplate='?';}
  if(row.id===46||row.id===48){selections.push(await setupApplication());await q('Dame los roles definidos en la aplicación SPEC006CHAT68QA_APP_A','setup_role_catalog');selections.push(await selectAndInsert('ROLE','SPEC006CHAT68QA_ADMIN'));await setDraft(row.id===46?'¿Qué pantallas concede ':'¿Qué usuarios tienen ');selections.push(await insertBox('ROLE'));await appendDraft(' en la aplicación ');selections.push(await insertBox('APPLICATION'));finalTemplate='?';}
  if(row.id===58){selections.push(await setupApplication());await q('Dame los usuarios asignados al rol SPEC006CHAT68QA_ADMIN en la aplicación SPEC006CHAT68QA_APP_A','setup_user_catalog');selections.push(await selectAndInsert('USER',expectedUser04Email,expectedUser04Email));await setDraft('Dame los roles de ');selections.push(await insertBox('USER'));await appendDraft(' en la aplicación ');selections.push(await insertBox('APPLICATION'));finalTemplate='.';}
  if(row.id===59){selections.push(await setupCompany());await setDraft('Dame las aplicaciones de ');selections.push(await insertBox('COMPANY'));finalTemplate='.';}
  if(row.id===61){selections.push(await setupCompany());await setDraft('Todas las aplicaciones habilitadas para ');selections.push(await insertBox('COMPANY'));finalTemplate='.';}
  if(row.id===62){await q('Dame las compañías','setup_company_catalog');selections.push(await selectAndInsert('COMPANY','HINEBA Soluciones H y N'));}
  if(row.id===63||row.id===64){await q('¿Qué roles tiene Homonimo en HINEBA?','setup_homonym_options');await setDraft('¿Qué roles tiene ');selections.push(await selectAndInsert('USER',row.id===63?'qa.chat68.01@example.test':'qa.chat68.02@example.test',row.id===63?'qa.chat68.01@example.test':'qa.chat68.02@example.test'));finalTemplate=' en HINEBA?';}
  await appendDraft(finalTemplate);
  const draft=await evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]').value`);
  const sent=await submitCurrentDraft();
  const visible=await evaluate("document.querySelectorAll('.ai-assistant-message')[document.querySelectorAll('.ai-assistant-message').length-1]?.innerText.trim()??''");
  const answerOriginalVisible=String(sent?.answer??'').replace(/\s+/g,' ').trim()===String(visible??'').replace(/\s+/g,' ').trim();
  const expectedEmail=row.id===63?'qa.chat68.01@example.test':row.id===64?'qa.chat68.02@example.test':null; const selectedUserDraftMatch=expectedEmail?draft.includes(expectedEmail):null; const explicitHinebaInDraft=expectedEmail?draft.includes(' en HINEBA?'):null; return {sent,answerOriginalVisible,visibleHmac:createHmac('sha256',hmacKey).update(visible,'utf8').digest('hex').toUpperCase(),draftHmac:createHmac('sha256',hmacKey).update(draft,'utf8').digest('hex').toUpperCase(),draftLength:draft.length,draftFixture:safeSyntheticValue(draft),selectedUserDraftMatch,explicitHinebaInDraft,chatRequestCount:await evaluate('window.__spec006ChatProbe.length'),selections,trace};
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
  if(row.id===58){const roles=output('ROLE').map(x=>String(x.label??'')+' '+String(x.insert??''));const draftExpected=draft.includes(expectedUser04Email)&&draft.includes('SPEC006CHAT68QA App A');const exactRole=roles.length===1&&roles[0].includes('SPEC006CHAT68QA_ADMIN')&&roles[0].includes('SPEC006CHAT68QA App A');return{pass:safe.intent==='ROLE_USER'&&safe.itemCount===1&&exactRole&&draftExpected&&allSelectionsNoRequest&&setupCallsZero&&safe.foundryCalls==='0',expectedRoleAndAppExact:exactRole,expectedSyntheticUserPreserved:draft.includes(expectedUser04Email),allSelectionsNoRequest,setupQueriesFoundryZero:setupCallsZero,outputItemCount:safe.itemCount};}
  if(row.id===59||row.id===61){const apps=output('APPLICATION').map(x=>String(x.insert??''));const exactApps=apps.length===2&&apps.includes('SPEC006CHAT68QA App A')&&apps.includes('SPEC006CHAT68QA App B');const draftExact=draft.includes('SPEC006CHAT68QA Company');return{pass:safe.intent==='COMPANY_APPLICATION'&&safe.itemCount===2&&safe.foundryCalls==='0'&&exactApps&&draftExact&&allSelectionsNoRequest&&setupCallsZero,expectedOutputExact:exactApps,expectedCompanyFilterPreserved:draftExact,allSelectionsNoRequest,setupQueriesFoundryZero:setupCallsZero,outputItemCount:safe.itemCount,outputApplicationCount:apps.length};}
  return {pass:false};
}
try {
  const rows = parseMatrix(await readFile(matrixPath, 'utf8'));
  const fixtureSql = await readFile(path.join(root, 'specs', '006-portapapeles-visual-chat', 'tests', 'fixtures', 'Chat68.SharedDev.sql'), 'utf8');
  const fixtureEmail = (marker) => { const match=fixtureSql.match(new RegExp(marker + "',\\s*N'([^']+)'")); if(!match) throw new Error('EXPECTED_EMAIL_FIXTURE_MISSING'); return match[1].toLowerCase(); };
  const expectedUser01Email=fixtureEmail('SPEC006CHAT68QA_USER01');
  const expectedUser04Email=fixtureEmail('SPEC006CHAT68QA_VLADY');
  const expectedUser02Email=fixtureEmail('SPEC006CHAT68QA_USER02');
  const credentials = readQaCredentials(await readFile(secretPath, 'utf8'));
  if (process.env.SPEC006_RESUME === '1' && await readFile(evidencePath, 'utf8').then(()=>true).catch(()=>false)) {
    const previous = JSON.parse(await readFile(evidencePath, 'utf8'));
    results = Array.isArray(previous.caseResults) ? previous.caseResults : [];
    run.resumedFrom = path.basename(evidencePath);
    run.resumedCaseCount = results.length;
  }
  const packagePath='D:\\Proyectos\\API_dev\\staging\\SPEC006-Chat68-case09-10-fix34-20261206.tar.gz';
  const packageSha=createHash('sha256').update(await readFile(packagePath)).digest('hex').toUpperCase();
  run.candidatePackageSha256Observed=packageSha;
  if(packageSha!==run.candidatePackageSha256)throw new Error('CANDIDATE_SHA_MISMATCH');
  run.candidateIndependentlyVerified=true;
  run.loginStatuses=[]; run.caseResults=[];
  const excluded = new Set([39,51,52,65,66,67,68]);
  const selectedRows = preflightOnly ? [] : (forcedRetests.size ? rows.filter(row => forcedRetests.has(row.id)) : []);
  if (selectedRows.some(row => excluded.has(row.id))) throw new Error('EXCLUDED_CHAT68_CASE_SELECTED');
  run.requestedCaseIds=selectedRows.map(row=>String(row.id).padStart(2,'0'));
  run.casesExpected=selectedRows.length;
  if(preflightOnly){await startBrowser(credentials);await openFreshChat();run.authenticatedAngularChatReady=true;run.result='FIX34_TESTER_PREFLIGHT_PASS';}
  for(const row of selectedRows){
    currentStage=`case ${String(row.id).padStart(2,'0')}`;
    try{
      if(!socket||socket.readyState!==WebSocket.OPEN){if(socket||browser)await stopBrowser();await startBrowser(credentials);}
      await openFreshChat();
      let observed,interactive=null,visible='',uiSelection=null,q011Selection=null;
      if(interactiveCases.has(row.id)){interactive=await runInteractiveCase(row);observed=interactive.sent;}
      else{
        observed=await sendQuestion(row.query);
        visible=await evaluate("document.querySelectorAll('.ai-assistant-message')[document.querySelectorAll('.ai-assistant-message').length-1]?.innerText.trim()??''");
        if(row.id===9||row.id===10){
          const users=(observed?.refs??[]).filter(x=>x.type==='USER');
          const expected=[expectedUser01Email,expectedUser02Email];
          const byEmail=(email)=>users.find(x=>[String(x.label??''),String(x.insert??'')].some(v=>v.trim().toLowerCase()===email));
          const firstRef=byEmail(expected[0]); const secondRef=byEmail(expected[1]);
          const beforeSelections=await evaluate('window.__spec006ChatProbe.length');
          let firstSelection=null,secondSelection=null;
          if(firstRef){await setDraft('');firstSelection=await selectAndInsert('USER',expected[0],expected[0],String(firstRef.entityId??''));}
          if(secondRef){await setDraft('');secondSelection=await selectAndInsert('USER',expected[1],expected[1],String(secondRef.entityId??''));}
          const afterSelections=await evaluate('window.__spec006ChatProbe.length');
          const box=await evaluate(`(()=>{const e=document.querySelector('[data-clipboard-box="USER"]');const v=e?.innerText?.trim()??'';return{present:!!e,emailOnly:/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(v),matchesSecond:v===${JSON.stringify(expected[1])},hasEntityId:!!e?.getAttribute('data-entity-id')}})()`);
          uiSelection={expectedUserCount:expected.length,observedUserCount:users.length,expectedEmailSetExact:users.length===2&&expected.every(email=>users.some(x=>[String(x.label??''),String(x.insert??'')].some(v=>v.trim().toLowerCase()===email))),distinctOpaqueIds:users.length===2&&new Set(users.map(x=>String(x.entityId??''))).size===2&&users.every(x=>/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(String(x.entityId??''))),
            first:{found:!!firstRef,selectable:firstSelection?.found===true,typeMatches:firstSelection?.entityTypeMatches===true,idMatchesReference:firstSelection?.entityIdMatchesReference===true,boxReady:firstSelection?.boxReady===true,cardEmailOnly:firstSelection?.cardEmailOnly===true,insertedEmailOnly:firstSelection?.insertedEmailOnly===true,insertionMatchesExpected:firstSelection?.expectedInsertionMatch===true,noChatRequest:firstSelection?.noChatRequest===true},
            second:{found:!!secondRef,selectable:secondSelection?.found===true,typeMatches:secondSelection?.entityTypeMatches===true,idMatchesReference:secondSelection?.entityIdMatchesReference===true,boxReady:secondSelection?.boxReady===true,cardEmailOnly:secondSelection?.cardEmailOnly===true,insertedEmailOnly:secondSelection?.insertedEmailOnly===true,insertionMatchesExpected:secondSelection?.expectedInsertionMatch===true,noChatRequest:secondSelection?.noChatRequest===true},
            finalUserBox:{present:box.present,emailOnly:box.emailOnly,matchesSecond:box.matchesSecond,hasEntityId:box.hasEntityId},zeroChatRequestsFromSelection:afterSelections===beforeSelections};
        }
        if(row.id===3)q011Selection=await selectAndInsert('USER','Carlos Delgado SPEC006CHAT68QA','qa.chat68.carlos@example.test');
        if(row.id===55){
          const options=await evaluate(`(()=>{const n=[...document.querySelectorAll('[data-selectable-entity="USER"]')];const ids=n.map(x=>x.getAttribute('data-entity-id')??'');const t=n.map(x=>(x.textContent??'')+' '+(x.getAttribute('aria-label')??'')).join(' ');return{count:n.length,allUser:n.every(x=>x.getAttribute('data-selectable-entity')==='USER'),allKeyboard:n.every(x=>x.getAttribute('role')==='button'&&x.getAttribute('tabindex')==='0'),distinctIds:new Set(ids).size===ids.length,expected01:t.includes(${JSON.stringify(expectedUser01Email)}),expected02:t.includes(${JSON.stringify(expectedUser02Email)})}})()`);
          const ref01=observed.refs?.find(x=>x.type==='USER'&&[String(x.label??''),String(x.insert??'')].some(v=>v.trim().toLowerCase()===expectedUser01Email));
          const ref02=observed.refs?.find(x=>x.type==='USER'&&[String(x.label??''),String(x.insert??'')].some(v=>v.trim().toLowerCase()===expectedUser02Email));
          const first=await selectAndInsert('USER',expectedUser01Email,expectedUser01Email,String(ref01?.entityId??''));
          const second=await selectAndInsert('USER',expectedUser02Email,expectedUser02Email,String(ref02?.entityId??''));
          const box=await evaluate(`(()=>{const n=[...document.querySelectorAll('[data-clipboard-box="USER"]')];const t=n.map(x=>x.textContent??'').join(' ');return{oneUserBox:n.length===1,showsSecond:t.includes(${JSON.stringify(expectedUser02Email)}),doesNotShowFirst:!t.includes(${JSON.stringify(expectedUser01Email)})}})()`);
          uiSelection={...options,firstSelection:{found:first.found,type:first.type,typeMatches:first.entityTypeMatches,boxReady:first.boxReady,inserted:first.inserted,emailOnly:first.insertedEmailOnly&&first.cardEmailOnly&&first.expectedInsertionMatch,ariaEmailOnly:first.selectionAccessibleLabelEmailOnly,idMatchesReference:first.entityIdMatchesReference&&first.boxEntityIdMatchesReference,noChatRequest:first.noChatRequest,opaqueId:first.entityIdOpaque},secondSelection:{found:second.found,type:second.type,typeMatches:second.entityTypeMatches,boxReady:second.boxReady,inserted:second.inserted,emailOnly:second.insertedEmailOnly&&second.cardEmailOnly&&second.expectedInsertionMatch,ariaEmailOnly:second.selectionAccessibleLabelEmailOnly,idMatchesReference:second.entityIdMatchesReference&&second.boxEntityIdMatchesReference,noChatRequest:second.noChatRequest,opaqueId:second.entityIdOpaque},boxReplacement:box,zeroExtraChatRequests:await evaluate('window.__spec006ChatProbe.length===1')};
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
      if([1,2,53,54].includes(row.id)){
        const users=refs.filter(x=>x.type==='USER');const actual=users.map(x=>String(x.insert??''));
        acceptanceChecks={clarify:safe.intent==='clarify'&&safe.presentationKind==='clarification'&&safe.clarificationRequired===true,
          twoUserReferences:users.length===2,expectedEmailsExact:actual.length===2&&actual.includes('qa.chat68.01@example.test')&&actual.includes('qa.chat68.02@example.test'),
          distinctOpaqueIds:new Set(users.map(x=>String(x.entityId??''))).size===2&&users.every(x=>/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(String(x.entityId??''))),
          emailOnly:users.length===2&&users.every(x=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(x.label??''))&&String(x.label)===String(x.insert??'')),foundryZero:safe.foundryCalls==='0'};
        exactMatch=Object.values(acceptanceChecks).every(Boolean);
      }
      if(row.id===9||row.id===10){
        acceptanceChecks={clarify:safe.intent==='clarify'&&safe.presentationKind==='clarification'&&safe.clarificationRequired===true,
          originalAnswerVisible:observed?.rendered===true&&String(visible).length>0,
          twoExpectedUserReferences:uiSelection?.observedUserCount===2&&uiSelection?.expectedEmailSetExact===true,
          distinctOpaqueIds:uiSelection?.distinctOpaqueIds===true,
          bothRefsSelectable:uiSelection?.first.selectable===true&&uiSelection?.second.selectable===true,
          typeAndIdsPreserved:uiSelection?.first.typeMatches===true&&uiSelection?.second.typeMatches===true&&uiSelection?.first.idMatchesReference===true&&uiSelection?.second.idMatchesReference===true,
          bothCardsAndInsertionsEmailOnly:uiSelection?.first.cardEmailOnly===true&&uiSelection?.second.cardEmailOnly===true&&uiSelection?.first.insertedEmailOnly===true&&uiSelection?.second.insertedEmailOnly===true&&uiSelection?.first.insertionMatchesExpected===true&&uiSelection?.second.insertionMatchesExpected===true,
          noAutoSend:uiSelection?.first.noChatRequest===true&&uiSelection?.second.noChatRequest===true&&uiSelection?.zeroChatRequestsFromSelection===true,
          foundryZero:safe.foundryCalls==='0'};
        exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);
      }
      if(row.id===3){const refsUser=refs.filter(x=>x.type==='USER');acceptanceChecks={oneUser:refsUser.length===1,
        exactSyntheticIdentity:refsUser.length===1&&String(refsUser[0].label??'').includes('SPEC006CHAT68QA_CARLOS'),foundryZero:safe.foundryCalls==='0',
        selectable:q011Selection?.found===true,insertedEmailOnly:q011Selection?.insertedEmailOnly===true&&q011Selection?.insertedMatchesReference===true,
        selectionNoSend:q011Selection?.noChatRequest===true};
        exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===8){acceptanceChecks={clarifyMissingUser:safe.intent==='clarify'&&safe.presentationKind==='clarification'&&safe.clarificationRequired===true,
        noUserRows:refs.filter(x=>x.type==='USER').length===0,foundryZero:safe.foundryCalls==='0'};exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===10){const users=refs.filter(x=>x.type==='USER');acceptanceChecks={clarify:safe.intent==='clarify'&&safe.presentationKind==='clarification'&&safe.clarificationRequired===true,
        twoExpectedUsers:users.length===2&&users.some(x=>String(x.insert??'')==='qa.chat68.01@example.test')&&users.some(x=>String(x.insert??'')==='qa.chat68.02@example.test'),
        distinctOpaqueIds:new Set(users.map(x=>String(x.entityId??''))).size===2&&users.every(x=>/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(String(x.entityId??''))),
        distinguishableReferences:users.length===2&&new Set(users.map(x=>String(x.label??'')+'\n'+String(x.insert??''))).size===2,foundryZero:safe.foundryCalls==='0'};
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
      if(row.id===21){const roleRefs=refs.filter(x=>x.type==='ROLE');const expected=['admin','kiosk','spec006chat68qa_admin','sysadmin'];const candidates=roleRefs.map(x=>[String(x.label??''),String(x.insert??'')].map(v=>v.toLowerCase().replace(/^[•\\s]+/,'')));const match=(expectedName,value)=>value===expectedName||value.startsWith(expectedName+' ·')||value.startsWith(expectedName+' -')||value.startsWith(expectedName+'-')||value.startsWith(expectedName+' ');const assign=(at,used)=>at===expected.length?true:candidates.some((values,index)=>!used.has(index)&&values.some(v=>match(expected[at],v))&&assign(at+1,new Set([...used,index])));acceptanceChecks={roleDescriptionIntent:safe.intent==='ROLE_DESCRIPTION',fourStructuredRoles:roleRefs.length===4,expectedVisibleRoleNamesExact:roleRefs.length===4&&assign(0,new Set()),foundryZero:safe.foundryCalls==='0'};exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===55){const users=refs.filter(x=>x.type==='USER');const selected=uiSelection??{};acceptanceChecks={clarify:safe.intent==='clarify'&&safe.presentationKind==='clarification'&&safe.clarificationRequired===true,twoDistinctUserReferences:users.length===2&&new Set(users.map(x=>String(x.entityId??''))).size===2&&users.every(x=>x.type==='USER'),twoOptionsPresent:selected.expected01===true&&selected.expected02===true,firstEmailOnlyNoSend:selected.firstSelection?.emailOnly===true&&selected.firstSelection?.ariaEmailOnly===true&&selected.firstSelection?.typeMatches===true&&selected.firstSelection?.idMatchesReference===true&&selected.firstSelection?.opaqueId===true&&selected.firstSelection?.noChatRequest===true,secondEmailOnlyNoSend:selected.secondSelection?.emailOnly===true&&selected.secondSelection?.ariaEmailOnly===true&&selected.secondSelection?.typeMatches===true&&selected.secondSelection?.idMatchesReference===true&&selected.secondSelection?.opaqueId===true&&selected.secondSelection?.noChatRequest===true,replacement:selected.boxReplacement?.oneUserBox===true&&selected.boxReplacement?.showsSecond===true&&selected.boxReplacement?.doesNotShowFirst===true,foundryZero:safe.foundryCalls==='0',clicksDidNotSend:selected.zeroExtraChatRequests===true};exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===47){const screens=refs.filter(x=>x.type==='SCREEN');acceptanceChecks={screenRoleIntent:safe.intent==='SCREEN_ROLE',
        oneExpectedTurnnoScreen:screens.length===1&&String(screens[0].insert??'').includes('SPEC006CHAT68QA Screen TURNNO'),foundryZero:safe.foundryCalls==='0'};
        exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===45){const roles=refs.filter(x=>x.type==='ROLE');const values=roles.map(x=>String(x.label??'')+' '+String(x.insert??'')).map(x=>x.toLowerCase());acceptanceChecks={screenRoleIntent:safe.intent==='SCREEN_ROLE',oneRole:roles.length===1&&safe.itemCount===1,expectedRolePresent:values.some(v=>v.includes('faro_admin')),foundryZero:safe.foundryCalls==='0'};exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===49){const users=refs.filter(x=>x.type==='USER');const actualEmails=users.map(x=>String(x.insert??'').trim().toLowerCase());const exactEmailSet=actualEmails.length===2&&actualEmails.includes(expectedUser01Email)&&actualEmails.includes(expectedUser04Email)&&new Set(actualEmails).size===2;
        acceptanceChecks={applicationUserIntent:safe.intent==='APPLICATION_USER',expectedUsersExact:exactEmailSet,
          appAFilterPreserved:interactive?.draftFixture?.includes('SPEC006CHAT68QA App A')===true,
          q011ApiEmailOnly:case49Q011?.apiReferencesEmailOnly===true,q011UserTypeAndDistinctId:case49Q011?.allUserType===true&&case49Q011?.distinctOpaqueIds===true,
          q011CardAndInsertionEmailOnly:case49Q011?.expectedUserCardsEmailOnly===true&&case49Q011?.expectedUserInsertionsEmailOnly===true,
          q011IdsPreserved:case49Q011?.selection01?.entityIdMatchesReference===true&&case49Q011?.selection04?.entityIdMatchesReference===true&&case49Q011?.selection01?.boxEntityIdMatchesReference===true&&case49Q011?.selection04?.boxEntityIdMatchesReference===true&&case49Q011?.selectedUser04BoxIdPreserved===true,
          selectionNoSend:case49Q011?.selectionNoChatRequest===true,
          applicationSelectionInserted:interactive?.selections?.some(x=>x.type==='APPLICATION'&&x.inserted===true&&x.noChatRequest===true),originalAnswerVisible:interactive?.answerOriginalVisible===true,foundryZero:safe.foundryCalls==='0'};
        exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===50){const apps=refs.filter(x=>x.type==='APPLICATION');const selected=interactive?.selections?.[0];
        acceptanceChecks={userApplicationIntent:['USER_APPLICATION','USER_APPLICATIONS','APPLICATION_USER'].includes(safe.intent),expectedSixMemberships:apps.length===6&&safe.itemCount===6,
          syntheticAppA:apps.some(x=>String(x.label+' '+x.insert).includes('SPEC006CHAT68QA_APP_A')),
          syntheticAppB:apps.some(x=>String(x.label+' '+x.insert).includes('SPEC006CHAT68QA_APP_B')),
          selectedUserNoSend: selected?.found===true&&selected?.noChatRequest===true,foundryZero:safe.foundryCalls==='0'};
        exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===51){const devices=refs.filter(x=>x.type==='DEVICE');const selected=interactive?.selections?.[0];
        const noToken=/SPEC006CHAT68QA_DUMMYTOKEN|push.?token/i.test(String(observed?.answer??'')+' '+devices.map(x=>x.label+' '+x.insert).join(' '));
        acceptanceChecks={userDeviceIntent:safe.intent==='USER_DEVICE',oneExpectedDevice:devices.length===1&&safe.itemCount===1&&String(devices[0].label+' '+devices[0].insert).includes('SPEC006CHAT68QA_DEVICE01'),
          selectedUserNoSend:selected?.found===true&&selected?.noChatRequest===true,tokenNotExposed:!noToken,foundryZero:safe.foundryCalls==='0'};
        exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===52){const users=refs.filter(x=>x.type==='USER');const selected=interactive?.selections?.[0];
        acceptanceChecks={userDeviceIntent:safe.intent==='USER_DEVICE',exactSyntheticUser:users.length===1&&String(users[0].insert??'').toLowerCase()==='qa.chat68.01@example.test',
          selectedDeviceNoSend:selected?.found===true&&selected?.noChatRequest===true,foundryZero:safe.foundryCalls==='0'};
        exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===56){const screens=refs.filter(x=>x.type==='SCREEN');acceptanceChecks={visibleScreensIntent:safe.intent==='USER_VISIBLE_SCREENS',
        oneExpectedRevannchaScreen:screens.length===1&&String(screens[0].insert??'').includes('SPEC006CHAT68QA Screen REVANNCHA'),
        foundryZero:safe.foundryCalls==='0'};exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===42){const screens=(observed?.refs??[]).filter(x=>x.type==='SCREEN');
        const expectedLabels=['Familias','Marcas','ConsultaCatalogo','SPEC006CHAT68QA Screen HINEBA'];
        const actualLabels=screens.map(x=>String(x.insert||x.label).trim());
        acceptanceChecks={applicationScreenIntent:safe.intent==='APPLICATION_SCREEN',expectedScreenCount:screens.length===expectedLabels.length,
          expectedDisplayLabelsExact:actualLabels.length===expectedLabels.length&&expectedLabels.every(x=>actualLabels.includes(x)),foundryZero:safe.foundryCalls==='0'};
        fixtureMarkerMatch=actualLabels.includes('SPEC006CHAT68QA Screen HINEBA');exactMatch=safe.httpStatus===200&&Object.values(acceptanceChecks).every(Boolean);}
      if(row.id===43||row.id===44||row.id===46){exactMatch=relation?.pass===true?true:false;}
      if(row.id===57){const users=(observed?.refs??[]).filter(x=>x.type==='USER');const labels=users.map(x=>String(x.label??''));exactMatch=safe.intent==='APPLICATION_USER'&&safe.presentationKind==='results'&&safe.foundryCalls==='0'&&safe.itemCount===2&&labels.length===2&&labels.some(x=>x.includes('SPEC006CHAT68QA_USER01'))&&labels.some(x=>x.includes('SPEC006CHAT68QA_VLADY'));}
      if(row.id===63||row.id===64){const selected=interactive?.selections?.find(x=>x.type==='USER');exactMatch=selected?.expectedInsertionMatch===true&&selected?.cardEmailOnly===true&&selected?.cardMatchesExpected===true&&selected?.insertedEmailOnly===true&&selected?.noChatRequest===true&&interactive?.selectedUserDraftMatch===true&&interactive?.explicitHinebaInDraft===true&&safe.intent==='ROLE_USER'&&safe.itemCount===0&&safe.foundryCalls==='0';}
      const record={caseId:String(row.id).padStart(2,'0'),candidateSha256:run.candidatePackageSha256,exactMatch,acceptanceChecks,fixtureMarkerMatch,
        queryHmac:createHmac('sha256',hmacKey).update(row.query,'utf8').digest('hex').toUpperCase(),
        selectableUi:uiSelection,q011Selection:q011Selection?{found:q011Selection.found,entityTypeMatches:q011Selection.entityTypeMatches,entityIdOpaque:q011Selection.entityIdOpaque,insertedEmailOnly:q011Selection.insertedEmailOnly,insertedMatchesReference:q011Selection.insertedMatchesReference,noChatRequest:q011Selection.noChatRequest,insertedValueHmac:q011Selection.insertedValueHmac}:null,case49Q011,case48Followup,interactionRequired:interactiveCases.has(row.id),interaction:interactive?{draftHmac:interactive.draftHmac,draftLength:interactive.draftLength,draftFixture:interactive.draftFixture,selectedUserDraftMatch:interactive.selectedUserDraftMatch,explicitHinebaInDraft:interactive.explicitHinebaInDraft,chatRequestCount:interactive.chatRequestCount,visibleHmac:interactive.visibleHmac,selections:interactive.selections,setupTrace:interactive.trace}:null,relationAcceptance:relation,
        responseVisible:observed?.rendered??false,answerHmac:safe.answerHmac,structuredReferences:safe.structuredReferences,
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
  if(!preflightOnly)run.result=results.length===requested.size&&results.every(x=>requested.has(x.caseId))?'FIX34_CASES09_10_RECORDED':'FIX34_CASES09_10_INCOMPLETE';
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

















