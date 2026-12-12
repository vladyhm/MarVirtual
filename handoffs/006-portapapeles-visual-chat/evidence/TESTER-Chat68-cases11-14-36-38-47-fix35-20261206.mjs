import { spawn } from 'node:child_process';
import { createHmac, createHash, randomBytes } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

// Independent T073 QA: every chat request is submitted through Angular.
// Evidence stores only synthetic case IDs, hashes, statuses, and assertions.
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..', '..');
const base = 'http://localhost:4200';
const api = 'http://127.0.0.1:15009';
const candidateSha = '60A9C2FDE02F2E9DA9DEF321454015D39F571A6D6D06758C51B814C17A32D332';
const candidatePackagePath = 'D:\\Proyectos\\API_dev\\staging\\SPEC006-Chat68-case27-39-57-fix35-20261206.tar.gz';
const candidateManifestSha = 'sha256:d78ad9df42bb5bff73acf9b264c252dd8683358f016eebb0d4c724b1787eb4bb';
const preflightOnly = process.env.SPEC006_T073_PREFLIGHT_ONLY === '1';
const extrasOnly = process.env.SPEC006_T073_EXTRAS_ONLY === '1';
const targetCases = new Set((process.env.SPEC006_T073_TARGET_CASES ?? '').split(',').filter(Boolean));
const output = process.env.SPEC006_T073_EVIDENCE_PATH ?? path.join(here, 'TESTER-Chat68-cases11-14-36-38-47-fix35-20261206.json');
const secretPath = path.join(root, '.secrets', 'Credenciales.env');
const edgePath = process.env.SPEC006_EDGE_PATH ?? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const profile = await mkdtemp(path.join(os.tmpdir(), 'spec006-Chat68-tester-'));
const port = 13700 + Math.floor(Math.random() * 500);
const hmacKey = randomBytes(32);
const evidence = {
  spec: 'SPEC006', block: 'Chat68', task: 'T073', startedAtUtc: new Date().toISOString(),
  timezone: 'America/Mexico_City', channel: 'Angular localhost:4200 /api proxy → Mantarraya DEV',
  candidateSha256DeclaredByDevelopment: candidateSha, candidatePackageIndependentlyCompared: false,
  candidateVersionLabel: 'fix35',
  candidateIdentitySource: 'DEV_REPORT.md fix35 deployment record; Tester re-hashes the matching package and checks Angular/API routes. HTTP responses do not expose the active OCI digest.',
  swaggerStatus: null, chatRoutePresent: false, angularLoginRouteStatus: null,
  protectedRouteUnauthenticatedStatus: null, isolatedEdgeProfile: true, googleFontsBlocked: true,
  credentialSecretOrTokenPersisted: false, rawPromptsAnswersRowsOrIdsPersisted: false,
    fixtureAction: 'No SQL, Verify, Load, Reset or DML; synthetic Angular chat only',
  candidatePackageSha256: candidateSha,
  candidatePackageSha256Observed: null,
  candidateManifestSha256FromDevelopment: candidateManifestSha,
  excludedCases: [],
  candidatePurpose: 'Chat68 role cases 11,12,13,14,36,37,38 plus screen-role case47 on fix35',
  cases: [], result: 'BLOCKED',
};
let browser; let socket; let loggedIn = false; let cdpId = 0;
const pending = new Map();

