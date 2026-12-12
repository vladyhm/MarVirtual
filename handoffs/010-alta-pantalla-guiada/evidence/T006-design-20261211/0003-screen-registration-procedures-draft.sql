/*
SPEC010 / T006 — BORRADOR DE SP PARAMETRIZADOS PARA REVISION
NO EJECUTAR. Requiere revisión funcional/SQL y autorización PO específica.
El llamador API valida JWT, política FARO_ADMIN/ELFARO y deriva ambos GUID
de claims firmados (sub, applicationId); nunca recibe estos valores del body.
Sin permisos directos de tabla para el principal de API.

Decisiones vigentes: SKIP_TITLE/SKIP_SORT_ORDER omiten campos opcionales;
NOT_FOUND cubre operación ausente/inaccesible y UNKNOWN es local de transporte;
sin purga en esta SPEC para conservar idempotencia. Revision inicia en 1 y
Capture permite correcciones en REVIEW manteniendo esa etapa.
Confirm es la única rutina que inserta security.Screens.
*/
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistrationOperations',N'U') IS NULL
    THROW 51800, 'T006 draft requires the reviewed operation table.', 1;
IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_Open',N'P') IS NOT NULL
 OR OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_Capture',N'P') IS NOT NULL
 OR OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_View',N'P') IS NOT NULL
 OR OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_Confirm',N'P') IS NOT NULL
 OR OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_Status',N'P') IS NOT NULL
   OR OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_Cancel',N'P') IS NOT NULL
   OR OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_SearchApplications',N'P') IS NOT NULL
    THROW 51800, 'T006 draft refuses to overwrite an existing procedure.', 1;
GO

CREATE OR ALTER PROCEDURE [MARVIRTUAL].[ScreenRegistration_Open]
    @OperatorUserId uniqueidentifier,
    @SessionApplicationId uniqueidentifier,
    @CreationRequestId uniqueidentifier
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF @OperatorUserId IS NULL OR @SessionApplicationId IS NULL OR @CreationRequestId IS NULL
        THROW 51801, 'Invalid operation key.', 1;

    DECLARE @OperationId uniqueidentifier, @ConversationId uniqueidentifier,
            @ViewId uniqueidentifier, @Now datetime2(7)=SYSUTCDATETIME();
    BEGIN TRY
        SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
        BEGIN TRANSACTION;
        SELECT @OperationId=OperationId, @ConversationId=ConversationId, @ViewId=ViewId
        FROM [MARVIRTUAL].[ScreenRegistrationOperations] WITH (UPDLOCK, HOLDLOCK)
        WHERE UserId=@OperatorUserId AND SessionApplicationId=@SessionApplicationId
          AND CreationRequestId=@CreationRequestId;

        IF @OperationId IS NULL
        BEGIN
            SET @OperationId=NEWID(); SET @ConversationId=NEWID(); SET @ViewId=NEWID();
            INSERT [MARVIRTUAL].[ScreenRegistrationOperations]
                (OperationId,UserId,SessionApplicationId,CreationRequestId,ConversationId,ViewId,
                 CurrentStep,Status,CreatedAtUtc,UpdatedAtUtc,ExpiresAtUtc)
            VALUES
                (@OperationId,@OperatorUserId,@SessionApplicationId,@CreationRequestId,
                 @ConversationId,@ViewId,'APPLICATION','PENDING',@Now,@Now,DATEADD(hour,24,@Now));
        END
        ELSE
        BEGIN
            UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
            SET Status='EXPIRED', UpdatedAtUtc=@Now
            WHERE OperationId=@OperationId AND Status='PENDING' AND ExpiresAtUtc<=@Now;
        END;

        COMMIT TRANSACTION;
        SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
        SELECT OperationId,ConversationId,ViewId,CurrentStep,Status,Revision,
               TargetApplicationId,Code,Route,Title,SortOrder,ResultScreenId,ExpiresAtUtc
        FROM [MARVIRTUAL].[ScreenRegistrationOperations]
        WHERE OperationId=@OperationId AND UserId=@OperatorUserId
          AND SessionApplicationId=@SessionApplicationId;
    END TRY
    BEGIN CATCH
        IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
        SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
        THROW;
    END CATCH;
