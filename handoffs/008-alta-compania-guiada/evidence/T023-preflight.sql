SET NOCOUNT ON;
SELECT DB_NAME() AS DatabaseName,
       USER_NAME() AS DatabaseUser,
       HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_CompanyRegistration', N'OBJECT', N'ALTER') AS CanAlterProcedure,
       HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_CompanyRegistration', N'OBJECT', N'VIEW DEFINITION') AS CanViewProcedure;
