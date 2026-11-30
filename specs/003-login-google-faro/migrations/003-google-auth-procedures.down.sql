/* Reversión de SP SPEC003; no reemplaza ni retira SP preexistentes. */
SET NOCOUNT ON;
SET XACT_ABORT ON;
IF DB_NAME() <> N'MarVirtualDb_Dev'
    THROW 51460, N'SPEC003 rollback: destino distinto de MarVirtualDb_Dev.', 1;
DECLARE @Names TABLE (Name SYSNAME NOT NULL);
INSERT INTO @Names (Name) VALUES
 (N'Auth_Google_RevertBootstrapAccess'),
 (N'Auth_Google_BootstrapAccess'),
 (N'Auth_Google_CompleteLogin'),
 (N'Auth_Google_CreateInvitation'),
 (N'Auth_Google_StoreChallenge'),
 (N'Auth_Google_GetEligibleSessionUser');
IF EXISTS (
    SELECT 1 FROM @Names n JOIN sys.procedures p ON p.object_id=OBJECT_ID(N'security.'+n.Name)
    WHERE NOT EXISTS (SELECT 1 FROM sys.extended_properties e WHERE e.name=N'SPEC003_Owner' AND e.value=N'SPEC003' AND e.major_id=p.object_id)
)
    THROW 51461, N'SPEC003 rollback: uno o más SP no pertenecen a esta entrega.', 1;
BEGIN TRANSACTION;
IF OBJECT_ID(N'security.Auth_Google_RevertBootstrapAccess',N'P') IS NOT NULL DROP PROCEDURE security.Auth_Google_RevertBootstrapAccess;
IF OBJECT_ID(N'security.Auth_Google_BootstrapAccess',N'P') IS NOT NULL DROP PROCEDURE security.Auth_Google_BootstrapAccess;
IF OBJECT_ID(N'security.Auth_Google_CompleteLogin',N'P') IS NOT NULL DROP PROCEDURE security.Auth_Google_CompleteLogin;
IF OBJECT_ID(N'security.Auth_Google_CreateInvitation',N'P') IS NOT NULL DROP PROCEDURE security.Auth_Google_CreateInvitation;
IF OBJECT_ID(N'security.Auth_Google_StoreChallenge',N'P') IS NOT NULL DROP PROCEDURE security.Auth_Google_StoreChallenge;
IF OBJECT_ID(N'security.Auth_Google_GetEligibleSessionUser',N'P') IS NOT NULL DROP PROCEDURE security.Auth_Google_GetEligibleSessionUser;
COMMIT TRANSACTION;
SELECT N'REVERTED' AS Result, DB_NAME() AS DatabaseName;
