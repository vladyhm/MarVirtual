SET NOEXEC ON;
SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51990,'T005_T016_WRONG_DATABASE_OR_PRINCIPAL',1;
IF HAS_PERMS_BY_NAME(N'MARVIRTUAL',N'SCHEMA',N'ALTER')<>1 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_CompanyRegistration',N'OBJECT',N'ALTER')<>1 THROW 51990,'T005_T016_REQUIRED_PERMISSIONS_MISSING',1;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE MARVIRTUAL.Chat_CompanyRegistration
    @Action VARCHAR(24),
    @OperatorUserId UNIQUEIDENTIFIER,
    @OperatorApplicationId UNIQUEIDENTIFIER,
    @ConversationId UNIQUEIDENTIFIER=NULL,
    @ClientViewNonce UNIQUEIDENTIFIER=NULL,
    @ClientRequestId UNIQUEIDENTIFIER=NULL,
    @ViewId UNIQUEIDENTIFIER=NULL,
    @OperationId UNIQUEIDENTIFIER=NULL,
    @Revision INT=NULL,
    @HasCode BIT=0,
    @Code NVARCHAR(MAX)=NULL,
    @HasName BIT=0,
    @Name NVARCHAR(MAX)=NULL,
    @Question NVARCHAR(2000)=NULL,
    @Answer NVARCHAR(MAX)=NULL,
    @Intent VARCHAR(32)=NULL,
    @PresentationJson NVARCHAR(MAX)=NULL,
    @NowUtc DATETIME2(7)=NULL
