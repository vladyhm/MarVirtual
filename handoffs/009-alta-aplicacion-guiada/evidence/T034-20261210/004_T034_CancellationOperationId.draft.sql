-- T034 Q7: durable cancel/STATUS correlation by operation ID for Application and Company.
SET NOCOUNT ON;
SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev'
    THROW 51900,'T034_WRONG_DATABASE_OR_PRINCIPAL',1;
IF OBJECT_ID(N'MARVIRTUAL.GuidedConversationCancellations',N'U') IS NULL
    THROW 51900,'T034_TOMBSTONE_TABLE_MISSING',1;
IF COALESCE(HAS_PERMS_BY_NAME(N'MARVIRTUAL.GuidedConversationCancellations',N'OBJECT',N'ALTER'),0)<>1
    THROW 51900,'T034_TOMBSTONE_ALTER_DENIED',1;
IF COALESCE(HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_GuidedConversationLifecycle',N'OBJECT',N'ALTER'),0)<>1
   OR COALESCE(HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_ApplicationRegistration',N'OBJECT',N'ALTER'),0)<>1
   OR COALESCE(HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_CompanyRegistration',N'OBJECT',N'ALTER'),0)<>1
    THROW 51900,'T034_PROCEDURE_ALTER_DENIED',1;
GO
BEGIN TRY
    BEGIN TRANSACTION;
    IF COL_LENGTH(N'MARVIRTUAL.GuidedConversationCancellations',N'OperationId') IS NULL
        ALTER TABLE MARVIRTUAL.GuidedConversationCancellations ADD OperationId UNIQUEIDENTIFIER NULL;
    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
GOSET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE MARVIRTUAL.Chat_GuidedConversationLifecycle
    @Action VARCHAR(12),
    @OperatorUserId UNIQUEIDENTIFIER,
    @OperatorApplicationId UNIQUEIDENTIFIER,
    @FlowKind VARCHAR(40)=NULL,
    @CreationRequestId UNIQUEIDENTIFIER=NULL,
    @ConversationId UNIQUEIDENTIFIER=NULL,
    @CancelRequestId UNIQUEIDENTIFIER=NULL,
    @NowUtc DATETIME2(7)=NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    SET @NowUtc=COALESCE(@NowUtc,SYSUTCDATETIME());
    IF @Action NOT IN('OPEN','CANCEL') THROW 51701,'INVALID_REQUEST',1;
    EXEC MARVIRTUAL.Chat_AssertFaroAdmin @OperatorUserId,@OperatorApplicationId;

    IF @Action='OPEN'
    BEGIN
        IF @FlowKind IS NULL OR @CreationRequestId IS NULL OR @CreationRequestId='00000000-0000-0000-0000-000000000000' THROW 51701,'INVALID_REQUEST',1;
        IF @FlowKind NOT IN('APPLICATION_REGISTRATION','COMPANY_REGISTRATION') THROW 51708,'UNSUPPORTED_FLOW',1;
        DECLARE @Command NVARCHAR(120),@Prompt NVARCHAR(2000),@OpenedConversation UNIQUEIDENTIFIER,@GuidedFlowId UNIQUEIDENTIFIER,
          @OpenState VARCHAR(16),@Replayed BIT=0,@Lock INT,@ViewId UNIQUEIDENTIFIER,@OperationId UNIQUEIDENTIFIER,
          @ProposalState VARCHAR(16),@Name NVARCHAR(100),@Code NVARCHAR(50),@Revision INT,@ActiveStep VARCHAR(16),
          @IsCurrent BIT=0,@CommandMessageId BIGINT,@QuestionMessageId BIGINT;
        SET @Command=CASE @FlowKind WHEN 'APPLICATION_REGISTRATION' THEN N'Dar de alta una aplicaciÃ³n' ELSE N'Dar de alta una compaÃ±Ã­a' END;
        SET @Prompt=CASE @FlowKind WHEN 'APPLICATION_REGISTRATION' THEN N'Â¿CÃ³mo se llama la aplicaciÃ³n?' ELSE N'Â¿CuÃ¡l es el cÃ³digo y el nombre de la compaÃ±Ã­a?' END;
        BEGIN TRANSACTION;
        DECLARE @OpenResource NVARCHAR(255)=N'FaroGuidedOpen:'+CONVERT(NVARCHAR(36),@OperatorUserId)+N':'+CONVERT(NVARCHAR(36),@OperatorApplicationId)+N':'+@FlowKind+N':'+CONVERT(NVARCHAR(36),@CreationRequestId);
        EXEC @Lock=sys.sp_getapplock @Resource=@OpenResource,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
        IF @Lock<0 THROW 51703,'RETRYABLE_CONFLICT',1;
        SELECT @OpenedConversation=ConversationId,@GuidedFlowId=GuidedFlowId,@OpenState=State
          FROM MARVIRTUAL.GuidedConversationLifecycle WITH(UPDLOCK,HOLDLOCK)
          WHERE OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND FlowKind=@FlowKind AND CreationRequestId=@CreationRequestId;
        IF @OpenedConversation IS NOT NULL
        BEGIN
            IF @OpenState='CANCELLED' THROW 51706,'FLOW_NOT_CURRENT',1;
            SET @Replayed=1;
        END
        ELSE
        BEGIN
            DECLARE @NewConversation TABLE(ConversationId UNIQUEIDENTIFIER);
            INSERT MARVIRTUAL.ChatConversations(OwnerUserId,OwnerApplicationId,Title)
              OUTPUT inserted.ConversationId INTO @NewConversation VALUES(@OperatorUserId,@OperatorApplicationId,LEFT(@Command,120));
            SELECT @OpenedConversation=ConversationId FROM @NewConversation;
            INSERT MARVIRTUAL.ChatMessages(ConversationId,Sequence,Role,Content,Intent)
              VALUES(@OpenedConversation,1,'user',@Command,@FlowKind),(@OpenedConversation,2,'assistant',@Prompt,@FlowKind);
            INSERT MARVIRTUAL.GuidedConversationLifecycle(ConversationId,OperatorUserId,OperatorApplicationId,FlowKind,CreationRequestId,CreatedAtUtc,ExpiresAtUtc)
              VALUES(@OpenedConversation,@OperatorUserId,@OperatorApplicationId,@FlowKind,@CreationRequestId,@NowUtc,DATEADD(HOUR,24,@NowUtc));
            SELECT @GuidedFlowId=GuidedFlowId FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@OpenedConversation;
            SET @OpenState='OPEN';
            IF @FlowKind='APPLICATION_REGISTRATION'
            BEGIN
                SET @ViewId=NEWID();
                INSERT MARVIRTUAL.ApplicationRegistrationViews(ViewId,OperatorUserId,OperatorApplicationId,ConversationId,ClientViewNonce,IsCurrent)
                  VALUES(@ViewId,@OperatorUserId,@OperatorApplicationId,@OpenedConversation,@CreationRequestId,1);
                SET @IsCurrent=1;
            END
            ELSE IF @FlowKind='COMPANY_REGISTRATION'
            BEGIN
                SET @ViewId=NEWID();
                INSERT MARVIRTUAL.CompanyRegistrationViews(ViewId,OperatorUserId,OperatorApplicationId,ConversationId,ClientViewNonce,IsCurrent)
                  VALUES(@ViewId,@OperatorUserId,@OperatorApplicationId,@OpenedConversation,@CreationRequestId,1);
                SET @IsCurrent=1;
            END;
            UPDATE MARVIRTUAL.ChatConversations SET UpdatedAt=@NowUtc WHERE ConversationId=@OpenedConversation;
        END;
        IF @FlowKind IN('APPLICATION_REGISTRATION','COMPANY_REGISTRATION')
        BEGIN
            IF EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WITH(UPDLOCK,HOLDLOCK)
              WHERE ConversationId=@OpenedConversation AND State IN('OPEN','EXPIRED') AND ExpiresAtUtc<=@NowUtc)
            BEGIN
                UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED'
                  WHERE ConversationId=@OpenedConversation AND State='OPEN' AND ExpiresAtUtc<=@NowUtc;
                IF @FlowKind='APPLICATION_REGISTRATION'
                    UPDATE o SET State='EXPIRED',UpdatedAtUtc=@NowUtc
                      FROM MARVIRTUAL.ApplicationRegistrationOperations o
                      JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ViewId=o.ViewId
                      WHERE v.ConversationId=@OpenedConversation AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
                        AND o.State IN('CAPTURING','READY');
                ELSE
                    UPDATE o SET State='EXPIRED',UpdatedAtUtc=@NowUtc
                      FROM MARVIRTUAL.CompanyRegistrationOperations o
                      JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId
                      WHERE v.ConversationId=@OpenedConversation AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
                        AND o.State IN('CAPTURING','READY');
            END;
            SELECT @OpenState=State FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@OpenedConversation;
            IF @FlowKind='APPLICATION_REGISTRATION'
                SELECT TOP(1) @ViewId=v.ViewId,@IsCurrent=v.IsCurrent,@OperationId=o.OperationId,@ProposalState=o.State,
                  @Revision=o.Revision,@Name=o.Name,@Code=o.Code
                  FROM MARVIRTUAL.ApplicationRegistrationViews v LEFT JOIN MARVIRTUAL.ApplicationRegistrationOperations o ON o.ViewId=v.ViewId
                  WHERE v.ConversationId=@OpenedConversation AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
                  ORDER BY v.IsCurrent DESC,v.CreatedAtUtc DESC,o.CreatedAtUtc DESC;
            ELSE
                SELECT TOP(1) @ViewId=v.ViewId,@IsCurrent=v.IsCurrent,@OperationId=o.OperationId,@ProposalState=o.State,
                  @Revision=o.Revision,@Name=o.Name,@Code=o.Code
                  FROM MARVIRTUAL.CompanyRegistrationViews v LEFT JOIN MARVIRTUAL.CompanyRegistrationOperations o ON o.ViewId=v.ViewId
                  WHERE v.ConversationId=@OpenedConversation AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
                  ORDER BY v.IsCurrent DESC,v.CreatedAtUtc DESC,o.CreatedAtUtc DESC;
        END;        SET @ActiveStep=CASE WHEN @OpenState='EXPIRED' THEN 'EXPIRED' WHEN @OpenState='COMMITTED' THEN 'DONE'
          WHEN @ProposalState='READY' THEN 'REVIEW' WHEN @Name IS NOT NULL THEN 'CODE'
          WHEN @FlowKind='COMPANY_REGISTRATION' THEN 'CODE_NAME' ELSE 'NAME' END;
        SELECT @CommandMessageId=MessageId,@Command=Content FROM MARVIRTUAL.ChatMessages
          WHERE ConversationId=@OpenedConversation AND Sequence=1 AND Role='user';
        SELECT @QuestionMessageId=MessageId,@Prompt=Content FROM MARVIRTUAL.ChatMessages
          WHERE ConversationId=@OpenedConversation AND Sequence=2 AND Role='assistant';
        COMMIT TRANSACTION;
        SELECT @OpenedConversation AS ConversationId,@GuidedFlowId AS GuidedFlowId,@FlowKind AS FlowKind,@OpenState AS State,
          @ActiveStep AS ActiveStep,@Revision AS Revision,@ViewId AS ViewId,@OperationId AS OperationId,
          CASE WHEN @OpenState='EXPIRED' THEN 'EXPIRED' WHEN @OpenState='COMMITTED' THEN 'COMMITTED' ELSE COALESCE(@ProposalState,CASE WHEN @FlowKind IN('APPLICATION_REGISTRATION','COMPANY_REGISTRATION') THEN 'CAPTURING' END) END AS ProposalState,
          @Name AS Name,@Code AS Code,CONVERT(BIT,CASE WHEN @ProposalState='READY' AND @IsCurrent=1 AND @OpenState='OPEN' THEN 1 ELSE 0 END) AS CanConfirm,
          @IsCurrent AS IsCurrent,@CommandMessageId AS CommandMessageId,@Command AS CommandText,
          @QuestionMessageId AS QuestionMessageId,@Prompt AS QuestionText,@Replayed AS Replayed;
        RETURN;
    END;

    IF @ConversationId IS NULL OR @CancelRequestId IS NULL OR @ConversationId='00000000-0000-0000-0000-000000000000' OR @CancelRequestId='00000000-0000-0000-0000-000000000000'
        THROW 51701,'INVALID_REQUEST',1;
    DECLARE @PriorResult VARCHAR(32),@Result VARCHAR(32),@MarkerState VARCHAR(16),@MarkerOwner UNIQUEIDENTIFIER,@MarkerApp UNIQUEIDENTIFIER,@MarkerFlow VARCHAR(40),@CancelLock INT,@ActiveOperationId UNIQUEIDENTIFIER;
    SELECT @PriorResult=ResultState FROM MARVIRTUAL.GuidedConversationCancellations
      WHERE OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND CancelRequestId=@CancelRequestId;
    IF @PriorResult IS NOT NULL
    BEGIN SELECT @PriorResult AS State,CONVERT(BIT,1) AS Replayed; RETURN; END;
    BEGIN TRANSACTION;
    DECLARE @CancelResource NVARCHAR(255)=N'FaroGuidedCancel:'+CONVERT(NVARCHAR(36),@OperatorUserId)+N':'+CONVERT(NVARCHAR(36),@OperatorApplicationId)+N':'+CONVERT(NVARCHAR(36),@ConversationId);
    EXEC @CancelLock=sys.sp_getapplock @Resource=@CancelResource,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
    IF @CancelLock<0 THROW 51703,'RETRYABLE_CONFLICT',1;
    SELECT @PriorResult=ResultState FROM MARVIRTUAL.GuidedConversationCancellations WITH(UPDLOCK,HOLDLOCK)
      WHERE OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND CancelRequestId=@CancelRequestId;
    IF @PriorResult IS NOT NULL
    BEGIN COMMIT TRANSACTION; SELECT @PriorResult AS State,CONVERT(BIT,1) AS Replayed; RETURN; END;
    IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WITH(UPDLOCK,HOLDLOCK)
      WHERE ConversationId=@ConversationId AND OwnerUserId=@OperatorUserId AND OwnerApplicationId=@OperatorApplicationId)
      THROW 51704,'FLOW_NOT_FOUND',1;
    SELECT @MarkerState=State,@MarkerOwner=OperatorUserId,@MarkerApp=OperatorApplicationId,@MarkerFlow=FlowKind
      FROM MARVIRTUAL.GuidedConversationLifecycle WITH(UPDLOCK,HOLDLOCK) WHERE ConversationId=@ConversationId;
    IF @MarkerState IS NOT NULL AND (@MarkerOwner<>@OperatorUserId OR @MarkerApp<>@OperatorApplicationId)
      THROW 51704,'FLOW_NOT_FOUND',1;
    IF @MarkerState='OPEN' AND @MarkerFlow IN('APPLICATION_REGISTRATION','COMPANY_REGISTRATION') AND EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@ConversationId AND ExpiresAtUtc<=@NowUtc)
    BEGIN
        UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED' WHERE ConversationId=@ConversationId AND State='OPEN';
        IF @MarkerFlow='APPLICATION_REGISTRATION'
            UPDATE o SET State='EXPIRED',UpdatedAtUtc=@NowUtc FROM MARVIRTUAL.ApplicationRegistrationOperations o JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId AND o.State IN('CAPTURING','READY');
        ELSE
            UPDATE o SET State='EXPIRED',UpdatedAtUtc=@NowUtc FROM MARVIRTUAL.CompanyRegistrationOperations o JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId AND o.State IN('CAPTURING','READY');
        SET @MarkerState='EXPIRED';
    END;
    IF @MarkerState='OPEN'
    BEGIN
        IF (@MarkerFlow='APPLICATION_REGISTRATION' AND EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationOperations o JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId AND o.State='COMMITTED'))
          OR (@MarkerFlow='COMPANY_REGISTRATION' AND EXISTS(SELECT 1 FROM MARVIRTUAL.CompanyRegistrationOperations o JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId AND o.State='COMMITTED'))
        BEGIN ROLLBACK TRANSACTION; SELECT CAST('ALREADY_COMMITTED' AS VARCHAR(32)) AS State,CONVERT(BIT,0) AS Replayed; RETURN; END;
    END
    ELSE
    BEGIN
        SELECT TOP(1) @MarkerFlow=FlowKind FROM
        (
            SELECT CAST('APPLICATION_REGISTRATION' AS VARCHAR(40)) AS FlowKind,COALESCE(o.UpdatedAtUtc,v.CreatedAtUtc) AS LastActivity
              FROM MARVIRTUAL.ApplicationRegistrationViews v LEFT JOIN MARVIRTUAL.ApplicationRegistrationOperations o ON o.ViewId=v.ViewId AND o.State IN('CAPTURING','READY')
             WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId AND v.IsCurrent=1
            UNION ALL
            SELECT CAST('COMPANY_REGISTRATION' AS VARCHAR(40)),COALESCE(o.UpdatedAtUtc,v.CreatedAtUtc)
              FROM MARVIRTUAL.CompanyRegistrationViews v LEFT JOIN MARVIRTUAL.CompanyRegistrationOperations o ON o.ViewId=v.ViewId AND o.State IN('CAPTURING','READY')
             WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId AND v.IsCurrent=1
        ) AS activeFlow
        ORDER BY LastActivity DESC,FlowKind;
        IF @MarkerFlow IS NULL THROW 51704,'FLOW_NOT_FOUND',1;
    END;

    IF @MarkerState='COMMITTED'
       OR (@MarkerFlow='APPLICATION_REGISTRATION' AND EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationOperations o JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId AND o.State='COMMITTED'))
       OR (@MarkerFlow='COMPANY_REGISTRATION' AND EXISTS(SELECT 1 FROM MARVIRTUAL.CompanyRegistrationOperations o JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId AND o.State='COMMITTED'))
    BEGIN ROLLBACK TRANSACTION; SELECT CAST('ALREADY_COMMITTED' AS VARCHAR(32)) AS State,CONVERT(BIT,0) AS Replayed; RETURN; END;
    IF @MarkerState='OPEN' AND @MarkerFlow IN('APPLICATION_REGISTRATION','COMPANY_REGISTRATION') AND EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@ConversationId AND ExpiresAtUtc<=@NowUtc)
    BEGIN
        UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED' WHERE ConversationId=@ConversationId AND State='OPEN';
        IF @MarkerFlow='APPLICATION_REGISTRATION'
            UPDATE o SET State='EXPIRED',UpdatedAtUtc=@NowUtc FROM MARVIRTUAL.ApplicationRegistrationOperations o JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId AND o.State IN('CAPTURING','READY');
        ELSE
            UPDATE o SET State='EXPIRED',UpdatedAtUtc=@NowUtc FROM MARVIRTUAL.CompanyRegistrationOperations o JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId AND o.State IN('CAPTURING','READY');
        SET @MarkerState='EXPIRED';
    END;
    IF @MarkerState='OPEN'
    BEGIN
        IF (@MarkerFlow='APPLICATION_REGISTRATION' AND EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationOperations o JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId AND o.State='COMMITTED'))
          OR (@MarkerFlow='COMPANY_REGISTRATION' AND EXISTS(SELECT 1 FROM MARVIRTUAL.CompanyRegistrationOperations o JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId AND o.State='COMMITTED'))
        BEGIN ROLLBACK TRANSACTION; SELECT CAST('ALREADY_COMMITTED' AS VARCHAR(32)) AS State,CONVERT(BIT,0) AS Replayed; RETURN; END;
    END
    ELSE
    BEGIN
        SELECT TOP(1) @MarkerFlow=FlowKind FROM
        (
            SELECT CAST('APPLICATION_REGISTRATION' AS VARCHAR(40)) AS FlowKind,COALESCE(o.UpdatedAtUtc,v.CreatedAtUtc) AS LastActivity
              FROM MARVIRTUAL.ApplicationRegistrationViews v LEFT JOIN MARVIRTUAL.ApplicationRegistrationOperations o ON o.ViewId=v.ViewId AND o.State IN('CAPTURING','READY')
             WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId AND v.IsCurrent=1
            UNION ALL
            SELECT CAST('COMPANY_REGISTRATION' AS VARCHAR(40)),COALESCE(o.UpdatedAtUtc,v.CreatedAtUtc)
              FROM MARVIRTUAL.CompanyRegistrationViews v LEFT JOIN MARVIRTUAL.CompanyRegistrationOperations o ON o.ViewId=v.ViewId AND o.State IN('CAPTURING','READY')
             WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId AND v.IsCurrent=1
        ) AS activeFlow
        ORDER BY LastActivity DESC,FlowKind;
        IF @MarkerFlow IS NULL THROW 51704,'FLOW_NOT_FOUND',1;
    END;

    IF @MarkerFlow='APPLICATION_REGISTRATION'
        SELECT TOP(1) @ActiveOperationId=o.OperationId
        FROM MARVIRTUAL.ApplicationRegistrationOperations o WITH(UPDLOCK,HOLDLOCK)
        JOIN MARVIRTUAL.ApplicationRegistrationViews v WITH(UPDLOCK,HOLDLOCK) ON v.ViewId=o.ViewId
        WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
          AND v.IsCurrent=1 AND o.State IN('CAPTURING','READY','EXPIRED')
        ORDER BY o.UpdatedAtUtc DESC,o.CreatedAtUtc DESC,o.OperationId;
    ELSE IF @MarkerFlow='COMPANY_REGISTRATION'
        SELECT TOP(1) @ActiveOperationId=o.OperationId
        FROM MARVIRTUAL.CompanyRegistrationOperations o WITH(UPDLOCK,HOLDLOCK)
        JOIN MARVIRTUAL.CompanyRegistrationViews v WITH(UPDLOCK,HOLDLOCK) ON v.ViewId=o.ViewId
        WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
          AND v.IsCurrent=1 AND o.State IN('CAPTURING','READY','EXPIRED')
        ORDER BY o.UpdatedAtUtc DESC,o.CreatedAtUtc DESC,o.OperationId;
    IF @MarkerFlow='COMPANY_REGISTRATION'
    BEGIN
        UPDATE MARVIRTUAL.CompanyRegistrationOperations SET State='CANCELLED',Code=NULL,Name=NULL,CodeErrorCode=NULL,NameErrorCode=NULL,UpdatedAtUtc=SYSUTCDATETIME()
          WHERE State IN('CAPTURING','READY','EXPIRED') AND ViewId IN(SELECT ViewId FROM MARVIRTUAL.CompanyRegistrationViews WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId);
        UPDATE MARVIRTUAL.CompanyRegistrationViews SET IsCurrent=0 WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId;
    END
    ELSE IF @MarkerFlow='APPLICATION_REGISTRATION'
    BEGIN
        UPDATE MARVIRTUAL.ApplicationRegistrationOperations SET State='CANCELLED',Name=NULL,Code=NULL,NameErrorCode=NULL,CodeErrorCode=NULL,UpdatedAtUtc=SYSUTCDATETIME()
          WHERE State IN('CAPTURING','READY','EXPIRED') AND ViewId IN(SELECT ViewId FROM MARVIRTUAL.ApplicationRegistrationViews WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId);
        UPDATE MARVIRTUAL.ApplicationRegistrationViews SET IsCurrent=0 WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId;
    END
    ELSE THROW 51704,'FLOW_NOT_FOUND',1;

    IF @MarkerState='OPEN' OR (@MarkerFlow IN('APPLICATION_REGISTRATION','COMPANY_REGISTRATION') AND @MarkerState='EXPIRED')
    BEGIN
        UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='CANCELLED',CancelRequestId=@CancelRequestId WHERE ConversationId=@ConversationId;
        IF @MarkerFlow='APPLICATION_REGISTRATION'
        BEGIN
            DELETE o FROM MARVIRTUAL.ApplicationRegistrationOperations o JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId;
            DELETE MARVIRTUAL.ApplicationRegistrationViews WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId;
        END
        ELSE IF @MarkerFlow='COMPANY_REGISTRATION'
        BEGIN
            DELETE o FROM MARVIRTUAL.CompanyRegistrationOperations o JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId;
            DELETE MARVIRTUAL.CompanyRegistrationViews WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId;
        END;
        DELETE MARVIRTUAL.ChatConversations WHERE ConversationId=@ConversationId AND OwnerUserId=@OperatorUserId AND OwnerApplicationId=@OperatorApplicationId;
        SET @Result='CANCELLED_AND_DELETED';
    END
    ELSE SET @Result='CANCELLED_PRESERVED';
    INSERT MARVIRTUAL.GuidedConversationCancellations(OperatorUserId,OperatorApplicationId,CancelRequestId,ConversationId,OperationId,ResultState)
      VALUES(@OperatorUserId,@OperatorApplicationId,@CancelRequestId,@ConversationId,@ActiveOperationId,@Result);
    COMMIT TRANSACTION;
    SELECT @Result AS State,CONVERT(BIT,0) AS Replayed;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE MARVIRTUAL.Chat_ApplicationRegistration
    @Action VARCHAR(16),
    @OperatorUserId UNIQUEIDENTIFIER,
    @OperatorApplicationId UNIQUEIDENTIFIER,
    @ConversationId UNIQUEIDENTIFIER=NULL,
    @ClientViewNonce UNIQUEIDENTIFIER=NULL,
    @ClientRequestId UNIQUEIDENTIFIER=NULL,
    @ViewId UNIQUEIDENTIFIER=NULL,
    @OperationId UNIQUEIDENTIFIER=NULL,
    @Revision INT=NULL,
    @Field VARCHAR(8)=NULL,
    @Value NVARCHAR(MAX)=NULL,
    @NowUtc DATETIME2(7)=NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    SET @NowUtc=COALESCE(@NowUtc,SYSUTCDATETIME());
    IF @Action NOT IN('OPEN_VIEW','CAPTURE','STATUS','CONFIRM') THROW 51701,'INVALID_REQUEST',1;
    EXEC MARVIRTUAL.Chat_AssertFaroAdmin @OperatorUserId,@OperatorApplicationId;
    DECLARE @Current BIT=0,@Replayed BIT=0,@State VARCHAR(16),@Name NVARCHAR(100),@Code NVARCHAR(50),
      @NameError VARCHAR(32),@CodeError VARCHAR(32),@ResultApplicationId UNIQUEIDENTIFIER,@Now DATETIME2(7)=@NowUtc,
      @LockResult INT,@ExistingView UNIQUEIDENTIFIER,@ExistingConversation UNIQUEIDENTIFIER,@Answer NVARCHAR(2000),@Changed BIT=0,@InputOperationId UNIQUEIDENTIFIER=@OperationId,@ExpectedRevision INT=@Revision;

    IF @Action='OPEN_VIEW'
    BEGIN
        IF @ConversationId IS NULL OR @ClientViewNonce IS NULL OR @ClientViewNonce='00000000-0000-0000-0000-000000000000' THROW 51701,'INVALID_REQUEST',1;
        IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@ConversationId AND OwnerUserId=@OperatorUserId AND OwnerApplicationId=@OperatorApplicationId)
          THROW 51704,'FLOW_NOT_FOUND',1;
        BEGIN TRANSACTION;
        SET @LockResult=0;
        DECLARE @ViewLock NVARCHAR(255)=N'FaroApplicationRegistration:View:'+CONVERT(NVARCHAR(36),@OperatorUserId)+N':'+CONVERT(NVARCHAR(36),@OperatorApplicationId)+N':'+CONVERT(NVARCHAR(36),@ConversationId);
        EXEC @LockResult=sys.sp_getapplock @Resource=@ViewLock,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
        IF @LockResult<0 THROW 51703,'RETRYABLE_CONFLICT',1;
        UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED'
          WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId
            AND FlowKind='APPLICATION_REGISTRATION' AND State='OPEN' AND ExpiresAtUtc<=@NowUtc;
        UPDATE o SET State='EXPIRED',UpdatedAtUtc=@NowUtc
          FROM MARVIRTUAL.ApplicationRegistrationOperations o JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ViewId=o.ViewId
          JOIN MARVIRTUAL.GuidedConversationLifecycle g ON g.ConversationId=v.ConversationId
          WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
            AND g.FlowKind='APPLICATION_REGISTRATION' AND g.State='EXPIRED' AND o.State IN('CAPTURING','READY');
        SELECT @ViewId=ViewId,@ExistingConversation=ConversationId,@Current=IsCurrent FROM MARVIRTUAL.ApplicationRegistrationViews WITH(UPDLOCK,HOLDLOCK)
          WHERE OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND ClientViewNonce=@ClientViewNonce;
        IF @ViewId IS NULL AND EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND FlowKind='APPLICATION_REGISTRATION')
        BEGIN
            SELECT TOP(1) @ViewId=ViewId,@Current=IsCurrent FROM MARVIRTUAL.ApplicationRegistrationViews WITH(UPDLOCK,HOLDLOCK)
              WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND IsCurrent=1
              ORDER BY CreatedAtUtc DESC;
            IF @ViewId IS NOT NULL BEGIN SET @ExistingConversation=@ConversationId; SET @Replayed=1; END;
        END;
        IF @ViewId IS NOT NULL
        BEGIN
            IF @ExistingConversation<>@ConversationId THROW 51704,'FLOW_NOT_FOUND',1;
            SET @Replayed=1;
        END
        ELSE
        BEGIN
            UPDATE MARVIRTUAL.ApplicationRegistrationViews SET IsCurrent=0 WHERE OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND ConversationId=@ConversationId AND IsCurrent=1;
            UPDATE MARVIRTUAL.ApplicationRegistrationOperations SET State='EXPIRED',UpdatedAtUtc=@Now
              WHERE State IN('CAPTURING','READY') AND ViewId IN(SELECT ViewId FROM MARVIRTUAL.ApplicationRegistrationViews WHERE OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND ConversationId=@ConversationId);
            SET @ViewId=NEWID(); SET @Current=1;
            INSERT MARVIRTUAL.ApplicationRegistrationViews(ViewId,OperatorUserId,OperatorApplicationId,ConversationId,ClientViewNonce,IsCurrent)
              VALUES(@ViewId,@OperatorUserId,@OperatorApplicationId,@ConversationId,@ClientViewNonce,1);
            IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId)
              AND NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationOperations o JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId)
            BEGIN
                DECLARE @Seq INT=ISNULL((SELECT MAX(Sequence) FROM MARVIRTUAL.ChatMessages WITH(UPDLOCK,HOLDLOCK) WHERE ConversationId=@ConversationId),0)+1;
                INSERT MARVIRTUAL.ChatMessages(ConversationId,Sequence,Role,Content,Intent)
                  VALUES(@ConversationId,@Seq,'user',N'Dar de alta una aplicaciÃƒÂ³n','application_registration'),(@ConversationId,@Seq+1,'assistant',N'Ã‚Â¿CÃƒÂ³mo se llama la aplicaciÃƒÂ³n?','application_registration');
            END;
        END;
        SELECT TOP(1) @OperationId=OperationId,@State=State,@Revision=Revision,@Name=Name,@Code=Code,
          @NameError=NameErrorCode,@CodeError=CodeErrorCode,@ResultApplicationId=ResultApplicationId
          FROM MARVIRTUAL.ApplicationRegistrationOperations WHERE ViewId=@ViewId ORDER BY CreatedAtUtc DESC;
        SET @Current=COALESCE((SELECT IsCurrent FROM MARVIRTUAL.ApplicationRegistrationViews WHERE ViewId=@ViewId),0);
        COMMIT TRANSACTION;
        GOTO ReturnSnapshot;
    END;

    IF @Action='CAPTURE'
    BEGIN
        IF @ConversationId IS NULL OR @ViewId IS NULL OR @ClientRequestId IS NULL OR @ClientRequestId='00000000-0000-0000-0000-000000000000' OR @Field NOT IN('name','code') OR @Value IS NULL OR LEN(@Value)>2000
          THROW 51701,'INVALID_REQUEST',1;
        BEGIN TRANSACTION;
        DECLARE @CaptureLock NVARCHAR(255)=N'FaroApplicationRegistration:Conversation:'+CONVERT(NVARCHAR(36),@OperatorUserId)+N':'+CONVERT(NVARCHAR(36),@OperatorApplicationId)+N':'+CONVERT(NVARCHAR(36),@ConversationId);
        EXEC @LockResult=sys.sp_getapplock @Resource=@CaptureLock,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
        IF @LockResult<0 THROW 51703,'RETRYABLE_CONFLICT',1;
        SELECT @Current=IsCurrent FROM MARVIRTUAL.ApplicationRegistrationViews WITH(UPDLOCK,HOLDLOCK)
          WHERE ViewId=@ViewId AND ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId;
        IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationViews WHERE ViewId=@ViewId AND ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId) THROW 51704,'FLOW_NOT_FOUND',1;
        IF EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WITH(UPDLOCK,HOLDLOCK) WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND FlowKind='APPLICATION_REGISTRATION' AND State IN('OPEN','EXPIRED') AND (State='EXPIRED' OR ExpiresAtUtc<=@NowUtc))
        BEGIN
            UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED' WHERE ConversationId=@ConversationId AND FlowKind='APPLICATION_REGISTRATION' AND State='OPEN';
            UPDATE o SET State='EXPIRED',UpdatedAtUtc=@NowUtc FROM MARVIRTUAL.ApplicationRegistrationOperations o JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId AND o.State IN('CAPTURING','READY');
            SELECT TOP(1) @OperationId=OperationId,@Revision=Revision,@Name=Name,@Code=Code,@NameError=NameErrorCode,@CodeError=CodeErrorCode,@ResultApplicationId=ResultApplicationId FROM MARVIRTUAL.ApplicationRegistrationOperations WHERE ViewId=@ViewId ORDER BY CreatedAtUtc DESC;
            SET @State='EXPIRED'; COMMIT TRANSACTION; GOTO ReturnSnapshot;
        END;
        IF @Current=0 THROW 51706,'FLOW_NOT_CURRENT',1;
        SELECT TOP(1) @OperationId=OperationId,@State=State,@Revision=Revision,@Name=Name,@Code=Code,
          @NameError=NameErrorCode,@CodeError=CodeErrorCode,@ResultApplicationId=ResultApplicationId
          FROM MARVIRTUAL.ApplicationRegistrationOperations WITH(UPDLOCK,HOLDLOCK) WHERE ViewId=@ViewId ORDER BY CreatedAtUtc DESC;
        IF EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationOperations WHERE OperationId=@OperationId AND LastRequestId=@ClientRequestId)
        BEGIN SET @Replayed=1; COMMIT TRANSACTION; GOTO ReturnSnapshot; END;
        IF @OperationId IS NULL
        BEGIN
            IF @InputOperationId IS NOT NULL OR @Field<>'name' THROW 51707,'REVISION_CONFLICT',1;
            SET @OperationId=NEWID(); SET @Revision=1; SET @State='CAPTURING';
            INSERT MARVIRTUAL.ApplicationRegistrationOperations(OperationId,ViewId,Revision,State,LastRequestId)
              VALUES(@OperationId,@ViewId,@Revision,@State,@ClientRequestId);
        END
        ELSE
        BEGIN
            IF @InputOperationId IS NULL OR @InputOperationId<>@OperationId OR @ExpectedRevision IS NULL OR @ExpectedRevision<>@Revision OR @State NOT IN('CAPTURING','READY')
              THROW 51707,'REVISION_CONFLICT',1;
        END;

        DECLARE @Normalized NVARCHAR(MAX)=@Value,@FieldError VARCHAR(32)=NULL;
        IF NULLIF(LTRIM(RTRIM(@Normalized)),N'') IS NULL SET @FieldError='FIELD_REQUIRED';
        ELSE IF (@Field='name' AND DATALENGTH(@Normalized)>200) OR (@Field='code' AND DATALENGTH(@Normalized)>100) SET @FieldError='FIELD_TOO_LONG';
        IF @Field='name'
        BEGIN
            IF @FieldError IS NULL BEGIN SET @Name=CONVERT(NVARCHAR(100),@Normalized); SET @NameError=NULL; END ELSE SET @NameError=@FieldError;
        END
        ELSE
        BEGIN
            IF @Name IS NULL OR @NameError IS NOT NULL THROW 51707,'REVISION_CONFLICT',1;
            IF @FieldError IS NULL BEGIN SET @Code=CONVERT(NVARCHAR(50),@Normalized); SET @CodeError=NULL; END ELSE SET @CodeError=@FieldError;
        END;
        SET @State=CASE WHEN @Name IS NOT NULL AND @Code IS NOT NULL AND @NameError IS NULL AND @CodeError IS NULL THEN 'READY' ELSE 'CAPTURING' END;
        UPDATE MARVIRTUAL.ApplicationRegistrationOperations SET Name=@Name,Code=@Code,NameErrorCode=@NameError,CodeErrorCode=@CodeError,
          State=@State,Revision=CASE WHEN @InputOperationId IS NULL THEN Revision ELSE Revision+1 END,
          LastRequestId=@ClientRequestId,UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
        SELECT @Revision=Revision FROM MARVIRTUAL.ApplicationRegistrationOperations WHERE OperationId=@OperationId;
        SET @Answer=CASE WHEN @FieldError='FIELD_REQUIRED' THEN IIF(@Field='name',N'El nombre es obligatorio. Escribe el nombre de la aplicaciÃƒÂ³n.',N'El cÃƒÂ³digo es obligatorio. Escribe el cÃƒÂ³digo de la aplicaciÃƒÂ³n.')
          WHEN @FieldError='FIELD_TOO_LONG' THEN IIF(@Field='name',N'El nombre admite hasta 100 unidades UTF-16. CorrÃƒÂ­gelo.',N'El cÃƒÂ³digo admite hasta 50 unidades UTF-16. CorrÃƒÂ­gelo.')
          WHEN @State='READY' THEN N'Vas a registrar '+@Name+N' con el cÃƒÂ³digo '+@Code+N'. Ã‚Â¿Confirmas el alta?'
          WHEN @Name IS NULL THEN N'Ã‚Â¿CÃƒÂ³mo se llama la aplicaciÃƒÂ³n?'
          ELSE N'Ã‚Â¿CuÃƒÂ¡l es el cÃƒÂ³digo de la aplicaciÃƒÂ³n?' END;
        DECLARE @MessageSequence INT=ISNULL((SELECT MAX(Sequence) FROM MARVIRTUAL.ChatMessages WITH(UPDLOCK,HOLDLOCK) WHERE ConversationId=@ConversationId),0)+1;
        INSERT MARVIRTUAL.ChatMessages(ConversationId,Sequence,Role,Content,Intent)
          VALUES(@ConversationId,@MessageSequence,'user',@Value,'application_registration'),(@ConversationId,@MessageSequence+1,'assistant',@Answer,'application_registration');
        UPDATE MARVIRTUAL.ChatConversations SET UpdatedAt=@Now WHERE ConversationId=@ConversationId;
        COMMIT TRANSACTION;
        GOTO ReturnSnapshot;
    END;

    IF @Action='STATUS' OR @Action='CONFIRM'
    BEGIN
        IF @ConversationId IS NULL OR @ViewId IS NULL OR @OperationId IS NULL OR (@Action='CONFIRM' AND (@Revision IS NULL OR @Revision<1))
          THROW 51701,'INVALID_REQUEST',1;
        BEGIN TRANSACTION;
        DECLARE @ActionLock NVARCHAR(255)=N'FaroApplicationRegistration:Conversation:'+CONVERT(NVARCHAR(36),@OperatorUserId)+N':'+CONVERT(NVARCHAR(36),@OperatorApplicationId)+N':'+CONVERT(NVARCHAR(36),@ConversationId);
        EXEC @LockResult=sys.sp_getapplock @Resource=@ActionLock,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
        IF @LockResult<0 THROW 51703,'RETRYABLE_CONFLICT',1;
        IF @Action='STATUS' AND EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationCancellations WHERE ConversationId=@ConversationId)
        BEGIN
            IF EXISTS
            (
                SELECT 1
                FROM MARVIRTUAL.GuidedConversationLifecycle l WITH(UPDLOCK,HOLDLOCK)
                JOIN MARVIRTUAL.GuidedConversationCancellations c WITH(UPDLOCK,HOLDLOCK)
                  ON c.OperatorUserId=l.OperatorUserId AND c.OperatorApplicationId=l.OperatorApplicationId
                 AND c.ConversationId=l.ConversationId AND c.CancelRequestId=l.CancelRequestId
                WHERE l.ConversationId=@ConversationId AND l.OperatorUserId=@OperatorUserId
                  AND l.OperatorApplicationId=@OperatorApplicationId AND l.FlowKind='APPLICATION_REGISTRATION'
                  AND l.State='CANCELLED' AND c.OperationId=@OperationId
                  AND c.ResultState IN('CANCELLED_AND_DELETED','CANCELLED_PRESERVED')
            )
            BEGIN
                SET @State='CANCELLED'; SET @Revision=NULL; SET @Name=NULL; SET @Code=NULL;
                SET @NameError=NULL; SET @CodeError=NULL; SET @ResultApplicationId=NULL; SET @Current=0; SET @Replayed=0;
                COMMIT TRANSACTION; GOTO ReturnSnapshot;
            END;
            THROW 51704,'FLOW_NOT_FOUND',1;
        END;
        SELECT @Current=IsCurrent FROM MARVIRTUAL.ApplicationRegistrationViews WITH(UPDLOCK,HOLDLOCK)
          WHERE ViewId=@ViewId AND ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId;
        IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationViews WHERE ViewId=@ViewId AND ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId) THROW 51704,'FLOW_NOT_FOUND',1;
        SELECT @State=State,@Revision=Revision,@Name=Name,@Code=Code,@NameError=NameErrorCode,@CodeError=CodeErrorCode,@ResultApplicationId=ResultApplicationId
          FROM MARVIRTUAL.ApplicationRegistrationOperations WITH(UPDLOCK,HOLDLOCK) WHERE OperationId=@OperationId AND ViewId=@ViewId;
        IF @State IS NULL THROW 51704,'FLOW_NOT_FOUND',1;
        IF EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WITH(UPDLOCK,HOLDLOCK) WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND FlowKind='APPLICATION_REGISTRATION' AND State IN('OPEN','EXPIRED') AND (State='EXPIRED' OR ExpiresAtUtc<=@NowUtc))
        BEGIN
            UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED' WHERE ConversationId=@ConversationId AND FlowKind='APPLICATION_REGISTRATION' AND State='OPEN';
            UPDATE MARVIRTUAL.ApplicationRegistrationOperations SET State='EXPIRED',UpdatedAtUtc=@NowUtc WHERE OperationId=@OperationId AND State IN('CAPTURING','READY');
            SET @State='EXPIRED'; COMMIT TRANSACTION; GOTO ReturnSnapshot;
        END;
        IF @Action='CONFIRM'
        BEGIN
            IF @State='COMMITTED' BEGIN SET @Replayed=1; COMMIT TRANSACTION; GOTO ReturnSnapshot; END;
            IF @Current=0 OR @State NOT IN('READY') THROW 51707,'REVISION_CONFLICT',1;
            IF @ExpectedRevision IS NULL OR @Revision<>@ExpectedRevision THROW 51707,'REVISION_CONFLICT',1;
            IF @NameError IS NOT NULL OR @CodeError IS NOT NULL THROW 51707,'REVISION_CONFLICT',1;
            DECLARE @CreatedApplicationId UNIQUEIDENTIFIER,@CodeExists BIT=0;
            EXEC security.Application_Create @OperatorUserId=@OperatorUserId,@OperatorApplicationId=@OperatorApplicationId,
              @Code=@Code,@Name=@Name,@ApplicationId=@CreatedApplicationId OUTPUT,@CodeAlreadyExists=@CodeExists OUTPUT;
            IF @CodeExists=1
            BEGIN
                SET @CodeError='CODE_ALREADY_EXISTS';
                UPDATE MARVIRTUAL.ApplicationRegistrationOperations SET CodeErrorCode=@CodeError,UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
                COMMIT TRANSACTION; GOTO ReturnSnapshot;
            END;
            UPDATE MARVIRTUAL.ApplicationRegistrationOperations SET State='COMMITTED',ResultApplicationId=@CreatedApplicationId,
              CodeErrorCode=NULL,UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
            UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='COMMITTED' WHERE ConversationId=@ConversationId AND State='OPEN';
            SET @State='COMMITTED'; SET @ResultApplicationId=@CreatedApplicationId; SET @Replayed=0;
            DECLARE @SuccessSequence INT=ISNULL((SELECT MAX(Sequence) FROM MARVIRTUAL.ChatMessages WITH(UPDLOCK,HOLDLOCK) WHERE ConversationId=@ConversationId),0)+1;
            INSERT MARVIRTUAL.ChatMessages(ConversationId,Sequence,Role,Content,Intent)
              VALUES(@ConversationId,@SuccessSequence,'assistant',N'AplicaciÃƒÂ³n '+@Name+N' ('+@Code+N') registrada.','application_registration');
            UPDATE MARVIRTUAL.ChatConversations SET UpdatedAt=@Now WHERE ConversationId=@ConversationId;
        END;
        COMMIT TRANSACTION;
        GOTO ReturnSnapshot;
    END;

    THROW 51701,'INVALID_REQUEST',1;

