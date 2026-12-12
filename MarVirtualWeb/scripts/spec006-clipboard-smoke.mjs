import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mode = process.env.SPEC006_MODE ?? 'All';
if (!['Preflight', 'Functional', 'All'].includes(mode)) throw new Error(`Unsupported SPEC006_MODE: ${mode}`);
const baseUrl = process.env.SPEC006_BASE_URL?.replace(/\/$/, '') ?? null;
if (baseUrl) {
  const parsed = new URL(baseUrl);
  if (parsed.protocol !== 'http:' || !['127.0.0.1', 'localhost'].includes(parsed.hostname)) {
    throw new Error('SPEC006_BASE_URL must be an HTTP loopback URL.');
  }
}
const port = baseUrl ? null : await freePort();
const debugPort = await freePort();
const profile = await mkdtemp(path.join(os.tmpdir(), 'spec006-edge-'));
const edge = process.env.SPEC006_EDGE_PATH ?? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const serveCommand = port ? `npm run ng -- serve --configuration spec006-harness --host 127.0.0.1 --port ${port}` : null;
let server;
if (serveCommand) {
  server = spawn(process.env.ComSpec ?? 'cmd.exe', ['/d', '/c', serveCommand], {
    cwd: appDir, windowsHide: true, stdio: 'inherit',
  });
}
let browser;
let socket;
let commandId = 0;
const pending = new Map();
let evidence;
let evidencePath;
let browserVersion;
let computedPath;
let platformFonts = { fonts: [] };
const screenshotPaths = [];
const appUrl = baseUrl ?? `http://127.0.0.1:${port}/administracion-accesos`;
const appOrigin = new URL(appUrl).origin;

