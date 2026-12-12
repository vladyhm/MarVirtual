import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { resolve } from 'node:path';
import { writeFile } from 'node:fs/promises';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFileAsync = promisify(execFile);
const evidenceDir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T019-AC010-05-status-projection-20261212');
const preflightScript = resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs');
const migration = resolve(evidenceDir, 'migration-screenregistration-status.sql');
const preflightResult = await execFileAsync(process.execPath,[preflightScript],{windowsHide:true,encoding:'utf8',timeout:45000,maxBuffer:1024*1024});
const preflight = preflightResult.stdout.split(/\r?\n/u).map(line=>line.trim()).find(line=>line.startsWith('SQL_PREFLIGHT=')) ?? 'SQL_PREFLIGHT=NO_RESULT';
if(preflight !== 'SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0') throw new Error(preflight);
const credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'),'DB-DEV');
const env={...process.env,SQLCMDPASSWORD:credential.password};
credential.password='';
const result={observedAtUtc:new Date().toISOString(),preflight,migration:'ScreenRegistration_Status projection only',rollbackPrepared:'rollback-screenregistration-status.sql'};
try {
  const applied=await execFileAsync('sqlcmd',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-i',migration],{env,windowsHide:true,encoding:'utf8',timeout:60000,maxBuffer:1024*1024});
  result.sqlcmdExit=0;
  result.stdoutEmpty=applied.stdout.trim().length===0;
  result.stderrEmpty=applied.stderr.trim().length===0;
} catch(error) {
  result.sqlcmdExit=typeof error.code==='number'?error.code:null;
  const message=`${error.stderr??''}\n${error.stdout??''}`;
  result.sqlMessage=(message.match(/\bMsg\s+(\d{4,6})\b/u)?.[1]??null);
  result.stdoutEmpty=!String(error.stdout??'').trim();
  result.stderrEmpty=!String(error.stderr??'').trim();
}
finally {
  delete env.SQLCMDPASSWORD;
  await writeFile(resolve(evidenceDir,'apply-result.json'),`${JSON.stringify(result,null,2)}\n`,{flag:'wx'});
}
process.stdout.write(`${JSON.stringify(result)}\n`);
if(result.sqlcmdExit!==0) process.exitCode=1;
