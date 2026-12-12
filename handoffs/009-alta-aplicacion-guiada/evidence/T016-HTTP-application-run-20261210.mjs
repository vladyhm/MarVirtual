import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';
import { openT016HttpSqlSession } from '../../../tools/faro-qa-runner/src/t016-http-fixture.mjs';

const allowedEndpoints = [
  'POST /api/RAG-MarVirtual/conversations/list',
  'POST /api/RAG-MarVirtual/application-registration/v1/view',
  'POST /api/RAG-MarVirtual/application-registration/v1/capture',
  'POST /api/RAG-MarVirtual/application-registration/v1/confirm',
];

let sql;
try {
  sql = await openT016HttpSqlSession();
  const preflight = await sql.preflight();
  if (preflight.state !== 'PASS') {
    process.stdout.write(JSON.stringify({state:'SQL_PREFLIGHT_BLOCKED',stage:'preflight',code:preflight.code})+'\n');
    process.exitCode = 0;
  } else {
  const result = await runLocalQaCase({alias:'A-CHAT',headless:true,allowedEndpoints}, async page => {
    const capability = await page.evaluate(() => {
      const host = document.querySelector('app-access-admin-page');
      const ng = globalThis.ng;
      const component = ng?.getComponent?.(host);
      return {
        pageReady: location.pathname === '/administracion-accesos' && !!host,
        angularDebugAvailable: typeof ng?.getComponent === 'function',
        componentAvailable: !!component,
        apiServiceAvailable: !!component?.applicationRegistrationApi,
        flowAvailable: !!component?.applicationRegistration,
      };
    });
    if (!Object.values(capability).every(Boolean)) return {state:'CAPABILITY_NOT_READY',capability};

    const setup = await sql.setup();
    if (setup.state !== 'READY') return {state:'FIXTURE_SETUP_BLOCKED',setup:{state:setup.state,stage:setup.stage,code:setup.code,reset:setup.reset,execFileCode:setup.execFileCode??null,exitCode:setup.exitCode??null,sqlErrorNumber:setup.sqlErrorNumber??null}};
    const fixture = setup.fixture;
    let endpoints = {state:'NOT_RUN'};
    let reset = {state:'RESET_NOT_RUN'};
    try {
      endpoints = await page.evaluate(async f => {
        const component = globalThis.ng.getComponent(document.querySelector('app-access-admin-page'));
        const api = component.applicationRegistrationApi;
        const result = async operation => {
          try {
            const value = await operation();
            return {status:200,code:null,state:value?.state??null,name:value?.name??null,codeValue:value?.code??null};
          } catch (error) {
            const body = error?.error;
            const code = body?.code ?? body?.errorCode ?? null;
            return {
              status:Number.isInteger(error?.status)?error.status:null,
              code:typeof code==='string'&&/^[A-Z][A-Z0-9_]{0,63}$/u.test(code)?code:null,
              state:body?.snapshot?.state??body?.state??null,
              name:body?.snapshot?.name??body?.name??null,
              codeValue:body?.snapshot?.code??body?.codeValue??null,
            };
          }
        };
        const view = await result(() => api.openView({conversationId:f.conversationId,clientViewNonce:crypto.randomUUID()}));
        const capture = await result(() => api.capture({conversationId:f.conversationId,viewId:f.viewId,operationId:f.operationId,revision:f.revision,clientRequestId:crypto.randomUUID(),field:'code',value:f.code}));
        const confirm = await result(() => api.confirm({conversationId:f.conversationId,viewId:f.viewId,operationId:f.operationId,revision:f.revision}));
        const project = x => ({status:x.status,code:x.code,state:x.state,draftPreserved:x.name===f.name&&x.codeValue===f.code});
        return {view:project(view),capture:project(capture),confirm:project(confirm)};
      },fixture);
    } catch {
      endpoints = {state:'CLIENT_EXCEPTION_SANITIZED'};
    } finally {
      try { reset = await sql.reset(fixture); }
      catch { reset = {state:'RESET_UNVERIFIED',stage:'reset'}; }
    }
    const pass = endpoints?.view?.state==='EXPIRED' && endpoints.view.draftPreserved===true &&
      endpoints?.capture?.status===409 && endpoints.capture.code==='FLOW_EXPIRED' &&
      endpoints?.confirm?.status===409 && endpoints.confirm.code==='FLOW_EXPIRED' &&
      reset?.state==='RESET_PASS' && reset.draftPreserved===true && reset.historyPreserved===true &&
      reset.applicationAbsentBeforeReset===true && reset.appRowsDeleted===0;
    return {state:'API_CASE_COMPLETE',result:pass?'PASS':'FAIL_OR_PARTIAL',capability,endpoints,reset};
  });
  process.stdout.write(JSON.stringify(result)+'\n');
  }
} catch (error) {
  const safe = error?.result;
  process.stdout.write(JSON.stringify({state:'SESSION_BLOCKED',stage:safe?.stage??'unavailable',loginStatus:safe?.loginStatus??null,authentication:safe?.authentication??'NOT_VERIFIED',formDiagnostics:safe?.formDiagnostics??null,browserClosed:safe?.cleanup?.browserClosed===true})+'\n');
} finally {
  sql?.close();
}
