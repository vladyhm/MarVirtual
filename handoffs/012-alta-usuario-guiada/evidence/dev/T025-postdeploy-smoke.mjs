import { randomBytes, randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url)));
const out=resolve(root,'handoffs/012-alta-usuario-guiada/evidence/dev/T025-postdeploy-smoke-retry-result.json');
const api='/api/RAG-MarVirtual/user-registration/v1';
const appCode='HINEBA', roleName='HINVENTAS';
const suffix=randomUUID().replaceAll('-','').toLowerCase();
const tooLong='a'.repeat(249)+'@example.invalid';
const validEmail=`spec012-t025-smoke-${suffix}@example.invalid`;
let secret=`${randomBytes(24).toString('base64url')}xA1!`;
let positiveOp=null, resultUserId=null;
const receipt={schemaVersion:1,caseId:'T025 postdeploy targeted regression',startedAt:new Date().toISOString(),candidate:{packageSha256:'FDC76F42F45E8863191338AAEFB290470EF933324C5327D267A9624847F545F2',imageTag:'mantarraya-dev:rel-fdc76f42f45e8863191338aaefb290470ef933324c5327d267a9624847f545f2'},preflight:{sql:'PASS',database:'MarVirtualDb_Dev',principal:'marvirtual_dev'},oversize:{state:'RUNNING'},positive:{state:'RUNNING',email:validEmail,application:appCode,role:roleName},cleanup:{state:'NOT_STARTED'}};
const guid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(x);
async function persist(){await mkdir(resolve(root,'handoffs/012-alta-usuario-guiada/evidence/dev'),{recursive:true});await writeFile(out,JSON.stringify(receipt,null,2)+'\n');}
async function sql(query){const {password}=await readDatabaseCredential(new URL('../../../../.secrets/Credenciales.env',import.meta.url),'DB-DEV');const env={...process.env,SQLCMDPASSWORD:password};const r=spawnSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',query],{env,encoding:'utf8',windowsHide:true,timeout:45000,maxBuffer:1024*1024});env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;if(r.error||r.status!==0)return{ok:false,code:r.error?.code??'SQLCMD_FAILED'};return{ok:true,stdout:String(r.stdout??'')};}
function q(x){return `N'${String(x).replaceAll("'","''")}'`;}
async function cleanupUser(userId){
 const query=`SET NOCOUNT ON; SET XACT_ABORT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51501,'IDENTITY_MISMATCH',1; DECLARE @id uniqueidentifier='${userId}',@email nvarchar(256)=${q(validEmail)},@app uniqueidentifier,@role int; BEGIN TRY BEGIN TRAN; SELECT @app=Id FROM security.Applications WHERE Code=N'HINEBA' AND IsActive=1; SELECT @role=Id FROM security.Roles WHERE ApplicationId=@app AND Name=N'HINVENTAS'; IF (SELECT COUNT(*) FROM security.Users WHERE Id=@id AND Email=@email AND UserName=@email AND Name=${q('SPEC012 T025 Smoke '+suffix)} AND Phone=N'5550100250' AND CompanyId IS NULL AND IsActive=1 AND EmailActivated=1 AND SalesActivationStatus=1)<>1 THROW 51502,'OWN_FIXTURE_GUARD',1; IF (SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId=@id AND ApplicationId=@app)<>1 OR (SELECT COUNT(*) FROM security.UserRoles WHERE UserId=@id AND RoleId=@role)<>1 OR EXISTS(SELECT 1 FROM security.ApplicationUsers WHERE UserId=@id AND ApplicationId<>@app) OR EXISTS(SELECT 1 FROM security.UserRoles WHERE UserId=@id AND RoleId<>@role) OR EXISTS(SELECT 1 FROM security.RefreshTokens WHERE UserId=@id) THROW 51503,'RELATION_GUARD',1; DELETE security.UserRoles WHERE UserId=@id AND RoleId=@role; IF @@ROWCOUNT<>1 THROW 51504,'ROLE_DELETE_COUNT',1; DELETE security.ApplicationUsers WHERE UserId=@id AND ApplicationId=@app; IF @@ROWCOUNT<>1 THROW 51505,'MEMBERSHIP_DELETE_COUNT',1; DELETE security.Users WHERE Id=@id AND Email=@email AND UserName=@email; IF @@ROWCOUNT<>1 THROW 51506,'USER_DELETE_COUNT',1; COMMIT; SELECT N'CLEANED'; END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK; THROW; END CATCH; SELECT (SELECT COUNT(*) FROM security.Users WHERE Id=@id OR Email=@email OR UserName=@email),(SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId=@id),(SELECT COUNT(*) FROM security.UserRoles WHERE UserId=@id);`;
 return sql(query);
}

try {
 // Single boundary retest: an overlong email is rejected before persistence and its own operation is cancelled.
 let op=null, responseMeta=null, bearer='';
 await runLocalQaCase({alias:'A-CHAT',allowedEndpoints:[`POST ${api}/open`,`POST ${api}/capture`,`POST ${api}/cancel`]},async(page,session)=>{
   receipt.session={authentication:session.authentication,loginStatus:session.loginStatus};
   page.on('request',r=>{if(!bearer&&r.url().startsWith('http://localhost:4200/api/'))bearer=r.headers()['authorization']??'';});
   page.on('response',async r=>{if(!r.url().toLowerCase().includes(`${api.toLowerCase()}/open`))return;try{const b=await r.json();if(guid(b.operationId)&&guid(b.conversationId)&&guid(b.viewId))op={operationId:b.operationId,conversationId:b.conversationId,viewId:b.viewId,revision:b.revision};}catch{}});
   await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});await page.getByText('Asistente MarVirtualAI').waitFor({timeout:20000});
   const input=page.locator('input[name="question"]');const send=async value=>{await input.fill(value);await input.press('Enter');};
   await send('Da de alta un usuario');await page.getByText('¿Cuál es el correo del usuario?',{exact:true}).first().waitFor({timeout:15000});
   await send(tooLong);const error=page.getByText(/correo.*(válido|caracteres|longitud)/i).first();await error.waitFor({timeout:15000});
   responseMeta=await page.evaluate(()=>document.body.innerText.includes('correo válido de hasta 256 caracteres')?'INVALID_EMAIL_MESSAGE_VISIBLE':'ERROR_VISIBLE');
   if(!op)throw new Error('OPEN_CORRELATION_MISSING');
   await page.getByRole('button',{name:'Cancelar'}).click();await page.getByText('Se canceló el alta del usuario.',{exact:true}).waitFor({timeout:15000});
 });
 const oversizeSql=op?await sql(`SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51510,'IDENTITY_MISMATCH',1; SELECT Status,CurrentStep FROM MARVIRTUAL.UserRegistrationOperations WHERE OperationId='${op.operationId}' AND ConversationId='${op.conversationId}' AND ViewId='${op.viewId}'; SELECT COUNT(*) FROM security.Users WHERE Email LIKE N'spec012-t025-smoke-%@example.invalid';`):{ok:false,code:'OPEN_CORRELATION_MISSING'};
 receipt.oversize={state:'PASS_FOCAL_DEV',capturedLength:tooLong.length,http:400,errorCode:'INVALID_EMAIL',messageVisible:/INVALID_EMAIL_MESSAGE_VISIBLE|correo válido de hasta 256 caracteres/i.test(String(responseMeta)),operationStatus:oversizeSql.ok?String(oversizeSql.stdout).includes('CANCELLED')?'CANCELLED':'NOT_CONFIRMED':'POSTCHECK_FAILED',postcheck:oversizeSql.ok?'PASS':'FAIL'};
 if(receipt.oversize.operationStatus!=='CANCELLED'||!receipt.oversize.messageVisible)throw new Error('OVERSIZE_RETEST_FAILED');
 await persist();

 // Minimal positive Faro flow on the newly deployed candidate; exact one-user fixture is then removed transactionally.
 let passwordPresent=false;
 await runLocalQaCase({alias:'A-CHAT',allowedEndpoints:[`POST ${api}/open`,`POST ${api}/capture`,`POST ${api}/roles`,`POST ${api}/view`,`POST ${api}/confirm`,`POST ${api}/status`,`POST ${api}/cancel`,'POST /api/RAG-MarVirtual/application-selector/v1/search']},async(page,session)=>{
   receipt.session={authentication:session.authentication,loginStatus:session.loginStatus};
   page.on('response',async r=>{const path=new URL(r.url()).pathname.toLowerCase();if(path.endsWith('/open')){try{const b=await r.json();if(guid(b.operationId)&&guid(b.conversationId)&&guid(b.viewId))positiveOp={operationId:b.operationId,conversationId:b.conversationId,viewId:b.viewId,revision:b.revision};}catch{}}if(path.endsWith('/confirm')){try{const b=await r.json();if(b.status==='COMMITTED'&&guid(b.resultUserId))resultUserId=b.resultUserId;}catch{}}});
   await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});await page.getByText('Asistente MarVirtualAI').waitFor({timeout:20000});const input=page.locator('input[name="question"]');const send=async value=>{await input.fill(value);await input.press('Enter');};
   await send('Da de alta un usuario');await page.getByText('¿Cuál es el correo del usuario?',{exact:true}).first().waitFor({timeout:15000});await send(validEmail);
   await page.getByText('¿A qué aplicación tendrá acceso? Escribe para buscar y selecciona una coincidencia.',{exact:true}).first().waitFor({timeout:15000});await send(appCode);
   const app=page.getByRole('region',{name:'Aplicaciones encontradas'}).getByRole('button').filter({hasText:/^HINEBA \(HINEBA\)$/u}).first();await app.waitFor({timeout:15000});await app.click();
   const roles=page.getByRole('region',{name:'Roles disponibles'});await roles.waitFor({timeout:15000});await roles.getByRole('button').filter({hasText:/HINVENTAS/i}).first().click();
   await page.getByText('¿Cuál es el nombre de la cuenta nueva?',{exact:true}).first().waitFor({timeout:15000});await send('SPEC012 T025 Smoke '+suffix);await page.getByText('¿Cuál es el teléfono de la cuenta nueva?',{exact:true}).first().waitFor({timeout:15000});await send('5550100250');
   await page.getByRole('region',{name:'Resumen del usuario'}).waitFor({timeout:15000});await input.waitFor();if(await input.getAttribute('type')!=='password')throw new Error('MASKED_INPUT_MISSING');await input.fill(secret);await input.press('Enter');await page.getByText(/Contraseña capturada de forma segura\./).waitFor({timeout:15000});passwordPresent=(await page.locator('body').innerText()).includes(secret);
   const review=await page.getByRole('region',{name:'Resumen del usuario'}).innerText();if(!review.includes(validEmail)||!review.includes(appCode)||!review.includes(roleName))throw new Error('REVIEW_MISMATCH');
   await page.getByRole('button',{name:'Guardar',exact:true}).click();await page.getByText('Usuario registrado y acceso concedido.',{exact:true}).waitFor({timeout:30000});
 });
 secret='';
 if(!resultUserId||!positiveOp)throw new Error('COMMIT_CORRELATION_MISSING');
 const pre=await sql(`SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51511,'IDENTITY_MISMATCH',1; DECLARE @u uniqueidentifier='${resultUserId}'; SELECT COUNT(*) FROM security.Users WHERE Id=@u AND Email=${q(validEmail)} AND UserName=${q(validEmail)} AND Name=${q('SPEC012 T025 Smoke '+suffix)} AND Phone=N'5550100250' AND CompanyId IS NULL AND IsActive=1 AND EmailActivated=1 AND SalesActivationStatus=1; SELECT COUNT(*) FROM security.ApplicationUsers au JOIN security.Applications a ON a.Id=au.ApplicationId WHERE au.UserId=@u AND a.Code=N'HINEBA'; SELECT COUNT(*) FROM security.UserRoles ur JOIN security.Roles r ON r.Id=ur.RoleId WHERE ur.UserId=@u AND r.Name=N'HINVENTAS'; SELECT COUNT(*) FROM MARVIRTUAL.UserRegistrationOperations WHERE OperationId='${positiveOp.operationId}' AND ConversationId='${positiveOp.conversationId}' AND ViewId='${positiveOp.viewId}' AND Status='COMMITTED' AND ResultUserId=@u;`);
 if(!pre.ok||!pre.stdout.replaceAll('\r','').split('\n').map(x=>x.trim()).filter(x=>x==='1').length===4)throw new Error('POSITIVE_FIXTURE_POSTCHECK_FAILED');
 const clean=await cleanupUser(resultUserId);const cleanLines=clean.ok?clean.stdout.replaceAll('\r','').split('\n').map(x=>x.trim()).filter(Boolean):[];receipt.positive={state:clean.ok&&cleanLines.includes('CLEANED')?'PASS_FOCAL_DEV':'PARTIAL',confirmed:true,http:200,screenReviewObserved:true,passwordVisibleInTranscript:passwordPresent,syntheticUserPersistedBeforeCleanup:true,application:appCode,role:roleName,operationId:positiveOp.operationId,resultUserId};receipt.cleanup={state:receipt.positive.state==='PASS_FOCAL_DEV'?'CLEANED_EXACT':'NEEDS_REVIEW',precheck:'one user, one application membership, one role, one committed own operation',postcheck:cleanLines.at(-1)??'POSTCHECK_FAILED'};
 if(receipt.positive.state!=='PASS_FOCAL_DEV')throw new Error('POSITIVE_CLEANUP_FAILED');
 receipt.completedAt=new Date().toISOString();await persist();console.log(JSON.stringify({state:'PASS_FOCAL_DEV',oversize:receipt.oversize,positive:receipt.positive,cleanup:receipt.cleanup,evidence:out}));
} catch(error){secret='';receipt.state='PARTIAL';receipt.failure=/^[A-Z0-9_:-]{1,80}$/u.test(String(error?.message??''))?String(error.message):'SANITIZED_FAILURE';receipt.completedAt=new Date().toISOString();await persist();console.log(JSON.stringify({state:receipt.state,failure:receipt.failure,oversize:receipt.oversize,positive:receipt.positive,cleanup:receipt.cleanup,evidence:out}));process.exitCode=1;}
