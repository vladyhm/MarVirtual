/* SPEC 003 — objetos de invitación/challenge. Destino exclusivo DEV. */
SET NOCOUNT ON;
SET XACT_ABORT ON;
IF DB_NAME() <> N'MarVirtualDb_Dev'
    THROW 51300, N'SPEC003: destino distinto de MarVirtualDb_Dev.', 1;
IF OBJECT_ID(N'security.UserExternalIdentities', N'U') IS NULL
    THROW 51301, N'SPEC003: ejecutar primero la migración de identidades.', 1;
IF OBJECT_ID(N'security.GoogleLoginInvitations', N'U') IS NOT NULL
   OR OBJECT_ID(N'security.GoogleLoginChallenges', N'U') IS NOT NULL
    THROW 51302, N'SPEC003: existe un objeto con nombre reservado; inspeccionar antes de continuar.', 1;

BEGIN TRANSACTION;
CREATE TABLE security.GoogleLoginInvitations
(
    InvitationId UNIQUEIDENTIFIER NOT NULL CONSTRAINT DF_GoogleLoginInvitations_Id DEFAULT NEWSEQUENTIALID(),
    ApplicationId UNIQUEIDENTIFIER NOT NULL,
    UserId UNIQUEIDENTIFIER NOT NULL,
    CodeHash VARBINARY(32) NOT NULL,
    CreatedAt DATETIME2(7) NOT NULL CONSTRAINT DF_GoogleLoginInvitations_CreatedAt DEFAULT SYSUTCDATETIME(),
    ExpiresAt DATETIME2(7) NOT NULL,
    ConsumedAt DATETIME2(7) NULL,
    CONSTRAINT PK_GoogleLoginInvitations PRIMARY KEY CLUSTERED (InvitationId),
    CONSTRAINT UQ_GoogleLoginInvitations_CodeHash UNIQUE (CodeHash),
    CONSTRAINT FK_GoogleLoginInvitations_Applications FOREIGN KEY (ApplicationId) REFERENCES security.Applications(Id),
    CONSTRAINT FK_GoogleLoginInvitations_Users FOREIGN KEY (UserId) REFERENCES security.Users(Id)
);
EXEC sys.sp_addextendedproperty @name=N'SPEC003_Owner', @value=N'SPEC003', @level0type=N'SCHEMA', @level0name=N'security', @level1type=N'TABLE', @level1name=N'GoogleLoginInvitations';

CREATE TABLE security.GoogleLoginChallenges
(
    ChallengeHash VARBINARY(32) NOT NULL,
    ApplicationId UNIQUEIDENTIFIER NOT NULL,
    CreatedAt DATETIME2(7) NOT NULL CONSTRAINT DF_GoogleLoginChallenges_CreatedAt DEFAULT SYSUTCDATETIME(),
    ExpiresAt DATETIME2(7) NOT NULL,
    ConsumedAt DATETIME2(7) NULL,
    CONSTRAINT PK_GoogleLoginChallenges PRIMARY KEY CLUSTERED (ChallengeHash),
    CONSTRAINT FK_GoogleLoginChallenges_Applications FOREIGN KEY (ApplicationId) REFERENCES security.Applications(Id)
);
EXEC sys.sp_addextendedproperty @name=N'SPEC003_Owner', @value=N'SPEC003', @level0type=N'SCHEMA', @level0name=N'security', @level1type=N'TABLE', @level1name=N'GoogleLoginChallenges';
COMMIT TRANSACTION;
SELECT N'CREATED' AS Result, DB_NAME() AS DatabaseName;
