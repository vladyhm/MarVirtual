/* SPEC003 — SP de elegibilidad, invite, challenge y vínculo. */
SET NOCOUNT ON;
SET XACT_ABORT ON;
BEGIN TRANSACTION;
IF DB_NAME() <> N'MarVirtualDb_Dev'
    THROW 51400, N'SPEC003: destino distinto de MarVirtualDb_Dev.', 1;
IF OBJECT_ID(N'security.UserExternalIdentities', N'U') IS NULL
   OR OBJECT_ID(N'security.GoogleLoginInvitations', N'U') IS NULL
   OR OBJECT_ID(N'security.GoogleLoginChallenges', N'U') IS NULL
    THROW 51401, N'SPEC003: faltan tablas previas.', 1;
IF OBJECT_ID(N'security.Auth_Google_GetEligibleSessionUser', N'P') IS NOT NULL
   OR OBJECT_ID(N'security.Auth_Google_StoreChallenge', N'P') IS NOT NULL
   OR OBJECT_ID(N'security.Auth_Google_CreateInvitation', N'P') IS NOT NULL
   OR OBJECT_ID(N'security.Auth_Google_CompleteLogin', N'P') IS NOT NULL
   OR OBJECT_ID(N'security.Auth_Google_BootstrapAccess', N'P') IS NOT NULL
   OR OBJECT_ID(N'security.Auth_Google_RevertBootstrapAccess', N'P') IS NOT NULL
    THROW 51402, N'SPEC003: existe un nombre de SP reservado; inspeccionar antes de continuar.', 1;
GO
CREATE PROCEDURE security.Auth_Google_GetEligibleSessionUser
    @UserId UNIQUEIDENTIFIER,
    @ApplicationId UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    SELECT u.Id AS UserId, u.UserName, u.Email, r.Name AS RoleName
    FROM security.Users u
    INNER JOIN security.ApplicationUsers au
        ON au.UserId=u.Id AND au.ApplicationId=@ApplicationId AND au.IsActive=1
    LEFT JOIN security.UserRoles ur
        ON ur.UserId=u.Id AND ur.ApplicationId=@ApplicationId
    LEFT JOIN security.Roles r
        ON r.Id=ur.RoleId AND r.ApplicationId=@ApplicationId
    WHERE u.Id=@UserId
      AND u.IsActive=1
      AND u.IsDeleted=0
      AND u.IsBlocked=0
      AND u.EmailActivated=1
      AND u.SalesActivationStatus=1
      AND EXISTS (SELECT 1 FROM security.Applications a WHERE a.Id=@ApplicationId AND a.Code=N'ELFARO' AND a.IsActive=1);
END;
GO
EXEC sys.sp_addextendedproperty @name=N'SPEC003_Owner', @value=N'SPEC003', @level0type=N'SCHEMA', @level0name=N'security', @level1type=N'PROCEDURE', @level1name=N'Auth_Google_GetEligibleSessionUser';
GO
CREATE PROCEDURE security.Auth_Google_StoreChallenge
    @ApplicationId UNIQUEIDENTIFIER,
    @ChallengeHash VARBINARY(32)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF DATALENGTH(@ChallengeHash)<>32
        THROW 51410, N'SPEC003: challenge hash inválido.', 1;
    IF NOT EXISTS (SELECT 1 FROM security.Applications WHERE Id=@ApplicationId AND Code=N'ELFARO' AND IsActive=1)
        THROW 51411, N'SPEC003: aplicación Faro inactiva o inválida.', 1;

    DECLARE @Now DATETIME2(7)=SYSUTCDATETIME();
    DELETE FROM security.GoogleLoginChallenges WHERE ExpiresAt < DATEADD(DAY,-1,@Now);
    INSERT INTO security.GoogleLoginChallenges (ChallengeHash,ApplicationId,CreatedAt,ExpiresAt)
        VALUES (@ChallengeHash,@ApplicationId,@Now,DATEADD(MINUTE,5,@Now));
    SELECT DATEADD(MINUTE,5,@Now) AS ExpiresAt;
