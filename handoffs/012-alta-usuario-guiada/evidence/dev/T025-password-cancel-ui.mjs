import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url)));
const evidenceDir=resolve(root,'handoffs/012-alta-usuario-guiada/evidence/dev');
const out=resolve(evidenceDir,'T025-password-cancel-ui-result.json');
const api='/api/RAG-MarVirtual/user-registration/v1';
const allowedEndpoints=[
  `POST ${api}/open`,`POST ${api}/capture`,`POST ${api}/roles`,`POST ${api}/view`,`POST ${api}/cancel`,`POST ${api}/status`,
  'POST /api/RAG-MarVirtual/application-selector/v1/search',
];
const appId='1F617ABD-04D7-F111-BF5B-000D3AFBE155';
const suffix=randomUUID().replaceAll('-','').slice(0,18).toLowerCase();
const email=`spec012-t025-secret-${suffix}@example.invalid`;
let transientPassword=`${randomBytes(24).toString('base64url')}aA1!`;
let operation=null,cancelResponse=null,confirmRequestSeen=false,chatRequestSeen=false,otherPostCount=0;
const safe={schemaVersion:1,caseId:'T025 / TP-012-13 protección de credencial con cancelación',startedAt:new Date().toISOString(),state:'RUNNING',preflight:{database:'MarVirtualDb_Dev',principal:'marvirtual_dev',state:'PASS'},secretHandling:{generatedInMemory:true,storedInEvidence:false,printed:false},cleanup:{state:'NOT_STARTED'}};
async function sql(text){const{password}=await readDatabaseCredential(new URL('../../../../.secrets/Credenciales.env',import.meta.url),'DB-DEV');const env={...process.env,SQLCMDPASSWORD:password};const r=spawnSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',text],{env,encoding:'utf8',windowsHide:true,timeout:45000,maxBuffer:1024*1024});env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;if(r.error||r.status!==0)return{ok:false,code:r.error?.code??'SQLCMD_FAILED'};return{ok:true,stdout:String(r.stdout??'')};}
const quote=v=>`N'${String(v).replaceAll("'","''")}'`;
function guid(x){return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(x??'');}
async function persist(){await mkdir(evidenceDir,{recursive:true});await writeFile(out,`${JSON.stringify(safe,null,2)}\n`,{flag:'w'});}
await runLocalQaCase({alias:'A-CHAT',allowedEndpoints},async(page,session)=>{
 safe.session={authentication:session.authentication,loginStatus:session.loginStatus};
 page.on('request',request=>{const url=request.url().toLowerCase();if(url.includes('/user-registration/v1/confirm'))confirmRequestSeen=true;if(url.includes('/rag-marvirtual/chat'))chatRequestSeen=true;if(request.method()==='POST'&&url.includes('/api/')&&!url.includes('/user-registration/v1/')&&!url.includes('/application-selector/v1/'))otherPostCount++;});
 page.on('response',async response=>{if(response.url().toLowerCase().includes('/user-registration/v1/open')){try{const body=await response.json();if(guid(body?.operationId)&&guid(body?.conversationId)&&guid(body?.viewId)&&Number.isInteger(body?.revision)){operation={operationId:body.operationId,conversationId:body.conversationId,viewId:body.viewId,revision:body.revision};safe.operation={...operation,status:'PENDING',stage:'EMAIL'};await persist();}}catch{}}if(response.url().toLowerCase().includes('/user-registration/v1/cancel')){try{const body=await response.json();cancelResponse={status:response.status(),state:body?.status??null,operationId:body?.operationId??null};}catch{cancelResponse={status:response.status(),state:null,operationId:null};}}});
 await persist();
 let phase='open-admin';
 try {
 await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});await page.getByText('Asistente MarVirtualAI').waitFor({timeout:20000});
 const input=page.locator('input[name="question"]');
 async function send(value){await input.fill(value);await input.press('Enter');}
 phase='open-user-registration';await send('Da de alta un usuario');await page.getByText('¿Cuál es el correo del usuario?',{exact:true}).first().waitFor({timeout:15000});
 await send(email);await page.getByText('¿A qué aplicación tendrá acceso? Escribe para buscar y selecciona una coincidencia.',{exact:true}).first().waitFor({timeout:15000});
 await send('HINEBA');
 const appButton=page.getByRole('region',{name:'Aplicaciones encontradas'}).getByRole('button').filter({hasText:/^HINEBA \(HINEBA\)$/u}).first();await appButton.waitFor({timeout:15000});await appButton.click();
 const rolesRegion=page.getByRole('region',{name:'Roles disponibles'});await rolesRegion.waitFor({timeout:15000});const roleButton=rolesRegion.getByRole('button').first();await roleButton.waitFor({timeout:10000});const roleName=(await roleButton.innerText()).split('\n')[0].trim();await roleButton.click();
 phase='capture-profile';await page.getByText('¿Cuál es el nombre de la cuenta nueva?',{exact:true}).first().waitFor({timeout:15000});await send(`T025 Secret ${suffix}`);
 await page.getByText('¿Cuál es el teléfono de la cuenta nueva?',{exact:true}).first().waitFor({timeout:15000});await send('5550100250');
 await page.getByRole('region',{name:'Resumen del usuario'}).waitFor({timeout:15000});
 if(!operation)throw new Error('OPEN_CORRELATION_NOT_CAPTURED');safe.operation={...operation,status:'PENDING_BEFORE_PASSWORD',stage:'REVIEW'};await persist();
 await input.waitFor({timeout:10000});const inputType=await input.getAttribute('type');if(inputType!=='password')throw new Error('PASSWORD_INPUT_NOT_MASKED');
 phase='capture-password';const otherPostBefore=otherPostCount;await input.fill(transientPassword);await input.press('Enter');await page.getByText('Contraseña capturada de forma segura. Revisa el resumen antes de Guardar.',{exact:true}).first().waitFor({timeout:15000});
 const visibleText=await page.locator('body').innerText();
 const transcriptText=(await page.locator('.ai-msg').allInnerTexts()).join('\n');
 const secretAbsentFromTranscript=!visibleText.includes(transientPassword)&&!transcriptText.includes(transientPassword);
 const inputCleared=(await input.inputValue())==='';
 safe.passwordDisclosure={composerType:inputType,acknowledgementVisible:true,secretAbsentFromVisibleTranscript:secretAbsentFromTranscript,inputCleared,confirmRequestsBeforeCancel:confirmRequestSeen?1:0,chatApiPostsDuringPasswordCapture:otherPostCount-otherPostBefore,syntheticEmailUsed:true,secretStoredInEvidence:false};
 if(!secretAbsentFromTranscript||!inputCleared||confirmRequestSeen)throw new Error('PASSWORD_DISCLOSURE_GUARD_FAILED');
 safe.operation={...operation,status:'PENDING_BEFORE_CANCEL',stage:'REVIEW'};await persist();
 phase='cancel-review';await page.getByRole('button',{name:'Cancelar'}).click();await page.getByText('Se canceló el alta del usuario.',{exact:true}).first().waitFor({timeout:15000});
 safe.cleanup={state:'CANCELLED_UI',cancelHttp:cancelResponse?.status??null,cancelState:cancelResponse?.state??null,sameOperation:cancelResponse?.operationId?.toLowerCase()===operation.operationId.toLowerCase()};
 if(safe.cleanup.cancelHttp!==200||safe.cleanup.cancelState!=='CANCELLED'||!safe.cleanup.sameOperation)throw new Error('PASSWORD_CASE_CANCEL_NOT_EXACT');
 } catch(error) {
  safe.state='PARTIAL';safe.failureStage=phase;safe.failureCode=String(error?.message??'UNKNOWN').match(/^[A-Z0-9_-]{1,64}$/u)?.[0]??'HARNESS_STEP_FAILED';
  if(operation&&safe.cleanup.state==='NOT_STARTED'){
   try{const cancelButton=page.getByRole('button',{name:'Cancelar'});if(await cancelButton.isVisible()){await cancelButton.click();await page.getByText('Se canceló el alta del usuario.',{exact:true}).first().waitFor({timeout:10000});safe.cleanup={state:'RECOVERED_BY_EXACT_UI_CANCEL',cancelHttp:cancelResponse?.status??null,cancelState:cancelResponse?.state??null,sameOperation:cancelResponse?.operationId?.toLowerCase()===operation.operationId.toLowerCase()};}}catch{safe.cleanup={state:'CANCEL_RECOVERY_UNVERIFIED'};}
  }
 }
});

