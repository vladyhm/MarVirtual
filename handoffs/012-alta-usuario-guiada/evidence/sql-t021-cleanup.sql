SET NOCOUNT ON;
SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' THROW 51320,'SPEC012 cleanup: destino no autorizado.',1;
IF USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51328,'SPEC012 cleanup: identidad no autorizada.',1;
DECLARE @UserId UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,N'c06393ab-cbb4-49b9-ae56-ef0249bd088f'),
        @Email NVARCHAR(256)=N'spec012-5948e088f7c649ffa83dcd5aab0e0009@example.invalid',
        @ApplicationId UNIQUEIDENTIFIER,@RoleId INT;
BEGIN TRY
    BEGIN TRANSACTION;
    SELECT @ApplicationId=Id FROM security.Applications WHERE Code=N'HINEBA' AND IsActive=1;
    SELECT @RoleId=Id FROM security.Roles WHERE ApplicationId=@ApplicationId AND Name=N'HINVENTAS';
    IF @ApplicationId IS NULL OR @RoleId IS NULL THROW 51321,'SPEC012 cleanup: catalogo esperado no encontrado.',1;
    IF (SELECT COUNT(*) FROM security.Users WHERE Id=@UserId AND Email=@Email AND UserName=@Email
        AND Name=N'SPEC012 Synthetic Driver' AND Phone=N'5550102012' AND CompanyId IS NULL
        AND IsActive=1 AND EmailActivated=1 AND SalesActivationStatus=1)<>1
        THROW 51322,'SPEC012 cleanup: identidad de fixture no coincide.',1;
    IF (SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId=@UserId)<>1
       OR (SELECT COUNT(*) FROM security.ApplicationUsers WHERE UserId=@UserId AND ApplicationId=@ApplicationId)<>1
       OR (SELECT COUNT(*) FROM security.UserRoles WHERE UserId=@UserId)<>1
       OR (SELECT COUNT(*) FROM security.UserRoles WHERE UserId=@UserId AND RoleId=@RoleId)<>1
        THROW 51323,'SPEC012 cleanup: relaciones no coinciden con el fixture exclusivo.',1;
    IF (SELECT COUNT(*) FROM security.RefreshTokens WHERE UserId=@UserId)<>1
       OR (SELECT COUNT(*) FROM security.RefreshTokens WHERE UserId=@UserId AND RevokedAt IS NOT NULL)<>1
        THROW 51329,'SPEC012 cleanup: la sesión no está revocada o la correlación no es exclusiva.',1;
    DELETE FROM security.UserRoles WHERE UserId=@UserId AND RoleId=@RoleId;
    IF @@ROWCOUNT<>1 THROW 51324,'SPEC012 cleanup: no se eliminó exactamente el rol creado.',1;
    DELETE FROM security.ApplicationUsers WHERE UserId=@UserId AND ApplicationId=@ApplicationId;
    IF @@ROWCOUNT<>1 THROW 51325,'SPEC012 cleanup: no se eliminó exactamente la membresía creada.',1;
    DELETE FROM security.RefreshTokens WHERE UserId=@UserId AND RevokedAt IS NOT NULL;
    IF @@ROWCOUNT<>1 THROW 51330,'SPEC012 cleanup: no se eliminó exactamente la sesión revocada creada.',1;
    IF EXISTS(SELECT 1 FROM security.UserRoles WHERE UserId=@UserId)
       OR EXISTS(SELECT 1 FROM security.ApplicationUsers WHERE UserId=@UserId)
        THROW 51326,'SPEC012 cleanup: quedan relaciones inesperadas; se cancela la transacción.',1;
    DELETE FROM security.Users WHERE Id=@UserId AND Email=@Email AND UserName=@Email;
    IF @@ROWCOUNT<>1 THROW 51327,'SPEC012 cleanup: no se eliminó exactamente el usuario creado.',1;
    COMMIT TRANSACTION;
    SELECT 'CLEANED' AS CleanupState;
END TRY
BEGIN CATCH
    IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