function getCredentials(text) {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex(line => line.trim() === '# Usuario ADMIN portal FARO (QA)');
  if (start < 0) throw new Error('QA_ENTRY_UNAVAILABLE');
  const values = {};
  for (const line of lines.slice(start + 1)) {
    const t = line.trim(); if (t.startsWith('#')) break;
    const m = t.match(/^([^=\s]+)\s*=(.*)$/); if (m) values[m[1]] = m[2].trim().replace(/^['"]|['"]$/g, '');
  }
  if (!values.userName || !values.password || (values.applicationCode ?? 'ELFARO') !== 'ELFARO') throw new Error('QA_ENTRY_INCOMPLETE');
  return { userName: values.userName, password: values.password, applicationCode: 'ELFARO' };
}
function cdp(method, params = {}) {
  const id = ++cdpId;
  return new Promise((resolve, reject) => { pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params })); });
}
async function evaluate(expression) {
  const res = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (res.exceptionDetails) throw new Error('ANGULAR_EVALUATION_FAILED');
  return res.result?.value;
}
async function waitFor(check, code, ms = 65000) {
  const deadline = Date.now() + ms;
  while (Date.now() < deadline) { const v = await check().catch(() => false); if (v) return v; await delay(150); }
  throw new Error(`${code}_TIMEOUT`);
}
async function newChat() {
  await cdp('Page.navigate', { url: `${base}/administracion-accesos` });
  await waitFor(() => evaluate(`location.pathname==='/administracion-accesos'&&!!document.querySelector('[aria-label="Consulta para el asistente"]')`), 'CHAT_ROUTE');
  await evaluate(`(() => {
    window.__Chat68=[]; window.__Chat68Key=${JSON.stringify(hmacKey.toString('hex'))};
    const original=window.fetch.bind(window);
    window.fetch=async (...args)=>{
      let response;
      try { response=await original(...args); }
      catch { window.__Chat68.push({status:0,intent:null,kind:null,answer:'',answerHmac:null,refs:[],calls:null,questionMatches:false,hiddenFilterKeys:[],transportError:true}); throw new Error('CHAT_FETCH_FAILED'); }
      const url=typeof args[0]==='string'?args[0]:args[0]?.url??'';
      if(!url.toLowerCase().includes('/api/rag-marvirtual/chat')) return response;
      try {
        const request=typeof args[1]?.body==='string'?JSON.parse(args[1].body):{};
        const data=await response.clone().json();
        const refs=data.presentation?.selectableContent??{};
        const items=[...(refs.items??[]),...(refs.groups??[]).flatMap(g=>g.items??[])].flatMap(x=>Array.isArray(x)?x:[x]).flatMap(x=>x?.entity?[x.entity]:[]);
        const groups=data.presentation?.groups??[];
        const groupText=groups.map(g=>String(g.heading??'')+' '+(g.items??[]).join(' ')).join('\\n');
        const canonical=[String(data.intent??''),String(data.presentation?.kind??''),String(data.answer??''),...items.map(x=>JSON.stringify([x.entityType,x.displayLabel,x.insertionText])).sort()].join('\\n');
        const keyBytes=Uint8Array.from(window.__Chat68Key.match(/.{2}/g).map(x=>parseInt(x,16)));
        const key=await crypto.subtle.importKey('raw',keyBytes,{name:'HMAC',hash:'SHA-256'},false,['sign']);
        const signed=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(canonical));
        const digest=Array.from(new Uint8Array(signed)).map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
        const bodyKeys=Object.keys(request);
        window.__Chat68.push({status:response.status,intent:data.intent??null,kind:data.presentation?.kind??null,
          answer:String(data.answer??''),answerHmac:digest,refs:items.map(x=>({type:x.entityType,label:String(x.displayLabel??''),insert:String(x.insertionText??''),entityId:String(x.entityId??'')})),
          calls:response.headers.get('X-Faro-Agent-Calls'),questionMatches:request.question===window.__Chat68Expected,
          groupCount:groups.length,groupsContainAppA:groupText.includes('SPEC006CHAT68QA_APP_A')||groupText.includes('SPEC006CHAT68QA App A'),
          groupsContainAppB:groupText.includes('SPEC006CHAT68QA_APP_B')||groupText.includes('SPEC006CHAT68QA App B'),
          groupsContainELFARO:/ELFARO|EL FARO/i.test(groupText),groupsContainREVANNCHA:/REVANNCHA/i.test(groupText),
          groupsContainTURNNO:/TURNNO/i.test(groupText),groupsContainHINEBA:/HINEBA/i.test(groupText),
          hiddenFilterKeys:bodyKeys.filter(k=>/(filter|selected|clipboard|companyid|applicationid|screenid|roleid|userid|deviceid)/i.test(k))});
      } catch { window.__Chat68.push({status:response.status,intent:null,kind:null,answer:'',answerHmac:null,refs:[],calls:response.headers.get('X-Faro-Agent-Calls'),questionMatches:false,groupCount:0,groupsContainAppA:false,groupsContainAppB:false,hiddenFilterKeys:[]}); }
      return response;
    }; return true;
  })()`);
}
async function send(prompt, test, pairNo) {
  const index = await evaluate('window.__Chat68.length');
  const beforeMessages = await evaluate(`document.querySelectorAll('.ai-assistant-message').length`);
  const promptSha = createHash('sha256').update(prompt).digest('hex').toUpperCase();
  await evaluate(`(() => { window.__Chat68Expected=${JSON.stringify(prompt)}; const i=document.querySelector('[aria-label="Consulta para el asistente"]'); if(!i)throw Error('CHAT_INPUT_MISSING'); const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; set.call(i,${JSON.stringify(prompt)}); i.dispatchEvent(new Event('input',{bubbles:true})); i.form.requestSubmit(); return true; })()`);
  await waitFor(() => evaluate(`window.__Chat68.length>${index}`), `${test.id}_F${pairNo}_API`);
  const obs = await evaluate(`window.__Chat68[${index}]`);
  await waitFor(() => evaluate(`document.querySelectorAll('.ai-assistant-message').length>${beforeMessages}`), `${test.id}_VISIBLE`);
  const visibleText = await evaluate(`(()=>{const a=[...document.querySelectorAll('.ai-assistant-message')];return a.at(-1)?.innerText??''})()`);
  const resultHmac = obs.answerHmac;
  const markerVisible = test.marker ? obs.refs.some(r => r.label.includes(test.marker) || r.insert.includes(test.marker)) || obs.answer.includes(test.marker) : null;
  const copyVisible = test.copy ? obs.answer.includes(test.copy) && visibleText.includes(test.copy) : null;
  const forbiddenTextAbsent = test.notContains ? !obs.answer.toLowerCase().includes(test.notContains.toLowerCase()) : null;
  const appGrouping = test.expectedGroupCount === undefined ? null : obs.groupCount === test.expectedGroupCount &&
    (!test.requireAppA || obs.groupsContainAppA) && (!test.requireAppB || obs.groupsContainAppB);
  const actualTypes = [...new Set(obs.refs.map(r => r.type))].sort();
  const idsOpaqueDistinct = obs.refs.length > 0 && obs.refs.every(r => /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(r.entityId)) && new Set(obs.refs.map(r => r.entityId)).size === obs.refs.length;
  const groupedRoleCase = ['CHAT68-11','CHAT68-36','CHAT68-37','CHAT68-38'].includes(test.id);
  const roleSetMatch = groupedRoleCase ? obs.refs.length===5 && actualTypes.length===1 && actualTypes[0]==='ROLE' && idsOpaqueDistinct && obs.groupsContainAppA && obs.groupsContainAppB && obs.groupsContainELFARO && obs.groupsContainREVANNCHA && obs.groupsContainTURNNO && !obs.groupsContainHINEBA : null;
  const targetRoleApp = test.id==='CHAT68-14'?'REVANNCHA':['CHAT68-12','CHAT68-13'].includes(test.id)?'ELFARO':null;
  const roleTargetMatch = targetRoleApp ? obs.refs.length===1 && actualTypes.length===1 && actualTypes[0]==='ROLE' && idsOpaqueDistinct && (targetRoleApp==='ELFARO'?obs.groupsContainELFARO:obs.groupsContainREVANNCHA) && !obs.groupsContainHINEBA && (targetRoleApp==='ELFARO'||(!obs.groupsContainELFARO&&!obs.groupsContainAppA&&!obs.groupsContainAppB&&!obs.groupsContainTURNNO)) : null;
  const roleCases = ['CHAT68-11','CHAT68-12','CHAT68-13','CHAT68-14','CHAT68-36','CHAT68-37','CHAT68-38'].includes(test.id);
  const expectedRoleCount = groupedRoleCase ? 5 : roleCases ? 1 : null;
  const roleContentMatch = roleCases ? obs.refs.length===expectedRoleCount && obs.refs.every(r=>r.type==='ROLE'&&(`${r.label} ${r.insert}`).includes('SPEC006CHAT68QA_ADMIN')) : null;
  let case47Checks = null;
  if (test.id === 'CHAT68-47') {
    const screens = obs.refs.filter(r => r.type === 'SCREEN');
    const roles = obs.refs.filter(r => r.type === 'ROLE');
    case47Checks = {
      oneExpectedTurnnoScreen: screens.length === 1 && (screens[0].label + ' ' + screens[0].insert).includes('SPEC006CHAT68QA Screen TURNNO'),
      oneExpectedTurnnoRole: roles.length === 1 && (roles[0].label + ' ' + roles[0].insert).includes('SPEC006CHAT68QA_ADMIN') && (roles[0].label + ' ' + roles[0].insert).toUpperCase().includes('TURNNO'),
      onlyScreenAndRoleReferences: obs.refs.length === 2 && actualTypes.length === 2 && actualTypes.includes('SCREEN') && actualTypes.includes('ROLE'),
      distinctOpaqueReferenceIds: idsOpaqueDistinct,
      expectedScreenAndRoleVisible: visibleText.includes('TURNNO') && visibleText.toUpperCase().includes('SPEC006CHAT68QA_ADMIN'),
      deterministicNoFoundry: obs.calls === '0',
    };
  }
  const syntheticTextChecks = {
    mentionsApplication: obs.answer.toLowerCase().includes('aplicación'),
    includesAppACode: obs.answer.includes('SPEC006CHAT68QA_APP_A'),
    includesAppBCode: obs.answer.includes('SPEC006CHAT68QA_APP_B'),
    includesRoleCode: obs.answer.includes('SPEC006CHAT68QA_ADMIN'),
  };
  const shapeOk = test.kind === 'clarification' ? /clarif/i.test(obs.kind ?? '') || obs.intent === 'clarify' : true;
  const pass = obs.status === 200 && obs.intent === test.intent && obs.calls === '0' && obs.questionMatches && obs.hiddenFilterKeys.length === 0 &&
    shapeOk && (markerVisible !== false) && (copyVisible !== false) && (forbiddenTextAbsent !== false) &&
    (appGrouping !== false) && (roleSetMatch !== false) && (roleTargetMatch !== false) && (roleContentMatch !== false) && visibleText.length > 0 &&
    (!case47Checks || Object.values(case47Checks).every(Boolean));
  return { caseId: test.id, formulation: pairNo, result: pass ? 'PASS' : 'FAIL', httpStatus: obs.status,
    intent: obs.intent, expectedIntent: test.intent, presentationKind: obs.kind, expectedMarkerVisible: markerVisible,
    expectedExplanationVisibleInApiAndAngular: copyVisible, forbiddenTextAbsent, syntheticTextChecks, appGrouping, roleSetMatch, roleTargetMatch,
    expectedGroupCount:test.expectedGroupCount??null, groupCount:obs.groupCount,
    groupsContainAppA:obs.groupsContainAppA,groupsContainAppB:obs.groupsContainAppB,
    structuredReferenceCountObserved: obs.refs.length, structuredEntityTypesObserved: actualTypes,
    structuredReferenceIdsOpaqueAndDistinct: idsOpaqueDistinct, case47Checks,
    roleContentMatch, expectedRoleReferenceCount: expectedRoleCount, visibleAssistantMessage: visibleText.length > 0, foundryCalls: obs.calls, requestMatchesForm: obs.questionMatches,
    hiddenFilterKeys: obs.hiddenFilterKeys, resultHmac, promptSha256: promptSha };
}

