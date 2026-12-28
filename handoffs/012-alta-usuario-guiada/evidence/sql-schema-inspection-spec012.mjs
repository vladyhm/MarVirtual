import { spawnSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const { password } = await readDatabaseCredential(new URL('../../../.secrets/Credenciales.env', import.meta.url), 'DB-DEV');
const sql = `SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev'
BEGIN RAISERROR('PREFLIGHT_IDENTITY_MISMATCH',16,1); RETURN; END;
SELECT 'TABLE|'+QUOTENAME(SCHEMA_NAME(t.schema_id))+'.'+QUOTENAME(t.name)
FROM sys.tables t WHERE (SCHEMA_NAME(t.schema_id)='security' AND t.name IN ('Users','Applications','ApplicationUsers','Roles','UserRoles','RoleScreens','Screens'))
 OR (SCHEMA_NAME(t.schema_id)='MARVIRTUAL' AND t.name LIKE '%Registration%') ORDER BY 1;
SELECT 'COLUMN|'+QUOTENAME(SCHEMA_NAME(t.schema_id))+'.'+QUOTENAME(t.name)+'|'+c.name+'|'+ty.name+'|'+CONVERT(varchar(12),c.max_length)+'|'+CONVERT(varchar(1),c.is_nullable)+'|'+COALESCE(dc.definition,'')
FROM sys.tables t JOIN sys.columns c ON c.object_id=t.object_id JOIN sys.types ty ON ty.user_type_id=c.user_type_id
LEFT JOIN sys.default_constraints dc ON dc.object_id=c.default_object_id
WHERE (SCHEMA_NAME(t.schema_id)='security' AND t.name IN ('Users','Applications','ApplicationUsers','Roles','UserRoles','RoleScreens','Screens'))
 OR (SCHEMA_NAME(t.schema_id)='MARVIRTUAL' AND t.name LIKE '%Registration%') ORDER BY 1;
SELECT 'INDEX|'+QUOTENAME(SCHEMA_NAME(t.schema_id))+'.'+QUOTENAME(t.name)+'|'+i.name+'|'+CONVERT(varchar(1),i.is_unique)+'|'+STRING_AGG(c.name,',') WITHIN GROUP (ORDER BY ic.key_ordinal)
FROM sys.tables t JOIN sys.indexes i ON i.object_id=t.object_id JOIN sys.index_columns ic ON ic.object_id=i.object_id AND ic.index_id=i.index_id AND ic.key_ordinal>0 JOIN sys.columns c ON c.object_id=ic.object_id AND c.column_id=ic.column_id
WHERE (SCHEMA_NAME(t.schema_id)='security' AND t.name IN ('Users','Applications','ApplicationUsers','Roles','UserRoles','RoleScreens','Screens')) OR (SCHEMA_NAME(t.schema_id)='MARVIRTUAL' AND t.name LIKE '%Registration%')
GROUP BY t.schema_id,t.name,i.name,i.is_unique ORDER BY 1;
SELECT 'SP|'+QUOTENAME(SCHEMA_NAME(schema_id))+'.'+QUOTENAME(name) FROM sys.procedures WHERE (SCHEMA_NAME(schema_id)='security' AND name IN ('User_Create','User_AssignRole','User_Login')) OR (SCHEMA_NAME(schema_id)='MARVIRTUAL' AND name LIKE '%Registration%') ORDER BY 1;`;
const env = { ...process.env, SQLCMDPASSWORD: password };
const result = spawnSync('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',sql],
  { env, encoding:'utf8', windowsHide:true, timeout:45000, maxBuffer:2*1024*1024 });
env.SQLCMDPASSWORD = '';
delete env.SQLCMDPASSWORD;
if (result.error || result.status !== 0) {
  console.log(JSON.stringify({ state:'BLOCKED', exitCode:result.status ?? null, error:result.error?.code ?? 'SQLCMD_FAILED' }));
  process.exitCode = 1;
} else {
  const rows = String(result.stdout ?? '').split(/\r?\n/).map(s=>s.trim()).filter(s=>/^(TABLE|COLUMN|INDEX|SP)\|/.test(s));
  console.log(JSON.stringify({ state:'PASS', rowCount:rows.length, rows }));
}
