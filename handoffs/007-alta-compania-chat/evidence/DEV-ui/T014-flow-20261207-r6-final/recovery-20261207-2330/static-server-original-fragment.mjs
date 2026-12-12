async function serveExisting() {
  const nonce = randomUUID();
  const counters = { businessRequestsBlocked: 0, observationsReceived: 0 };
  const browserReport = { ...manifest, mode: 'BROWSER_OBSERVATION', browserExecuted: false, layouts: [], native: [], counters };
  const server = createServer(async (request, response) => {
    const url = new URL(request.url ?? '/', 'http://127.0.0.1');
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('Content-Security-Policy', `default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'${options.flow ? ' https://fonts.googleapis.com' : ''}; font-src 'self' data:${options.flow ? ' https://fonts.gstatic.com' : ''}; img-src 'self' data:; connect-src 'self'; frame-src 'self'; frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'`);
    if (/^\/(api|auth|RAG-MarVirtual)(\/|$)/i.test(url.pathname)) {
      counters.businessRequestsBlocked += 1;
      response.writeHead(403, { 'Content-Type': 'application/json' }); response.end('{"error":"SPEC007_MOCK_ONLY"}'); return;
    }
    if (request.method === 'POST' && url.pathname === '/__spec007/observations') {
      try {
        const chunks = []; let size = 0;
        for await (const chunk of request) { size += chunk.length; if (size > 1_000_000) throw new Error('Observación demasiado grande'); chunks.push(chunk); }
        const observation = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        if (observation.nonce !== nonce || !['layouts', 'native'].includes(observation.kind)) throw new Error('Observación no corresponde al run propio');
        counters.observationsReceived += 1;
        browserReport.browserExecuted = true;
        browserReport[observation.kind].push(observation.data);
        browserReport.result = counters.businessRequestsBlocked > 0 || browserReport.layouts.some((layout) => layout.cases?.some((entry) => entry.status === 'FAIL')) || browserReport.native.some((entry) => entry.status === 'FAIL') ? 'FAIL' : 'PARTIAL';
        await saveJson('browser-observations.json', browserReport);
        response.writeHead(200, { 'Content-Type': 'application/json' }); response.end('{"recorded":true}');
      } catch { response.writeHead(400); response.end('Observación inválida; no se registran detalles privados.'); }
      return;
    }
    if (!['GET', 'HEAD'].includes(request.method)) { response.writeHead(405); response.end(); return; }
    if (url.pathname === '/' || url.pathname === '/__spec007/runner') {
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      response.end(runnerHtml(nonce)); return;
    }
    try {
      const decoded = decodeURIComponent(url.pathname);
      const target = path.resolve(browserRoot, '.' + decoded);
      if (!target.startsWith(browserRoot + path.sep)) throw new Error('Ruta fuera del build');
      let file = target;
      try { if (!(await stat(file)).isFile()) file = path.join(browserRoot, 'index.html'); }
      catch { if (path.extname(decoded)) throw new Error('Recurso no disponible'); file = path.join(browserRoot, 'index.html'); }
      const content = await readFile(file);
      response.writeHead(200, { 'Content-Type': mime(file) });
      response.end(request.method === 'HEAD' ? undefined : content);
    } catch { response.writeHead(404); response.end('Recurso no disponible.'); }
  });
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(options.port, '127.0.0.1', resolve); });
  const url = `http://127.0.0.1:${server.address().port}/__spec007/runner`;
  await saveJson('server.json', { runId, processId: process.pid, url, evidenceDirectory: path.relative(workspace, output), browserOpened: false, proxy: false });
  console.log(`T014 mock estático para @Browser: ${url}`);
  console.log('Sin login. Acreditar perfil aislado antes de observar. Capturas/Inter/foco/T002/QA no certificados por el runner.');
  const stop = async () => { await saveJson('browser-observations.json', browserReport); await verifyPreserved(); server.close(); };
  process.once('SIGINT', stop); process.once('SIGTERM', stop);
}