END;
GO

CREATE OR ALTER PROCEDURE [MARVIRTUAL].[ScreenRegistration_Capture]
    @OperatorUserId uniqueidentifier,
    @SessionApplicationId uniqueidentifier,
    @OperationId uniqueidentifier,
    @ConversationId uniqueidentifier,
    @ViewId uniqueidentifier,
    @ExpectedRevision int,
    @Field varchar(24),
    @Value nvarchar(4000)=NULL
AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    DECLARE @Now datetime2(7)=SYSUTCDATETIME(), @Status varchar(12),
            @Step varchar(24), @Revision int, @AppId uniqueidentifier;
    BEGIN TRY
        BEGIN TRANSACTION;
        SELECT @Status=Status,@Step=CurrentStep,@Revision=Revision,@AppId=TargetApplicationId
        FROM [MARVIRTUAL].[ScreenRegistrationOperations] WITH (UPDLOCK,HOLDLOCK)
        WHERE OperationId=@OperationId AND UserId=@OperatorUserId
          AND SessionApplicationId=@SessionApplicationId
          AND ConversationId=@ConversationId AND ViewId=@ViewId;
        IF @Status IS NULL THROW 51804, 'Operation is unavailable.', 1;
        IF @Status='PENDING' AND EXISTS
           (SELECT 1 FROM [MARVIRTUAL].[ScreenRegistrationOperations]
            WHERE OperationId=@OperationId AND ExpiresAtUtc<=@Now)
        BEGIN
            UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
            SET Status='EXPIRED',UpdatedAtUtc=@Now
            WHERE OperationId=@OperationId;
            COMMIT TRANSACTION;
            SELECT OperationId,ConversationId,ViewId,CurrentStep,Status,Revision,
                   TargetApplicationId,Code,Route,Title,SortOrder,ResultScreenId,ExpiresAtUtc
            FROM [MARVIRTUAL].[ScreenRegistrationOperations]
            WHERE OperationId=@OperationId AND UserId=@OperatorUserId
              AND SessionApplicationId=@SessionApplicationId;
            RETURN;
        END;
        IF @Status<>'PENDING'
        BEGIN
            COMMIT TRANSACTION;
            SELECT OperationId,ConversationId,ViewId,CurrentStep,Status,Revision,
                   TargetApplicationId,Code,Route,Title,SortOrder,ResultScreenId,ExpiresAtUtc
            FROM [MARVIRTUAL].[ScreenRegistrationOperations]
            WHERE OperationId=@OperationId AND UserId=@OperatorUserId
              AND SessionApplicationId=@SessionApplicationId;
            RETURN;
        END;
        IF @ExpectedRevision<>@Revision THROW 51807, 'Revision conflict.', 1;

        IF @Field='APPLICATION' AND @Step='APPLICATION'
        BEGIN
            SET @AppId=TRY_CONVERT(uniqueidentifier,@Value);
            IF @AppId IS NULL OR NOT EXISTS
                (SELECT 1 FROM [security].[Applications] WHERE Id=@AppId AND IsActive=1)
                THROW 51801, 'Selected application is invalid.', 1;
            UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
              SET TargetApplicationId=@AppId,
                  CurrentStep=CASE WHEN @Step='REVIEW' THEN 'REVIEW' ELSE 'CODE' END,
                  Revision=Revision+1,UpdatedAtUtc=@Now
            WHERE OperationId=@OperationId;
        END
        ELSE IF @Field='CODE' AND @Step IN ('CODE','REVIEW') AND @AppId IS NOT NULL AND NULLIF(LTRIM(RTRIM(@Value)),N'') IS NOT NULL AND LEN(@Value)<=80
            UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
            SET Code=LTRIM(RTRIM(@Value)),CurrentStep=CASE WHEN @Step='REVIEW' THEN 'REVIEW' ELSE 'ROUTE' END,
                Revision=Revision+1,UpdatedAtUtc=@Now
            WHERE OperationId=@OperationId;
        ELSE IF @Field='ROUTE' AND @Step IN ('ROUTE','REVIEW') AND @AppId IS NOT NULL AND NULLIF(LTRIM(RTRIM(@Value)),N'') IS NOT NULL AND LEN(@Value)<=200
            UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
            SET Route=LTRIM(RTRIM(@Value)),CurrentStep=CASE WHEN @Step='REVIEW' THEN 'REVIEW' ELSE 'TITLE_OPTIONAL' END,
                Revision=Revision+1,UpdatedAtUtc=@Now
            WHERE OperationId=@OperationId;
        ELSE IF @Field='TITLE' AND @Step IN ('TITLE_OPTIONAL','REVIEW') AND @Value IS NOT NULL AND LEN(@Value)<=120
            UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
            SET Title=@Value,CurrentStep=CASE WHEN @Step='REVIEW' THEN 'REVIEW' ELSE 'SORT_ORDER_OPTIONAL' END,
                Revision=Revision+1,UpdatedAtUtc=@Now
            WHERE OperationId=@OperationId;
        ELSE IF @Field='SKIP_TITLE' AND @Step IN ('TITLE_OPTIONAL','REVIEW') AND @Value IS NULL
            UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
            SET Title=NULL,CurrentStep=CASE WHEN @Step='REVIEW' THEN 'REVIEW' ELSE 'SORT_ORDER_OPTIONAL' END,
                Revision=Revision+1,UpdatedAtUtc=@Now
            WHERE OperationId=@OperationId;
        ELSE IF @Field='SORT_ORDER' AND @Step IN ('SORT_ORDER_OPTIONAL','REVIEW') AND TRY_CONVERT(int,@Value) IS NOT NULL
            UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
            SET SortOrder=TRY_CONVERT(int,@Value),CurrentStep='REVIEW',Revision=Revision+1,UpdatedAtUtc=@Now
            WHERE OperationId=@OperationId;
        ELSE IF @Field='SKIP_SORT_ORDER' AND @Step IN ('SORT_ORDER_OPTIONAL','REVIEW') AND @Value IS NULL
            UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
            SET SortOrder=NULL,CurrentStep='REVIEW',Revision=Revision+1,UpdatedAtUtc=@Now
            WHERE OperationId=@OperationId;
        ELSE THROW 51801, 'Field does not match the current step or is invalid.', 1;

        COMMIT TRANSACTION;
        SELECT OperationId,ConversationId,ViewId,CurrentStep,Status,Revision,
               TargetApplicationId,Code,Route,Title,SortOrder,ResultScreenId,ExpiresAtUtc
        FROM [MARVIRTUAL].[ScreenRegistrationOperations]
        WHERE OperationId=@OperationId AND UserId=@OperatorUserId
          AND SessionApplicationId=@SessionApplicationId;
    END TRY
    BEGIN CATCH
        IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH;
