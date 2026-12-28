SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' THROW 51225,'T016 description diagnostic destination mismatch.',1;
DECLARE @RoleId INT=1069;
IF NOT EXISTS(SELECT 1 FROM security.Roles WHERE Id=@RoleId AND Description=N'Rol sintético para verificar alta guiada SPEC011.') THROW 51226,'T016 description differs from expected payload.',1;
SELECT N'T016_DESCRIPTION_MATCH' AS Result;