AS
BEGIN
    -- SPEC007/CHAT_COMPANY_REGISTRATION/1
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    SET @NowUtc=COALESCE(@NowUtc,SYSUTCDATETIME());
    IF @Action NOT IN ('OPEN_VIEW','BEGIN','BEGIN_CAPTURE','UPDATE','STATUS','CONFIRM','REJECT','RECONCILE_HISTORY')
        THROW 51701,'INVALID_REQUEST',1;
    EXEC MARVIRTUAL.Chat_AssertFaroAdmin @OperatorUserId,@OperatorApplicationId;

    IF @ConversationId IS NOT NULL
    BEGIN
        UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED'
          WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId
            AND FlowKind='COMPANY_REGISTRATION' AND State='OPEN' AND ExpiresAtUtc<=@NowUtc;
        UPDATE o SET State='EXPIRED',UpdatedAtUtc=@NowUtc
          FROM MARVIRTUAL.CompanyRegistrationOperations o
          JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId
          JOIN MARVIRTUAL.GuidedConversationLifecycle g ON g.ConversationId=v.ConversationId
          WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
            AND g.FlowKind='COMPANY_REGISTRATION' AND g.State='EXPIRED' AND o.State IN('CAPTURING','READY');
        UPDATE o SET ExpiresAtUtc=COALESCE(g.ExpiresAtUtc,DATEADD(HOUR,24,o.CreatedAtUtc))
          FROM MARVIRTUAL.CompanyRegistrationOperations o
          JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId
          LEFT JOIN MARVIRTUAL.GuidedConversationLifecycle g ON g.ConversationId=v.ConversationId AND g.OperatorUserId=v.OperatorUserId AND g.OperatorApplicationId=v.OperatorApplicationId AND g.FlowKind='COMPANY_REGISTRATION'
          WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
            AND o.State IN('CAPTURING','READY');
    END;

    DECLARE @State VARCHAR(16)=NULL,@Current BIT=NULL,@Replayed BIT=0,
      @CompanyId UNIQUEIDENTIFIER=NULL,@ResultCode NVARCHAR(50)=NULL,@ResultName NVARCHAR(100)=NULL,
      @CodeError VARCHAR(32)=NULL,@NameError VARCHAR(32)=NULL,@Now DATETIME2(7)=@NowUtc,@GuidedExpiresAtUtc DATETIME2(7)=NULL,@GuidedState VARCHAR(16)=NULL,
      @LockResult INT,@LockResource NVARCHAR(255),@ExistingConversation UNIQUEIDENTIFIER,
      @ExpectedRevision INT=@Revision,@InputCode NVARCHAR(MAX)=@Code,@InputName NVARCHAR(MAX)=@Name;

    IF @Action='BEGIN'
    BEGIN
        IF @ClientViewNonce IS NULL OR @ClientRequestId IS NULL OR @Question IS NULL OR @Answer IS NULL
            THROW 51701,'INVALID_REQUEST',1;
        IF @ConversationId IS NULL
        BEGIN
            DECLARE @PriorViewId UNIQUEIDENTIFIER,@PriorOp UNIQUEIDENTIFIER;
            SELECT @PriorViewId=v.ViewId,@ConversationId=v.ConversationId
            FROM MARVIRTUAL.CompanyRegistrationViews v
            JOIN MARVIRTUAL.CompanyRegistrationOperations o ON o.ViewId=v.ViewId AND o.ClientRequestId=@ClientRequestId
            WHERE v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
              AND v.ClientViewNonce=@ClientViewNonce;
            IF @PriorViewId IS NOT NULL
            BEGIN
                SELECT TOP(1) @OperationId=o.OperationId,@State=o.State,@Revision=o.Revision,
                  @Code=o.Code,@Name=o.Name,@CodeError=o.CodeErrorCode,@NameError=o.NameErrorCode,
                  @CompanyId=o.CompanyId,@ResultCode=o.ResultCode,@ResultName=o.ResultName
                FROM MARVIRTUAL.CompanyRegistrationOperations o WHERE o.ViewId=@PriorViewId AND o.ClientRequestId=@ClientRequestId;
                SET @ViewId=@PriorViewId; SET @Replayed=1;
                GOTO ReturnSnapshot;
            END;
        END;

        IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations
          WHERE ConversationId=@ConversationId AND OwnerUserId=@OperatorUserId AND OwnerApplicationId=@OperatorApplicationId)
          AND @ConversationId IS NOT NULL
            THROW 51704,'OPERATION_NOT_FOUND',1;

        BEGIN TRANSACTION;
        SET @LockResource=N'FaroCompanyRegistration:Nonce:'+CONVERT(NVARCHAR(36),@OperatorUserId)+N':'+CONVERT(NVARCHAR(36),@OperatorApplicationId)+N':'+CONVERT(NVARCHAR(36),@ClientViewNonce);
        EXEC @LockResult=sys.sp_getapplock @Resource=@LockResource,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
        IF @LockResult<0 THROW 51703,'RETRYABLE_CONFLICT',1;

        -- Recheck after the nonce lock: another request may have committed while this one waited.
        SELECT @PriorViewId=v.ViewId,@ExistingConversation=v.ConversationId,@Current=v.IsCurrent
        FROM MARVIRTUAL.CompanyRegistrationViews v WITH(UPDLOCK,HOLDLOCK)
        WHERE v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
          AND v.ClientViewNonce=@ClientViewNonce;
        IF @PriorViewId IS NOT NULL
        BEGIN
            IF @ConversationId IS NOT NULL AND @ConversationId<>@ExistingConversation
                THROW 51704,'OPERATION_NOT_FOUND',1;
            SET @ConversationId=@ExistingConversation; SET @ViewId=@PriorViewId;
            SELECT @OperationId=o.OperationId,@State=o.State,@Revision=o.Revision,@Code=o.Code,@Name=o.Name,
              @CodeError=o.CodeErrorCode,@NameError=o.NameErrorCode,@CompanyId=o.CompanyId,@ResultCode=o.ResultCode,@ResultName=o.ResultName
            FROM MARVIRTUAL.CompanyRegistrationOperations o WITH(UPDLOCK,HOLDLOCK)
            WHERE o.ViewId=@ViewId AND o.ClientRequestId=@ClientRequestId;
            IF @OperationId IS NOT NULL
            BEGIN SET @Replayed=1; COMMIT TRANSACTION; GOTO ReturnSnapshot; END;
            IF @Current=0
            BEGIN
                SELECT TOP(1) @OperationId=o.OperationId,@State=o.State,@Revision=o.Revision,@Code=o.Code,@Name=o.Name,
                  @CodeError=o.CodeErrorCode,@NameError=o.NameErrorCode,@CompanyId=o.CompanyId,@ResultCode=o.ResultCode,@ResultName=o.ResultName
                FROM MARVIRTUAL.CompanyRegistrationOperations o WHERE o.ViewId=@ViewId ORDER BY o.CreatedAtUtc DESC;
                SET @Replayed=1; COMMIT TRANSACTION; GOTO ReturnSnapshot;
            END;
        END;

        IF @ConversationId IS NULL
        BEGIN
            DECLARE @NewConversation TABLE(ConversationId UNIQUEIDENTIFIER);
            INSERT MARVIRTUAL.ChatConversations(OwnerUserId,OwnerApplicationId,Title)
              OUTPUT inserted.ConversationId INTO @NewConversation
              VALUES(@OperatorUserId,@OperatorApplicationId,LEFT(LTRIM(RTRIM(@Question)),120));
            SELECT @ConversationId=ConversationId FROM @NewConversation;
        END;
        ELSE IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WITH(UPDLOCK,HOLDLOCK)
            WHERE ConversationId=@ConversationId AND OwnerUserId=@OperatorUserId AND OwnerApplicationId=@OperatorApplicationId)
            THROW 51704,'OPERATION_NOT_FOUND',1;

        SELECT @ViewId=ViewId FROM MARVIRTUAL.CompanyRegistrationViews WITH(UPDLOCK,HOLDLOCK)
          WHERE OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId
            AND ClientViewNonce=@ClientViewNonce AND ConversationId=@ConversationId AND IsCurrent=1;

        IF @ViewId IS NULL
        BEGIN
            UPDATE v SET IsCurrent=0
            FROM MARVIRTUAL.CompanyRegistrationViews v
            WHERE v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
              AND v.ConversationId=@ConversationId AND v.IsCurrent=1;
            UPDATE o SET State='EXPIRED',UpdatedAtUtc=@Now
            FROM MARVIRTUAL.CompanyRegistrationOperations o
            JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId
            WHERE v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
              AND v.ConversationId=@ConversationId AND o.IsPending=1;
            SET @ViewId=NEWID();
            INSERT MARVIRTUAL.CompanyRegistrationViews(ViewId,OperatorUserId,OperatorApplicationId,ConversationId,ClientViewNonce,IsCurrent)
              VALUES(@ViewId,@OperatorUserId,@OperatorApplicationId,@ConversationId,@ClientViewNonce,1);
        END;

        SELECT @OperationId=o.OperationId,@State=o.State,@Revision=o.Revision,@Code=o.Code,@Name=o.Name,
          @CodeError=o.CodeErrorCode,@NameError=o.NameErrorCode,@CompanyId=o.CompanyId,@ResultCode=o.ResultCode,@ResultName=o.ResultName
        FROM MARVIRTUAL.CompanyRegistrationOperations o WITH(UPDLOCK,HOLDLOCK)
        WHERE o.ViewId=@ViewId AND o.ClientRequestId=@ClientRequestId;
        IF @OperationId IS NOT NULL
        BEGIN
            SET @Replayed=1;
            COMMIT TRANSACTION;
            GOTO ReturnSnapshot;
        END;

        UPDATE MARVIRTUAL.CompanyRegistrationOperations SET State='EXPIRED',UpdatedAtUtc=@Now
        WHERE ViewId=@ViewId AND IsPending=1;

        SET @OperationId=NEWID(); SET @Revision=1; SET @State='CAPTURING';
        INSERT MARVIRTUAL.CompanyRegistrationOperations(OperationId,ViewId,ClientRequestId,Revision,State,
          CodeErrorCode,NameErrorCode,ExpiresAtUtc)
          VALUES(@OperationId,@ViewId,@ClientRequestId,@Revision,@State,N'FIELD_REQUIRED',N'FIELD_REQUIRED',COALESCE((SELECT ExpiresAtUtc FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND FlowKind='COMPANY_REGISTRATION'),DATEADD(HOUR,24,@Now)));
        DECLARE @HistoryConversation TABLE(ConversationId UNIQUEIDENTIFIER);
        INSERT @HistoryConversation EXEC MARVIRTUAL.Chat_SaveConversationTurn
          @OperatorUserId=@OperatorUserId,@OperatorApplicationId=@OperatorApplicationId,@ConversationId=@ConversationId,
          @Question=@Question,@Answer=@Answer,@Intent=@Intent,@PresentationJson=@PresentationJson;
        COMMIT TRANSACTION;
        GOTO ReturnSnapshot;
    END;

    IF @Action='BEGIN_CAPTURE'
    BEGIN
        IF @ConversationId IS NULL OR @ClientViewNonce IS NULL OR @ClientRequestId IS NULL OR @ViewId IS NULL
           OR @HasName=0 OR @HasCode=1 OR @Name IS NULL
            THROW 51701,'INVALID_REQUEST',1;
        IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations
          WHERE ConversationId=@ConversationId AND OwnerUserId=@OperatorUserId AND OwnerApplicationId=@OperatorApplicationId)
            THROW 51704,'OPERATION_NOT_FOUND',1;

        BEGIN TRANSACTION;
        SET @LockResource=N'FaroCompanyRegistration:Nonce:'+CONVERT(NVARCHAR(36),@OperatorUserId)+N':'+CONVERT(NVARCHAR(36),@OperatorApplicationId)+N':'+CONVERT(NVARCHAR(36),@ClientViewNonce);
        EXEC @LockResult=sys.sp_getapplock @Resource=@LockResource,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
        IF @LockResult<0 THROW 51703,'RETRYABLE_CONFLICT',1;

        SELECT @Current=IsCurrent,@ExistingConversation=ConversationId
        FROM MARVIRTUAL.CompanyRegistrationViews WITH(UPDLOCK,HOLDLOCK)
        WHERE ViewId=@ViewId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId
          AND (ClientViewNonce=@ClientViewNonce OR EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle g WHERE g.ConversationId=@ConversationId AND g.OperatorUserId=@OperatorUserId AND g.OperatorApplicationId=@OperatorApplicationId AND g.FlowKind='COMPANY_REGISTRATION'));
        IF @Current IS NULL OR @ExistingConversation<>@ConversationId
            THROW 51704,'OPERATION_NOT_FOUND',1;
        SELECT @GuidedExpiresAtUtc=ExpiresAtUtc,@GuidedState=State FROM MARVIRTUAL.GuidedConversationLifecycle WITH(UPDLOCK,HOLDLOCK)
          WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND FlowKind='COMPANY_REGISTRATION';
        IF @GuidedState='EXPIRED' OR (@GuidedState='OPEN' AND @GuidedExpiresAtUtc<=@Now)
        BEGIN
            UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED' WHERE ConversationId=@ConversationId AND State='OPEN' AND ExpiresAtUtc<=@Now;
            UPDATE o SET State='EXPIRED',UpdatedAtUtc=@Now FROM MARVIRTUAL.CompanyRegistrationOperations o JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId AND o.State IN('CAPTURING','READY');
            SET @State='EXPIRED'; COMMIT TRANSACTION; GOTO ReturnSnapshot;
        END;
        IF @Current=0 THROW 51706,'VIEW_EXPIRED',1;

        SELECT @OperationId=OperationId,@State=State,@Revision=Revision,@Code=Code,@Name=Name,
          @CodeError=CodeErrorCode,@NameError=NameErrorCode,@CompanyId=CompanyId,@ResultCode=ResultCode,@ResultName=ResultName
        FROM MARVIRTUAL.CompanyRegistrationOperations WITH(UPDLOCK,HOLDLOCK)
        WHERE ViewId=@ViewId AND ClientRequestId=@ClientRequestId;
        IF @OperationId IS NOT NULL
        BEGIN
            SET @Replayed=1;
            COMMIT TRANSACTION;
            GOTO ReturnSnapshot;
        END;

        UPDATE MARVIRTUAL.CompanyRegistrationOperations SET State='EXPIRED',UpdatedAtUtc=@Now
          WHERE ViewId=@ViewId AND IsPending=1;

        DECLARE @CaptureNameNorm NVARCHAR(MAX)=LTRIM(RTRIM(@InputName)),
          @CaptureName NVARCHAR(100)=NULL,@CaptureNameError NVARCHAR(32)=NULL;
        IF @CaptureNameNorm IS NULL OR DATALENGTH(@CaptureNameNorm)=0
            SET @CaptureNameError=N'FIELD_REQUIRED';
        ELSE IF DATALENGTH(@CaptureNameNorm)/2>100
            SET @CaptureNameError=N'FIELD_TOO_LONG';

        ELSE
            SET @CaptureName=CONVERT(NVARCHAR(100),@CaptureNameNorm);

        SET @OperationId=NEWID();
        SET @Revision=1;
        SET @State='CAPTURING';
        SET @Code=NULL;
        SET @CodeError=N'FIELD_REQUIRED';
        SET @Name=@CaptureName;
        SET @NameError=@CaptureNameError;
        INSERT MARVIRTUAL.CompanyRegistrationOperations(OperationId,ViewId,ClientRequestId,Revision,State,Code,Name,
          CodeErrorCode,NameErrorCode,ExpiresAtUtc)
          VALUES(@OperationId,@ViewId,@ClientRequestId,@Revision,@State,@Code,@Name,@CodeError,@NameError,COALESCE(@GuidedExpiresAtUtc,DATEADD(HOUR,24,@Now)));
        COMMIT TRANSACTION;
        GOTO ReturnSnapshot;
    END;

    IF @Action='OPEN_VIEW'
    BEGIN
        IF @ConversationId IS NULL OR @ClientViewNonce IS NULL THROW 51701,'INVALID_REQUEST',1;
        IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations
          WHERE ConversationId=@ConversationId AND OwnerUserId=@OperatorUserId AND OwnerApplicationId=@OperatorApplicationId)
            THROW 51704,'OPERATION_NOT_FOUND',1;
        BEGIN TRANSACTION;
        SET @LockResource=N'FaroCompanyRegistration:Nonce:'+CONVERT(NVARCHAR(36),@OperatorUserId)+N':'+CONVERT(NVARCHAR(36),@OperatorApplicationId)+N':'+CONVERT(NVARCHAR(36),@ClientViewNonce);
        EXEC @LockResult=sys.sp_getapplock @Resource=@LockResource,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
        IF @LockResult<0 THROW 51703,'RETRYABLE_CONFLICT',1;
        SELECT @GuidedExpiresAtUtc=ExpiresAtUtc,@GuidedState=State FROM MARVIRTUAL.GuidedConversationLifecycle WITH(UPDLOCK,HOLDLOCK)
          WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND FlowKind='COMPANY_REGISTRATION';
        IF @GuidedState='OPEN' AND @GuidedExpiresAtUtc<=@Now
        BEGIN
            UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED' WHERE ConversationId=@ConversationId AND State='OPEN';
            UPDATE o SET State='EXPIRED',UpdatedAtUtc=@Now FROM MARVIRTUAL.CompanyRegistrationOperations o JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId AND o.State IN('CAPTURING','READY');
            SET @GuidedState='EXPIRED';
        END;
        SELECT @ViewId=ViewId,@Current=IsCurrent,@ExistingConversation=ConversationId
        FROM MARVIRTUAL.CompanyRegistrationViews WITH(UPDLOCK,HOLDLOCK)
        WHERE OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId
          AND ClientViewNonce=@ClientViewNonce;
        IF @ViewId IS NULL AND @GuidedState IS NOT NULL
        BEGIN
            SELECT TOP(1) @ViewId=ViewId,@Current=IsCurrent FROM MARVIRTUAL.CompanyRegistrationViews WITH(UPDLOCK,HOLDLOCK)
              WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND IsCurrent=1
              ORDER BY CreatedAtUtc DESC;
            IF @ViewId IS NOT NULL BEGIN SET @ExistingConversation=@ConversationId; SET @Replayed=1; END;
        END;
        IF @ViewId IS NOT NULL
        BEGIN
            IF @ExistingConversation<>@ConversationId THROW 51704,'OPERATION_NOT_FOUND',1;
            SELECT TOP(1) @OperationId=o.OperationId,@State=o.State,@Revision=o.Revision,@Code=o.Code,@Name=o.Name,
              @CodeError=o.CodeErrorCode,@NameError=o.NameErrorCode,@CompanyId=o.CompanyId,@ResultCode=o.ResultCode,@ResultName=o.ResultName
            FROM MARVIRTUAL.CompanyRegistrationOperations o WHERE o.ViewId=@ViewId ORDER BY o.CreatedAtUtc DESC;
            IF @OperationId IS NULL AND @GuidedState='EXPIRED' SET @State='EXPIRED';
            ELSE IF @OperationId IS NULL AND @GuidedState='OPEN' SET @State='CAPTURING';
            SET @Replayed=1;
            COMMIT TRANSACTION;
            GOTO ReturnSnapshot;
        END;
        UPDATE MARVIRTUAL.CompanyRegistrationViews SET IsCurrent=0
          WHERE OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId
            AND ConversationId=@ConversationId AND IsCurrent=1;
        UPDATE o SET State='EXPIRED',UpdatedAtUtc=@Now
        FROM MARVIRTUAL.CompanyRegistrationOperations o
        JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId
        WHERE v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
          AND v.ConversationId=@ConversationId AND o.IsPending=1;
        SET @ViewId=NEWID(); SET @Current=1;
        INSERT MARVIRTUAL.CompanyRegistrationViews(ViewId,OperatorUserId,OperatorApplicationId,ConversationId,ClientViewNonce,IsCurrent)
          VALUES(@ViewId,@OperatorUserId,@OperatorApplicationId,@ConversationId,@ClientViewNonce,1);
        COMMIT TRANSACTION;
        GOTO ReturnSnapshot;
    END;

    IF @Action='UPDATE'
    BEGIN
        IF @ConversationId IS NULL OR @ViewId IS NULL OR @OperationId IS NULL OR @Revision IS NULL OR @Revision<1
            THROW 51701,'INVALID_REQUEST',1;
        BEGIN TRANSACTION;
        SET @LockResource=N'FaroCompanyRegistration:Conversation:'+CONVERT(NVARCHAR(36),@OperatorUserId)+N':'+CONVERT(NVARCHAR(36),@OperatorApplicationId)+N':'+CONVERT(NVARCHAR(36),@ConversationId);
        EXEC @LockResult=sys.sp_getapplock @Resource=@LockResource,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
        IF @LockResult<0 THROW 51703,'RETRYABLE_CONFLICT',1;
        SELECT @Current=v.IsCurrent FROM MARVIRTUAL.CompanyRegistrationViews v WITH(UPDLOCK,HOLDLOCK)
        WHERE v.ViewId=@ViewId AND v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId;
        IF @Current IS NULL THROW 51704,'OPERATION_NOT_FOUND',1;
        SELECT @State=o.State,@Revision=o.Revision,@Code=o.Code,@Name=o.Name,@CodeError=o.CodeErrorCode,@NameError=o.NameErrorCode,
          @CompanyId=o.CompanyId,@ResultCode=o.ResultCode,@ResultName=o.ResultName
        FROM MARVIRTUAL.CompanyRegistrationOperations o WITH(UPDLOCK,HOLDLOCK)
        WHERE o.OperationId=@OperationId AND o.ViewId=@ViewId;
        IF @State IS NULL THROW 51704,'OPERATION_NOT_FOUND',1;
        IF @State='COMMITTED' THROW 51705,'ALREADY_COMMITTED',1;
        IF @State='EXPIRED' OR @Now>=(SELECT ExpiresAtUtc FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@OperationId)
        BEGIN
            UPDATE MARVIRTUAL.CompanyRegistrationOperations SET State='EXPIRED',UpdatedAtUtc=@Now WHERE OperationId=@OperationId AND State IN('CAPTURING','READY');
            UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED' WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND FlowKind='COMPANY_REGISTRATION' AND State='OPEN' AND ExpiresAtUtc<=@Now;
            COMMIT TRANSACTION;
            THROW 51706,'VIEW_EXPIRED',1;
        END;
        IF @Current=0 OR @State='CANCELLED'
        BEGIN
            ROLLBACK TRANSACTION;
            THROW 51706,'VIEW_EXPIRED',1;
        END;
        IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@ConversationId AND OwnerUserId=@OperatorUserId AND OwnerApplicationId=@OperatorApplicationId)
        BEGIN
            UPDATE MARVIRTUAL.CompanyRegistrationOperations SET State='EXPIRED',UpdatedAtUtc=@Now WHERE OperationId=@OperationId AND IsPending=1;
            COMMIT TRANSACTION; SET @State='EXPIRED'; GOTO ReturnSnapshot;
        END;
        IF @ExpectedRevision<>@Revision THROW 51707,'SUMMARY_STALE',1;
        DECLARE @OldRevision INT=(SELECT Revision FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@OperationId),
          @NextCode NVARCHAR(50)=@Code,@NextName NVARCHAR(100)=@Name,
          @NextCodeError VARCHAR(32)=NULL,@NextNameError VARCHAR(32)=NULL,
          @CodeNorm NVARCHAR(MAX)=CASE WHEN @HasCode=1 THEN LTRIM(RTRIM(@InputCode)) ELSE @Code END,
          @NameNorm NVARCHAR(MAX)=CASE WHEN @HasName=1 THEN LTRIM(RTRIM(@InputName)) ELSE @Name END,
          @Invalid BIT=0;
        IF @HasCode=1
        BEGIN
            IF @CodeNorm IS NULL OR DATALENGTH(@CodeNorm)=0 BEGIN SET @NextCode=NULL; SET @NextCodeError='FIELD_REQUIRED'; END
            ELSE IF DATALENGTH(@CodeNorm)/2>50 BEGIN SET @NextCode=NULL; SET @NextCodeError='FIELD_TOO_LONG'; END

            ELSE SET @NextCode=CONVERT(NVARCHAR(50),@CodeNorm);
        END;
        IF @HasName=1
        BEGIN
            IF @NameNorm IS NULL OR DATALENGTH(@NameNorm)=0 BEGIN SET @NextName=NULL; SET @NextNameError='FIELD_REQUIRED'; END
            ELSE IF DATALENGTH(@NameNorm)/2>100 BEGIN SET @NextName=NULL; SET @NextNameError='FIELD_TOO_LONG'; END

            ELSE SET @NextName=CONVERT(NVARCHAR(100),@NameNorm);
        END;
        IF @HasCode=0 AND @NextCode IS NULL SET @NextCodeError='FIELD_REQUIRED';
        IF @HasName=0 AND @NextName IS NULL SET @NextNameError='FIELD_REQUIRED';
        IF @HasCode=0 SET @NextCodeError=@CodeError;
        IF @HasName=0 SET @NextNameError=@NameError;
        IF @HasCode=0 AND @Code IS NULL AND @NextCode IS NOT NULL SET @NextCodeError=NULL;
        IF @HasName=0 AND @Name IS NULL AND @NextName IS NOT NULL SET @NextNameError=NULL;
        DECLARE @Changed BIT=CASE WHEN ISNULL(CONVERT(VARBINARY(MAX),@NextCode),0x01)<>ISNULL(CONVERT(VARBINARY(MAX),@Code),0x01)
          OR ISNULL(CONVERT(VARBINARY(MAX),@NextName),0x01)<>ISNULL(CONVERT(VARBINARY(MAX),@Name),0x01)
          OR ISNULL(@NextCodeError,'')<>ISNULL(@CodeError,'') OR ISNULL(@NextNameError,'')<>ISNULL(@NameError,'') THEN 1 ELSE 0 END;
        SET @Revision=@OldRevision+CASE WHEN @Changed=1 THEN 1 ELSE 0 END;
        SET @State=CASE WHEN @NextCode IS NOT NULL AND @NextName IS NOT NULL AND @NextCodeError IS NULL AND @NextNameError IS NULL THEN 'READY' ELSE 'CAPTURING' END;
        UPDATE MARVIRTUAL.CompanyRegistrationOperations SET Code=@NextCode,Name=@NextName,CodeErrorCode=@NextCodeError,
          NameErrorCode=@NextNameError,Revision=@Revision,State=@State,UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
        COMMIT TRANSACTION;
        SET @Code=@NextCode; SET @Name=@NextName; SET @CodeError=@NextCodeError; SET @NameError=@NextNameError;
        GOTO ReturnSnapshot;
    END;

    IF @Action='STATUS' OR @Action='CONFIRM' OR @Action='REJECT' OR @Action='RECONCILE_HISTORY'
    BEGIN
        IF @ConversationId IS NULL OR @ViewId IS NULL OR @OperationId IS NULL
            THROW 51701,'INVALID_REQUEST',1;
        IF @Action IN ('CONFIRM','REJECT') AND (@Revision IS NULL OR @Revision<1) THROW 51701,'INVALID_REQUEST',1;
        BEGIN TRANSACTION;
        SET @LockResource=N'FaroCompanyRegistration:Conversation:'+CONVERT(NVARCHAR(36),@OperatorUserId)+N':'+CONVERT(NVARCHAR(36),@OperatorApplicationId)+N':'+CONVERT(NVARCHAR(36),@ConversationId);
        EXEC @LockResult=sys.sp_getapplock @Resource=@LockResource,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
        IF @LockResult<0 THROW 51703,'RETRYABLE_CONFLICT',1;
        SELECT @Current=v.IsCurrent FROM MARVIRTUAL.CompanyRegistrationViews v WITH(UPDLOCK,HOLDLOCK)
        WHERE v.ViewId=@ViewId AND v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId;
        IF @Current IS NULL THROW 51704,'OPERATION_NOT_FOUND',1;
        SELECT @State=o.State,@Revision=o.Revision,@Code=o.Code,@Name=o.Name,@CodeError=o.CodeErrorCode,@NameError=o.NameErrorCode,
          @CompanyId=o.CompanyId,@ResultCode=o.ResultCode,@ResultName=o.ResultName
        FROM MARVIRTUAL.CompanyRegistrationOperations o WITH(UPDLOCK,HOLDLOCK)
        WHERE o.OperationId=@OperationId AND o.ViewId=@ViewId;
        IF @State IS NULL THROW 51704,'OPERATION_NOT_FOUND',1;
        IF @Action='STATUS'
        BEGIN
            IF @State IN ('CAPTURING','READY') AND @Now>=(SELECT ExpiresAtUtc FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@OperationId)
            BEGIN
                UPDATE MARVIRTUAL.CompanyRegistrationOperations SET State='EXPIRED',UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
            UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED' WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND FlowKind='COMPANY_REGISTRATION' AND State='OPEN' AND ExpiresAtUtc<=@Now;
                SET @State='EXPIRED';
            END;
            COMMIT TRANSACTION; GOTO ReturnSnapshot;
        END;
        IF @Action='RECONCILE_HISTORY'
        BEGIN
            IF @State<>'COMMITTED' BEGIN COMMIT TRANSACTION; GOTO ReturnSnapshot; END;
            IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatMessages m JOIN MARVIRTUAL.ChatConversations c ON c.ConversationId=m.ConversationId
              WHERE c.ConversationId=@ConversationId AND c.OwnerUserId=@OperatorUserId AND c.OwnerApplicationId=@OperatorApplicationId
                AND m.Role='assistant' AND ISJSON(m.PresentationJson)=1
                AND JSON_VALUE(m.PresentationJson,'$.CompanyRegistration.OperationId')=CONVERT(NVARCHAR(36),@OperationId))
            BEGIN
                DECLARE @ResultAnswer NVARCHAR(MAX)=N'Compañía '+@ResultName+N' ('+@ResultCode+N') registrada. No se asignaron aplicaciones ni accesos.';
                DECLARE @ResultHistory TABLE(ConversationId UNIQUEIDENTIFIER);
                INSERT @ResultHistory EXEC MARVIRTUAL.Chat_SaveConversationTurn
                  @OperatorUserId=@OperatorUserId,@OperatorApplicationId=@OperatorApplicationId,@ConversationId=@ConversationId,
                  @Question=@ResultAnswer,@Answer=@ResultAnswer,@Intent='company_registration',@PresentationJson=@PresentationJson;
            END;
            SET @Replayed=1;
            COMMIT TRANSACTION; GOTO ReturnSnapshot;
        END;
        IF @Action='REJECT'
        BEGIN
            IF @State='COMMITTED' BEGIN ROLLBACK TRANSACTION; THROW 51708,'ALREADY_COMMITTED',1; END;
            IF @State='CANCELLED' BEGIN SET @Replayed=1; COMMIT TRANSACTION; GOTO ReturnSnapshot; END;
            IF @State='EXPIRED' BEGIN ROLLBACK TRANSACTION; THROW 51706,'VIEW_EXPIRED',1; END;
            IF @Current=0 BEGIN ROLLBACK TRANSACTION; THROW 51706,'VIEW_EXPIRED',1; END;
            IF @Now>=(SELECT ExpiresAtUtc FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@OperationId)
            BEGIN UPDATE MARVIRTUAL.CompanyRegistrationOperations SET State='EXPIRED',UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
            UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED' WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND FlowKind='COMPANY_REGISTRATION' AND State='OPEN' AND ExpiresAtUtc<=@Now; COMMIT TRANSACTION; SET @State='EXPIRED'; GOTO ReturnSnapshot; END;
            IF @ExpectedRevision<>(SELECT Revision FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@OperationId)
            BEGIN ROLLBACK TRANSACTION; THROW 51707,'SUMMARY_STALE',1; END;
            UPDATE MARVIRTUAL.CompanyRegistrationOperations SET State='CANCELLED',UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
            SET @State='CANCELLED'; COMMIT TRANSACTION; GOTO ReturnSnapshot;
        END;

        IF @Action='CONFIRM'
        BEGIN
            IF @State='COMMITTED'
            BEGIN
                IF @ExpectedRevision<>(SELECT Revision FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@OperationId)
                BEGIN ROLLBACK TRANSACTION; THROW 51707,'SUMMARY_STALE',1; END;
                SET @Replayed=1; COMMIT TRANSACTION; GOTO ReturnSnapshot;
            END;
            IF @State='EXPIRED' BEGIN ROLLBACK TRANSACTION; THROW 51706,'VIEW_EXPIRED',1; END;
            IF @Current=0 BEGIN ROLLBACK TRANSACTION; THROW 51706,'VIEW_EXPIRED',1; END;
            IF @State<>'READY' BEGIN ROLLBACK TRANSACTION; THROW 51702,'SUMMARY_STALE',1; END;
            IF @ExpectedRevision<>(SELECT Revision FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@OperationId)
            BEGIN ROLLBACK TRANSACTION; THROW 51707,'SUMMARY_STALE',1; END;
            IF @Now>=(SELECT ExpiresAtUtc FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@OperationId)
            BEGIN UPDATE MARVIRTUAL.CompanyRegistrationOperations SET State='EXPIRED',UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
            UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED' WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND FlowKind='COMPANY_REGISTRATION' AND State='OPEN' AND ExpiresAtUtc<=@Now;
            COMMIT TRANSACTION; THROW 51706,'VIEW_EXPIRED',1; END;
            IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@ConversationId AND OwnerUserId=@OperatorUserId AND OwnerApplicationId=@OperatorApplicationId)
            BEGIN UPDATE MARVIRTUAL.CompanyRegistrationOperations SET State='EXPIRED',UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
            UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED' WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND FlowKind='COMPANY_REGISTRATION' AND State='OPEN' AND ExpiresAtUtc<=@Now; COMMIT TRANSACTION; SET @State='EXPIRED'; GOTO ReturnSnapshot; END;

            DECLARE @CodeResource NVARCHAR(255)=N'FaroCompanyRegistration:Code:'+CONVERT(VARCHAR(64),HASHBYTES('SHA2_256',CONVERT(VARBINARY(MAX),@Code)),2),
              @NameResource NVARCHAR(255)=N'FaroCompanyRegistration:Name:'+CONVERT(VARCHAR(64),HASHBYTES('SHA2_256',CONVERT(VARBINARY(MAX),@Name)),2),
              @FirstResource NVARCHAR(255),@SecondResource NVARCHAR(255),@CodeLock INT,@NameLock INT;
            IF @CodeResource<@NameResource BEGIN SET @FirstResource=@CodeResource; SET @SecondResource=@NameResource; END
            ELSE BEGIN SET @FirstResource=@NameResource; SET @SecondResource=@CodeResource; END;
            EXEC @LockResult=sys.sp_getapplock @Resource=@FirstResource,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
            IF @LockResult<0 BEGIN ROLLBACK TRANSACTION; THROW 51703,'RETRYABLE_CONFLICT',1; END;
            EXEC @LockResult=sys.sp_getapplock @Resource=@SecondResource,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
            IF @LockResult<0 BEGIN ROLLBACK TRANSACTION; THROW 51703,'RETRYABLE_CONFLICT',1; END;
            IF EXISTS(SELECT 1 FROM security.GeneralCompanies WHERE FaroCodeKey=@Code COLLATE SQL_Latin1_General_CP1_CI_AS)
               OR EXISTS(SELECT 1 FROM security.GeneralCompanies WHERE FaroNameKey=@Name COLLATE SQL_Latin1_General_CP1_CI_AS)
            BEGIN
                SET @CodeError=CASE WHEN EXISTS(SELECT 1 FROM security.GeneralCompanies WHERE FaroCodeKey=@Code COLLATE SQL_Latin1_General_CP1_CI_AS) THEN 'CODE_EXISTS' ELSE NULL END;
                SET @NameError=CASE WHEN EXISTS(SELECT 1 FROM security.GeneralCompanies WHERE FaroNameKey=@Name COLLATE SQL_Latin1_General_CP1_CI_AS) THEN 'NAME_EXISTS' ELSE NULL END;

                SET @Revision=@Revision+1; SET @State='CAPTURING';
                UPDATE MARVIRTUAL.CompanyRegistrationOperations SET Code=@Code,Name=@Name,CodeErrorCode=@CodeError,NameErrorCode=@NameError,
                  Revision=@Revision,State=@State,UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
                COMMIT TRANSACTION; GOTO ReturnSnapshot;
            END;
            DECLARE @Created TABLE(Id UNIQUEIDENTIFIER);
            BEGIN TRY
                INSERT security.GeneralCompanies(Code,Name,IsActive) OUTPUT inserted.Id INTO @Created VALUES(@Code,@Name,1);
            END TRY
            BEGIN CATCH
                IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
                IF ERROR_NUMBER() IN (2601,2627)
                BEGIN
                    BEGIN TRANSACTION;
                    SET @CodeError=CASE WHEN EXISTS(SELECT 1 FROM security.GeneralCompanies WHERE FaroCodeKey=@Code COLLATE SQL_Latin1_General_CP1_CI_AS) THEN 'CODE_EXISTS' ELSE NULL END;
                    SET @NameError=CASE WHEN EXISTS(SELECT 1 FROM security.GeneralCompanies WHERE FaroNameKey=@Name COLLATE SQL_Latin1_General_CP1_CI_AS) THEN 'NAME_EXISTS' ELSE NULL END;
                    IF @CodeError IS NULL AND @NameError IS NULL BEGIN ROLLBACK TRANSACTION; THROW; END;

                    SET @Revision=@Revision+1; SET @State='CAPTURING';
                    UPDATE MARVIRTUAL.CompanyRegistrationOperations SET Code=@Code,Name=@Name,CodeErrorCode=@CodeError,NameErrorCode=@NameError,
                      Revision=@Revision,State=@State,UpdatedAtUtc=SYSUTCDATETIME() WHERE OperationId=@OperationId;
                    COMMIT TRANSACTION; GOTO ReturnSnapshot;
                END;
                THROW;
            END CATCH;
            SELECT @CompanyId=Id FROM @Created;
            SET @ResultCode=@Code; SET @ResultName=@Name; SET @State='COMMITTED';
            UPDATE MARVIRTUAL.CompanyRegistrationOperations SET State='COMMITTED',CompanyId=@CompanyId,ResultCode=@ResultCode,ResultName=@ResultName,
              CodeErrorCode=NULL,NameErrorCode=NULL,UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
            UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='COMMITTED' WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND FlowKind='COMPANY_REGISTRATION' AND State='OPEN';
            COMMIT TRANSACTION;
            GOTO ReturnSnapshot;
        END;
    END;

ReturnSnapshot:
    IF @ViewId IS NOT NULL AND @OperationId IS NULL
        SELECT TOP(1) @OperationId=OperationId,@Revision=Revision,@State=State,@Code=Code,@Name=Name,
          @CodeError=CodeErrorCode,@NameError=NameErrorCode,@CompanyId=CompanyId,@ResultCode=ResultCode,@ResultName=ResultName
        FROM MARVIRTUAL.CompanyRegistrationOperations WHERE ViewId=@ViewId ORDER BY CreatedAtUtc DESC;
    SELECT @ConversationId AS ConversationId,@ViewId AS ViewId,@OperationId AS OperationId,@Revision AS Revision,
      @State AS State,@Code AS Code,@Name AS Name,@CodeError AS CodeErrorCode,@NameError AS NameErrorCode,
      (SELECT ExpiresAtUtc FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@OperationId) AS ExpiresAtUtc,
      @CompanyId AS CompanyId,@ResultCode AS ResultCode,@ResultName AS ResultName,@Replayed AS Replayed,
      (SELECT IsCurrent FROM MARVIRTUAL.CompanyRegistrationViews WHERE ViewId=@ViewId) AS IsCurrent;
END;
