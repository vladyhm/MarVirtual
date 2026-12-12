SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR ORIGINAL_LOGIN()<>N'marvirtual_dev' THROW 51901,'SPEC008 SQL target mismatch.',1;
SELECT N'TARGET|' + DB_NAME() + N'|' + USER_NAME() + N'|' + ORIGINAL_LOGIN();
SELECT N'PERMISSION|' + CONVERT(nvarchar(1),ISNULL(HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_CompanyRegistration',N'OBJECT',N'ALTER'),0));
SELECT N'OBJECT|' + N'MARVIRTUAL.Chat_CompanyRegistration' + N'|' + COALESCE(o.type_desc,N'MISSING') + N'|' + COALESCE(CONVERT(nvarchar(33),o.modify_date,126),N'') + N'|' + COALESCE(CONVERT(varchar(64),HASHBYTES('SHA2_256',CONVERT(varbinary(max),OBJECT_DEFINITION(o.object_id))),2),N'')
FROM (VALUES(OBJECT_ID(N'MARVIRTUAL.Chat_CompanyRegistration'))) v(object_id) LEFT JOIN sys.objects o ON o.object_id=v.object_id;
SELECT N'TABLE|' + s.name + N'.' + t.name + N'|' + CONVERT(nvarchar(1),CASE WHEN t.object_id IS NULL THEN 0 ELSE 1 END)
FROM (VALUES(N'MARVIRTUAL',N'CompanyRegistrationViews'),(N'MARVIRTUAL',N'CompanyRegistrationOperations')) e(schema_name,table_name)
LEFT JOIN sys.schemas s ON s.name=e.schema_name LEFT JOIN sys.tables t ON t.schema_id=s.schema_id AND t.name=e.table_name ORDER BY e.table_name;
DECLARE @Expected TABLE(SchemaName sysname,TableName sysname,ColumnName sysname,TypeName sysname,MaxLength smallint,IsNullable bit,IsComputed bit);
INSERT @Expected VALUES
(N'MARVIRTUAL',N'CompanyRegistrationViews',N'ViewId',N'uniqueidentifier',16,0,0),(N'MARVIRTUAL',N'CompanyRegistrationViews',N'OperatorUserId',N'uniqueidentifier',16,0,0),(N'MARVIRTUAL',N'CompanyRegistrationViews',N'OperatorApplicationId',N'uniqueidentifier',16,0,0),(N'MARVIRTUAL',N'CompanyRegistrationViews',N'ConversationId',N'uniqueidentifier',16,0,0),(N'MARVIRTUAL',N'CompanyRegistrationViews',N'ClientViewNonce',N'uniqueidentifier',16,0,0),(N'MARVIRTUAL',N'CompanyRegistrationViews',N'IsCurrent',N'bit',1,0,0),(N'MARVIRTUAL',N'CompanyRegistrationViews',N'CreatedAtUtc',N'datetime2',8,0,0),
(N'MARVIRTUAL',N'CompanyRegistrationOperations',N'OperationId',N'uniqueidentifier',16,0,0),(N'MARVIRTUAL',N'CompanyRegistrationOperations',N'ViewId',N'uniqueidentifier',16,0,0),(N'MARVIRTUAL',N'CompanyRegistrationOperations',N'ClientRequestId',N'uniqueidentifier',16,0,0),(N'MARVIRTUAL',N'CompanyRegistrationOperations',N'Revision',N'int',4,0,0),(N'MARVIRTUAL',N'CompanyRegistrationOperations',N'State',N'varchar',16,0,0),(N'MARVIRTUAL',N'CompanyRegistrationOperations',N'IsPending',N'bit',1,0,1),(N'MARVIRTUAL',N'CompanyRegistrationOperations',N'Code',N'nvarchar',100,1,0),(N'MARVIRTUAL',N'CompanyRegistrationOperations',N'Name',N'nvarchar',200,1,0),(N'MARVIRTUAL',N'CompanyRegistrationOperations',N'CodeErrorCode',N'nvarchar',64,1,0),(N'MARVIRTUAL',N'CompanyRegistrationOperations',N'NameErrorCode',N'nvarchar',64,1,0),(N'MARVIRTUAL',N'CompanyRegistrationOperations',N'ExpiresAtUtc',N'datetime2',8,0,0),(N'MARVIRTUAL',N'CompanyRegistrationOperations',N'CompanyId',N'uniqueidentifier',16,1,0),(N'MARVIRTUAL',N'CompanyRegistrationOperations',N'ResultCode',N'nvarchar',100,1,0),(N'MARVIRTUAL',N'CompanyRegistrationOperations',N'ResultName',N'nvarchar',200,1,0),(N'MARVIRTUAL',N'CompanyRegistrationOperations',N'CreatedAtUtc',N'datetime2',8,0,0),(N'MARVIRTUAL',N'CompanyRegistrationOperations',N'UpdatedAtUtc',N'datetime2',8,0,0);
SELECT N'COLUMN_MISMATCH|' + e.TableName + N'|' + e.ColumnName + N'|' + COALESCE(TYPE_NAME(c.user_type_id),N'MISSING') + N'|' + COALESCE(CONVERT(nvarchar(6),c.max_length),N'') + N'|' + COALESCE(CONVERT(nvarchar(1),c.is_nullable),N'') + N'|' + COALESCE(CONVERT(nvarchar(1),c.is_computed),N'')
FROM @Expected e LEFT JOIN sys.schemas s ON s.name=e.SchemaName LEFT JOIN sys.tables t ON t.schema_id=s.schema_id AND t.name=e.TableName LEFT JOIN sys.columns c ON c.object_id=t.object_id AND c.name=e.ColumnName
WHERE c.column_id IS NULL OR TYPE_NAME(c.user_type_id)<>e.TypeName OR c.max_length<>e.MaxLength OR c.is_nullable<>e.IsNullable OR c.is_computed<>e.IsComputed ORDER BY e.TableName,e.ColumnName;
SELECT N'COMPATIBILITY|' + e.TableName + N'|' + CONVERT(nvarchar(3),COUNT(c.column_id)) + N'/' + CONVERT(nvarchar(3),COUNT(*))
FROM @Expected e LEFT JOIN sys.schemas s ON s.name=e.SchemaName LEFT JOIN sys.tables t ON t.schema_id=s.schema_id AND t.name=e.TableName LEFT JOIN sys.columns c ON c.object_id=t.object_id AND c.name=e.ColumnName AND TYPE_NAME(c.user_type_id)=e.TypeName AND c.max_length=e.MaxLength AND c.is_nullable=e.IsNullable AND c.is_computed=e.IsComputed
GROUP BY e.TableName ORDER BY e.TableName;
SELECT N'INDEX|' + i.name + N'|' + CONVERT(nvarchar(1),i.is_unique) + N'|' + CONVERT(nvarchar(1),i.is_primary_key)
FROM sys.indexes i JOIN sys.objects o ON o.object_id=i.object_id
WHERE o.name IN(N'CompanyRegistrationViews',N'CompanyRegistrationOperations') AND i.name IS NOT NULL ORDER BY i.name;
SELECT N'FK|' + fk.name FROM sys.foreign_keys fk WHERE fk.parent_object_id IN(OBJECT_ID(N'MARVIRTUAL.CompanyRegistrationViews'),OBJECT_ID(N'MARVIRTUAL.CompanyRegistrationOperations')) ORDER BY fk.name;
DECLARE @Definition nvarchar(max)=OBJECT_DEFINITION(OBJECT_ID(N'MARVIRTUAL.Chat_CompanyRegistration',N'P'));
IF @Definition IS NOT NULL
BEGIN
 DECLARE @i int=1,@n int=DATALENGTH(@Definition)/2;
 WHILE @i<=@n
 BEGIN
  SELECT RIGHT(REPLICATE('0',8)+CONVERT(varchar(8),@i),8)+N'|' + CONVERT(varchar(200),CONVERT(varbinary(100),SUBSTRING(@Definition,@i,50)),2);
  SET @i+=50;
 END
END;