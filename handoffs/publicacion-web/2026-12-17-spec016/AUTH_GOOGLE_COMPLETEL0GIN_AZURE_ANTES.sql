CREATE   PROCEDURE security.Auth_Google_CompleteLogin
    @ApplicationId UNIQUEIDENTIFIER,
    @ProviderSubject NVARCHAR(255),
    @ChallengeHash VARBINARY(32),
    @InvitationCodeHash VARBINARY(32)=NULL,
    @ReturnSessionData BIT=1,
    @CompanyId UNIQUEIDENTIFIER=NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF NULLIF(@ProviderSubject,N'') IS NULL OR DATALENGTH(@ProviderSubject)>510 OR DATALENGTH(@ChallengeHash)<>32
        THROW 51430, N'SPEC003: credencial de vínculo inválida.', 1;
    IF @InvitationCodeHash IS NOT NULL AND DATALENGTH(@InvitationCodeHash)<>32
        THROW 51431, N'SPEC003: código de invitación inválido.', 1;

    DECLARE @Now DATETIME2(7)=SYSUTCDATETIME(), @UserId UNIQUEIDENTIFIER, @InvitationId UNIQUEIDENTIFIER;
    CREATE TABLE #FaroUser (UserId UNIQUEIDENTIFIER NOT NULL, UserName NVARCHAR(200) NOT NULL, Email NVARCHAR(512) NOT NULL, RoleName NVARCHAR(100) NULL);

    BEGIN TRY
        BEGIN TRANSACTION;
        UPDATE security.GoogleLoginChallenges WITH (UPDLOCK,ROWLOCK)
        SET ConsumedAt=@Now
        WHERE ChallengeHash=@ChallengeHash AND ApplicationId=@ApplicationId AND ConsumedAt IS NULL AND ExpiresAt>@Now;
        IF @@ROWCOUNT<>1
        BEGIN
            COMMIT TRANSACTION;
            RETURN;
        END;

        SELECT @UserId=UserId
        FROM security.UserExternalIdentities WITH (UPDLOCK,HOLDLOCK)
        WHERE Provider=N'Google' AND ProviderSubject=@ProviderSubject;

        IF @UserId IS NULL AND @InvitationCodeHash IS NOT NULL
        BEGIN
            SELECT @InvitationId=InvitationId,@UserId=UserId
            FROM security.GoogleLoginInvitations WITH (UPDLOCK,HOLDLOCK)
            WHERE CodeHash=@InvitationCodeHash AND ApplicationId=@ApplicationId
              AND ConsumedAt IS NULL AND ExpiresAt>@Now;
        END;

        IF @UserId IS NULL
        BEGIN
            COMMIT TRANSACTION;
            RETURN;
        END;

        INSERT INTO #FaroUser (UserId,UserName,Email,RoleName)
            EXEC security.Auth_Google_GetEligibleSessionUser @UserId=@UserId,@ApplicationId=@ApplicationId,@CompanyId=@CompanyId;
        IF NOT EXISTS (SELECT 1 FROM #FaroUser)
        BEGIN
            COMMIT TRANSACTION;
            RETURN;
        END;

        IF @InvitationId IS NOT NULL
        BEGIN
            UPDATE security.GoogleLoginInvitations SET ConsumedAt=@Now
            WHERE InvitationId=@InvitationId AND ApplicationId=@ApplicationId AND ConsumedAt IS NULL AND ExpiresAt>@Now;
            IF @@ROWCOUNT<>1
                THROW 51432, N'SPEC003: no fue posible consumir la invitación.', 1;
            INSERT INTO security.UserExternalIdentities (UserId,Provider,ProviderSubject,CreatedAt)
                VALUES (@UserId,N'Google',@ProviderSubject,@Now);
        END;

        COMMIT TRANSACTION;
        IF @ReturnSessionData=1
            SELECT UserId,UserName,Email,RoleName FROM #FaroUser;
    END TRY
    BEGIN CATCH
        IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH;
END;
