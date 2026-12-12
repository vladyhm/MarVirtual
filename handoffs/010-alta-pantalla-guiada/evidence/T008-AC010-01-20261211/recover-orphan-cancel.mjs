import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const execFileAsync=promisify(execFile);
const dir='handoffs/010-alta-pantalla-guiada/evidence/T008-AC010-01-20261211';
const guid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
async function querySql(sqlPath, substitutions={}, inputFile=false) {
  let credential, env;
  try {
    let sql=await readFile(resolve(sqlPath),'utf8');
    for (const [key,value] of Object.entries(substitutions)) sql=sql.replaceAll(`__${key}__`,value);
    credential=await readDatabaseCredential(resolve('.secrets/Credenciales.env'),'DB-DEV');
    env={...process.env,SQLCMDPASSWORD:credential.password}; credential.password='';
    const input=inputFile?['-i',resolve(sqlPath)]:['-Q',sql];
    const {stdout}=await execFileAsync('sqlcmd',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','4096','-W','-s','|',...input],{env,windowsHide:true,encoding:'utf8',timeout:30000,maxBuffer:1024*1024});
    return stdout;
  } finally { if(env) delete env.SQLCMDPASSWORD; if(credential) credential.password=''; }
}
function onlyDataRow(stdout, columns) {
  const rows=stdout.split(/\r?\n/u).map(x=>x.trim()).filter(x=>/^\d+\|/u.test(x));
  if(rows.length!==1) throw new Error('SQL_OUTPUT_SHAPE_INVALID');
  const cells=rows[0].split('|').map(x=>x.trim());
  if(cells.length!==columns || !/^\d+$/u.test(cells[0])) throw new Error('SQL_OUTPUT_SHAPE_INVALID');
  return cells;
}
// Deliberately single-pass: one lookup, one Cancel, and one exact-ID postcheck.
let stage='LOOKUP';
try {
  const raw=await querySql(`${dir}/open-recovery-identify-exact.sql`,{},true);
  const candidate=onlyDataRow(raw,8);
  const count=BigInt(candidate[0]);
  if(count!==1n) process.stdout.write(`LOOKUP_COUNT=${candidate[0]} CANCEL=NOT_ATTEMPTED\n`);
  else {
    const ids=candidate.slice(1,5);
    if(!ids.every(id=>guid.test(id)) ||
       !['PENDING','CANCELLED'].includes(candidate[5]) || candidate[6]!=='APPLICATION' || candidate[7]!=='1') {
      process.stdout.write('LOOKUP=STATE_OR_GUID_GUARD_MISMATCH CANCEL=NOT_ATTEMPTED\n');
    } else {
      const [operationId,creationRequestId,conversationId,viewId]=ids;
      let cancelConfirmed=candidate[5]==='CANCELLED';
      let cancelSummary='CANCEL_ALREADY_TERMINAL';
      if(candidate[5]==='PENDING') {
        stage='CANCEL';
        let cancelResult;
        try {
          cancelResult=await runLocalQaCase({alias:'A-CHAT',allowedEndpoints:['POST /api/RAG-MarVirtual/screen-registration/v1/cancel']},async(page,session)=>{
            let callbackStage='AUTH_CHECK',requestObserved=false,responseStatus=null;
            try {
              if(session.authentication!=='AUTHENTICATED') return {kind:'CANCEL_NOT_SENT',stage:callbackStage,requestObserved:false,httpStatus:null};
              callbackStage='NAVIGATION';
              await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});
              await page.locator('app-access-admin-page').waitFor({state:'attached'});
              const serviceAvailable=await page.evaluate(()=>{
                const component=window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));
                return typeof component?.screenRegistrationApi?.cancel==='function';
              });
              if(!serviceAvailable) return {kind:'CANCEL_NOT_SENT',stage:'SERVICE_LOOKUP',requestObserved:false,httpStatus:null};
              const matchesCancel=request=>{
                const url=new URL(request.url());
                return request.method()==='POST'&&url.pathname.toLowerCase()==='/api/rag-marvirtual/screen-registration/v1/cancel';
              };
              const onRequest=request=>{if(matchesCancel(request)) requestObserved=true;};
              page.on('request',onRequest);
              const responseWait=page.waitForResponse(response=>matchesCancel(response.request()),{timeout:20000})
                .then(response=>{responseStatus=response.status();return responseStatus;}).catch(()=>null);
              callbackStage='CANCEL_CALL';
              try {
                const apiResult=await page.evaluate(async({operationId,conversationId,viewId})=>{
                  const component=window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));
                  const api=component?.screenRegistrationApi;
                  if(!api||typeof api.cancel!=='function') return {kind:'CANCEL_SERVICE_UNAVAILABLE'};
                  const result=await api.cancel({version:1,conversationId,viewId,operationId,revision:1,status:'PENDING',currentStep:'APPLICATION',targetApplicationId:null,code:null,route:null,title:null,sortOrder:null,resultScreenId:null,canConfirm:false,message:''});
                  return {kind:'CANCEL_RESPONSE',status:result.status,currentStep:result.currentStep,revision:result.revision,
                    idsMatch:result.operationId===operationId&&result.conversationId===conversationId&&result.viewId===viewId,
                    resultScreenId:result.resultScreenId};
                },{operationId,conversationId,viewId});
                const observedStatus=await responseWait;
                page.off('request',onRequest);
                return {kind:apiResult.kind,stage:callbackStage,requestObserved,httpStatus:observedStatus,apiResult};
              } catch {
                const observedStatus=requestObserved?await responseWait:null;
                page.off('request',onRequest);
                return {kind:'CANCEL_CALLBACK_FAILED',stage:callbackStage,requestObserved,httpStatus:observedStatus};
              }
            } catch {
              return {kind:'CANCEL_CALLBACK_FAILED',stage:callbackStage,requestObserved,httpStatus:responseStatus};
            }
          });
        } catch(error) {
          const safe=error?.result;
          cancelResult={kind:'QA_SETUP_FAILED',stage:safe?.stage??'UNKNOWN',authentication:safe?.authentication??'NOT_VERIFIED',requestObserved:false,httpStatus:null};
        }
        const api=cancelResult?.apiResult;
        cancelConfirmed=cancelResult?.kind==='CANCEL_RESPONSE'&&cancelResult.httpStatus===200&&api?.kind==='CANCEL_RESPONSE'&&api?.status==='CANCELLED'&&api?.currentStep==='APPLICATION'&&api?.idsMatch===true&&api?.resultScreenId===null;
        if(!cancelConfirmed) {
          process.stdout.write(`CANCEL=${cancelResult?.kind??'UNKNOWN'} STAGE=${cancelResult?.stage??'UNKNOWN'} REQUEST_OBSERVED=${cancelResult?.requestObserved===true?'true':'false'} HTTP=${cancelResult?.httpStatus??'NONE'}\n`);
        } else cancelSummary='CANCEL_HTTP_200_IDS_MATCH_STATUS_CANCELLED';
      }
      if(cancelConfirmed) {
        stage='POSTCHECK';
        const verify=onlyDataRow(await querySql(`${dir}/open-recovery-verify-cancel.sql`,{OPERATION_ID:operationId,CONVERSATION_ID:conversationId,VIEW_ID:viewId}),7);
        const operationAndScreenPass=verify[0]==='1'&&verify[1]==='CANCELLED'&&verify[2]==='APPLICATION'&&verify[3]===''&&verify[4]==='0';
        const chatRowsZero=verify[5]==='0'&&verify[6]==='0';
        process.stdout.write(`LOOKUP_COUNT=1 INITIAL_STATUS=${candidate[5]} ${cancelSummary} POSTCHECK_OPERATION_COUNT=${verify[0]} POSTCHECK_STATUS=${verify[1]} RESULT_SCREEN_NULL=${verify[3]===''?'true':'false'} RELATED_SCREEN_COUNT=${verify[4]} CONVERSATION_COUNT=${verify[5]} MESSAGE_COUNT=${verify[6]} OPERATION_SCREEN_CHECK=${operationAndScreenPass?'PASS':'FAIL'} CHAT_ROWS=${chatRowsZero?'ZERO':'PRESENT'}\n`);
      }
    }
  }
} catch(error) {
  const safeStage=['LOOKUP','CANCEL','POSTCHECK'].includes(stage)?stage:'UNKNOWN';
  const safeCode=['SQL_OUTPUT_SHAPE_INVALID'].includes(error?.message)?error.message:'SANITIZED_FAILURE';
  process.stdout.write(`RECOVERY_FAILED STAGE=${safeStage} CODE=${safeCode}\n`);
  process.exitCode=1;
}
