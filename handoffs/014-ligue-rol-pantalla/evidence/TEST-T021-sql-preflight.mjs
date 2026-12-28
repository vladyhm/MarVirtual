import { promisify } from 'node:util';
import { execFile as execFileCallback } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';
const execFile = promisify(execFileCallback);
const credential = await readDatabaseCredential('secrets/Credenciales.env', 'DB-DEV');
const env = { ...process.env, SQLCMDPASSWORD: credential.password };
const query = `SET NOCOUNT ON; SELECT 'QA014_PREFLIGHT|'+DB_NAME()+'|'+USER_NAME()+'|'+SUSER_SNAME()+'|'+CONVERT(varchar(1),ISNULL(HAS_PERMS_BY_NAME('security.Roles','OBJECT','INSERT'),0))+'|'+CONVERT(varchar(1),ISNULL(HAS_PERMS_BY_NAME('security.Roles','OBJECT','DELETE'),0))+'|'+CONVERT(varchar(1),ISNULL(HAS_PERMS_BY_NAME('security.Screens','OBJECT','INSERT'),0))+'|'+CONVERT(varchar(1),ISNULL(HAS_PERMS_BY_NAME('security.Screens','OBJECT','DELETE'),0))+'|'+CONVERT(varchar(1),ISNULL(HAS_PERMS_BY_NAME('security.RoleScreens','OBJECT','INSERT'),0))+'|'+CONVERT(varchar(1),ISNULL(HAS_PERMS_BY_NAME('security.RoleScreens','OBJECT','DELETE'),0));`;
try {
 const { stdout } = await execFile('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-r1','-W','-h','-1','-s','|','-Q',query], { env, windowsHide:true, encoding:'utf8', timeout:30000 });
 const line = String(stdout).split(/\r?\n/u).map(v=>v.trim()).find(v=>v.startsWith('QA014_PREFLIGHT|')) ?? 'NO_RECEIPT';
 const parts=line.split('|');
 const pass=parts.length===10 && parts[1]==='MarVirtualDb_Dev' && parts[2]==='marvirtual_dev' && parts[3]==='marvirtual_dev' && parts.slice(4).every(v=>v==='1');
 const record={spec:'014',role:'Tester',database:parts[1]??null,databaseUser:parts[2]??null,login:parts[3]??null,minimumInsertDeletePermissions:parts.slice(4),result:pass?'PASS':'BLOCKED',observedAt:new Date().toISOString(),secretValuesRecorded:false};
 await writeFile('handoffs/014-ligue-rol-pantalla/evidence/TEST-T021-sql-preflight.json',JSON.stringify(record,null,2)+'\n',{flag:'wx'});
 process.stdout.write(JSON.stringify(record)+'\n');
 if(!pass) process.exitCode=1;
} catch { process.stderr.write('SQL_PREFLIGHT_FAILED_SANITIZED\n'); process.exitCode=1; }
finally { credential.userName=''; credential.password=''; env.SQLCMDPASSWORD=''; delete env.SQLCMDPASSWORD; }

