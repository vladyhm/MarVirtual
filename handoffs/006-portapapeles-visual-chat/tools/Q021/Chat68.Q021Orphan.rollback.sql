-- Retirar únicamente la fila aditiva Q021 después de revertir API/SP, si se decide limpieza.
SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR ORIGINAL_LOGIN()<>N'marvirtual_dev'
    THROW 52901,N'Unexpected database or principal.',1;
DECLARE @AppOrphan UNIQUEIDENTIFIER='D5E00668-0000-4000-8000-000000000103';
BEGIN TRY
    BEGIN TRANSACTION;
    IF EXISTS (SELECT 1 FROM security.Applications WHERE Id=@AppOrphan AND (Code<>N'SPEC006CHAT68QA_APP_ORPHAN' OR Name<>N'SPEC006CHAT68QA App Orphan'))
       OR EXISTS (SELECT 1 FROM security.Applications WHERE Code=N'SPEC006CHAT68QA_APP_ORPHAN' AND Id<>@AppOrphan)
       OR EXISTS (SELECT 1 FROM security.CompanyApplications WHERE ApplicationId=@AppOrphan)
       OR EXISTS (SELECT 1 FROM security.ApplicationUsers WHERE ApplicationId=@AppOrphan)
       OR EXISTS (SELECT 1 FROM security.Roles WHERE ApplicationId=@AppOrphan)
       OR EXISTS (SELECT 1 FROM security.Screens WHERE ApplicationId=@AppOrphan)
        THROW 52935,N'Orphan fixture changed or acquired relations; no row was deleted.',1;
    DELETE security.Applications WHERE Id=@AppOrphan AND Code=N'SPEC006CHAT68QA_APP_ORPHAN' AND Name=N'SPEC006CHAT68QA App Orphan';
    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