END;
GO
EXEC sys.sp_addextendedproperty @name=N'SPEC003_Owner', @value=N'SPEC003', @level0type=N'SCHEMA', @level0name=N'security', @level1type=N'PROCEDURE', @level1name=N'Auth_Google_StoreChallenge';
GO
CREATE PROCEDURE security.Auth_Google_CreateInvitation
    @ApplicationId UNIQUEIDENTIFIER,
    @OperatorEmail NVARCHAR(512),
    @CodeHash VARBINARY(32),
    @ReturnRecipient BIT=1
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF DATALENGTH(@CodeHash)<>32
        THROW 51420, N'SPEC003: hash de invitación inválido.', 1;
    IF NOT EXISTS (SELECT 1 FROM security.Applications WHERE Id=@ApplicationId AND Code=N'ELFARO' AND IsActive=1)
        THROW 51421, N'SPEC003: aplicación Faro inactiva o inválida.', 1;

    DECLARE @UserId UNIQUEIDENTIFIER, @Email NVARCHAR(512), @Name NVARCHAR(300), @Now DATETIME2(7)=SYSUTCDATETIME();
    SELECT @UserId=u.Id,@Email=u.Email,@Name=u.Name
    FROM security.Users u
    INNER JOIN security.ApplicationUsers au ON au.UserId=u.Id AND au.ApplicationId=@ApplicationId AND au.IsActive=1
    WHERE u.Email=@OperatorEmail AND u.IsActive=1 AND u.IsDeleted=0 AND u.IsBlocked=0
      AND u.EmailActivated=1 AND u.SalesActivationStatus=1;
    IF @UserId IS NULL
        THROW 51422, N'SPEC003: el destinatario no es un operador elegible para Faro.', 1;
    IF EXISTS (SELECT 1 FROM security.UserExternalIdentities WHERE Provider=N'Google' AND UserId=@UserId)
        THROW 51423, N'SPEC003: el operador ya tiene una identidad vinculada.', 1;
    IF EXISTS (SELECT 1 FROM security.GoogleLoginInvitations WHERE ApplicationId=@ApplicationId AND UserId=@UserId AND ConsumedAt IS NULL AND ExpiresAt>@Now)
        THROW 51424, N'SPEC003: ya existe una invitación vigente.', 1;

    INSERT INTO security.GoogleLoginInvitations (ApplicationId,UserId,CodeHash,CreatedAt,ExpiresAt)
        VALUES (@ApplicationId,@UserId,@CodeHash,@Now,DATEADD(MINUTE,15,@Now));
    IF @ReturnRecipient=1
        SELECT @UserId AS UserId,@Email AS Email,@Name AS Name,DATEADD(MINUTE,15,@Now) AS ExpiresAt;
    ELSE
        SELECT N'CREATED' AS Result;
