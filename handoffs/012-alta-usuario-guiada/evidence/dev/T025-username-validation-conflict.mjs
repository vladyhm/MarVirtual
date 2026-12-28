import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url)));
const evidenceDir=resolve(root,'handoffs/012-alta-usuario-guiada/evidence/dev');
const out=resolve(evidenceDir,'T025-username-validation-conflict-result.json');
const api='/api/RAG-MarVirtual/user-registration/v1';
const allowedEndpoints=[`POST ${api}/open`,`POST ${api}/capture`,`POST ${api}/cancel`,`POST ${api}/status`];
const appId='1F617ABD-04D7-F111-BF5B-000D3AFBE155';
const suffix=randomUUID().replaceAll('-','').slice(0,16).toLowerCase();
const userId=randomUUID();
const targetEmail=`spec012-t025-conflict-${suffix}@example.invalid`;
const seedEmail=`spec012-t025-seed-${suffix}@example.invalid`;
const userName=targetEmail;
const fixtureName=`T025 conflict ${suffix}`;
const result={schemaVersion:1,caseId:'T025 / TP-012-03 runtime UserName length and collision',startedAt:new Date().toISOString(),state:'RUNNING',preflight:{database:'MarVirtualDb_Dev',principal:'marvirtual_dev',state:'PASS'},cases:[],cleanup:{fixtureUser:'NOT_CREATED',ownedOperations:[]}};
let bearer='';
const guid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
function action(s){return{operationId:s.operationId,conversationId:s.conversationId,viewId:s.viewId,revision:s.revision};}
function snapshot(s){return s&&guid.test(s.operationId??'')&&guid.test(s.conversationId??'')&&guid.test(s.viewId??'')&&Number.isInteger(s.revision);}
async function sql(text){const{password}=await readDatabaseCredential(new URL('../../../../.secrets/Credenciales.env',import.meta.url),'DB-DEV');const env={...process.env,SQLCMDPASSWORD:password};const r=spawnSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',text],{env,encoding:'utf8',windowsHide:true,timeout:45000,maxBuffer:1024*1024});env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;if(r.error||r.status!==0)return{ok:false,code:r.error?.code??'SQLCMD_FAILED',number:Number(`${r.stdout??''}\n${r.stderr??''}`.match(/Msg\s+(\d+)/i)?.[1]??0)||null};return{ok:true,stdout:String(r.stdout??'')};}
function scalar(stdout){return Number(String(stdout??'').split(/\r?\n/u).map(x=>x.trim()).find(x=>/^\d+$/u.test(x))??-1);}
async function call(page,path,body){return page.evaluate(async({path,body,bearer})=>{const response=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:bearer},body:JSON.stringify(body),cache:'no-store',redirect:'manual'});let json=null;try{json=await response.json()}catch{}return{status:response.status,body:json}}, {path,body,bearer});}
function quote(v){return `N'${String(v).replaceAll("'","''")}'`;}