const rows = [
['CHAT68-11','Del usuario qa.chat68.vlady@example.test, ¿qué roles tiene?','Dame los roles del usuario qa.chat68.vlady@example.test','ROLE_USER','ROLE','SPEC006CHAT68QA_ADMIN'],
['CHAT68-12','Del usuario qa.chat68.vlady@example.test, ¿qué roles tiene en la aplicación ELFARO?','Dime los roles del usuario qa.chat68.vlady@example.test en la aplicación ELFARO','ROLE_USER','ROLE','SPEC006CHAT68QA_ADMIN'],
['CHAT68-13','El usuario qa.chat68.vlady@example.test, ¿qué roles tiene en la aplicación ELFARO?','¿Qué roles tiene qa.chat68.vlady@example.test en ELFARO?','ROLE_USER','ROLE','SPEC006CHAT68QA_ADMIN'],
['CHAT68-14','¿Qué roles tiene qa.chat68.vlady@example.test en REVANNCHA?','Dime los roles de qa.chat68.vlady@example.test en REVANNCHA','ROLE_USER','ROLE','SPEC006CHAT68QA_ADMIN'],
['CHAT68-36','Dame los roles de qa.chat68.vlady@example.test','Muéstrame los roles del usuario qa.chat68.vlady@example.test','ROLE_USER','ROLE','SPEC006CHAT68QA_ADMIN'],
['CHAT68-37','Roles de qa.chat68.vlady@example.test','¿Qué roles tiene qa.chat68.vlady@example.test?','ROLE_USER','ROLE','SPEC006CHAT68QA_ADMIN'],
['CHAT68-38','Dime los roles de qa.chat68.vlady@example.test','Tráeme los roles del usuario qa.chat68.vlady@example.test','ROLE_USER','ROLE','SPEC006CHAT68QA_ADMIN'],
['CHAT68-47','¿A qué pantallas tiene acceso el rol SPEC006CHAT68QA_ADMIN · Descripción: SPEC006CHAT68QA synthetic admin TURNNO?','', 'SCREEN_ROLE','SCREEN','SPEC006CHAT68QA Screen TURNNO'],
];

