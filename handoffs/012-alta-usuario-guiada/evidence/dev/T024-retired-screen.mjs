import { randomBytes,randomUUID } from 'node:crypto';
import { mkdir,writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';
const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url)));
const output=resolve(root,'handoffs/012-alta-usuario-guiada/evidence/dev/T024-retired-screen-retry4-result.json');
const api='/api/RAG-MarVirtual/user-registration/v1';
const h='1F617ABD-04D7-F111-BF5B-000D3AFBE155';
const suffix=randomUUID().replaceAll('-','').slice(0,18).toUpperCase();
const roleName=`T24_${suffix}`;
const screenCode=`T24${suffix}`;
const route=`/spec012/t024/${suffix.toLowerCase()}`;
const email=`spec012-t024-screen-${suffix.toLowerCase()}@example.invalid`;
const name=`SPEC012 T024 ${suffix}`;
let password=`${randomBytes(24).toString('base64url')}aA1!`;
const result={schemaVersion:1,caseId:'T024 / TP-012-06 Screen inactivada entre revisión y Guardar',startedAt:new Date().toISOString(),state:'RUNNING',phases:{},cleanup:{state:'NOT_STARTED'}};
let fixture=null, operation=null, bearer='';
const q=v=>`N'${String(v).replaceAll("'","''")}'`;
async function sql(text){const {password:secret}=await readDatabaseCredential(new URL('../../../../.secrets/Credenciales.env',import.meta.url),'DB-DEV');const env={...process.env,SQLCMDPASSWORD:secret};const r=spawnSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',text],{env,encoding:'utf8',windowsHide:true,timeout:45000,maxBuffer:1024*1024});env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;if(r.error||r.status!==0)return{ok:false,code:r.error?.code??'SQLCMD_FAILED',number:Number(`${r.stdout??''}\n${r.stderr??''}`.match(/Msg\s+(\d+)/i)?.[1]??0)||null};return{ok:true,stdout:String(r.stdout??'')};}
function parseFixture(text){const line=text.split(/\r?\n/u).map(x=>x.trim()).find(x=>/^\d+\|[0-9a-f-]{36}\|\d+\|\d+$/iu.test(x));if(!line)return null;const [n,appId,roleId,screenId]=line.split('|');return{count:Number(n),appId,roleId:Number(roleId),screenId:Number(screenId)};}
async function call(page,path,body){return page.evaluate(async({path,body,bearer})=>{const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:bearer},body:JSON.stringify(body),cache:'no-store',redirect:'manual'});let b=null;try{b=await r.json()}catch{}return{status:r.status,body:b};},{path,body,bearer});}
const guid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(x);
const action=s=>({operationId:s.operationId,conversationId:s.conversationId,viewId:s.viewId,revision:s.revision});