try {
  await waitFor(async () => (await fetch(`${appUrl}/`).catch(() => null))?.ok, 90_000, 'Angular harness startup');
  browser = spawn(edge, [
    '--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-gpu',
    '--disable-background-networking', '--remote-allow-origins=*', `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${profile}`, 'about:blank',
  ], { windowsHide: true, stdio: 'ignore' });
  const tab = await waitFor(async () => {
    const response = await fetch(`http://127.0.0.1:${debugPort}/json/list`).catch(() => null);
    if (!response?.ok) return null;
    return (await response.json()).find((item) => item.type === 'page' && item.webSocketDebuggerUrl);
  }, 30_000, 'isolated Edge startup');
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    const entry = pending.get(message.id);
    if (!entry) return;
    pending.delete(message.id);
    if (message.error) entry.reject(new Error(message.error.message));
    else entry.resolve(message.result);
  });
  browserVersion = await cdp('Browser.getVersion');
  await cdp('Network.enable');
  await cdp('Network.setBlockedURLs', { urls: ['*fonts.googleapis.com*', '*fonts.gstatic.com*'] });
  await cdp('Page.enable');
  await cdp('Page.navigate', { url: appUrl });
  await waitFor(() => evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]') !== null`), 45_000, 'chat screen');
  await waitFor(() => evaluate(`document.querySelectorAll('.ai-history-card [role="listitem"]').length === 3`), 10_000, 'three synthetic history fixtures');

  const checks = [];
  const boxTypes = ['COMPANY', 'APPLICATION', 'SCREEN', 'ROLE', 'USER', 'DEVICE'];
  const initial = await evaluate(`({cards: [...document.querySelectorAll('.entity-card h3')].map(e => e.textContent.trim()), boxes: document.querySelectorAll('[data-clipboard-box]').length, history: document.querySelectorAll('.ai-history-card [role="listitem"]').length, messages: document.querySelectorAll('.ai-msg').length, harness: window.__SPEC006_HARNESS__?.getSnapshot()})`);
  assert(initial.cards.length === 6 && initial.boxes === 0, 'six boxes render empty with headings preserved');
  assert(initial.history === 3 && initial.messages === 0 && initial.harness?.role === 'admin', 'three history fixtures and synthetic admin are available without opening history');
  checks.push('six empty boxes and headings');

  if (mode !== 'Preflight') {
    checks.push('three history fixtures and synthetic admin role');
    const roles = await evaluate(`(() => { const harness=window.__SPEC006_HARNESS__; harness.setRole('non-admin'); const nonAdmin=harness.getSnapshot().role; harness.setRole('admin'); return {nonAdmin,admin:harness.getSnapshot().role}; })()`);
    assert(roles.nonAdmin === 'non-admin' && roles.admin === 'admin', 'harness exposes isolated synthetic admin and non-admin identities');
    checks.push('synthetic admin and non-admin identity fixtures');
    await openHistory('Grupos sintéticos');
    assert(await evaluate(`document.querySelectorAll('.ai-assistant-message').length`) === 1, 'grouped history fixture opens');
    const sendsBeforeHistorySelection = (await harnessSnapshot()).requests.send;
    await choose('APPLICATION', 'HINEBA');
    assert(await boxText('APPLICATION') === 'HINEBA', 'grouped historical result can populate Applications');
    assert((await harnessSnapshot()).requests.send === sendsBeforeHistorySelection, 'historical selection does not send a chat request');
    checks.push('historical grouped result remains selectable without sending');

    await openHistory('Resultado legacy sintético');
    const legacy = await evaluate(`({text:document.querySelector('.ai-assistant-message')?.textContent.trim(), selectable:document.querySelectorAll('.ai-assistant-message [data-selectable-entity]').length, selected:document.querySelector('[data-clipboard-box="APPLICATION"]')?.textContent.trim()})`);
    assert(legacy.text === 'HINEBA' && legacy.selectable === 0 && legacy.selected === 'HINEBA', 'legacy history remains readable and unselectable without clearing the current box');
    checks.push('legacy history readable and selection-free');

    await evaluate(`window.__SPEC006_HARNESS__.setFailure('open')`);
    await openHistory('Consulta sintética reciente');
    await waitFor(() => evaluate(`document.querySelector('[role="alert"]')?.textContent.includes('No fue posible abrir la conversación.')`), 5_000, 'synthetic history error');
    checks.push('synthetic history-open error state');

    await evaluate(`window.__SPEC006_HARNESS__.reset()`);
    await cdp('Page.reload');
    await waitFor(() => evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]') !== null`), 15_000, 'fixture reset');
    await waitFor(() => evaluate(`typeof window.__SPEC006_HARNESS__?.getSnapshot === 'function'`), 15_000, 'harness controls after reload');
    assert((await evaluate(`({boxes:document.querySelectorAll('[data-clipboard-box]').length, messages:document.querySelectorAll('.ai-msg').length, history:document.querySelectorAll('.ai-history-card [role="listitem"]').length, state:window.__SPEC006_HARNESS__.getSnapshot()})`)).boxes === 0, 'page reload resets the product selection state');
    const resetSnapshot = await harnessSnapshot();
    assert(resetSnapshot.requests.open === 0 && resetSnapshot.requests.send === 0 && resetSnapshot.failureMode === null && resetSnapshot.role === 'admin', 'harness reset restores counters, failures and admin role');
    checks.push('fixture reset clears selection, request counters and failure mode');
  }

  await ask('Dame las aplicaciones que tenemos');
  await choose('APPLICATION', 'HINEBA');
  assert(await boxText('APPLICATION') === 'HINEBA', 'HINEBA is stored in Applications');
  assert((await evaluate(`document.querySelectorAll('.ai-assistant-message').length`)) === 1, 'result list remains in chat');
  checks.push('result list → application selection → box, with result retained');

  if (mode === 'Preflight') {
    const beforeMessages = await evaluate(`document.querySelectorAll('.ai-msg').length`);
    const draft = '¿Qué pantallas tiene ';
    await setDraft(draft, draft.length);
    await clickBox('APPLICATION');
    const inserted = await evaluate(`({value:document.querySelector('[aria-label="Consulta para el asistente"]').value, messages:document.querySelectorAll('.ai-msg').length})`);
    assert(inserted.value === '¿Qué pantallas tiene HINEBA' && inserted.messages === beforeMessages, 'preflight insertion preserves draft and does not send');
    checks.push('preflight list → selection → box → insertion without sending');
  } else {

  await choose('APPLICATION', 'HINEBAAPP');
  assert(await boxText('APPLICATION') === 'HINEBAAPP', 'HINEBAAPP replaces HINEBA');
  checks.push('same-type replacement');

  for (const [type, label, query, boxLabel] of [
    ['COMPANY', 'MarVirtual', 'Lista compañías sintéticas', 'MarVirtual'], ['SCREEN', 'ConsultaCatálogo', 'Lista pantallas sintéticas', 'ConsultaCatálogo'],
    ['ROLE', 'Operador', 'Lista roles sintéticos', 'Operador'], ['USER', 'user.qa@example.test (qauser) · REVANNCHA', 'Lista usuarios sintéticos', 'user.qa@example.test'],
    ['DEVICE', 'Terminal QA 01', 'Lista dispositivos sintéticos', 'Terminal QA 01'],
  ]) {
    await ask(query);
    await choose(type, label);
    assert(await boxText(type) === boxLabel, `${type} selection appears in its box`);
    if (type === 'USER') {
      const latest = await evaluate(`document.querySelectorAll('.ai-assistant-message')[document.querySelectorAll('.ai-assistant-message').length - 1]?.textContent ?? ''`);
      assert(latest.includes(label), 'original user result label remains visible in chat');
    }
  }
  assert((await evaluate(`document.querySelectorAll('[data-clipboard-box]').length`)) === boxTypes.length, 'all six boxes contain a selection');
  checks.push('all six entity boxes');

  await ask('Tráeme todos los usuarios de HINEBA');
  const hinebaUsers = await evaluate(`document.querySelectorAll('.ai-assistant-message')[document.querySelectorAll('.ai-assistant-message').length - 1]?.textContent ?? ''`);
  assert(hinebaUsers.includes('Usuarios disponibles') && hinebaUsers.includes('qa.hineba@example.test') && !hinebaUsers.includes('Aplicaciones disponibles') && !hinebaUsers.includes('¿De cuál quieres consultar usuarios?'), 'HINEBA user listing shows USER results and no application follow-up');
  await choose('USER', 'qa.hineba@example.test (qa.hineba) · HINEBA');
  assert(await boxText('USER') === 'qa.hineba@example.test', 'HINEBA user result populates Usuarios with email only');
  checks.push('T037 application-user direction lists and selects users');

  const boxesBeforePrefixedRoleQuery = await evaluate(`Object.fromEntries([...document.querySelectorAll('[data-clipboard-box]')].map(box=>[box.dataset.clipboardBox,box.textContent.trim()]))`);
  await ask('El usuario qa.vlady@example.test, ¿qué roles tiene en la aplicación EL FARO?');
  const prefixedRole = await evaluate(`(() => { const messages=document.querySelectorAll('.ai-assistant-message'); const last=messages[messages.length-1]; const user=[...last.querySelectorAll('[data-selectable-entity="USER"]')].find(e=>e.textContent.trim()==='qa.vlady@example.test (qa.vlady) · EL FARO'); const role=[...last.querySelectorAll('[data-selectable-entity="ROLE"]')].find(e=>e.textContent.trim()==='ADMIN · Descripción: Administrador EL FARO'); return {text:last.textContent,userId:user?.dataset.entityId,roleId:role?.dataset.entityId,messages:messages.length}; })()`);
  assert(prefixedRole.text.includes('Roles por usuario') && prefixedRole.text.includes('qa.vlady@example.test (qa.vlady) · EL FARO') && prefixedRole.text.includes('ADMIN · Descripción: Administrador EL FARO') && !prefixedRole.text.includes('Estado de los resultados'), 'prefixed EL FARO role query returns a scoped grouped result');
  assert(Boolean(prefixedRole.userId) && Boolean(prefixedRole.roleId), 'prefixed ROLE_USER response exposes separately selectable USER and ROLE references');
  const sendCountBeforeHeaderClicks = (await harnessSnapshot()).requests.send;
  await choose('USER', 'qa.vlady@example.test (qa.vlady) · EL FARO');
  assert(await boxText('USER') === 'qa.vlady@example.test', 'clicking the grouped USER heading stores only the email');
  await choose('ROLE', 'ADMIN · Descripción: Administrador EL FARO');
  const afterPrefixedRoleSelection = await evaluate(`({messages:document.querySelectorAll('.ai-assistant-message').length,boxes:Object.fromEntries([...document.querySelectorAll('[data-clipboard-box]')].map(box=>[box.dataset.clipboardBox,box.textContent.trim()]))})`);
  assert(afterPrefixedRoleSelection.boxes.USER === 'qa.vlady@example.test' && afterPrefixedRoleSelection.boxes.ROLE === 'ADMIN-ELFARO', 'USER heading and ROLE item populate their own boxes');
  assert(boxTypes.filter(type=>type!=='USER'&&type!=='ROLE').every(type=>afterPrefixedRoleSelection.boxes[type]===boxesBeforePrefixedRoleQuery[type]), 'T037 user and role selections preserve the other four boxes');
  assert(afterPrefixedRoleSelection.messages === prefixedRole.messages && (await harnessSnapshot()).requests.send === sendCountBeforeHeaderClicks, 'T037 response remains visible and both selections send no message');
  checks.push('T037 EL FARO prefix query and selectable USER heading remain isolated and do not send');

  const boxesBeforeRoleLookup = await evaluate(`Object.fromEntries([...document.querySelectorAll('[data-clipboard-box]')].map(box=>[box.dataset.clipboardBox,box.textContent.trim()]))`);
  await ask('T035 roles disponibles TURNNO');
  const turnnoRole = await evaluate(`(() => { const message=document.querySelectorAll('.ai-assistant-message'); const last=message[message.length-1]; const item=[...last.querySelectorAll('[data-selectable-entity="ROLE"]')].find(e=>e.textContent.trim()==='ADMIN · Descripción: Administrador TURNNO'); return {text:last.textContent, id:item?.dataset.entityId, messages:message.length}; })()`);
  assert(turnnoRole.text.includes('ADMIN · Descripción: Administrador TURNNO') && !turnnoRole.text.includes('Estado de los resultados'), 'ROLE_DESCRIPTION keeps its visible description and omits generic result status');
  assert(Boolean(turnnoRole.id), 'TURNNO role is a structured selectable ROLE reference');
  const sendsBeforeTurnnoSelection = (await harnessSnapshot()).requests.send;
  await choose('ROLE', 'ADMIN · Descripción: Administrador TURNNO');
  const afterTurnnoSelection = await evaluate(`({role:document.querySelector('[data-clipboard-box="ROLE"]')?.textContent.trim(), messages:document.querySelectorAll('.ai-assistant-message').length, boxes:Object.fromEntries([...document.querySelectorAll('[data-clipboard-box]')].map(box=>[box.dataset.clipboardBox,box.textContent.trim()]))})`);
  assert(afterTurnnoSelection.role === 'ADMIN-TURNNO', 'TURNNO role reference fills Roles with ADMIN-TURNNO');
  assert(afterTurnnoSelection.messages === turnnoRole.messages && (await harnessSnapshot()).requests.send === sendsBeforeTurnnoSelection, 'selecting the TURNNO role preserves the response and sends no request');
  assert(boxTypes.filter(type=>type!=='ROLE').every(type=>afterTurnnoSelection.boxes[type]===boxesBeforeRoleLookup[type]), 'selecting a role changes no other entity box');
  const roleDraft = '¿A qué pantallas tiene acceso el rol ';
  await setDraft(roleDraft, roleDraft.length);
  await clickBox('ROLE');
  const insertedRole = await evaluate(`({value:document.querySelector('[aria-label="Consulta para el asistente"]').value,messages:document.querySelectorAll('.ai-assistant-message').length})`);
  assert(insertedRole.value === `${roleDraft}ADMIN-TURNNO` && insertedRole.messages === turnnoRole.messages, 'ADMIN-TURNNO inserts at the caret without changing the draft or sending');
  checks.push('T035 role selection and insertion use the application-scoped label without sending');

  await ask('T035 roles de usuario qa.vlady@example.test en REVANNCHA');
  const revannchaRole = await evaluate(`(() => { const messages=document.querySelectorAll('.ai-assistant-message'); const last=messages[messages.length-1]; const item=[...last.querySelectorAll('[data-selectable-entity="ROLE"]')].find(e=>e.textContent.trim()==='ADMIN · Descripción: Administrador REVANNCHA'); return {text:last.textContent,id:item?.dataset.entityId,messages:messages.length}; })()`);
  assert(revannchaRole.text.includes('qa.vlady@example.test · REVANNCHA') && revannchaRole.text.includes('ADMIN · Descripción: Administrador REVANNCHA') && !revannchaRole.text.includes('Estado de los resultados') && !revannchaRole.text.includes('TURNNO'), 'ROLE_USER fixture keeps only the requested application and omits generic result status');
  assert(Boolean(revannchaRole.id) && revannchaRole.id !== turnnoRole.id, 'same-named ADMIN roles keep distinct structured IDs by application');
  const sendsBeforeRevannchaSelection = (await harnessSnapshot()).requests.send;
  await choose('ROLE', 'ADMIN · Descripción: Administrador REVANNCHA');
  const afterRevannchaSelection = await evaluate(`({role:document.querySelector('[data-clipboard-box="ROLE"]')?.textContent.trim(),messages:document.querySelectorAll('.ai-assistant-message').length,boxes:Object.fromEntries([...document.querySelectorAll('[data-clipboard-box]')].map(box=>[box.dataset.clipboardBox,box.textContent.trim()]))})`);
  assert(afterRevannchaSelection.role === 'ADMIN-REVANNCHA', 'same-named role from another application replaces only the Roles box');
  assert(afterRevannchaSelection.messages === revannchaRole.messages && (await harnessSnapshot()).requests.send === sendsBeforeRevannchaSelection, 'selecting the REVANNCHA role preserves the response and sends no request');
  assert(boxTypes.filter(type=>type!=='ROLE').every(type=>afterRevannchaSelection.boxes[type]===boxesBeforeRoleLookup[type]), 'replacing a role leaves the other five entity boxes unchanged');
  checks.push('T035 ROLE_USER fixture preserves application identity for same-named roles');

  if (process.env.SPEC006_VISUAL_PATH) {
    await mkdir(process.env.SPEC006_VISUAL_PATH, { recursive: true });
    await cdp('DOM.enable');
    await cdp('CSS.enable');
    const documentNode = await cdp('DOM.getDocument', { depth: 1 });
    const badgeNode = await cdp('DOM.querySelector', { nodeId: documentNode.root.nodeId, selector: '.entity-card .badge.bg-secondary' });
    platformFonts = badgeNode.nodeId ? await cdp('CSS.getPlatformFontsForNode', { nodeId: badgeNode.nodeId }) : { fonts: [] };
    await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await delay(250);
    const desktopSize = await evaluate(`({width:innerWidth,height:innerHeight,dpr:devicePixelRatio})`);
    assert(desktopSize.width === 1440 && desktopSize.height === 900 && desktopSize.dpr === 1, 'desktop viewport is 1440×900 at scale 100%');
  }
  const measured = await evaluate(`(() => {
    const badge = document.querySelector('.entity-card .badge.bg-secondary');
    const card = document.querySelector('.entity-card');
    const section = document.querySelector('.section-title');
    const chat = document.querySelector('[aria-label="Consulta para el asistente"]');
    const style = badge ? getComputedStyle(badge) : null;
    const box = badge?.getBoundingClientRect();
    return {
      viewport: { width: innerWidth, height: innerHeight, devicePixelRatio },
      badge: style && box ? { className: badge.className, color: style.color, backgroundColor: style.backgroundColor, fontFamily: style.fontFamily, fontWeight: style.fontWeight, fontSize: style.fontSize, lineHeight: style.lineHeight, borderRadius: style.borderRadius, padding: style.padding, verticalAlign: style.verticalAlign, width: box.width, height: box.height } : null,
      badgeText: badge?.textContent?.trim() ?? null,
      badgeFontLoaded: document.fonts.check('12px Inter'),
      declaredFontFaces: [...document.fonts].map(font => ({family:font.family,status:font.status,weight:font.weight})),
      card: card ? (() => { const s=getComputedStyle(card),r=card.getBoundingClientRect(); return {width:r.width,height:r.height,borderColor:s.borderColor,borderRadius:s.borderRadius,backgroundColor:s.backgroundColor}; })() : null,
      sectionTitle: section ? (() => { const s=getComputedStyle(section); return {color:s.color,fontFamily:s.fontFamily,fontWeight:s.fontWeight,fontSize:s.fontSize,lineHeight:s.lineHeight}; })() : null,
      composerPlaceholder: chat ? getComputedStyle(chat,'::placeholder').color : null,
    };
  })()`);
  const visualDir = process.env.SPEC006_VISUAL_PATH;
  if (visualDir) {
    computedPath = path.join(visualDir, 'computed-styles.json');
    const visualEvidence = { ...measured, platformFonts: platformFonts.fonts, requestedViewports: [{width:1440,height:900,scale:1},{width:390,height:844,scale:1}] };
    await writeFile(computedPath, `${JSON.stringify(visualEvidence, null, 2)}\n`, 'utf8');
    const desktopCapture = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    const desktopPath = path.join(visualDir, 'angular-desktop.png');
    await writeFile(desktopPath, Buffer.from(desktopCapture.data, 'base64'));
    screenshotPaths.push(desktopPath);
    const badgeRect = await evaluate(`(() => { const r=document.querySelector('.entity-card .badge.bg-secondary')?.getBoundingClientRect(); return r && {x:r.x,y:r.y,width:r.width,height:r.height}; })()`);
    if (badgeRect) {
      const clip = { x: Math.max(0, badgeRect.x - 12), y: Math.max(0, badgeRect.y - 12), width: badgeRect.width + 24, height: badgeRect.height + 24, scale: 1 };
      const crop = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false, clip });
      const cropPath = path.join(visualDir, 'badge-context.png');
      await writeFile(cropPath, Buffer.from(crop.data, 'base64'));
      screenshotPaths.push(cropPath);
    }
    await cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
    await delay(250);
    const mobileSize = await evaluate(`({width:innerWidth,height:innerHeight,dpr:devicePixelRatio})`);
    assert(mobileSize.width === 390 && mobileSize.height === 844 && mobileSize.dpr === 1, 'mobile viewport is 390×844 at scale 100%');
    const mobileCapture = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    const mobilePath = path.join(visualDir, 'angular-mobile.png');
    await writeFile(mobilePath, Buffer.from(mobileCapture.data, 'base64'));
    screenshotPaths.push(mobilePath);
    await cdp('Emulation.clearDeviceMetricsOverride');
    checks.push('computed style and desktop/mobile render evidence');
  }

  await ask('Lista usuarios sintéticos');
  const homonyms = await evaluate(`(() => { const messages = document.querySelectorAll('.ai-assistant-message'); const last = messages[messages.length - 1]; return last ? [...last.querySelectorAll('[data-selectable-entity="USER"]')].map(e => ({label:e.textContent.trim(), id:e.dataset.entityId})) : []; })()`);
  assert(homonyms.length === 2 && homonyms[0].label !== homonyms[1].label && homonyms[0].id !== homonyms[1].id, 'homonyms retain distinct labels and IDs');
  checks.push('homonym distinction');

  await ask('Busca al usuario vladyhm');
  const clarifyCandidates = await evaluate('(() => { const messages = document.querySelectorAll(".ai-assistant-message"); const last = messages[messages.length - 1]; return last ? [...last.querySelectorAll("[data-selectable-entity=\\"USER\\"]")].map(e => ({label:e.textContent.trim(), id:e.dataset.entityId})) : []; })()');
  assert(clarifyCandidates.length === 2 &&
    clarifyCandidates[0].label === 'vladyhm@gmail.com (Vladyhm)' &&
    clarifyCandidates[1].label === 'vladyhm@hotmail.com (testdeusuario)' &&
    clarifyCandidates[0].id !== clarifyCandidates[1].id,
  'homonym clarification provides two distinct selectable USER references');
  const sendCountAfterClarification = (await harnessSnapshot()).requests.send;
  await choose('USER', 'vladyhm@hotmail.com (testdeusuario)');
  assert(await boxText('USER') === 'vladyhm@hotmail.com' &&
    (await harnessSnapshot()).requests.send === sendCountAfterClarification,
  'selecting a clarified homonym inserts only its email without sending');
  checks.push('homonym clarification exposes selectable users without sending');
  const beforeMessages = await evaluate(`document.querySelectorAll('.ai-msg').length`);
  const draftBeforeInsert = '¿Qué pantallas tiene ';
  await setDraft(draftBeforeInsert, draftBeforeInsert.length);
  await clickBox('APPLICATION');
  const inserted = await evaluate(`({value:document.querySelector('[aria-label="Consulta para el asistente"]').value, messages:document.querySelectorAll('.ai-msg').length})`);
  assert(inserted.value === '¿Qué pantallas tiene HINEBAAPP' && inserted.messages === beforeMessages, 'insertion preserves draft and does not send');
  checks.push('draft insertion at caret without sending');

  const userDraft = '¿Qué usuario es ';
  await setDraft(userDraft, userDraft.length);
  await clickBox('USER');
  const userInserted = await evaluate(`({value:document.querySelector('[aria-label="Consulta para el asistente"]').value, messages:document.querySelectorAll('.ai-msg').length})`);
  assert(userInserted.value === '¿Qué usuario es vladyhm@hotmail.com' && userInserted.messages === beforeMessages, 'clarified user email is inserted without name or submit');
  checks.push('user box and insertion keep email while response keeps original label');

  await cdp('Page.navigate', { url: `${appOrigin}/login` });
  await waitFor(() => evaluate(`location.pathname === '/login'`), 15_000, 'chat exit');
  await cdp('Page.navigate', { url: `${appOrigin}/administracion-accesos` });
  await waitFor(() => evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]') !== null`), 15_000, 'chat reentry');
  assert((await evaluate(`document.querySelectorAll('[data-clipboard-box]').length`)) === 0, 'route exit clears all selections');
  checks.push('clear on chat exit and reentry');

  await ask('Dame las aplicaciones que tenemos');
  await choose('APPLICATION', 'HINEBA');
  await cdp('Page.reload');
  await waitFor(() => evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]') !== null`), 15_000, 'reload');
  assert((await evaluate(`document.querySelectorAll('[data-clipboard-box]').length`)) === 0, 'reload clears selections');
  checks.push('clear on reload');

  await ask('Dame las aplicaciones que tenemos');
  await choose('APPLICATION', 'HINEBA');
  await evaluate(`document.querySelector('[aria-label="Abrir menú de perfil"]').click()`);
  await waitFor(() => evaluate(`[...document.querySelectorAll('[role="menuitem"]')].some(e => e.textContent.includes('Log Out'))`), 5_000, 'profile menu');
  await evaluate(`[...document.querySelectorAll('[role="menuitem"]')].find(e => e.textContent.includes('Log Out')).click()`);
  await waitFor(() => evaluate(`location.pathname === '/login'`), 15_000, 'logout');
  await cdp('Page.navigate', { url: `${appOrigin}/administracion-accesos` });
  await waitFor(() => evaluate(`document.querySelector('[aria-label="Consulta para el asistente"]') !== null`), 15_000, 'chat after logout');
  assert((await evaluate(`document.querySelectorAll('[data-clipboard-box]').length`)) === 0, 'logout clears selections before next chat');
  checks.push('logout returns to login and next chat starts with empty boxes');
  }

  evidence = {
    feature: 'SPEC006 Portapapeles visual del chat',
    runAt: new Date().toISOString(),
    mode,
    applicationUrl: appUrl,
    result: 'PASS',
    browser: browserVersion?.product ?? 'Microsoft Edge headless (isolated profile)',
    externalGoogleFonts: 'blocked',
    service: 'synthetic Angular harness; no Mantarraya/Google/browser profile dependency',
    checks,
    computedPath,
    screenshotPaths,
  };
  evidencePath = process.env.SPEC006_EVIDENCE_PATH ?? path.join(os.tmpdir(), 'SPEC006-angular-smoke.json');
} finally {
  if (process.platform === 'win32') await terminateTree(browser);
  else if (socket?.readyState === WebSocket.OPEN) await cdp('Browser.close').catch(() => {});
  socket?.close();
  if (server && process.platform === 'win32') await terminateTree(server);
  else if (server) server.kill();
  const tempRoot = path.resolve(os.tmpdir());
  const profilePath = path.resolve(profile);
  if (profilePath.startsWith(`${tempRoot}${path.sep}`) && path.basename(profilePath).startsWith('spec006-edge-')) {
    let lastError;
    for (let attempt = 0; attempt < 8; attempt++) {
      try {
        await rm(profilePath, { recursive: true, force: true, maxRetries: 3, retryDelay: 250 });
        lastError = undefined;
        break;
      } catch (error) {
        lastError = error;
        await delay(300);
      }
    }
    if (lastError) throw lastError;
  }
}

