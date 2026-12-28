import{mkdir,writeFile}from'node:fs/promises';import{resolve}from'node:path';import{fileURLToPath}from'node:url';import{runLocalQaCase}from'../../../../tools/faro-qa-runner/src/local-executor.mjs';
const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url))),output=resolve(root,'handoffs/012-alta-usuario-guiada/evidence/dev/T024-unauthorized-actor-probe-result.json'),base='/api/RAG-MarVirtual/user-registration/v1';
const evidence={schemaVersion:1,caseId:'T024 / TP-012-10 actor without Faro chat grant',startedAt:new Date().toISOString(),state:'RUNNING'};
try{await runLocalQaCase({alias:'A-SIN-CHAT',allowedEndpoints:[`POST ${base}/open`,`POST ${base}/cancel`],userRegistrationAuthorizationProbe:true},async(_page,session)=>{
 evidence.authentication=session.authentication;evidence.loginStatus=session.loginStatus;evidence.formHttpStatus=session.formHttpStatus;evidence.probe=session.userRegistrationAuthorizationProbeResult??null;
 const p=evidence.probe;
 if(session.authentication!=='AUTHENTICATED'||session.loginStatus!==200)evidence.state='BLOCKED_AUTHENTICATION';
 else if(p?.status===403)evidence.state='PASS_FOCAL_DEV';
 else if(p?.status===401)evidence.state='NOT_RUN_UNAUTHENTICATED_AT_API';
 else if(p?.status>=200&&p?.status<300&&p.cancelStatus===200&&p.cancelState==='CANCELLED'&&p.cancelSameOperation)evidence.state='FAIL_AUTHORIZATION_OPEN_ALLOWED';
 else if(p?.status>=200&&p?.status<300)evidence.state='PARTIAL_OPEN_ALLOWED_CANCEL_UNVERIFIED';
 else evidence.state='NOT_RUN_PROBE_UNVERIFIED';
});}catch(error){evidence.state='BLOCKED_SETUP';evidence.safeStage=error?.result?.stage??'QA_CASE_SETUP_FAILED';evidence.loginStatus=error?.result?.loginStatus??null;evidence.authentication=error?.result?.authentication??null;evidence.safeProbe=error?.result?.userRegistrationAuthorizationProbe??null;}
finally{evidence.completedAt=new Date().toISOString();await mkdir(resolve(root,'handoffs/012-alta-usuario-guiada/evidence/dev'),{recursive:true});await writeFile(output,`${JSON.stringify(evidence,null,2)}\n`,{flag:'wx'});console.log(JSON.stringify({state:evidence.state,loginStatus:evidence.loginStatus,authentication:evidence.authentication,probe:evidence.probe??evidence.safeProbe??null,evidence:output}));}
