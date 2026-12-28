import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { samePathname } from '../../../../tools/faro-qa-runner/src/path-matcher.mjs';

const root = resolve(fileURLToPath(new URL('../../../../', import.meta.url)));
const output = resolve(root, 'handoffs/012-alta-usuario-guiada/evidence/qa/restricted/T026-email-validation-retest-20261214.json');
const api = '/api/RAG-MarVirtual/user-registration/v1';
const capturePath = `${api}/capture`;
const safe = {
  schemaVersion: 1,
  caseId: 'SPEC012 T026 TP-012-03 QA: email validation and exact Cancel',
  state: 'RUNNING',
  startedAt: new Date().toISOString(),
  environment: 'DEV localhost:4200',
  stages: [],
  emailInputs: ['oversized synthetic invalid email (local validation)', 'malformed synthetic email (server validation)'],
  captureResults: [],
  noConfirm: true,
};
const guid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(value);
const persist = async () => { await mkdir(resolve(root, 'handoffs/012-alta-usuario-guiada/evidence/qa/restricted'), { recursive: true }); await writeFile(output, JSON.stringify(safe, null, 2) + '\n'); };
const responseData = async response => {
  let body = null;
  try { body = await response.json(); } catch {}
  return {
    http: response.status(),
    code: body?.code ?? body?.Code ?? body?.error?.code ?? body?.error?.Code ?? null,
    message: body?.message ?? body?.Message ?? body?.error?.message ?? body?.error?.Message ?? null,
    status: body?.status ?? body?.Status ?? null,
    operationMatches: safe.operation ? body?.operationId?.toLowerCase() === safe.operation.operationId.toLowerCase() : null,
  };
};

