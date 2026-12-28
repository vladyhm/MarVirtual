import { randomBytes, randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const root = resolve(fileURLToPath(new URL('../../../../', import.meta.url)));
const outputDir = resolve(root, 'handoffs/012-alta-usuario-guiada/evidence/dev');
const outputPath = resolve(outputDir, 'T023-existing-user-idempotency-final-result-20261213.json');
const claimPath = resolve(outputDir, 'T023-final-attempt-20261213.claim.json');
const email = `spec012-t023-${randomUUID().replaceAll('-', '')}@example.invalid`;
const name = 'SPEC012 T023 Synthetic';
const phone = `555${String(randomBytes(5).readUInt32BE(0) % 10000000).padStart(7, '0')}`;
let newAccountPassword = `${randomBytes(24).toString('base64url')}A1!`;
const appCode = 'HINEBA';
const api = '/api/RAG-MarVirtual/user-registration/v1';
const safe = {
  schemaVersion: 1,
  caseId: 'T023 / TP-012-02 + TP-012-09',
  producer: 'Developer',
  candidateSha256: '36E432979E081517BB2C450C87F3FF8A00906CD4FD3B8CCBC5D54BBAA4BEA9C8',
  startedAt: new Date().toISOString(),
  url: 'http://localhost:4200/administracion-accesos',
  viewport: { width: 1440, height: 900 },
  state: 'RUNNING',
  phases: {},
  eventStatuses: [],
};

let firstRole = null;
let secondRole = null;
let fixtureUserId = null;
let currentCorrelation = null;
let committedAccounts = 0;
let activeCorrelation = null;
let firstBaseline = null;
let postAfterReplay = null;
let currentPhase = 'SETUP';
let replayConfirmBody = null;
let replayAuthorization = null;
let replayConfirmBodyWasPasswordNull = null;
let pageRef = null;

const guid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
const q = value => `N'${String(value).replaceAll("'", "''")}'`;

async function runSql(sqlText) {
  const { password: dbPassword } = await readDatabaseCredential(new URL('../../../../.secrets/Credenciales.env', import.meta.url), 'DB-DEV');
  const env = { ...process.env, SQLCMDPASSWORD: dbPassword };
  const result = spawnSync('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',sqlText],
    { env, encoding:'utf8', windowsHide:true, timeout:45000, maxBuffer:1024*1024 });
  env.SQLCMDPASSWORD = '';
  delete env.SQLCMDPASSWORD;
  if (result.error || result.status !== 0) {
    const err = `${result.stdout ?? ''}\n${result.stderr ?? ''}`;
    return { state:'SQL_FAILED', exitCode:result.status ?? null, error:result.error?.code ?? 'SQLCMD_FAILED', sqlErrorNumber:Number(err.match(/Msg\s+(\d+)/i)?.[1] ?? 0)||null };
  }
  return { state:'SQL_OK', stdout:String(result.stdout ?? '') };
}

function lineRow(output, expectedFields) {
  const lines = output.split(/\r?\n/u).map(x=>x.trim()).filter(Boolean);
  const line = lines.find(x => /^\d+\|/u.test(x));
  if (!line) return null;
  const fields = line.split('|');
  return fields.length === expectedFields ? fields : null;
}

function baselineSql(id, roleNames) {
  const roles = roleNames.map(q).join(',');
  return `SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T023 SQL identity mismatch.',1;
DECLARE @UserId UNIQUEIDENTIFIER=${q(id)}, @Email NVARCHAR(256)=${q(email)}, @Name NVARCHAR(256)=${q(name)}, @Phone NVARCHAR(64)=${q(phone)};
SELECT
 (SELECT COUNT(*) FROM security.Users WHERE Id=@UserId AND Email=@Email AND UserName=@Email) AS UserRows,
 (SELECT COUNT(*) FROM security.Users WHERE Id=@UserId AND Email=@Email AND UserName=@Email AND Name=@Name AND Phone=@Phone AND CompanyId IS NULL AND IsActive=1 AND EmailActivated=1 AND EmailActivatedAt IS NOT NULL AND SalesActivationStatus=1 AND DATALENGTH(PasswordHash)>0 AND DATALENGTH(PasswordSalt)>0) AS ExpectedProfileRows,
 COALESCE((SELECT DATALENGTH(PasswordHash) FROM security.Users WHERE Id=@UserId),-1) AS PasswordHashLength,
 COALESCE((SELECT DATALENGTH(PasswordSalt) FROM security.Users WHERE Id=@UserId),-1) AS PasswordSaltLength,
 (SELECT COUNT(*) FROM security.ApplicationUsers au JOIN security.Applications a ON a.Id=au.ApplicationId WHERE au.UserId=@UserId AND a.Code=N'HINEBA') AS HinebaMembershipRows,
 (SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId=@UserId) AS AllMembershipRows,
 (SELECT COUNT(*) FROM security.UserRoles ur JOIN security.Roles r ON r.Id=ur.RoleId JOIN security.Applications a ON a.Id=r.ApplicationId WHERE ur.UserId=@UserId AND a.Code=N'HINEBA' AND r.Name IN (${roles})) AS ExpectedRoleRows,
 (SELECT COUNT(*) FROM security.UserRoles WHERE UserId=@UserId) AS AllRoleRows,
 (SELECT COUNT(*) FROM security.UserRoles ur JOIN security.Roles r ON r.Id=ur.RoleId JOIN security.Applications a ON a.Id=r.ApplicationId WHERE ur.UserId=@UserId AND a.Code<>N'HINEBA') AS OtherApplicationRoleRows,
 (SELECT COUNT(*) FROM security.RefreshTokens WHERE UserId=@UserId AND RevokedAt IS NOT NULL) AS RevokedRefreshTokenRows;`;
}

