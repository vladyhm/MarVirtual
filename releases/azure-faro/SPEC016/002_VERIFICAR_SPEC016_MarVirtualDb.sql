-- Solo lectura. No ejecuta SP ni envia correo.
USE [MarVirtualDb];
GO
SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb' THROW 51930,N'Base inesperada.',1;
IF ISNULL(CONVERT(varchar(64),HASHBYTES('SHA2_256',CONVERT(varbinary(max),SUBSTRING(REPLACE(OBJECT_DEFINITION(OBJECT_ID(N'security.Auth_Google_CompleteLogin')),NCHAR(13)+NCHAR(10),NCHAR(10)),NULLIF(CHARINDEX(N'PROCEDURE',UPPER(REPLACE(OBJECT_DEFINITION(OBJECT_ID(N'security.Auth_Google_CompleteLogin')),NCHAR(13)+NCHAR(10),NCHAR(10)))),0),2147483647))),2),'')<>N'08060CD7030EE6B27A5F4400872ABB0ED9E4ED9163427206D06B05BC53704404'
    THROW 51936,N'SPEC016 aun no coincide con la version preparada.',1;
SELECT N'SPEC016_VERIFICADA' AS Resultado,DB_NAME() AS BaseDeDatos;
SELECT name,TYPE_NAME(user_type_id) AS Tipo,max_length,is_output
FROM sys.parameters WHERE object_id=OBJECT_ID(N'security.Auth_Google_CompleteLogin') ORDER BY parameter_id;
GO
