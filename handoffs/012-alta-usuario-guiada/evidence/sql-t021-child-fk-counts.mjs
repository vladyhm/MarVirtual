import { spawnSync } from 'node:child_process';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const sql=`SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev'
BEGIN RAISERROR('PREFLIGHT_IDENTITY_MISMATCH',16,1); RETURN; END;
DECLARE @UserId UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,N'c06393ab-cbb4-49b9-ae56-ef0249bd088f');
CREATE TABLE #Fks(ChildTable NVARCHAR(260),ChildColumn SYSNAME,RowCount BIGINT);
DECLARE @Schema SYSNAME,@Table SYSNAME,@Column SYSNAME,@sql NVARCHAR(MAX);
DECLARE fk_cursor CURSOR LOCAL FAST_FORWARD FOR
SELECT OBJECT_SCHEMA_NAME(fkc.parent_object_id),OBJECT_NAME(fkc.parent_object_id),COL_NAME(fkc.parent_object_id,fkc.parent_column_id)
FROM sys.foreign_key_columns fkc WHERE fkc.referenced_object_id=OBJECT_ID(N'security.Users');
OPEN fk_cursor; FETCH NEXT FROM fk_cursor INTO @Schema,@Table,@Column;
WHILE @@FETCH_STATUS=0
BEGIN
  SET @sql=N'INSERT #Fks SELECT @schema+N''.''+@table,@column,COUNT_BIG(*) FROM '+QUOTENAME(@Schema)+N'.'+QUOTENAME(@Table)+N' WHERE '+QUOTENAME(@Column)+N'=@id HAVING COUNT_BIG(*)>0;';
  EXEC sys.sp_executesql @sql,N'@id UNIQUEIDENTIFIER,@schema SYSNAME,@table SYSNAME,@column SYSNAME',@id=@UserId,@schema=@Schema,@table=@Table,@column=@Column;
  FETCH NEXT FROM fk_cursor INTO @Schema,@Table,@Column;
END;
CLOSE fk_cursor; DEALLOCATE fk_cursor;
SELECT ChildTable,ChildColumn,RowCount FROM #Fks ORDER BY ChildTable,ChildColumn;`;
const {password}=await readDatabaseCredential(new URL('../../../.secrets/Credenciales.env',import.meta.url),'DB-DEV');
const env={...process.env,SQLCMDPASSWORD:password};
const result=spawnSync('sqlcmd.exe',['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-h','-1','-W','-s','|','-Q',sql],{env,encoding:'utf8',windowsHide:true,timeout:45000,maxBuffer:1024*1024});
env.SQLCMDPASSWORD='';delete env.SQLCMDPASSWORD;
if(result.error||result.status!==0){const et=`${result.stdout??''}\n${result.stderr??''}`;const sqlErrorNumber=Number(et.match(/Msg\s+(\d+)/i)?.[1]??0)||null;console.log(JSON.stringify({state:'BLOCKED',exitCode:result.status??null,error:result.error?.code??'SQLCMD_FAILED',sqlErrorNumber}));process.exitCode=1;}
else{const rows=String(result.stdout??'').split(/\r?\n/).map(s=>s.trim()).filter(s=>s.includes('|'));console.log(JSON.stringify({state:'PASS',rowCount:rows.length,rows}));}
