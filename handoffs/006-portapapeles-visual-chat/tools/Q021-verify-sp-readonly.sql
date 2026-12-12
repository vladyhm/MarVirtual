SET NOCOUNT ON;
IF DB_NAME() <> N'MarVirtualDb_Dev' THROW 51000, 'Unexpected database', 1;
IF USER_NAME() <> N'marvirtual_dev' THROW 51001, 'Unexpected principal', 1;
DECLARE @ObjectId INT=OBJECT_ID(N'MARVIRTUAL.Chat_ListEntities',N'P');
SELECT DB_NAME() AS DatabaseName, USER_NAME() AS DatabaseUser,
       IIF(@ObjectId IS NULL,0,1) AS ProcedureExists,
       IIF(OBJECT_DEFINITION(@ObjectId) LIKE N'%SPEC006_Q021_GENERAL_CATALOGS_V1%',1,0) AS Q021MarkerPresent,
       HAS_PERMS_BY_NAME(N'MARVIRTUAL',N'SCHEMA',N'EXECUTE') AS CanExecuteMarvirtualSchema,
       HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_ListEntities',N'OBJECT',N'EXECUTE') AS CanExecuteCatalogProcedure,
       HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_AssertFaroAdmin',N'OBJECT',N'EXECUTE') AS CanExecuteChatAuthorization,
       CONVERT(VARCHAR(64),HASHBYTES('SHA2_256',CONVERT(VARBINARY(MAX),OBJECT_DEFINITION(@ObjectId))),2) AS DefinitionSHA256;
SELECT Code,Name,IsActive FROM security.GeneralCompanies WHERE Code=N'MarV02';
