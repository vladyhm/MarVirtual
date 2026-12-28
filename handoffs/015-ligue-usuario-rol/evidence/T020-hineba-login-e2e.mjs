import { randomBytes, randomUUID, pbkdf2Sync } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const marker = randomUUID().replaceAll('-', '').toUpperCase();
const hinebaPort=4324;
const hinebaOrigin=`http://127.0.0.1:${hinebaPort}`;
const hinebaRuntimeRoot=resolve('.scratch/spec015-hineba-runtime-2');
let hinebaServer=null;
const userId = randomUUID();
const userName = `q15l_${marker}`;
const email = `${userName}@example.invalid`;
const fullName = `QA SPEC015 ${marker}`;
const phone = `555${randomBytes(4).readUInt32BE(0).toString().slice(0, 7).padStart(7, '0')}`;
let password = randomBytes(32).toString('base64url');
const hinebaNetworkFailures=[];
const salt = randomBytes(16);
const passwordHash = pbkdf2Sync(password, salt, 100_000, 32, 'sha256');
const hashHex = passwordHash.toString('hex').toUpperCase();
const saltHex = salt.toString('hex').toUpperCase();
const sqlCredential = await readDatabaseCredential('./secrets/Credenciales.env', 'DB-DEV');
const sql = async query => {
  const env = { ...process.env, SQLCMDPASSWORD: sqlCredential.password };
  try {
    return execFileSync('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-s','|','-h','-1','-Q',query], { env, encoding:'utf8', windowsHide:true, timeout:30000 });
  } finally { env.SQLCMDPASSWORD=''; delete env.SQLCMDPASSWORD; }
};
const readFixture = output => {
  const line=output.split(/\r?\n/u).map(x=>x.trim()).find(x=>x.startsWith('FIXTURE|'));
  if(!line)throw new Error('FIXTURE_RECEIPT_MISSING');
  const [,fixtureMarker,applicationId,roleId,activeScreenCount,outsideScreenCount,screenList]=line.split('|');
  const screens=screenList.split('~').reduce((all,item,index)=>{const group=Math.floor(index/3);(all[group]??=[]).push(item);return all;},[]).filter(x=>x.length===3).map(([id,code,route])=>({id:Number(id),code,route}));
  return {marker:fixtureMarker,userId,userName,email,applicationId,applicationCode:'HINEBA',roleId:Number(roleId),roleName:'HINVENTAS',activeScreenCount:Number(activeScreenCount),outsideScreenCount:Number(outsideScreenCount),allowedScreens:screens};
};
const esc = value => value.replaceAll("'", "''");
const seedQuery=`SET NOCOUNT ON; SET XACT_ABORT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51590,'DB_CONTEXT_MISMATCH',1; DECLARE @m NVARCHAR(32)=N'${marker}',@u UNIQUEIDENTIFIER='${userId}',@app UNIQUEIDENTIFIER,@role INT,@now DATETIME2=SYSUTCDATETIME(); SELECT @app=Id FROM security.Applications WHERE Code=N'HINEBA' AND IsActive=1; SELECT @role=r.Id FROM security.Roles r JOIN security.Applications a ON a.Id=r.ApplicationId WHERE r.Name=N'HINVENTAS' AND a.Code=N'HINEBA' AND a.IsActive=1 AND (SELECT COUNT(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId AND s.ApplicationId=a.Id AND s.IsActive=1 WHERE rs.RoleId=r.Id)>0; IF @app IS NULL OR @role IS NULL THROW 51600,'HINEBA_FIXTURE_TARGET_NOT_ELIGIBLE',1; IF EXISTS(SELECT 1 FROM security.Users WHERE Id=@u OR UserName=N'${esc(userName)}' OR Email=N'${esc(email)}') THROW 51601,'FIXTURE_COLLISION',1; IF NOT EXISTS(SELECT 1 FROM security.Screens s WHERE s.ApplicationId=@app AND s.IsActive=1 AND NOT EXISTS(SELECT 1 FROM security.RoleScreens rs WHERE rs.RoleId=@role AND rs.ScreenId=s.Id)) THROW 51602,'NO_ACTIVE_SCREEN_OUTSIDE_ROLE',1; BEGIN TRY BEGIN TRANSACTION; INSERT security.Users(Id,UserName,Email,PasswordHash,PasswordSalt,IsActive,MustChangePass,CreatedAt,Name,Phone,CompanyId,SalesActivationStatus,EmailActivated,EmailActivatedAt,SalesActivatedAt,IsBlocked,IsDeleted) VALUES(@u,N'${esc(userName)}',N'${esc(email)}',0x${hashHex},0x${saltHex},1,0,@now,N'${esc(fullName)}',N'${esc(phone)}',NULL,1,1,@now,@now,0,0); INSERT security.ApplicationUsers(ApplicationId,UserId,IsActive,JoinedAt) VALUES(@app,@u,1,@now); IF (SELECT COUNT(*) FROM security.Users WHERE Id=@u AND UserName=N'${esc(userName)}' AND Email=N'${esc(email)}' AND IsActive=1 AND IsBlocked=0 AND IsDeleted=0 AND EmailActivated=1 AND SalesActivationStatus=1 AND CompanyId IS NULL)<>1 OR (SELECT COUNT(*) FROM security.ApplicationUsers WHERE ApplicationId=@app AND UserId=@u AND IsActive=1)<>1 OR EXISTS(SELECT 1 FROM security.UserRoles WHERE UserId=@u) THROW 51603,'FIXTURE_BASELINE_FAILED',1; COMMIT; SELECT CONCAT(N'FIXTURE|',@m,N'|',CONVERT(NVARCHAR(36),@app),N'|',@role,N'|',(SELECT COUNT(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId AND s.ApplicationId=@app AND s.IsActive=1 WHERE rs.RoleId=@role),'|',(SELECT COUNT(*) FROM security.Screens s WHERE s.ApplicationId=@app AND s.IsActive=1 AND NOT EXISTS(SELECT 1 FROM security.RoleScreens rs WHERE rs.RoleId=@role AND rs.ScreenId=s.Id)),'|',(SELECT STRING_AGG(CONCAT(CONVERT(NVARCHAR(12),s.Id),N'~',s.Code,N'~',s.Route),N'~') WITHIN GROUP (ORDER BY ISNULL(s.SortOrder,2147483647),s.Id) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId AND s.ApplicationId=@app AND s.IsActive=1 WHERE rs.RoleId=@role)); END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK; THROW; END CATCH;`;
let fixture=null;
let evidence={spec:'SPEC015',task:'T020',case:'TP-015-01 Faro role assignment followed by HINEBA login and active-screen authorization',database:'MarVirtualDb_Dev',principal:'marvirtual_dev',faroUrl:'http://localhost:4200/administracion-accesos',targetClientUrl:`${hinebaOrigin}/login`,fixtureMarker:marker,fixtureIds:{userId},credentialHandling:'Synthetic password and derived hash/salt used only in process memory; none persisted in evidence.',roleLink:{userSearchHttp:null,roleSearchHttp:null,statusHttp:null,status:null,saveHttp:null,successAlert:false},targetLogin:{formHttp:null,loginHttp:null,myScreensHttp:null,userId:null,applicationId:null,screens:[],screenIdsMatchRole:null,activeScreensOutsideRole:null,defaultRoute:null,navigatedToAllowedRoute:null,logoutHttp:null},cleanup:{attempted:false,refreshTokens: null,userRoles:null,memberships:null,users:null,postcheck:null},state:'RUNNING',recordedAt:new Date().toISOString()};
let stage='seed';
try {
  stage='hineba-runtime-preflight';
  const ngCli=resolve(hinebaRuntimeRoot,'node_modules/@angular/cli/bin/ng.js');
  hinebaServer=spawn(process.execPath,[ngCli,'serve','--host','127.0.0.1','--port',String(hinebaPort),'--proxy-config','src/proxy.conf.json'],{cwd:hinebaRuntimeRoot,stdio:'ignore',windowsHide:true});
  const serverStart=Date.now(); let runtimeReady=false;
  while(Date.now()-serverStart<45000){
    if(hinebaServer.exitCode!==null)throw new Error('HINEBA_RUNTIME_EXITED');
    try{const response=await fetch(`${hinebaOrigin}/login`,{signal:AbortSignal.timeout(2500)});if(response.status===200){runtimeReady=true;evidence.targetLogin.formHttp=200;break;}}catch{}
    await new Promise(resolveWait=>setTimeout(resolveWait,750));
  }
  if(!runtimeReady)throw new Error('HINEBA_RUNTIME_PREFLIGHT_TIMEOUT');
  stage='seed';
  fixture=readFixture(await sql(seedQuery));
  evidence.applicationId=fixture.applicationId;
  evidence.roleId=fixture.roleId;
  evidence.expectedRoleScreens=fixture.allowedScreens;
  evidence.activeScreensOutsideRole=fixture.outsideScreenCount;
  evidence.baseline={users:1,activeMemberships:1,userRoles:0,eligibleApplication:1,eligibleRole:1,activeRoleScreens:fixture.activeScreenCount};
  const fixtureTarget=resolve('handoffs/015-ligue-usuario-rol/evidence',`T020-login-fixture-${marker}.json`);
  await writeFile(fixtureTarget,`${JSON.stringify({spec:'SPEC015',task:'T020',state:'READY_FOR_ASSIGNMENT_AND_LOGIN',database:'MarVirtualDb_Dev',principal:'marvirtual_dev',...fixture,baseline:evidence.baseline,credentialHandling:evidence.credentialHandling,cleanup:'Delete exact RefreshTokens/UserRoles/ApplicationUsers/Users by this userId and applicationId; postcheck marker and IDs are absent.'},null,2)}\n`,{flag:'wx'});
  stage='faro-login-and-role-assignment';
  const link='/api/RAG-MarVirtual/user-role-link/v1';
  await runLocalQaCase({alias:'A-CHAT',headless:true,allowedEndpoints:[`POST ${link}/users/search`,`POST ${link}/roles/search`,`POST ${link}/status`,`POST ${link}/save`]},async(page,session)=>{
    if(session.authentication!=='AUTHENTICATED'||session.loginStatus!==200)throw new Error('FARO_QA_LOGIN_FAILED');
    await page.waitForURL(/administracion-accesos/u,{timeout:20000});
    await page.getByRole('button',{name:'Vincular usuario con rol',exact:true}).click();
    const input=page.locator('input[name="question"]');
    let responsePromise=page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname===`${link}/users/search`);
    await input.fill(fixture.email);
    await page.getByRole('button',{name:'Buscar usuario',exact:true}).click();
    let response=await responsePromise; evidence.roleLink.userSearchHttp=response.status();
    if(response.status()!==200)throw new Error('FARO_USER_SEARCH_FAILED');
    const userButton=page.getByRole('button').filter({hasText:fixture.email});
    await userButton.first().waitFor({state:'visible',timeout:12000});
    if(await userButton.count()!==1)throw new Error('FARO_SYNTHETIC_USER_NOT_UNIQUE');
    await userButton.click();
    responsePromise=page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname===`${link}/roles/search`);
    await input.fill(fixture.roleName);
    await page.getByRole('button',{name:'Buscar rol',exact:true}).click();
    response=await responsePromise; evidence.roleLink.roleSearchHttp=response.status();
    if(response.status()!==200)throw new Error('FARO_ROLE_SEARCH_FAILED');
    const roleButton=page.getByRole('button').filter({hasText:fixture.roleName}).filter({hasText:'HINEBA'});
    await roleButton.first().waitFor({state:'visible',timeout:12000});
    if(await roleButton.count()!==1)throw new Error('FARO_ROLE_NOT_UNIQUE');
    responsePromise=page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname===`${link}/status`);
    await roleButton.click();
    response=await responsePromise; evidence.roleLink.statusHttp=response.status();
    if(response.status()!==200)throw new Error('FARO_STATUS_FAILED');
    const statusPayload=await response.json();
    evidence.roleLink.status=statusPayload?.state??null;
    evidence.roleLink.membershipState=statusPayload?.membershipState??null;
    if(statusPayload?.state!=='MISSING'||statusPayload?.membershipState!=='ACTIVE')throw new Error('FARO_STATUS_NOT_EXPECTED');
    await page.getByRole('region',{name:'Resumen del vínculo'}).waitFor({state:'visible',timeout:10000});
    responsePromise=page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname===`${link}/save`);
    await page.getByRole('button',{name:'Guardar',exact:true}).click();
    response=await responsePromise; evidence.roleLink.saveHttp=response.status();
    if(response.status()!==201)throw new Error('FARO_SAVE_NOT_CREATED');
    evidence.roleLink.successAlert=await page.getByRole('alert').filter({hasText:'Vínculo registrado por el servidor.'}).isVisible().catch(()=>false);
    if(!evidence.roleLink.successAlert)throw new Error('FARO_SUCCESS_ALERT_MISSING');
  });
  stage='sql-postcheck-before-login';
  const postQuery=`SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51590,'DB_CONTEXT_MISMATCH',1; DECLARE @u UNIQUEIDENTIFIER='${userId}',@app UNIQUEIDENTIFIER='${fixture.applicationId}',@role INT=${fixture.roleId}; SELECT CONCAT(N'POST|',(SELECT COUNT(*) FROM security.Users WHERE Id=@u AND UserName=N'${esc(userName)}' AND Email=N'${esc(email)}' AND Name=N'${esc(fullName)}' AND Phone=N'${esc(phone)}' AND CompanyId IS NULL AND IsActive=1 AND IsBlocked=0 AND IsDeleted=0 AND EmailActivated=1 AND SalesActivationStatus=1),'|',(SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId=@u AND ApplicationId=@app AND IsActive=1),'|',(SELECT COUNT(*) FROM security.UserRoles WHERE UserId=@u AND ApplicationId=@app AND RoleId=@role),'|',(SELECT COUNT(*) FROM security.UserRoles WHERE UserId=@u),'|',(SELECT COUNT(*) FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId AND s.ApplicationId=@app AND s.IsActive=1 WHERE rs.RoleId=@role),'|',(SELECT COUNT(*) FROM security.Screens s WHERE s.ApplicationId=@app AND s.IsActive=1 AND NOT EXISTS(SELECT 1 FROM security.RoleScreens rs WHERE rs.RoleId=@role AND rs.ScreenId=s.Id)));`;
  const postLine=(await sql(postQuery)).split(/\r?\n/u).map(x=>x.trim()).find(x=>x.startsWith('POST|'));
  const post=postLine?.split('|').slice(1).map(Number);
  evidence.sqlPostcheckBeforeLogin=post?{userProfileIntact:post[0]===1,activeMemberships:post[1],selectedRoleAssignments:post[2],allRoleAssignments:post[3],activeRoleScreens:post[4],activeScreensOutsideRole:post[5]}:null;
  if(!post||post[0]!==1||post[1]!==1||post[2]!==1||post[3]!==1||post[4]!==fixture.activeScreenCount||post[5]!==fixture.outsideScreenCount)throw new Error('SQL_POSTCHECK_FAILED');
  stage='hineba-login-and-my-screens';
  const {chromium}=await import('../../../tools/faro-qa-runner/node_modules/playwright/index.mjs');
  let browser; let context;
  try {
    browser=await chromium.launch({headless:true,args:['--disable-background-networking','--disable-extensions','--no-first-run']});
    context=await browser.newContext({serviceWorkers:'block',viewport:{width:1280,height:800}});
    const page=await context.newPage(); page.setDefaultTimeout(15000);
    const origin=hinebaOrigin; const allowed=new Set(['POST /api/auth/login','GET /api/auth/my-screens','POST /api/auth/logout'].map(value=>value.toLowerCase()));
    page.on('requestfailed',request=>{try{const url=new URL(request.url());if(url.origin===origin&&url.pathname.toLowerCase().startsWith('/api/'))hinebaNetworkFailures.push({method:request.method(),path:url.pathname,failureCode:String(request.failure()?.errorText??'').match(/net::ERR_[A-Z_]+/u)?.[0]??'REQUEST_FAILED'});}catch{}});
    const apiEvents=[];
    page.on('request',request=>{try{const url=new URL(request.url());if(url.origin===origin&&url.pathname.toLowerCase().startsWith('/api/'))apiEvents.push({kind:'request',method:request.method(),path:url.pathname});}catch{}});
    page.on('response',response=>{try{const url=new URL(response.url());if(url.origin===origin&&url.pathname.toLowerCase().startsWith('/api/'))apiEvents.push({kind:'response',method:response.request().method(),path:url.pathname,status:response.status()});}catch{}});
    await page.route('**/*',route=>{const req=route.request(),url=new URL(req.url()),key=`${req.method()} ${url.pathname}`.toLowerCase(); if(url.origin===origin&&((req.method()==='GET'&&!url.pathname.toLowerCase().startsWith('/api/'))||allowed.has(key)))return route.continue(); if(url.origin===origin&&url.pathname.toLowerCase().startsWith('/api/'))apiEvents.push({kind:'blocked',method:req.method(),path:url.pathname}); return route.abort('blockedbyclient');});
    stage='hineba-open-login-form';
    const formResponse=await page.goto(`${origin}/login`,{waitUntil:'domcontentloaded',timeout:20000}); evidence.targetLogin.formHttp=formResponse?.status()??null;
    await page.locator('#login-user').waitFor({state:'visible',timeout:12000});
    stage='hineba-fill-login-form';
    await page.locator('#login-user').fill(userName);
    await page.locator('#login-password').fill(password);
    evidence.targetLogin.submitEnabled=await page.locator('form button[type="submit"]').isEnabled();
    if(!evidence.targetLogin.submitEnabled)throw new Error('HINEBA_LOGIN_SUBMIT_DISABLED');
    stage='hineba-submit-login';
    const loginPromise=page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname.toLowerCase()==='/api/auth/login',{timeout:20000}).catch(()=>null);
    const screensPromise=page.waitForResponse(r=>r.request().method()==='GET'&&new URL(r.url()).pathname.toLowerCase()==='/api/auth/my-screens',{timeout:20000}).catch(()=>null);
    await page.locator('form button[type="submit"]').click();
    stage='hineba-wait-login-response';
    const loginResponse=await loginPromise; evidence.targetLogin.apiEvents=apiEvents;
    if(!loginResponse)throw new Error('HINEBA_LOGIN_RESPONSE_NOT_OBSERVED');
    evidence.targetLogin.loginHttp=loginResponse.status();
    if(loginResponse.status()!==200)throw new Error('HINEBA_LOGIN_REJECTED');
    stage='hineba-wait-my-screens';
    const screensResponse=await screensPromise; evidence.targetLogin.apiEvents=apiEvents;
    if(!screensResponse)throw new Error('HINEBA_MY_SCREENS_RESPONSE_NOT_OBSERVED');
    evidence.targetLogin.myScreensHttp=screensResponse.status();
    if(screensResponse.status()!==200)throw new Error('HINEBA_MY_SCREENS_REJECTED');
    const screensPayload=await screensResponse.json();
    const actual=(screensPayload?.screens??screensPayload?.Screens??[]).map(s=>({id:s?.id??s?.Id??null,code:s?.code??s?.Code??null,route:s?.route??s?.Route??null,title:s?.title??s?.Title??null}));
    evidence.targetLogin.userId=screensPayload?.userId??screensPayload?.UserId??null;
    evidence.targetLogin.applicationId=screensPayload?.applicationId??screensPayload?.ApplicationId??null;
    evidence.targetLogin.screens=actual;
    const expected=fixture.allowedScreens.map(s=>({id:s.id,code:s.code,route:s.route}));
    const normalized=a=>JSON.stringify([...a].map(s=>({id:Number(s.id),code:String(s.code),route:String(s.route)})).sort((x,y)=>x.id-y.id));
    evidence.targetLogin.screenIdsMatchRole=normalized(actual)===normalized(expected);
    evidence.targetLogin.defaultRoute=expected[0]?.route??null;
    evidence.targetLogin.activeScreensOutsideRole=fixture.outsideScreenCount;
    const expectedUrl=new URL(expected[0].route,origin);
    await page.waitForURL(url=>url.pathname===expectedUrl.pathname&&url.search===expectedUrl.search,{timeout:12000}).catch(()=>undefined);
    const current=new URL(page.url());
    evidence.targetLogin.navigatedToAllowedRoute=current.pathname===expectedUrl.pathname&&current.search===expectedUrl.search;
    evidence.targetLogin.networkFailures=hinebaNetworkFailures;
    if(evidence.targetLogin.userId?.toLowerCase()!==userId.toLowerCase()||evidence.targetLogin.applicationId?.toLowerCase()!==fixture.applicationId.toLowerCase()||!evidence.targetLogin.screenIdsMatchRole||!evidence.targetLogin.navigatedToAllowedRoute)throw new Error('HINEBA_SCREEN_ACCESS_MISMATCH');
    evidence.targetLogin.catalogScreenVisible=await page.locator('body').innerText().then(t=>t.trim().length>0).catch(()=>false);
    const logout=await page.evaluate(async()=>{const token=localStorage.getItem('hineba.auth.refresh.v1'); if(!token)return 'NO_REFRESH_TOKEN'; const response=await fetch('/api/Auth/logout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({refreshToken:token,applicationCode:'HINEBA'})}); await response.body?.cancel(); localStorage.removeItem('hineba.auth.refresh.v1'); return response.status;});
    evidence.targetLogin.logoutHttp=logout;
  } finally { password=''; if(context)await context.close().catch(()=>undefined); if(browser)await browser.close().catch(()=>undefined); }
  stage='completed'; evidence.state='PASS_FOCAL';
} catch(error) {
  evidence.state='PARTIAL'; evidence.failureStage=stage;
  evidence.failureCode=String(error?.message??'').match(/^[A-Z0-9_]{1,80}$/u)?.[0]??'SANITIZED_EXECUTION_ERROR';
  if(error?.result)evidence.faroSession=error.result;
} finally {
  password='';
  if(fixture){
    evidence.cleanup.attempted=true; evidence.cleanupFailed=false;
    try {
      const cleanupQuery=`SET NOCOUNT ON; SET XACT_ABORT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51590,'DB_CONTEXT_MISMATCH',1; DECLARE @u UNIQUEIDENTIFIER='${userId}',@app UNIQUEIDENTIFIER='${fixture.applicationId}'; BEGIN TRY BEGIN TRANSACTION; DELETE FROM security.RefreshTokens WHERE UserId=@u AND ApplicationId=@app; SET @refresh=@@ROWCOUNT; DELETE FROM security.UserRoles WHERE UserId=@u AND ApplicationId=@app AND RoleId=${fixture.roleId}; SET @roles=@@ROWCOUNT; DELETE FROM security.ApplicationUsers WHERE UserId=@u AND ApplicationId=@app; SET @memberships=@@ROWCOUNT; DELETE FROM security.Users WHERE Id=@u AND UserName=N'${esc(userName)}' AND Email=N'${esc(email)}'; SET @users=@@ROWCOUNT; IF EXISTS(SELECT 1 FROM security.Users WHERE Id=@u OR UserName=N'${esc(userName)}' OR Email=N'${esc(email)}') OR EXISTS(SELECT 1 FROM security.ApplicationUsers WHERE UserId=@u) OR EXISTS(SELECT 1 FROM security.UserRoles WHERE UserId=@u) OR EXISTS(SELECT 1 FROM security.RefreshTokens WHERE UserId=@u) THROW 51604,'FIXTURE_CLEANUP_POSTCHECK_FAILED',1; COMMIT; SELECT CONCAT(N'CLEAN|',@refresh,N'|',@roles,N'|',@memberships,N'|',@users,N'|0'); END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK; THROW; END CATCH;`.replace('BEGIN TRY BEGIN TRANSACTION; DELETE','DECLARE @refresh INT=0,@roles INT=0,@memberships INT=0,@users INT=0; BEGIN TRY BEGIN TRANSACTION; DELETE');
      const line=(await sql(cleanupQuery)).split(/\r?\n/u).map(x=>x.trim()).find(x=>x.startsWith('CLEAN|'));
      const counts=line?.split('|').slice(1).map(Number);
      if(!counts||counts[4]!==0)throw new Error('CLEANUP_POSTCHECK_FAILED');
      evidence.cleanup={attempted:true,refreshTokensDeleted:counts[0],userRolesDeleted:counts[1],membershipsDeleted:counts[2],usersDeleted:counts[3],postcheck:'ZERO_RESIDUE',failure:null};
    }catch{evidence.cleanup={attempted:true,postcheck:'UNVERIFIED',failure:'EXACT_CLEANUP_FAILED'};evidence.state='BLOCKED_CLEANUP_UNVERIFIED';}
  } else evidence.cleanup={attempted:false,postcheck:'NO_FIXTURE_CREATED'};
  if(sqlCredential.password)sqlCredential.password='';
  if(hinebaServer&&hinebaServer.exitCode===null){
    try{hinebaServer.kill('SIGINT');await Promise.race([new Promise(resolveExit=>hinebaServer.once('exit',resolveExit)),new Promise(resolveDelay=>setTimeout(resolveDelay,5000))]);}catch{}
  }
  evidence.recordedAt=new Date().toISOString();
  evidence.targetLogin.networkFailures=hinebaNetworkFailures;
  const target=resolve('handoffs/015-ligue-usuario-rol/evidence',`T020-hineba-login-e2e-${marker}.json`);
  await writeFile(target,`${JSON.stringify(evidence,null,2)}\n`,{flag:'wx'});
  console.log(JSON.stringify({state:evidence.state,failureStage:evidence.failureStage??null,failureCode:evidence.failureCode??null,userSearchHttp:evidence.roleLink.userSearchHttp,roleSearchHttp:evidence.roleLink.roleSearchHttp,statusHttp:evidence.roleLink.statusHttp,saveHttp:evidence.roleLink.saveHttp,targetLoginHttp:evidence.targetLogin.loginHttp,myScreensHttp:evidence.targetLogin.myScreensHttp,visibleScreens:evidence.targetLogin.screens.length,screenIdsMatchRole:evidence.targetLogin.screenIdsMatchRole,navigatedToAllowedRoute:evidence.targetLogin.navigatedToAllowedRoute,logoutHttp:evidence.targetLogin.logoutHttp,cleanup:evidence.cleanup,evidence:target}));
}
