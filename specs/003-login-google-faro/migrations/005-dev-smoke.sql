/* Smoke SPEC003; todos los cambios se revierten. Ejecutar después de 004. */
SET NOCOUNT ON;
SET XACT_ABORT ON;
IF DB_NAME() <> N'MarVirtualDb_Dev'
    THROW 51510, N'SPEC003 smoke: destino distinto de MarVirtualDb_Dev.', 1;
DECLARE @OperatorEmail NVARCHAR(512)=NULLIF(N'$(OperatorEmail)',N'');
IF @OperatorEmail IS NULL
    THROW 51511, N'SPEC003 smoke: falta SQLCMD variable OperatorEmail.', 1;
DECLARE @ApplicationId UNIQUEIDENTIFIER='B412433E-F36B-1410-89C1-007ABD9C3A9B';
DECLARE @UserId UNIQUEIDENTIFIER=(SELECT Id FROM security.Users WHERE Email=@OperatorEmail);
IF @UserId IS NULL OR (SELECT COUNT(*) FROM security.Users WHERE Email=@OperatorEmail)<>1
    THROW 51512, N'SPEC003 smoke: el operador no está presente de forma única.', 1;
IF NOT EXISTS (SELECT 1 FROM security.ApplicationUsers WHERE ApplicationId=@ApplicationId AND UserId=@UserId AND IsActive=1)
    THROW 51513, N'SPEC003 smoke: falta membership activa autorizada.', 1;
IF NOT EXISTS (SELECT 1 FROM security.Screens s JOIN security.RoleScreens rs ON rs.ScreenId=s.Id JOIN security.UserRoles ur ON ur.RoleId=rs.RoleId WHERE s.ApplicationId=@ApplicationId AND s.Code=N'ACCESOS_SISTEMAS' AND ur.ApplicationId=@ApplicationId AND ur.UserId=@UserId)
    THROW 51514, N'SPEC003 smoke: no existe grant al menú aprobado.', 1;