async function main(){
 const created=await sql(`SET NOCOUNT ON; SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T024 SQL identity mismatch.',1;
DECLARE @AppId UNIQUEIDENTIFIER=(SELECT Id FROM security.Applications WHERE Code=N'HINEBA' AND IsActive=1),@RoleId INT,@ScreenId INT;
IF @AppId IS NULL THROW 51421,'Expected active app absent.',1;
IF EXISTS(SELECT 1 FROM security.Roles WHERE Name=${q(roleName)} AND ApplicationId=@AppId) OR EXISTS(SELECT 1 FROM security.Screens WHERE Code=${q(screenCode)} AND ApplicationId=@AppId) THROW 51422,'Synthetic fixture collision.',1;
BEGIN TRANSACTION;
INSERT security.Roles(Name,Description,ApplicationId) VALUES(${q(roleName)},N'Synthetic T024 fixture',@AppId); SET @RoleId=CONVERT(INT,SCOPE_IDENTITY());
INSERT security.Screens(ApplicationId,Code,Route,Title,IsActive) VALUES(@AppId,${q(screenCode)},${q(route)},N'Synthetic T024 screen',1); SET @ScreenId=CONVERT(INT,SCOPE_IDENTITY());
INSERT security.RoleScreens(RoleId,ScreenId) VALUES(@RoleId,@ScreenId);
COMMIT;
SELECT 1,CONVERT(NVARCHAR(36),@AppId),@RoleId,@ScreenId;`);
 if(!created.ok)throw new Error(`FIXTURE_SETUP_SQL_${created.code}`);
 fixture=parseFixture(created.stdout);if(!fixture||fixture.count!==1)throw new Error('FIXTURE_SETUP_SHAPE');
 result.phases.fixture={state:'CREATED_SYNTHETIC_OWNED',applicationCode:'HINEBA',roleId:fixture.roleId,screenId:fixture.screenId,screenCode,roleName};
 const allowed=[`POST ${api}/open`,`POST ${api}/capture`,`POST ${api}/roles`,`POST ${api}/confirm`,`POST ${api}/cancel`,'POST /api/RAG-MarVirtual/chat','POST /api/RAG-MarVirtual/application-selector/v1/search'];
 await runLocalQaCase({alias:'A-CHAT',allowedEndpoints:allowed},async(page,session)=>{
  result.phases.session={authentication:session.authentication,loginStatus:session.loginStatus,authorization:session.authorization};
  page.on('request',req=>{if(!bearer&&new URL(req.url()).pathname.toLowerCase().startsWith(`${api}/`.toLowerCase()))bearer=req.headers()['authorization']??'';});
  await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});
  await page.getByText('Asistente MarVirtualAI').waitFor({timeout:20000});
  const input=page.locator('input[name="question"]');
  await input.fill('Da de alta un usuario');
  const openWait=page.waitForResponse(r=>new URL(r.url()).pathname.toLowerCase()===`${api}/open`.toLowerCase()&&r.request().method()==='POST',{timeout:20000}).catch(()=>null);
  await page.locator('form').last().getByRole('button').last().click();
  const openResponse=await openWait;result.phases.openHttp=openResponse?.status()??null;try{operation=await openResponse?.json()}catch{operation=null;}
  if(openResponse?.status()!==200||!operation||!guid(operation.operationId)||!guid(operation.conversationId)||!guid(operation.viewId))throw new Error('OPEN_NOT_CORRELATED');
  result.phases.openCorrelated=true;
  if(!/^Bearer\s+\S+$/u.test(bearer))throw new Error('BEARER_NOT_CAPTURED');
  const initial=operation;
  const emailCapture=await call(page,`${api}/capture`,{...action(operation),field:'EMAIL',value:email});result.phases.emailCaptureHttp=emailCapture.status;operation=emailCapture.body;
  if(emailCapture.status!==200||operation?.currentStep!=='APPLICATION')throw new Error('EMAIL_CAPTURE_FAILED');
  const applicationCapture=await call(page,`${api}/capture`,{...action(operation),field:'APPLICATION',value:fixture.appId});result.phases.applicationCaptureHttp=applicationCapture.status;operation=applicationCapture.body;
  if(applicationCapture.status!==200||operation?.currentStep!=='ROLE')throw new Error('APPLICATION_CAPTURE_FAILED');
  const eligible=await call(page,`${api}/roles`,{applicationId:fixture.appId});
  const ownRole=eligible.status===200&&Array.isArray(eligible.body?.items)&&eligible.body.items.find(x=>x.roleId===fixture.roleId&&Array.isArray(x.screens)&&x.screens.some(s=>s.screenId===fixture.screenId));
  result.phases.ownedRoleListed={http:eligible.status,match:!!ownRole,activeScreens:ownRole?.screens?.length??0};
  if(!ownRole)throw new Error('SYNTHETIC_ROLE_NOT_ELIGIBLE_BEFORE_REVIEW');
  const roleCapture=await call(page,`${api}/capture`,{...action(operation),field:'ROLE',value:String(fixture.roleId)});result.phases.roleCaptureHttp=roleCapture.status;operation=roleCapture.body;
  if(roleCapture.status!==200||operation?.currentStep!=='NAME')throw new Error('ROLE_CAPTURE_FAILED');
  const nameCapture=await call(page,`${api}/capture`,{...action(operation),field:'NAME',value:name});result.phases.nameCaptureHttp=nameCapture.status;operation=nameCapture.body;
  if(nameCapture.status!==200||operation?.currentStep!=='PHONE')throw new Error('NAME_CAPTURE_FAILED');
  const phoneCapture=await call(page,`${api}/capture`,{...action(operation),field:'PHONE',value:'5550123456'});result.phases.phoneCaptureHttp=phoneCapture.status;operation=phoneCapture.body;
  result.phases.review={state:operation?.currentStep??null,canConfirm:operation?.canConfirm===true,roleMatches:operation?.targetRoleId===fixture.roleId,sameScreenListed:Array.isArray(operation?.screens)&&operation.screens.some(s=>s.screenId===fixture.screenId)};
  if(phoneCapture.status!==200||!operation||!Object.values(result.phases.review).every(Boolean))throw new Error('REVIEW_NOT_READY');
  const deactivate=await sql(`SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T024 SQL identity mismatch.',1;
UPDATE security.Screens SET IsActive=0 WHERE Id=${fixture.screenId} AND ApplicationId=${q(fixture.appId)} AND Code=${q(screenCode)} AND Route=${q(route)} AND IsActive=1;
SELECT @@ROWCOUNT;`);
  const changed=deactivate.ok?Number(deactivate.stdout.split(/\r?\n/u).map(x=>x.trim()).find(x=>/^\d+$/u.test(x))??-1):-1;
  result.phases.screenRetirement={sqlState:deactivate.ok?'SQL_OK':deactivate.code,rowsChanged:changed};
  if(changed!==1)throw new Error('OWNED_SCREEN_RETIREMENT_NOT_EXACT');
  const snapshot={...action(operation)};
  // The screen is the only fixture value changed between review and this Confirm.
  const confirmation=await call(page,`${api}/confirm`,{...snapshot,password});
  result.phases.confirmHttp=confirmation.status;result.phases.confirmCode=typeof confirmation.body?.code==='string'?confirmation.body.code:null;
  result.phases.confirmState=confirmation.body?.status??null;
  result.phases.expectedRejection=confirmation.status===404&&result.phases.confirmCode==='ROLE_NOT_ELIGIBLE';
  password='';
  const cancel=await call(page,`${api}/cancel`,action(snapshot));
  result.phases.cancel={http:cancel.status,state:cancel.body?.status??null,sameOperation:cancel.body?.operationId===operation.operationId};
  operation=cancel.body;
  if(!result.phases.expectedRejection)throw new Error('SCREEN_RETIREMENT_NOT_REJECTED');
 });
 result.state='NEGATIVE_REVALIDATION_COMPLETE';
}

