IF DB_NAME()<>N'MarVirtualDb' THROW 52000,N'Destino requerido: MarVirtualDb.',1;
GO
SET XACT_ABORT ON;
-- Completar con el usuario de base EXISTENTE de la API en Azure.
DECLARE @ApiDatabaseUser SYSNAME=NULL;
IF @ApiDatabaseUser IS NULL OR DATABASE_PRINCIPAL_ID(@ApiDatabaseUser) IS NULL
 THROW 52040,N'Especificar el usuario de base existente de la API.',1;
IF @ApiDatabaseUser IN(N'dbo',N'guest',N'public',N'INFORMATION_SCHEMA',N'sys')
 OR EXISTS(SELECT 1 FROM sys.database_principals WHERE name=@ApiDatabaseUser AND type='R')
 THROW 52041,N'Se requiere un usuario API específico, no un rol o principal reservado.',1;
DECLARE @Sql NVARCHAR(MAX)=N'';
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[MARVIRTUAL].[Chat_ApplicationRegistration] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[MARVIRTUAL].[Chat_AssertFaroAdmin] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[MARVIRTUAL].[Chat_CompanyRegistration] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[MARVIRTUAL].[Chat_ContextClear] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[MARVIRTUAL].[Chat_ContextGet] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[MARVIRTUAL].[Chat_ContextSave] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[MARVIRTUAL].[Chat_ExploreAccess] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[MARVIRTUAL].[Chat_GetConversation] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[MARVIRTUAL].[Chat_GuidedConversationLifecycle] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[MARVIRTUAL].[Chat_ListConversations] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[MARVIRTUAL].[Chat_ListEntities] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[MARVIRTUAL].[Chat_RoleRegistration] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[MARVIRTUAL].[Chat_SaveConversationTurn] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[MARVIRTUAL].[Chat_UserRegistration] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[MARVIRTUAL].[CompanyApplicationLink_v1] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[MARVIRTUAL].[RoleScreenLink_v1] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[MARVIRTUAL].[ScreenRegistration_Cancel] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[MARVIRTUAL].[ScreenRegistration_Capture] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[MARVIRTUAL].[ScreenRegistration_Confirm] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[MARVIRTUAL].[ScreenRegistration_Open] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[MARVIRTUAL].[ScreenRegistration_SearchApplications] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[MARVIRTUAL].[ScreenRegistration_Status] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[MARVIRTUAL].[ScreenRegistration_View] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[security].[Auth_Google_CompleteLogin] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[security].[Auth_Google_CreateInvitation] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[security].[Auth_Google_GetEligibleSessionUser] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
SET @Sql+=N'GRANT EXECUTE ON OBJECT::[security].[Auth_Google_StoreChallenge] TO '+QUOTENAME(@ApiDatabaseUser)+N';'+NCHAR(10);
BEGIN TRY
 BEGIN TRANSACTION;
 EXEC sys.sp_executesql @Sql;
 COMMIT TRANSACTION;
END TRY
BEGIN CATCH
 IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
 THROW;
END CATCH;
GO
