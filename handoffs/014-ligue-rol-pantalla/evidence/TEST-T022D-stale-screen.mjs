import { readFile, writeFile } from 'node:fs/promises';
import { promisify } from 'node:util';
import { execFile as execFileCallback } from 'node:child_process';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';
const root=resolve('handoffs/014-ligue-rol-pantalla/evidence');
const fixture=JSON.parse(await readFile(resolve(root,'TEST-T022D-role-screen-fixture.json'),'utf8'));
const execFile=promisify(execFileCallback);
if(fixture.state!=='READY'||fixture.applicationCode!=='RUTTO'||!/^SPEC014_QA_[A-F0-9]{8}$/u.test(fixture.roleName)||fixture.screenCode!==fixture.roleName) throw new Error('TEST_FIXTURE_INVALID');
const base='/api/RAG-MarVirtual/role-screen-link/v1';
const requests=[];
const allowedEndpoints=['GET /api/RAG-MarVirtual/catalog/summary',...['roles/search','screens/search','status','save'].map(path=>`POST ${base}/${path}`)];
const result=await runLocalQaCase({alias:'A-CHAT',headless:true,allowedEndpoints},async page=>{
  page.on('response',async response=>{
    const path=new URL(response.url()).pathname.toLowerCase();
    if(!path.startsWith(base.toLowerCase()))return;
    const item={path:path.slice(base.length),status:response.status()};
    try{const body=await response.json();item.state=typeof body?.state==='string'?body.state:null;item.code=typeof body?.code==='string'?body.code:null;if(item.path.endsWith('/search')){item.count=Array.isArray(body?.items)?body.items.length:null;item.first=body?.items?.[0]?{name:body.items[0].name??null,title:body.items[0].title??null,code:body.items[0].code??null,applicationCode:body.items[0].applicationCode??null}:null;}}catch{}
    requests.push(item);
  });
  await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});
  await page.getByRole('button',{name:'Vincular rol con pantalla'}).click();
  const input=page.locator('input[name="question"]');
  const summary=page.getByRole('region',{name:'Resumen del vínculo'});
  const sendButton=page.locator('form button[type="submit"]');
  await Promise.race([
    page.waitForFunction(()=>['Buscar rol','Buscar pantalla'].includes(document.querySelector('form button[type="submit"]')?.getAttribute('aria-label')),{timeout:15000}).catch(()=>null),
    summary.waitFor({state:'visible',timeout:15000}).catch(()=>null),
  ]);
  const currentAction=async()=>sendButton.getAttribute('aria-label');
  const chooseOne=async(step,query)=>{
    const expectedAction=step==='ROLE'?'Buscar rol':'Buscar pantalla';
    if(await currentAction()!==expectedAction)throw new Error(`TEST_${step}_ACTION_MISMATCH`);
    await input.fill(query); await sendButton.click();
    const optionSection=page.getByRole('region',{name:step==='ROLE'?'Roles encontrados':'Pantallas encontradas'});
    const option=optionSection.getByRole('button').first();
    const next=await Promise.race([
      option.waitFor({state:'visible',timeout:15000}).then(()=> 'OPTION').catch(()=>null),
      (step==='ROLE'?page.waitForFunction(()=>document.querySelector('form button[type="submit"]')?.getAttribute('aria-label')==='Buscar pantalla',{timeout:15000}).then(()=> 'NEXT'):summary.waitFor({state:'visible',timeout:15000}).then(()=> 'REVIEW')).catch(()=>null),
      page.getByRole('alert').filter({hasText:/No hay .*coincidentes/}).waitFor({state:'visible',timeout:15000}).then(()=> 'EMPTY').catch(()=>null),
    ]);
    if(next==='OPTION'){
      const label=await option.innerText();
      const exact=step==='ROLE'?label.includes(fixture.roleName):label.includes(fixture.screenCode);
      if(!exact)throw new Error(`TEST_${step}_OPTION_MISMATCH`);
      await option.click();
    } else if(next==='EMPTY'||!next) throw new Error(`TEST_${step}_NO_MATCH`);
    return next;
  };
  let reviewVisible=await summary.isVisible().catch(()=>false);
  if(reviewVisible){await summary.getByRole('button',{name:'Editar'}).first().click();await chooseOne('ROLE',fixture.roleName);}
  else if(await currentAction()==='Buscar rol') await chooseOne('ROLE',fixture.roleName);
  reviewVisible=await summary.isVisible().catch(()=>false);
  if(reviewVisible){await summary.getByRole('button',{name:'Editar'}).nth(1).click();await chooseOne('SCREEN',fixture.screenCode);}
  else if(await currentAction()==='Buscar pantalla') await chooseOne('SCREEN',fixture.screenCode);
  const summaryReached=await summary.waitFor({state:'visible',timeout:12000}).then(()=>true).catch(()=>false);
  if(!summaryReached){const visibleAlerts=(await page.getByRole('alert').allTextContents()).map(v=>v.trim()).filter(Boolean);const relevantText=(await page.locator('body').innerText()).split('\n').map(v=>v.trim()).filter(Boolean).slice(-18);const submitInfo=await sendButton.evaluate(el=>({label:el.getAttribute('aria-label'),disabled:el.disabled})).catch(()=>null);await page.getByRole('button',{name:'Cancelar'}).click().catch(()=>undefined);return {case:'TP-014-01 E2E diagnostic',summaryReached:false,visibleAlerts,relevantText,questionValue:await input.inputValue().catch(()=>null),submitInfo,requests,saveInvoked:false};}
  const summaryText=await summary.innerText();
  if(!summaryText.includes(fixture.roleName)||!summaryText.includes(fixture.screenCode)) throw new Error('TEST_REVIEW_MISMATCH');
  const save=summary.getByRole('button',{name:'Guardar',exact:true});
  await save.waitFor({state:'visible'});
  const statusBefore=requests.findLast(v=>v.path==='/status');
  if(statusBefore?.state!=='MISSING')throw new Error('PRE_SAVE_STATUS_NOT_MISSING');
  const credential=await readDatabaseCredential('secrets/Credenciales.env','DB-DEV');
  const env={...process.env,SQLCMDPASSWORD:credential.password};
  const updateQuery=`SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51491,'CTX',1; DECLARE @A UNIQUEIDENTIFIER='${fixture.applicationId}',@S INT=${fixture.screenId}; UPDATE security.Screens SET IsActive=0 WHERE Id=@S AND ApplicationId=@A AND Code=N'${fixture.screenCode}' AND Route=N'${fixture.screenRoute}' AND IsActive=1; IF @@ROWCOUNT<>1 THROW 51492,'OWNED_SCREEN_UPDATE_FAILED',1; SELECT 'STALE_SCREEN_SET|PASS';`;
  try {
    const {stdout}=await execFile('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-r1','-W','-h','-1','-Q',updateQuery],{env,windowsHide:true,encoding:'utf8',timeout:30000});
    if(!String(stdout).includes('STALE_SCREEN_SET|PASS'))throw new Error('OWNED_SCREEN_UPDATE_UNVERIFIED');
  } finally {credential.userName='';credential.password='';env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;}
  const saveResponse=page.waitForResponse(response=>new URL(response.url()).pathname.toLowerCase()===`${base}/save`.toLowerCase(),{timeout:20000});
  await save.click();
  const response=await saveResponse;
  const body=await response.json().catch(()=>({}));
  const alertText=(await page.getByRole('alert').allTextContents()).map(v=>v.trim()).filter(Boolean);
  return {case:'TP-014-04 stale screen revalidation',login:'A-CHAT',summaryContainsFixture:true,statusBeforeSave:statusBefore.state,screenDeactivatedAfterStatus:true,saveStatus:response.status(),saveErrorCode:body?.code??null,saveRejected:response.status()===404&&body?.code==='ENTITY_NOT_ELIGIBLE',visibleAlerts:alertText,requests};
});
const record={spec:'014',testerIndependent:true,environment:'Angular localhost:4200 -> API proxy/tunnel -> SQL DEV',fixture:{marker:fixture.marker,applicationCode:fixture.applicationCode,roleId:fixture.roleId,screenId:fixture.screenId},...result,completedAt:new Date().toISOString(),secretValuesRecorded:false};
await writeFile(resolve(root,'TEST-T022D-stale-screen-result.json'),JSON.stringify(record,null,2)+'\n',{flag:'wx'});
process.stdout.write(JSON.stringify(record)+'\n');
if(!record.saveRejected)process.exitCode=1;

