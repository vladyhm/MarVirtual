import { promisify } from 'node:util';
import { execFile as execFileCallback } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFile=promisify(execFileCallback),root=resolve('handoffs/014-ligue-rol-pantalla/evidence');
const credential=await readDatabaseCredential('secrets/Credenciales.env','DB-DEV'),env={...process.env,SQLCMDPASSWORD:credential.password};
const query=`SET NOCOUNT ON; SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51430,'SPEC014 invalid-ID context mismatch.',1;
DECLARE @RoleId INT=(SELECT ISNULL(MAX(Id),0)+1 FROM security.Roles),@ScreenId INT=(SELECT ISNULL(MAX(Id),0)+1 FROM security.Screens),@StatusCode VARCHAR(32)='UNEXPECTED',@SaveCode VARCHAR(32)='UNEXPECTED';
IF EXISTS(SELECT 1 FROM security.Roles WHERE Id=@RoleId) OR EXISTS(SELECT 1 FROM security.Screens WHERE Id=@ScreenId) THROW 51431,'SPEC014 invalid-ID fixture collision.',1;
BEGIN TRY EXEC MARVIRTUAL.RoleScreenLink_v1 @Action='STATUS',@RoleId=@RoleId,@ScreenId=@ScreenId; END TRY BEGIN CATCH SET @StatusCode=CASE WHEN ERROR_NUMBER()=51301 THEN 'ENTITY_NOT_ELIGIBLE' ELSE 'OTHER_REJECTION' END; END CATCH;
BEGIN TRY EXEC MARVIRTUAL.RoleScreenLink_v1 @Action='SAVE',@RoleId=@RoleId,@ScreenId=@ScreenId; END TRY BEGIN CATCH SET @SaveCode=CASE WHEN ERROR_NUMBER()=51301 THEN 'ENTITY_NOT_ELIGIBLE' ELSE 'OTHER_REJECTION' END; END CATCH;
DECLARE @ResidualCount INT=(SELECT COUNT(*) FROM security.RoleScreens WHERE RoleId=@RoleId OR ScreenId=@ScreenId);
SELECT 'SPEC014_T018_INVALID_IDS|'+@StatusCode+'|'+@SaveCode+'|'+CONVERT(VARCHAR(10),@ResidualCount);`;
try {
  const {stdout}=await execFile('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-r1','-W','-h','-1','-Q',query],{env,windowsHide:true,encoding:'utf8',timeout:40000});
  const line=String(stdout).split(/\r?\n/u).map(value=>value.trim()).find(value=>/^SPEC014_T018_INVALID_IDS\|[A-Z_]+\|[A-Z_]+\|\d+$/u.test(value));
  if(!line) throw new Error('RESULT_UNVERIFIED');
  const [,status,save,residual]=line.split('|'),passed=status==='ENTITY_NOT_ELIGIBLE'&&save==='ENTITY_NOT_ELIGIBLE'&&residual==='0';
  const record={state:passed?'PASS':'FAIL',scope:'DEV SP invalid positive IDs; no fixture writes',status:status,save,remainingRoleScreenRows:Number(residual),writes:0,completedAt:new Date().toISOString()};
  await writeFile(resolve(root,'DEV-T018-invalid-id-check-result.json'),`${JSON.stringify(record,null,2)}\n`,{flag:'wx'});
  process.stdout.write(JSON.stringify(record)+'\n');
  if(!passed) process.exitCode=1;
} catch(error){process.stderr.write(['RESULT_UNVERIFIED'].includes(error.message)?error.message:'SQLCMD_FAILED');process.stderr.write('\n');process.exitCode=1;}
finally{credential.userName='';credential.password='';env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;}
