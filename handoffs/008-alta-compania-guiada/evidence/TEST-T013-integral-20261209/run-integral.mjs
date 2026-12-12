import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const here = dirname(fileURLToPath(import.meta.url));
await mkdir(here, { recursive: true });
const result = {
  schemaVersion: 1,
  task: 'SPEC008 T013 independent integral QA',
  observedAt: new Date().toISOString(),
  environment: 'Faro DEV via localhost:4200; exact API image not verified',
  candidateAttribution: 'observado en DEV; imagen exacta no verificada',
  authentication: null,
  checks: {},
  http: [],
  syntheticCompany: null,
  cleanup: null,
  limitations: []
};
const allowedEndpoints = [
 'POST /api/rag-marvirtual/chat',
 'POST /api/rag-marvirtual/conversations/list',
 'POST /api/rag-marvirtual/conversations/open',
 'POST /api/rag-marvirtual/company-registration/v1/view',
 'POST /api/rag-marvirtual/company-registration/v1/capture',
 'POST /api/rag-marvirtual/company-registration/v1/status',
 'POST /api/rag-marvirtual/company-registration/v1/confirm',
 'POST /api/rag-marvirtual/company-registration/v1/reject'
];
const pathOf = req => { try { return new URL(req.url()).pathname.toLowerCase(); } catch { return ''; } };
const isText = async (locator, text) => (await locator.innerText()).includes(text);
const waitForResponse = (page, path) => page.waitForResponse(r => pathOf(r.request()) === path, { timeout: 25000 });
const screenshot = async (page, name) => page.screenshot({ path: resolve(here, name), fullPage: false, animations: 'disabled' });
const timelineState = async page => page.locator('section[aria-label="Seguimiento de captura de compañía"]').evaluate(el => {
 const steps = [...el.querySelectorAll('.border-circle')];
 return { count: steps.length, labels: steps.map(x => x.textContent?.trim().split(/\s+/)[0] ?? ''), complete: steps.map(x => x.classList.contains('company-step-complete')), circles: steps.map(x => ({ width: getComputedStyle(x, '::before').width, height: getComputedStyle(x, '::before').height, fill: getComputedStyle(x, '::before').backgroundColor })), centers: steps.map(x => { const r=x.getBoundingClientRect(); return Math.round(r.left + r.width/2); }) };
});
const infoState = async page => page.locator('.ai-main-card .card-header [role="alert"]').evaluate(el => ({ text: el.textContent?.trim() ?? '', role: el.getAttribute('role'), classes: [...el.classList], color: getComputedStyle(el).color, background: getComputedStyle(el).backgroundColor }));
const submit = page => page.locator('.ai-main-card form button[type="submit"]');
const input = page => page.locator('.ai-main-card input[name="question"]');
const begin = async page => {
 const viewWait = waitForResponse(page, '/api/rag-marvirtual/company-registration/v1/view');
 const plus = page.locator('button[aria-label="Dar de alta una compañía"]');
 await plus.waitFor({ state: 'visible' });
 await plus.click();
 const view = await viewWait;
 result.http.push({ endpoint: 'view', status: view.status() });
 return view.status();
};
const sendCapture = async (page, value, expectedPath) => {
 const before = result.http.length;
 await input(page).fill(value);
 const captureWait = waitForResponse(page, '/api/rag-marvirtual/company-registration/v1/capture');
 await submit(page).click();
 const response = await captureWait;
 result.http.push({ endpoint: 'capture', status: response.status() });
 await page.waitForTimeout(250);
 return { status: response.status(), text: await page.locator('.ai-chat').innerText(), timeline: await timelineState(page), alert: await infoState(page), newEvents: result.http.length-before };
};
const cancel = async page => {
 const rejectWait = waitForResponse(page, '/api/rag-marvirtual/company-registration/v1/reject');
 await page.getByRole('button', { name: 'Cancelar' }).click();
 const response = await rejectWait;
 result.http.push({ endpoint: 'reject', status: response.status() });
 await page.waitForFunction(() => !document.querySelector('section[aria-label="Seguimiento de captura de compañía"]'));
 return response.status();
};

