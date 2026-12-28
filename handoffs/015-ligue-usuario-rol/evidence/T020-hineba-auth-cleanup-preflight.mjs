import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const query = `SET NOCOUNT ON; IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51590,'DB_CONTEXT_MISMATCH',1; SELECT CONCAT(N'FK|',OBJECT_SCHEMA_NAME(fk.parent_object_id),N'.',OBJECT_NAME(fk.parent_object_id),N'|',pc.name,N'|',OBJECT_SCHEMA_NAME(fk.referenced_object_id),N'.',OBJECT_NAME(fk.referenced_object_id),N'|',rc.name) FROM sys.foreign_keys fk JOIN sys.foreign_key_columns fkc ON fkc.constraint_object_id=fk.object_id JOIN sys.columns pc ON pc.object_id=fkc.parent_object_id AND pc.column_id=fkc.parent_column_id JOIN sys.columns rc ON rc.object_id=fkc.referenced_object_id AND rc.column_id=fkc.referenced_column_id WHERE fk.referenced_object_id IN(OBJECT_ID(N'security.Users'),OBJECT_ID(N'security.RefreshTokens')) ORDER BY OBJECT_SCHEMA_NAME(fk.parent_object_id),OBJECT_NAME(fk.parent_object_id); SELECT CONCAT(N'COL|',c.name,N'|',ty.name,N'|',c.is_nullable) FROM sys.columns c JOIN sys.types ty ON ty.user_type_id=c.user_type_id WHERE c.object_id=OBJECT_ID(N'security.RefreshTokens') ORDER BY c.column_id;`;
const c = await readDatabaseCredential('./secrets/Credenciales.env', 'DB-DEV');
const env = { ...process.env, SQLCMDPASSWORD: c.password };
let output;
try { output = execFileSync('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-h','-1','-Q',query], { env, encoding:'utf8', windowsHide:true, timeout:30000 }); }
finally { env.SQLCMDPASSWORD=''; delete env.SQLCMDPASSWORD; c.password=''; }
const lines = output.split(/\r?\n/u).map(x=>x.trim()).filter(x=>/^(FK|COL)\|/.test(x));
const evidence = { spec:'SPEC015', task:'T020', state:'READ_ONLY_CLEANUP_PREFLIGHT', database:'MarVirtualDb_Dev', principal:'marvirtual_dev', lines, recordedAt:new Date().toISOString() };
const target=resolve('handoffs/015-ligue-usuario-rol/evidence','T020-hineba-auth-cleanup-preflight.json');
await writeFile(target,`${JSON.stringify(evidence,null,2)}\n`,{flag:'wx'});
console.log(JSON.stringify({state:evidence.state,lines,evidence:target}));
