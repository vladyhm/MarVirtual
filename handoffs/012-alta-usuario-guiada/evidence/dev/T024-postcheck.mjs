import { spawnSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';
const operations=['2f4c1e23-3f54-48d7-b96b-5d0d65261b14','01ebe00d-de87-4b4e-9b16-8e03703931b3'];
const list=operations.map(x=>`'${x}'`).join(',');
const sql=`SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T024 SQL identity mismatch.',1;
SELECT Status,CurrentStep,CASE WHEN ResultUserId IS NULL THEN 0 ELSE 1 END AS HasResultUser
FROM MARVIRTUAL.UserRegistrationOperations WHERE OperationId IN (${list}) ORDER BY OperationId;
SELECT COUNT(*) AS UserRegistrationEffects FROM security.Users u WHERE u.Email LIKE N'spec012-t024-%@example.invalid';`;
const {password}=await readDatabaseCredential(new URL('../../../../.secrets/Credenciales.env',import.meta.url),'DB-DEV');
const env={...process.env,SQLCMDPASSWORD:password};
const result=spawnSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',sql],{env,encoding:'utf8',windowsHide:true,timeout:45000,maxBuffer:1024*1024});
env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;
if(result.error||result.status!==0){console.log(JSON.stringify({state:'BLOCKED',exitCode:result.status??null,error:result.error?.code??'SQLCMD_FAILED'}));process.exitCode=1;}
else {const rows=String(result.stdout??'').split(/\r?\n/u).map(s=>s.trim()).filter(s=>/^(CANCELLED|PENDING|COMMITTED|EXPIRED)\|/u.test(s));const effects=Number(String(result.stdout??'').split(/\r?\n/u).map(s=>s.trim()).find(s=>/^\d+$/u.test(s))??-1);const ok=rows.length===2&&rows.every(s=>s.startsWith('CANCELLED|')&&s.endsWith('|0'))&&effects===0;console.log(JSON.stringify({state:ok?'PASS':'MISMATCH',database:'MarVirtualDb_Dev',principal:'marvirtual_dev',operationCount:rows.length,operations:rows.map(s=>s.split('|').slice(0,3)),syntheticUsers:effects}));}
