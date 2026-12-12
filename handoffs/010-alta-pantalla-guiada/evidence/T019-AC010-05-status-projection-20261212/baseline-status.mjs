import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { resolve } from 'node:path';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFileAsync = promisify(execFile);
const preflightScript = resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs');
const { stdout: preflightStdout } = await execFileAsync(process.execPath, [preflightScript], { windowsHide:true, encoding:'utf8', timeout:45000, maxBuffer:1024*1024 });
const preflight = preflightStdout.split(/\r?\n/u).map(line => line.trim()).find(line => line.startsWith('SQL_PREFLIGHT=')) ?? 'SQL_PREFLIGHT=NO_RESULT';
if (preflight !== 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0') throw new Error(preflight);
const credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
const env = { ...process.env, SQLCMDPASSWORD: credential.password };
credential.password = '';
const query = "SET NOCOUNT ON; DECLARE @Id int=OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_Status',N'P'); SELECT CONCAT(N'BASELINE|',CASE WHEN @Id IS NULL THEN N'ABSENT' ELSE N'PRESENT' END,N'|',COALESCE(CONVERT(varchar(33),(SELECT modify_date FROM sys.objects WHERE object_id=@Id),126),N''),N'|',COALESCE(CONVERT(varchar(1),HAS_PERMS_BY_NAME(N'MARVIRTUAL.ScreenRegistration_Status',N'OBJECT',N'ALTER')),N'NULL'));";
try {
  const { stdout } = await execFileAsync('sqlcmd',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-w','2048','-W','-s','|','-Q',query],{env,windowsHide:true,encoding:'utf8',timeout:30000,maxBuffer:1024*1024});
  const baseline = stdout.split(/\r?\n/u).map(line => line.trim()).find(line => line.startsWith('BASELINE|')) ?? 'NO_BASELINE_ROW';
  process.stdout.write(`${JSON.stringify({preflight,baseline,definitionRead:false})}\n`);
} finally { delete env.SQLCMDPASSWORD; }
