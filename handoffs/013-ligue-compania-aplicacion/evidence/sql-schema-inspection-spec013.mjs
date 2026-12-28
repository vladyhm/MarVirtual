import { spawnSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const { password } = await readDatabaseCredential(new URL('../../../.secrets/Credenciales.env', import.meta.url), 'DB-DEV');
const query = `SET NOCOUNT ON;
SELECT 'COLUMNS' AS SectionName, s.name AS SchemaName, t.name AS ObjectName, c.column_id AS Ordinal,
       c.name AS ColumnName, ty.name AS TypeName, c.max_length AS MaxLength, c.is_nullable AS Nullable,
       dc.definition AS DefaultDefinition
FROM sys.tables t JOIN sys.schemas s ON s.schema_id=t.schema_id
JOIN sys.columns c ON c.object_id=t.object_id JOIN sys.types ty ON ty.user_type_id=c.user_type_id
LEFT JOIN sys.default_constraints dc ON dc.parent_object_id=t.object_id AND dc.parent_column_id=c.column_id
WHERE s.name=N'security' AND t.name IN(N'GeneralCompanies',N'CompanyApplications',N'Applications')
UNION ALL
SELECT 'KEYS', s.name, t.name, 0, i.name, CASE WHEN i.is_unique=1 THEN N'UNIQUE INDEX' ELSE N'INDEX' END,
       0, i.is_disabled, STRING_AGG(c.name, N',') WITHIN GROUP(ORDER BY ic.key_ordinal)
FROM sys.tables t JOIN sys.schemas s ON s.schema_id=t.schema_id
JOIN sys.indexes i ON i.object_id=t.object_id AND i.index_id>0
JOIN sys.index_columns ic ON ic.object_id=i.object_id AND ic.index_id=i.index_id AND ic.key_ordinal>0
JOIN sys.columns c ON c.object_id=ic.object_id AND c.column_id=ic.column_id
WHERE s.name=N'security' AND t.name IN(N'GeneralCompanies',N'CompanyApplications',N'Applications')
GROUP BY s.name,t.name,i.name,i.is_unique,i.is_disabled
UNION ALL
SELECT 'FOREIGN_KEYS', SCHEMA_NAME(pt.schema_id), pt.name, 0, fk.name, N'FOREIGN KEY', 0, fk.is_disabled,
       STRING_AGG(CONCAT(pc.name,N' -> ',SCHEMA_NAME(rt.schema_id),N'.',rt.name,N'.',rc.name), N'; ')
         WITHIN GROUP(ORDER BY fkc.constraint_column_id)
FROM sys.foreign_keys fk JOIN sys.tables pt ON pt.object_id=fk.parent_object_id
JOIN sys.foreign_key_columns fkc ON fkc.constraint_object_id=fk.object_id
JOIN sys.columns pc ON pc.object_id=fkc.parent_object_id AND pc.column_id=fkc.parent_column_id
JOIN sys.tables rt ON rt.object_id=fkc.referenced_object_id
JOIN sys.columns rc ON rc.object_id=fkc.referenced_object_id AND rc.column_id=fkc.referenced_column_id
WHERE SCHEMA_NAME(pt.schema_id)=N'security' AND pt.name IN(N'GeneralCompanies',N'CompanyApplications',N'Applications')
GROUP BY pt.schema_id,pt.name,fk.name,fk.is_disabled
ORDER BY SectionName,ObjectName,Ordinal;
SELECT 'PROCEDURES' AS SectionName, SCHEMA_NAME(p.schema_id) AS SchemaName, p.name AS ObjectName
FROM sys.procedures p WHERE p.name LIKE N'%Company%Application%' OR p.name LIKE N'%Application%Company%' ORDER BY p.name;`;
const env = { ...process.env, SQLCMDPASSWORD: password };
const result = spawnSync('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-s','|','-Q',query],
  { env, encoding:'utf8', windowsHide:true, timeout:30000, maxBuffer:1024*1024 });
env.SQLCMDPASSWORD=''; delete env.SQLCMDPASSWORD;
if (result.error || result.status !== 0) {
  console.log(JSON.stringify({ state:'BLOCKED', exitCode:result.status ?? null, error:result.error?.code ?? 'SQLCMD_FAILED' }));
  process.exitCode=1;
} else {
  console.log(JSON.stringify({ state:'PASS', output:String(result.stdout ?? '').trim(), exitCode:result.status }));
}