if (!evidence || !evidencePath) throw new Error('Runner ended without completing all checks.');
await mkdir(path.dirname(evidencePath), { recursive: true });
await writeFile(evidencePath, `${JSON.stringify(evidence, null, 2)}\n`, 'utf8');
console.log(`PASS ${evidence.checks.length} SPEC006 startup checks`);
console.log(`Evidence: ${evidencePath}`);

async function cdp(method, params = {}) {
  const id = ++commandId;
  const result = new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
  socket.send(JSON.stringify({ id, method, params }));
  return result;
}

async function evaluate(expression) {
  const result = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text ?? 'Browser expression failed');
  return result.result.value;
}

async function waitFor(predicate, timeout, label) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    try {
      const result = await predicate();
      if (result) return result;
    } catch {}
    await delay(200);
  }
  throw new Error(`Timed out waiting for ${label}`);
}

async function ask(question) {
  const count = await evaluate(`document.querySelectorAll('.ai-assistant-message').length`);
  await evaluate(`(() => { const input = document.querySelector('[aria-label="Consulta para el asistente"]'); const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(input, ${JSON.stringify(question)}); input.dispatchEvent(new Event('input', {bubbles:true})); input.form.requestSubmit(); return true; })()`);
  await waitFor(async () => (await evaluate(`document.querySelectorAll('.ai-assistant-message').length`)) > count, 10_000, 'synthetic response');
  await delay(100);
}

