import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const fixture = JSON.parse(await readFile(process.argv[2], 'utf8'));
if (fixture.spec !== 'SPEC015' || fixture.task !== 'T021' || fixture.state !== 'READY_FOR_INACTIVE_APP_CASE') throw new Error('INACTIVE_APP_FIXTURE_NOT_OWNED');
const base = '/api/RAG-MarVirtual/user-role-link/v1';
const paths = ['users/search','roles/search','status','save'];
const observed = { spec:'SPEC015', task:'T021', state:'PASS', case:'TP-015-05 inactive application excluded and rejected server-side', fixture:fixture.marker, recordedAt:new Date().toISOString() };
await runLocalQaCase({ alias:'A-CHAT', headless:true, allowedEndpoints:paths.map(p=>`POST ${base}/${p}`) }, async (page, session) => {
  if (session.authentication !== 'AUTHENTICATED' || session.loginStatus !== 200) throw new Error('A_CHAT_LOGIN_NOT_VERIFIED');
  await page.waitForURL(/administracion-accesos/u,{timeout:20000});
  const responses=[];
  page.on('response',r=>{if(r.request().method()==='POST'&&new URL(r.url()).pathname.startsWith(base))responses.push({path:new URL(r.url()).pathname.split('/').at(-1),status:r.status()});});
  const pageRoot=page.locator('app-access-admin-page');
  const results=await pageRoot.evaluate(async(el,args)=>{
    const api=window.ng?.getComponent(el)?.userRoleLinkApi;if(!api)return{available:false};
    const userItems=await api.userById(args.userId);
    const roleItems=await api.roleById(args.roleId);
    const capture=async(action)=>{try{const value=await api[action](args.userId,args.roleId);return{status:200,state:value.state};}catch(e){return{status:Number.isInteger(e?.status)?e.status:null,code:typeof e?.error?.code==='string'?e.error.code:'UNKNOWN'};}};
    return{available:true,userCount:userItems.length,roleCount:roleItems.length,userIdMatch:userItems.length===1&&userItems[0].userId.toLowerCase()===args.userId.toLowerCase(),status:await capture('status'),save:await capture('save')};
  },{userId:fixture.userId,roleId:fixture.roleId});
  if(!results.available||results.userCount!==1||!results.userIdMatch||results.roleCount!==0)throw new Error('INACTIVE_APP_CATALOG_FILTER_FAILED');
  if(results.status.status!==404||results.status.code!=='ENTITY_NOT_ELIGIBLE'||results.save.status!==404||results.save.code!=='ENTITY_NOT_ELIGIBLE')throw new Error('INACTIVE_APP_SERVER_REJECTION_FAILED');
  observed.loginStatus=session.loginStatus;
  observed.authentication=session.authentication;
  observed.results=results;
  observed.http=responses;
});
const query=`SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51590,'DB_CONTEXT_MISMATCH',1; DECLARE @app UNIQUEIDENTIFIER='${fixture.applicationId}',@user UNIQUEIDENTIFIER='${fixture.userId}',@role INT=${fixture.roleId}; IF NOT EXISTS(SELECT 1 FROM security.Applications WHERE Id=@app AND IsActive=0) THROW 51610,'INACTIVE_APPLICATION_STATE_CHANGED',1; IF (SELECT COUNT(*) FROM security.ApplicationUsers WHERE ApplicationId=@app AND UserId=@user)<>0 OR (SELECT COUNT(*) FROM security.UserRoles WHERE ApplicationId=@app AND UserId=@user)<>0 THROW 51611,'INACTIVE_APP_CASE_CREATED_ACCESS',1; SELECT N'POSTCHECK|PASS';`;
const credential=await readDatabaseCredential('./secrets/Credenciales.env','DB-DEV');const env={...process.env,SQLCMDPASSWORD:credential.password};let output;
try{output=execFileSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-h','-1','-Q',query],{env,encoding:'utf8',windowsHide:true,timeout:30000});}
finally{env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;credential.password='';}
if(!output.includes('POSTCHECK|PASS'))throw new Error('INACTIVE_APP_POSTCHECK_NOT_CONFIRMED');
observed.postcheck={applicationStillInactive:true,applicationMemberships:0,userRoles:0};
const target=resolve('handoffs/015-ligue-usuario-rol/evidence',`T021-inactive-app-${fixture.marker}.json`);
await writeFile(target,`${JSON.stringify(observed,null,2)}\n`,{flag:'wx'});
console.log(JSON.stringify({state:observed.state,rolesReturned:observed.results.roleCount,statusHttp:observed.results.status.status,saveHttp:observed.results.save.status,postcheck:observed.postcheck,evidence:target}));
