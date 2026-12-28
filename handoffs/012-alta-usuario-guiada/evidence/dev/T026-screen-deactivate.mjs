import { spawnSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const root = resolve(fileURLToPath(new URL('../../../../', import.meta.url)));
const evidenceDir = resolve(root, 'handoffs/012-alta-usuario-guiada/evidence/dev');
const prep = JSON.parse(await readFile(resolve(evidenceDir, 'T026-fixture-prep-result.json'), 'utf8'));
if (prep.state !== 'PASS' || !prep.fixture) throw new Error('T026 prep receipt absent; no mutation performed.');
const output = resolve(evidenceDir, 'T026-screen-deactivate-result.json');
const f = prep.fixture;
const c = prep.syntheticCodes;
const q = value => `N'${String(value).replaceAll("'", "''")}'`;
const sql = `SET NOCOUNT ON; SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T026 identity mismatch.',1;
DECLARE @AppId UNIQUEIDENTIFIER=${q(f.applicationId)}, @ScreenId INT=${f.screenId}, @Changed INT;
BEGIN TRY
 BEGIN TRANSACTION;
 IF NOT EXISTS(SELECT 1 FROM security.Applications WHERE Id=@AppId AND Code=N'HINEBA') THROW 51440,'T026 application ownership mismatch.',1;
 IF NOT EXISTS(SELECT 1 FROM security.Screens WHERE Id=@ScreenId AND ApplicationId=@AppId AND Code=${q(c.screenCode)} AND Route=${q(c.route)} AND Title=N'Synthetic SPEC012 T026 screen' AND IsActive=1) THROW 51441,'T026 active screen ownership guard failed.',1;
 IF (SELECT COUNT(*) FROM security.RoleScreens WHERE RoleId=${f.roleId} AND ScreenId=@ScreenId)<>1 THROW 51442,'T026 role-screen fixture guard failed.',1;
 IF EXISTS(SELECT 1 FROM MARVIRTUAL.ScreenRegistrationOperations WHERE ResultScreenId=@ScreenId) THROW 51443,'T026 operation reference guard failed.',1;
 UPDATE security.Screens SET IsActive=0 WHERE Id=@ScreenId AND ApplicationId=@AppId AND Code=${q(c.screenCode)} AND Route=${q(c.route)} AND IsActive=1;
 SET @Changed=@@ROWCOUNT;
 IF @Changed<>1 THROW 51444,'T026 screen update rowcount mismatch; transaction rolled back.',1;
 IF EXISTS(SELECT 1 FROM security.Screens WHERE Id=@ScreenId AND ApplicationId=@AppId AND Code=${q(c.screenCode)} AND Route=${q(c.route)} AND IsActive<>0) THROW 51445,'T026 inactive readback failed.',1;
 COMMIT TRANSACTION;
 SELECT N'DEACTIVATE',@Changed,N'PASS';
END TRY
BEGIN CATCH
 IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
 THROW;
END CATCH;`;
const { password } = await readDatabaseCredential(new URL('../../../../.secrets/Credenciales.env', import.meta.url), 'DB-DEV');
const env = { ...process.env, SQLCMDPASSWORD: password };
const r = spawnSync('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',sql], { env, encoding:'utf8', windowsHide:true, timeout:45000, maxBuffer:1024*1024 });
env.SQLCMDPASSWORD = ''; delete env.SQLCMDPASSWORD;
const line = String(r.stdout ?? '').split(/\r?\n/u).map(x=>x.trim()).find(x=>x.startsWith('DEACTIVATE|')) ?? '';
const fields = line.split('|');
const ok = fields.length===3 && fields[1]==='1' && fields[2]==='PASS';
const result = { schemaVersion:1, caseId:'SPEC012 T026 deactivate own Screen after Tester Review', state:ok?'PASS':'BLOCKED', finishedAt:new Date().toISOString(), database:'MarVirtualDb_Dev', principal:'marvirtual_dev', applicationCode:'HINEBA', syntheticCode:c.screenCode, rowsAffected:ok?1:null, rollbackOnMismatch:true, error:ok?null:(r.error?.code ?? (r.status===0?'DEACTIVATE_RECEIPT_MISSING':'SQLCMD_FAILED')) };
await writeFile(output, `${JSON.stringify(result,null,2)}\n`, { flag:'wx' });
console.log(JSON.stringify({state:result.state,evidence:output,rowsAffected:result.rowsAffected,error:result.error}));
if (!ok) process.exitCode=1;
