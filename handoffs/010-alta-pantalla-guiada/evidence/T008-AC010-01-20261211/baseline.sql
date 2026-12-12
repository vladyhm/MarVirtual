SET NOCOUNT ON;
DECLARE @AppId uniqueidentifier;
SELECT TOP (1) @AppId = Id FROM [security].[Applications]
WHERE [Code] = N'HINEBA' AND [IsActive] = 1
ORDER BY [Id];
IF @AppId IS NULL THROW 51901, 'No eligible active HINEBA application.', 1;
SELECT N'APP' AS Kind, CONVERT(nvarchar(36), Id) AS Id, Code, Name, CONVERT(nvarchar(5), IsActive) AS Active
FROM [security].[Applications] WHERE Id=@AppId;
SELECT N'SCREEN_BASELINE' AS Kind, COUNT_BIG(*) AS PairCount,
       SUM(CASE WHEN Route=N'/__qa/spec010/32d2b63a48754c65be6f0f5f28dbb462' THEN CONVERT(bigint,1) ELSE CONVERT(bigint,0) END) AS RouteCount
FROM [security].[Screens] WHERE ApplicationId=@AppId AND (Code=N'QA010_6648bf70d9a144e39d61e257921bb44f' OR Route=N'/__qa/spec010/32d2b63a48754c65be6f0f5f28dbb462');
SELECT N'OPERATION_BASELINE' AS Kind, COUNT_BIG(*) AS RequestCount
FROM [MARVIRTUAL].[ScreenRegistrationOperations] WHERE CreationRequestId=CONVERT(uniqueidentifier,N'84ff5c83-a346-4261-8318-5407b4a825f6');
SELECT N'ROLESCREEN_BASELINE' AS Kind, COUNT_BIG(*) AS MatchingNewScreenCount
FROM [security].[RoleScreens] rs JOIN [security].[Screens] s ON s.Id=rs.ScreenId
WHERE s.ApplicationId=@AppId AND s.Code=N'QA010_6648bf70d9a144e39d61e257921bb44f';
SELECT N'CLEANUP_PERMS' AS Kind,
       HAS_PERMS_BY_NAME(N'MARVIRTUAL.ScreenRegistrationOperations',N'OBJECT',N'DELETE') AS CanDeleteOperation,
       HAS_PERMS_BY_NAME(N'security.Screens',N'OBJECT',N'DELETE') AS CanDeleteScreen;
SELECT N'SCREEN_FK_REFERENCES' AS Kind, OBJECT_SCHEMA_NAME(fk.parent_object_id) AS ParentSchema,
       OBJECT_NAME(fk.parent_object_id) AS ParentTable, fk.name AS ForeignKeyName
FROM sys.foreign_keys fk WHERE fk.referenced_object_id=OBJECT_ID(N'security.Screens')
ORDER BY ParentSchema,ParentTable,ForeignKeyName;
