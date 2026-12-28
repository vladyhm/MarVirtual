import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const marker = randomUUID().replaceAll('-', '').toUpperCase();
const userInactive = randomUUID();
const userInconsistent = randomUUID();
let appId;
let roleId;
let screenId;

const sql = async (body) => {
  const c = await readDatabaseCredential('./secrets/Credenciales.env', 'DB-DEV');
  const env = { ...process.env, SQLCMDPASSWORD: c.password };
  try {
    return execFileSync('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-h','-1','-Q', `SET NOCOUNT ON; SET XACT_ABORT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51590,'DB_CONTEXT_MISMATCH',1; ${body}`], { env, encoding:'utf8', windowsHide:true, timeout:30000 });
  } finally { env.SQLCMDPASSWORD=''; delete env.SQLCMDPASSWORD; c.password=''; }
};

const setup = await sql(`DECLARE @m NVARCHAR(32)=N'${marker}',@u0 UNIQUEIDENTIFIER='${userInactive}',@u1 UNIQUEIDENTIFIER='${userInconsistent}',@a UNIQUEIDENTIFIER,@r INT,@s INT,@now DATETIME2=SYSUTCDATETIME(); IF EXISTS(SELECT 1 FROM security.Applications WHERE Code=N'Q15M_'+@m) OR EXISTS(SELECT 1 FROM security.Users WHERE UserName LIKE N'qa15m_'+@m+N'_%') THROW 51650,'FIXTURE_MARKER_COLLISION',1; BEGIN TRY BEGIN TRANSACTION; INSERT security.Applications(Code,Name,IsActive) VALUES(N'Q15M_'+@m,N'QA SPEC015 membership '+@m,1); SELECT @a=Id FROM security.Applications WHERE Code=N'Q15M_'+@m; INSERT security.Users(Id,UserName,Email,PasswordHash,PasswordSalt,IsActive,MustChangePass,CreatedAt,Name,Phone,CompanyId,SalesActivationStatus,EmailActivated,EmailActivatedAt,SalesActivatedAt,IsBlocked,IsDeleted) VALUES(@u0,N'qa15m_'+@m+N'_inactive',N'm0_'+@m+N'@example.invalid',CRYPT_GEN_RANDOM(64),CRYPT_GEN_RANDOM(32),1,1,@now,N'QA inactive member '+@m,N'5550000151',NULL,1,1,@now,@now,0,0),(@u1,N'qa15m_'+@m+N'_inconsistent',N'm1_'+@m+N'@example.invalid',CRYPT_GEN_RANDOM(64),CRYPT_GEN_RANDOM(32),1,1,@now,N'QA inconsistent member '+@m,N'5550000152',NULL,1,1,@now,@now,0,0); INSERT security.Roles(Name,Description,ApplicationId) VALUES(N'SPEC015M_'+@m,N'QA membership integrity '+@m,@a); SET @r=CONVERT(INT,SCOPE_IDENTITY()); INSERT security.Screens(ApplicationId,Code,Route,Title,IsActive,SortOrder,CreatedAt) VALUES(@a,N'S15M_'+@m,N'/qa/spec015/membership/'+@m,N'QA active membership screen',1,NULL,@now); SET @s=CONVERT(INT,SCOPE_IDENTITY()); INSERT security.RoleScreens(RoleId,ScreenId,GrantedAt) VALUES(@r,@s,@now); INSERT security.ApplicationUsers(ApplicationId,UserId,IsActive,JoinedAt) VALUES(@a,@u0,0,@now); INSERT security.UserRoles(UserId,RoleId,AssignedAt,ApplicationId) VALUES(@u1,@r,@now,@a); COMMIT; SELECT CONCAT(N'FIXTURE|',CONVERT(NVARCHAR(36),@a),N'|',@r,N'|',@s); END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK; THROW; END CATCH;`);
const fixtureLine = setup.split(/\r?\n/u).map(x=>x.trim()).find(x=>x.startsWith('FIXTURE|'));
if (!fixtureLine) throw new Error('FIXTURE_RECEIPT_MISSING');
[, appId, roleId, screenId] = fixtureLine.split('|'); roleId=Number(roleId); screenId=Number(screenId);