async function fixtureCleanup(){
 if(!fixture){result.cleanup.state='NO_FIXTURE_CREATED';return;}
 // First restore the synthetic screen in case later cleanup is interrupted.
 const restore=await sql(`SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T024 SQL identity mismatch.',1;
UPDATE security.Screens SET IsActive=1 WHERE Id=${fixture.screenId} AND ApplicationId=${q(fixture.appId)} AND Code=${q(screenCode)} AND Route=${q(route)} AND IsActive=0;
IF @@ROWCOUNT=1 SELECT 1 ELSE SELECT COUNT(*) FROM security.Screens WHERE Id=${fixture.screenId} AND ApplicationId=${q(fixture.appId)} AND Code=${q(screenCode)} AND Route=${q(route)} AND IsActive=1;`);
 const restored=restore.ok?Number(restore.stdout.split(/\r?\n/u).map(x=>x.trim()).find(x=>/^\d+$/u.test(x))??-1):-1;
 result.cleanup.screenRestored=restored===1;
 if(!result.cleanup.screenRestored){result.cleanup.state='BLOCKED_SCREEN_RESTORE';return;}
 const cleanup=await sql(`SET NOCOUNT ON; SET XACT_ABORT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T024 SQL identity mismatch.',1;
DECLARE @AppId UNIQUEIDENTIFIER=${q(fixture.appId)},@RoleId INT=${fixture.roleId},@ScreenId INT=${fixture.screenId};
IF (SELECT COUNT(*) FROM security.Roles WHERE Id=@RoleId AND Name=${q(roleName)} AND ApplicationId=@AppId)<>1 OR (SELECT COUNT(*) FROM security.Screens WHERE Id=@ScreenId AND Code=${q(screenCode)} AND Route=${q(route)} AND ApplicationId=@AppId AND IsActive=1)<>1 OR (SELECT COUNT(*) FROM security.RoleScreens WHERE RoleId=@RoleId AND ScreenId=@ScreenId)<>1 THROW 51423,'T024 fixture ownership mismatch.',1;
IF EXISTS(SELECT 1 FROM security.UserRoles WHERE RoleId=@RoleId) THROW 51424,'T024 unexpected grants.',1;
BEGIN TRANSACTION; DELETE security.RoleScreens WHERE RoleId=@RoleId AND ScreenId=@ScreenId; IF @@ROWCOUNT<>1 THROW 51425,'T024 mapping cleanup mismatch.',1; DELETE security.Roles WHERE Id=@RoleId AND Name=${q(roleName)} AND ApplicationId=@AppId; IF @@ROWCOUNT<>1 THROW 51426,'T024 role cleanup mismatch.',1; DELETE security.Screens WHERE Id=@ScreenId AND Code=${q(screenCode)} AND Route=${q(route)} AND ApplicationId=@AppId AND IsActive=1; IF @@ROWCOUNT<>1 THROW 51427,'T024 screen cleanup mismatch.',1; COMMIT; SELECT 'CLEANED';`);
 result.cleanup.catalog=cleanup.ok&&cleanup.stdout.split(/\r?\n/u).some(x=>x.trim()==='CLEANED')?'CLEANED':'BLOCKED_EXACT_CLEANUP';
 if(result.cleanup.catalog!=='CLEANED'){result.cleanup.state=result.cleanup.catalog;return;}
 const post=await sql(`SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T024 SQL identity mismatch.',1;
SELECT (SELECT COUNT(*) FROM security.Roles WHERE Id=${fixture.roleId} AND Name=${q(roleName)})+(SELECT COUNT(*) FROM security.Screens WHERE Id=${fixture.screenId} AND Code=${q(screenCode)})+(SELECT COUNT(*) FROM security.RoleScreens WHERE RoleId=${fixture.roleId} AND ScreenId=${fixture.screenId});
SELECT COUNT(*) FROM security.Users WHERE Email=${q(email)} AND Name=${q(name)};
SELECT COUNT(*) FROM security.UserRoles ur WHERE ur.RoleId=${fixture.roleId};`);
 if(!post.ok){result.cleanup.state='POSTCHECK_BLOCKED';return;}
 const n=post.stdout.split(/\r?\n/u).map(x=>x.trim()).filter(x=>/^\d+$/u.test(x)).map(Number);
 result.cleanup.postcheck={fixtureRows:n[0]??null,syntheticUsers:n[1]??null,roleGrants:n[2]??null};
 result.cleanup.state=n.length===3&&n.every(x=>x===0)?'CLEANED_POSTCHECK_ZERO':'RESIDUAL_DETECTED';
}

try{await main();}catch(error){result.state='PARTIAL';result.failure=['FIXTURE_SETUP_SQL_SQLCMD_FAILED','FIXTURE_SETUP_SQL_','FIXTURE_SETUP_SHAPE','OPEN_NOT_CORRELATED','REVIEW_MISMATCH','BEARER_NOT_CAPTURED','OWNED_SCREEN_RETIREMENT_NOT_EXACT','SCREEN_RETIREMENT_NOT_REJECTED'].some(x=>String(error?.message).startsWith(x))?String(error.message).replace(/[^A-Z0-9_]/gu,'_'):'SANITIZED_T024_FAILURE';}
finally{password='';await fixtureCleanup().catch(()=>{result.cleanup.state='CLEANUP_FAILED_SANITIZED';});result.completedAt=new Date().toISOString();await mkdir(resolve(root,'handoffs/012-alta-usuario-guiada/evidence/dev'),{recursive:true});await writeFile(output,`${JSON.stringify(result,null,2)}\n`,{flag:'wx'});console.log(JSON.stringify({state:result.state,evidence:output,phases:result.phases,cleanup:result.cleanup}));}
