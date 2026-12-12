SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR ORIGINAL_LOGIN()<>N'marvirtual_dev' THROW 51901,'SPEC008 SQL target mismatch.',1;
DECLARE @Definition nvarchar(max)=OBJECT_DEFINITION(OBJECT_ID(N'MARVIRTUAL.Chat_CompanyRegistration',N'P'));
SELECT N'TARGET|' + DB_NAME() + N'|' + USER_NAME() + N'|' + ORIGINAL_LOGIN();
SELECT N'PROCEDURE|' + COALESCE(CONVERT(nvarchar(33),o.modify_date,126),N'') + N'|' + CONVERT(varchar(64),HASHBYTES('SHA2_256',CONVERT(varbinary(max),@Definition)),2) + N'|' + CONVERT(nvarchar(1),CASE WHEN CHARINDEX(N'BEGIN_CAPTURE',@Definition)>0 THEN 1 ELSE 0 END) + N'|' + CONVERT(nvarchar(1),CASE WHEN CHARINDEX(N'CONFIRM',@Definition)>0 THEN 1 ELSE 0 END) + N'|' + CONVERT(nvarchar(1),CASE WHEN CHARINDEX(N'Chat_SaveConversationTurn',@Definition)>0 THEN 1 ELSE 0 END)
FROM sys.objects o WHERE o.object_id=OBJECT_ID(N'MARVIRTUAL.Chat_CompanyRegistration',N'P');
SELECT N'TABLES|' + CONVERT(nvarchar(1),CASE WHEN OBJECT_ID(N'MARVIRTUAL.CompanyRegistrationViews',N'U') IS NOT NULL THEN 1 ELSE 0 END) + N'|' + CONVERT(nvarchar(1),CASE WHEN OBJECT_ID(N'MARVIRTUAL.CompanyRegistrationOperations',N'U') IS NOT NULL THEN 1 ELSE 0 END);