END;
GO

CREATE OR ALTER PROCEDURE [MARVIRTUAL].[ScreenRegistration_View]
    @OperatorUserId uniqueidentifier,
    @SessionApplicationId uniqueidentifier,
    @OperationId uniqueidentifier,
    @ConversationId uniqueidentifier,
    @ViewId uniqueidentifier
AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    DECLARE @Now datetime2(7)=SYSUTCDATETIME();
    BEGIN TRANSACTION;
    UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
    SET Status='EXPIRED',UpdatedAtUtc=@Now
    WHERE OperationId=@OperationId AND UserId=@OperatorUserId
      AND SessionApplicationId=@SessionApplicationId AND ConversationId=@ConversationId
      AND ViewId=@ViewId AND Status='PENDING' AND ExpiresAtUtc<=@Now;
    SELECT OperationId,ConversationId,ViewId,CurrentStep,Status,Revision,
           TargetApplicationId,Code,Route,Title,SortOrder,ResultScreenId,ExpiresAtUtc
    FROM [MARVIRTUAL].[ScreenRegistrationOperations]
    WHERE OperationId=@OperationId AND UserId=@OperatorUserId
      AND SessionApplicationId=@SessionApplicationId AND ConversationId=@ConversationId AND ViewId=@ViewId;
    COMMIT TRANSACTION;