function initialLookupSql() {
  return `SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T023 SQL identity mismatch.',1;
DECLARE @Email NVARCHAR(256)=${q(email)}, @Name NVARCHAR(256)=${q(name)}, @Phone NVARCHAR(64)=${q(phone)};
SELECT COUNT(*) AS ExactRows, COALESCE(CONVERT(NVARCHAR(36),(SELECT TOP (1) Id FROM security.Users WHERE Email=@Email AND UserName=@Email AND Name=@Name AND Phone=@Phone AND CompanyId IS NULL)),N'') AS UserId
FROM security.Users WHERE Email=@Email AND UserName=@Email AND Name=@Name AND Phone=@Phone AND CompanyId IS NULL;`;
}

function cleanupSql(id, roleNames) {
  const roles = roleNames.map(q).join(',');
  const roleCount = roleNames.length;
  return `SET NOCOUNT ON; SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T023 SQL identity mismatch.',1;
DECLARE @UserId UNIQUEIDENTIFIER=${q(id)}, @Email NVARCHAR(256)=${q(email)}, @Name NVARCHAR(256)=${q(name)}, @Phone NVARCHAR(64)=${q(phone)}, @AppId UNIQUEIDENTIFIER;
BEGIN TRY
 BEGIN TRANSACTION;
 SELECT @AppId=Id FROM security.Applications WHERE Code=N'HINEBA' AND IsActive=1;
 IF @AppId IS NULL THROW 51421,'T023 expected application missing.',1;
 IF (SELECT COUNT(*) FROM security.Users WHERE Id=@UserId AND Email=@Email AND UserName=@Email AND Name=@Name AND Phone=@Phone AND CompanyId IS NULL AND IsActive=1 AND EmailActivated=1 AND SalesActivationStatus=1)<>1 THROW 51422,'T023 fixture identity mismatch.',1;
 IF (SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId=@UserId AND ApplicationId=@AppId)<>1 OR (SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId=@UserId)<>1 THROW 51423,'T023 membership mismatch.',1;
 IF (SELECT COUNT(*) FROM security.UserRoles WHERE UserId=@UserId)<>${roleCount} OR (SELECT COUNT(*) FROM security.UserRoles ur JOIN security.Roles r ON r.Id=ur.RoleId WHERE ur.UserId=@UserId AND r.Name IN (${roles}) AND r.ApplicationId=@AppId)<>${roleCount} THROW 51424,'T023 role mismatch.',1;
 IF (SELECT COUNT(*) FROM security.RefreshTokens WHERE UserId=@UserId)>2 THROW 51425,'T023 unexpected token count.',1;
 DELETE FROM security.UserRoles WHERE UserId=@UserId;
 IF @@ROWCOUNT<>${roleCount} THROW 51426,'T023 role cleanup mismatch.',1;
 DELETE FROM security.ApplicationUsers WHERE UserId=@UserId AND ApplicationId=@AppId;
 IF @@ROWCOUNT<>1 THROW 51427,'T023 membership cleanup mismatch.',1;
 DELETE FROM security.RefreshTokens WHERE UserId=@UserId;
 DELETE FROM security.Users WHERE Id=@UserId AND Email=@Email AND UserName=@Email AND Name=@Name AND Phone=@Phone;
 IF @@ROWCOUNT<>1 THROW 51428,'T023 user cleanup mismatch.',1;
 COMMIT TRANSACTION; SELECT 'CLEANED' AS CleanupState;
END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK TRANSACTION; THROW; END CATCH;`;
}

