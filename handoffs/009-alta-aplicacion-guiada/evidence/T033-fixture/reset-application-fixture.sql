SET NOCOUNT ON;
SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' THROW 51990,'T033_FIXTURE_WRONG_DATABASE_OR_USER',1;
DECLARE @FixtureId UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,N'5b4333fa-0be7-4cfc-9914-cdee4a9ac9ff');
DECLARE @FixtureCode NVARCHAR(50)=N'SPEC009T0335B4333FA0BE7';
DECLARE @FixtureName NVARCHAR(100)=N'Spec 009 T033 synthetic fixture 5B4333FA';
DECLARE @HasReferences BIT=0,@Predicate NVARCHAR(MAX),@Sql NVARCHAR(MAX),@Deleted INT,@ForeignKeyCount INT;
BEGIN TRANSACTION;
IF NOT EXISTS(SELECT 1 FROM security.Applications WITH(UPDLOCK,HOLDLOCK) WHERE Id=@FixtureId AND Code=@FixtureCode AND Name=@FixtureName) THROW 51990,'T033_FIXTURE_NOT_OWNED',1;
SELECT @Predicate=STRING_AGG(CONVERT(NVARCHAR(MAX),N'EXISTS(SELECT 1 FROM '+QUOTENAME(s.name)+N'.'+QUOTENAME(t.name)+N' WHERE '+QUOTENAME(pc.name)+N'=@FixtureId)'),N' OR '),@ForeignKeyCount=COUNT(*)
FROM sys.foreign_keys fk
JOIN sys.foreign_key_columns fkc ON fkc.constraint_object_id=fk.object_id
JOIN sys.tables t ON t.object_id=fkc.parent_object_id
JOIN sys.schemas s ON s.schema_id=t.schema_id
JOIN sys.columns pc ON pc.object_id=fkc.parent_object_id AND pc.column_id=fkc.parent_column_id
JOIN sys.columns rc ON rc.object_id=fkc.referenced_object_id AND rc.column_id=fkc.referenced_column_id
WHERE fk.referenced_object_id=OBJECT_ID(N'security.Applications') AND rc.name=N'Id';
IF @Predicate IS NULL OR @ForeignKeyCount<>11 THROW 51990,'T033_FIXTURE_FK_GUARD_UNAVAILABLE',1;
SET @Sql=N'SELECT @HasRefs=CASE WHEN ('+@Predicate+N') THEN 1 ELSE 0 END;';
EXEC sys.sp_executesql @Sql,N'@FixtureId UNIQUEIDENTIFIER,@HasRefs BIT OUTPUT',@FixtureId=@FixtureId,@HasRefs=@HasReferences OUTPUT;
IF @HasReferences=1 THROW 51990,'T033_FIXTURE_HAS_DEPENDENTS',1;
DELETE security.Applications WHERE Id=@FixtureId AND Code=@FixtureCode AND Name=@FixtureName;
SET @Deleted=@@ROWCOUNT;
IF @Deleted<>1 THROW 51990,'T033_FIXTURE_DELETE_COUNT',1;
COMMIT TRANSACTION;
SELECT N'RESET_OK' AS Result,@Deleted AS RowsDeleted,@ForeignKeyCount AS FkGuardsChecked,@FixtureId AS FixtureId,@FixtureCode AS FixtureCode;
