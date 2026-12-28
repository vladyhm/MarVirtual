import { spawnSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const sql=`SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev'
BEGIN RAISERROR('PREFLIGHT_IDENTITY_MISMATCH',16,1); RETURN; END;
SELECT OBJECT_SCHEMA_NAME(fkc.parent_object_id)+N'.'+OBJECT_NAME(fkc.parent_object_id) AS ChildTable,
       COL_NAME(fkc.parent_object_id,fkc.parent_column_id) AS ChildColumn,
       fk.name AS ConstraintName
FROM sys.foreign_key_columns fkc JOIN sys.foreign_keys fk ON fk.object_id=fkc.constraint_object_id
WHERE fkc.referenced_object_id=OBJECT_ID(N'security.Users')
ORDER BY ChildTable,ChildColumn;`;
const {password}=await readDatabaseCredential(new URL('../../../.secrets/Credenciales.env',import.meta.url),'DB-DEV');
const env={...process.env,SQLCMDPASSWORD:password};
const result=spawnSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',sql],{env,encoding:'utf8',windowsHide:true,timeout:45000,maxBuffer:1024*1024});
env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;
if(result.error||result.status!==0){console.log(JSON.stringify({state:'BLOCKED',exitCode:result.status??null,error:result.error?.code??'SQLCMD_FAILED'}));process.exitCode=1;}
else{const rows=String(result.stdout??'').split(/\r?\n/).map(s=>s.trim()).filter(s=>s.includes('|'));console.log(JSON.stringify({state:'PASS',rowCount:rows.length,rows}));}