try {
  const packageDigest = createHash('sha256').update(await readFile(candidatePackagePath)).digest('hex').toUpperCase();
  evidence.candidatePackageSha256Observed = packageDigest;
  evidence.candidatePackageIndependentlyCompared = packageDigest === candidateSha;
  if (!evidence.candidatePackageIndependentlyCompared) throw new Error('CANDIDATE_PACKAGE_SHA_MISMATCH');
  const [loginRoute, protectedRoute, swagger, swaggerDoc] = await Promise.all([
    fetch(`${base}/login`), fetch(`${base}/api/Auth/my-screens`), fetch(`${api}/swagger/index.html`), fetch(`${api}/swagger/RAG-MarVirtual/swagger.json`),
  ]);
  evidence.angularLoginRouteStatus = loginRoute.status; evidence.protectedRouteUnauthenticatedStatus = protectedRoute.status;
  evidence.swaggerStatus = swagger.status;
  evidence.chatRoutePresent = swaggerDoc.ok && (await swaggerDoc.text()).includes('/api/RAG-MarVirtual/chat');
  if (loginRoute.status !== 200 || protectedRoute.status !== 401 || !swagger.ok || !evidence.chatRoutePresent) throw new Error('INDEPENDENT_PREFLIGHT_FAILED');
  const credentials = getCredentials(await readFile(secretPath, 'utf8'));
  browser = spawn(edgePath, ['--headless=new','--no-first-run','--no-default-browser-check','--disable-gpu','--disable-background-networking','--host-resolver-rules=MAP fonts.googleapis.com ~NOTFOUND,MAP fonts.gstatic.com ~NOTFOUND','--remote-allow-origins=*',`--remote-debugging-port=${port}`,`--user-data-dir=${profile}`,'about:blank'], { windowsHide: true, stdio: 'ignore' });
  const tab = await waitFor(async () => { const r=await fetch(`http://127.0.0.1:${port}/json/list`); return r.ok ? (await r.json()).find(x=>x.type==='page'&&x.webSocketDebuggerUrl) : null; }, 'ISOLATED_EDGE');
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});
  socket.addEventListener('message',({data})=>{const m=JSON.parse(data);const p=pending.get(m.id);if(!p)return;pending.delete(m.id);m.error?p.reject(new Error('CDP_ERROR')):p.resolve(m.result);});
  await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Page.navigate',{url:`${base}/login`});
  await waitFor(()=>evaluate(`location.origin===${JSON.stringify(base)}&&!!document.body`),'ANGULAR_LOGIN_VIEW');
  const login=await evaluate(`(async()=>{const r=await fetch('/api/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(${JSON.stringify(credentials)})});const d=r.ok?await r.json():null;if(d?.refreshToken)sessionStorage.setItem('faro.refreshToken',d.refreshToken);return {status:r.status,valid:!!(d&&(d.accessToken||d.token)&&d.refreshToken)}})()`);
  credentials.userName='';credentials.password='';
  evidence.loginStatus=login.status;
  if(login.status!==200||!login.valid)throw new Error('QA_LOGIN_FAILED'); loggedIn=true;

  await newChat();
  evidence.authenticatedAngularChatReady = true;
  if (preflightOnly) {
    evidence.result = 'PASS_T073_INDEPENDENT_PREFLIGHT';
  } else if (extrasOnly) {
    // Chat68-FUP-01: explicit company-to-enabled-users alternative, two forms.
    const fup01 = [
      ['Dame los usuarios habilitados en las aplicaciones de la compañía SPEC006CHAT68QA Company','Vlady QA SPEC006CHAT68QA'],
      ['Muéstrame los usuarios habilitados en las aplicaciones de la compañía SPEC006CHAT68QA Company','Vlady QA SPEC006CHAT68QA'],
    ];
    const fupResults=[];
    for(let i=0;i<fup01.length;i++){
      await newChat();
      fupResults.push(await send(fup01[i][0],{id:`Chat68-FUP-01-F${i+1}`,intent:'COMPANY_APPLICATION_USER',type:'USER',marker:fup01[i][1],copy:'La habilitación por aplicación no acredita pertenencia a la compañía.',expectedGroupCount:2,requireAppA:true,requireAppB:true},i+1));
    }
    const fup01Same=fupResults[0].resultHmac===fupResults[1].resultHmac;
    if(!fup01Same)fupResults.forEach(x=>x.result='FAIL');
    fupResults.forEach(x=>x.equivalentPair=fup01Same); evidence.cases.push(...fupResults);

    // Chat68-FUP-02: after the membership limitation, ask for explicit app enablement.
    for(const [i,verbs] of [[1,['Dime las aplicaciones habilitadas para el usuario qa.chat68.01@example.test']],
      [2,['Muéstrame las aplicaciones habilitadas para el usuario qa.chat68.01@example.test']]]){
      await newChat();
      const clarification=await send('Dime las compañías a las que pertenece el usuario qa.chat68.01@example.test',
        {id:`Chat68-FUP-02-CLARIFY-F${i}`,intent:'clarify',kind:'clarification',copy:'Faro no tiene un registro de pertenencia de usuarios a compañías.'},1);
      const follow=await send(verbs[0],{id:`Chat68-FUP-02-APPS-F${i}`,intent:'APPLICATION_USER',type:'APPLICATION',marker:'SPEC006CHAT68QA App A',notContains:'pertenece a'},2);
      if(clarification.result!=='PASS')follow.result='FAIL';
      follow.afterMembershipClarification=clarification.result;
      evidence.cases.push(clarification,follow);
    }

    // Homonymous role without app requires clarification before resolving.
    await newChat();
    evidence.cases.push(await send('Dime las pantallas del rol SPEC006CHAT68QA_ADMIN',
      {id:'Chat68-ROLE-HOMONYM-NO-APP',intent:'clarify',kind:'clarification',copy:'aplicación'},1));

    // The fixture has a synthetic HINEBA role without UserRoles; query only that reserved role.
    await newChat();
    evidence.cases.push(await send('Dame los usuarios asignados al rol SPEC006CHAT68QA_ADMIN en la aplicación HINEBA',
      {id:'Chat68-ROLE-WITHOUT-USERS-HINEBA',intent:'ROLE_USER',copy:'No encontré registros activos que coincidan con esa consulta.'},1));

    // Explicit application B must override the conversational context seeded with A.
    await newChat();
    evidence.cases.push(await send('Dime los roles del usuario qa.chat68.vlady@example.test en la aplicación SPEC006CHAT68QA_APP_A',
      {id:'Chat68-EXPLICIT-FILTER-SEED-A',intent:'ROLE_USER',type:'ROLE',marker:'SPEC006CHAT68QA_ADMIN'},1));
    evidence.cases.push(await send('Dime los roles del usuario qa.chat68.vlady@example.test en la aplicación SPEC006CHAT68QA_APP_B',
      {id:'Chat68-EXPLICIT-FILTER-OVERRIDES-A-WITH-B',intent:'ROLE_USER',type:'ROLE',marker:'SPEC006CHAT68QA_APP_B'},2));

    evidence.matrix={supplementalCaseCount:evidence.cases.length,passed:evidence.cases.filter(x=>x.result==='PASS').length,failed:evidence.cases.filter(x=>x.result==='FAIL').length};
    evidence.result=evidence.cases.every(x=>x.result==='PASS')?'PASS_Chat68_T073_SUPPLEMENTAL':'FAIL_Chat68_T073_SUPPLEMENTAL';
  } else for (const row of rows) {
    const [id,p1,p2,intent,type,marker,copy]=row;
    if (targetCases.size && !targetCases.has(id)) continue;
    const spec={id,intent,type,marker,copy,kind:intent==='clarify'?'clarification':'results'};
    const prompts = id === 'CHAT68-47' ? [p1] : [p1,p2];
    const pairResults=[];
    for (let i=0;i<prompts.length;i++) {
      await newChat();
      pairResults.push(await send(prompts[i],spec,i+1));
    }
    if(pairResults.length===2){
      const equivalent=pairResults[0].resultHmac===pairResults[1].resultHmac;
      if(!equivalent)pairResults.forEach(x=>x.result='FAIL');
      pairResults.forEach(x=>x.equivalentPair=equivalent);
    }
    evidence.cases.push(...pairResults);
  }
  if (!preflightOnly && !extrasOnly) {
    const expectedSubmissions = [...targetCases].reduce((count,id)=>count+(id==='CHAT68-47'?1:2),0);
    evidence.matrix={requestedCaseIds:[...targetCases],angularSubmissions:evidence.cases.length,passed:evidence.cases.filter(x=>x.result==='PASS').length,failed:evidence.cases.filter(x=>x.result==='FAIL').length};
    evidence.result=evidence.cases.length===expectedSubmissions&&evidence.cases.every(x=>x.result==='PASS')?'PASS_CHAT68_CASES_FOCAL':'FAIL_CHAT68_CASES_FOCAL';
  }
} catch (error) {
  evidence.result='BLOCKED_OR_FAILED'; evidence.failureCode=String(error?.message??'UNKNOWN').replace(/[^A-Z0-9_:-]/gi,'_').slice(0,120);
} finally {
  if(browser&&socket?.readyState===WebSocket.OPEN){
    if(loggedIn){try{evidence.logoutStatus=await evaluate(`(async()=>{const token=sessionStorage.getItem('faro.refreshToken');sessionStorage.removeItem('faro.refreshToken');if(!token)return null;const r=await fetch('/api/auth/logout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({refreshToken:token,applicationCode:'ELFARO'})});return r.status})()`);}catch{evidence.logoutStatus=null;}}
    await cdp('Browser.close').catch(()=>{});socket.close();
  }
  if(browser&&!browser.killed)browser.kill();
  await rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:200}).catch(()=>{});
  hmacKey.fill(0); evidence.cleanedIsolatedProfile=true;evidence.finishedAtUtc=new Date().toISOString();
  await writeFile(output,`${JSON.stringify(evidence,null,2)}\n`,'utf8');
  process.stdout.write(JSON.stringify({result:evidence.result,caseCount:evidence.cases.length,matrix:evidence.matrix??null,loginStatus:evidence.loginStatus??null,logoutStatus:evidence.logoutStatus??null,failureCode:evidence.failureCode??null})+'\n');
}



