import { spawnSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const root = resolve(fileURLToPath(new URL('../../../../', import.meta.url)));
const evidenceDir = resolve(root, 'handoffs/012-alta-usuario-guiada/evidence/dev');
const safetyPath = resolve(evidenceDir, 'T026-fixture-safety.json');
const outPath = resolve(evidenceDir, 'T026-fixture-prep-result.json');
const cleanupPath = resolve(evidenceDir, 'T026-fixture-cleanup.mjs');
const safety = JSON.parse(await readFile(safetyPath, 'utf8'));
if (safety.state !== 'PASS' || safety.applicationCode !== 'HINEBA' || safety.collisions?.role !== 0 || safety.collisions?.screen !== 0) {
  throw new Error('T026 safety receipt not eligible; stopped before write.');
}
const q = value => `N'${String(value).replaceAll("'", "''")}'`;
const { roleName, screenCode, route } = safety.syntheticCodes;
const appId = safety.applicationId;
const sql = `SET NOCOUNT ON; SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T026 identity mismatch.',1;
DECLARE @AppId UNIQUEIDENTIFIER=${q(appId)}, @RoleId INT, @ScreenId INT;
BEGIN TRY
 BEGIN TRANSACTION;
 IF NOT EXISTS(SELECT 1 FROM security.Applications WHERE Id=@AppId AND Code=N'HINEBA' AND IsActive=1) THROW 51421,'T026 application guard failed.',1;
 IF EXISTS(SELECT 1 FROM security.Roles WHERE ApplicationId=@AppId AND Name=${q(roleName)}) THROW 51422,'T026 role collision.',1;
 IF EXISTS(SELECT 1 FROM security.Screens WHERE ApplicationId=@AppId AND Code=${q(screenCode)}) THROW 51423,'T026 screen collision.',1;
 INSERT security.Roles(Name,Description,ApplicationId) VALUES(${q(roleName)},N'Synthetic SPEC012 T026 fixture',@AppId);
 SET @RoleId=CONVERT(INT,SCOPE_IDENTITY());
 INSERT security.Screens(ApplicationId,Code,Route,Title,IsActive) VALUES(@AppId,${q(screenCode)},${q(route)},N'Synthetic SPEC012 T026 screen',1);
 SET @ScreenId=CONVERT(INT,SCOPE_IDENTITY());
 INSERT security.RoleScreens(RoleId,ScreenId) VALUES(@RoleId,@ScreenId);
 IF NOT EXISTS(SELECT 1 FROM security.Roles WHERE Id=@RoleId AND ApplicationId=@AppId AND Name=${q(roleName)}) THROW 51424,'T026 role readback failed.',1;
 IF NOT EXISTS(SELECT 1 FROM security.Screens WHERE Id=@ScreenId AND ApplicationId=@AppId AND Code=${q(screenCode)} AND Route=${q(route)} AND IsActive=1) THROW 51425,'T026 screen readback failed.',1;
 IF NOT EXISTS(SELECT 1 FROM security.RoleScreens WHERE RoleId=@RoleId AND ScreenId=@ScreenId) THROW 51426,'T026 mapping readback failed.',1;
 IF EXISTS(SELECT 1 FROM security.UserRoles WHERE RoleId=@RoleId) THROW 51427,'T026 unexpected UserRole.',1;
 IF EXISTS(SELECT 1 FROM MARVIRTUAL.ScreenRegistrationOperations WHERE ResultScreenId=@ScreenId) THROW 51428,'T026 unexpected operation reference.',1;
 COMMIT TRANSACTION;
 SELECT N'FIXTURE',@RoleId,@ScreenId,CONVERT(NVARCHAR(36),@AppId),${q(roleName)},${q(screenCode)},${q(route)};
END TRY
BEGIN CATCH
 IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
 THROW;
END CATCH;`;
const { password } = await readDatabaseCredential(new URL('../../../../.secrets/Credenciales.env', import.meta.url), 'DB-DEV');
const env = { ...process.env, SQLCMDPASSWORD: password };
const r = spawnSync('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',sql], { env, encoding:'utf8', windowsHide:true, timeout:45000, maxBuffer:1024*1024 });
env.SQLCMDPASSWORD = ''; delete env.SQLCMDPASSWORD;
const line = r.error || r.status !== 0 ? '' : String(r.stdout ?? '').split(/\r?\n/u).map(x=>x.trim()).find(x=>x.startsWith('FIXTURE|')) ?? '';
const cols = line.split('|');
const ok = cols.length === 7 && /^\d+$/u.test(cols[1]) && /^\d+$/u.test(cols[2]) && cols[3] === appId && cols[4] === roleName && cols[5] === screenCode && cols[6] === route;
const result = { schemaVersion:1, caseId:'SPEC012 T026 fixture preparation', state:ok?'PASS':'BLOCKED', startedAt:new Date().toISOString(), database:'MarVirtualDb_Dev', principal:'marvirtual_dev', applicationCode:'HINEBA', syntheticCodes:{roleName,screenCode,route}, fixture:ok?{roleId:Number(cols[1]),screenId:Number(cols[2]),applicationId:cols[3],mappingCount:1,screenActive:true,userCreated:false,userRoleCount:0,screenOperationReferences:0}:null, error:ok?null:(r.error?.code ?? (r.status===0?'FIXTURE_READBACK_PARSE_FAILED':'SQLCMD_FAILED')), cleanupScript:'T026-fixture-cleanup.mjs', cleanupGuard:'exact roleId/screenId/applicationId/name/code/route; no UserRoles; no ScreenRegistrationOperations.ResultScreenId; delete mapping then Role then Screen in one transaction' };
if (ok) {
 const cleanup = `import { spawnSync } from 'node:child_process';\nimport { readFile, writeFile } from 'node:fs/promises';\nimport { resolve } from 'node:path';\nimport { fileURLToPath } from 'node:url';\nimport { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';\nconst root=resolve(fileURLToPath(new URL('../../../../',import.meta.url)));\nconst evidenceDir=resolve(root,'handoffs/012-alta-usuario-guiada/evidence/dev');\nconst prep=JSON.parse(await readFile(resolve(evidenceDir,'T026-fixture-prep-result.json'),'utf8'));\nconst out=resolve(evidenceDir,'T026-fixture-cleanup-result.json');\nif(prep.state!=='PASS'||!prep.fixture) throw new Error('T026 prep receipt missing; cleanup refused.');\nconst f=prep.fixture, c=prep.syntheticCodes, q=v=>\`N'\${String(v).replaceAll("'","''")} '\`.replace(/ '$/u,"'");\nconst sql=\`SET NOCOUNT ON; SET XACT_ABORT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T026 identity mismatch.',1; DECLARE @AppId UNIQUEIDENTIFIER=\${q(f.applicationId)}, @RoleId INT=\${f.roleId}, @ScreenId INT=\${f.screenId}; BEGIN TRY BEGIN TRANSACTION; IF NOT EXISTS(SELECT 1 FROM security.Applications WHERE Id=@AppId AND Code=N'HINEBA') THROW 51430,'T026 app ownership mismatch.',1; IF NOT EXISTS(SELECT 1 FROM security.Roles WHERE Id=@RoleId AND ApplicationId=@AppId AND Name=\${q(c.roleName)} AND Description=N'Synthetic SPEC012 T026 fixture') THROW 51431,'T026 role ownership mismatch.',1; IF NOT EXISTS(SELECT 1 FROM security.Screens WHERE Id=@ScreenId AND ApplicationId=@AppId AND Code=\${q(c.screenCode)} AND Route=\${q(c.route)} AND Title=N'Synthetic SPEC012 T026 screen') THROW 51432,'T026 screen ownership mismatch.',1; IF (SELECT COUNT(*) FROM security.RoleScreens WHERE RoleId=@RoleId AND ScreenId=@ScreenId)<>1 OR EXISTS(SELECT 1 FROM security.RoleScreens WHERE RoleId=@RoleId AND ScreenId<>@ScreenId) OR EXISTS(SELECT 1 FROM security.RoleScreens WHERE ScreenId=@ScreenId AND RoleId<>@RoleId) THROW 51433,'T026 mapping ownership mismatch.',1; IF EXISTS(SELECT 1 FROM security.UserRoles WHERE RoleId=@RoleId) THROW 51434,'T026 unexpected user grant; cleanup stopped.',1; IF EXISTS(SELECT 1 FROM MARVIRTUAL.ScreenRegistrationOperations WHERE ResultScreenId=@ScreenId) THROW 51435,'T026 unexpected operation reference; cleanup stopped.',1; DELETE security.RoleScreens WHERE RoleId=@RoleId AND ScreenId=@ScreenId; DELETE security.Roles WHERE Id=@RoleId AND ApplicationId=@AppId; IF @@ROWCOUNT<>1 THROW 51436,'T026 role delete mismatch.',1; DELETE security.Screens WHERE Id=@ScreenId AND ApplicationId=@AppId; IF @@ROWCOUNT<>1 THROW 51437,'T026 screen delete mismatch.',1; IF EXISTS(SELECT 1 FROM security.Roles WHERE Id=@RoleId) OR EXISTS(SELECT 1 FROM security.Screens WHERE Id=@ScreenId) OR EXISTS(SELECT 1 FROM security.RoleScreens WHERE RoleId=@RoleId OR ScreenId=@ScreenId) THROW 51438,'T026 cleanup postcheck failed.',1; COMMIT; SELECT N'CLEANUP',N'PASS',0,0,0; END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK; THROW; END CATCH;\`;\nconst {password}=await readDatabaseCredential(new URL('../../../../.secrets/Credenciales.env',import.meta.url),'DB-DEV'); const env={...process.env,SQLCMDPASSWORD:password}; const r=spawnSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',sql],{env,encoding:'utf8',windowsHide:true,timeout:45000,maxBuffer:1024*1024}); env.SQLCMDPASSWORD=''; delete env.SQLCMDPASSWORD; const line=r.error||r.status!==0?'':String(r.stdout??'').split(/\\r?\\n/u).map(x=>x.trim()).find(x=>x.startsWith('CLEANUP|'))??''; const ok=line==='CLEANUP|PASS|0|0|0'; const result={schemaVersion:1,caseId:'SPEC012 T026 fixture cleanup',state:ok?'PASS':'BLOCKED',finishedAt:new Date().toISOString(),database:'MarVirtualDb_Dev',principal:'marvirtual_dev',fixtureCodes:c,postcheck:ok?{roles:0,screens:0,roleScreens:0,userRoles:0,screenOperationReferences:0}:null,error:ok?null:(r.error?.code??(r.status===0?'CLEANUP_POSTCHECK_PARSE_FAILED':'SQLCMD_FAILED'))}; await writeFile(out,JSON.stringify(result,null,2)+'\\n',{flag:'wx'}); console.log(JSON.stringify({state:result.state,evidence:out})); if(!ok)process.exitCode=1;\n`;
 await writeFile(cleanupPath, cleanup, { flag:'wx' });
}
await writeFile(outPath, `${JSON.stringify(result,null,2)}\n`, { flag:'wx' });
console.log(JSON.stringify({state:result.state,evidence:outPath,syntheticCodes:result.syntheticCodes,error:result.error}));
if (!ok) process.exitCode = 1;
