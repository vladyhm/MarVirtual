import {readFile,writeFile} from 'node:fs/promises';import {resolve} from 'node:path';import {execFileSync} from 'node:child_process';import {readDatabaseCredential} from '../../../tools/faro-qa-runner/src/secret-reader.mjs';
const cases=[{file:process.argv[2],expectedMemberships:2,expectedUserRoles:2},{file:process.argv[3],expectedMemberships:2,expectedUserRoles:0},{file:process.argv[4],expectedMemberships:2,expectedUserRoles:1}];if(cases.some(x=>!x.file))throw new Error('THREE_FIXTURE_RECEIPTS_REQUIRED');
const cleanup=[];
for(const item of cases){const f=JSON.parse(await readFile(item.file,'utf8'));if(f.spec!=='SPEC015'||f.state!=='READY_FOR_TP015_01_02')throw new Error('FIXTURE_NOT_OWNED');
 const q=`SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51590,'DB_CONTEXT_MISMATCH',1;
 DECLARE @u1 UNIQUEIDENTIFIER='${f.userIdWithMembership}',@u2 UNIQUEIDENTIFIER='${f.userIdWithoutMembership}',@app UNIQUEIDENTIFIER='${f.applicationId}',@role INT=${f.roleId},@screen INT=${f.screenId};
 DECLARE @users int=(SELECT COUNT(*) FROM security.Users WHERE Id IN(@u1,@u2)),@memberships int=(SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId IN(@u1,@u2)),@userRoles int=(SELECT COUNT(*) FROM security.UserRoles WHERE UserId IN(@u1,@u2)),@roleScreens int=(SELECT COUNT(*) FROM security.RoleScreens WHERE RoleId=@role),@roles int=(SELECT COUNT(*) FROM security.Roles WHERE Id=@role),@screens int=(SELECT COUNT(*) FROM security.Screens WHERE Id=@screen);
 IF @users<>2 OR @memberships<>${item.expectedMemberships} OR @userRoles<>${item.expectedUserRoles} OR @roleScreens<>1 OR @roles<>1 OR @screens<>1 THROW 51680,'FIXTURE_COUNTS_UNEXPECTED',1;
 IF EXISTS(SELECT 1 FROM security.UserRoles WHERE (UserId IN(@u1,@u2) AND NOT(ApplicationId=@app AND RoleId=@role)) OR (RoleId=@role AND UserId NOT IN(@u1,@u2))) THROW 51681,'FIXTURE_EXTERNAL_ROLE_REFERENCE',1;
 IF EXISTS(SELECT 1 FROM security.ApplicationUsers WHERE UserId IN(@u1,@u2) AND ApplicationId<>@app) THROW 51682,'FIXTURE_EXTERNAL_MEMBERSHIP_REFERENCE',1;
 BEGIN TRY BEGIN TRANSACTION;
 DELETE security.UserRoles WHERE UserId IN(@u1,@u2) AND ApplicationId=@app AND RoleId=@role;
 DELETE security.ApplicationUsers WHERE UserId IN(@u1,@u2) AND ApplicationId=@app;
 DELETE security.RoleScreens WHERE RoleId=@role AND ScreenId=@screen;
 DELETE security.Screens WHERE Id=@screen AND ApplicationId=@app AND Code=N'S15_${f.marker}';
 DELETE security.Roles WHERE Id=@role AND ApplicationId=@app AND Name=N'SPEC015_${f.marker}';
 DELETE security.Users WHERE Id IN(@u1,@u2) AND UserName IN(N'qa015_${f.marker}',N'qa015b_${f.marker}') AND Email LIKE N'%${f.marker}@example.invalid';
 IF EXISTS(SELECT 1 FROM security.Users WHERE Id IN(@u1,@u2)) OR EXISTS(SELECT 1 FROM security.ApplicationUsers WHERE UserId IN(@u1,@u2)) OR EXISTS(SELECT 1 FROM security.UserRoles WHERE UserId IN(@u1,@u2)) OR EXISTS(SELECT 1 FROM security.Roles WHERE Id=@role) OR EXISTS(SELECT 1 FROM security.Screens WHERE Id=@screen) OR EXISTS(SELECT 1 FROM security.RoleScreens WHERE RoleId=@role) THROW 51683,'FIXTURE_CLEANUP_POSTCHECK_FAILED',1;
 COMMIT; SELECT N'CLEANUP|PASS'; END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK; THROW; END CATCH;`;
 const c=await readDatabaseCredential('./secrets/Credenciales.env','DB-DEV');const env={...process.env,SQLCMDPASSWORD:c.password};let out;try{out=execFileSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-h','-1','-Q',q],{env,encoding:'utf8',windowsHide:true,timeout:30000});}finally{env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;c.password='';}
 if(!out.includes('CLEANUP|PASS'))throw new Error('FIXTURE_CLEANUP_RECEIPT_MISSING');cleanup.push({marker:f.marker,state:'PASS',deleted:{users:2,memberships:item.expectedMemberships,userRoles:item.expectedUserRoles,roles:1,screens:1,roleScreens:1}});
}
const evidence={spec:'SPEC015',task:'T019',database:'MarVirtualDb_Dev',principal:'marvirtual_dev',state:'PASS',fixtures:cleanup,createdAt:new Date().toISOString()};const target=resolve('handoffs/015-ligue-usuario-rol/evidence',`T019-cleanup-${Date.now()}.json`);await writeFile(target,`${JSON.stringify(evidence,null,2)}\n`,{flag:'wx'});console.log(JSON.stringify({state:evidence.state,fixtures:cleanup,evidence:target}));
