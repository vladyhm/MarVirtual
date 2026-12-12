import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const output = resolve(here, 'run-02');
const origin = 'http://localhost:4200';
const runCommand = promisify(execFile);
const creationRequestId = randomUUID();
const cancelRequestId = randomUUID();
const syntheticName = `SPEC009 T005 AC25 ${randomUUID()}`;
const flowKind = 'APPLICATION_REGISTRATION';
const endpoints = [
  'POST /api/RAG-MarVirtual/guided-conversation/v1/open',
  'POST /api/RAG-MarVirtual/guided-conversation/v1/cancel',
  'POST /api/RAG-MarVirtual/application-registration/v1/view',
  'POST /api/RAG-MarVirtual/application-registration/v1/capture',
];

await mkdir(output, { recursive: false });
await writeFile(resolve(output, 'attempt-receipt.json'), `${JSON.stringify({
  case: 'AC-009-25',
  flowKind,
  creationRequestId,
  cancelRequestId,
  syntheticName,
  createdAt: new Date().toISOString(),
  state: 'PREPARED_BEFORE_OPEN',
}, null, 2)}\n`, { flag: 'wx' });

const apiEvents = [];
let correlation = null;
const validGuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(value);
const shape = body => {
  const command = body?.command ?? {};
  const question = body?.firstQuestion ?? {};
  const panel = body?.panel ?? {};
  return {
    conversationId: validGuid(body?.conversationId) ? body.conversationId : null,
    guidedFlowId: validGuid(body?.guidedFlowId) ? body.guidedFlowId : null,
    flowKind: body?.flowKind ?? null,
    state: body?.state ?? null,
    activeStep: body?.activeStep ?? null,
    revision: Number.isInteger(body?.revision) ? body.revision : null,
    commandId: Number.isSafeInteger(command?.id) ? command.id : null,
    commandText: typeof command?.text === 'string' ? command.text : null,
    questionId: Number.isSafeInteger(question?.id) ? question.id : null,
    questionText: typeof question?.text === 'string' ? question.text : null,
    panel: {
      viewId: validGuid(panel?.viewId) ? panel.viewId : null,
      operationId: validGuid(panel?.operationId) ? panel.operationId : null,
      revision: Number.isInteger(panel?.revision) ? panel.revision : null,
      state: panel?.state ?? null,
      name: panel?.name ?? null,
      code: panel?.code ?? null,
      canConfirm: panel?.canConfirm ?? null,
      isCurrent: panel?.isCurrent ?? null,
    },
    replayed: body?.replayed === true,
  };
};