try {
  await runLocalQaCase({
    alias: 'A-CHAT',
    allowedEndpoints: [`POST ${api}/open`, `POST ${api}/capture`, `POST ${api}/cancel`],
  }, async (page, session) => {
    safe.session = { authentication: session.authentication, loginStatus: session.loginStatus, formHttpStatus: session.formHttpStatus };
    await page.setViewportSize({ width: 1440, height: 900 });
    let captureRequestCount = 0;
    const captureReplies = [];
    let cancelAttempted = false;
    page.on('request', request => {
      if (request.method() === 'POST' && samePathname(new URL(request.url()).pathname, capturePath)) captureRequestCount++;
    });
    page.on('response', async response => {
      if (!samePathname(new URL(response.url()).pathname, capturePath)) return;
      let body = null;
      try { body = await response.json(); } catch {}
      captureReplies.push({ http: response.status(), code: body?.code ?? body?.Code ?? body?.error?.code ?? body?.error?.Code ?? null, message: body?.message ?? body?.Message ?? body?.error?.message ?? body?.error?.Message ?? null, operationMatches: safe.operation ? body?.operationId?.toLowerCase() === safe.operation.operationId.toLowerCase() : null });
    });
    await page.goto('http://localhost:4200/administracion-accesos', { waitUntil: 'domcontentloaded' });
    await page.getByText('Asistente MarVirtualAI').waitFor({ timeout: 20000 });
    const input = page.locator('input[name="question"]');
    await input.fill('Da de alta un usuario');
    await page.locator('form').last().getByRole('button').last().click();
    await page.getByRole('heading', { name: 'Capturando usuario' }).waitFor({ timeout: 20000 });
    const prompt = '¿Cuál es el correo del usuario?';
    await page.getByText(prompt, { exact: true }).first().waitFor({ timeout: 20000 });
    safe.operation = await page.evaluate(() => {
      const component = window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));
      const snapshot = component?.userRegistration?.snapshot?.();
      return snapshot ? { operationId: snapshot.operationId, conversationId: snapshot.conversationId, viewId: snapshot.viewId, revision: snapshot.revision, status: snapshot.status, currentStep: snapshot.currentStep } : null;
    });
    if (!safe.operation || !guid(safe.operation.operationId) || !guid(safe.operation.conversationId) || !guid(safe.operation.viewId) || safe.operation.status !== 'PENDING' || safe.operation.currentStep !== 'EMAIL') throw new Error('OPEN_NOT_PENDING_EMAIL');
    safe.stages.push('OPEN_PENDING_EMAIL');
    await persist();

    try {
      const oversizedMessage = 'El correo admite hasta 256 caracteres.';
      await input.fill(`${'a'.repeat(257)}@example.invalid`);
      await page.locator('form').last().getByRole('button').last().click();
      await page.getByText(oversizedMessage, { exact: true }).last().waitFor({ timeout: 15000 });
      const oversizedState = await page.evaluate(() => { const c=window.ng?.getComponent?.(document.querySelector('app-access-admin-page')); const s=c?.userRegistration?.snapshot?.(); return s?{operationId:s.operationId,conversationId:s.conversationId,viewId:s.viewId,status:s.status,currentStep:s.currentStep}:null; });
      safe.captureResults.push({ kind:'over_256', layer:'Angular local validation', http:null, captureRequests: captureRequestCount, visibleMessage:oversizedMessage, remainsInEmail:oversizedState?.operationId===safe.operation.operationId&&oversizedState?.status==='PENDING'&&oversizedState?.currentStep==='EMAIL', sameOperation:oversizedState?.conversationId===safe.operation.conversationId&&oversizedState?.viewId===safe.operation.viewId });
      safe.stages.push('OVER_256_REJECTED_LOCALLY');
      if(captureRequestCount!==0||!safe.captureResults.at(-1).remainsInEmail||!safe.captureResults.at(-1).sameOperation) throw new Error('OVER_256_LOCAL_GUARD_FAILED');
      await input.fill('');

      const malformedMessage='Escribe un correo válido de hasta 256 caracteres.';
      const malformedResponse=page.waitForResponse(r=>samePathname(new URL(r.url()).pathname,capturePath)&&r.request().method()==='POST',{timeout:15000}).catch(()=>null);
      await input.fill('not-an-email');
      await page.locator('form').last().getByRole('button').last().click();
      const response=await malformedResponse;
      await page.getByText(malformedMessage,{exact:true}).last().waitFor({timeout:15000});
      const malformedState=await page.evaluate(()=>{const c=window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));const s=c?.userRegistration?.snapshot?.();return s?{operationId:s.operationId,conversationId:s.conversationId,viewId:s.viewId,status:s.status,currentStep:s.currentStep}:null;});
      const malformedCapture=captureReplies.at(-1)??(response?await responseData(response):{http:null,code:null,message:null,operationMatches:null});
      safe.captureResults.push({kind:'malformed',layer:'API validation',...malformedCapture,visibleMessage:malformedMessage,captureRequests:captureRequestCount,remainsInEmail:malformedState?.operationId===safe.operation.operationId&&malformedState?.status==='PENDING'&&malformedState?.currentStep==='EMAIL',sameOperation:malformedState?.conversationId===safe.operation.conversationId&&malformedState?.viewId===safe.operation.viewId});
      safe.stages.push('MALFORMED_REJECTED_BY_API');
      safe.operation=malformedState?{...malformedState}:safe.operation;
      await persist();
      if(!response||response.status()!==400||malformedState?.operationId!==safe.operation.operationId||malformedState?.status!=='PENDING'||malformedState?.currentStep!=='EMAIL')throw new Error('MALFORMED_EMAIL_NOT_REJECTED_IN_EMAIL_STEP');
    } finally {
      if(!cancelAttempted){
        const cancelButton=page.getByRole('button',{name:'Cancelar',exact:true});
        if(await cancelButton.isVisible().catch(()=>false)){
          cancelAttempted=true;
          const cancelResponse=page.waitForResponse(r=>new URL(r.url()).pathname.toLowerCase()===`${api}/cancel`&&r.request().method()==='POST',{timeout:15000}).catch(()=>null);
          await cancelButton.click();
          const response=await cancelResponse;
          safe.cancel=response?await responseData(response):{http:null,code:null,message:null,status:null,operationMatches:null};
          safe.stages.push('CANCEL_ATTEMPTED_ONCE');
        }
      }
    }
    if(safe.cancel?.http!==200||safe.cancel.status!=='CANCELLED'||safe.cancel.operationMatches!==true)throw new Error('CANCEL_NOT_VERIFIED');
    safe.state=safe.captureResults.length===2&&safe.captureResults[0].captureRequests===0&&safe.captureResults[1].http===400&&safe.captureResults.every(x=>x.remainsInEmail&&x.sameOperation)&&safe.noConfirm?'PASS_FOCAL_QA':'PARTIAL';
    safe.stages.push('CANCELLED_EXACT_OPERATION');
  });
} catch (error) {
  safe.error = String(error?.message ?? error).replace(/[^A-Z0-9_:-]/giu, '_').slice(0, 120);
  if (safe.state === 'RUNNING') safe.state = safe.cancel?.status === 'CANCELLED' && safe.cancel.operationMatches === true ? 'PARTIAL_CANCELLED' : 'PARTIAL';
}

safe.finishedAt = new Date().toISOString();
await persist();
const bytes = await readFile(output);
console.log(JSON.stringify({ state: safe.state, stages: safe.stages, session: safe.session, captures: safe.captureResults.map(({ kind, http, code, visibleMessage, remainsInEmail, sameOperation }) => ({ kind, http, code, visibleMessage, remainsInEmail, sameOperation })), cancel: safe.cancel, error: safe.error ?? null, evidence: output, sha256: createHash('sha256').update(bytes).digest('hex').toUpperCase() }));
if (safe.state !== 'PASS_FOCAL_QA') process.exitCode = 1;
