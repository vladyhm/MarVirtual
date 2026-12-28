import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const marker=process.argv[2];
if(!/^[A-F0-9]{32}$/u.test(marker??''))throw new Error('FIXTURE_MARKER_REQUIRED');
const fixture=JSON.parse(await readFile(resolve('handoffs/015-ligue-usuario-rol/evidence',`T020-login-fixture-${marker}.json`),'utf8'));
if(fixture.spec!=='SPEC015'||fixture.task!=='T020'||fixture.state!=='READY_FOR_ASSIGNMENT_AND_LOGIN'||fixture.marker!==marker)throw new Error('FIXTURE_OWNERSHIP_REQUIRED');
const q=`SET NOCOUNT ON; SET XACT_ABORT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51590,'DB_CONTEXT_MISMATCH',1; DECLARE @u UNIQUEIDENTIFIER='${fixture.userId}',@app UNIQUEIDENTIFIER='${fixture.applicationId}',@refresh INT=0,@roles INT=0,@memberships INT=0,@users INT=0; BEGIN TRY BEGIN TRANSACTION; DELETE FROM security.RefreshTokens WHERE UserId=@u AND ApplicationId=@app; SET @refresh=@@ROWCOUNT; DELETE FROM security.UserRoles WHERE UserId=@u AND ApplicationId=@app AND RoleId=${fixture.roleId}; SET @roles=@@ROWCOUNT; DELETE FROM security.ApplicationUsers WHERE UserId=@u AND ApplicationId=@app; SET @memberships=@@ROWCOUNT; DELETE FROM security.Users WHERE Id=@u AND UserName=N'${fixture.userName}' AND Email=N'${fixture.email}'; SET @users=@@ROWCOUNT; IF EXISTS(SELECT 1 FROM security.Users WHERE Id=@u OR UserName=N'${fixture.userName}' OR Email=N'${fixture.email}') OR EXISTS(SELECT 1 FROM security.ApplicationUsers WHERE UserId=@u) OR EXISTS(SELECT 1 FROM security.UserRoles WHERE UserId=@u) OR EXISTS(SELECT 1 FROM security.RefreshTokens WHERE UserId=@u) THROW 51604,'FIXTURE_CLEANUP_POSTCHECK_FAILED',1; COMMIT; SELECT CONCAT(N'CLEAN|',@refresh,N'|',@roles,N'|',@memberships,N'|',@users,N'|0'); END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK; THROW; END CATCH;`;
const c=await readDatabaseCredential('./secrets/Credenciales.env','DB-DEV');const env={...process.env,SQLCMDPASSWORD:c.password};let output;
try{output=execFileSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-s','|','-h','-1','-Q',q],{env,encoding:'utf8',windowsHide:true,timeout:30000});}finally{env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;c.password='';}
const line=output.split(/\r?\n/u).map(x=>x.trim()).find(x=>x.startsWith('CLEAN|'));
if(!line)throw new Error('CLEANUP_RECEIPT_MISSING');
const [refreshTokensDeleted,userRolesDeleted,membershipsDeleted,usersDeleted,residueCount]=line.split('|').slice(1).map(Number);
if(residueCount!==0||usersDeleted!==1)throw new Error('CLEANUP_POSTCHECK_FAILED');
const evidence={spec:'SPEC015',task:'T020',state:'PASS',database:'MarVirtualDb_Dev',principal:'marvirtual_dev',fixtureMarker:marker,userId:fixture.userId,applicationId:fixture.applicationId,deleted:{refreshTokens:refreshTokensDeleted,userRoles:userRolesDeleted,memberships:membershipsDeleted,users:usersDeleted},postcheck:'ZERO_RESIDUE',credentialHandling:'No credentials, hashes, salts or tokens recorded.',recordedAt:new Date().toISOString()};
const target=resolve('handoffs/015-ligue-usuario-rol/evidence',`T020-cleanup-login-fixture-${marker}.json`);await writeFile(target,`${JSON.stringify(evidence,null,2)}\n`,{flag:'wx'});console.log(JSON.stringify({state:'PASS',deleted:evidence.deleted,postcheck:evidence.postcheck,evidence:target}));
