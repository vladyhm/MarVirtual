-- T016 Application-only synthetic expiration check. SQL DEV via approved tunnel.
-- No business catalog inserts are expected; all timestamps are injected through the supported SP parameters.
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
SET ANSI_PADDING ON;
SET ANSI_WARNINGS ON;
SET ARITHABORT ON;
SET CONCAT_NULL_YIELDS_NULL ON;
SET NUMERIC_ROUNDABORT OFF;
SET NOCOUNT ON;
SET XACT_ABORT ON;

IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev'
BEGIN SELECT 'T016_RESULT=BLOCKED|DB_CONTEXT'; RETURN; END;
IF HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_GuidedConversationLifecycle',N'OBJECT',N'EXECUTE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_ApplicationRegistration',N'OBJECT',N'EXECUTE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatConversations',N'OBJECT',N'INSERT')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatConversations',N'OBJECT',N'DELETE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatMessages',N'OBJECT',N'INSERT')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ApplicationRegistrationViews',N'OBJECT',N'DELETE')<>1
BEGIN SELECT 'T016_RESULT=BLOCKED|PERMISSIONS'; RETURN; END;

DECLARE @ActorUserId UNIQUEIDENTIFIER,@ActorApplicationId UNIQUEIDENTIFIER;
SELECT @ActorUserId=u.Id
FROM security.Users u
JOIN security.ApplicationUsers au ON au.UserId=u.Id
JOIN security.Applications a ON a.Id=au.ApplicationId
WHERE u.UserName=N'$(QaUserName)' AND a.Code=N'ELFARO' AND au.IsActive=1;
SELECT @ActorApplicationId=Id FROM security.Applications WHERE Code=N'ELFARO' AND IsActive=1;
IF @ActorUserId IS NULL OR @ActorApplicationId IS NULL
BEGIN SELECT 'T016_RESULT=BLOCKED|ACTOR_NOT_FOUND'; RETURN; END;
BEGIN TRY
    EXEC MARVIRTUAL.Chat_AssertFaroAdmin @ActorUserId,@ActorApplicationId;
END TRY
BEGIN CATCH
    SELECT 'T016_RESULT=BLOCKED|ACTOR_GATE'; RETURN;
END CATCH;

DECLARE @BaseUtc DATETIME2(7)=CONVERT(DATETIME2(7),'2026-12-01T00:00:00.0000000');
DECLARE @Deadline DATETIME2(7)=DATEADD(HOUR,24,@BaseUtc),@Before DATETIME2(7),@After DATETIME2(7);
SET @Before=DATEADD(SECOND,-1,@Deadline); SET @After=DATEADD(SECOND,1,@Deadline);
DECLARE @Plus1 DATETIME2(7)=DATEADD(MINUTE,1,@BaseUtc),@Plus2 DATETIME2(7)=DATEADD(MINUTE,2,@BaseUtc);
DECLARE @CreationRequestId UNIQUEIDENTIFIER=NEWID(),@NameRequestId UNIQUEIDENTIFIER=NEWID(),@CodeRequestId UNIQUEIDENTIFIER=NEWID(),@ExpireCaptureRequestId UNIQUEIDENTIFIER=NEWID(),@CancelRequestId UNIQUEIDENTIFIER=NEWID(),@CleanupCancelRequestId UNIQUEIDENTIFIER=NEWID();
DECLARE @ConversationId UNIQUEIDENTIFIER,@FlowId UNIQUEIDENTIFIER,@ViewId UNIQUEIDENTIFIER,@OperationId UNIQUEIDENTIFIER;
DECLARE @CommandMessageId BIGINT,@QuestionMessageId BIGINT,@Revision INT,@MessageCount INT,@CleanupOk BIT=1,@ErrorCode VARCHAR(32)='NONE';
DECLARE @Name NVARCHAR(100)=N'SPEC009 T016 Application '+CONVERT(NVARCHAR(36),NEWID());
DECLARE @Code NVARCHAR(50)=N'S9T016'+REPLACE(CONVERT(NVARCHAR(36),NEWID()),'-','');
DECLARE @Open TABLE(ConversationId UNIQUEIDENTIFIER,GuidedFlowId UNIQUEIDENTIFIER,FlowKind VARCHAR(40),State VARCHAR(16),ActiveStep VARCHAR(16),Revision INT NULL,ViewId UNIQUEIDENTIFIER NULL,OperationId UNIQUEIDENTIFIER NULL,ProposalState VARCHAR(16) NULL,Name NVARCHAR(100) NULL,Code NVARCHAR(50) NULL,CanConfirm BIT,IsCurrent BIT NULL,CommandMessageId BIGINT,CommandText NVARCHAR(120),QuestionMessageId BIGINT,QuestionText NVARCHAR(2000),Replayed BIT);
DECLARE @Result TABLE(ConversationId UNIQUEIDENTIFIER,ViewId UNIQUEIDENTIFIER,OperationId UNIQUEIDENTIFIER,Revision INT,State VARCHAR(16),Name NVARCHAR(100),Code NVARCHAR(50),ResultApplicationId UNIQUEIDENTIFIER,NameErrorCode VARCHAR(32),CodeErrorCode VARCHAR(32),IsCurrent BIT,Replayed BIT);
DECLARE @Cancel TABLE(State VARCHAR(32),Replayed BIT);