async function choose(type, label) {
  const found = await evaluate(`(() => { const item = [...document.querySelectorAll('[data-selectable-entity="${type}"]')].find(e => e.textContent.trim() === ${JSON.stringify(label)}); if (!item) return false; item.click(); return true; })()`);
  assert(found, `selectable ${type} item "${label}" exists`);
}

async function boxText(type) {
  return evaluate(`document.querySelector('[data-clipboard-box="${type}"]')?.textContent.trim() ?? null`);
}

async function harnessSnapshot() {
  return evaluate(`window.__SPEC006_HARNESS__?.getSnapshot() ?? null`);
}

async function openHistory(title) {
  const opened = await evaluate(`(() => { const item=[...document.querySelectorAll('.ai-history-card [role="listitem"]')].find(e=>e.textContent.includes(${JSON.stringify(title)})); if (!item) return false; item.click(); return true; })()`);
  assert(opened, `synthetic history item "${title}" exists`);
  await waitFor(() => evaluate(`!document.querySelector('.ai-history-card [role="status"]')`), 5_000, 'history loaded');
  await waitFor(() => evaluate(`document.querySelector('.ai-assistant-message') !== null || document.querySelector('[role="alert"]') !== null`), 5_000, 'history detail or error');
}

async function clickBox(type) {
  const found = await evaluate(`(() => { const box = document.querySelector('[data-clipboard-box="${type}"]'); if (!box) return false; box.click(); return true; })()`);
  assert(found, `${type} clipboard box exists`);
}