function runnerHtml(nonce) {
  return `<!doctype html><html lang="es"><meta charset="utf-8"><title>T014 · UI aislada SPEC007</title>
  <style>body{font:14px system-ui;margin:16px}button{margin:4px;padding:8px}iframe{display:block;border:1px solid #888;margin-top:12px}pre{white-space:pre-wrap}#stage{overflow:auto;max-width:100%}</style>
  <h1>T014 · Herramienta de prueba aislada</h1>
  <p>Solo mocks. Abrir desde @Browser aislado; no introducir cuentas. No es QA ni comparación visual aprobada. Las fuentes externas están bloqueadas.</p>
  <button id="automatic">Ejecutar observaciones DOM en ambos tamaños</button>
  <div id="native-controls"></div><p id="status" role="status">Preparado, sin pruebas ejecutadas.</p>
  <div id="stage"><iframe id="application" title="Faro mock aislado" width="1440" height="900"></iframe></div>
  <pre id="results"></pre><script>(${browserScenario.toString()})(${JSON.stringify(nonce)});</script></html>`;
}

function browserScenario(nonce) {
  const iframe = document.getElementById('application');
  const output = document.getElementById('results');
  const status = document.getElementById('status');
  const viewports = [{ width: 1440, height: 900 }, { width: 390, height: 844 }];
  const command = 'Dar de alta una compañía';
  const notice = 'Tienes un borrador. Vacía el campo si deseas preparar “Dar de alta una compañía”';
  let serial = 0; let pendingNative = null;
  const shown = [];
  const documentInFrame = () => iframe.contentDocument;
  const input = () => documentInFrame().querySelector('[aria-label="Consulta para el asistente"]');
  const company = () => documentInFrame().querySelector('button[aria-label="Dar de alta una compañía"]');
  const settle = () => new Promise((resolve) => iframe.contentWindow.requestAnimationFrame(() => iframe.contentWindow.requestAnimationFrame(resolve)));
  const snapshot = () => ({
    draft: input().value,
    focusOnInput: documentInFrame().activeElement === input(),
    notice: [...documentInFrame().querySelectorAll('.card-footer [role="status"]')].map((item) => item.textContent.trim()).join('\n'),
    messages: documentInFrame().querySelectorAll('.ai-msg').length,
    requests: { ...iframe.contentWindow.__SPEC006_HARNESS__.getSnapshot().requests },
    resources: iframe.contentWindow.performance.getEntriesByType('resource').length,
  });
  const unchanged = (before, after) => JSON.stringify(before.requests) === JSON.stringify(after.requests) && before.messages === after.messages && before.resources === after.resources;
  const safe = (value) => ({ ...value, draft: value.draft.length > 120 ? `<borrador sintético de ${value.draft.length} UTF-16>` : value.draft });
  const setDraft = async (value) => {
    const field = input(); const win = iframe.contentWindow;
    Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, 'value').set.call(field, value);
    field.dispatchEvent(new win.Event('input', { bubbles: true }));
    await settle();
  };
  async function publish(kind, data) {
    shown.push({ kind, data }); output.textContent = JSON.stringify(shown, null, 2);
    await fetch('/__spec007/observations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nonce, kind, data }) });
  }
  async function load(viewport) {
    pendingNative = null;
    iframe.width = String(viewport.width); iframe.height = String(viewport.height);
    const probe = String(++serial);
    iframe.src = `/administracion-accesos?spec007Probe=${probe}`;
    const deadline = Date.now() + 20_000;
    while (Date.now() < deadline) {
      try {
        const loadedProbe = new URL(iframe.contentWindow.location.href).searchParams.get('spec007Probe');
        if (loadedProbe === probe && iframe.contentWindow.__SPEC006_HARNESS__?.getSnapshot && input() && company()) break;
      } catch {}
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    if (new URL(iframe.contentWindow.location.href).searchParams.get('spec007Probe') !== probe || !input() || !company() || !iframe.contentWindow.__SPEC006_HARNESS__) throw new Error('No se acredita la navegación nueva al harness sintético; no se continúa.');
    await documentInFrame().fonts.ready;
    while ([...documentInFrame().images].some((image) => !image.complete) && Date.now() < deadline) await new Promise((resolve) => setTimeout(resolve, 50));
    if ([...documentInFrame().images].some((image) => !image.complete)) throw new Error('Recursos de imagen iniciales todavía pendientes; no atribuir su tráfico al clic.');
    await settle();
    if (iframe.contentWindow.innerWidth !== viewport.width || iframe.contentWindow.innerHeight !== viewport.height) throw new Error('Viewport de iframe no coincide.');
  }
  function computed() {
    const win = iframe.contentWindow;
    return [...documentInFrame().querySelectorAll('.entity-card')].map((card, index) => {
      const box = card.querySelector('.entity-icon'); const css = win.getComputedStyle(box); const rect = box.getBoundingClientRect();
      const plus = box.querySelector('.ti-plus'); const main = box.querySelector('i');
      const plusRect = plus?.getBoundingClientRect(); const mainRect = main?.getBoundingClientRect();
      return {
        index, title: card.querySelector('h3')?.textContent.trim(), classes: box.className,
        tag: box.tagName, label: box.getAttribute('aria-label'), width: rect.width, height: rect.height,
        color: css.color, background: css.backgroundColor, border: css.borderTopColor,
        fontFamily: css.fontFamily, fontSize: css.fontSize, fontWeight: css.fontWeight,
        outlineStyle: css.outlineStyle, outlineWidth: css.outlineWidth, outlineColor: css.outlineColor,
        plusCount: box.querySelectorAll('.ti-plus').length,
        plusInside: !!plusRect && plusRect.left >= rect.left && plusRect.right <= rect.right && plusRect.top >= rect.top && plusRect.bottom <= rect.bottom,
        plusBelow: !!plusRect && !!mainRect && plusRect.top >= mainRect.bottom - 1,
        focusVisible: box.matches(':focus-visible'),
      };
    });
  }
  async function automatic(viewport) {
    await load(viewport); const cases = []; const observed = computed();
    const check = (id, condition, detail, before, after) => cases.push({ id, status: condition ? 'PASS' : 'FAIL', detail, before: before && safe(before), after: after && safe(after) });
    const cards = [...documentInFrame().querySelectorAll('.entity-card')];
    const geometry = observed.slice(0, 5).every((box) => box.width === 32 && box.height === 32 && box.background === 'rgb(236, 253, 245)' && box.border === 'rgb(167, 243, 208)' && box.color === 'rgb(4, 120, 87)' && box.plusCount === 1 && box.plusInside && box.plusBelow);
    const labels = cards[0].querySelector('p')?.textContent.trim() === 'Alta desde el chat' && documentInFrame().querySelector('.badge-soft-success')?.textContent.includes('Consultas y alta de compañías · Sin cambios automáticos');
    cases.push({ id: 'AC-007-01', status: geometry && labels ? 'PARTIAL' : 'FAIL', detail: 'Computed/geometría registrados; sin comparación aprobada, fuente renderizada o foco visual certificado. No T002 PASS.', observed });
    let before = snapshot(); company().click(); await settle(); let after = snapshot();
    check('AC-007-03-DOM', after.draft === command && after.focusOnInput && unchanged(before, after), 'Click programático: comando/foco/cero solicitudes; no acredita ratón/teclado nativo.', before, after);
    before = snapshot(); company().click(); await settle(); after = snapshot();
    check('AC-007-04-REPEAT', after.draft === command && after.focusOnInput && unchanged(before, after), 'Comando idéntico no se duplica.', before, after);
    for (const draft of ['Borrador sintético T014 intacto', 'x'.repeat(2000)]) {
      await setDraft(draft); before = snapshot(); company().click(); await settle(); after = snapshot();
      check(`AC-007-04-DRAFT-${draft.length}`, after.draft === draft && after.notice === notice && after.focusOnInput && unchanged(before, after), 'Borrador íntegro y aviso, incluidos 2000 UTF-16.', before, after);
    }
    await setDraft(''); before = snapshot(); company().click(); await settle(); after = snapshot();
    check('AC-007-04-CLEAR', after.draft === command && unchanged(before, after), 'Vaciado voluntario permite preparar de nuevo.', before, after);
    await setDraft(''); before = snapshot();
    const inactive = cards.slice(1, 5).map((card) => card.querySelector('.entity-icon'));
    const inactiveMarkup = inactive.every((box) => box.tagName === 'SPAN' && box.getAttribute('aria-hidden') === 'true' && box.tabIndex < 0 && !box.hasAttribute('role'));
    for (const box of inactive) box.click(); await settle(); after = snapshot();
    check('AC-007-05-UI', inactiveMarkup && documentInFrame().querySelectorAll('.entity-card button').length === 1 && after.draft === '' && unchanged(before, after) && observed[5].plusCount === 0, 'Solo COMPANY es acción; cuatro reservas decorativas, DEVICE sin plus. AC05-API no ejecutado.', before, after);
    cases.push({ id: 'AC-007-03-NATIVE', status: 'BLOCKED', detail: 'Usar controles de ratón/Enter/Espacio con @Browser; eventos sintéticos no acreditan activación nativa.' });
    return { viewport, browser: navigator.userAgent, channelAttestation: 'PENDIENTE: el runner no certifica @Browser/perfil aislado', fontAttestation: 'NO_COMPROBADA; fuentes externas bloqueadas', actionMode: 'DOM_PROGRAMMATIC', cases };
  }
  document.getElementById('automatic').onclick = async () => {
    status.textContent = 'Ejecutando únicamente observaciones DOM mock…';
    try { for (const viewport of viewports) await publish('layouts', await automatic(viewport)); status.textContent = 'Observaciones guardadas. Faltan interacciones nativas, comparación/fuente y acuse @Browser.'; }
    catch (error) { status.textContent = String(error.message); await publish('layouts', { cases: [{ id: 'ISOLATION_OR_EXECUTION', status: 'FAIL', detail: String(error.message) }] }); }
  };
  for (const viewport of viewports) for (const key of ['Ratón', 'Enter', 'Espacio']) {
    const button = document.createElement('button'); button.textContent = `Preparar ${key} ${viewport.width}×${viewport.height}`;
    button.onclick = async () => {
      try {
        await load(viewport); await setDraft('');
        const target = company(); const doc = documentInFrame();
        pendingNative = { viewport, key, before: snapshot(), keyObserved: key === 'Ratón', recorded: false };
        doc.addEventListener('keydown', (event) => {
          if (!pendingNative || event.target !== target || !event.isTrusted) return;
          if ((key === 'Enter' && event.key === 'Enter') || (key === 'Espacio' && event.key === ' ')) {
            pendingNative.keyObserved = true;
            pendingNative.computedBeforeActivation = computed();
          }
        }, true);
        target.addEventListener('click', async (event) => {
          const pending = pendingNative;
          if (!pending || pending.recorded || !event.isTrusted || !pending.keyObserved) return;
          if (pending.key === 'Ratón' && (event.detail === 0 || (event.pointerType && event.pointerType !== 'mouse'))) return;
          if (pending.key !== 'Ratón' && event.detail !== 0) return;
          pending.recorded = true; await settle(); const after = snapshot();
          const passed = after.draft === command && after.focusOnInput && unchanged(pending.before, after);
          await publish('native', { viewport, key, trusted: true, status: passed ? 'PASS' : 'FAIL', before: safe(pending.before), after: safe(after), computedBeforeActivation: pending.computedBeforeActivation ?? null, computed: computed(), screenshot: 'PENDIENTE de herramienta @Browser', qa: 'NO_ES_QA_TESTER' });
          status.textContent = `${key} nativo registrado; no acredita comparación visual ni fuente.`;
        });
        target.focus(); target.scrollIntoView({ block: 'center', inline: 'center' });
        status.textContent = key === 'Ratón' ? 'Desde @Browser, pulsar el botón Compañías del iframe.' : `Desde @Browser, pulsar ${key} con el botón Compañías del iframe enfocado.`;
      } catch (error) { status.textContent = String(error.message); }
    };
    document.getElementById('native-controls').append(button);
  }
}

function parseArguments(args) {
  const result = { serve: false, port: 0, flow: false };
  for (let index = 0; index < args.length; index++) {
    if (args[index] === '--prepare') continue;
    if (args[index] === '--serve') { result.serve = true; continue; }
    if (args[index] === '--flow') { result.flow = true; continue; }
    if (args[index] === '--evidence-dir' && args[index + 1]) { result.output = args[++index]; continue; }
    if (args[index] === '--port' && args[index + 1]) {
      result.port = Number(args[++index]);
      if (!Number.isInteger(result.port) || result.port < 0 || result.port > 65535) throw new Error('Puerto inválido.');
      continue;
    }
    throw new Error('Argumento no admitido; usar --prepare o --serve, --flow opcional, --evidence-dir y --port.');
  }
  return result;
}
async function hashFile(file) { return createHash('sha256').update(await readFile(file)).digest('hex').toUpperCase(); }
async function saveJson(name, value) { await writeFile(path.join(output, name), JSON.stringify(value, null, 2) + '\n', 'utf8'); }
async function verifyPreserved() {
  for (const [file, expected] of Object.entries(baseline)) if (await hashFile(path.join(appDir, file)) !== expected) throw new Error(`Fuente preservada cambió: ${file}`);
}
async function verifyCandidate() {
  for (const [file, expected] of Object.entries(sources)) if (await hashFile(path.join(appDir, file)) !== expected) throw new Error(`La candidata fuente cambió antes/durante el build: ${file}`);
}
function mime(file) {
  return ({ '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.mjs': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff': 'font/woff', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon' })[path.extname(file)] ?? 'application/octet-stream';
}

await serveExisting();
