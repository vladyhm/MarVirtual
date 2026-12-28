import {readFile,writeFile} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {runLocalQaCase} from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const here=dirname(fileURLToPath(import.meta.url));const fixture=JSON.parse(await readFile(resolve(process.argv[2]),'utf8'));
const attempt=process.env.SPEC013_ATTEMPT??'attempt01';const reportPath=resolve(here,`T018-concurrent-uncertain-${fixture.companyCode}-${attempt}.json`);
if(fixture.state!=='READY'||fixture.caseId!=='TP-013-01'||fixture.companyIsActive!==1||fixture.applicationIsActive!==1)throw new Error('ACTIVE_FIXTURE_REQUIRED');
const allowedEndpoints=['GET /api/RAG-MarVirtual/catalog/summary','POST /api/RAG-MarVirtual/conversations/list','POST /api/RAG-MarVirtual/conversations/open','POST /api/RAG-MarVirtual/context/clear','POST /api/RAG-MarVirtual/company-application-link/v1/companies/search','POST /api/RAG-MarVirtual/company-application-link/v1/applications/search','POST /api/RAG-MarVirtual/company-application-link/v1/status','POST /api/RAG-MarVirtual/company-application-link/v1/save'];
const result={caseId:'TP-013-07',producer:'Tester',state:'NOT_RUN',companyCode:fixture.companyCode,applicationCode:fixture.applicationCode,saveUiRequests:0,concurrentApiStatuses:[],concurrentApiStates:[]};let stage='SESSION';
try{
 const session=await runLocalQaCase({alias:'A-CHAT',allowedEndpoints},async page=>{
  await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});await page.getByRole('heading',{name:'Asistente para acceso a los sistemas'}).waitFor();
  const selectCapture=async(type,name,code)=>{const p=type==='COMPANY'?'¿Seleccione la compañía? Escribe para buscar y elige una coincidencia.':'¿Seleccione la aplicación? Escribe para buscar y elige una coincidencia.';await page.getByPlaceholder(p).waitFor();await page.locator('input[name="question"]').fill(type==='COMPANY'?fixture.companyName:fixture.applicationName);await page.getByRole('button',{name:'Enviar consulta'}).click();await page.getByRole('button',{name:`${name} (${code})`,exact:true}).waitFor({state:'visible',timeout:20000});await page.getByRole('button',{name:`${name} (${code})`,exact:true}).click();};
  stage='OPEN_EMPTY_CAPTURE';await page.getByRole('button',{name:'Vincular compañía con aplicación'}).click();await page.getByRole('heading',{name:'Capturando vínculo'}).waitFor();
  stage='SELECT_SYNTHETIC_PAIR';await selectCapture('COMPANY',fixture.companyName,fixture.companyCode);await selectCapture('APPLICATION',fixture.applicationName,fixture.applicationCode);
  stage='INITIAL_MISSING';await page.getByRole('button',{name:'Guardar',exact:true}).waitFor({state:'visible',timeout:20000});
  let fetchStarted=false;let releaseFetch;const intercepted=new Promise(resolveStarted=>{releaseFetch=resolveStarted;});
  await page.route('**/api/RAG-MarVirtual/company-application-link/v1/save',async route=>{
   result.saveUiRequests++;
   try{
    const pair=await Promise.all([route.fetch(),route.fetch()]);
    for(const response of pair){result.concurrentApiStatuses.push(response.status());try{const payload=await response.json();result.concurrentApiStates.push(typeof payload?.state==='string'?payload.state:'UNKNOWN');}catch{result.concurrentApiStates.push('NO_BODY');}}
    fetchStarted=true;releaseFetch();await route.abort('failed');
   }catch(error){result.routeFailureCode=String(error?.message??'ROUTE_FAILED').replace(/[^A-Z0-9_:-]/gi,'_').slice(0,80);fetchStarted=true;releaseFetch();await route.abort('failed').catch(()=>undefined);}
  });
  stage='SAVE_TWO_CONCURRENT_API_REQUESTS_AND_DROP_UI_RESPONSE';await page.getByRole('button',{name:'Guardar',exact:true}).click();await intercepted;
  await page.getByText('No se confirmó el guardado. Consulta el estado antes de volver a intentarlo.',{exact:true}).waitFor({timeout:20000});
  if(!fetchStarted||result.saveUiRequests!==1||result.concurrentApiStatuses.length!==2)throw new Error('CONCURRENT_SAVE_PROBE_INCOMPLETE');
  result.concurrentApiStatuses.sort((a,b)=>a-b);result.concurrentApiStates.sort();
  if(!(result.concurrentApiStatuses.includes(201)&&result.concurrentApiStatuses.includes(200))||!result.concurrentApiStates.includes('CREATED')||!result.concurrentApiStates.includes('ALREADY_ACTIVE'))throw new Error('CONCURRENT_SAVE_OUTCOME_MISMATCH');
  stage='STATUS_AFTER_LOST_RESPONSE';await page.getByRole('button',{name:'Consultar estado',exact:true}).click();await page.getByText('Esta relación ya está activa; no se insertó otra.',{exact:true}).waitFor({timeout:20000});
  if(await page.getByRole('region',{name:'Resumen del vínculo'}).getByRole('button',{name:'Guardar',exact:true}).count())throw new Error('RETRY_SAVE_SHOULD_BE_HIDDEN');
  result.lostResponseHandled=true;result.retriedBlindly=false;result.state='PASS_QA_FOCAL';
  return{routePath:new URL(page.url()).pathname};
 });result.authentication=session.authentication;result.authorization=session.authorization;result.sessionCleanup=session.cleanup;
}catch(e){result.state='FAIL_QA';result.failureStage=stage;result.failureCode=String(e?.message??'QA_FAILED').replace(/[^A-Z0-9_:-]/gi,'_').slice(0,100);}
result.completedAt=new Date().toISOString();await writeFile(reportPath,`${JSON.stringify(result,null,2)}\n`,{flag:'wx'});console.log(JSON.stringify({state:result.state,caseId:result.caseId,stage:result.failureStage??'COMPLETE',saveUiRequests:result.saveUiRequests,concurrentApiStatuses:result.concurrentApiStatuses,concurrentApiStates:result.concurrentApiStates,lostResponseHandled:result.lostResponseHandled??false,reportPath}));if(result.state!=='PASS_QA_FOCAL')process.exitCode=1;
