import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFileAsync=promisify(execFile);
const dir=resolve('handoffs/010-alta-pantalla-guiada/evidence/T014-AC010-01-20261211');
const resultPath=resolve(dir,'recover-correlators-and-cancel-once-attempt-02-result.json');
const fragments={operationId:{prefix:'A7B22E66',suffix:'E26E6D4E5CC1'},creationRequestId:{prefix:'B1ED7AE2',suffix:'05EEA5A6D902'},conversationId:{prefix:'1C397891',suffix:'6AE76782682A'},viewId:{prefix:'8AD16EF9',suffix:'C5C5A5137904'}};
const api='/api/RAG-MarVirtual/screen-registration/v1/cancel';
const guid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(v);
const fragment=v=>guid(v)?`${v.slice(0,8)}-…-${v.slice(-12)}`:null;
const matches=(v,f)=>guid(v)&&v.slice(0,8).toUpperCase()===f.prefix&&v.slice(-12).toUpperCase()===f.suffix;
let credential,env,ids;
const result={task:'T014 AC-010-01 exact candidate correlator recovery and conditional single Cancel',startedAt:new Date().toISOString(),preflight:'NOT_RUN',read:'NOT_RUN',actorCount:null,candidateCount:null,candidate:null,stage:'SQL_PREFLIGHT',cancelRequestCount:0,cancel:'NOT_RUN',postcheck:'NOT_RUN',outcome:'BLOCKED'};
async function preflight(){const {stdout}=await execFileAsync('node',[resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs')],{windowsHide:true,encoding:'utf8',timeout:45000,maxBuffer:1024*1024});const line=stdout.split(/\r?\n/u).map(x=>x.trim()).find(x=>x.startsWith('SQL_PREFLIGHT='))??'SQL_PREFLIGHT=NO_RESULT';result.preflight=line;if(line!=='SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0')throw new Error('PREFLIGHT_FAILED');}
async function sql(sqlText){if(!credential){credential=await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'),'DB-DEV');env={...process.env,SQLCMDPASSWORD:credential.password};credential.password='';}const {stdout}=await execFileAsync('sqlcmd',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','2048','-W','-s','|','-Q',sqlText],{env,windowsHide:true,encoding:'utf8',timeout:30000,maxBuffer:1024*1024});return stdout.split(/\r?\n/u).map(x=>x.trim()).filter(Boolean);}
function writeResult(){return writeFile(resultPath,`${JSON.stringify(result,null,2)}\n`,{flag:'wx'});}
try{
 await preflight();
 result.stage='EXACT_READ';
 const readSql=`SET NOCOUNT ON; WITH Actor AS (SELECT Id FROM security.Users WHERE Email=N'vladyhm@gmail.com'), Candidates AS (SELECT o.OperationId,o.CreationRequestId,o.ConversationId,o.ViewId,o.Status,o.CurrentStep,o.TargetApplicationId,o.Code,o.Route,o.CreatedAtUtc FROM MARVIRTUAL.ScreenRegistrationOperations o JOIN Actor a ON a.Id=o.UserId WHERE o.Status='PENDING' AND o.CurrentStep='APPLICATION' AND o.TargetApplicationId IS NULL AND o.Code IS NULL AND o.Route IS NULL AND o.CreatedAtUtc>='2026-12-11T20:04:00' AND o.CreatedAtUtc<='2026-12-11T20:06:00' AND LEFT(CONVERT(varchar(36),o.OperationId),8)=N'A7B22E66' AND RIGHT(CONVERT(varchar(36),o.OperationId),12)=N'E26E6D4E5CC1') SELECT CONCAT(N'META|',(SELECT COUNT_BIG(*) FROM Actor),N'|',(SELECT COUNT_BIG(*) FROM Candidates)) UNION ALL SELECT CONCAT(N'ROW|',CONVERT(varchar(36),OperationId),N'|',CONVERT(varchar(36),CreationRequestId),N'|',CONVERT(varchar(36),ConversationId),N'|',CONVERT(varchar(36),ViewId),N'|',Status,N'|',CurrentStep,N'|',COALESCE(CONVERT(varchar(36),TargetApplicationId),N''),N'|',COALESCE(Code,N''),N'|',COALESCE(Route,N'')) FROM Candidates;`;
 const lines=await sql(readSql); result.read='COMPLETE';
 const meta=lines.find(x=>x.startsWith('META|'))?.split('|')??[]; result.actorCount=Number(meta[1]); result.candidateCount=Number(meta[2]);
 const rows=lines.filter(x=>x.startsWith('ROW|')).map(x=>x.split('|'));
 if(result.actorCount!==1||result.candidateCount!==1||rows.length!==1){result.outcome='STOPPED_CANDIDATE_COUNT_MISMATCH';result.stage='STOPPED_BEFORE_CANCEL';}
 else {
   const r=rows[0]; ids={operationId:r[1],creationRequestId:r[2],conversationId:r[3],viewId:r[4]};
   const same=matches(ids.operationId,fragments.operationId)&&matches(ids.creationRequestId,fragments.creationRequestId)&&matches(ids.conversationId,fragments.conversationId)&&matches(ids.viewId,fragments.viewId)&&r[5]==='PENDING'&&r[6]==='APPLICATION'&&r[7]===''&&r[8]===''&&r[9]==='';
   result.candidate={operationId:fragment(ids.operationId),creationRequestId:fragment(ids.creationRequestId),conversationId:fragment(ids.conversationId),viewId:fragment(ids.viewId),status:r[5],currentStep:r[6],targetApplicationIdNull:r[7]==='',codeNull:r[8]==='',routeNull:r[9]==='',sameAsDocumentedCandidate:same};
   if(!same){result.outcome='STOPPED_CANDIDATE_ID_MISMATCH';result.stage='STOPPED_BEFORE_CANCEL';}
   else {
     result.stage='READ_CONFIRMED_WAITING_FOR_CONDITIONAL_CANCEL';
     process.stdout.write(`PHASE1=PREFLIGHT_PASS READ_COMPLETE ACTOR=${result.actorCount} CANDIDATES=${result.candidateCount} FRAGMENTS_MATCH=true STATUS=PENDING STEP=APPLICATION TARGET_CODE_ROUTE_NULL=true\n`);
     const rl=createInterface({input:process.stdin,output:process.stdout,crlfDelay:Infinity});
     const answer=(await rl.question('WAITING_FOR_COORDINATOR_CONTINUE> ')).trim(); rl.close();
     if(answer!=='CONTINUE'){result.outcome='STOPPED_NO_CONTINUE_SIGNAL';result.stage='STOPPED_BEFORE_CANCEL';}
     else {
       result.stage='CANCEL';
       await runLocalQaCase({alias:'A-CHAT',headless:true,allowedEndpoints:[`POST ${api}`]},async page=>{
         page.on('request',req=>{try{if(req.method()==='POST'&&new URL(req.url()).pathname.toLowerCase()===api.toLowerCase())result.cancelRequestCount++;}catch{}});
         await page.locator('app-access-admin-page').waitFor({state:'attached',timeout:20000});
         const cancel=await page.evaluate(async idsToCancel=>{
           const component=window.ng?.getComponent?.(document.querySelector('app-access-admin-page'));
           const service=component?.screenRegistrationApi;
           if(!service||typeof service.cancel!=='function')return {kind:'SERVICE_UNAVAILABLE'};
           try{const body=await service.cancel({operationId:idsToCancel.operationId,conversationId:idsToCancel.conversationId,viewId:idsToCancel.viewId});return {kind:'RESPONSE',status:body?.status??null,operationId:body?.operationId??null,resultScreenId:body?.resultScreenId??null,currentStep:body?.currentStep??null};}catch{return {kind:'REQUEST_FAILED'};}
         },ids);
         result.cancel=cancel?.kind==='RESPONSE'?{kind:cancel.kind,status:cancel.status,operationIdMatch:cancel.operationId?.toLowerCase()===ids.operationId.toLowerCase(),resultScreenId:cancel.resultScreenId,currentStep:cancel.currentStep}:cancel?.kind??'UNKNOWN';
       });
       if(result.cancelRequestCount===1&&result.cancel?.status==='CANCELLED'&&result.cancel.operationIdMatch===true&&result.cancel.resultScreenId===null){
         result.stage='POSTCHECK';
         const postSql=`SET NOCOUNT ON; DECLARE @UserId uniqueidentifier=(SELECT Id FROM security.Users WHERE Email=N'vladyhm@gmail.com'),@Op uniqueidentifier='${ids.operationId}',@Req uniqueidentifier='${ids.creationRequestId}',@Conv uniqueidentifier='${ids.conversationId}',@View uniqueidentifier='${ids.viewId}'; WITH X AS (SELECT OperationId,CreationRequestId,ConversationId,ViewId,Status,CurrentStep,TargetApplicationId,Code,Route,ResultScreenId FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@Op AND CreationRequestId=@Req AND ConversationId=@Conv AND ViewId=@View AND UserId=@UserId) SELECT CONCAT(N'POSTCHECK|',(SELECT COUNT_BIG(*) FROM X),N'|',(SELECT COUNT_BIG(*) FROM X WHERE Status='CANCELLED' AND CurrentStep='APPLICATION' AND TargetApplicationId IS NULL AND Code IS NULL AND Route IS NULL AND ResultScreenId IS NULL),N'|',(SELECT COUNT_BIG(*) FROM security.Screens WHERE Id IN (SELECT ResultScreenId FROM X WHERE ResultScreenId IS NOT NULL)),N'|',(SELECT COUNT_BIG(*) FROM security.RoleScreens WHERE ScreenId IN (SELECT ResultScreenId FROM X WHERE ResultScreenId IS NOT NULL)),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conv),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conv));`;
         const post= (await sql(postSql)).find(x=>x.startsWith('POSTCHECK|'))??'POSTCHECK|NO_RESULT'; result.postcheck=post; result.outcome=post==='POSTCHECK|1|1|0|0|0|0'?'CANCEL_AND_POSTCHECK_PASS':'POSTCHECK_MISMATCH';
       } else {result.outcome='CANCEL_NOT_VERIFIED';result.stage='STOPPED_AFTER_CANCEL_ATTEMPT';}
     }
   }
 }
} catch(error){result.outcome=error?.message==='PREFLIGHT_FAILED'?'BLOCKED_PREFLIGHT':error?.message==='QA_CASE_SETUP_FAILED'?'BLOCKED_QA_SESSION':'READ_OR_CANCEL_FAILED';result.failureCode=/^[A-Z0-9_]{1,48}$/u.test(error?.message??'')?error.message:'SANITIZED_FAILURE';}
finally{if(env)delete env.SQLCMDPASSWORD;if(credential)credential.password='';await mkdir(dir,{recursive:true});await writeResult();process.stdout.write(`FINAL OUTCOME=${result.outcome} PREFLIGHT=${result.preflight} READ=${result.read} ACTOR=${result.actorCount??'NONE'} CANDIDATES=${result.candidateCount??'NONE'} CANCEL_REQUESTS=${result.cancelRequestCount} CANCEL=${result.cancel?.status??result.cancel??'NOT_RUN'} POSTCHECK=${result.postcheck}\n`);}