END;
GO
EXEC sys.sp_addextendedproperty @name=N'SPEC003_Owner', @value=N'SPEC003', @level0type=N'SCHEMA', @level0name=N'security', @level1type=N'PROCEDURE', @level1name=N'Auth_Google_CreateInvitation';
GO
CREATE PROCEDURE security.Auth_Google_CompleteLogin
    @ApplicationId UNIQUEIDENTIFIER,
    @ProviderSubject NVARCHAR(255),
    @ChallengeHash VARBINARY(32),
    @InvitationCodeHash VARBINARY(32)=NULL,
    @ReturnSessionData BIT=1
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
            EXEC security.Auth_Google_GetEligibleSessionUser @UserId=@UserId,@ApplicationId=@ApplicationId;
        IF NOT EXISTS (SELECT 1 FROM #FaroUser)
        BEGIN
            COMMIT TRANSACTION;
            RETURN;
        END;

        IF @InvitationId IS NOT NULL
        BEGIN
            UPDATE security.GoogleLoginInvitations SET ConsumedAt=@Now
            WHERE InvitationId=@InvitationId AND ConsumedAt IS NULL AND ExpiresAt>@Now;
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
GO
EXEC sys.sp_addextendedproperty @name=N'SPEC003_Owner', @value=N'SPEC003', @level0type=N'SCHEMA', @level0name=N'security', @level1type=N'PROCEDURE', @level1name=N'Auth_Google_CompleteLogin';
GO
CREATE PROCEDURE security.Auth_Google_BootstrapAccess
    @ApplicationId UNIQUEIDENTIFIER,
    @OperatorEmail NVARCHAR(512)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF NOT EXISTS (SELECT 1 FROM security.Applications WHERE Id=@ApplicationId AND Code=N'ELFARO' AND IsActive=1)
        THROW 51440, N'SPEC003: la aplicación no coincide con ELFARO activo.', 1;

    DECLARE @UserId UNIQUEIDENTIFIER, @RoleId INT, @ScreenId INT;
    SELECT @UserId=Id FROM security.Users
    WHERE Email=@OperatorEmail AND IsActive=1 AND IsDeleted=0 AND IsBlocked=0
      AND EmailActivated=1 AND SalesActivationStatus=1;
    IF @UserId IS NULL
        THROW 51441, N'SPEC003: el operador no existe o no cumple la elegibilidad vigente.', 1;
    IF EXISTS (SELECT 1 FROM security.ApplicationUsers WHERE ApplicationId=@ApplicationId AND UserId=@UserId)
        THROW 51442, N'SPEC003: ya existe una membership; no se altera ni se registra como grant de esta SPEC.', 1;
    IF EXISTS (SELECT 1 FROM security.Roles WHERE ApplicationId=@ApplicationId AND Name=N'FARO_ADMIN')
        THROW 51443, N'SPEC003: el rol aprobado ya existe; revisar antes de aprovisionar.', 1;
    IF EXISTS (SELECT 1 FROM security.Screens WHERE ApplicationId=@ApplicationId AND Code=N'ACCESOS_SISTEMAS')
        THROW 51444, N'SPEC003: la pantalla aprobada ya existe; revisar antes de aprovisionar.', 1;

    BEGIN TRY
        BEGIN TRANSACTION;
        INSERT INTO security.ApplicationUsers (ApplicationId,UserId) VALUES (@ApplicationId,@UserId);

        INSERT INTO security.Roles (Name,Description,ApplicationId)
            VALUES (N'FARO_ADMIN',N'Administración de accesos Faro',@ApplicationId);
        SET @RoleId=CONVERT(INT,SCOPE_IDENTITY());

        INSERT INTO security.Screens (ApplicationId,Code,Route,Title,IsActive,SortOrder)
            VALUES (@ApplicationId,N'ACCESOS_SISTEMAS',N'/administracion-accesos',N'Accesos a sistemas',1,1);
        SET @ScreenId=CONVERT(INT,SCOPE_IDENTITY());

        INSERT INTO security.RoleScreens (RoleId,ScreenId) VALUES (@RoleId,@ScreenId);
        INSERT INTO security.UserRoles (ApplicationId,UserId,RoleId,AssignedAt)
            VALUES (@ApplicationId,@UserId,@RoleId,SYSUTCDATETIME());

        COMMIT TRANSACTION;
        SELECT N'BOOTSTRAPPED' AS Result;
    END TRY
    BEGIN CATCH
        IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH;
END;
GO
EXEC sys.sp_addextendedproperty @name=N'SPEC003_Owner', @value=N'SPEC003', @level0type=N'SCHEMA', @level0name=N'security', @level1type=N'PROCEDURE', @level1name=N'Auth_Google_BootstrapAccess';
GO
CREATE PROCEDURE security.Auth_Google_RevertBootstrapAccess
    @ApplicationId UNIQUEIDENTIFIER,
    @OperatorEmail NVARCHAR(512)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    DECLARE @UserId UNIQUEIDENTIFIER, @RoleId INT, @ScreenId INT;
    SELECT @UserId=Id FROM security.Users WHERE Email=@OperatorEmail;
    IF @UserId IS NULL RETURN;
    SELECT @RoleId=Id FROM security.Roles WHERE ApplicationId=@ApplicationId AND Name=N'FARO_ADMIN';
    SELECT @ScreenId=Id FROM security.Screens WHERE ApplicationId=@ApplicationId AND Code=N'ACCESOS_SISTEMAS';

    IF EXISTS (SELECT 1 FROM security.UserExternalIdentities WHERE UserId=@UserId AND Provider=N'Google')
       OR EXISTS (SELECT 1 FROM security.GoogleLoginInvitations WHERE ApplicationId=@ApplicationId AND UserId=@UserId)
        THROW 51450, N'SPEC003 rollback: el operador ya tiene invitación o identidad; conservar el grant.', 1;
    IF @RoleId IS NOT NULL AND EXISTS (SELECT 1 FROM security.UserRoles WHERE ApplicationId=@ApplicationId AND RoleId=@RoleId AND UserId<>@UserId)
        THROW 51451, N'SPEC003 rollback: FARO_ADMIN fue asignado a otro usuario; conservar el rol.', 1;
    IF @RoleId IS NOT NULL AND EXISTS (SELECT 1 FROM security.RoleScreens WHERE RoleId=@RoleId AND ScreenId<>@ScreenId)
        THROW 51452, N'SPEC003 rollback: FARO_ADMIN tiene otras pantallas; conservar el rol.', 1;
    IF @ScreenId IS NOT NULL AND EXISTS (SELECT 1 FROM security.RoleScreens WHERE ScreenId=@ScreenId AND RoleId<>@RoleId)
        THROW 51453, N'SPEC003 rollback: la pantalla fue asignada a otro rol; conservarla.', 1;
    IF EXISTS (SELECT 1 FROM security.UserRoles WHERE ApplicationId=@ApplicationId AND UserId=@UserId AND RoleId<>ISNULL(@RoleId,-1))
        THROW 51454, N'SPEC003 rollback: el operador tiene otros roles Faro; conservar su membership.', 1;

    BEGIN TRY
        BEGIN TRANSACTION;
        IF @RoleId IS NOT NULL DELETE FROM security.UserRoles WHERE ApplicationId=@ApplicationId AND UserId=@UserId AND RoleId=@RoleId;
        IF @RoleId IS NOT NULL AND @ScreenId IS NOT NULL DELETE FROM security.RoleScreens WHERE RoleId=@RoleId AND ScreenId=@ScreenId;
        IF @ScreenId IS NOT NULL DELETE FROM security.Screens WHERE Id=@ScreenId;
        IF @RoleId IS NOT NULL DELETE FROM security.Roles WHERE Id=@RoleId;
        DELETE FROM security.ApplicationUsers WHERE ApplicationId=@ApplicationId AND UserId=@UserId;
        COMMIT TRANSACTION;
        SELECT N'REVERTED' AS Result;
    END TRY
    BEGIN CATCH
        IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH;
END;
GO
EXEC sys.sp_addextendedproperty @name=N'SPEC003_Owner', @value=N'SPEC003', @level0type=N'SCHEMA', @level0name=N'security', @level1type=N'PROCEDURE', @level1name=N'Auth_Google_RevertBootstrapAccess';
GO
COMMIT TRANSACTION;