let result;
try {
  const base='/api/RAG-MarVirtual/user-role-link/v1';
  result=await runLocalQaCase({alias:'A-CHAT',headless:true,allowedEndpoints:['users/search','roles/search','status','save'].map(p=>`POST ${base}/${p}`)},async(page,s)=>{
    if(s.loginStatus!==200||s.authentication!=='AUTHENTICATED')throw new Error('A_CHAT_LOGIN_NOT_VERIFIED');
    await page.waitForURL(/administracion-accesos/u,{timeout:20000});
    return await page.locator('app-access-admin-page').evaluate(async(el,args)=>{
      const api=window.ng?.getComponent(el)?.userRoleLinkApi;if(!api)return{available:false};
      const attempt=async(method,userId)=>{try{const v=await api[method](userId,args.roleId);return{status:200,state:v.state,membershipState:v.membershipState};}catch(e){return{status:Number.isInteger(e?.status)?e.status:null,code:typeof e?.error?.code==='string'?e.error.code:'UNKNOWN'};}};
      const events=[];const original=window.fetch;window.fetch=async(...a)=>{const r=await original(...a);try{const u=new URL(typeof a[0]==='string'?a[0]:a[0].url,location.href);if(u.pathname.startsWith(args.base))events.push({route:u.pathname.split('/').at(-1),status:r.status});}catch{}return r;};
      try{return{available:true,loginStatus:args.loginStatus,inactive:{status:await attempt('status',args.userInactive),save:await attempt('save',args.userInactive)},inconsistent:{status:await attempt('status',args.userInconsistent),save:await attempt('save',args.userInconsistent)},events};}finally{window.fetch=original;}
    },{roleId,userInactive,userInconsistent,base,loginStatus:s.loginStatus});
  });
  if(!result.available)throw new Error('ANGULAR_SERVICE_HOOK_UNAVAILABLE');
  const expected=(x,code)=>x?.status===409&&x?.code===code;
  if(result.inactive?.status?.status!==200||result.inactive.status.state!=='MISSING'||result.inactive.status.membershipState!=='INACTIVE'||!expected(result.inactive?.save,'MEMBERSHIP_INACTIVE')||result.inconsistent?.status?.status!==200||result.inconsistent.status.state!=='INTEGRITY_CONFLICT'||result.inconsistent.status.membershipState!=='MISSING'||!expected(result.inconsistent?.save,'INTEGRITY_CONFLICT')){console.log(JSON.stringify({state:'OBSERVED_MISMATCH',marker,results:result}));throw new Error('NEGATIVE_CASE_RESULT_MISMATCH');}
  const post=await sql(`DECLARE @a UNIQUEIDENTIFIER='${appId}',@u0 UNIQUEIDENTIFIER='${userInactive}',@u1 UNIQUEIDENTIFIER='${userInconsistent}',@r INT=${roleId}; IF (SELECT COUNT(*) FROM security.ApplicationUsers WHERE ApplicationId=@a AND UserId=@u0 AND IsActive=0)<>1 OR EXISTS(SELECT 1 FROM security.UserRoles WHERE ApplicationId=@a AND UserId=@u0) OR (SELECT COUNT(*) FROM security.UserRoles WHERE ApplicationId=@a AND UserId=@u1 AND RoleId=@r)<>1 OR EXISTS(SELECT 1 FROM security.ApplicationUsers WHERE ApplicationId=@a AND UserId=@u1) THROW 51651,'NEGATIVE_POSTCHECK_FAILED',1; SELECT N'POSTCHECK|PASS';`);
  if(!post.includes('POSTCHECK|PASS'))throw new Error('POSTCHECK_MISSING');
  result={spec:'SPEC015',task:'T021',state:'PASS',case:'TP-015-08/09 inactive membership and inconsistent existing UserRole rejected without repair',marker,applicationId:appId,roleId,screenId,loginStatus:200,results:result,postcheck:{inactiveMembershipRemains:1,inactiveUserRoles:0,inconsistentUserRoleRemains:1,inconsistentMembershipRemainsAbsent:true},recordedAt:new Date().toISOString()};
} finally {
  if(appId){
    await sql(`DECLARE @a UNIQUEIDENTIFIER='${appId}',@u0 UNIQUEIDENTIFIER='${userInactive}',@u1 UNIQUEIDENTIFIER='${userInconsistent}',@r INT=${roleId},@s INT=${screenId}; IF NOT EXISTS(SELECT 1 FROM security.Applications WHERE Id=@a AND Code=N'Q15M_${marker}') OR (SELECT COUNT(*) FROM security.Users WHERE Id IN(@u0,@u1) AND UserName LIKE N'qa15m_${marker}_%')<>2 THROW 51652,'CLEANUP_BASELINE_MISMATCH',1; BEGIN TRY BEGIN TRANSACTION; DELETE security.UserRoles WHERE ApplicationId=@a AND UserId=@u1 AND RoleId=@r; DELETE security.ApplicationUsers WHERE ApplicationId=@a AND UserId=@u0 AND IsActive=0; DELETE security.RoleScreens WHERE RoleId=@r AND ScreenId=@s; DELETE security.Screens WHERE Id=@s AND ApplicationId=@a AND Code=N'S15M_${marker}'; DELETE security.Roles WHERE Id=@r AND ApplicationId=@a AND Name=N'SPEC015M_${marker}'; DELETE security.Applications WHERE Id=@a AND Code=N'Q15M_${marker}'; DELETE security.Users WHERE Id IN(@u0,@u1) AND UserName LIKE N'qa15m_${marker}_%'; IF EXISTS(SELECT 1 FROM security.Applications WHERE Id=@a) OR EXISTS(SELECT 1 FROM security.Users WHERE Id IN(@u0,@u1)) OR EXISTS(SELECT 1 FROM security.Roles WHERE Id=@r) OR EXISTS(SELECT 1 FROM security.Screens WHERE Id=@s) OR EXISTS(SELECT 1 FROM security.RoleScreens WHERE RoleId=@r) OR EXISTS(SELECT 1 FROM security.ApplicationUsers WHERE UserId IN(@u0,@u1)) OR EXISTS(SELECT 1 FROM security.UserRoles WHERE UserId IN(@u0,@u1)) THROW 51653,'CLEANUP_POSTCHECK_FAILED',1; COMMIT; SELECT N'CLEANUP|PASS'; END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK; THROW; END CATCH;`);
  }
}

if(result?.state==='PASS'){
  const target=resolve('handoffs/015-ligue-usuario-rol/evidence',`T021-inactive-membership-integrity-${marker}.json`);
  await writeFile(target,`${JSON.stringify({...result,cleanup:{state:'PASS',exactIdsAndMarker:true,postcheck:'zero rows'}},null,2)}\n`,{flag:'wx'});
  console.log(JSON.stringify({state:result.state,marker,results:result.results,evidence:target,cleanup:'PASS'}));
}
