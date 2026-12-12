import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const execFileAsync = promisify(execFile);
const evidenceDir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T028-AC010-10-11-20261211');
const idPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const startUtc = '2026-12-11T16:34:08.7743670';
const endUtc = '2026-12-11T16:38:08.7743670';
const evidence = { stage: 'PREFLIGHT_LOOKUP', lookup: null, cancel: null, postcheck: null };
let credential;
let env;

async function freshPreflight() {
  const output = await execFileAsync('node', [resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs')], {
    windowsHide: true, encoding: 'utf8', timeout: 45000,
  });
  const line = output.stdout.split(/\r?\n/u).map(value => value.trim()).find(value => value.startsWith('SQL_PREFLIGHT='));
  if (line !== 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0') throw new Error('SQL_PREFLIGHT_NOT_PASS');
  return line;
}
async function sql(query) {
  credential ??= await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
  env ??= { ...process.env, SQLCMDPASSWORD: credential.password };
  credential.password = '';
  const { stdout } = await execFileAsync('sqlcmd', [
    '-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','4096','-W','-s','|','-Q',query,
  ], { env, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024 });
  return stdout;
}
function exactRow(output, columns) {
  const rows = output.split(/\r?\n/u).map(value => value.trim()).filter(value => /^\d+\|/u.test(value));
  if (rows.length !== 1) throw new Error('SQL_OUTPUT_SHAPE_INVALID');
  const cells = rows[0].split('|').map(value => value.trim());
  if (cells.length !== columns || !/^\d+$/u.test(cells[0])) throw new Error('SQL_OUTPUT_SHAPE_INVALID');
  return cells;
}
function fragment(value) { return `${value.slice(0,8)}-…-${value.slice(-12)}`; }
function cleanCredentials() {
  if (env) delete env.SQLCMDPASSWORD;
  env = undefined;
  if (credential) credential.password = '';
  credential = undefined;
}

try {
  evidence.preflightLookup = await freshPreflight();
  const identifySql = `SET NOCOUNT ON; DECLARE @StartUtc datetime2(7)=CONVERT(datetime2(7),'${startUtc}'), @EndUtc datetime2(7)=CONVERT(datetime2(7),'${endUtc}'); DECLARE @ActorId uniqueidentifier=(SELECT Id FROM security.Users WHERE Email=N'vladyhm@gmail.com'); DECLARE @SessionAppId uniqueidentifier=(SELECT Id FROM security.Applications WHERE Code=N'ELFARO'); IF @ActorId IS NULL OR @SessionAppId IS NULL THROW 51920,'Recovery identity/context absent or non-unique.',1; WITH Candidate AS (SELECT OperationId,CreationRequestId,ConversationId,ViewId,Status,CurrentStep,Revision FROM MARVIRTUAL.ScreenRegistrationOperations WHERE UserId=@ActorId AND SessionApplicationId=@SessionAppId AND Status IN ('PENDING','CANCELLED') AND CurrentStep='APPLICATION' AND TargetApplicationId IS NULL AND Code IS NULL AND Route IS NULL AND Title IS NULL AND SortOrder IS NULL AND ResultScreenId IS NULL AND Revision=1 AND CreatedAtUtc>=@StartUtc AND CreatedAtUtc<@EndUtc) SELECT COUNT_BIG(*) AS CandidateCount,CASE WHEN COUNT_BIG(*)=1 THEN MAX(CONVERT(varchar(36),OperationId)) ELSE '' END,CASE WHEN COUNT_BIG(*)=1 THEN MAX(CONVERT(varchar(36),CreationRequestId)) ELSE '' END,CASE WHEN COUNT_BIG(*)=1 THEN MAX(CONVERT(varchar(36),ConversationId)) ELSE '' END,CASE WHEN COUNT_BIG(*)=1 THEN MAX(CONVERT(varchar(36),ViewId)) ELSE '' END,CASE WHEN COUNT_BIG(*)=1 THEN MAX(Status) ELSE '' END,CASE WHEN COUNT_BIG(*)=1 THEN MAX(CurrentStep) ELSE '' END,CASE WHEN COUNT_BIG(*)=1 THEN MAX(CONVERT(varchar(12),Revision)) ELSE '' END FROM Candidate;`;
  const candidate = exactRow(await sql(identifySql), 8);
  evidence.lookup = { count: candidate[0] };
  if (candidate[0] !== '1') throw new Error('CANDIDATE_COUNT_NOT_ONE');
  const [operationId, creationRequestId, conversationId, viewId] = candidate.slice(1,5);
  const status = candidate[5];
  if (![operationId,creationRequestId,conversationId,viewId].every(value => idPattern.test(value)) ||
      !['PENDING','CANCELLED'].includes(status) || candidate[6] !== 'APPLICATION' || candidate[7] !== '1') {
    throw new Error('CANDIDATE_STATE_OR_ID_GUARD_FAILED');
  }
  evidence.lookup = { count: '1', operationId: fragment(operationId), creationRequestId: fragment(creationRequestId), conversationId: fragment(conversationId), viewId: fragment(viewId), status, currentStep: 'APPLICATION', revision: 1 };
  if (status === 'CANCELLED') {
    evidence.cancel = { outcome: 'ALREADY_CANCELLED_NO_REPEAT' };
  } else {
    evidence.stage = 'CANCEL';
    let cancelResult;
    try {
      cancelResult = await runLocalQaCase({ alias: 'A-CHAT', allowedEndpoints: ['POST /api/RAG-MarVirtual/screen-registration/v1/cancel'] }, async (page, session) => {
        let stage = 'AUTH';
        let requestObserved = false;
        let httpStatus = null;
        try {
          if (session.authentication !== 'AUTHENTICATED') return { outcome: 'NOT_SENT', stage, requestObserved, httpStatus };
          stage = 'ROUTE';
          await page.goto('http://localhost:4200/administracion-accesos', { waitUntil: 'domcontentloaded', timeout: 20000 });
          await page.locator('app-access-admin-page').waitFor({ state: 'attached', timeout: 10000 });
          const hasApi = await page.evaluate(() => typeof window.ng?.getComponent?.(document.querySelector('app-access-admin-page'))?.screenRegistrationApi?.cancel === 'function');
          if (!hasApi) return { outcome: 'NOT_SENT', stage: 'SERVICE_UNAVAILABLE', requestObserved, httpStatus };
          const matches = request => {
            const url = new URL(request.url());
            return request.method() === 'POST' && url.pathname.toLowerCase() === '/api/rag-marvirtual/screen-registration/v1/cancel';
          };
          const onRequest = request => { if (matches(request)) requestObserved = true; };
          page.on('request', onRequest);
          const responseWait = page.waitForResponse(response => matches(response.request()), { timeout: 20000 })
            .then(response => { httpStatus = response.status(); return httpStatus; }).catch(() => null);
          stage = 'CANCEL_CALL';
          let apiResult;
          try {
            apiResult = await page.evaluate(async input => {
              const component = window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));
              const api = component?.screenRegistrationApi;
              if (!api || typeof api.cancel !== 'function') return { outcome: 'SERVICE_UNAVAILABLE' };
              const response = await api.cancel({ version: 1, conversationId: input.conversationId, viewId: input.viewId,
                operationId: input.operationId, revision: 1, status: 'PENDING', currentStep: 'APPLICATION',
                targetApplicationId: null, code: null, route: null, title: null, sortOrder: null, resultScreenId: null,
                canConfirm: false, message: '' });
              return { status: response.status, currentStep: response.currentStep, revision: response.revision,
                idsMatch: response.operationId === input.operationId &&
                  response.conversationId === input.conversationId && response.viewId === input.viewId,
                resultScreenNull: response.resultScreenId === null };
            }, { operationId, creationRequestId, conversationId, viewId });
          } catch {
            apiResult = { outcome: 'CALLBACK_AMBIGUOUS' };
          }
          const observed = await responseWait;
          page.off('request', onRequest);
          return { outcome: apiResult.outcome ?? 'RESPONSE', stage, requestObserved, httpStatus: observed, apiResult };
        } catch {
          return { outcome: 'CALLBACK_FAILED', stage, requestObserved, httpStatus };
        }
      });
    } catch (error) {
      cancelResult = { outcome: 'SETUP_FAILED', stage: error?.result?.stage ?? 'UNKNOWN', authentication: error?.result?.authentication ?? 'NOT_VERIFIED', requestObserved: false, httpStatus: null };
    }
    const api = cancelResult?.apiResult;
    const cancelPass = cancelResult?.outcome === 'RESPONSE' && cancelResult.httpStatus === 200 && api?.status === 'CANCELLED' && api.currentStep === 'APPLICATION' && api.idsMatch === true && api.resultScreenNull === true;
    evidence.cancel = { outcome: cancelPass ? 'HTTP_200_IDS_MATCH_CANCELLED' : cancelResult?.outcome ?? 'UNKNOWN', stage: cancelResult?.stage ?? 'UNKNOWN', requestObserved: cancelResult?.requestObserved === true, httpStatus: cancelResult?.httpStatus ?? null };
    if (!cancelPass) throw new Error('CANCEL_NOT_VERIFIED_NO_RETRY');
  }

  evidence.stage = 'POSTCHECK';
  evidence.preflightPostcheck = await freshPreflight();
  const postcheckSql = `SET NOCOUNT ON; DECLARE @OperationId uniqueidentifier=CONVERT(uniqueidentifier,'${operationId}'),@ConversationId uniqueidentifier=CONVERT(uniqueidentifier,'${conversationId}'),@ViewId uniqueidentifier=CONVERT(uniqueidentifier,'${viewId}'); WITH ExactOperation AS (SELECT OperationId,ConversationId,ViewId,Status,CurrentStep,ResultScreenId FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@OperationId AND ConversationId=@ConversationId AND ViewId=@ViewId) SELECT COUNT_BIG(*) AS OperationCount,COALESCE(MAX(Status),''),COALESCE(MAX(CurrentStep),''),COALESCE(MAX(CONVERT(varchar(36),ResultScreenId)),''),COUNT_BIG(screen.Id),(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations c INNER JOIN ExactOperation e ON e.ConversationId=c.ConversationId),(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages m INNER JOIN ExactOperation e ON e.ConversationId=m.ConversationId) FROM ExactOperation e LEFT JOIN security.Screens screen ON screen.Id=e.ResultScreenId;`;
  const checked = exactRow(await sql(postcheckSql), 7);
  const pass = checked[0] === '1' && checked[1] === 'CANCELLED' && checked[2] === 'APPLICATION' && checked[3] === '' && checked[4] === '0' && checked[5] === '0' && checked[6] === '0';
  evidence.postcheck = { operationCount: checked[0], status: checked[1], currentStep: checked[2], resultScreenNull: checked[3] === '', relatedScreenCount: checked[4], conversationCount: checked[5], messageCount: checked[6], outcome: pass ? 'PASS' : 'FAIL' };
  if (!pass) throw new Error('POSTCHECK_GUARD_FAILED');
  evidence.stage = 'COMPLETE';
} catch (error) {
  evidence.failure = ['SQL_PREFLIGHT_NOT_PASS','SQL_OUTPUT_SHAPE_INVALID','CANDIDATE_COUNT_NOT_ONE','CANDIDATE_STATE_OR_ID_GUARD_FAILED','CANCEL_NOT_VERIFIED_NO_RETRY','POSTCHECK_GUARD_FAILED'].includes(error?.message)
    ? error.message : 'SANITIZED_FAILURE';
} finally {
  cleanCredentials();
  await writeFile(resolve(evidenceDir, 'recovery-result.json'), `${JSON.stringify(evidence, null, 2)}\n`);
  process.stdout.write(`${evidence.stage} lookup=${JSON.stringify(evidence.lookup)} cancel=${JSON.stringify(evidence.cancel)} postcheck=${JSON.stringify(evidence.postcheck)} failure=${evidence.failure ?? 'NONE'}\n`);
}
