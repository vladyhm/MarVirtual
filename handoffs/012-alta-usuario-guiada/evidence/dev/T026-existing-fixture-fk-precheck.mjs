import { spawnSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url)));
const out=resolve(root,'handoffs/012-alta-usuario-guiada/evidence/dev/T026-existing-fixture-fk-precheck.json');
const sql=`SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51420,'T026 identity mismatch.',1;
SELECT OBJECT_SCHEMA_NAME(fk.parent_object_id)+N'.'+OBJECT_NAME(fk.parent_object_id),pc.name,OBJECT_SCHEMA_NAME(fk.referenced_object_id)+N'.'+OBJECT_NAME(fk.referenced_object_id),rc.name,fk.delete_referential_action_desc
FROM sys.foreign_keys fk JOIN sys.foreign_key_columns fkc ON fkc.constraint_object_id=fk.object_id JOIN sys.columns pc ON pc.object_id=fkc.parent_object_id AND pc.column_id=fkc.parent_column_id JOIN sys.columns rc ON rc.object_id=fkc.referenced_object_id AND rc.column_id=fkc.referenced_column_id
WHERE fk.referenced_object_id=OBJECT_ID(N'security.Users') ORDER BY 1,2;`;
const {password}=await readDatabaseCredential(new URL('../../../../.secrets/Credenciales.env',import.meta.url),'DB-DEV');
const env={...process.env,SQLCMDPASSWORD:password};
const r=spawnSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',sql],{env,encoding:'utf8',windowsHide:true,timeout:45000,maxBuffer:1024*1024});env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;
const rows=r.error||r.status!==0?[]:String(r.stdout??'').split(/\r?\n/u).map(x=>x.trim()).filter(x=>x.startsWith('security.')||x.startsWith('MARVIRTUAL.')||x.startsWith('TURNNO.')).map(line=>{const [referencingTable,referencingColumn,referencedTable,referencedColumn,deleteAction]=line.split('|');return{referencingTable,referencingColumn,referencedTable,referencedColumn,deleteAction};});
const result={schemaVersion:1,caseId:'SPEC012 T026 existing-account fixture FK precheck',state:r.error||r.status!==0?'BLOCKED':'PASS',database:'MarVirtualDb_Dev',principal:'marvirtual_dev',rows,error:r.error?.code??null};
await writeFile(out,JSON.stringify(result,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({state:result.state,evidence:out,rows}));if(result.state!=='PASS')process.exitCode=1;