async function postCleanupSql(id) {
  return runSql(`SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T023 SQL identity mismatch.',1;
DECLARE @UserId UNIQUEIDENTIFIER=${q(id)};
SELECT (SELECT COUNT(*) FROM security.Users WHERE Id=@UserId) AS UserRows,
 (SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId=@UserId) AS MembershipRows,
 (SELECT COUNT(*) FROM security.UserRoles WHERE UserId=@UserId) AS RoleRows,
 (SELECT COUNT(*) FROM security.RefreshTokens WHERE UserId=@UserId) AS RefreshTokenRows;`);
}

async function inspectProfile(id, roleNames) {
  const result = await runSql(baselineSql(id, roleNames));
  if (result.state !== 'SQL_OK') return result;
  const fields = lineRow(result.stdout, 10);
  if (!fields) return { state:'SQL_RESULT_SHAPE_UNEXPECTED' };
  const [userRows, profileRows, hashLength, saltLength, hinebaMembershipRows, allMembershipRows, expectedRoleRows, allRoleRows, otherApplicationRoleRows, revokedRefreshTokenRows] = fields.map(Number);
  return { state:'SQL_OK', snapshot:{ userRows, profileRows, hashLength, saltLength, hinebaMembershipRows, allMembershipRows, expectedRoleRows, allRoleRows, otherApplicationRoleRows, revokedRefreshTokenRows } };
}

async function chooseApplication(page) {
  const input=page.locator('input[name="question"]');
  await input.fill(appCode);
  await page.locator('form').last().getByRole('button').last().click();
  const app=page.getByRole('button',{name:/HINEBA.*\(HINEBA\)/u}).last();
  await app.waitFor({timeout:20000});
  await app.click();
}

async function eligibleRoles(page) {
  const region=page.getByRole('region',{name:'Roles disponibles'});
  await region.waitFor({timeout:20000});
  const buttons=region.getByRole('button');
  const count=await buttons.count();
  const found=[];
  for(let i=0;i<count;i++) {
    const text=(await buttons.nth(i).innerText()).trim();
    const screenText=(await buttons.nth(i).locator('small').innerText().catch(()=>text)).trim();
    const screenCount=Number(screenText.match(/(\d+)\s*pantallas?\s+activas?/iu)?.[1]??0);
    const roleName=text.split(/\r?\n/u)[0].split(' · ')[0].trim();
    if(roleName) found.push({index:i,name:roleName,screenCount,screenText});
  }
  return found;
}

async function selectRole(page, role) {
  const buttons=page.getByRole('region',{name:'Roles disponibles'}).getByRole('button');
  await buttons.nth(role.index).click();
}

