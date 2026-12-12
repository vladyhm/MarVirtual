SET NOCOUNT ON;
IF DB_NAME() <> N'MarVirtualDb_Dev' THROW 51000, 'Unexpected database', 1;
IF USER_NAME() <> N'marvirtual_dev' THROW 51001, 'Unexpected principal', 1;
SELECT TABLE_SCHEMA, TABLE_NAME, COLUMN_NAME, DATA_TYPE, CHARACTER_MAXIMUM_LENGTH, IS_NULLABLE
FROM INFORMATION_SCHEMA.COLUMNS
WHERE (TABLE_SCHEMA=N'security' AND TABLE_NAME IN
 (N'GeneralCompanies',N'Applications',N'Screens',N'Roles',N'Users',N'DeviceRegistrations'))
ORDER BY TABLE_NAME, ORDINAL_POSITION;
SELECT s.name AS SchemaName, t.name AS TableName, kc.name AS PrimaryKey,
       c.name AS ColumnName, ic.key_ordinal AS KeyOrdinal
FROM sys.key_constraints kc
JOIN sys.tables t ON t.object_id=kc.parent_object_id
JOIN sys.schemas s ON s.schema_id=t.schema_id
JOIN sys.index_columns ic ON ic.object_id=t.object_id AND ic.index_id=kc.unique_index_id
JOIN sys.columns c ON c.object_id=t.object_id AND c.column_id=ic.column_id
WHERE kc.type='PK' AND s.name=N'security' AND t.name IN
 (N'GeneralCompanies',N'Applications',N'Screens',N'Roles',N'Users',N'DeviceRegistrations')
ORDER BY t.name, ic.key_ordinal;