async function setDraft(value, caret) {
  await evaluate(`(() => { const input = document.querySelector('[aria-label="Consulta para el asistente"]'); const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(input, ${JSON.stringify(value)}); input.dispatchEvent(new Event('input', {bubbles:true})); input.focus(); input.setSelectionRange(${caret}, ${caret}); input.dispatchEvent(new Event('select', {bubbles:true})); return true; })()`);
}

function assert(condition, message) {
  if (!condition) throw new Error(`FAIL ${message}`);
}

function freePort() {
  return new Promise((resolve, reject) => {
    const listener = net.createServer();
    listener.once('error', reject);
    listener.listen(0, '127.0.0.1', () => {
      const address = listener.address();
      listener.close(() => resolve(address.port));
    });
  });
}

async function terminateTree(child) {
  if (!child?.pid) return;
  if (process.platform === 'win32') {
    await new Promise((resolve) => {
      const cleanup = spawn('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
      cleanup.once('exit', resolve);
      cleanup.once('error', resolve);
    });
  } else {
    child.kill();
  }
  if (child.exitCode !== null || child.signalCode !== null) return;
  await Promise.race([
    new Promise((resolve) => child.once('exit', resolve)),
    delay(10_000),
  ]);
  if (child.exitCode === null && child.signalCode === null) child.kill();
}
