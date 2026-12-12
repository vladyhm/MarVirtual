import { spawn } from 'node:child_process';
import { createHmac, randomBytes } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..', '..');
const base = process.env.SPEC006_BASE_URL ?? 'http://localhost:4200';
const candidate = process.env.SPEC006_Q021_CANDIDATE_SHA ?? null;
const fixtureScriptRaw = process.env.SPEC006_Q021_FIXTURE_SCRIPT ?? '';
const orphanMarker = process.env.SPEC006_Q021_ORPHAN_APP_MARKER ?? '';
const orphanDisplayLabel = 'SPEC006CHAT68QA App Orphan';
const focusedRetest = process.env.SPEC006_Q021_T061_FOCUSED_RETEST === 'YES';
const badgeOnlyRetest = process.env.SPEC006_Q021_T061_BADGE_ONLY_RETEST === 'YES';
const evidencePath = process.env.SPEC006_Q021_EVIDENCE_PATH ?? path.join(here, 'TESTER-Q021-run-20261204.json');
const secretPath = path.join(root, '.secrets', 'Credenciales.env');
const edgePath = process.env.SPEC006_EDGE_PATH ?? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const matrixPath = path.join(here, 'TESTER-Q021-pattern-matrix-20261204.json');
const profile = await mkdtemp(path.join(os.tmpdir(), 'spec006-q021-tester-'));
const debugPort = 12400 + Math.floor(Math.random() * 700);
const hmacKey = randomBytes(32);
const evidence = {
  startedAt: new Date().toISOString(),
  suite: 'SPEC006 / Q-021 / T061',
  baseUrl: base,
  candidateSha256DeclaredByCoordinator: candidate,
  candidateDigestIndependentlyVerified: false,
  syntheticFixturePrefix: 'SPEC006CHAT68QA',
  suiteMode: badgeOnlyRetest ? 'BADGE_AND_GLOBAL_ONLY' : focusedRetest ? 'FOCUSED_APPS_FOLLOWUP_ORPHAN_BADGE' : 'HISTORICAL_7_APPS_PLUS_OTHER_ENTITIES_AND_CONTROLS',
  testStatus: 'PREPARED_NOT_EXECUTED',
  isolatedEdgeProfile: true,
  exactQueriesStored: false,
  rawRowsStored: false,
  IDsLabelsEmailsPhonesStored: false,
  ephemeralHmacStored: true,
  hmacAlgorithm: 'HMAC-SHA256 over sorted multiset of entityType, displayLabel, insertionText; opaque IDs excluded; random per-run key held only in process/page memory',
  agentCallHeader: 'X-Faro-Agent-Calls',
  storedProcedureCallsObserved: false,
  fixtureCaseResetCount: 0,
  cases: [],
};

let browser;
let socket;
let fixtureTouched = false;
let loggedIn = false;
let cdpId = 0;
const pending = new Map();