async function mainScenario() {
  const allowedEndpoints=[
    `POST ${api}/open`,`POST ${api}/capture`,`POST ${api}/roles`,`POST ${api}/view`,
    `POST ${api}/confirm`,`POST ${api}/status`,`POST ${api}/cancel`,
    'POST /api/RAG-MarVirtual/chat','POST /api/RAG-MarVirtual/application-selector/v1/search',
    'POST /api/Auth/login','GET /api/Auth/my-screens','POST /api/Auth/logout',
  ];
  let firstConfirmState=null;
  let firstConfirmUserId=null;
  let secondConfirmState=null;
  let secondConfirmUserId=null;
  let confirmRequests=0;
  let stage='SESSION_SETUP';

  await runLocalQaCase({alias:'A-CHAT',allowedEndpoints},async(page,session)=>{
    pageRef=page;
    safe.qaSession={authentication:session.authentication,loginStatus:session.loginStatus,authorization:session.authorization,formHttpStatus:session.formHttpStatus};
    await page.setViewportSize(safe.viewport);
    const openSnapshots=[];
    page.on('response',async response=>{
      try {
        const url=new URL(response.url());
        if(url.origin!=='http://localhost:4200') return;
        const path=url.pathname.toLowerCase();
        if(!path.startsWith(`${api.toLowerCase()}/`)) return;
        safe.eventStatuses.push({endpoint:path.slice(api.length+1),status:response.status(),at:new Date().toISOString()});
        if(path.endsWith('/open')&&response.status()>=200&&response.status()<300) {
          const body=await response.json();
          const item={operationId:guid(body?.operationId)?body.operationId:null,conversationId:guid(body?.conversationId)?body.conversationId:null,viewId:guid(body?.viewId)?body.viewId:null};
          openSnapshots.push(item);
          safe.phases.openOperations=[...(safe.phases.openOperations??[]),item];
          activeCorrelation=item;
        }
      } catch { /* evidence stores only allowlisted status and correlation metadata */ }
    });
    page.on('request',request=>{
      try {
        const url=new URL(request.url());
        if(url.pathname.toLowerCase()!==`${api}/confirm`.toLowerCase()||request.method()!=='POST') return;
        confirmRequests++;
        if(currentPhase==='SECOND_CONFIRM') {
          const payload=request.postDataJSON();
          replayConfirmBodyWasPasswordNull=payload?.password===null;
          if(replayConfirmBodyWasPasswordNull) {
            replayConfirmBody=payload;
            replayAuthorization=request.headers()['authorization']??null;
          }
          safe.phases.secondConfirmOperationId=guid(payload?.operationId)?payload.operationId:null;
        }
      } catch { safe.phases.confirmRequestCapture='NOT_READABLE'; }
    });
    page.on('response',async response=>{
      try {
        if(new URL(response.url()).pathname.toLowerCase()!==`${api}/confirm`.toLowerCase()) return;
        const body=await response.json();
        const state=['PENDING','COMMITTED','CANCELLED','EXPIRED'].includes(body?.status)?body.status:'UNKNOWN';
        const userId=guid(body?.resultUserId)?body.resultUserId:null;
        if(currentPhase==='FIRST_CONFIRM') { firstConfirmState=state;firstConfirmUserId=userId; }
        if(currentPhase==='SECOND_CONFIRM') { secondConfirmState=state;secondConfirmUserId=userId; }
      } catch { /* only status and GUIDs are retained */ }
    });

    try {
    const input=page.locator('input[name="question"]');
    const send=async value=>{await input.fill(value);await page.locator('form').last().getByRole('button').last().click();};
    const waitPrompt=text=>page.waitForFunction(expected=>document.querySelector('input[name="question"]')?.getAttribute('placeholder')===expected,text,{timeout:20000});
    const command='Da de alta un usuario';

    stage='OPEN_ADMIN';
    await page.goto(safe.url,{waitUntil:'domcontentloaded'});
    await page.getByText('Asistente MarVirtualAI').waitFor({timeout:20000});

    stage='FIRST_OPERATION_EMAIL';
    await send(command);
    await page.getByRole('heading',{name:'Capturando usuario'}).waitFor();
    await waitPrompt('¿Cuál es el correo del usuario?');
    await send(email);
    await waitPrompt('¿A qué aplicación tendrá acceso? Escribe para buscar y selecciona una coincidencia.');
    stage='FIRST_OPERATION_APPLICATION';
    await chooseApplication(page);
    const roleList1=await eligibleRoles(page);
    safe.phases.roleOptions=roleList1.map(({name,screenCount,screenText})=>({name,screenCount,screenText}));
    safe.phases.activeHinebaRoles=roleList1.filter(r=>r.screenCount>0).map(({name,screenCount})=>({name,screenCount}));
    firstRole=roleList1.find(r=>r.screenCount>0)??null;
    if(!firstRole) throw new Error('NO_ACTIVE_HINEBA_ROLE_WITH_SCREENS');
    safe.phases.firstRole={name:firstRole.name,activeScreenCount:firstRole.screenCount};
    stage='FIRST_OPERATION_ROLE';
    await selectRole(page,firstRole);
    await waitPrompt('¿Cuál es el nombre de la cuenta nueva?');
    stage='FIRST_OPERATION_PROFILE';
    await send(name);
    await waitPrompt('¿Cuál es el teléfono de la cuenta nueva?');
    await send(phone);
    const review1=page.getByRole('region',{name:'Resumen del usuario'});
    await review1.waitFor({timeout:20000});
    const review1Text=await review1.innerText();
    safe.phases.firstReview={newAccount:review1Text.includes('cuenta nueva'),emailMatches:review1Text.includes(email),firstRoleMatches:review1Text.includes(firstRole.name),nameMatches:review1Text.includes(name),phoneMatches:review1Text.includes(phone)};
    if(!Object.values(safe.phases.firstReview).every(Boolean)) throw new Error('FIRST_REVIEW_MISMATCH');
    stage='FIRST_OPERATION_PASSWORD';
    const passwordInput=page.locator('input[name="question"][type="password"]');
    await passwordInput.waitFor({timeout:20000});
    safe.phases.firstPasswordFieldMasked=await passwordInput.getAttribute('type')==='password';
    await send(newAccountPassword);
    await page.getByText(/Contraseña capturada de forma segura\./u).waitFor({timeout:20000});
    safe.phases.firstPasswordInTranscript=(await page.locator('body').innerText()).includes(newAccountPassword);
    newAccountPassword='';
    stage='FIRST_CONFIRM';
    currentPhase='FIRST_CONFIRM';
    const firstConfirmResponse=page.waitForResponse(r=>new URL(r.url()).pathname.toLowerCase()===`${api}/confirm`.toLowerCase()&&r.request().method()==='POST',{timeout:30000}).catch(()=>null);
    await page.getByRole('button',{name:'Guardar',exact:true}).click();
    const firstResp=await firstConfirmResponse;
    safe.phases.firstConfirmHttp=firstResp?.status()??null;
    safe.phases.firstConfirmBodyParsed=false;
    try {const body=await firstResp?.json();safe.phases.firstConfirmBodyParsed=!!body&&typeof body==='object';firstConfirmState=['PENDING','COMMITTED','CANCELLED','EXPIRED'].includes(body?.status)?body.status:'UNKNOWN';firstConfirmUserId=guid(body?.resultUserId)?body.resultUserId:null;}catch{firstConfirmState??='UNKNOWN';}
    safe.phases.firstConfirmState=firstConfirmState;
    safe.phases.firstConfirmResultUserIdPresent=!!firstConfirmUserId;
    if(firstResp?.status()!==200||firstConfirmState!=='COMMITTED'||!firstConfirmUserId) throw new Error('FIRST_CONFIRM_NOT_COMMITTED');
    activeCorrelation=null;
    fixtureUserId=firstConfirmUserId;committedAccounts=1;
    const firstOpen=openSnapshots[0];
    if(!firstOpen?.operationId||!firstOpen?.conversationId) throw new Error('FIRST_OPERATION_CORRELATION_MISSING');
    safe.phases.firstCorrelation=firstOpen;
    await page.getByText('Usuario registrado y acceso concedido.',{exact:true}).waitFor({timeout:20000});
    safe.phases.firstOperationId=firstOpen.operationId;
    safe.phases.accountIdCorrelated=fixtureUserId===firstConfirmUserId;
    currentPhase='POSTCHECK_FIRST';
    const firstDb=await inspectProfile(fixtureUserId,[firstRole.name]);
    safe.phases.firstPostcheck=firstDb.state==='SQL_OK'?firstDb.snapshot:{state:firstDb.state,error:firstDb.error??null,sqlErrorNumber:firstDb.sqlErrorNumber??null};
    if(firstDb.state!=='SQL_OK') throw new Error('FIRST_POSTCHECK_FAILED');
    firstBaseline=firstDb.snapshot;
    const firstPostOk=firstBaseline.userRows===1&&firstBaseline.profileRows===1&&firstBaseline.hinebaMembershipRows===1&&firstBaseline.allMembershipRows===1&&firstBaseline.expectedRoleRows===1&&firstBaseline.allRoleRows===1&&firstBaseline.otherApplicationRoleRows===0;
    safe.phases.firstPostcheckPassed=firstPostOk;
    if(!firstPostOk) throw new Error('FIRST_POSTCHECK_MISMATCH');

    stage='SECOND_OPERATION_EMAIL';
    currentPhase='SECOND_OPEN';
    await send(command);
    await page.getByRole('heading',{name:'Capturando usuario'}).waitFor({timeout:20000});
    await waitPrompt('¿Cuál es el correo del usuario?');
    await send(email);
    await waitPrompt('¿A qué aplicación tendrá acceso? Escribe para buscar y selecciona una coincidencia.');
    safe.phases.existingAccountApplicationPrompt=true;
    stage='SECOND_OPERATION_APPLICATION';
    await chooseApplication(page);
    const roleList2=await eligibleRoles(page);
    const chosen2=roleList2.find(r=>r.screenCount>0&&r.name!==firstRole.name);
    safe.phases.secondRoleOptions=roleList2.map(({name,screenCount})=>({name,screenCount}));
    if(!chosen2) throw new Error('NO_SECOND_DISTINCT_ACTIVE_HINEBA_ROLE');
    secondRole=chosen2;
    safe.phases.secondRole={name:secondRole.name,activeScreenCount:secondRole.screenCount,distinctFromFirst:secondRole.name!==firstRole.name};
    stage='SECOND_OPERATION_ROLE';
    await selectRole(page,secondRole);
    const review2=page.getByRole('region',{name:'Resumen del usuario'});
    await review2.waitFor({timeout:20000});
    const review2Text=await review2.innerText();
    safe.phases.secondReview={existingUser:review2Text.includes('cuenta existente; se reutilizará'),emailMatches:review2Text.includes(email),secondRoleMatches:review2Text.includes(secondRole.name),nameNotRequested:!review2Text.includes('Nombre:'),phoneNotRequested:!review2Text.includes('Teléfono:'),passwordNotRequested:!review2Text.includes('Contraseña:')};
    safe.phases.namePhonePasswordCapturePromptsAbsent=!(await page.locator('input[name="question"]').getAttribute('placeholder')).includes('contraseña')&&!(await page.locator('input[name="question"]').getAttribute('placeholder')).includes('nombre de la cuenta')&&!(await page.locator('input[name="question"]').getAttribute('placeholder')).includes('teléfono de la cuenta');
    if(!Object.values(safe.phases.secondReview).every(Boolean)||!safe.phases.namePhonePasswordCapturePromptsAbsent) throw new Error('EXISTING_USER_REVIEW_OR_PROMPT_MISMATCH');
    stage='SECOND_CONFIRM';
    currentPhase='SECOND_CONFIRM';
    const secondConfirmResponse=page.waitForResponse(r=>new URL(r.url()).pathname.toLowerCase()===`${api}/confirm`.toLowerCase()&&r.request().method()==='POST',{timeout:30000}).catch(()=>null);
    await page.getByRole('button',{name:'Guardar',exact:true}).click();
    const secondResp=await secondConfirmResponse;
    safe.phases.secondConfirmHttp=secondResp?.status()??null;
    if(secondConfirmState!=='COMMITTED') {
      try {const body=await secondResp?.json();secondConfirmState=['PENDING','COMMITTED','CANCELLED','EXPIRED'].includes(body?.status)?body.status:'UNKNOWN';secondConfirmUserId=guid(body?.resultUserId)?body.resultUserId:null;}catch{}
    }
    safe.phases.secondConfirmState=secondConfirmState;
    safe.phases.secondConfirmSameUser=secondConfirmUserId===fixtureUserId;
    safe.phases.secondConfirmPasswordWasNull=replayConfirmBodyWasPasswordNull;
    if(secondResp?.status()!==200||secondConfirmState!=='COMMITTED'||!safe.phases.secondConfirmSameUser) throw new Error('SECOND_CONFIRM_NOT_COMMITTED_FOR_SAME_USER');
    activeCorrelation=null;
    const secondOpen=openSnapshots[1];
    if(!secondOpen?.operationId||!secondOpen?.conversationId) throw new Error('SECOND_OPERATION_CORRELATION_MISSING');
    currentCorrelation=secondOpen;
    safe.phases.secondCorrelation=secondOpen;
    safe.phases.secondConfirmOperationIdMatchesOpen=safe.phases.secondConfirmOperationId===secondOpen.operationId;
    await page.getByText('Usuario registrado y acceso concedido.',{exact:true}).waitFor({timeout:20000});
    if(!replayConfirmBody||!replayAuthorization||!replayConfirmBodyWasPasswordNull||!safe.phases.secondConfirmOperationIdMatchesOpen) throw new Error('SECOND_CONFIRM_REPLAY_PRECONDITION_FAILED');

    stage='SECOND_CONFIRM_REPLAY';
    const replay=await page.evaluate(async ({payload,bearer})=>{
      const response=await fetch('/api/RAG-MarVirtual/user-registration/v1/confirm',{method:'POST',headers:{'Content-Type':'application/json',Authorization:bearer},body:JSON.stringify(payload),cache:'no-store',redirect:'manual'});
      let state='UNKNOWN',userId=null;
      try {const body=await response.json();state=['PENDING','COMMITTED','CANCELLED','EXPIRED'].includes(body?.status)?body.status:'UNKNOWN';userId=typeof body?.resultUserId==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(body.resultUserId)?body.resultUserId:null;} catch {}
      return {status:response.status,state,userId};
    },{payload:replayConfirmBody,bearer:replayAuthorization});
    safe.phases.replayConfirm={status:replay.status,state:replay.state,sameUser:replay.userId===fixtureUserId,sameOperationId:replayConfirmBody.operationId===secondOpen.operationId};
    const status=await page.evaluate(async ({operationId,bearer})=>{
      const response=await fetch('/api/RAG-MarVirtual/user-registration/v1/status',{method:'POST',headers:{'Content-Type':'application/json',Authorization:bearer},body:JSON.stringify({operationId}),cache:'no-store',redirect:'manual'});
      let state='UNKNOWN',userId=null;
      try {const body=await response.json();state=['PENDING','COMMITTED','CANCELLED','EXPIRED'].includes(body?.status)?body.status:'UNKNOWN';userId=typeof body?.resultUserId==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(body.resultUserId)?body.resultUserId:null;} catch {}
      return {status:response.status,state,userId};
    },{operationId:secondOpen.operationId,bearer:replayAuthorization});
    safe.phases.statusCheck={status:status.status,state:status.state,sameUser:status.userId===fixtureUserId};
    replayConfirmBody=null;replayAuthorization=null;
    safe.phases.confirmRequestCount=confirmRequests;
    safe.phases.distinctOperations=openSnapshots.length===2&&openSnapshots[0].operationId!==openSnapshots[1].operationId;
    safe.state='UI_SCENARIO_COMPLETE';
    } catch (error) {
      safe.failureStage=stage;
      safe.failure=['NO_ACTIVE_HINEBA_ROLE_WITH_SCREENS','NO_SECOND_DISTINCT_ACTIVE_HINEBA_ROLE','FIRST_REVIEW_MISMATCH','FIRST_CONFIRM_NOT_COMMITTED','FIRST_OPERATION_CORRELATION_MISSING','FIRST_POSTCHECK_FAILED','FIRST_POSTCHECK_MISMATCH','EXISTING_USER_REVIEW_OR_PROMPT_MISMATCH','SECOND_CONFIRM_NOT_COMMITTED_FOR_SAME_USER','SECOND_OPERATION_CORRELATION_MISSING','SECOND_CONFIRM_REPLAY_PRECONDITION_FAILED'].includes(error?.message)?error.message:'SANITIZED_T023_FAILURE';
      if(activeCorrelation?.operationId&&activeCorrelation?.conversationId&&activeCorrelation?.viewId&&currentPhase!=='FIRST_CONFIRM'&&currentPhase!=='SECOND_CONFIRM') {
        try {
          const cancelButton=page.getByRole('button',{name:'Cancelar',exact:true});
          if(await cancelButton.isVisible()) {
            const cancelResponse=page.waitForResponse(r=>new URL(r.url()).pathname.toLowerCase()===`${api}/cancel`.toLowerCase()&&r.request().method()==='POST',{timeout:15000}).catch(()=>null);
            await cancelButton.click();
            const response=await cancelResponse;
            safe.cancelOwnActiveOperation={status:response?.status()??null};
            activeCorrelation=null;
          }
        } catch { safe.cancelOwnActiveOperation={state:'UNVERIFIED'}; }
      }
      throw error;
    }
  });
}

