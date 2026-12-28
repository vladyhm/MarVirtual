import { spawnSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';
const userId='F104906E-4AC4-4228-9AE3-6E46C81849AA';
const sql=`SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51450,'T023 cleanup postcheck identity mismatch.',1;
DECLARE @UserId UNIQUEIDENTIFIER=N'${userId}';
SELECT (SELECT COUNT(*) FROM security.Users WHERE Id=@UserId) AS UserRows,
 (SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId=@UserId) AS MembershipRows,
 (SELECT COUNT(*) FROM security.UserRoles WHERE UserId=@UserId) AS RoleRows,
 (SELECT COUNT(*) FROM security.RefreshTokens WHERE UserId=@UserId) AS RefreshTokenRows;`;
const {password}=await readDatabaseCredential(new URL('../../../../.secrets/Credenciales.env',import.meta.url),'DB-DEV');
const env={...process.env,SQLCMDPASSWORD:password};
const r=spawnSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',sql],{env,encoding:'utf8',windowsHide:true,timeout:30000,maxBuffer:1024*1024});
env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;
const err=`${r.stdout??''}\n${r.stderr??''}`;
const row=String(r.stdout??'').split(/\r?\n/u).map(x=>x.trim()).find(x=>/^\d+\|/u.test(x));
const values=row?.split('|').map(Number)??null;
const record={state:r.error||r.status!==0?'BLOCKED':values?.length===4?(values.every(x=>x===0)?'CLEANED':'RESIDUAL_DETECTED'):'RESULT_MISSING',exitCode:r.status??null,sqlErrorNumber:Number(err.match(/Msg\s+(\d+)/iu)?.[1]??0)||null,postcheck:values?{userRows:values[0],membershipRows:values[1],roleRows:values[2],refreshTokenRows:values[3]}:null,queriedAt:new Date().toISOString()};
const path=resolve('handoffs/012-alta-usuario-guiada/evidence/dev/T023-cleanup-postcheck-readonly-result.json');
await writeFile(path,`${JSON.stringify(record,null,2)}\n`,{flag:'wx'});
console.log(JSON.stringify({state:record.state,exitCode:record.exitCode,sqlErrorNumber:record.sqlErrorNumber,postcheck:record.postcheck,evidence:path}));
if(record.state!=='CLEANED')process.exitCode=1;