/* Identidad válida, invite de un uso, challenge de un uso y replay: rollback total. */
DECLARE @ExpiredCode NVARCHAR(80)=CONVERT(NVARCHAR(36),NEWID())+CONVERT(NVARCHAR(36),NEWID());
DECLARE @ExpiredCodeHash VARBINARY(32)=HASHBYTES('SHA2_256',CONVERT(VARCHAR(80),@ExpiredCode));
DECLARE @ExpiredChallenge NVARCHAR(80)=CONVERT(NVARCHAR(36),NEWID())+CONVERT(NVARCHAR(36),NEWID());
DECLARE @ExpiredChallengeHash VARBINARY(32)=HASHBYTES('SHA2_256',CONVERT(VARCHAR(80),@ExpiredChallenge));
DECLARE @Subject NVARCHAR(255)=N'SPEC003-SMOKE-'+CONVERT(NVARCHAR(36),NEWID());
DECLARE @Code NVARCHAR(80)=CONVERT(NVARCHAR(36),NEWID())+CONVERT(NVARCHAR(36),NEWID());
DECLARE @Challenge NVARCHAR(80)=CONVERT(NVARCHAR(36),NEWID())+CONVERT(NVARCHAR(36),NEWID());
DECLARE @CodeHash VARBINARY(32)=HASHBYTES('SHA2_256',CONVERT(VARCHAR(80),@Code));
DECLARE @ChallengeHash VARBINARY(32)=HASHBYTES('SHA2_256',CONVERT(VARCHAR(80),@Challenge));
DECLARE @UsedInviteSubject NVARCHAR(255)=N'SPEC003-USED-'+CONVERT(NVARCHAR(36),NEWID());
DECLARE @UsedInviteChallenge NVARCHAR(80)=CONVERT(NVARCHAR(36),NEWID())+CONVERT(NVARCHAR(36),NEWID());
DECLARE @UsedInviteChallengeHash VARBINARY(32)=HASHBYTES('SHA2_256',CONVERT(VARCHAR(80),@UsedInviteChallenge));
BEGIN TRANSACTION;
BEGIN TRY
    EXEC security.Auth_Google_StoreChallenge @ApplicationId=@ApplicationId,@ChallengeHash=@ExpiredChallengeHash;
    EXEC security.Auth_Google_CreateInvitation @ApplicationId=@ApplicationId,@OperatorEmail=@OperatorEmail,@CodeHash=@ExpiredCodeHash,@ReturnRecipient=0;
    UPDATE security.GoogleLoginInvitations SET ExpiresAt=DATEADD(MINUTE,-1,SYSUTCDATETIME()) WHERE CodeHash=@ExpiredCodeHash;
    EXEC security.Auth_Google_CompleteLogin @ApplicationId=@ApplicationId,@ProviderSubject=@UsedInviteSubject,@ChallengeHash=@ExpiredChallengeHash,@InvitationCodeHash=@ExpiredCodeHash,@ReturnSessionData=0;
    IF EXISTS (SELECT 1 FROM security.UserExternalIdentities WHERE Provider=N'Google' AND ProviderSubject=@UsedInviteSubject)
        THROW 51515, N'SPEC003 smoke: se aceptó una invitación vencida.', 1;

    EXEC security.Auth_Google_StoreChallenge @ApplicationId=@ApplicationId,@ChallengeHash=@ChallengeHash;
    EXEC security.Auth_Google_CreateInvitation @ApplicationId=@ApplicationId,@OperatorEmail=@OperatorEmail,@CodeHash=@CodeHash,@ReturnRecipient=0;
    EXEC security.Auth_Google_CompleteLogin @ApplicationId=@ApplicationId,@ProviderSubject=@Subject,@ChallengeHash=@ChallengeHash,@InvitationCodeHash=@CodeHash,@ReturnSessionData=0;
    IF NOT EXISTS (SELECT 1 FROM security.UserExternalIdentities WHERE Provider=N'Google' AND ProviderSubject=@Subject AND UserId=@UserId)
        THROW 51515, N'SPEC003 smoke: no se creó el vínculo/sesión de prueba.', 1;
    IF NOT EXISTS (SELECT 1 FROM security.UserExternalIdentities WHERE Provider=N'Google' AND ProviderSubject=@Subject AND UserId=@UserId)
       OR NOT EXISTS (SELECT 1 FROM security.GoogleLoginInvitations WHERE CodeHash=@CodeHash AND ConsumedAt IS NOT NULL)
       OR NOT EXISTS (SELECT 1 FROM security.GoogleLoginChallenges WHERE ChallengeHash=@ChallengeHash AND ConsumedAt IS NOT NULL)
        THROW 51516, N'SPEC003 smoke: vínculo, invitación o challenge no se consumió.', 1;
    EXEC security.Auth_Google_CompleteLogin @ApplicationId=@ApplicationId,@ProviderSubject=@Subject,@ChallengeHash=@ChallengeHash,@InvitationCodeHash=@CodeHash,@ReturnSessionData=0;
    IF (SELECT COUNT(*) FROM security.UserExternalIdentities WHERE Provider=N'Google' AND ProviderSubject=@Subject)<>1
        THROW 51517, N'SPEC003 smoke: el challenge se reutilizó.', 1;
    EXEC security.Auth_Google_StoreChallenge @ApplicationId=@ApplicationId,@ChallengeHash=@UsedInviteChallengeHash;
    EXEC security.Auth_Google_CompleteLogin @ApplicationId=@ApplicationId,@ProviderSubject=@UsedInviteSubject,@ChallengeHash=@UsedInviteChallengeHash,@InvitationCodeHash=@CodeHash,@ReturnSessionData=0;
    IF EXISTS (SELECT 1 FROM security.UserExternalIdentities WHERE Provider=N'Google' AND ProviderSubject=@UsedInviteSubject)
        THROW 51520, N'SPEC003 smoke: se reutilizó una invitación consumida para otra identidad.', 1;
    ROLLBACK TRANSACTION;
END TRY
BEGIN CATCH
    IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;

/* PK compuesta y FK real de security.Users: los errores son requeridos. */
DECLARE @UniqueSubject NVARCHAR(255)=N'SPEC003-PK-'+CONVERT(NVARCHAR(36),NEWID());
DECLARE @DuplicateRejected BIT=0;
BEGIN TRY
    BEGIN TRANSACTION;
    INSERT INTO security.UserExternalIdentities (UserId,Provider,ProviderSubject) VALUES (@UserId,N'Google',@UniqueSubject);
    BEGIN TRY
        INSERT INTO security.UserExternalIdentities (UserId,Provider,ProviderSubject) VALUES (@UserId,N'Google',@UniqueSubject);
    END TRY
    BEGIN CATCH
        SET @DuplicateRejected=1;
    END CATCH;
    IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
END TRY
BEGIN CATCH
    IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
IF @DuplicateRejected=0 THROW 51518, N'SPEC003 smoke: la PK no rechazó duplicado.', 1;

DECLARE @ForeignKeyRejected BIT=0;
BEGIN TRY
    INSERT INTO security.UserExternalIdentities (UserId,Provider,ProviderSubject) VALUES ('00000000-0000-0000-0000-000000000000',N'Google',N'SPEC003-INVALID-USER');
END TRY
BEGIN CATCH
    SET @ForeignKeyRejected=1;
END CATCH;
IF @ForeignKeyRejected=0 THROW 51519, N'SPEC003 smoke: la FK permitió un UserId inexistente.', 1;
SELECT N'PASS' AS Result,N'MarVirtualDb_Dev' AS DatabaseName,N'VALID_LINK_AND_ONE_USE' AS Coverage;