END;
GO

CREATE OR ALTER PROCEDURE [MARVIRTUAL].[ScreenRegistration_Confirm]
    @OperatorUserId uniqueidentifier,
    @SessionApplicationId uniqueidentifier,
    @OperationId uniqueidentifier,
    @ConversationId uniqueidentifier,
    @ViewId uniqueidentifier,
    @ExpectedRevision int
AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    DECLARE @Now datetime2(7)=SYSUTCDATETIME(), @Status varchar(12),@Step varchar(24),
            @Revision int,@AppId uniqueidentifier,@Code nvarchar(80),@Route nvarchar(200),
            @Title nvarchar(120),@SortOrder int,@ScreenId int;
    BEGIN TRY
        SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
        BEGIN TRANSACTION;
        SELECT @Status=Status,@Step=CurrentStep,@Revision=Revision,@AppId=TargetApplicationId,
               @Code=Code,@Route=Route,@Title=Title,@SortOrder=SortOrder,@ScreenId=ResultScreenId
        FROM [MARVIRTUAL].[ScreenRegistrationOperations] WITH (UPDLOCK,HOLDLOCK)
        WHERE OperationId=@OperationId AND UserId=@OperatorUserId
          AND SessionApplicationId=@SessionApplicationId
          AND ConversationId=@ConversationId AND ViewId=@ViewId;
        IF @Status IS NULL THROW 51804, 'Operation is unavailable.', 1;
        IF @Status='COMMITTED'
        BEGIN
            COMMIT TRANSACTION; SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
            SELECT 'COMMITTED' AS Status,@ScreenId AS ResultScreenId; RETURN;
        END;
        IF @Status='PENDING' AND EXISTS
           (SELECT 1 FROM [MARVIRTUAL].[ScreenRegistrationOperations]
            WHERE OperationId=@OperationId AND ExpiresAtUtc<=@Now)
        BEGIN
            UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
            SET Status='EXPIRED',UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
            COMMIT TRANSACTION; SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
            SELECT 'EXPIRED' AS Status,CAST(NULL AS int) AS ResultScreenId; RETURN;
        END;
        IF @Status<>'PENDING' THROW 51808, 'Operation is terminal or expired.', 1;
        IF @Revision<>@ExpectedRevision OR @Step<>'REVIEW' OR @AppId IS NULL
           OR @Code IS NULL OR @Route IS NULL
            THROW 51807, 'Operation is incomplete or revision changed.', 1;
        IF NOT EXISTS (SELECT 1 FROM [security].[Applications] WHERE Id=@AppId AND IsActive=1)
            THROW 51801, 'Selected application is unavailable.', 1;
        /* El índice único de App+Code y SERIALIZABLE protegen concurrencia. */
        IF EXISTS (SELECT 1 FROM [security].[Screens] WITH (UPDLOCK,HOLDLOCK)
                   WHERE ApplicationId=@AppId AND Code=@Code)
            THROW 51809, 'CODE_ALREADY_EXISTS', 1;
        INSERT [security].[Screens](ApplicationId,Code,Route,Title,SortOrder)
        VALUES(@AppId,@Code,@Route,@Title,@SortOrder);
        SET @ScreenId=CONVERT(int,SCOPE_IDENTITY());
        UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
        SET Status='COMMITTED',ResultScreenId=@ScreenId,CurrentStep='DONE',
            Revision=Revision+1,UpdatedAtUtc=@Now
        WHERE OperationId=@OperationId AND Status='PENDING';
        IF @@ROWCOUNT<>1 THROW 51807, 'Operation terminal transition failed.', 1;
        COMMIT TRANSACTION;
        SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
        SELECT 'COMMITTED' AS Status,@ScreenId AS ResultScreenId;
    END TRY
    BEGIN CATCH
        IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
        SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
        THROW;
    END CATCH;