transientPassword='';
if(operation){const sqlPost=await sql(`SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T025 SQL identity mismatch.',1;
 SELECT Status,CurrentStep,CASE WHEN ResultUserId IS NULL THEN 0 ELSE 1 END,CASE WHEN Email IS NULL THEN 0 ELSE 1 END FROM MARVIRTUAL.UserRegistrationOperations WHERE OperationId='${operation.operationId}' AND ConversationId='${operation.conversationId}' AND ViewId='${operation.viewId}';
 SELECT COUNT(*) FROM security.Users WHERE Email=${quote(email)} OR UserName=${quote(email)};
 SELECT COUNT(*) FROM security.ApplicationUsers au JOIN security.Users u ON u.Id=au.UserId WHERE u.Email=${quote(email)};
 SELECT COUNT(*) FROM security.UserRoles ur JOIN security.Users u ON u.Id=ur.UserId WHERE u.Email=${quote(email)};`);
 if(!sqlPost.ok)throw new Error(`POSTCHECK_${sqlPost.code}`);
 const rows=String(sqlPost.stdout).split(/\r?\n/u).map(x=>x.trim()).filter(Boolean);const stateRow=rows.find(x=>/^CANCELLED\|/u.test(x))?.split('|')??[];const nums=rows.filter(x=>/^\d+$/u.test(x)).map(Number);
 const zeroRows=nums.length===3&&nums.every(x=>x===0);safe.cleanup={...safe.cleanup,sqlOperationStatus:stateRow[0]??null,sqlOperationStage:stateRow[1]??null,hasResultUser:stateRow[2]==='1',retainedEmail:stateRow[3]==='1',syntheticUsers:nums[0]??null,applicationMemberships:nums[1]??null,userRoles:nums[2]??null,postcheckPass:stateRow[0]==='CANCELLED'&&stateRow[2]==='0'&&zeroRows};
 if(!safe.cleanup.postcheckPass)throw new Error('PASSWORD_CASE_SQL_POSTCHECK_FAILED');
}
 safe.completedAt=new Date().toISOString();if(safe.state==='RUNNING')safe.state='PASSWORD_MASK_AND_CANCEL_COMPLETE';await persist();const digest=createHash('sha256').update(await readFile(out)).digest('hex').toUpperCase();console.log(JSON.stringify({state:safe.state,passwordDisclosure:safe.passwordDisclosure??null,cleanup:safe.cleanup,evidence:out,sha256:digest}));
