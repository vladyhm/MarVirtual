import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const f=JSON.parse(await readFile(process.argv[2],'utf8'));
if(f.spec!=='SPEC015'||f.state!=='READY_FOR_TP015_01_02') throw new Error('FIXTURE_NOT_READY');
const userId=f.userIdWithoutMembership, screenId=f.screenId, marker=f.marker;
const sql=async text=>{const c=await readDatabaseCredential('./secrets/Credenciales.env','DB-DEV');const env={...process.env,SQLCMDPASSWORD:c.password};try{return execFileSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-h','-1','-Q',`SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51590,'DB_CONTEXT_MISMATCH',1; ${text}`],{env,encoding:'utf8',windowsHide:true,timeout:30000});}finally{env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;c.password='';}};
const base='/api/RAG-MarVirtual/user-role-link/v1', allowedEndpoints=['users/search','roles/search','status','save'].map(p=>`POST ${base}/${p}`);
const doSearch=async(page,kind,term)=>{
 await page.getByRole('button',{name:'Vincular usuario con rol'}).click();
 const input=page.locator('input[name="question"]');
 if(kind==='roles'){
  let userResponse=page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname===`${base}/users/search`);
  await input.fill(`spec015b_${marker}@example.invalid`); await page.getByRole('button',{name:'Buscar usuario'}).click();
  const found=await userResponse; const users=await found.json();
  if(found.status()!==200||users?.items?.length!==1||users.items[0]?.userId?.toLowerCase()!==userId.toLowerCase()) throw new Error('ROLE_SCREEN_USER_SETUP_FAILED');
  await page.locator('section[aria-label="Usuarios encontrados"] button').first().click();
 }
 const path=`${base}/${kind}/search`;
 const responsePromise=page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname===path);
 await input.fill(term); await page.getByRole('button',{name:kind==='users'?'Buscar usuario':'Buscar rol'}).click();
 const r=await responsePromise; if(r.status()!==200) throw new Error(`${kind.toUpperCase()}_SEARCH_HTTP_${r.status()}`);
 const b=await r.json(); if(!Array.isArray(b?.items)) throw new Error(`${kind.toUpperCase()}_SEARCH_SHAPE_INVALID`);
 await page.getByRole('button',{name:'Cancelar'}).click();
 await page.getByRole('button',{name:'Vincular usuario con rol'}).waitFor({state:'visible'});
 return b.items.length;
};
let blockedCount=null, rolesWithoutScreens=null, blockedRestored=false, screenRestored=false;
try{
 await sql(`UPDATE security.Users SET IsBlocked=1 WHERE Id='${userId}' AND IsBlocked=0; IF @@ROWCOUNT<>1 THROW 51620,'OWNED_USER_STATE_NOT_CHANGED',1;`);
 const session=await runLocalQaCase({alias:'A-CHAT',headless:true,allowedEndpoints},async(page,s)=>{
  if(s.authentication!=='AUTHENTICATED'||s.loginStatus!==200) throw new Error('A_CHAT_LOGIN_NOT_VERIFIED');
  await page.waitForURL(/administracion-accesos/u,{timeout:20000});
  const users=await doSearch(page,'users',`spec015b_${marker}@example.invalid`);
  return {loginStatus:s.loginStatus,authentication:s.authentication,blockedUserSearchResults:users};
 });
 blockedCount=session.blockedUserSearchResults;
}finally{await sql(`UPDATE security.Users SET IsBlocked=0 WHERE Id='${userId}' AND UserName=N'qa015b_${marker}';`); blockedRestored=true;}
if(blockedCount!==0||!blockedRestored) throw new Error('INELIGIBLE_USER_SEARCH_EXPECTATION_FAILED');
try{
 await sql(`UPDATE security.Screens SET IsActive=0 WHERE Id=${screenId} AND IsActive=1; IF @@ROWCOUNT<>1 THROW 51621,'OWNED_SCREEN_STATE_NOT_CHANGED',1;`);
 const session=await runLocalQaCase({alias:'A-CHAT',headless:true,allowedEndpoints},async(page,s)=>{
  if(s.authentication!=='AUTHENTICATED'||s.loginStatus!==200) throw new Error('A_CHAT_LOGIN_NOT_VERIFIED');
  await page.waitForURL(/administracion-accesos/u,{timeout:20000});
  const roles=await doSearch(page,'roles',f.roleName);
  return {rolesWithoutActiveScreens:roles};
 });
 rolesWithoutScreens=session.rolesWithoutActiveScreens;
}finally{await sql(`UPDATE security.Screens SET IsActive=1 WHERE Id=${screenId} AND Code=N'S15_${marker}';`); screenRestored=true;}
if(rolesWithoutScreens!==0||!screenRestored) throw new Error('INELIGIBLE_ROLE_SEARCH_EXPECTATION_FAILED');
const evidence={spec:'SPEC015',task:'T018',fixture:marker,state:'PASS',cases:[{case:'TP-015-04 blocked account excluded from search',http:200,resultCount:blockedCount,ownedStateRestored:blockedRestored},{case:'TP-015-06 role excluded when its only screen is inactive',http:200,resultCount:rolesWithoutScreens,ownedStateRestored:screenRestored}],createdAt:new Date().toISOString()};
const target=resolve('handoffs/015-ligue-usuario-rol/evidence',`T018-eligibility-${marker}.json`); await writeFile(target,`${JSON.stringify(evidence,null,2)}\n`,{flag:'wx'});
console.log(JSON.stringify({state:evidence.state,cases:evidence.cases,evidence:target}));
