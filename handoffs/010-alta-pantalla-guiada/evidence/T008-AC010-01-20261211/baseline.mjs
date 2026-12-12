import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { resolve } from 'node:path';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';
const execFileAsync=promisify(execFile);
let credential, childEnv;
try {
 credential=await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'),'DB-DEV');
 childEnv={...process.env,SQLCMDPASSWORD:credential.password}; credential.password='';
 const {stdout}=await execFileAsync('sqlcmd',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-w','4096','-W','-s','|','-i',resolve('handoffs/010-alta-pantalla-guiada/evidence/T008-AC010-01-20261211/baseline.sql')],{env:childEnv,windowsHide:true,encoding:'utf8',timeout:30000,maxBuffer:1024*1024});
 delete childEnv.SQLCMDPASSWORD; childEnv=undefined;
 process.stdout.write(stdout);
} catch(error) { if(childEnv) delete childEnv.SQLCMDPASSWORD; process.stderr.write('SQL_READ=FAIL CODE='+((typeof error?.code==='string'&&/^[A-Z0-9_]{1,32}$/.test(error.code))?error.code:'READ_FAILED')+'\n'); process.exitCode=1; }
finally { if(credential) credential.password=''; }
