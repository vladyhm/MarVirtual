-- SPEC016: modifica solo el procedimiento existente; no crea objetos de esquema.
-- Requiere el login de ejecución DEV autorizado.
SET NOCOUNT ON;
SET XACT_ABORT ON;

IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev'
    THROW 51930, N'La migración SPEC016 requiere la base DEV autorizada.', 1;

IF OBJECT_ID(N'security.Auth_Google_CompleteLogin', N'P') IS NULL
    THROW 51931, N'No existe el procedimiento Google esperado.', 1;
IF ISNULL(HAS_PERMS_BY_NAME(N'security.Auth_Google_CompleteLogin',N'OBJECT',N'ALTER'),0)<>1
    THROW 51932, N'Falta permiso ALTER sobre el procedimiento esperado.', 1;
IF CONVERT(varchar(64),HASHBYTES('SHA2_256',CONVERT(varbinary(max),OBJECT_DEFINITION(OBJECT_ID(N'security.Auth_Google_CompleteLogin',N'P')))),2)
    <>N'E5ABCB3481492B0B41DEFE602EE543352190F60A01DA4A94F326DDFE2E9A8B7E'
    THROW 51933, N'La definición activa cambió después del preflight.', 1;
GO
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

ALTER PROCEDURE security.Auth_Google_CompleteLogin
    @ApplicationId UNIQUEIDENTIFIER,
    @ProviderSubject NVARCHAR(255),
    @ChallengeHash VARBINARY(32),
    @InvitationCodeHash VARBINARY(32)=NULL,
    @ReturnSessionData BIT=1,
    @CompanyId UNIQUEIDENTIFIER=NULL,
    @ResultCode NVARCHAR(32)=NULL OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    SET @ResultCode=N'DENIED';
    IF NULLIF(@ProviderSubject,N'') IS NULL OR DATALENGTH(@ProviderSubject)>510 OR DATALENGTH(@ChallengeHash)<>32
        THROW 51430, N'Credencial de vínculo inválida.', 1;
    IF @InvitationCodeHash IS NOT NULL AND DATALENGTH(@InvitationCodeHash)<>32
        THROW 51431, N'Código de invitación inválido.', 1;

    DECLARE @Now DATETIME2(7)=SYSUTCDATETIME(), @UserId UNIQUEIDENTIFIER, @InvitationId UNIQUEIDENTIFIER;
    CREATE TABLE #FaroUser (UserId UNIQUEIDENTIFIER NOT NULL, UserName NVARCHAR(200) NOT NULL, Email NVARCHAR(512) NOT NULL, RoleName NVARCHAR(100) NULL);

    BEGIN TRY
        BEGIN TRANSACTION;
        UPDATE security.GoogleLoginChallenges WITH (UPDLOCK,ROWLOCK)
        SET ConsumedAt=@Now
        WHERE ChallengeHash=@ChallengeHash AND ApplicationId=@ApplicationId AND ConsumedAt IS NULL AND ExpiresAt>@Now;
        IF @@ROWCOUNT<>1
        BEGIN
            SET @ResultCode=N'CHALLENGE_INVALID';
            COMMIT TRANSACTION;
            RETURN;
        END;

        SELECT @UserId=UserId FROM security.UserExternalIdentities WITH (UPDLOCK,HOLDLOCK)
        WHERE Provider=N'Google' AND ProviderSubject=@ProviderSubject;

        IF @UserId IS NULL AND @InvitationCodeHash IS NOT NULL
        BEGIN
            SELECT @InvitationId=InvitationId,@UserId=UserId
            FROM security.GoogleLoginInvitations WITH (UPDLOCK,HOLDLOCK)
            WHERE CodeHash=@InvitationCodeHash AND ApplicationId=@ApplicationId
              AND ConsumedAt IS NULL AND ExpiresAt>@Now;
            IF @UserId IS NULL SET @ResultCode=N'INVITATION_INVALID';
        END;

        IF @UserId IS NULL
        BEGIN
            IF @InvitationCodeHash IS NULL SET @ResultCode=N'UNLINKED';
            COMMIT TRANSACTION;
            RETURN;
        END;

        INSERT INTO #FaroUser (UserId,UserName,Email,RoleName)
            EXEC security.Auth_Google_GetEligibleSessionUser @UserId=@UserId,@ApplicationId=@ApplicationId,@CompanyId=@CompanyId;
        IF NOT EXISTS (SELECT 1 FROM #FaroUser)
        BEGIN
            SET @ResultCode=N'NOT_ELIGIBLE';
            COMMIT TRANSACTION;
            RETURN;
        END;

        IF @InvitationId IS NOT NULL
        BEGIN
            UPDATE security.GoogleLoginInvitations SET ConsumedAt=@Now
            WHERE InvitationId=@InvitationId AND ApplicationId=@ApplicationId AND ConsumedAt IS NULL AND ExpiresAt>@Now;
            IF @@ROWCOUNT<>1 THROW 51432, N'No fue posible consumir la invitación.', 1;
            INSERT INTO security.UserExternalIdentities (UserId,Provider,ProviderSubject,CreatedAt)
                VALUES (@UserId,N'Google',@ProviderSubject,@Now);
        END;

        SET @ResultCode=N'AUTHENTICATED';
        COMMIT TRANSACTION;
        IF @ReturnSessionData=1 SELECT UserId,UserName,Email,RoleName FROM #FaroUser;
    END TRY
    BEGIN CATCH
        IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH;
END;
