import { readFile, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const here=dirname(fileURLToPath(import.meta.url));
const fixtures=await Promise.all(process.argv.slice(2,4).map(async p=>JSON.parse(await readFile(resolve(p),'utf8'))));
if(fixtures.length!==2||fixtures.some(f=>f.state!=='READY'||f.caseId!=='TP-013-01'))throw new Error('TWO_READY_FIXTURES_REQUIRED');
const [companyFixture,appFixture]=fixtures;
const reportPath=resolve(here,`T018-ambiguous-${companyFixture.companyCode}-${process.env.SPEC013_ATTEMPT??'attempt01'}.json`);
const r={caseId:'TP-013-02',producer:'Tester',scenario:'NO_RESULTS_AND_AMBIGUOUS_MATCHES',state:'NOT_RUN',companyCodes:fixtures.map(f=>f.companyCode),applicationCodes:fixtures.map(f=>f.applicationCode),saveRequests:0,captureRagRequests:0,companyMatches:null,applicationMatches:null};
const allowedEndpoints=['GET /api/RAG-MarVirtual/catalog/summary','POST /api/RAG-MarVirtual/conversations/list','POST /api/RAG-MarVirtual/conversations/open','POST /api/RAG-MarVirtual/context/clear','POST /api/RAG-MarVirtual/company-application-link/v1/companies/search','POST /api/RAG-MarVirtual/company-application-link/v1/applications/search','POST /api/RAG-MarVirtual/company-application-link/v1/status'];
const commonPrefix=(a,b)=>{let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;return a.slice(0,i).trim();};
let stage='SESSION';
try{
 const session=await runLocalQaCase({alias:'A-CHAT',allowedEndpoints},async page=>{
  let capture=false;page.on('request',req=>{const p=new URL(req.url()).pathname;if(capture&&p==='/api/RAG-MarVirtual/chat')r.captureRagRequests++;if(p.endsWith('/company-application-link/v1/save'))r.saveRequests++;});
  await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});await page.getByRole('heading',{name:'Asistente para acceso a los sistemas'}).waitFor();
  capture=true;stage='START';await page.getByRole('button',{name:'Vincular compañía con aplicación'}).click();await page.getByRole('heading',{name:'Capturando vínculo'}).waitFor();
  const send=async(query)=>{await page.locator('input[name="question"]').fill(query);await page.getByRole('button',{name:'Enviar consulta'}).click();await page.waitForLoadState('networkidle',{timeout:10000}).catch(()=>undefined);};
  stage='NO_COMPANY_MATCH';await send(`NO_EXISTE_${companyFixture.companyCode}`);await page.getByText('No encontré compañías activas coincidentes.',{exact:true}).last().waitFor({timeout:15000});r.noCompanyMatchVisible=true;
  stage='AMBIGUOUS_COMPANY';const cp=commonPrefix(companyFixture.companyName,appFixture.companyName);if(cp.length<10)throw new Error('COMPANY_PREFIX_TOO_SHORT');await send(cp);const companies=page.locator('[aria-label="Compañías encontradas"] button');await companies.first().waitFor({state:'visible',timeout:15000});r.companyMatches=await companies.count();if(r.companyMatches<2)throw new Error('AMBIGUOUS_COMPANY_RESULTS_NOT_SHOWN');
  await page.getByRole('button',{name:`${companyFixture.companyName} (${companyFixture.companyCode})`,exact:true}).click();
  stage='NO_APPLICATION_MATCH';await page.getByPlaceholder('¿Seleccione la aplicación? Escribe para buscar y elige una coincidencia.').waitFor();await send(`NO_EXISTE_${appFixture.applicationCode}`);await page.getByText('No encontré aplicaciones activas coincidentes.',{exact:true}).last().waitFor({timeout:15000});r.noApplicationMatchVisible=true;
  stage='AMBIGUOUS_APPLICATION';const ap=commonPrefix(companyFixture.applicationName,appFixture.applicationName);if(ap.length<10)throw new Error('APPLICATION_PREFIX_TOO_SHORT');await send(ap);const applications=page.locator('[aria-label="Aplicaciones encontradas"] button');await applications.first().waitFor({state:'visible',timeout:15000});r.applicationMatches=await applications.count();if(r.applicationMatches<2)throw new Error('AMBIGUOUS_APPLICATION_RESULTS_NOT_SHOWN');
  if(await page.getByRole('region',{name:'Resumen del vínculo'}).count())throw new Error('AMBIGUOUS_QUERY_ADVANCED_TO_REVIEW');
  stage='CANCEL';await page.getByRole('button',{name:'Cancelar',exact:true}).click();await page.getByRole('heading',{name:'Capturando vínculo'}).waitFor({state:'detached'});
  if(r.saveRequests!==0||r.captureRagRequests!==0)throw new Error('WRITE_OR_GENERAL_CHAT_DURING_CAPTURE');r.cancelRestored=true;r.state='PASS_QA_FOCAL';return{routePath:new URL(page.url()).pathname};
 });r.authentication=session.authentication;r.authorization=session.authorization;r.sessionCleanup=session.cleanup;
}catch(error){r.state='FAIL_QA';r.failureStage=stage;r.failureCode=String(error?.message??'QA_FAILED').replace(/[^A-Z0-9_:-]/gi,'_').slice(0,100);}
r.completedAt=new Date().toISOString();await writeFile(reportPath,`${JSON.stringify(r,null,2)}\n`,{flag:'wx'});console.log(JSON.stringify({state:r.state,caseId:r.caseId,companyMatches:r.companyMatches,applicationMatches:r.applicationMatches,noCompanyMatchVisible:r.noCompanyMatchVisible??false,noApplicationMatchVisible:r.noApplicationMatchVisible??false,saveRequests:r.saveRequests,captureRagRequests:r.captureRagRequests,reportPath,failureStage:r.failureStage??null}));if(r.state!=='PASS_QA_FOCAL')process.exitCode=1;