const result = await runLocalQaCase({ alias: 'A-CHAT', headless: true, allowedEndpoints: endpoints }, async (page, login) => {
  const run = {
    login: { authentication: login.authentication, authorization: login.authorization, loginStatus: login.loginStatus ?? null, historyStatus: login.historyStatus ?? null },
    openRequestCount: 0,
    initial: null,
    initialContractComplete: false,
    initialPanelVisible: false,
    initialQuestionVisibleOnce: false,
    captureStatus: null,
    captureActiveStep: null,
    replay: null,
    replaySameConversationAndFlow: false,
    replayCurrentState: false,
    replaySameCommandAndQuestion: false,
    commandVisibleOnceAfterReplay: false,
    questionVisibleOnceAfterReplay: false,
    cancelStatus: null,
    cancelState: null,
    panelClosedAfterCancel: false,
    cleanupSql: 'NOT_RUN',
    errorStage: null,
    safeError: null,
    apiEvents,
  };
  let conversationId = null;
  let opened = false;
  let cancelAttempted = false;
  let bearer = '';
  const pathOf = request => new URL(request.url()).pathname.toLowerCase();

  page.on('response', response => {
    const request = response.request();
    const url = new URL(request.url());
    if (url.origin === origin && url.pathname.toLowerCase().startsWith('/api/'))
      apiEvents.push({ method: request.method(), path: url.pathname, status: response.status() });
  });
  page.on('request', async request => {
    const url = new URL(request.url());
    if (url.origin !== origin) return;
    if (url.pathname.toLowerCase().endsWith('/guided-conversation/v1/open')) {
      try {
        const headers = await request.allHeaders();
        const authorization = headers.authorization ?? '';
        if (authorization.startsWith('Bearer ')) bearer = authorization.slice(7);
      } catch { /* token remains memory-only and optional */ }
    }
  });
  await page.route('**/api/RAG-MarVirtual/guided-conversation/v1/open', async route => {
    let body;
    try { body = route.request().postDataJSON(); } catch { await route.abort(); return; }
    if (body?.flowKind !== flowKind) { await route.abort(); return; }
    run.openRequestCount += 1;
    await route.continue({ postData: JSON.stringify({ flowKind, creationRequestId }) });
  });
  await page.route('**/api/RAG-MarVirtual/guided-conversation/v1/cancel', async route => {
    let body;
    try { body = route.request().postDataJSON(); } catch { await route.abort(); return; }
    if (!validGuid(body?.conversationId)) { await route.abort(); return; }
    await route.continue({ postData: JSON.stringify({ conversationId: body.conversationId, cancelRequestId }) });
  });
  await page.route('**/api/RAG-MarVirtual/application-registration/v1/confirm', async route => {
    run.errorStage = 'UNEXPECTED_CONFIRM_BLOCKED';
    await route.abort();
  });

  const cancelOnce = async () => {
    if (!conversationId || cancelAttempted) return;
    cancelAttempted = true;
    const button = page.getByRole('button', { name: 'Cancelar', exact: true });
    if (!await button.isVisible().catch(() => false)) return;
    const responsePromise = page.waitForResponse(response => pathOf(response.request()).endsWith('/guided-conversation/v1/cancel'), { timeout: 15000 }).catch(() => null);
    await button.click();
    const response = await responsePromise;
    if (!response) return;
    run.cancelStatus = response.status();
    let body = {};
    try { body = await response.json(); } catch { /* retain status only */ }
    run.cancelState = typeof body?.state === 'string' && /^[A-Z_]{1,40}$/u.test(body.state) ? body.state : null;
    if (run.cancelStatus >= 200 && run.cancelStatus < 300 && run.cancelState === 'CANCELLED_AND_DELETED') {
      await page.locator('aside[aria-label="Captura de aplicación"]').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => undefined);
      run.panelClosedAfterCancel = await page.locator('aside[aria-label="Captura de aplicación"]').count() === 0;
    }
  };

  try {
    if (login.authentication !== 'AUTHENTICATED' || login.authorization !== 'HISTORY_ALLOWED') {
      run.errorStage = 'AUTHORIZATION_PRECONDITION_FAILED';
      return run;
    }
    await page.goto(`${origin}/administracion-accesos`, { waitUntil: 'domcontentloaded' });
    const start = page.getByRole('button', { name: 'Dar de alta una aplicación', exact: true });
    await start.waitFor({ state: 'visible', timeout: 20000 });
    const openPromise = page.waitForResponse(response => pathOf(response.request()).endsWith('/guided-conversation/v1/open'), { timeout: 20000 }).catch(() => null);
    await start.click();
    const openResponse = await openPromise;
    if (!openResponse) { run.errorStage = 'INITIAL_OPEN_NOT_OBSERVED'; return run; }
    const initialBody = await openResponse.json().catch(() => ({}));
    const initial = shape(initialBody);
    run.initial = {
      status: openResponse.status(),
      conversationId: initial.conversationId,
      guidedFlowId: initial.guidedFlowId,
      flowKind: initial.flowKind,
      state: initial.state,
      activeStep: initial.activeStep,
      revision: initial.revision,
      commandId: initial.commandId,
      questionId: initial.questionId,
      panelViewId: initial.panel.viewId,
      panelOperationId: initial.panel.operationId,
      panelState: initial.panel.state,
      panelRevision: initial.panel.revision,
    };
    conversationId = initial.conversationId;
    opened = openResponse.status() >= 200 && openResponse.status() < 300 && Boolean(conversationId);
    if (!opened) { run.errorStage = 'INITIAL_OPEN_NOT_READY'; return run; }
    correlation = {
      case: 'AC-009-25', flowKind, creationRequestId, cancelRequestId,
      conversationId, guidedFlowId: initial.guidedFlowId,
      viewId: initial.panel.viewId, operationId: initial.panel.operationId,
      createdAt: new Date().toISOString(),
    };
    await writeFile(resolve(output, 'correlation.json'), `${JSON.stringify(correlation, null, 2)}\n`, { flag: 'wx' });
    run.initialContractComplete = openResponse.status() === 200 && initial.guidedFlowId !== null && initial.flowKind === flowKind
      && initial.state === 'OPEN' && initial.activeStep === 'NAME' && initial.revision !== null
      && initial.commandId !== null && Boolean(initial.commandText) && initial.questionId !== null && Boolean(initial.questionText)
      && initial.panel.viewId !== null && initial.panel.operationId !== null && initial.panel.state !== null
      && initial.panel.revision !== null && initial.panel.name === null && initial.panel.code === null;
    const panel = page.locator('aside[aria-label="Captura de aplicación"]');
    await panel.waitFor({ state: 'visible', timeout: 15000 });
    run.initialPanelVisible = true;
    const chat = page.locator('.ai-chat');
    const countText = async text => text ? await chat.getByText(text, { exact: true }).count().catch(() => 0) : 0;
    run.initialQuestionVisibleOnce = await countText(initial.questionText) === 1;

    const input = page.locator('input[name="question"]');
    await input.waitFor({ state: 'visible', timeout: 10000 });
    await input.fill(syntheticName);
    const capturePromise = page.waitForResponse(response => pathOf(response.request()).endsWith('/application-registration/v1/capture'), { timeout: 15000 }).catch(() => null);
    await page.getByRole('button', { name: 'Capturar dato de aplicación', exact: true }).click();
    const captureResponse = await capturePromise;
    if (!captureResponse) { run.errorStage = 'NAME_CAPTURE_RESPONSE_NOT_OBSERVED'; return run; }
    run.captureStatus = captureResponse.status();
    let captureBody = {};
    try { captureBody = await captureResponse.json(); } catch { /* status only */ }
    run.captureActiveStep = typeof captureBody?.activeStep === 'string' ? captureBody.activeStep : null;
    const captureAccepted = run.captureStatus >= 200 && run.captureStatus < 300;
    if (!captureAccepted) { run.errorStage = 'NAME_CAPTURE_NOT_ACCEPTED'; return run; }

    if (!bearer) { run.errorStage = 'OPEN_BEARER_NOT_OBSERVED'; return run; }
    const replayReply = await page.evaluate(async ({ flowKind, creationRequestId, token }) => {
      const response = await fetch('/api/RAG-MarVirtual/guided-conversation/v1/open', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ flowKind, creationRequestId }), cache: 'no-store', redirect: 'manual',
      });
      const body = await response.json().catch(() => ({}));
      return { status: response.status, body };
    }, { flowKind, creationRequestId, token: bearer });
    const replay = shape(replayReply.body);
    run.replay = {
      status: replayReply.status,
      conversationId: replay.conversationId,
      guidedFlowId: replay.guidedFlowId,
      flowKind: replay.flowKind,
      state: replay.state,
      activeStep: replay.activeStep,
      revision: replay.revision,
      commandId: replay.commandId,
      questionId: replay.questionId,
      panelViewId: replay.panel.viewId,
      panelOperationId: replay.panel.operationId,
      panelState: replay.panel.state,
      panelRevision: replay.panel.revision,
      panelNameMatches: replay.panel.name === syntheticName,
      panelCodeEmpty: replay.panel.code === null,
      replayed: replay.replayed,
    };
    run.replaySameConversationAndFlow = replay.conversationId === initial.conversationId && replay.guidedFlowId === initial.guidedFlowId && replay.flowKind === flowKind;
    run.replayCurrentState = replayReply.status === 200 && replay.replayed && replay.state === 'OPEN' && replay.activeStep === 'CODE'
      && replay.panel.name === syntheticName && replay.panel.code === null;
    run.replaySameCommandAndQuestion = replay.commandId === initial.commandId && replay.questionId === initial.questionId
      && replay.commandText === initial.commandText && replay.questionText === initial.questionText;
    run.commandVisibleOnceAfterReplay = await countText(initial.commandText) === 1;
    run.questionVisibleOnceAfterReplay = await countText(initial.questionText) === 1;
    if (!run.replaySameConversationAndFlow || !run.replayCurrentState || !run.replaySameCommandAndQuestion
      || !run.commandVisibleOnceAfterReplay || !run.questionVisibleOnceAfterReplay) run.errorStage = 'REPLAY_EXPECTATION_MISMATCH';
    initialBody && (initialBody.commandText = null);
  } catch (error) {
    run.errorStage ??= 'SCENARIO_EXCEPTION';
    run.safeError = error?.name === 'TimeoutError' ? 'TIMEOUT' : 'SCENARIO_FAILED';
  } finally {
    if (opened && !cancelAttempted) {
      try { await cancelOnce(); } catch { run.cancelState ??= 'CANCEL_NOT_VERIFIED'; }
    }
    bearer = '';
  }
  return run;
});

