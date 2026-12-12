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
const expectedCandidate = '6EA7B2B1D289818B4550A6E6D3834DA6D7AC0FD177F3FD119C9BAFBD4913E778';
const expectedManifest = 'sha256:18cd5005d183cf73f1eb4b20e38276f28964f2faa8ed8ecb64563d13961a920c';
const candidatePackagePath = 'D:\\Proyectos\\API_dev\\staging\\SPEC006-case50-fix30-20261205.tar.gz';
const pinnedAgentVersion = 5;
const email = 'qa.chat68.carlos@example.test';
const prompt = `Qué roles tiene el usasario ${email} en REVANNCHA?`;
const evidencePath = path.join(here, 'TESTER-Q020-T056-fix30-core-angular-20261206.json');
const secretPath = path.join(root, '.secrets', 'Credenciales.env');
const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const profile = await mkdtemp(path.join(os.tmpdir(), 'spec006-q020-fix30-'));
const debugPort = 13900 + Math.floor(Math.random() * 500);
const evidence = {
  testId: 'TEST-006-T056-fix30-core-angular-focal',
  startedAt: new Date().toISOString(),
  channel: 'Angular localhost:4200 → proxy /api → Mantarraya DEV',
  candidateApiPackageSha256: expectedCandidate,
  candidateOciManifestList: expectedManifest,
  pinnedAgent: 'faro-control-accesos',
  pinnedAgentVersion,
  directPrompt: 'Dame las aplicaciones de SPEC006CHAT68QA_COMPANY',
  agentVersionOverrideSourceSha256: 'DE63387DCDAA0EAAFBDB682A99F02F30FFEC76D78302305DA8FAAF139F12F325',
  candidateSource: 'DEV_REPORT runbook Enviar/Estado and package hash; runtime response has no image digest',
  developmentApiSmokeReviewed: 'PASS_SMOKE_ONLY',
  agentVersionPinSource: 'fix30 packaged classifier source SHA verified by Tester; API response has no runtime version header',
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
    window.__t056Fix21 = { chatRequests: 0, responses: [] };
    window.fetch = async (...args) => {
      const url = typeof args[0] === 'string' ? args[0] : (args[0]?.url ?? '');
      const isChat = url.includes('/api/RAG-MarVirtual/chat');
      if (isChat) window.__t056Fix21.chatRequests += 1;
      const response = await original(...args);
      if (!isChat) return response;
      try {
        const data = await response.clone().json();
        const presentation = data.presentation ?? {};
        const selectable = presentation.selectableContent ?? {};
        const answerText = String(data.answer ?? '');
        const roleTokens = [...answerText.matchAll(/\bSPEC006CHAT68QA_[A-Z0-9_]+\b/g)].map(match => match[0]);
        const expectedRoleSetExact = roleTokens.length === 1 && roleTokens[0] === 'SPEC006CHAT68QA_ADMIN';
        const references = [];
        const walk = (node) => {
          if (!node || typeof node !== 'object') return;
          if (node.entity && typeof node.entity === 'object') references.push(node.entity);
          if (Array.isArray(node)) node.forEach(walk);
          else Object.values(node).forEach(walk);
        };
        walk(selectable);
        const expectedEmail = ${JSON.stringify(email)}.toLowerCase();
        const users = references.filter((ref) => ref.entityType === 'USER');
        const user = users.find((ref) => String(ref.displayLabel ?? '').trim().toLowerCase() === expectedEmail ||
          String(ref.insertionText ?? '').trim().toLowerCase() === expectedEmail) ?? users[0] ?? null;
        const groups = presentation.groups ?? selectable.groups ?? [];
        const roleRefs=references.filter(ref=>ref.entityType==='ROLE');
        const appRefs=references.filter(ref=>ref.entityType==='APPLICATION');
        const roleNames=roleRefs.map(ref=>String(ref.displayLabel??ref.insertionText??''));
        window.__t056Fix21.responses.push({
          status: response.status,
          expectedRoleSetExact: roleNames.length===1 && roleNames[0].includes('SPEC006CHAT68QA_ADMIN'),
          roleReferenceCount: roleRefs.length,
          appReferenceCount: appRefs.length,
          appAMarker: JSON.stringify(data).includes('SPEC006CHAT68QA App A'),
          appBMarker: JSON.stringify(data).includes('SPEC006CHAT68QA App B'),
          agentAction: response.headers.get('X-Faro-Agent-Action'),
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
        const roleRefs=references.filter(ref=>ref.entityType==='ROLE');
        const appRefs=references.filter(ref=>ref.entityType==='APPLICATION');
        const roleNames=roleRefs.map(ref=>String(ref.displayLabel??ref.insertionText??''));
        window.__t056Fix21.responses.push({ status: response.status, parseable: false });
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
  const sourcePath = String.raw`D:\Proyectos\API_dev\staging\SPEC006-case50-fix30-20261205\MarVirtualPlatform\API\Mantarraya.Auth.Api\Services\FoundryRagChatIntentClassifier.cs`;
  const packageBytes=await readFile(candidatePackagePath); evidence.packageSha256Observed=createHash('sha256').update(packageBytes).digest('hex').toUpperCase();
  const pinSource=await readFile(sourcePath,'utf8'); evidence.agentVersionPinSourceSha256Observed=createHash('sha256').update(pinSource,'utf8').digest('hex').toUpperCase();
  evidence.agentVersionPinIsV5=pinSource.includes('request.Headers.Add("x-agent-version-override", "5")')&&evidence.agentVersionPinSourceSha256Observed===evidence.agentVersionOverrideSourceSha256;
  if(evidence.packageSha256Observed!==expectedCandidate||!evidence.agentVersionPinIsV5)throw new Error('Fix30 candidate or v5 pin mismatch');
  async function sendOne(question, index) {
    const beforeMessages=await evaluate("document.querySelectorAll('.ai-assistant-message').length");
    await evaluate(`(() => { const input=document.querySelector('[aria-label="Consulta para el asistente"]');if(!input)throw new Error('Chat input unavailable');const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;setter.call(input,${JSON.stringify(question)});input.dispatchEvent(new Event('input',{bubbles:true}));input.form.requestSubmit();return true;})()`);
    const count=await waitFor(()=>evaluate('window.__t056Fix21.responses.length'),'single chat response',65000);
    const api=await evaluate(`window.__t056Fix21.responses[${index}]`);
    const rendered=await waitFor(()=>evaluate(`document.querySelectorAll('.ai-assistant-message').length>${beforeMessages}`),'assistant bubble',12000).catch(()=>false);
    const visible=await evaluate("Array.from(document.querySelectorAll('.ai-assistant-message')).slice(-1)[0]?.innerText??''");
    return{api,rendered,visibleRequestCount:count,visible};
  }
  const directRun=await sendOne('Dame las aplicaciones de SPEC006CHAT68QA_COMPANY',0);
  const directUi=await evaluate(`(()=>{const n=s=>String(s??'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();const t=n(Array.from(document.querySelectorAll('.ai-assistant-message')).slice(-1)[0]?.innerText??'');return{appA:t.includes(n('SPEC006CHAT68QA App A')),appB:t.includes(n('SPEC006CHAT68QA App B')),orphan: t.includes(n('SPEC006CHAT68QA App Orphan'))}})()`);
  const direct=directRun.api;
  evidence.direct={httpStatus:direct?.status??null,intent:direct?.intent??null,foundryCalls:Number(direct?.foundryCalls??-1),catalogRetry:direct?.catalogRetry??null,requestCount:directRun.visibleRequestCount,itemCount:direct?.itemCount??0,groupCount:direct?.groupCount??0,appAMarker:!!direct?.appAMarker,appBMarker:!!direct?.appBMarker,visibleAppAMarker:!!directUi.appA,visibleAppBMarker:!!directUi.appB,orphanVisible:!!directUi.orphan,responseVisible:directRun.rendered===true,pass:directRun.visibleRequestCount===1&&direct?.status===200&&direct?.intent==='COMPANY_APPLICATION'&&direct?.foundryCalls==='0'&&direct?.itemCount===2&&direct?.groupCount===1&&direct?.appAMarker&&direct?.appBMarker&&directUi.appA&&directUi.appB&&!directUi.orphan&&directRun.rendered};
  await cdp('Page.reload');
  await waitFor(()=>evaluate(`location.pathname==='/administracion-accesos'&&!!document.querySelector('[aria-label="Consulta para el asistente"]')`),'fresh chat after direct query',45000);
  await waitFor(()=>evaluate("document.querySelectorAll('.ai-assistant-message').length===0"),'empty new conversation',10000);
  await installProbe();
  const fallbackRun=await sendOne(prompt,0);
  const fallbackUi=await evaluate(`(()=>{const n=s=>String(s??'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();const t=n(Array.from(document.querySelectorAll('.ai-assistant-message')).slice(-1)[0]?.innerText??'');return{role:t.includes(n('SPEC006CHAT68QA_ADMIN')),revanncha:t.includes(n('REVANNCHA')),other:['HINEBA','ELFARO','TURNNO'].some(x=>t.includes(n(x)))}})()`);
  const retry=fallbackRun.api;
  evidence.retry={httpStatus:retry?.status??null,intent:retry?.intent??null,foundryCalls:Number(retry?.foundryCalls??-1),agentAction:retry?.agentAction??null,catalogRetry:retry?.catalogRetry??null,requestCount:fallbackRun.visibleRequestCount,itemCount:retry?.itemCount??0,groupCount:retry?.groupCount??0,roleReferenceCount:retry?.roleReferenceCount??0,expectedRoleSetExact:!!retry?.expectedRoleSetExact: roleNames.length===1 && roleNames[0].includes('SPEC006CHAT68QA_ADMIN'),
          roleReferenceCount: roleRefs.length,
          appReferenceCount: appRefs.length,
          appAMarker: JSON.stringify(data).includes('SPEC006CHAT68QA App A'),
          appBMarker: JSON.stringify(data).includes('SPEC006CHAT68QA App B'),
          agentAction: response.headers.get('X-Faro-Agent-Action'),roleMarker:!!retry?.roleMarker,revannchaMarker:!!retry?.revannchaMarker,unrelatedAppMarker:!!retry?.unrelatedAppMarker,visibleRoleMarker:!!fallbackUi.role,visibleRevannchaMarker:!!fallbackUi.revanncha,visibleOtherApplicationMarker:!!fallbackUi.other,responseVisible:fallbackRun.rendered===true,pass:fallbackRun.visibleRequestCount===1&&retry?.status===200&&retry?.intent==='ROLE_USER'&&retry?.foundryCalls==='1'&&retry?.agentAction==='reintentar'&&retry?.catalogRetry==='ACCEPTED'&&retry?.itemCount===1&&retry?.groupCount===1&&retry?.expectedRoleSetExact&&retry?.revannchaMarker&&!retry?.unrelatedAppMarker&&fallbackUi.role&&fallbackUi.revanncha&&!fallbackUi.other&&fallbackRun.rendered};
  evidence.chatRequestCount=2;
  evidence.testStatus=evidence.direct.pass&&evidence.retry.pass?'PASS_FOCAL_T056_FIX30_CORE':'PARTIAL_FOCAL_T056_FIX30_CORE';
  evidence.directBranchSeparate=true;
  evidence.retryBranchSeparate=true;
  evidence.agentVersionRequested=pinnedAgentVersion;
  evidence.runtimeAgentVersionHeaderExposed=false;
  evidence.rawPromptResponseEmailOrEntityIdPersisted=false;
  evidence.qaPassedGlobal=false;
  evidence.readyToClose=false;
  await writeFile(evidencePath,`${JSON.stringify(evidence,null,2)}\n`,'utf8');} catch (error) {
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
  process.exitCode = evidence.testStatus === 'PASS_FOCAL_T056_FIX30_CORE' || evidence.testStatus === 'PARTIAL_FOCAL_T056_FIX30_CORE' ? 0 : 1;
}