BEGIN TRY
    IF EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WHERE OperatorUserId=@ActorUserId AND OperatorApplicationId=@ActorApplicationId AND CreationRequestId=@CreationRequestId)
        THROW 51990,'T016_REQUEST_COLLISION',1;
    INSERT @Open EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='OPEN',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@FlowKind='APPLICATION_REGISTRATION',@CreationRequestId=@CreationRequestId,@NowUtc=@BaseUtc;
    SELECT @ConversationId=ConversationId,@FlowId=GuidedFlowId,@ViewId=ViewId,@OperationId=OperationId,@CommandMessageId=CommandMessageId,@QuestionMessageId=QuestionMessageId FROM @Open;
    IF (SELECT COUNT(*) FROM @Open)<>1 OR @ConversationId IS NULL OR @FlowId IS NULL OR @ViewId IS NULL OR @CommandMessageId IS NULL OR @QuestionMessageId IS NULL OR (SELECT State FROM @Open)<>'OPEN' OR (SELECT ActiveStep FROM @Open)<>'NAME'
        THROW 51991,'T016_OPEN_FAILED',1;
    IF (SELECT ExpiresAtUtc FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@ConversationId)<>@Deadline
        THROW 51991,'T016_DEADLINE_NOT_24H',1;

    INSERT @Result EXEC MARVIRTUAL.Chat_ApplicationRegistration @Action='CAPTURE',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@ConversationId,@ViewId=@ViewId,@ClientRequestId=@NameRequestId,@Field='name',@Value=@Name,@NowUtc=@Plus1;
    SELECT @OperationId=OperationId,@Revision=Revision FROM @Result;
    IF (SELECT State FROM @Result)<>'CAPTURING' OR @OperationId IS NULL OR @Revision<>1 OR (SELECT Name FROM @Result)<>@Name
        THROW 51991,'T016_NAME_CAPTURE_FAILED',1;
    DELETE @Result;
    INSERT @Result EXEC MARVIRTUAL.Chat_ApplicationRegistration @Action='CAPTURE',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@ConversationId,@ViewId=@ViewId,@OperationId=@OperationId,@Revision=@Revision,@ClientRequestId=@CodeRequestId,@Field='code',@Value=@Code,@NowUtc=@Plus2;
    SELECT @Revision=Revision FROM @Result;
    IF (SELECT State FROM @Result)<>'READY' OR @Revision<>2 OR (SELECT Name FROM @Result)<>@Name OR (SELECT Code FROM @Result)<>@Code
        THROW 51991,'T016_CODE_CAPTURE_FAILED',1;
    SET @MessageCount=(SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@ConversationId);

    DELETE @Result;
    INSERT @Result EXEC MARVIRTUAL.Chat_ApplicationRegistration @Action='STATUS',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@ConversationId,@ViewId=@ViewId,@OperationId=@OperationId,@Revision=@Revision,@NowUtc=@Before;
    IF (SELECT State FROM @Result)<>'READY' OR (SELECT State FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@ConversationId)<>'OPEN' OR (SELECT Name FROM @Result)<>@Name OR (SELECT Code FROM @Result)<>@Code
        THROW 51991,'T016_BEFORE_DEADLINE_FAILED',1;

    DELETE @Result;
    INSERT @Result EXEC MARVIRTUAL.Chat_ApplicationRegistration @Action='CAPTURE',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@ConversationId,@ViewId=@ViewId,@OperationId=@OperationId,@Revision=@Revision,@ClientRequestId=@ExpireCaptureRequestId,@Field='code',@Value=@Code,@NowUtc=@Deadline;
    IF (SELECT State FROM @Result)<>'EXPIRED' OR (SELECT State FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@ConversationId)<>'EXPIRED'
       OR (SELECT Name FROM @Result)<>@Name OR (SELECT Code FROM @Result)<>@Code
       OR (SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@ConversationId)<>@MessageCount
       OR NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationOperations WHERE OperationId=@OperationId AND State='EXPIRED' AND Name=@Name AND Code=@Code)
        THROW 51991,'T016_CAPTURE_EXPIRY_OR_DRAFT_FAILED',1;

    DELETE @Result;
    INSERT @Result EXEC MARVIRTUAL.Chat_ApplicationRegistration @Action='CONFIRM',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@ConversationId,@ViewId=@ViewId,@OperationId=@OperationId,@Revision=@Revision,@NowUtc=@After;
    IF (SELECT State FROM @Result)<>'EXPIRED' OR (SELECT Name FROM @Result)<>@Name OR (SELECT Code FROM @Result)<>@Code
       OR (SELECT State FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@ConversationId)<>'EXPIRED'
       OR (SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@ConversationId)<>@MessageCount
       OR EXISTS(SELECT 1 FROM security.Applications WHERE Code=@Code)
        THROW 51991,'T016_SAVE_EXPIRY_OR_PRESERVATION_FAILED',1;

    DELETE @Result;
    INSERT @Result EXEC MARVIRTUAL.Chat_ApplicationRegistration @Action='STATUS',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@ConversationId,@ViewId=@ViewId,@OperationId=@OperationId,@Revision=@Revision,@NowUtc=@After;
    IF (SELECT State FROM @Result)<>'EXPIRED' OR (SELECT Name FROM @Result)<>@Name OR (SELECT Code FROM @Result)<>@Code
        THROW 51991,'T016_AFTER_DEADLINE_FAILED',1;

    INSERT @Cancel EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='CANCEL',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@ConversationId,@CancelRequestId=@CancelRequestId,@NowUtc=@After;
    IF (SELECT State FROM @Cancel)<>'CANCELLED_AND_DELETED'
       OR EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@ConversationId)
       OR EXISTS(SELECT 1 FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@ConversationId)
       OR EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationViews WHERE ViewId=@ViewId)
       OR EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationOperations WHERE OperationId=@OperationId)
       OR NOT EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@ConversationId AND State='CANCELLED')
       OR NOT EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationCancellations WHERE ConversationId=@ConversationId AND CancelRequestId=@CancelRequestId AND ResultState='CANCELLED_AND_DELETED')
        THROW 51991,'T016_CANCEL_RESET_FAILED',1;

    SELECT 'T016_RESULT=PASS|BEFORE=OPEN|AT_DEADLINE=EXPIRED|CAPTURE_BLOCK=PASS|SAVE_BLOCK=PASS|DRAFT_PRESERVED=PASS|HISTORY_PRESERVED=PASS|CANCEL=DELETED|RESET=PASS';
END TRY
BEGIN CATCH
    SET @ErrorCode=CASE WHEN ERROR_NUMBER() BETWEEN 51990 AND 51999 THEN ERROR_MESSAGE() ELSE 'UNEXPECTED_SQL_ERROR' END;
    IF @ConversationId IS NOT NULL AND EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@ConversationId AND State IN('OPEN','EXPIRED'))
    BEGIN
        BEGIN TRY
            DELETE @Cancel;
            INSERT @Cancel EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='CANCEL',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@ConversationId,@CancelRequestId=@CleanupCancelRequestId,@NowUtc=@After;
        END TRY
        BEGIN CATCH
            SET @CleanupOk=0;
        END CATCH;
    END;
    IF @ConversationId IS NOT NULL AND (EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@ConversationId) OR EXISTS(SELECT 1 FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@ConversationId) OR EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationViews WHERE ConversationId=@ConversationId) OR EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationOperations WHERE ViewId=@ViewId)) SET @CleanupOk=0;
    SELECT 'T016_RESULT=FAIL|ERROR='+@ErrorCode+'|RESET='+CASE WHEN @CleanupOk=1 THEN 'CLEAN' ELSE 'INCOMPLETE' END;
END CATCH;

