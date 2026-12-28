import {readFile,writeFile} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {readDatabaseCredential} from '../../../tools/faro-qa-runner/src/secret-reader.mjs';
import {runLocalQaCase} from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const here=dirname(fileURLToPath(import.meta.url));const fixturePath=resolve(process.argv[2]);const fixture=JSON.parse(await readFile(fixturePath,'utf8'));
const attempt=process.env.SPEC013_ATTEMPT??'attempt01';const reportPath=resolve(here,`T018-rollback-${fixture.companyCode}-${attempt}.json`);
if(fixture.state!=='READY'||fixture.caseId!=='TP-013-01'||fixture.companyIsActive!==1||fixture.applicationIsActive!==1)throw new Error('ACTIVE_FIXTURE_REQUIRED');
const triggerName=`SPEC013_RB_${fixture.companyCode}`;
const idPattern=/^[0-9a-f-]{36}$/iu;if(!idPattern.test(fixture.companyId)||!idPattern.test(fixture.applicationId)||!/^S13C[A-Z0-9]+$/u.test(fixture.companyCode))throw new Error('FIXTURE_CORRELATION_INVALID');
const result={caseId:'TP-013-08',producer:'Tester',state:'NOT_RUN',companyCode:fixture.companyCode,applicationCode:fixture.applicationCode,saveHttp:null,statusAfterFailureHttp:null,statusAfterFailure:null,postcheck:null,trigger:{name:triggerName,state:'NOT_CREATED'}};
const {password}=await readDatabaseCredential(new URL('../../../.secrets/Credenciales.env',import.meta.url),'DB-DEV');
const sql=async query=>{const env={...process.env,SQLCMDPASSWORD:password};try{const run=spawnSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-h','-1','-s','|','-Q',query],{env,encoding:'utf8',windowsHide:true,timeout:30000,maxBuffer:1024*1024});return{status:run.status,output:String(run.stdout??'').split(/\r?\n/u).map(x=>x.trim()),error:run.error?.code??null};}finally{env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;}};
const safeName=triggerName.replace(/[^A-Z0-9_]/gu,'');let triggerCreated=false;
try{
 const pre=await sql(`SET NOCOUNT ON; SELECT 'PREFLIGHT|' + DB_NAME() + '|' + USER_NAME() + '|' + CONVERT(varchar(10),(SELECT COUNT(1) FROM security.GeneralCompanies WHERE Id='${fixture.companyId}' AND Code=N'${fixture.companyCode}' AND Name=N'${fixture.companyName}' AND IsActive=1)) + '|' + CONVERT(varchar(10),(SELECT COUNT(1) FROM security.Applications WHERE Id='${fixture.applicationId}' AND Code=N'${fixture.applicationCode}' AND Name=N'${fixture.applicationName}' AND IsActive=1)) + '|' + CONVERT(varchar(10),(SELECT COUNT(1) FROM security.CompanyApplications WHERE GeneralCompanyId='${fixture.companyId}' AND ApplicationId='${fixture.applicationId}')) + '|' + COALESCE(CONVERT(varchar(10),OBJECT_ID(N'security.${safeName}',N'TR')),'');`);
 const marker=pre.output.find(x=>x.startsWith('PREFLIGHT|'))?.split('|')??[];
 if(pre.status!==0||marker.length!==7||marker[1]!=='MarVirtualDb_Dev'||marker[2]!=='marvirtual_dev'||marker[3]!=='1'||marker[4]!=='1'||marker[5]!=='0'||marker[6]!=='')throw new Error('DEV_PREFLIGHT_OR_FIXTURE_MISMATCH');
 triggerCreated=true;
 const create=await sql(`CREATE TRIGGER security.${safeName} ON security.CompanyApplications AFTER INSERT AS BEGIN SET NOCOUNT ON; IF EXISTS(SELECT 1 FROM inserted WHERE GeneralCompanyId='${fixture.companyId}' AND ApplicationId='${fixture.applicationId}') BEGIN;THROW 51961,'SPEC013_SYNTHETIC_ROLLBACK',1;END; END;`);
 if(create.status!==0)throw new Error('FAULT_TRIGGER_CREATE_SQL_FAILED');
 const createdCheck=await sql(`SET NOCOUNT ON; SELECT 'TRIGGER_PRESENT|' + COALESCE(CONVERT(varchar(10),OBJECT_ID(N'security.${safeName}',N'TR')),'ABSENT');`);
 if(createdCheck.status!==0||!createdCheck.output.some(x=>x.startsWith('TRIGGER_PRESENT|')&&!x.endsWith('|ABSENT')))throw new Error('FAULT_TRIGGER_NOT_VERIFIED');result.trigger.state='CREATED_EXACT_PAIR_FILTER';
 const allowedEndpoints=['GET /api/RAG-MarVirtual/catalog/summary','POST /api/RAG-MarVirtual/conversations/list','POST /api/RAG-MarVirtual/conversations/open','POST /api/RAG-MarVirtual/context/clear','POST /api/RAG-MarVirtual/company-application-link/v1/companies/search','POST /api/RAG-MarVirtual/company-application-link/v1/applications/search','POST /api/RAG-MarVirtual/company-application-link/v1/status','POST /api/RAG-MarVirtual/company-application-link/v1/save'];
 const session=await runLocalQaCase({alias:'A-CHAT',allowedEndpoints},async page=>{
  const statuses=[];let statusPayload=null;
  page.on('response',async response=>{const p=new URL(response.url()).pathname;if(p.endsWith('/company-application-link/v1/save'))statuses.push({route:'save',http:response.status()});if(p.endsWith('/company-application-link/v1/status')){let state=null;try{state=(await response.json())?.state??null;}catch{}statuses.push({route:'status',http:response.status(),state});}});
  await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});await page.getByRole('heading',{name:'Asistente para acceso a los sistemas'}).waitFor();
  const pick=async(type,name,code)=>{const prompt=type==='COMPANY'?'¿Seleccione la compañía? Escribe para buscar y elige una coincidencia.':'¿Seleccione la aplicación? Escribe para buscar y elige una coincidencia.';await page.getByPlaceholder(prompt).waitFor();await page.locator('input[name="question"]').fill(type==='COMPANY'?fixture.companyName:fixture.applicationName);await page.getByRole('button',{name:'Enviar consulta'}).click();const option=page.getByRole('button',{name:`${name} (${code})`,exact:true});await option.waitFor({state:'visible',timeout:20000});await option.click();};
  await page.getByRole('button',{name:'Vincular compañía con aplicación'}).click();await page.getByRole('heading',{name:'Capturando vínculo'}).waitFor();
  await pick('COMPANY',fixture.companyName,fixture.companyCode);await pick('APPLICATION',fixture.applicationName,fixture.applicationCode);await page.getByRole('button',{name:'Guardar',exact:true}).waitFor({state:'visible',timeout:20000});
  await page.getByRole('button',{name:'Guardar',exact:true}).click();await page.getByText('No se confirmó el guardado. Consulta el estado antes de volver a intentarlo.',{exact:true}).waitFor({timeout:20000});
  result.saveHttp=statuses.findLast(x=>x.route==='save')?.http??null;
  const statusWait=page.waitForResponse(r=>new URL(r.url()).pathname.endsWith('/company-application-link/v1/status'),{timeout:20000});await page.getByRole('button',{name:'Consultar estado',exact:true}).click();const statusResponse=await statusWait;let statusBody=null;try{statusBody=await statusResponse.json();}catch{};await page.getByRole('button',{name:'Guardar',exact:true}).waitFor({state:'visible',timeout:20000});
  result.statusAfterFailureHttp=statusResponse.status();result.statusAfterFailure=statusBody?.state??null;
  if(result.saveHttp!==503||result.statusAfterFailureHttp!==200||result.statusAfterFailure!=='MISSING')throw new Error('ROLLBACK_API_OR_STATUS_MISMATCH');
  return{routePath:new URL(page.url()).pathname};
 });result.authentication=session.authentication;result.authorization=session.authorization;result.sessionCleanup=session.cleanup;
 const check=await sql(`SET NOCOUNT ON; SELECT 'POSTCHECK|' + CONVERT(varchar(10),(SELECT COUNT(1) FROM security.GeneralCompanies WHERE Id='${fixture.companyId}' AND Code=N'${fixture.companyCode}' AND Name=N'${fixture.companyName}')) + '|' + CONVERT(varchar(10),(SELECT COUNT(1) FROM security.Applications WHERE Id='${fixture.applicationId}' AND Code=N'${fixture.applicationCode}' AND Name=N'${fixture.applicationName}')) + '|' + CONVERT(varchar(10),(SELECT COUNT(1) FROM security.CompanyApplications WHERE GeneralCompanyId='${fixture.companyId}' AND ApplicationId='${fixture.applicationId}'));`);
 const counts=check.output.find(x=>x.startsWith('POSTCHECK|'))?.split('|').slice(1)??[];result.postcheck={companyRows:counts[0]??null,applicationRows:counts[1]??null,pairRows:counts[2]??null,readOnly:true};
 if(check.status!==0||counts.length!==3||counts[0]!=='1'||counts[1]!=='1'||counts[2]!=='0')throw new Error('ROLLBACK_POSTCHECK_MISMATCH');
 result.state='PASS_QA_FOCAL';
}catch(e){result.state=result.postcheck?'FAIL_QA':'PARTIAL';result.failureCode=String(e?.message??'ROLLBACK_TEST_FAILED').replace(/[^A-Z0-9_:-]/gi,'_').slice(0,100);}
finally{
 if(triggerCreated){const drop=await sql(`DECLARE @TriggerId int=OBJECT_ID(N'security.${safeName}',N'TR'); IF @TriggerId IS NOT NULL AND EXISTS(SELECT 1 FROM sys.triggers WHERE object_id=@TriggerId AND parent_id=OBJECT_ID(N'security.CompanyApplications') AND name=N'${safeName}') DROP TRIGGER security.${safeName};`);const verify=await sql(`SET NOCOUNT ON; SELECT 'TRIGGER_CLEAN|' + COALESCE(CONVERT(varchar(10),OBJECT_ID(N'security.${safeName}',N'TR')),'ABSENT');`);result.trigger.cleanup=drop.status===0&&verify.status===0&&verify.output.some(x=>x.endsWith('|ABSENT'))?'DROPPED_VERIFIED':'UNVERIFIED';triggerCreated=false;}
 fixture.rollbackTrigger={name:triggerName,state:result.trigger.cleanup??result.trigger.state,at:new Date().toISOString()};await writeFile(fixturePath,`${JSON.stringify(fixture,null,2)}\n`,'utf8');
}
result.completedAt=new Date().toISOString();await writeFile(reportPath,`${JSON.stringify(result,null,2)}\n`,{flag:'wx'});console.log(JSON.stringify({state:result.state,caseId:result.caseId,saveHttp:result.saveHttp,statusAfterFailureHttp:result.statusAfterFailureHttp,statusAfterFailure:result.statusAfterFailure,postcheck:result.postcheck,triggerCleanup:result.trigger.cleanup??result.trigger.state,reportPath}));if(result.state!=='PASS_QA_FOCAL')process.exitCode=1;
