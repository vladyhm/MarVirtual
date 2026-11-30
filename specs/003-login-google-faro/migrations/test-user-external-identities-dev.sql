/*
  DRAFT — SPEC 003. NO EJECUTADO.
  Prueba PK/FK en transacción y revierte la fila válida al terminar.
  Ejecutar sólo después de confirmar MarVirtualDb_Dev y con un UserId de fixture
  existente aprobado. No consulta ni imprime PII.
*/
SET NOCOUNT ON;
SET XACT_ABORT OFF;

IF DB_NAME() <> N'MarVirtualDb_Dev'
    THROW 51200, N'SPEC003 smoke: target must be MarVirtualDb_Dev.', 1;

DECLARE @TestUserId UNIQUEIDENTIFIER = NULL; -- Asignar sólo UserId fixture aprobado.
IF @TestUserId IS NULL
    THROW 51201, N'SPEC003 smoke: set an approved existing fixture UserId.', 1;
IF NOT EXISTS (SELECT 1 FROM [security].[Users] WHERE [Id]=@TestUserId)
    THROW 51202, N'SPEC003 smoke: fixture UserId does not exist.', 1;
IF OBJECT_ID(N'security.UserExternalIdentities', N'U') IS NULL
    THROW 51203, N'SPEC003 smoke: identity table is absent.', 1;

DECLARE @Subject NVARCHAR(255) = CONCAT(N'SPEC003-SMOKE-', CONVERT(NVARCHAR(36), NEWID()));
DECLARE @MissingUserId UNIQUEIDENTIFIER = NEWID();
WHILE EXISTS (SELECT 1 FROM [security].[Users] WHERE [Id]=@MissingUserId)
    SET @MissingUserId=NEWID();

BEGIN TRY
    BEGIN TRANSACTION;

    INSERT [security].[UserExternalIdentities] ([UserId],[Provider],[ProviderSubject])
    VALUES (@TestUserId,N'Google',@Subject);
    IF NOT EXISTS (
        SELECT 1 FROM [security].[UserExternalIdentities]
        WHERE [Provider]=N'Google' AND [ProviderSubject]=@Subject
          AND [UserId]=@TestUserId
          AND [CreatedAt] BETWEEN DATEADD(MINUTE,-1,SYSUTCDATETIME()) AND DATEADD(MINUTE,1,SYSUTCDATETIME())
    )
        THROW 51206, N'SPEC003 smoke: valid row/CreatedAt UTC was not persisted.', 1;
    PRINT N'PASS: valid UserId/provider/subject inserted inside fixture transaction.';

    DECLARE @DuplicateRejected BIT=0;
    BEGIN TRY
        INSERT [security].[UserExternalIdentities] ([UserId],[Provider],[ProviderSubject])
        VALUES (@TestUserId,N'Google',@Subject);
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() IN (2601,2627) SET @DuplicateRejected=1;
        ELSE THROW;
    END CATCH;
    IF @DuplicateRejected=0
        THROW 51204, N'SPEC003 smoke: duplicate Provider+ProviderSubject was accepted.', 1;
    PRINT N'PASS: primary key rejects duplicate Provider+ProviderSubject.';

    DECLARE @MissingUserRejected BIT=0;
    BEGIN TRY
        INSERT [security].[UserExternalIdentities] ([UserId],[Provider],[ProviderSubject])
        VALUES (@MissingUserId,N'Google',CONCAT(@Subject,N'-FK'));
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER()=547 SET @MissingUserRejected=1;
        ELSE THROW;
    END CATCH;
    IF @MissingUserRejected=0
        THROW 51205, N'SPEC003 smoke: nonexistent UserId was accepted.', 1;
    PRINT N'PASS: foreign key rejects nonexistent UserId.';

    ROLLBACK TRANSACTION;
    PRINT N'PASS: fixture writes rolled back.';
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
