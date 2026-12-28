/* SPEC016 - INSTALACION AZURE / MarVirtualDb
Preparado: 2026-12-17, America/Mexico_City (UTC-06:00).
Servidor: sql-mantarraya.database.windows.net. Base: MarVirtualDb.
Ejecutar COMPLETO en SSMS. No requiere SQLCMD Mode. No contiene secretos ni GRANT.
Solo modifica security.Auth_Google_CompleteLogin; conserva los seis parametros previos.
No ejecuta el login ni envia correo; no cambia usuarios, membresias o identidades al instalar.
La reversa debe usarse junto con la API anterior; API SPEC016 requiere @ResultCode.
Confirmar respaldo/punto de restauracion antes de aplicar cambios.
*/
USE [MarVirtualDb];
GO
SET NOCOUNT ON;
SET XACT_ABORT ON;
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;

IF @@TRANCOUNT<>0 THROW 51930,N'Ejecutar sin transaccion previa abierta.',1;
BEGIN TRY
    IF DB_NAME()<>N'MarVirtualDb' THROW 51930,N'Base distinta de MarVirtualDb.',1;
    IF CONVERT(nvarchar(128),SERVERPROPERTY('ServerName')) NOT IN(N'sql-mantarraya',N'sql-mantarraya.database.windows.net')
        OR CONVERT(int,SERVERPROPERTY('EngineEdition'))<>5
        THROW 51930,N'Servidor distinto del Azure autorizado.',1;
    IF OBJECT_ID(N'security.Auth_Google_CompleteLogin',N'P') IS NULL
        THROW 51931,N'No existe el procedimiento esperado.',1;
    IF ISNULL(HAS_PERMS_BY_NAME(N'security.Auth_Google_CompleteLogin',N'OBJECT',N'ALTER'),0)<>1
        THROW 51932,N'Falta permiso ALTER sobre el procedimiento.',1;
    DECLARE @CurrentDefinition nvarchar(max)=OBJECT_DEFINITION(OBJECT_ID(N'security.Auth_Google_CompleteLogin'));
    DECLARE @CurrentHash varchar(64)=CONVERT(varchar(64),HASHBYTES('SHA2_256',CONVERT(varbinary(max),SUBSTRING(REPLACE(@CurrentDefinition,NCHAR(13)+NCHAR(10),NCHAR(10)),NULLIF(CHARINDEX(N'PROCEDURE',UPPER(REPLACE(@CurrentDefinition,NCHAR(13)+NCHAR(10),NCHAR(10)))),0),2147483647))),2);
    IF @CurrentHash=N'08060CD7030EE6B27A5F4400872ABB0ED9E4ED9163427206D06B05BC53704404'
    BEGIN
        SELECT N'YA_EN_VERSION_DESTINO' AS Resultado,DB_NAME() AS BaseDeDatos;
        RETURN;
    END;
    IF @CurrentHash IS NULL OR @CurrentHash<>N'13BBD29EF4C60B99E18157ED93FED4A969DC9D9B3D103EC19664901061B3652C'
        THROW 51933,N'La definicion cambio desde el preflight. No se aplico ningun cambio.',1;
    IF ISNULL(CONVERT(varchar(64),HASHBYTES('SHA2_256',CONVERT(varbinary(max),SUBSTRING(REPLACE(OBJECT_DEFINITION(OBJECT_ID(N'security.Auth_Google_CreateInvitation')),NCHAR(13)+NCHAR(10),NCHAR(10)),NULLIF(CHARINDEX(N'PROCEDURE',UPPER(REPLACE(OBJECT_DEFINITION(OBJECT_ID(N'security.Auth_Google_CreateInvitation')),NCHAR(13)+NCHAR(10),NCHAR(10)))),0),2147483647))),2),'')<>N'A2E6F0CF8504DB84C72E8FE5AA42AA28E60407E64176FF8F36392C8687488B8A'
        THROW 51934,N'Una dependencia Google cambio desde el preflight.',1;
    IF ISNULL(CONVERT(varchar(64),HASHBYTES('SHA2_256',CONVERT(varbinary(max),SUBSTRING(REPLACE(OBJECT_DEFINITION(OBJECT_ID(N'security.Auth_Google_GetEligibleSessionUser')),NCHAR(13)+NCHAR(10),NCHAR(10)),NULLIF(CHARINDEX(N'PROCEDURE',UPPER(REPLACE(OBJECT_DEFINITION(OBJECT_ID(N'security.Auth_Google_GetEligibleSessionUser')),NCHAR(13)+NCHAR(10),NCHAR(10)))),0),2147483647))),2),'')<>N'D954E309CFDD025F88D5AD1828E787DF5B3C00713CE52BE243362B197B3E6A6B'
        THROW 51934,N'Una dependencia Google cambio desde el preflight.',1;
    IF OBJECT_ID(N'security.GoogleLoginChallenges',N'U') IS NULL THROW 51935,N'Falta una tabla Google existente requerida.',1;
    IF OBJECT_ID(N'security.GoogleLoginInvitations',N'U') IS NULL THROW 51935,N'Falta una tabla Google existente requerida.',1;
    IF OBJECT_ID(N'security.UserExternalIdentities',N'U') IS NULL THROW 51935,N'Falta una tabla Google existente requerida.',1;

    BEGIN TRANSACTION;
    DECLARE @Definition nvarchar(max)=N'ALTER PROCEDURE security.Auth_Google_CompleteLogin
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
    SET @ResultCode=N''DENIED'';
    IF NULLIF(@ProviderSubject,N'''') IS NULL OR DATALENGTH(@ProviderSubject)>510 OR DATALENGTH(@ChallengeHash)<>32
        THROW 51430, N''Credencial de vínculo inválida.'', 1;
    IF @InvitationCodeHash IS NOT NULL AND DATALENGTH(@InvitationCodeHash)<>32
        THROW 51431, N''Código de invitación inválido.'', 1;

    DECLARE @Now DATETIME2(7)=SYSUTCDATETIME(), @UserId UNIQUEIDENTIFIER, @InvitationId UNIQUEIDENTIFIER;
    CREATE TABLE #FaroUser (UserId UNIQUEIDENTIFIER NOT NULL, UserName NVARCHAR(200) NOT NULL, Email NVARCHAR(512) NOT NULL, RoleName NVARCHAR(100) NULL);

    BEGIN TRY
        BEGIN TRANSACTION;
        UPDATE security.GoogleLoginChallenges WITH (UPDLOCK,ROWLOCK)
        SET ConsumedAt=@Now
        WHERE ChallengeHash=@ChallengeHash AND ApplicationId=@ApplicationId AND ConsumedAt IS NULL AND ExpiresAt>@Now;
        IF @@ROWCOUNT<>1
        BEGIN
            SET @ResultCode=N''CHALLENGE_INVALID'';
            COMMIT TRANSACTION;
            RETURN;
        END;

        SELECT @UserId=UserId FROM security.UserExternalIdentities WITH (UPDLOCK,HOLDLOCK)
        WHERE Provider=N''Google'' AND ProviderSubject=@ProviderSubject;

        IF @UserId IS NULL AND @InvitationCodeHash IS NOT NULL
        BEGIN
            SELECT @InvitationId=InvitationId,@UserId=UserId
            FROM security.GoogleLoginInvitations WITH (UPDLOCK,HOLDLOCK)
            WHERE CodeHash=@InvitationCodeHash AND ApplicationId=@ApplicationId
              AND ConsumedAt IS NULL AND ExpiresAt>@Now;
            IF @UserId IS NULL SET @ResultCode=N''INVITATION_INVALID'';
        END;

        IF @UserId IS NULL
        BEGIN
            IF @InvitationCodeHash IS NULL SET @ResultCode=N''UNLINKED'';
            COMMIT TRANSACTION;
            RETURN;
        END;

        INSERT INTO #FaroUser (UserId,UserName,Email,RoleName)
            EXEC security.Auth_Google_GetEligibleSessionUser @UserId=@UserId,@ApplicationId=@ApplicationId,@CompanyId=@CompanyId;
        IF NOT EXISTS (SELECT 1 FROM #FaroUser)
        BEGIN
            SET @ResultCode=N''NOT_ELIGIBLE'';
            COMMIT TRANSACTION;
            RETURN;
        END;

        IF @InvitationId IS NOT NULL
        BEGIN
            UPDATE security.GoogleLoginInvitations SET ConsumedAt=@Now
            WHERE InvitationId=@InvitationId AND ApplicationId=@ApplicationId AND ConsumedAt IS NULL AND ExpiresAt>@Now;
            IF @@ROWCOUNT<>1 THROW 51432, N''No fue posible consumir la invitación.'', 1;
            INSERT INTO security.UserExternalIdentities (UserId,Provider,ProviderSubject,CreatedAt)
                VALUES (@UserId,N''Google'',@ProviderSubject,@Now);
        END;

        SET @ResultCode=N''AUTHENTICATED'';
        COMMIT TRANSACTION;
        IF @ReturnSessionData=1 SELECT UserId,UserName,Email,RoleName FROM #FaroUser;
    END TRY
    BEGIN CATCH
        IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH;
END;
';
    EXEC sys.sp_executesql @Definition;
    IF ISNULL(CONVERT(varchar(64),HASHBYTES('SHA2_256',CONVERT(varbinary(max),SUBSTRING(REPLACE(OBJECT_DEFINITION(OBJECT_ID(N'security.Auth_Google_CompleteLogin')),NCHAR(13)+NCHAR(10),NCHAR(10)),NULLIF(CHARINDEX(N'PROCEDURE',UPPER(REPLACE(OBJECT_DEFINITION(OBJECT_ID(N'security.Auth_Google_CompleteLogin')),NCHAR(13)+NCHAR(10),NCHAR(10)))),0),2147483647))),2),'')<>N'08060CD7030EE6B27A5F4400872ABB0ED9E4ED9163427206D06B05BC53704404'
        THROW 51936,N'La definicion posterior no coincide; se revierte la transaccion.',1;
    IF NOT EXISTS(SELECT 1 FROM sys.parameters WHERE object_id=OBJECT_ID(N'security.Auth_Google_CompleteLogin') AND name=N'@ResultCode' AND is_output=1 AND TYPE_NAME(user_type_id)=N'nvarchar' AND max_length=64)
        THROW 51937,N'Firma de ResultCode inesperada; se revierte la transaccion.',1;
    COMMIT TRANSACTION;
    SELECT N'INSTALACION_OK' AS Resultado,DB_NAME() AS BaseDeDatos,N'security.Auth_Google_CompleteLogin' AS Procedimiento;
    SELECT p.parameter_id AS Orden,p.name AS Parametro,TYPE_NAME(p.user_type_id) AS Tipo,p.max_length AS LongitudBytes,p.is_output AS EsSalida
    FROM sys.parameters p WHERE p.object_id=OBJECT_ID(N'security.Auth_Google_CompleteLogin') ORDER BY p.parameter_id;
END TRY
BEGIN CATCH
    IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
GO
