import {readFile,writeFile} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {runLocalQaCase} from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const here=dirname(fileURLToPath(import.meta.url));
const fixture=JSON.parse(await readFile(resolve(process.argv[2]),'utf8'));
const scenario=process.env.SPEC013_SCENARIO;
const attempt=process.env.SPEC013_ATTEMPT??'attempt02';
if(fixture.state!=='READY'||fixture.caseId!=='TP-013-01'||!['empty','application-only'].includes(scenario))throw new Error('FIXTURE_OR_SCENARIO_INVALID');
const reportPath=resolve(here,`T018-partial-${scenario}-${fixture.companyCode}-${attempt}.json`);
const result={caseId:'TP-013-02',producer:'Tester',scenario,state:'NOT_RUN',companyCode:fixture.companyCode,applicationCode:fixture.applicationCode,captureRagRequests:0,saveRequests:0};
const allowedEndpoints=['GET /api/RAG-MarVirtual/catalog/summary','POST /api/RAG-MarVirtual/conversations/list','POST /api/RAG-MarVirtual/conversations/open','POST /api/RAG-MarVirtual/context/clear','POST /api/RAG-MarVirtual/company-application-link/v1/companies/search','POST /api/RAG-MarVirtual/company-application-link/v1/applications/search','POST /api/RAG-MarVirtual/company-application-link/v1/status'];
let stage='SESSION';
try{
 const session=await runLocalQaCase({alias:'A-CHAT',allowedEndpoints},async page=>{
  let capture=false;page.on('request',req=>{const p=new URL(req.url()).pathname;if(capture&&p==='/api/RAG-MarVirtual/chat')result.captureRagRequests++;if(p.endsWith('/company-application-link/v1/save'))result.saveRequests++;});
  await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});await page.getByRole('heading',{name:'Asistente para acceso a los sistemas'}).waitFor();
  const sendChat=async text=>{const input=page.getByRole('textbox',{name:'Consulta para el asistente'});await input.fill(text);await page.getByRole('button',{name:'Enviar consulta'}).click();await page.waitForLoadState('networkidle',{timeout:10000}).catch(()=>undefined);};
  const selectTop=async(type,query,name,code)=>{await sendChat(query);const button=page.locator(`[data-selectable-entity="${type}"]`).filter({hasText:name}).last();await button.waitFor({state:'visible',timeout:20000});await button.click();await page.locator(`[data-clipboard-box="${type}"]`).waitFor({state:'visible'});if((await page.locator(`[data-clipboard-box="${type}"]`).getAttribute('data-entity-id'))?.toLowerCase()!==(type==='COMPANY'?fixture.companyId:fixture.applicationId).toLowerCase())throw new Error(`${type}_TOP_ID_MISMATCH`);};
  const selectCapture=async(type,name,code)=>{const placeholder=type==='COMPANY'?'¿Seleccione la compañía? Escribe para buscar y elige una coincidencia.':'¿Seleccione la aplicación? Escribe para buscar y elige una coincidencia.';const input=page.getByPlaceholder(placeholder);await input.waitFor({state:'visible'});await input.fill(type==='COMPANY'?fixture.companyName:fixture.applicationName);await page.getByRole('button',{name:'Enviar consulta'}).click();const choice=page.getByRole('button',{name:`${name} (${code})`,exact:true});await choice.waitFor({state:'visible',timeout:20000});await choice.click();};
  let selectedApplicationName=fixture.applicationName;
  if(scenario==='application-only'){
   stage='SELECT_TOP_APPLICATION';await sendChat('dame las aplicaciones de Transportes El Minero');
   result.ragOutput=await page.locator('.ai-assistant-message').allInnerTexts();
   result.visibleApplicationReferences=await page.locator('[data-selectable-entity="APPLICATION"]').allInnerTexts();
   const app=page.locator('[data-selectable-entity="APPLICATION"]').filter({hasText:'RUTTO WEB'}).last();
   await app.waitFor({state:'visible',timeout:20000});selectedApplicationName=(await app.innerText()).trim();await app.click();
   const box=page.locator('[data-clipboard-box="APPLICATION"]');await box.waitFor({state:'visible'});
   if(!(await box.getAttribute('data-entity-id')))throw new Error('APPLICATION_SELECTION_ID_MISSING');
  }
  else if(await page.locator('[data-clipboard-box="COMPANY"],[data-clipboard-box="APPLICATION"]').count())throw new Error('EMPTY_SCENARIO_HAS_PRESELECTION');
  stage='START_CAPTURE';capture=true;await page.getByRole('button',{name:'Vincular compañía con aplicación'}).click();await page.getByRole('heading',{name:'Capturando vínculo'}).waitFor();
  if(scenario==='empty'){
   stage='EMPTY_SELECT_COMPANY';if(await page.locator('[data-clipboard-box="COMPANY"],[data-clipboard-box="APPLICATION"]').count())throw new Error('EMPTY_CAPTURE_INHERITED_SELECTION');
   await selectCapture('COMPANY',fixture.companyName,fixture.companyCode);
   await page.getByPlaceholder('¿Seleccione la aplicación? Escribe para buscar y elige una coincidencia.').waitFor();
   stage='EMPTY_SELECT_APPLICATION';await selectCapture('APPLICATION',fixture.applicationName,fixture.applicationCode);
  }else{
   stage='APPLICATION_ONLY_SELECT_COMPANY';await page.getByPlaceholder('¿Seleccione la compañía? Escribe para buscar y elige una coincidencia.').waitFor();
   if(await page.getByPlaceholder('¿Seleccione la aplicación? Escribe para buscar y elige una coincidencia.').count())throw new Error('ASKED_FOR_ALREADY_SELECTED_APPLICATION');
   await selectCapture('COMPANY',fixture.companyName,fixture.companyCode);
  }
  stage='REVIEW_NO_SAVE';const review=page.getByRole('region',{name:'Resumen del vínculo'});await review.waitFor();await page.getByRole('button',{name:'Guardar',exact:true}).waitFor({state:'visible'});const text=await review.innerText();if(!text.includes(fixture.companyName)||!text.includes(selectedApplicationName.split('(')[0].trim()))throw new Error('REVIEW_CONTENT_MISMATCH');if(result.captureRagRequests!==0||result.saveRequests!==0)throw new Error('GENERAL_CHAT_OR_SAVE_REQUEST_DURING_CAPTURE');
  result.onlyMissingFieldAsked=true;result.reviewReached=true;result.noMutationBeforeSave=true;result.state='PASS_QA_FOCAL';
  await page.getByRole('button',{name:'Cancelar',exact:true}).click();await page.getByRole('heading',{name:'Capturando vínculo'}).waitFor({state:'detached'});result.cancelRestored=true;
  return{routePath:new URL(page.url()).pathname};
 });result.authentication=session.authentication;result.authorization=session.authorization;result.sessionCleanup=session.cleanup;
}catch(e){result.state='FAIL_QA';result.failureStage=stage;result.failureCode=String(e?.message??'QA_FAILED').replace(/[^A-Z0-9_:-]/gi,'_').slice(0,100);}
result.completedAt=new Date().toISOString();await writeFile(reportPath,`${JSON.stringify(result,null,2)}\n`,{flag:'wx'});console.log(JSON.stringify({state:result.state,caseId:result.caseId,scenario,stage:result.failureStage??'COMPLETE',captureRagRequests:result.captureRagRequests,saveRequests:result.saveRequests,reportPath}));if(result.state!=='PASS_QA_FOCAL')process.exitCode=1;