await runLocalQaCase({alias:'A-CHAT',allowedEndpoints},async(page,session)=>{
 result.session={authentication:session.authentication,loginStatus:session.loginStatus};
 page.on('request',request=>{if(!bearer&&request.url().startsWith('http://localhost:4200/api/'))bearer=request.headers()['authorization']??'';});
 await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});await page.getByText('Asistente MarVirtualAI').waitFor({timeout:20000});
 const deadline=Date.now()+10000;while(!bearer&&Date.now()<deadline)await new Promise(r=>setTimeout(r,100));if(!/^Bearer\s+\S+$/u.test(bearer))throw new Error('AUTH_BEARER_NOT_OBSERVED');

 const open=async(label)=>{const r=await call(page,`${api}/open`,{creationRequestId:randomUUID()});if(r.status!==200||!snapshot(r.body))throw new Error(`${label}_OPEN_FAILED`);result.cleanup.ownedOperations.push({operationId:r.body.operationId,conversationId:r.body.conversationId,viewId:r.body.viewId,revision:r.body.revision,state:'PENDING'});return r.body;};
 const cancel=async(s,label)=>{const r=await call(page,`${api}/cancel`,action(s));const ok=r.status===200&&r.body?.status==='CANCELLED'&&r.body?.operationId===s.operationId;if(!ok)throw new Error(`${label}_CANCEL_FAILED`);const row=result.cleanup.ownedOperations.find(x=>x.operationId===s.operationId);if(row)row.state='CANCELLED_EXACT';return{http:r.status,state:r.body.status,exact:true};};
 const longEmail=`${'a'.repeat(90)}@example.invalid`;
 let op=await open('USERNAME_TOO_LONG');
 const long=await call(page,`${api}/capture`,{...action(op),field:'EMAIL',value:longEmail});
 const longExpected=long.status===400&&long.body?.code==='USERNAME_TOO_LONG';
 const longCancel=await cancel(op,'USERNAME_TOO_LONG');
 result.cases.push({id:'USERNAME_OVER_100',emailLength:longEmail.length,http:long.status,code:long.body?.code??null,rejectedWithoutTruncation:longExpected,cancel:longCancel});
 if(!longExpected)throw new Error('USERNAME_TOO_LONG_EXPECTED_REJECTION_MISMATCH');

 // A synthetic user with a distinct Email and the target value in UserName isolates only the unique UserName collision.
 const seedInsert=await sql(`SET NOCOUNT ON; SET XACT_ABORT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T025 SQL identity mismatch.',1;
 IF EXISTS(SELECT 1 FROM security.Users WHERE Id='${userId}' OR UserName=${quote(userName)} OR Email=${quote(seedEmail)} OR Email=${quote(targetEmail)}) THROW 51431,'T025 synthetic conflict fixture collision.',1;
 BEGIN TRANSACTION; INSERT security.Users(Id,UserName,Email,PasswordHash,PasswordSalt,IsActive,MustChangePass,CreatedAt,Name,Phone,CompanyId,SalesActivationStatus,EmailActivated,EmailActivatedAt,IsBlocked,IsDeleted)
 VALUES('${userId}',${quote(userName)},${quote(seedEmail)},0x01,0x01,1,0,SYSUTCDATETIME(),${quote(fixtureName)},N'5550100250',NULL,1,1,SYSUTCDATETIME(),0,0); IF @@ROWCOUNT<>1 THROW 51432,'T025 synthetic conflict fixture insert count mismatch.',1; COMMIT; SELECT COUNT(*) FROM security.Users WHERE Id='${userId}' AND UserName=${quote(userName)} AND Email=${quote(seedEmail)};`);
 if(!seedInsert.ok||scalar(seedInsert.stdout)!==1)throw new Error(`CONFLICT_FIXTURE_SETUP_${seedInsert.code??seedInsert.number??'MISMATCH'}`);
 result.cleanup.fixtureUser='CREATED_EXACT_SYNTHETIC_NO_ACCESS';
 op=await open('USERNAME_CONFLICT');
 const conflict=await call(page,`${api}/capture`,{...action(op),field:'EMAIL',value:targetEmail});
 const conflictExpected=conflict.status===409&&conflict.body?.code==='USERNAME_CONFLICT';
 const conflictCancel=await cancel(op,'USERNAME_CONFLICT');
 result.cases.push({id:'USERNAME_COLLISION_DIFFERENT_EMAIL',http:conflict.status,code:conflict.body?.code??null,rejectedWithoutOverwrite:conflictExpected,cancel:conflictCancel,seedEmailEqualsTarget:false});
 if(!conflictExpected)throw new Error('USERNAME_CONFLICT_EXPECTED_REJECTION_MISMATCH');
 const preserved=await sql(`SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T025 SQL identity mismatch.',1;
 SELECT COUNT(*) FROM security.Users WHERE Id='${userId}' AND UserName=${quote(userName)} AND Email=${quote(seedEmail)} AND Name=${quote(fixtureName)} AND CompanyId IS NULL AND IsActive=1 AND IsBlocked=0 AND IsDeleted=0;
 SELECT COUNT(*) FROM security.Users WHERE Email=${quote(targetEmail)};`);
 if(!preserved.ok)throw new Error(`CONFLICT_POSTCHECK_${preserved.code}`);
 const counts=String(preserved.stdout).split(/\r?\n/u).map(x=>x.trim()).filter(x=>/^\d+$/u.test(x)).map(Number);
 if(counts[0]!==1||counts[1]!==0)throw new Error('CONFLICT_POSTCHECK_MISMATCH');
 result.cases.at(-1).postcheck={seedPreserved:counts[0]===1,targetEmailUsers:counts[1]};
});

// Exact cleanup of the one account created by this script; no access relation was created.
if(result.cleanup.fixtureUser==='CREATED_EXACT_SYNTHETIC_NO_ACCESS'){
 const cleaned=await sql(`SET NOCOUNT ON; SET XACT_ABORT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T025 SQL identity mismatch.',1;
 BEGIN TRANSACTION; DELETE security.Users WHERE Id='${userId}' AND UserName=${quote(userName)} AND Email=${quote(seedEmail)} AND Name=${quote(fixtureName)} AND CompanyId IS NULL AND IsActive=1 AND IsBlocked=0 AND IsDeleted=0 AND PasswordHash=0x01 AND PasswordSalt=0x01;
 IF @@ROWCOUNT<>1 THROW 51433,'T025 exact synthetic fixture cleanup mismatch.',1; COMMIT;
 SELECT (SELECT COUNT(*) FROM security.Users WHERE Id='${userId}' OR UserName=${quote(userName)} OR Email=${quote(seedEmail)} OR Email=${quote(targetEmail)}) + (SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId='${userId}') + (SELECT COUNT(*) FROM security.UserRoles WHERE UserId='${userId}');`);
 if(!cleaned.ok||scalar(cleaned.stdout)!==0)throw new Error(`EXACT_FIXTURE_CLEANUP_${cleaned.code??cleaned.number??'POSTCHECK_MISMATCH'}`);
 result.cleanup.fixtureUser='CLEANED_EXACT_POSTCHECK_ZERO';
 result.cleanup.syntheticUserResiduals=0;
}

result.completedAt=new Date().toISOString();result.state='USERNAME_VALIDATION_AND_CONFLICT_COMPLETE';await mkdir(evidenceDir,{recursive:true});await writeFile(out,`${JSON.stringify(result,null,2)}\n`,{flag:'wx'});const digest=createHash('sha256').update(await readFile(out)).digest('hex').toUpperCase();console.log(JSON.stringify({state:result.state,cases:result.cases.map(x=>({id:x.id,http:x.http,code:x.code,passed:x.rejectedWithoutTruncation??x.rejectedWithoutOverwrite})),fixtureUser:result.cleanup.fixtureUser,syntheticUserResiduals:result.cleanup.syntheticUserResiduals??null,operationCount:result.cleanup.ownedOperations.length,evidence:out,sha256:digest}));
