SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev'
 THROW 52960,N'Destino DEV o principal inesperados; no se ejecuta la consulta.',1;
SELECT DB_NAME() AS DatabaseName,USER_NAME() AS DatabaseUser,
 HAS_PERMS_BY_NAME(DB_NAME(),'DATABASE','CREATE PROCEDURE') AS CanCreateProcedure,
 HAS_PERMS_BY_NAME(N'MARVIRTUAL','SCHEMA','ALTER') AS CanAlterMarvirtualSchema,
 HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_AssertFaroAdmin','OBJECT','EXECUTE') AS CanExecuteChatAuthorization;
SELECT gc.Code,gc.Name,gc.IsActive,
 (SELECT COUNT(*) FROM security.CompanyApplications ca WHERE ca.GeneralCompanyId=gc.Id AND ca.IsActive=1) AS ActiveApplicationLinks
FROM security.GeneralCompanies gc
WHERE gc.Code=N'MarV02' OR gc.Name LIKE N'%TPRefacciones%';
