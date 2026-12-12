import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFileAsync = promisify(execFile);
const dir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T019-AC010-05-code-empty-20261211');
const api = '/api/RAG-MarVirtual';
const screen = `${api}/screen-registration/v1`;
const allowedEndpoints = [
  `POST ${api}/application-selector/v1/search`,
  `POST ${screen}/open`, `POST ${screen}/capture`, `POST ${screen}/cancel`,
];
const guid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(value);
const short = value => guid(value) ? `${value.slice(0,8)}-…-${value.slice(-12)}` : null;
const pathOf = req => { try { return new URL(req.url()).pathname.toLowerCase(); } catch { return ''; } };
const waitResponse = (page, endpoint) => page.waitForResponse(r => r.request().method()==='POST' && pathOf(r.request())===`${api}${endpoint}`.toLowerCase(), {timeout:30000});
const sqlPreflight = async () => {
  const {stdout} = await execFileAsync('node',[resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs')],{windowsHide:true,encoding:'utf8',timeout:45000});
  if(!stdout.trim().split(/\r?\n/u).includes('SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0')) throw new Error('SQL_PREFLIGHT_FAILED');
  return 'PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0';
};
const postcheck = async ids => {
  const preflight = await sqlPreflight();
  const cred = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'),'DB-DEV');
  const env = {...process.env,SQLCMDPASSWORD:cred.password}; cred.password='';
  try {
    const sql = `SET NOCOUNT ON; DECLARE @O uniqueidentifier='${ids.operationId}',@C uniqueidentifier='${ids.conversationId}',@V uniqueidentifier='${ids.viewId}'; WITH X AS(SELECT OperationId,ConversationId,ViewId,Status,ResultScreenId FROM MARVIRTUAL.ScreenRegistrationOperations WHERE OperationId=@O AND ConversationId=@C AND ViewId=@V) SELECT CONCAT(N'POSTCHECK|',(SELECT COUNT_BIG(*) FROM X),N'|',COALESCE((SELECT MAX(Status) FROM X),N''),N'|',COALESCE((SELECT MAX(CONVERT(varchar(20),ResultScreenId)) FROM X),N''),N'|',(SELECT COUNT_BIG(s.Id) FROM X LEFT JOIN security.Screens s ON s.Id=X.ResultScreenId),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations c JOIN X ON X.ConversationId=c.ConversationId),N'|',(SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages m JOIN X ON X.ConversationId=m.ConversationId));`;
    const {stdout}=await execFileAsync('sqlcmd',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','4096','-W','-s','|','-Q',sql],{env,windowsHide:true,encoding:'utf8',timeout:30000,maxBuffer:1024*1024});
    const fields=stdout.split(/\r?\n/u).map(x=>x.trim()).find(x=>x.startsWith('POSTCHECK|'))?.split('|')??[];
    const pass=fields.length===7&&fields[1]==='1'&&fields[2]==='CANCELLED'&&fields[3]===''&&fields[4]==='0'&&fields[5]==='0'&&fields[6]==='0';
    return {preflight,result:pass?'PASS_FOCAL':'FAIL',oneCancelledOperation:fields[1]??null,state:fields[2]??null,resultScreenIdNull:fields[3]==='',screenCount:fields[4]??null,temporaryConversationCount:fields[5]??null,temporaryMessageCount:fields[6]??null};
  } finally { delete env.SQLCMDPASSWORD; }
};
const result={case:'T019 / AC-010-05 Code vacío + Unicode + corrección desde REVIEW, sin Confirm/Guardar',observedAt:new Date().toISOString(),viewport:{width:1440,height:900},browser:null,sqlPreflight:'NOT_RUN',stage:'NOT_STARTED',outcome:'PARTIAL',openStatus:null,creationRequestId: null,ids:null,applicationSearch:null,applicationSelected:null,codeEmpty:{buttonDisabled:null,correctionText:null,applicationRetained:null,captureRequests:0},unicode:{code:null,codeAccepted:null,route:null,routeAccepted:null,title:null,titleAccepted:null,summaryPass:null},reviewCorrection:{routeCorrected:null,otherValuesRetained:null,reviewRestored:null},cancel:{http:null,state:null,operationIdMatch:null},postcheck:{result:'NOT_RUN'},captureRequests:0,chatRequests:0,confirmOrSaveRequests:0,noConfirmOrSave:true,errorCode:null};
let ids=null, cancelAttempted=false, captureCount=0;
const input='.ai-main-card input[name="question"]';
try {
  result.sqlPreflight=await sqlPreflight();
  await runLocalQaCase({alias:'A-CHAT',headless:true,allowedEndpoints},async(page,session)=>{
    result.browser=session.browserVersion??null;
    await page.setViewportSize(result.viewport);
    page.on('request',req=>{
      const path=pathOf(req);
      if(req.method()==='POST'&&path===`${screen}/capture`.toLowerCase()) captureCount++;
      if(req.method()==='POST'&&path===`${api}/chat`.toLowerCase()) result.chatRequests++;
      if(req.method()==='POST'&&(path===`${screen}/confirm`.toLowerCase()||path.includes('/save'))) result.confirmOrSaveRequests++;
      if(req.method()==='POST'&&path===`${screen}/open`.toLowerCase()){
        try { const body=req.postDataJSON(); if(guid(body?.creationRequestId)) result.creationRequestId=short(body.creationRequestId); } catch {}
      }
    });
    const assert=(ok,code)=>{if(!ok)throw new Error(code);};
    try {
      result.stage='OPEN';
      const openWait=waitResponse(page,'/screen-registration/v1/open');
      await page.getByRole('button',{name:'Dar de alta una pantalla',exact:true}).waitFor({state:'visible',timeout:20000});
      await page.getByRole('button',{name:'Dar de alta una pantalla',exact:true}).click();
      const openResp=await openWait; result.openStatus=openResp.status(); assert(openResp.ok(),'OPEN_FAILED');
      const opened=await openResp.json();
      assert(opened?.status==='PENDING'&&opened?.currentStep==='APPLICATION'&&guid(opened?.operationId)&&guid(opened?.conversationId)&&guid(opened?.viewId),'OPEN_SHAPE_INVALID');
      ids={operationId:opened.operationId,conversationId:opened.conversationId,viewId:opened.viewId};
      result.ids={operationId:short(ids.operationId),conversationId:short(ids.conversationId),viewId:short(ids.viewId)};
      const searchWait=waitResponse(page,'/application-selector/v1/search');
      await page.locator(input).fill('HINEBA');
      await page.getByRole('button',{name:'Buscar aplicación',exact:true}).click();
      const searchResp=await searchWait; assert(searchResp.ok(),'APP_SEARCH_FAILED');
      const searchBody=await searchResp.json();
      const matches=(Array.isArray(searchBody?.items)?searchBody.items:[]).filter(x=>x?.name==='HINEBA'&&x?.code==='HINEBA'&&guid(x?.applicationId));
      result.applicationSearch={matchCount:matches.length,responseCount:searchBody?.items?.length??null}; assert(matches.length===1,'HINEBA_NOT_UNIQUE');
      result.stage='SELECT_APPLICATION';
      const selectWait=waitResponse(page,'/screen-registration/v1/capture');
      await page.getByRole('button',{name:'HINEBA (HINEBA)',exact:true}).click();
      const selectResp=await selectWait; assert(selectResp.ok(),'APP_SELECT_FAILED');
      const selected=await selectResp.json(); result.applicationSelected=selected?.targetApplicationId===matches[0].applicationId&&selected?.currentStep==='CODE';
      assert(result.applicationSelected,'APP_NOT_RETAINED');
      result.stage='CODE_EMPTY';
      const beforeEmpty=captureCount;
      await page.locator(input).fill('');
      const submit=page.getByRole('button',{name:'Capturar dato de pantalla',exact:true});
      result.codeEmpty.buttonDisabled=await submit.isDisabled();
      result.codeEmpty.correctionText=(await page.locator('.ai-main-card [role="alert"]').innerText().catch(()=>'' )).trim()||null;
      result.codeEmpty.applicationRetained=(await page.locator('.company-guided-capture').innerText()).includes('HINEBA (HINEBA)');
      result.codeEmpty.captureRequests=captureCount-beforeEmpty;
      await page.screenshot({path:resolve(dir,'code-empty-visible-1440x900.png'),fullPage:false});
      assert(result.codeEmpty.buttonDisabled&&result.codeEmpty.applicationRetained&&result.codeEmpty.captureRequests===0,'EMPTY_CODE_GUARD_NOT_AS_EXPECTED');
      result.stage='UNICODE_CODE';
      const code=`Ñandú-${randomUUID().slice(0,8)}`; result.unicode.code=code;
      const codeWait=waitResponse(page,'/screen-registration/v1/capture'); await page.locator(input).fill(code); await submit.click();
      const codeResp=await codeWait; const codeState=await codeResp.json(); result.unicode.codeAccepted=codeResp.ok()&&codeState?.currentStep==='ROUTE'&&codeState?.code===code; assert(result.unicode.codeAccepted,'UNICODE_CODE_FAILED');
      result.stage='UNICODE_ROUTE';
      const route=`/qa/t019/ñandú/${randomUUID().slice(0,8)}`; result.unicode.route=route;
      const routeWait=waitResponse(page,'/screen-registration/v1/capture'); await page.locator(input).fill(route); await submit.click();
      const routeResp=await routeWait; const routeState=await routeResp.json(); result.unicode.routeAccepted=routeResp.ok()&&routeState?.currentStep==='TITLE_OPTIONAL'&&routeState?.route===route; assert(result.unicode.routeAccepted,'UNICODE_ROUTE_FAILED');
      result.stage='UNICODE_TITLE';
      const title='Pantalla Ñandú'; result.unicode.title=title;
      const titleWait=waitResponse(page,'/screen-registration/v1/capture'); await page.locator(input).fill(title); await submit.click();
      const titleResp=await titleWait; const titleState=await titleResp.json(); result.unicode.titleAccepted=titleResp.ok()&&titleState?.currentStep==='SORT_ORDER_OPTIONAL'&&titleState?.title===title; assert(result.unicode.titleAccepted,'UNICODE_TITLE_FAILED');
      result.stage='SKIP_SORT_ORDER';
      const skipWait=waitResponse(page,'/screen-registration/v1/capture'); await page.getByRole('button',{name:'Omitir orden',exact:true}).click();
      const skipResp=await skipWait; const skipState=await skipResp.json(); assert(skipResp.ok()&&skipState?.currentStep==='REVIEW','SORT_ORDER_SKIP_FAILED');
      const review=page.getByRole('region',{name:'Resumen de pantalla'});
      let summary=await review.innerText(); result.unicode.summaryPass=summary.includes('HINEBA')&&summary.includes(code)&&summary.includes(route)&&summary.includes(title)&&summary.includes('Orden: Omitido'); assert(result.unicode.summaryPass,'UNICODE_REVIEW_SUMMARY_FAILED');
      await page.screenshot({path:resolve(dir,'unicode-review-before-edit-1440x900.png'),fullPage:false});
      result.stage='EDIT_ROUTE_FROM_REVIEW';
      const routeRow=review.locator('p').filter({hasText:'Ruta:'}); await routeRow.getByRole('button',{name:'Editar',exact:true}).click();
      assert(await page.locator(input).isVisible(),'REVIEW_EDIT_INPUT_MISSING');
      const correctedRoute=`${route}-v2`;
      const editWait=waitResponse(page,'/screen-registration/v1/capture'); await page.locator(input).fill(correctedRoute); await submit.click();
      const editResp=await editWait; const editState=await editResp.json(); result.reviewCorrection.routeCorrected=editResp.ok()&&editState?.currentStep==='REVIEW'&&editState?.route===correctedRoute;
      const reviewAfter=page.getByRole('region',{name:'Resumen de pantalla'}); const finalSummary=await reviewAfter.innerText();
      result.reviewCorrection.otherValuesRetained=finalSummary.includes('HINEBA')&&finalSummary.includes(code)&&finalSummary.includes(title)&&finalSummary.includes('Orden: Omitido');
      result.reviewCorrection.reviewRestored=finalSummary.includes(correctedRoute);
      await page.screenshot({path:resolve(dir,'unicode-review-after-edit-1440x900.png'),fullPage:false});
      assert(result.reviewCorrection.routeCorrected&&result.reviewCorrection.otherValuesRetained&&result.reviewCorrection.reviewRestored,'REVIEW_CORRECTION_FAILED');
    } finally {
      if(ids&&!cancelAttempted){
        cancelAttempted=true; result.stage='CANCEL';
        try { const cancelWait=waitResponse(page,'/screen-registration/v1/cancel'); await page.getByRole('button',{name:'Cancelar',exact:true}).click({timeout:10000}); const cancelResp=await cancelWait; result.cancel.http=cancelResp.status(); const body=await cancelResp.json(); result.cancel.state=body?.status??null; result.cancel.operationIdMatch=body?.operationId?.toLowerCase()===ids.operationId.toLowerCase(); }
        catch { result.cancel.state??='CANCEL_NOT_OBSERVED'; }
      }
      result.captureRequests=captureCount;
    }
  });
} catch(error) { result.errorCode=/^[A-Z0-9_]{1,64}$/u.test(error?.message??'')?error.message:'SCENARIO_FAILED'; }
if(ids&&cancelAttempted&&result.cancel.state==='CANCELLED'&&result.cancel.operationIdMatch===true){try{result.postcheck=await postcheck(ids);}catch(error){result.postcheck={result:'NOT_RUN',errorCode:/^[A-Z0-9_]{1,64}$/u.test(error?.message??'')?error.message:'POSTCHECK_FAILED'};}}
result.outcome=result.codeEmpty.buttonDisabled===true&&result.codeEmpty.applicationRetained===true&&result.codeEmpty.captureRequests===0&&result.cancel.http===200&&result.cancel.state==='CANCELLED'&&result.cancel.operationIdMatch===true&&result.postcheck?.result==='PASS_FOCAL'&&result.unicode.codeAccepted===true&&result.unicode.routeAccepted===true&&result.unicode.titleAccepted===true&&result.reviewCorrection.routeCorrected===true&&result.reviewCorrection.otherValuesRetained===true&&result.reviewCorrection.reviewRestored===true?'PASS_FOCAL':'PARTIAL';
if(result.confirmOrSaveRequests!==0)result.outcome='PARTIAL';
await mkdir(dir,{recursive:true});
await writeFile(resolve(dir,'code-empty-and-unverified-result.json'),`${JSON.stringify(result,null,2)}\n`);
process.stdout.write(`${result.outcome} stage=${result.stage} codeEmptyDisabled=${result.codeEmpty.buttonDisabled} emptyCaptureCalls=${result.codeEmpty.captureRequests} unicode=${result.unicode.codeAccepted}/${result.unicode.routeAccepted}/${result.unicode.titleAccepted} reviewCorrection=${result.reviewCorrection.routeCorrected} cancel=${result.cancel.state} postcheck=${result.postcheck?.result??'NOT_RUN'} error=${result.errorCode??'NONE'}\n`);