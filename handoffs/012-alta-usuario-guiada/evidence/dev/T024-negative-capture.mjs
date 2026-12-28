import { mkdir, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocalQaCase } from '../../../../tools/faro-qa-runner/src/local-executor.mjs';

const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url)));
const out=resolve(root,'handoffs/012-alta-usuario-guiada/evidence/dev/T024-negative-capture-result.json');
const base='/api/RAG-MarVirtual/user-registration/v1';
const allowedEndpoints=[`POST ${base}/open`,`POST ${base}/capture`,`POST ${base}/roles`,`POST ${base}/cancel`];
const uuid=()=>randomUUID();
const safe={schemaVersion:1,caseId:'T024 / TP-012-05 + TP-012-06 + TP-012-10',startedAt:new Date().toISOString(),state:'RUNNING',cases:[],cleanup:[]};
let bearer='';
const guid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;

async function call(page,path,body){
  return page.evaluate(async ({path,body,bearer})=>{
    const response=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:bearer},body:JSON.stringify(body),cache:'no-store',redirect:'manual'});
    let json=null;try{json=await response.json()}catch{}
    return {status:response.status,body:json};
  },{path,body,bearer});
}
function action(snapshot){return {operationId:snapshot.operationId,conversationId:snapshot.conversationId,viewId:snapshot.viewId,revision:snapshot.revision};}
function validSnapshot(s){return s&&guid.test(s.operationId??'')&&guid.test(s.conversationId??'')&&guid.test(s.viewId??'')&&Number.isInteger(s.revision);}

await runLocalQaCase({alias:'A-CHAT',allowedEndpoints},async(page,session)=>{
  safe.session={authentication:session.authentication,loginStatus:session.loginStatus,authorization:session.authorization,formHttpStatus:session.formHttpStatus};
  page.on('request',request=>{
    if(!bearer&&request.url().startsWith('http://localhost:4200/api/')) bearer=request.headers()['authorization']??'';
  });
  await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});
  await page.getByText('Asistente MarVirtualAI').waitFor({timeout:20000});
  const getBearer=async()=>{
    const deadline=Date.now()+10000;
    while(!bearer&&Date.now()<deadline) await new Promise(r=>setTimeout(r,100));
    if(!/^Bearer\s+\S+$/u.test(bearer)) throw new Error('AUTH_BEARER_NOT_OBSERVED');
  };
  await getBearer();
  const runNegative=async({id,targetApplicationId,roleId,expectedHttp})=>{
    let snapshot=null;
    const result={id,expectedHttp,roleCaptureHttp:null,roleCaptureCode:null,roleRejected:false,cancelHttp:null,cancelState:null,cleanupVerified:false};
    const opened=await call(page,`${base}/open`,{creationRequestId:uuid()});
    result.openHttp=opened.status;
    if(opened.status!==200||!validSnapshot(opened.body)) throw new Error(`${id}_OPEN_INVALID`);
    snapshot=opened.body;
    const email=`spec012-t024-${uuid().replaceAll('-','')}@example.invalid`;
    const e=await call(page,`${base}/capture`,{...action(snapshot),field:'EMAIL',value:email});
    result.emailCaptureHttp=e.status;
    if(e.status!==200||!validSnapshot(e.body)) throw new Error(`${id}_EMAIL_CAPTURE_INVALID`);
    snapshot=e.body;
    const a=await call(page,`${base}/capture`,{...action(snapshot),field:'APPLICATION',value:targetApplicationId});
    result.applicationCaptureHttp=a.status;
    if(a.status!==200||!validSnapshot(a.body)||a.body.currentStep!=='ROLE') throw new Error(`${id}_APPLICATION_CAPTURE_INVALID`);
    snapshot=a.body;
    const invalid=await call(page,`${base}/capture`,{...action(snapshot),field:'ROLE',value:String(roleId)});
    result.roleCaptureHttp=invalid.status;
    result.roleCaptureCode=typeof invalid.body?.code==='string'?invalid.body.code:null;
    result.roleRejected=invalid.status===expectedHttp&&result.roleCaptureCode==='ROLE_NOT_ELIGIBLE';
    const cancelled=await call(page,`${base}/cancel`,action(snapshot));
    result.cancelHttp=cancelled.status;
    result.cancelState=cancelled.body?.status??null;
    result.cleanupVerified=cancelled.status===200&&result.cancelState==='CANCELLED'&&cancelled.body?.operationId===snapshot.operationId;
    safe.cases.push(result);
    safe.cleanup.push({caseId:id,operationId:snapshot.operationId,state:result.cleanupVerified?'CANCELLED_EXACT_OPERATION':'UNVERIFIED'});
    if(!result.roleRejected||!result.cleanupVerified) throw new Error(`${id}_RESULT_OR_CLEANUP_FAILED`);
  };
  await runNegative({id:'ROLE_FROM_OTHER_APPLICATION',targetApplicationId:'1F617ABD-04D7-F111-BF5B-000D3AFBE155',roleId:9,expectedHttp:404});
  await runNegative({id:'ROLE_WITHOUT_ACTIVE_SCREENS',targetApplicationId:'712F433E-F36B-1410-89C6-007ABD9C3A9B',roleId:2063,expectedHttp:404});
  safe.state='NEGATIVE_CAPTURE_CASES_COMPLETE';
});

await mkdir(resolve(root,'handoffs/012-alta-usuario-guiada/evidence/dev'),{recursive:true});
safe.completedAt=new Date().toISOString();
await writeFile(out,`${JSON.stringify(safe,null,2)}\n`,{flag:'wx'});
console.log(JSON.stringify({state:safe.state,evidence:out,cases:safe.cases.map(({id,roleCaptureHttp,roleCaptureCode,roleRejected,cancelHttp,cleanupVerified})=>({id,roleCaptureHttp,roleCaptureCode,roleRejected,cancelHttp,cleanupVerified}))}));
