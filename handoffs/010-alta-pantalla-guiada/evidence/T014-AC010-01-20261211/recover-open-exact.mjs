import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const appId = '1f617abd-04d7-f111-bf5b-000d3afbe155';
const code = 'QA010_BDACFC9B03D64A38BEB35E36D1B2FCCE';
const route = '/__qa/spec010/t014/bdacfc9b03d64a38beb35e36d1b2fcce';
const apiBase='/api/RAG-MarVirtual';
const evidencePath=resolve('handoffs/010-alta-pantalla-guiada/evidence/T014-AC010-01-20261211/recovery-result.json');
const execFileAsync=promisify(execFile);
const validGuid=value=>typeof value==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
const fragment=value=>validGuid(value)?`${value.slice(0,8)}-…-${value.slice(-12)}`:'INVALID';
let credential, env;
const result={case:'T014 exact-open recovery',phase:'PREFLIGHT_PREVIOUSLY_PASS',query:'NOT_RUN',cancel:'NOT_RUN',postcheck:'NOT_RUN'};

async function sql(query) {
  if(!credential){
    credential=await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'),'DB-DEV');
    env={...process.env,SQLCMDPASSWORD:credential.password}; credential.password='';
  }
  const {stdout}=await execFileAsync('sqlcmd',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','4096','-W','-s','|','-Q',query],{env,windowsHide:true,encoding:'utf8',timeout:30000,maxBuffer:1024*1024});
  return stdout.split(/\r?\n/u).map(x=>x.trim()).filter(Boolean);
}

try {
  const identifyQuery=`SET NOCOUNT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'); SELECT CONCAT(N'APP|',(SELECT COUNT_BIG(*) FROM security.Applications WHERE Id=@App AND Code=N'HINEBA' AND IsActive=1)); SELECT CONCAT(N'OPS|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE TargetApplicationId=@App AND Code=N'${code}' AND Route=N'${route}')); SELECT CONCAT(N'OP|',CONVERT(varchar(36),OperationId),N'|',CONVERT(varchar(36),CreationRequestId),N'|',CONVERT(varchar(36),ConversationId),N'|',CONVERT(varchar(36),ViewId),N'|',CONVERT(varchar(36),TargetApplicationId),N'|',Status,N'|',CurrentStep,N'|',Revision,N'|',COALESCE(CONVERT(varchar(20),ResultScreenId),N''),N'|',COALESCE(Code,N''),N'|',COALESCE(Route,N''),N'|',COALESCE(Title,N''),N'|',COALESCE(CONVERT(varchar(20),SortOrder),N'')) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE TargetApplicationId=@App AND Code=N'${code}' AND Route=N'${route}'; SELECT CONCAT(N'SCREENS|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND (Code=N'${code}' OR Route=N'${route}'))); SELECT CONCAT(N'ROLESCREENS|',(SELECT COUNT_BIG(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE s.ApplicationId=@App AND (s.Code=N'${code}' OR s.Route=N'${route}')));`;
  const lines=await sql(identifyQuery);
  const appRow=lines.find(x=>x.startsWith('APP|'))?.split('|');
  const opsRow=lines.find(x=>x.startsWith('OPS|'))?.split('|');
  const opRows=lines.filter(x=>x.startsWith('OP|')).map(x=>x.split('|'));
  const screenRow=lines.find(x=>x.startsWith('SCREENS|'))?.split('|');
  const roleRow=lines.find(x=>x.startsWith('ROLESCREENS|'))?.split('|');
  result.query='COMPLETE';
  result.applicationActiveCount=appRow?.[1]??'UNKNOWN';
  result.candidateCount=opsRow?.[1]??'UNKNOWN';
  result.screenCount=screenRow?.[1]??'UNKNOWN';
  result.roleScreenCount=roleRow?.[1]??'UNKNOWN';
  if(opRows.length===1){
    const r=opRows[0];
    result.operation={operationId:fragment(r[1]),creationRequestId:fragment(r[2]),conversationId:fragment(r[3]),viewId:fragment(r[4]),targetApplicationId:fragment(r[5]),status:r[6],currentStep:r[7],revision:r[8],resultScreenId:r[9]||null,codeMatch:r[10]===code,routeMatch:r[11]===route};
  }
  if(appRow?.[1]!=='1'||opsRow?.[1]!=='1'||opRows.length!==1||screenRow?.[1]!=='0'||roleRow?.[1]!=='0'){
    result.outcome='STOPPED_GUARD_MISMATCH';
  } else {
    const row=opRows[0];
    const ids={operationId:row[1],creationRequestId:row[2],conversationId:row[3],viewId:row[4],targetApplicationId:row[5]};
    const valid=Object.values(ids).every(validGuid)&&row[5].toLowerCase()===appId&&row[6]==='PENDING'&&row[7]==='REVIEW'&&row[9]===''&&row[10]===code&&row[11]===route&&Number(row[8])>=1;
    if(!valid){
      result.outcome='STOPPED_OPERATION_INCOMPATIBLE';
    } else {
      const allowedEndpoints=[`POST ${apiBase}/screen-registration/v1/cancel`];
      await runLocalQaCase({alias:'A-CHAT',headless:true,allowedEndpoints},async page=>{
        const cancelBody=await page.evaluate(async ({operationId,conversationId,viewId})=>{
          const element=document.querySelector('app-access-admin-page');
          const component=window.ng?.getComponent?.(element);
          const api=component?.screenRegistrationApi;
          if(!api||typeof api.cancel!=='function') return {kind:'SERVICE_UNAVAILABLE'};
          try {
            const response=await api.cancel({operationId,conversationId,viewId});
            return {kind:'RESPONSE',status:response?.status??null,operationId:response?.operationId??null,resultScreenId:response?.resultScreenId??null};
          } catch { return {kind:'REQUEST_FAILED'}; }
        },{operationId:ids.operationId,conversationId:ids.conversationId,viewId:ids.viewId});
        result.cancel=cancelBody?.kind==='RESPONSE'?{httpObserved:true,status:cancelBody.status,operationIdMatch:cancelBody.operationId===ids.operationId,resultScreenId:cancelBody.resultScreenId}:cancelBody?.kind??'UNKNOWN';
      });
      if(result.cancel?.status==='CANCELLED'&&result.cancel.operationIdMatch===true&&result.cancel.resultScreenId===null){
        const post=`SET NOCOUNT ON; DECLARE @App uniqueidentifier=CONVERT(uniqueidentifier,N'${appId}'),@Op uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.operationId}'),@Req uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.creationRequestId}'),@Conv uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.conversationId}'),@View uniqueidentifier=CONVERT(uniqueidentifier,N'${ids.viewId}'); SELECT CONCAT(N'POST|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND TargetApplicationId=@App AND Status='CANCELLED' AND CurrentStep='REVIEW' AND ResultScreenId IS NULL),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE ApplicationId=@App AND (Code=N'${code}' OR Route=N'${route}')),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId WHERE s.ApplicationId=@App AND (s.Code=N'${code}' OR s.Route=N'${route}')),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conv),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conv));`;
        const postLines=await sql(post);
        const postRow=postLines.find(x=>x.startsWith('POST|'))??'NO_POSTCHECK_ROW';
        result.postcheck=postRow;
        result.outcome=postRow==='POST|1|0|0|0|0'?'CANCEL_AND_POSTCHECK_PASS':'POSTCHECK_MISMATCH';
      } else {
        result.outcome='CANCEL_NOT_CONFIRMED';
      }
    }
  }
} catch(error){
  result.outcome='READ_OR_SESSION_FAILED';
  result.failure=typeof error?.code==='string'&&/^[A-Z0-9_]{1,32}$/u.test(error.code)?error.code:'SANITIZED_FAILURE';
} finally {
  if(env) delete env.SQLCMDPASSWORD;
  env=undefined;
  if(credential) credential.password='';
  await writeFile(evidencePath,`${JSON.stringify(result,null,2)}\n`,{flag:'wx'}).catch(()=>undefined);
  process.stdout.write(`OUTCOME=${result.outcome??'UNKNOWN'} APP=${result.applicationActiveCount??'NOT_READ'} CANDIDATES=${result.candidateCount??'NOT_READ'} STATUS=${result.operation?.status??'UNKNOWN'} STEP=${result.operation?.currentStep??'UNKNOWN'} SCREEN=${result.screenCount??'UNKNOWN'} ROLESCREEN=${result.roleScreenCount??'UNKNOWN'} CANCEL=${result.cancel?.status??result.cancel??'NOT_RUN'} POSTCHECK=${result.postcheck??'NOT_RUN'}\n`);
}