ReturnSnapshot:
    SELECT @ConversationId AS ConversationId,@ViewId AS ViewId,@OperationId AS OperationId,@Revision AS Revision,
      @State AS State,@Name AS Name,@Code AS Code,@ResultApplicationId AS ResultApplicationId,
      @NameError AS NameErrorCode,@CodeError AS CodeErrorCode,CONVERT(BIT,COALESCE(@Current,0)) AS IsCurrent,@Replayed AS Replayed;
END;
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
        IF @ConversationId IS NULL OR @OperationId IS NULL OR (@Action<>'STATUS' AND @ViewId IS NULL)
            THROW 51701,'INVALID_REQUEST',1;
        IF @Action IN ('CONFIRM','REJECT') AND (@Revision IS NULL OR @Revision<1) THROW 51701,'INVALID_REQUEST',1;
        BEGIN TRANSACTION;
        SET @LockResource=N'FaroCompanyRegistration:Conversation:'+CONVERT(NVARCHAR(36),@OperatorUserId)+N':'+CONVERT(NVARCHAR(36),@OperatorApplicationId)+N':'+CONVERT(NVARCHAR(36),@ConversationId);
        EXEC @LockResult=sys.sp_getapplock @Resource=@LockResource,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
        IF @LockResult<0 THROW 51703,'RETRYABLE_CONFLICT',1;
        IF @Action='STATUS' AND EXISTS
          (SELECT 1 FROM MARVIRTUAL.GuidedConversationCancellations WITH(UPDLOCK,HOLDLOCK) WHERE ConversationId=@ConversationId)
        BEGIN
            IF EXISTS
            (
                SELECT 1
                FROM MARVIRTUAL.GuidedConversationLifecycle l WITH(UPDLOCK,HOLDLOCK)
                JOIN MARVIRTUAL.GuidedConversationCancellations c WITH(UPDLOCK,HOLDLOCK)
                  ON c.OperatorUserId=l.OperatorUserId AND c.OperatorApplicationId=l.OperatorApplicationId
                 AND c.ConversationId=l.ConversationId AND c.CancelRequestId=l.CancelRequestId
                WHERE l.ConversationId=@ConversationId AND l.OperatorUserId=@OperatorUserId
                  AND l.OperatorApplicationId=@OperatorApplicationId AND l.FlowKind='COMPANY_REGISTRATION'
                  AND l.State='CANCELLED' AND c.OperationId=@OperationId
                  AND c.ResultState IN('CANCELLED_AND_DELETED','CANCELLED_PRESERVED')
            )
            BEGIN
                SET @Current=0; SET @State='CANCELLED'; SET @Revision=NULL; SET @Code=NULL; SET @Name=NULL;
                SET @CodeError=NULL; SET @NameError=NULL; SET @CompanyId=NULL; SET @ResultCode=NULL; SET @ResultName=NULL;
                SET @ExpiresAtUtc=NULL; SET @Replayed=0;
                COMMIT TRANSACTION; GOTO ReturnSnapshot;
            END;
            THROW 51704,'FLOW_NOT_FOUND',1;
        END;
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
                DECLARE @ResultAnswer NVARCHAR(MAX)=N'CompaÃƒÂ±ÃƒÂ­a '+@ResultName+N' ('+@ResultCode+N') registrada. No se asignaron aplicaciones ni accesos.';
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
GO