async function runPostchecksAndCleanup() {
  if(!fixtureUserId||!firstRole||!secondRole) { safe.cleanup={state:committedAccounts?'BLOCKED_MISSING_CORRELATION':'NO_CONFIRMED_FIXTURE'}; return; }
  const roleNames=[firstRole?.name,secondRole?.name].filter(Boolean);
  if(!roleNames.length) {safe.cleanup={state:'NO_CONFIRMED_FIXTURE'};return;}
  const after=await inspectProfile(fixtureUserId,roleNames);
  if(after.state!=='SQL_OK') {safe.cleanup={state:'BLOCKED_POSTCHECK_FAILED',error:after.error??after.state,sqlErrorNumber:after.sqlErrorNumber??null};return;}
  postAfterReplay=after.snapshot;
  safe.phases.postcheckAfterSecondAndReplay=postAfterReplay;
  const profileStable=firstBaseline&&postAfterReplay.profileRows===1&&postAfterReplay.userRows===firstBaseline.userRows&&postAfterReplay.hashLength===firstBaseline.hashLength&&postAfterReplay.saltLength===firstBaseline.saltLength;
  const expectedRoles=roleNames.length;
  const rolesStable=postAfterReplay.hinebaMembershipRows===1&&postAfterReplay.allMembershipRows===1&&postAfterReplay.expectedRoleRows===expectedRoles&&postAfterReplay.allRoleRows===expectedRoles&&postAfterReplay.otherApplicationRoleRows===0;
  safe.phases.profileStable={passed:profileStable,meaning:'perfil/activación intactos; contraseña solo contrastada por no solicitud y longitudes, sin leer hash/salt'};
  safe.phases.roleCountsPassed=rolesStable;
  if(!profileStable||!rolesStable) {safe.cleanup={state:'BLOCKED_POSTCHECK_MISMATCH'};return;}
  const cleaned=await runSql(cleanupSql(fixtureUserId,roleNames));
  if(cleaned.state!=='SQL_OK'||!cleaned.stdout.split(/\r?\n/u).some(line=>line.trim()==='CLEANED')) {safe.cleanup={state:'CLEANUP_FAILED',error:cleaned.error??'CLEANUP_RECEIPT_MISSING',sqlErrorNumber:cleaned.sqlErrorNumber??null};return;}
  const verify=await postCleanupSql(fixtureUserId);
  if(verify.state!=='SQL_OK') {safe.cleanup={state:'CLEANED_POSTCHECK_UNVERIFIED',error:verify.error??verify.state,sqlErrorNumber:verify.sqlErrorNumber??null};return;}
  const zero=lineRow(verify.stdout,4)?.map(Number)??null;
  safe.cleanup={state:zero&&zero.every(x=>x===0)?'CLEANED':'RESIDUAL_DETECTED',transaction:true,postcheckAfterCleanup:zero?{userRows:zero[0],membershipRows:zero[1],roleRows:zero[2],refreshTokenRows:zero[3]}:null};
}

