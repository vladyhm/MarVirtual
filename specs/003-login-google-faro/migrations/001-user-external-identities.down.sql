/*
  DRAFT — SPEC 003. NO APLICADO.
  Sólo revierte la tabla creada por 001-user-external-identities.up.sql.
  No elimina una tabla reutilizada ni vínculos persistidos.
*/
SET NOCOUNT ON;
SET XACT_ABORT ON;

IF DB_NAME() <> N'MarVirtualDb_Dev'
    THROW 51100, N'SPEC003 rollback: target must be MarVirtualDb_Dev; no changes applied.', 1;

DECLARE @IdentityObjectId int = OBJECT_ID(N'security.UserExternalIdentities', N'U');
IF @IdentityObjectId IS NULL
BEGIN
    SELECT N'NOOP_TABLE_ABSENT' AS [RollbackResult];
    RETURN;
END;

IF NOT EXISTS (
    SELECT 1 FROM sys.extended_properties ep
    WHERE ep.major_id=@IdentityObjectId AND ep.minor_id=0
      AND ep.name=N'SPEC003_Migration'
      AND CONVERT(nvarchar(200),ep.value)=N'001-user-external-identities-created-by-spec003'
)
    THROW 51101, N'SPEC003 rollback: table was not created by this migration; refusing to drop.', 1;

IF EXISTS (SELECT 1 FROM [security].[UserExternalIdentities])
    THROW 51102, N'SPEC003 rollback: identity links exist; preserve data and stop.', 1;

BEGIN TRY
    BEGIN TRANSACTION;
    DROP TABLE [security].[UserExternalIdentities];
    COMMIT TRANSACTION;
    SELECT N'REVERTED' AS [RollbackResult], N'MarVirtualDb_Dev' AS [DatabaseName];
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