if (correlation && result.cancelStatus >= 200 && result.cancelStatus < 300 && result.cancelState === 'CANCELLED_AND_DELETED') {
  const credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
  try {
    if (credential.userName !== 'marvirtual_dev') throw new Error('EXPECTED_PRINCIPAL_MISMATCH');
    const query = `SET NOCOUNT ON;
DECLARE @ConversationId UNIQUEIDENTIFIER='${correlation.conversationId}';
DECLARE @CreationRequestId UNIQUEIDENTIFIER='${correlation.creationRequestId}';
DECLARE @CancelRequestId UNIQUEIDENTIFIER='${correlation.cancelRequestId}';
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev'
BEGIN SELECT 'AC25_CLEANUP|BLOCKED|DB_CONTEXT'; RETURN; END;
DECLARE @LifeCount INT,@CancelledCount INT;
SELECT @LifeCount=COUNT(*),@CancelledCount=SUM(CASE WHEN State='CANCELLED' AND CancelRequestId=@CancelRequestId THEN 1 ELSE 0 END)
FROM MARVIRTUAL.GuidedConversationLifecycle
WHERE ConversationId=@ConversationId AND CreationRequestId=@CreationRequestId AND FlowKind='APPLICATION_REGISTRATION';
DECLARE @TombstoneCount INT=(SELECT COUNT(*) FROM MARVIRTUAL.GuidedConversationCancellations c
JOIN MARVIRTUAL.GuidedConversationLifecycle l ON l.ConversationId=c.ConversationId AND l.OperatorUserId=c.OperatorUserId AND l.OperatorApplicationId=c.OperatorApplicationId
WHERE c.ConversationId=@ConversationId AND c.CancelRequestId=@CancelRequestId AND c.ResultState='CANCELLED_AND_DELETED'
AND l.ConversationId=@ConversationId AND l.CreationRequestId=@CreationRequestId AND l.FlowKind='APPLICATION_REGISTRATION' AND l.State='CANCELLED');
SELECT CONCAT('AC25_CLEANUP|LIFECYCLE=',@LifeCount,'|STATE_CANCELLED=',COALESCE(@CancelledCount,0),'|TOMBSTONE=',@TombstoneCount,
'|CONVERSATION=',(SELECT COUNT(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@ConversationId),
'|MESSAGES=',(SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@ConversationId),
'|VIEWS=',(SELECT COUNT(*) FROM MARVIRTUAL.ApplicationRegistrationViews WHERE ConversationId=@ConversationId),
'|OPERATIONS=',(SELECT COUNT(*) FROM MARVIRTUAL.ApplicationRegistrationOperations o JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId));`;
    const { stdout } = await runCommand('sqlcmd', ['-S','127.0.0.1,11433','-U',credential.userName,'-d','MarVirtualDb_Dev','-b','-w','4096','-Q',query], {
      env: { ...process.env, SQLCMDPASSWORD: credential.password }, windowsHide: true, encoding: 'utf8', timeout: 30000,
    });
    const lines = stdout.split(/\r?\n/u).map(line => line.trim()).filter(line => /^AC25_CLEANUP\|/u.test(line));
    const expected = 'AC25_CLEANUP|LIFECYCLE=1|STATE_CANCELLED=1|TOMBSTONE=1|CONVERSATION=0|MESSAGES=0|VIEWS=0|OPERATIONS=0';
    result.cleanupSql = lines.length === 1 && lines[0] === expected ? 'PASS' : 'MISMATCH';
  } catch {
    result.cleanupSql = 'QUERY_FAILED';
  } finally {
    credential.userName = '';
    credential.password = '';
  }
} else result.cleanupSql = 'NOT_RUN_CANCEL_NOT_VERIFIED';

await writeFile(resolve(output, 'result.json'), `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
process.stdout.write(`AUTH=${result.login?.authentication ?? 'UNKNOWN'} CHAT=${result.login?.authorization ?? 'UNKNOWN'} OPEN_COUNT=${result.openRequestCount} INITIAL_COMPLETE=${result.initialContractComplete} CAPTURE=${result.captureStatus ?? 'NONE'} REPLAY_SAME=${result.replaySameConversationAndFlow} REPLAY_CURRENT=${result.replayCurrentState} REPLAY_MSG_IDS=${result.replaySameCommandAndQuestion} CANCEL=${result.cancelStatus ?? 'NONE'} CANCEL_STATE=${result.cancelState ?? 'NONE'} CLEANUP_SQL=${result.cleanupSql} ERROR=${result.errorStage ?? 'NONE'}\n`);
