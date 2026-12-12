SET NOCOUNT ON;
SELECT DB_NAME() AS DatabaseName,
       USER_NAME() AS DatabaseUser,
       HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_CompanyRegistration', N'OBJECT', N'ALTER') AS CanAlterProcedure,
       CONVERT(varchar(64), HASHBYTES('SHA2_256', CONVERT(varbinary(max), OBJECT_DEFINITION(OBJECT_ID(N'MARVIRTUAL.Chat_CompanyRegistration', N'P')))), 2) AS ActiveProcedureSha256;
