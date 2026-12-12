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
const evidencePath = process.env.SPEC006_EVIDENCE_PATH ?? path.join(here, 'TESTER-Foundry-Q019-20261203.json');
const edgePath = process.env.SPEC006_EDGE_PATH ?? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const profile = await mkdtemp(path.join(os.tmpdir(), 'spec006-foundry-q019-'));
const debugPort = 11127 + Math.floor(Math.random() * 600);
const exactQuery = 'Dame las aplicaciones de SPEC006CHAT68QA_COMPANY';
const typoQuery = 'Qué roles tiene el usasario qa.chat68.carlos@example.test en REVANNCHA?';
const emptyQuery = 'Qué roles tiene qa.chat68.carlos@example.test en HINEBA';
const evidence = {
  startedAt: new Date().toISOString(), baseUrl: base,
  target: 'Angular → proxy DEV → Mantarraya r4 → MarVirtualDb_Dev / Foundry',
  candidateSha256: '7837B84BD38882B3A11AA820D9EF79809985848FF007588E6F10B05EA882BF14',
  isolatedEdgeProfile: true, dataSynthetic: true, cases: []
};
let browser;
let socket;
let id = 0;
const pending = new Map();
const calls = [];

function readQaCredentials(text) {
  const lines = text.split(/\r?\n/);
  const heading = lines.findIndex(line => line.trim() === '# Usuario ADMIN portal FARO (QA)');
  if (heading < 0) throw new Error('QA secret entry unavailable');
  const values = {};
  for (const line of lines.slice(heading + 1)) {
    const value = line.trim();
    if (value.startsWith('#')) break;
    const match = value.match(/^([^=]+)=(.*)$/);
    if (match) values[match[1].trim()] = match[2].trim().replace(/^['"]|['"]$/g, '');
  }
  if (!values.userName || !values.password || (values.applicationCode ?? 'ELFARO') !== 'ELFARO') throw new Error('QA secret entry invalid for ELFARO');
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
  child.stdout.on('data', chunk => { stdout += chunk.toString(); });
  child.stderr.on('data', chunk => { stderr += chunk.toString(); });
  const code = await new Promise(resolve => child.once('close', resolve));
  const marker = action.toUpperCase() === 'VERIFY' ? 'VERIFY_PASS' : 'RESET_PASS';
  if (code !== 0 || !stdout.includes(marker)) throw new Error(`Fixture ${action} failed (${code}); ${stderr.slice(0, 120)}`);
  return true;
}

async function ask(query, label) {
  const before = await evaluate("document.querySelectorAll('.ai-assistant-message').length");
  await evaluate(`(() => { const input=document.querySelector('[aria-label="Consulta para el asistente"]'); if(!input) throw new Error('chat input unavailable'); const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; setter.call(input,${JSON.stringify(query)}); input.dispatchEvent(new Event('input',{bubbles:true})); input.form.requestSubmit(); return true; })()`);
  await waitFor(() => evaluate(`document.querySelectorAll('.ai-assistant-message').length > ${before}`), `${label} answer`);
  const message = await evaluate(`document.querySelectorAll('.ai-assistant-message')[document.querySelectorAll('.ai-assistant-message').length - 1].innerText.trim()`);
  const probe = await evaluate('window.__q019Probe?.at(-1) ?? null');
  const item = { label, status: probe?.status ?? null, intent: probe?.intent ?? null,
    presentationKind: probe?.presentationKind ?? null, roleMarker: !!probe?.roleMarker,
    appsMarker: !!probe?.appsMarker, targetUserMarker: !!probe?.targetUserMarker,
    applicationMarker: !!probe?.applicationMarker,
    noMatchTextNatural: !!probe?.noMatchTextNatural, answerSha256: createHash('sha256').update(message, 'utf8').digest('hex').toUpperCase() };
  calls.push(item);
  return { message, item };
}

async function installProbe() {
  await evaluate(`(() => {
    const original=window.fetch.bind(window); window.__q019Probe=[];
    window.fetch=async (...args)=>{const response=await original(...args);const url=typeof args[0]==='string'?args[0]:args[0]?.url??'';
      if(url.includes('/api/RAG-MarVirtual/chat')){try{const data=await response.clone().json();const serialized=JSON.stringify(data);const answer=data.answer??'';
        window.__q019Probe.push({status:response.status,intent:data.intent??null,presentationKind:data.presentation?.kind??null,
          roleMarker:serialized.includes('SPEC006CHAT68QA_ADMIN'),appsMarker:serialized.includes('SPEC006CHAT68QA App A')&&serialized.includes('SPEC006CHAT68QA App B'),
          targetUserMarker:serialized.includes('SPEC006CHAT68QA_CARLOS'),
          applicationMarker:serialized.includes('REVANNCHA'),
          noMatchTextNatural:answer.includes('?')&&!/no encontr[eé] registros activos que coincidan con esa consulta/i.test(answer)});
      }catch{window.__q019Probe.push({status:response.status,parseable:false});}} return response;}; return true;
  })()`);
}

try {
  evidence.fixtureInitialVerified = await runFixture('Verify');
  const swagger = await fetch('http://127.0.0.1:15009/swagger/RAG-MarVirtual/swagger.json');
  evidence.swaggerStatus = swagger.status;
  const swaggerText = swagger.ok ? await swagger.text() : '';
  evidence.chatRoutePresent = swaggerText.includes('/api/RAG-MarVirtual/chat');
  if (swagger.status !== 200 || !evidence.chatRoutePresent) throw new Error('DEV candidate Swagger was not available');

  const credentials = readQaCredentials(await readFile(secretPath, 'utf8'));
  browser = spawn(edgePath, ['--headless=new','--no-first-run','--no-default-browser-check','--disable-gpu','--disable-background-networking','--remote-allow-origins=*',`--remote-debugging-port=${debugPort}`,`--user-data-dir=${profile}`,'about:blank'], { windowsHide: true, stdio: 'ignore' });
  const tab = await waitFor(async () => {
    const response = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
    return response.ok ? (await response.json()).find(item => item.type==='page'&&item.webSocketDebuggerUrl) : null;
  }, 'isolated Edge startup');
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});
  socket.addEventListener('message',({data})=>{const msg=JSON.parse(data);const item=pending.get(msg.id);if(!item)return;pending.delete(msg.id);msg.error?item.reject(new Error('CDP command failed')):item.resolve(msg.result);});
  await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Page.navigate',{url:`${base}/login`});
  await waitFor(()=>evaluate(`location.origin===${JSON.stringify(base)}&&!!document.body`),'Angular login');
  const login=await evaluate(`(async()=>{const r=await fetch('/api/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(${JSON.stringify(credentials)})});const d=r.ok?await r.json():null;if(d)sessionStorage.setItem('faro.refreshToken',d.refreshToken);return{status:r.status,valid:!!(d&&(d.accessToken||d.token)&&d.refreshToken)}})()`);
  evidence.loginStatus=login.status;
  if(login.status!==200||!login.valid)throw new Error('QA login failed through Angular DEV proxy');
  await cdp('Page.navigate',{url:`${base}/administracion-accesos`});
  await waitFor(()=>evaluate(`location.pathname==='/administracion-accesos'&&!!document.querySelector('[aria-label="Consulta para el asistente"]')`),'protected chat route');
  await installProbe();

  const baseline=await ask(exactQuery,'deterministic-baseline');
  evidence.cases.push(baseline.item);
  if(baseline.item.status!==200||baseline.item.intent!=='COMPANY_APPLICATION'||!baseline.item.appsMarker)throw new Error('Known deterministic query changed or failed');

  await runFixture('Reset'); await runFixture('Verify');
  const typo=await ask(typoQuery,'foundry-typo-role');
  evidence.cases.push(typo.item);
  if(typo.item.status!==200||typo.item.intent!=='ROLE_USER'||!typo.item.roleMarker||!typo.item.targetUserMarker||!typo.item.applicationMarker)throw new Error('Foundry typo query did not keep the synthetic user, requested application, and role');
  await runFixture('Reset'); await runFixture('Verify');
  const typoRepeat=await ask(typoQuery,'foundry-typo-role-after-reset');
  evidence.cases.push(typoRepeat.item);
  if(typoRepeat.item.status!==200||typoRepeat.item.answerSha256!==typo.item.answerSha256)throw new Error('Foundry typo result changed after fixture reset');

  await runFixture('Reset'); await runFixture('Verify');
  const noMatch=await ask(emptyQuery,'deterministic-empty-foundry-fallback');
  evidence.cases.push(noMatch.item);
  const naturalFallback=noMatch.item.noMatchTextNatural&&((noMatch.item.intent==='ROLE_USER'&&noMatch.item.presentationKind==='message')||(noMatch.item.intent==='clarify'&&noMatch.item.presentationKind==='clarification'));
  if(noMatch.item.status!==200||!naturalFallback)throw new Error('Foundry natural no-match/clarification text was not presented after the empty SQL result');
  await runFixture('Reset'); await runFixture('Verify');
  evidence.fixtureFinalVerified=true;
  evidence.finishedAt=new Date().toISOString();
  evidence.result='PASS_Q019_FOUNDRY_INTEGRATION';
} catch(error) {
  evidence.result='FAIL_OR_BLOCKED_Q019';
  evidence.failure=String(error?.message??'Unknown failure').replace(/https?:\/\/\S+/g,'[url]').slice(0,180);
} finally {
  if(socket?.readyState===WebSocket.OPEN){
    try{evidence.logoutStatus=await evaluate(`(async()=>{const token=sessionStorage.getItem('faro.refreshToken');sessionStorage.removeItem('faro.refreshToken');if(!token)return null;const r=await fetch('/api/auth/logout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({refreshToken:token,applicationCode:'ELFARO'})});return r.status})()`);await cdp('Browser.close').catch(()=>{});}catch{}
    socket.close();
  }
  if(browser&&!browser.killed)browser.kill();
  await rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:200});
  evidence.cleanedIsolatedProfile=true;
  evidence.credentialsAndTokensPersisted=false;
  evidence.chatStatuses=calls.map(item=>item.status);
  await writeFile(evidencePath,`${JSON.stringify(evidence,null,2)}\n`,'utf8');
  process.stdout.write(`${evidence.result}\n`);
}