END;
GO

CREATE OR ALTER PROCEDURE [MARVIRTUAL].[ScreenRegistration_Status]
    @OperatorUserId uniqueidentifier,
    @SessionApplicationId uniqueidentifier,
    @OperationId uniqueidentifier
AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    DECLARE @Now datetime2(7)=SYSUTCDATETIME();
    BEGIN TRANSACTION;
    UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
    SET Status='EXPIRED',UpdatedAtUtc=@Now
    WHERE OperationId=@OperationId AND UserId=@OperatorUserId
      AND SessionApplicationId=@SessionApplicationId AND Status='PENDING' AND ExpiresAtUtc<=@Now;
    SELECT OperationId,Status,ResultScreenId,Revision,ExpiresAtUtc
    FROM [MARVIRTUAL].[ScreenRegistrationOperations]
    WHERE OperationId=@OperationId AND UserId=@OperatorUserId
      AND SessionApplicationId=@SessionApplicationId;
    COMMIT TRANSACTION;
END;
GO

CREATE OR ALTER PROCEDURE [MARVIRTUAL].[ScreenRegistration_Cancel]
    @OperatorUserId uniqueidentifier,
    @SessionApplicationId uniqueidentifier,
    @OperationId uniqueidentifier,
    @ConversationId uniqueidentifier,
    @ViewId uniqueidentifier
AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    DECLARE @Now datetime2(7)=SYSUTCDATETIME();
    BEGIN TRY
        BEGIN TRANSACTION;
        UPDATE [MARVIRTUAL].[ScreenRegistrationOperations] WITH (UPDLOCK)
        SET Status=CASE WHEN ExpiresAtUtc<=@Now THEN 'EXPIRED' ELSE 'CANCELLED' END,
            UpdatedAtUtc=@Now
        WHERE OperationId=@OperationId AND UserId=@OperatorUserId
          AND SessionApplicationId=@SessionApplicationId AND ConversationId=@ConversationId
          AND ViewId=@ViewId AND Status='PENDING';
        SELECT OperationId,Status,ResultScreenId,Revision,ExpiresAtUtc
        FROM [MARVIRTUAL].[ScreenRegistrationOperations]
        WHERE OperationId=@OperationId AND UserId=@OperatorUserId
          AND SessionApplicationId=@SessionApplicationId AND ConversationId=@ConversationId AND ViewId=@ViewId;
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH;
END;
GO

CREATE OR ALTER PROCEDURE [MARVIRTUAL].[ScreenRegistration_SearchApplications]
    @Query nvarchar(100)
AS
BEGIN
    SET NOCOUNT ON;
    SET @Query=LTRIM(RTRIM(@Query));
    IF NULLIF(@Query,N'') IS NULL OR LEN(@Query)>100
        THROW 51801, 'Invalid application search.', 1;
    DECLARE @Pattern nvarchar(204) = N'%' + REPLACE(REPLACE(REPLACE(@Query,N'[',N'[[]'),N'%',N'[%]'),N'_',N'[_]') + N'%';
    SELECT TOP (50) Id AS ApplicationId, Name, Code
    FROM [security].[Applications]
    WHERE IsActive=1 AND (Name LIKE @Pattern OR Code LIKE @Pattern)
    ORDER BY Name, Code, Id;
END;
GO

/*
Purga: NO se incluye job/SP/DELETE oportunista en este alcance. Conservar todas
las filas terminales evita reabrir una CreationRequestId antigua y perder
idempotencia. La retención de 30 días requiere decisión de producto/operación
y una tarea de mantenimiento aprobada. Nunca purgar PENDING o COMMITTED.
*/
