/* Reversión SPEC003. Aborta si hay invitaciones/challenges persistidos. */
SET NOCOUNT ON;
SET XACT_ABORT ON;
IF DB_NAME() <> N'MarVirtualDb_Dev'
    THROW 51310, N'SPEC003 rollback: destino distinto de MarVirtualDb_Dev.', 1;
IF OBJECT_ID(N'security.GoogleLoginInvitations', N'U') IS NOT NULL
BEGIN
    IF EXISTS (SELECT 1 FROM security.GoogleLoginInvitations)
        THROW 51311, N'SPEC003 rollback: hay invitaciones; no se elimina la tabla.', 1;
    IF NOT EXISTS (SELECT 1 FROM sys.extended_properties WHERE name=N'SPEC003_Owner' AND value=N'SPEC003' AND major_id=OBJECT_ID(N'security.GoogleLoginInvitations'))
        THROW 51312, N'SPEC003 rollback: la tabla no está marcada como propiedad de SPEC003.', 1;
END;
IF OBJECT_ID(N'security.GoogleLoginChallenges', N'U') IS NOT NULL
BEGIN
    IF EXISTS (SELECT 1 FROM security.GoogleLoginChallenges)
        THROW 51313, N'SPEC003 rollback: hay challenges; no se elimina la tabla.', 1;
    IF NOT EXISTS (SELECT 1 FROM sys.extended_properties WHERE name=N'SPEC003_Owner' AND value=N'SPEC003' AND major_id=OBJECT_ID(N'security.GoogleLoginChallenges'))
        THROW 51314, N'SPEC003 rollback: la tabla no está marcada como propiedad de SPEC003.', 1;
END;
BEGIN TRANSACTION;
IF OBJECT_ID(N'security.GoogleLoginInvitations', N'U') IS NOT NULL DROP TABLE security.GoogleLoginInvitations;
IF OBJECT_ID(N'security.GoogleLoginChallenges', N'U') IS NOT NULL DROP TABLE security.GoogleLoginChallenges;
COMMIT TRANSACTION;
SELECT N'REVERTED' AS Result, DB_NAME() AS DatabaseName;