await mkdir(outputDir,{recursive:true});
await writeFile(claimPath,`${JSON.stringify({attempt:'final-single-T023',email,startedAt:new Date().toISOString()})}\n`,{flag:'wx'});
try {
  await mainScenario();
  if(fixtureUserId) await runPostchecksAndCleanup();
  else safe.cleanup={state:committedAccounts?'BLOCKED_MISSING_CORRELATION':'NO_CONFIRMED_FIXTURE'};
} catch(error) {
  safe.failureStage=safe.failureStage??currentPhase;
  safe.failure=safe.failure??(['NO_ACTIVE_HINEBA_ROLE_WITH_SCREENS','NO_SECOND_DISTINCT_ACTIVE_HINEBA_ROLE','FIRST_REVIEW_MISMATCH','FIRST_CONFIRM_NOT_COMMITTED','FIRST_OPERATION_CORRELATION_MISSING','FIRST_POSTCHECK_FAILED','FIRST_POSTCHECK_MISMATCH','EXISTING_USER_REVIEW_OR_PROMPT_MISMATCH','SECOND_CONFIRM_NOT_COMMITTED_FOR_SAME_USER','SECOND_OPERATION_CORRELATION_MISSING','SECOND_CONFIRM_REPLAY_PRECONDITION_FAILED'].includes(error?.message)?error.message:'SANITIZED_T023_FAILURE');
  if(fixtureUserId&&firstRole&&secondRole) await runPostchecksAndCleanup().catch(()=>{safe.cleanup={state:'CLEANUP_FAILED_SANITIZED'};});
  safe.state='PARTIAL';
} finally {
  safe.completedAt=new Date().toISOString();
  const p=safe.phases;
  const t023Passed=safe.state==='UI_SCENARIO_COMPLETE'&&p.firstReview&&Object.values(p.firstReview).every(Boolean)&&p.firstConfirmHttp===200&&p.firstConfirmState==='COMMITTED'&&p.firstPostcheckPassed&&p.secondReview&&Object.values(p.secondReview).every(Boolean)&&p.namePhonePasswordCapturePromptsAbsent&&p.secondConfirmHttp===200&&p.secondConfirmState==='COMMITTED'&&p.secondConfirmSameUser&&p.secondConfirmPasswordWasNull&&p.secondConfirmOperationIdMatchesOpen&&p.replayConfirm?.status===200&&p.replayConfirm?.state==='COMMITTED'&&p.replayConfirm?.sameUser&&p.replayConfirm?.sameOperationId&&p.statusCheck?.status===200&&p.statusCheck?.state==='COMMITTED'&&p.statusCheck?.sameUser&&p.distinctOperations&&p.roleCountsPassed&&p.profileStable?.passed&&safe.cleanup?.state==='CLEANED';
  if(t023Passed) safe.state='PASS_FOCAL_DEV'; else if(safe.state==='UI_SCENARIO_COMPLETE') safe.state='PARTIAL';
  safe.accountCorrelation={userId:fixtureUserId,email};
  safe.candidateAttribution='SHA declared in authorized handoff; runtime tag/digest not independently observed';
  replayConfirmBody=null; replayAuthorization=null; newAccountPassword='';
  await writeFile(outputPath,`${JSON.stringify(safe,null,2)}\n`,{flag:'wx'});
}
console.log(JSON.stringify({state:safe.state,evidence:outputPath,cleanup:safe.cleanup?.state??'UNKNOWN',failure:safe.failure??null}));