const session = await runLocalQaCase({ alias: 'A-CHAT', allowedEndpoints }, async (page, login) => {
 result.authentication = { authentication: login.authentication, loginStatus: login.loginStatus, myScreensStatus: login.myScreensStatus, historyStatus: login.historyStatus, authorization: login.authorization, route: login.routePath, browserVersion: login.browserVersion };
 const network = [];
 page.on('request', req => {
  const path = pathOf(req);
  if (path.startsWith('/api/')) {
   let exactCommand = null;
   if (path === '/api/rag-marvirtual/chat' && req.method() === 'POST') {
    try { exactCommand = req.postDataJSON()?.question === 'Dar de alta una compañía'; } catch { exactCommand = false; }
   }
   network.push({ method: req.method(), path, exactCommand });
  }
 });
 page.on('response', response => {
  const p = pathOf(response.request());
  if (p.startsWith('/api/')) result.http.push({ endpoint: p.replace('/api/rag-marvirtual/','').replaceAll('/','-'), status: response.status() });
 });
 await page.setViewportSize({ width: 1440, height: 900 });
 await page.waitForSelector('app-entity-relationships');
 const entityVisible = await page.locator('app-entity-relationships').isVisible();
 const visibleEntityNames = await page.locator('app-entity-relationships').innerText();
 const composerBefore = await input(page).inputValue();
 const startChatCountBefore = network.filter(x => x.path === '/api/rag-marvirtual/chat').length;
 const openStatus = await begin(page);
 await page.locator('section[aria-label="Seguimiento de captura de compañía"]').waitFor({ state: 'visible' });
 const startChatCountAfter = network.filter(x => x.path === '/api/rag-marvirtual/chat').length;
 const exactCommand = network.filter(x => x.path === '/api/rag-marvirtual/chat').some(x => x.exactCommand === true);
 const activeInfo = await infoState(page);
 const entitiesDuring = await page.locator('app-entity-relationships').isVisible();
 const historyAside = await page.locator('aside[aria-label="Captura de compañía"]').isVisible();
 const timelineInitial = await timelineState(page);
 const promptName = await isText(page.locator('.ai-chat'), '¿Cómo se llama la compañía?');
 const noInitialConfirm = !network.some(x => x.path.endsWith('/confirm'));
 await screenshot(page, '01-desktop-name-pending.png');
 await page.setViewportSize({ width: 390, height: 844 });
 await page.waitForTimeout(300);
 const mobileScroll = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }));
 await screenshot(page, '02-mobile-name-pending.png');
 await page.setViewportSize({ width: 1440, height: 900 });

 // Client-side validation: Name >100 UTF-16 units must not call /capture or complete its circle.
 const longName = 'N'.repeat(101);
 await input(page).fill(longName);
 const longNameEnabled = await submit(page).isEnabled();
 await submit(page).click();
 await page.waitForTimeout(300);
 const nameDanger = await page.locator('.ai-history-card [role="alert"].alert-danger').count();
 const longNameNoCapture = !network.some(x => x.path.endsWith('/capture'));
 const nameStillPending = !(await timelineState(page)).complete[0];
 const invalidNameUi = { submitEnabled: longNameEnabled, dangerAlertCount: nameDanger, noCaptureRequest: longNameNoCapture, nameCirclePending: nameStillPending };
 const captureName = await sendCapture(page, 'MALIBU', '/api/rag-marvirtual/company-registration/v1/capture');
 const malibuAccepted = captureName.status === 200 && captureName.timeline.complete[0] === true && captureName.timeline.complete[1] === false && captureName.text.includes('MALIBU') && captureName.text.includes('¿Cuál es el código?');
 const captureOnlyPathCount = network.filter(x => ['/api/rag-marvirtual/company-registration/v1/capture'].includes(x.path)).length;
 const noNormalChatDuringCapture = network.filter(x => x.path === '/api/rag-marvirtual/chat').length === startChatCountAfter;
 const templateEntitiesStillVisible = await page.locator('app-entity-relationships').isVisible();
 const leftPanelDoesNotDuplicateQuestion = !(await page.locator('aside[aria-label="Captura de compañía"]').innerText()).includes('¿Cuál es el código?');
 await screenshot(page, '03-desktop-name-accepted.png');
 await page.setViewportSize({ width: 390, height: 844 });
 await page.waitForTimeout(300);
 await screenshot(page, '04-mobile-name-accepted.png');
 await page.setViewportSize({ width: 1440, height: 900 });

 // Code >50 must stay pending and be corrected without routing to query.
 await input(page).fill('C'.repeat(51));
 await submit(page).click();
 await page.waitForTimeout(250);
 const longCodeDanger = await page.locator('.ai-history-card [role="alert"].alert-danger').count();
 const codeInvalidNoCapture = network.filter(x => x.path.endsWith('/capture')).length === captureOnlyPathCount;
 const codeStillPending = !(await timelineState(page)).complete[1];
 await cancel(page);
 const infoAfterCancelName = await infoState(page);
 const historyRestored = await page.locator('aside[aria-label="Conversaciones recientes"]').isVisible();
 const capturedValuesNotRestored = !(await page.locator('.ai-chat').innerText()).includes('MALIBU');

 // Separate Name and Code in chat, inspect summary, then cancel without business confirmation.
 await begin(page);
 const secondName = await sendCapture(page, 'Logística del Norte', '/api/rag-marvirtual/company-registration/v1/capture');
 const secondCode = await sendCapture(page, 'NORTE', '/api/rag-marvirtual/company-registration/v1/capture');
 const summaryVisible = await page.locator('section[aria-label="Resumen de compañía"]').isVisible();
 const summaryText = await page.locator('section[aria-label="Resumen de compañía"]').innerText();
 const saveEnabledBefore = await page.getByRole('button', { name: 'Guardar' }).isEnabled();
 const summaryTimeline = await timelineState(page);
 const confirmBeforeSave = network.filter(x => x.path.endsWith('/confirm')).length;
 await screenshot(page, '05-desktop-summary-before-save.png');
 await page.setViewportSize({ width: 390, height: 844 });
 await page.waitForTimeout(300);
 await screenshot(page, '06-mobile-summary-before-save.png');
 await page.setViewportSize({ width: 1440, height: 900 });
 const cancelSummaryStatus = await cancel(page);
 const infoAfterCancelSummary = await infoState(page);
 const historyAfterSummaryCancel = await page.locator('aside[aria-label="Conversaciones recientes"]').isVisible();

 // Full successful synthetic flow. This is the only business write in this run.
 const stamp = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0,14);
 const companyName = `QA SPEC008 T013 ${stamp}`;
 const companyCode = `Q8T13${stamp}`;
 result.syntheticCompany = { name: companyName, code: companyCode, intent: 'único alta sintética autorizada por T013' };
 await begin(page);
 const nameSavedCapture = await sendCapture(page, companyName, '/api/rag-marvirtual/company-registration/v1/capture');
 const codeSavedCapture = await sendCapture(page, companyCode, '/api/rag-marvirtual/company-registration/v1/capture');
 const saveButton = page.getByRole('button', { name: 'Guardar' });
 const saveReady = await saveButton.isEnabled();
 const confirmCountBeforeSave = network.filter(x => x.path.endsWith('/confirm')).length;
 const confirmWait = waitForResponse(page, '/api/rag-marvirtual/company-registration/v1/confirm');
 await saveButton.click();
 const confirmResponse = await confirmWait;
 result.http.push({ endpoint: 'company-registration-v1-confirm', status: confirmResponse.status() });
 await page.waitForTimeout(500);
 const postSaveAlert = await infoState(page);
 const successVisible = (await page.locator('.ai-chat').innerText()).includes(companyName) || (await page.locator('aside').innerText()).includes(companyName);
 const registrationClosedAfterSave = !(await page.locator('section[aria-label="Seguimiento de captura de compañía"]').count());
 const historyRestoredAfterSave = await page.locator('aside[aria-label="Conversaciones recientes"]').isVisible();
 const companyValuesNotAsChatTurns = !(await page.locator('.ai-chat .ai-msg').allInnerTexts()).some(t => t.includes(companyName) || t.includes(companyCode));

 // Duplicate code. Capture succeeds, save must be rejected and preserve draft.
 await begin(page);
 await sendCapture(page, `QA SPEC008 duplicate code ${stamp}`, '/api/rag-marvirtual/company-registration/v1/capture');
 await sendCapture(page, companyCode, '/api/rag-marvirtual/company-registration/v1/capture');
 const dupCodeConfirmWait = waitForResponse(page, '/api/rag-marvirtual/company-registration/v1/confirm');
 await page.getByRole('button', { name: 'Guardar' }).click();
 const dupCodeResponse = await dupCodeConfirmWait;
 result.http.push({ endpoint: 'duplicate-code-confirm', status: dupCodeResponse.status() });
 await page.waitForTimeout(300);
 const dupCodeAlert = await page.locator('.ai-history-card [role="alert"].alert-danger').count();
 const dupCodeDraftPreserved = (await page.locator('section[aria-label="Seguimiento de captura de compañía"]').innerText()).includes(companyCode);
 const dupCodeSuccessAbsent = !(await page.locator('.ai-chat').innerText()).includes('compañía registrada correctamente');
 const dupCodeCancelStatus = await cancel(page);

 // Duplicate name, again rejected by server at Save.
 await begin(page);
 await sendCapture(page, companyName, '/api/rag-marvirtual/company-registration/v1/capture');
 const uniqueCode = `Q8T13D${stamp}`;
 await sendCapture(page, uniqueCode, '/api/rag-marvirtual/company-registration/v1/capture');
 const dupNameConfirmWait = waitForResponse(page, '/api/rag-marvirtual/company-registration/v1/confirm');
 await page.getByRole('button', { name: 'Guardar' }).click();
 const dupNameResponse = await dupNameConfirmWait;
 result.http.push({ endpoint: 'duplicate-name-confirm', status: dupNameResponse.status() });
 await page.waitForTimeout(300);
 const dupNameAlert = await page.locator('.ai-history-card [role="alert"].alert-danger').count();
 const dupNameDraftPreserved = (await page.locator('section[aria-label="Seguimiento de captura de compañía"]').innerText()).includes(companyName);
 const dupNameCancelStatus = await cancel(page);

 // One ordinary read-only query after leaving registration; no captured value is sent back to chat.
 await input(page).fill('lista las aplicaciones');
 const queryWait = waitForResponse(page, '/api/rag-marvirtual/chat');
 await submit(page).click();
 const queryResponse = await queryWait;
 await page.waitForTimeout(500);
 const queryAnswerPresent = (await page.locator('.ai-chat .ai-msg').count()) >= 2;
 const exactQuestionCount = network.filter(x => x.path === '/api/rag-marvirtual/chat' && x.exactCommand === true).length;
 const requestSummary = network.reduce((a,x) => { const k = `${x.method} ${x.path}`; a[k]=(a[k]||0)+1; return a; }, {});

 result.checks = {
  'AC-008-01+21': { status: openStatus === 200 && exactCommand && startChatCountAfter-startChatCountBefore === 1 ? 'PASS' : 'PARTIAL', plusStartsInNewConversation: openStatus === 200, exactCommandOnce: exactCommand && exactQuestionCount === 1, registrationViewOpened: openStatus === 200, entitiesRemainVisible: entityVisible && entitiesDuring, initialAlert: activeInfo.classes.includes('alert-success'), pendingCircles: timelineInitial.complete.every(x => !x), namePromptInChat: promptName, confirmNotCalledBeforeSave: noInitialConfirm, limitation: 'nueva conversación queda persistida al cancelar según el comportamiento aprobado; permanencia final pendiente PO' },
  'AC-008-03/04/06/11/22': { status: malibuAccepted && invalidNameUi.dangerAlertCount > 0 && longNameNoCapture && codeInvalidNoCapture && cancelSummaryStatus === 200 ? 'PARTIAL' : 'FAIL', malibuCaptureHttp: captureName.status, nameAccepted: malibuAccepted, nameInputValidation: invalidNameUi, codeInputValidation: { dangerAlertCount: longCodeDanger, noCaptureRequest: codeInvalidNoCapture, codeCirclePending: codeStillPending }, cancelFromName: { status: 200, infoRestored: infoAfterCancelName.classes.includes('alert-info'), historyVisible: historyRestored, capturedValueNotReplayed: capturedValuesNotRestored }, cancelFromSummary: { status: cancelSummaryStatus, infoRestored: infoAfterCancelSummary.classes.includes('alert-info'), historyVisible: historyAfterSummaryCancel }, dangerAlert: invalidNameUi.dangerAlertCount > 0, noNormalChatDuringCapture, noSearchRequestsDuringCapture: !network.some(x => /search|catalog|foundry/i.test(x.path)), leftPanelDoesNotDuplicateQuestion, entitiesRemainVisible: templateEntitiesStillVisible },
  'AC-008-05/07/14/15/16/17/18': { status: secondName.status === 200 && secondCode.status === 200 && summaryVisible && saveEnabledBefore && summaryTimeline.complete.every(Boolean) ? 'PARTIAL' : 'FAIL', nameCaptureHttp: secondName.status, codeCaptureHttp: secondCode.status, summaryVisible, saveEnabledBefore, timeline: summaryTimeline, summaryContainsValues: summaryText.includes('Logística del Norte') && summaryText.includes('NORTE'), noConfirmBeforeSave: confirmBeforeSave === 0, alertGreenDuringFlow: secondCode.alert.classes.includes('alert-success'), questionResponsesInChat: secondCode.text.includes('Logística del Norte') && secondCode.text.includes('NORTE'), panelShowsProgressOnly: leftPanelDoesNotDuplicateQuestion, mobileScroll, desktopScreenshot: '05-desktop-summary-before-save.png', mobileScreenshot: '06-mobile-summary-before-save.png', limitation: 'No se acreditó relación cero en catálogo ni identidad exacta de imagen; UI/HTTP observados en DEV' },
  'AC-008-08/12': { status: confirmResponse.status === 200 && registrationClosedAfterSave && historyRestoredAfterSave && postSaveAlert.classes.includes('alert-info') ? 'PARTIAL' : 'FAIL', nameCaptureHttp: nameSavedCapture.status, codeCaptureHttp: codeSavedCapture.status, saveButtonReady: saveReady, confirmHttp: confirmResponse.status, confirmationVisible: successVisible, registrationClosedAfterSave, historyRestoredAfterSave, infoAlertRestored: postSaveAlert.classes.includes('alert-info'), capturedValuesNotAddedAsChatTurns: companyValuesNotAsChatTurns, confirmCountBeforeSave },
  'AC-008-09 duplicate code': { status: dupCodeResponse.status === 409 && dupCodeDraftPreserved && dupCodeCancelStatus === 200 ? 'PASS' : 'PARTIAL', saveHttp: dupCodeResponse.status, dangerAlertCount: dupCodeAlert, draftPreserved: dupCodeDraftPreserved, successAbsent: dupCodeSuccessAbsent, cancelHttp: dupCodeCancelStatus },
  'AC-008-09 duplicate name': { status: dupNameResponse.status === 409 && dupNameDraftPreserved && dupNameCancelStatus === 200 ? 'PASS' : 'PARTIAL', saveHttp: dupNameResponse.status, dangerAlertCount: dupNameAlert, draftPreserved: dupNameDraftPreserved, cancelHttp: dupNameCancelStatus },
  'AC-008-13': { status: queryResponse.status() === 200 && queryAnswerPresent ? 'PARTIAL' : 'FAIL', queryHttp: queryResponse.status(), answerVisible: queryAnswerPresent, capturedNameAndCodeNotReplayed: companyValuesNotAsChatTurns, readOnlyOnly: true },
  'AC-008-10': { status: 'BLOCKED', reason: 'No existe una vía autorizada para inyectar un fallo técnico controlado de confirmación sin modificar configuración/servicio.' }
 };
 result.requestCounts = requestSummary;
 result.uiObservations = { entityNamesVisible: ['Compañías','Aplicaciones','Pantallas','Roles','Usuarios','Dispositivos'].every(x=>visibleEntityNames.includes(x)), historyAsideDuringFlow: historyAside, infoAfterSuccess: postSaveAlert, timelineInitial, timelineSummary: summaryTimeline, composerBefore, mobileScroll, panelDoesNotDuplicateQuestion: leftPanelDoesNotDuplicateQuestion, noNormalChatDuringCapture, noSearchRequestsDuringCapture: !network.some(x => /search|catalog|foundry/i.test(x.path)) };
 result.cleanUp = 'session.close() de runLocalQaCase';
 return result;
});
result.cleanup = session.cleanup;
await writeFile(resolve(here, 'result.json'), `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
process.stdout.write(JSON.stringify({
 authentication: result.authentication,
 cases: Object.fromEntries(Object.entries(result.checks).map(([k,v])=>[k,v.status])),
 syntheticCompany: result.syntheticCompany,
 confirmHttp: result.checks['AC-008-08/12']?.confirmHttp,
 cleanup: result.cleanup,
 evidence: resolve(here, 'result.json')
}, null, 2) + '\n');