function readQaCredentials(text) {
  const lines = text.split(/\r?\n/);
  const header = lines.findIndex((line) => line.trim() === '# Usuario ADMIN portal FARO (QA)');
  if (header < 0) throw new Error('Authorized QA secret entry unavailable');
  const values = {};
  for (const line of lines.slice(header + 1)) {
    const trimmed = line.trim();
    if (trimmed.startsWith('#')) break;
    const match = trimmed.match(/^([^=]+)=(.*)$/);
    if (match) values[match[1].trim()] = match[2].trim().replace(/^['"]|['"]$/g, '');
  }
  if (!values.userName || !values.password || (values.applicationCode ?? 'ELFARO') !== 'ELFARO') {
    throw new Error('Authorized QA entry unavailable or not scoped to ELFARO');
  }
  return { userName: values.userName, password: values.password, applicationCode: 'ELFARO' };
}

function cdp(method, params = {}) {
  const id = ++cdpId;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(expression) {
  const result = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error('Angular page evaluation failed');
  return result.result?.value;
}

async function waitFor(check, label, timeoutMs = 35000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const found = await check().catch(() => false);
    if (found) return found;
    await delay(200);
  }
  throw new Error(`${label} timeout`);
}

async function runFixture(action) {
  if (!fixtureScriptRaw) throw new Error('T058 fixture script path was not supplied in the T060 handoff');
  const fixtureScript = path.resolve(fixtureScriptRaw);
  const relative = path.relative(root, fixtureScript);
  if (relative.startsWith('..') || path.isAbsolute(relative)) throw new Error('Fixture script must remain inside the workspace');
  const child = spawn('pwsh.exe', ['-NoProfile', '-File', fixtureScript, '-Action', action], {
    cwd: root, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
  });
  let stdout = '';
  let stderr = '';
  child.stdout.on('data', (chunk) => { stdout += chunk.toString(); });
  child.stderr.on('data', (chunk) => { stderr += chunk.toString(); });
  const code = await new Promise((resolve) => child.once('close', resolve));
  const marker = `${action.toUpperCase()}_PASS`;
  stderr = stderr.replace(/(password|token|secret)[^\r\n]*/gi, '[redacted]').slice(0, 180);
  if (code !== 0 || !stdout.includes(marker)) throw new Error(`Fixture ${action} failed (${code}); ${stderr}`);
  return true;
}

async function installSafeProbe() {
  const keyHex = hmacKey.toString('hex');
  await evaluate(`(() => {
    window.__q021Probe=[];
    window.__q021ResponseEntityRefs=[];
    window.__q021HmacKeyHex=${JSON.stringify(keyHex)};
    const original=window.fetch.bind(window);
    window.fetch=async (...args)=>{
      const response=await original(...args);
      const url=typeof args[0]==='string'?args[0]:args[0]?.url??'';
      if(!url.toLowerCase().includes('/api/rag-marvirtual/chat')) return response;
      try {
        const request=typeof args[1]?.body==='string'?JSON.parse(args[1].body):{};
        const responseData=await response.clone().json();
        const selectable=responseData.presentation?.selectableContent??{};
        const itemGroups=[...(selectable.items??[]),...(selectable.groups??[]).flatMap(group=>group.items??[])];
        const refs=itemGroups.flatMap(fragments=>(Array.isArray(fragments)?fragments:[])
          .flatMap(fragment=>fragment?.entity?[fragment.entity]:[]))
          .filter(ref=>['COMPANY','APPLICATION','SCREEN','ROLE','USER','DEVICE'].includes(ref.entityType)
            && typeof ref.entityId==='string' && typeof ref.displayLabel==='string' && typeof ref.insertionText==='string');
        const canonical=refs.map(ref=>[ref.entityType,ref.displayLabel,ref.insertionText])
          .map(row=>JSON.stringify(row)).sort().join('\\n');
        const keyBytes=Uint8Array.from(window.__q021HmacKeyHex.match(/.{2}/g).map(part=>parseInt(part,16)));
        const key=await crypto.subtle.importKey('raw',keyBytes,{name:'HMAC',hash:'SHA-256'},false,['sign']);
        const digest=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(canonical));
        const hmac=Array.from(new Uint8Array(digest)).map(byte=>byte.toString(16).padStart(2,'0')).join('').toUpperCase();
        const filterKeys=Object.keys(request).filter(name=>/(filter|selected|clipboard|companyid|applicationid|screenid|roleid|userid|deviceid)/i.test(name));
        const labels=refs.map(ref=>ref.displayLabel+' '+ref.insertionText);
        window.__q021ResponseEntityRefs.push(refs.map(ref=>({entityType:ref.entityType,entityId:ref.entityId,displayLabel:ref.displayLabel,insertionText:ref.insertionText})));
        window.__q021Probe.push({status:response.status,intent:responseData.intent??null,
          presentationKind:responseData.presentation?.kind??null,
          resultCount:refs.length,entityTypes:[...new Set(refs.map(ref=>ref.entityType))].sort(),
          resultHmac:hmac,agentCallsHeader:response.headers.get('X-Faro-Agent-Calls'),
          requestQuestionMatches:request.question===window.__q021ExpectedPrompt,
          requestFilterKeysPresent:filterKeys.length>0,
          applicationOrphanPresent:refs.some(ref=>ref.entityType==='APPLICATION'&&(ref.displayLabel===window.__q021OrphanMarker||ref.insertionText===window.__q021OrphanMarker)),
          tpRefaccionesCompanyPresent:labels.some(label=>label.includes('MarV02')||label.includes('TPRefacciones Refa')),
          expectedCompanyPresent:labels.some(label=>label.includes('HINEBA Soluciones H y N'))});
      } catch {
        window.__q021ResponseEntityRefs.push([]);
        window.__q021Probe.push({status:response.status,parseable:false,
          agentCallsHeader:response.headers.get('X-Faro-Agent-Calls'),requestQuestionMatches:false,
          requestFilterKeysPresent:null,resultCount:null,entityTypes:[],resultHmac:null});
      }
      return response;
    };
    window.__q021OrphanMarker=${JSON.stringify(orphanDisplayLabel)};
    return true;
  })()`);
}

async function openFreshChat() {
  await cdp('Page.navigate', { url: `${base}/administracion-accesos` });
  await waitFor(() => evaluate(`location.pathname==='/administracion-accesos'&&!!document.querySelector('[aria-label="Consulta para el asistente"]')`), 'Angular chat startup');
  await installSafeProbe();
}

async function sendPrompt(testCase, { fresh = true } = {}) {
  if (fresh) {
    if (fixtureTouched) {
      await runFixture('Reset');
      await runFixture('Verify');
      evidence.fixtureCaseResetCount++;
    }
    await openFreshChat();
  }
  const before = await evaluate('window.__q021Probe.length');
  await evaluate(`(() => {
    window.__q021ExpectedPrompt=${JSON.stringify(testCase.prompt)};
    const input=document.querySelector('[aria-label="Consulta para el asistente"]');
    if(!input) throw new Error('chat input unavailable');
    const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;
    setter.call(input,${JSON.stringify(testCase.prompt)});
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.form.requestSubmit();
    return true;
  })()`);
  await waitFor(() => evaluate(`window.__q021Probe.length>${before}`), `${testCase.id} API response`);
  const observation = await evaluate(`window.__q021Probe[${before}]`);
  const expectedTypes = Array.isArray(testCase.expectedEntityTypes) ? testCase.expectedEntityTypes : [testCase.expectedEntityType];
  const typeMatch = expectedTypes.length === observation.entityTypes.length
    && expectedTypes.every((type) => observation.entityTypes.includes(type));
  const calls = observation.agentCallsHeader === null ? null : Number(observation.agentCallsHeader);
  const checks = {
    status200: observation.status === 200,
    presentationResults: observation.presentationKind === 'results',
    nonempty: observation.resultCount > 0,
    expectedEntityTypes: typeMatch,
    agentCallsZero: calls === 0,
    exactQuestionForwarded: observation.requestQuestionMatches === true,
    noHiddenFilterFields: observation.requestFilterKeysPresent === false,
    parseable: observation.parseable !== false,
  };
  const result = Object.values(checks).every(Boolean) ? 'PASS' : 'FAIL';
  return {
    id: testCase.id, result, checks,
    status: observation.status ?? null, intent: observation.intent ?? null,
    presentationKind: observation.presentationKind ?? null,
    resultCount: observation.resultCount ?? null,
    entityTypes: observation.entityTypes ?? [],
    resultHmac: observation.resultHmac ?? null,
    agentCalls: calls,
    applicationOrphanPresent: observation.applicationOrphanPresent ?? false,
    tpRefaccionesCompanyPresent: observation.tpRefaccionesCompanyPresent ?? false,
    expectedCompanyPresent: observation.expectedCompanyPresent ?? false,
    requestQuestionMatches: observation.requestQuestionMatches ?? false,
    requestFilterKeysPresent: observation.requestFilterKeysPresent ?? null,
  };
}

function readPhraseCase(matrix, id) {
  const found = matrix.t061ApplicationPhrases.find((item) => item.id === id);
  if (!found) throw new Error(`Missing matrix case ${id}`);
  return found;
}

try {
  if (process.env.SPEC006_Q021_T061_READY !== 'YES') throw new Error('T060/T061 handoff flag is required; no QA is started before that handoff');
  if (process.env.SPEC006_Q021_T061_FOCUSED_RETEST !== 'YES') throw new Error('This rerun requires the explicit focused-retest mode.');
  if (!candidate || !/^[A-Fa-f0-9]{64}$/.test(candidate)) throw new Error('T060 candidate SHA-256 must be supplied');
  if (!fixtureScriptRaw || !orphanMarker) throw new Error('T058 fixture script and synthetic orphan application marker are required');
  evidence.candidateSha256DeclaredByCoordinator = candidate.toUpperCase();
  evidence.candidateDigestIndependentlyVerified = false;

  const matrix = JSON.parse(await readFile(matrixPath, 'utf8'));
  evidence.matrixCasesPrepared = matrix.patterns.length;
  evidence.patternForms = matrix.matrixShape.phraseForms;
  evidence.entityTypes = matrix.entityAliases.map((entity) => entity.type);
  fixtureTouched = true;
  evidence.fixtureLoaded = await runFixture('Load');
  evidence.fixtureLoadedVerified = await runFixture('Verify');

  const angularResponse = await fetch(`${base}/login`);
  evidence.angularLoginRouteStatus = angularResponse.status;
  if (!angularResponse.ok) throw new Error('Angular login route is unavailable');
  const swaggerResponse = await fetch('http://127.0.0.1:15009/swagger/RAG-MarVirtual/swagger.json');
  evidence.swaggerStatus = swaggerResponse.status;
  const swaggerText = swaggerResponse.ok ? await swaggerResponse.text() : '';
  evidence.chatRoutePresent = swaggerText.includes('/api/RAG-MarVirtual/chat');
  if (!swaggerResponse.ok || !evidence.chatRoutePresent) throw new Error('Q021 candidate API route is unavailable in DEV');

  const credentials = readQaCredentials(await readFile(secretPath, 'utf8'));
  browser = spawn(edgePath, ['--headless=new','--no-first-run','--no-default-browser-check','--disable-gpu','--disable-background-networking','--remote-allow-origins=*',`--remote-debugging-port=${debugPort}`,`--user-data-dir=${profile}`,'about:blank'], { windowsHide: true, stdio: 'ignore' });
  const tab = await waitFor(async () => {
    const response = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
    return response.ok ? (await response.json()).find((item) => item.type === 'page' && item.webSocketDebuggerUrl) : null;
  }, 'isolated Edge startup');
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data); const item = pending.get(message.id); if (!item) return; pending.delete(message.id);
    message.error ? item.reject(new Error('CDP command failed')) : item.resolve(message.result);
  });
  await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Page.navigate', { url: `${base}/login` });
  await waitFor(() => evaluate(`location.origin===${JSON.stringify(base)}&&!!document.body`), 'Angular login view');
  const login = await evaluate(`(async()=>{
    const r=await fetch('/api/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(${JSON.stringify(credentials)})});
    const d=r.ok?await r.json():null;
    if(d?.refreshToken)sessionStorage.setItem('faro.refreshToken',d.refreshToken);
    return {status:r.status,valid:!!(d&&(d.accessToken||d.token)&&d.refreshToken)};
  })()`);
  credentials.userName = ''; credentials.password = '';
  evidence.loginStatus = login.status;
  if (login.status !== 200 || !login.valid) throw new Error('QA login failed through Angular DEV proxy');
  loggedIn = true;
  await openFreshChat();

  if (!badgeOnlyRetest) {
    const applicationCases = matrix.t061ApplicationPhrases;
    let applicationBaseline = null;
    for (const testCase of applicationCases) {
      const item = await sendPrompt({ ...testCase, expectedEntityType: 'APPLICATION' });
      evidence.cases.push(item);
      if (testCase.id === 'Q021-T061-APP-03') applicationBaseline = item;
    }
    if (!applicationBaseline?.resultHmac) throw new Error('Application baseline result was unavailable');
    for (const item of evidence.cases.filter((entry) => entry.id.startsWith('Q021-T061-APP-'))) {
      item.catalogEquivalentToBaseline = item.resultHmac === applicationBaseline.resultHmac && item.resultCount === applicationBaseline.resultCount;
      if (!item.catalogEquivalentToBaseline) item.result = 'FAIL';
    }
  }

  if (!focusedRetest) {
    for (const testCase of matrix.t061OtherEntityPhrases) {
      const item = await sendPrompt(testCase);
      if (testCase.expectedEntityType === 'COMPANY') item.tpRefaccionesExpected = item.tpRefaccionesCompanyPresent;
      evidence.cases.push(item);
    }
    const companyList = evidence.cases.find((item) => item.id === 'Q021-T061-COMPANY');
    if (companyList) {
      companyList.tpRefaccionesExpected = companyList.tpRefaccionesCompanyPresent;
      if (!companyList.tpRefaccionesExpected) companyList.result = 'FAIL';
    }
    const orphanList = evidence.cases.find((item) => item.id === 'Q021-T061-APP-03');
    if (orphanList) {
      orphanList.orphanApplicationExpected = orphanList.applicationOrphanPresent;
      if (!orphanList.orphanApplicationExpected) orphanList.result = 'FAIL';
    }
    const relationB = await sendPrompt({ id: 'Q021-T061-RELATION-B', prompt: 'Dame las compañías de la aplicación HINEBA', expectedEntityType: 'COMPANY' });
    relationB.directionCheck = relationB.expectedCompanyPresent;
    if (!relationB.directionCheck) relationB.result = 'FAIL';
    evidence.cases.push(relationB);
  }

  if (!badgeOnlyRetest) {
    const relationA = await sendPrompt({ id: 'Q021-T061-RELATION-A', prompt: 'Dame las aplicaciones de la compañía HINEBA Soluciones H y N', expectedEntityType: 'APPLICATION' });
    relationA.directionCheck = relationA.intent === 'COMPANY_APPLICATION';
    if (!relationA.directionCheck) relationA.result = 'FAIL';
    evidence.cases.push(relationA);
    const followUp = await sendPrompt({ id: 'Q021-T061-FOLLOW-UP', prompt: 'aplicaciones', expectedEntityType: 'APPLICATION' }, { fresh: false });
    followUp.sameContextualCatalog = followUp.resultHmac === relationA.resultHmac && followUp.resultCount === relationA.resultCount && followUp.intent === relationA.intent;
    if (!followUp.sameContextualCatalog) followUp.result = 'FAIL';
    evidence.cases.push(followUp);
  }

  const badgeSeed = await sendPrompt({ id: 'Q021-T061-ORPHAN-SEED', prompt: 'Dame las aplicaciones', expectedEntityType: 'APPLICATION' });
  const clickResult = await evaluate(`(() => {
    const marker=${JSON.stringify(orphanDisplayLabel)};
    const responseRefs=window.__q021ResponseEntityRefs.at(-1)??[];
    const candidates=[...document.querySelectorAll('[data-selectable-entity="APPLICATION"][data-entity-id]')];
    const target=candidates.find(element=>(element.textContent??'').trim()===marker||(element.getAttribute('aria-label')??'').includes(marker));
    if(!target)return {visibleMarker:false,sameIdInResponse:false};
    const chosenId=target.getAttribute('data-entity-id');
    const matchingRef=responseRefs.find(ref=>ref.entityType==='APPLICATION'&&ref.entityId===chosenId&&ref.displayLabel===marker);
    const sameIdInResponse=!!matchingRef;
    if(!sameIdInResponse)return {visibleMarker:true,sameIdInResponse:false};
    window.__q021ChosenOrphanEntityId=chosenId;
    window.__q021ChosenOrphanLabel=matchingRef.displayLabel;
    target.click();
    return {visibleMarker:true,sameIdInResponse};
  })()`);
  const badgeRendered = clickResult.visibleMarker && clickResult.sameIdInResponse
    ? await waitFor(() => evaluate(`(() => {
        const box=document.querySelector('[data-clipboard-box="APPLICATION"]');
        return !!box&&box.getAttribute('data-entity-id')===window.__q021ChosenOrphanEntityId
          &&(box.textContent??'').trim()===window.__q021ChosenOrphanLabel;
      })()`), 'Angular orphan badge render', 12000).catch(() => false)
    : false;
  const selection = await evaluate(`(() => {
    const box=document.querySelector('[data-clipboard-box="APPLICATION"]');
    const responseRefs=window.__q021ResponseEntityRefs.at(-1)??[];
    return {
      visibleMarker:${JSON.stringify(clickResult.visibleMarker === true)},
      sameIdInResponse:${JSON.stringify(clickResult.sameIdInResponse === true)},
      badgePresent:!!box,
      badgeLabelMatches:!!box&&(box.textContent??'').trim()===window.__q021ChosenOrphanLabel,
      badgeIdMatches:!!box&&box.getAttribute('data-entity-id')===window.__q021ChosenOrphanEntityId,
      idStillMatchesSameResponse:!!box&&responseRefs.some(ref=>ref.entityType==='APPLICATION'
        &&ref.entityId===window.__q021ChosenOrphanEntityId&&ref.displayLabel===window.__q021ChosenOrphanLabel)
    };
  })()`);
  evidence.cases.push({
    id: 'Q021-T061-ORPHAN-SELECTION',
    result: selection.visibleMarker && selection.sameIdInResponse && badgeRendered && selection.badgePresent && selection.badgeLabelMatches && selection.badgeIdMatches && selection.idStillMatchesSameResponse && badgeSeed.status === 200 && badgeSeed.agentCalls === 0 ? 'PASS' : 'FAIL',
    visibleMarker: selection.visibleMarker,
    sameOpaqueIdInSameResponse: selection.sameIdInResponse,
    badgeRenderWaitPassed: badgeRendered,
    badgePresent: selection.badgePresent,
    badgeLabelMatches: selection.badgeLabelMatches,
    badgeOpaqueIdMatchesResponse: selection.badgeIdMatches,
    idStillMatchesSameResponse: selection.idStillMatchesSameResponse,
    responseStatus: badgeSeed.status,
    agentCalls: badgeSeed.agentCalls,
  });
  if (selection.visibleMarker && selection.sameIdInResponse && badgeRendered && selection.badgePresent && selection.badgeLabelMatches && selection.badgeIdMatches && selection.idStillMatchesSameResponse) {
    const badgeGlobal = await sendPrompt({ id: 'Q021-T061-BADGE-NO-HIDDEN-FILTER', prompt: 'Dame las aplicaciones', expectedEntityType: 'APPLICATION' }, { fresh: false });
    badgeGlobal.badgeStillSelected = await evaluate(`(() => {
      const box=document.querySelector('[data-clipboard-box="APPLICATION"]');
      return !!box&&(box.textContent??'').trim()===${JSON.stringify(orphanDisplayLabel)}
        && box.getAttribute('data-entity-id')===window.__q021ChosenOrphanEntityId;
    })()`);
    badgeGlobal.sameVisibleCatalogWithBadgeSelected = badgeGlobal.resultHmac === badgeSeed.resultHmac
      && badgeGlobal.resultCount === badgeSeed.resultCount && badgeGlobal.entityTypes.length === 1
      && badgeGlobal.entityTypes[0] === 'APPLICATION' && badgeGlobal.agentCalls === 0
      && badgeGlobal.status === 200 && badgeGlobal.requestFilterKeysPresent === false;
    if (!badgeGlobal.badgeStillSelected || !badgeGlobal.sameVisibleCatalogWithBadgeSelected) badgeGlobal.result = 'FAIL';
    evidence.cases.push(badgeGlobal);
  } else {
    evidence.cases.push({ id: 'Q021-T061-BADGE-NO-HIDDEN-FILTER', result: 'BLOCKED', reason: 'Orphan reference could not be selected and tied to its response ID.' });
  }

  evidence.fixtureFinalReset = await runFixture('Reset');
  evidence.fixtureFinalVerified = await runFixture('Verify');
  evidence.testStatus = evidence.cases.every((item) => item.result === 'PASS') ? 'PASS_T061_FOCUSED' : 'FAIL_T061_FOCUSED';
} catch (error) {
  evidence.testStatus = 'BLOCKED_OR_FAILED';
  evidence.failure = String(error?.message ?? 'Unknown failure').replace(/https?:\/\/\S+/g, '[url]').slice(0, 180);
} finally {
  if (browser && socket?.readyState === WebSocket.OPEN) {
    if (loggedIn) {
      try {
        evidence.logoutStatus = await evaluate(`(async()=>{
          const token=sessionStorage.getItem('faro.refreshToken'); sessionStorage.removeItem('faro.refreshToken');
          if(!token)return null;
          const r=await fetch('/api/auth/logout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({refreshToken:token,applicationCode:'ELFARO'})});
          return r.status;
        })()`);
      } catch { evidence.logoutStatus = null; }
    }
    await cdp('Browser.close').catch(() => {});
    socket.close();
  }
  if (browser && !browser.killed) browser.kill();
  await rm(profile, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 });
  if (fixtureTouched && !evidence.fixtureFinalReset) {
    try { evidence.fixtureFinalReset = await runFixture('Reset'); evidence.fixtureFinalVerified = await runFixture('Verify'); }
    catch { evidence.fixtureCleanupFailed = true; }
  }
  hmacKey.fill(0);
  evidence.cleanedIsolatedProfile = true;
  evidence.credentialsAndTokensPersisted = false;
  evidence.finishedAt = new Date().toISOString();
  await writeFile(evidencePath, `${JSON.stringify(evidence, null, 2)}\n`, 'utf8');
  process.stdout.write(`${evidence.testStatus}\n`);
  process.exitCode = evidence.testStatus === 'PASS_T061_FOCUSED' ? 0 : 1;
}
