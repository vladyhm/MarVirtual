SET NOCOUNT ON;
SET XACT_ABORT ON;
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;

IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev'
BEGIN SELECT 'T016_BLOCKED|DB_CONTEXT'; RETURN; END;
IF HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_GuidedConversationLifecycle',N'OBJECT',N'EXECUTE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_ApplicationRegistration',N'OBJECT',N'EXECUTE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatConversations',N'OBJECT',N'INSERT')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatConversations',N'OBJECT',N'DELETE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatMessages',N'OBJECT',N'INSERT')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ApplicationRegistrationViews',N'OBJECT',N'DELETE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.GuidedConversationLifecycle',N'OBJECT',N'DELETE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.GuidedConversationCancellations',N'OBJECT',N'DELETE')<>1
BEGIN SELECT 'T016_BLOCKED|PERMISSIONS'; RETURN; END;

DECLARE @ActorUserId UNIQUEIDENTIFIER,@ActorApplicationId UNIQUEIDENTIFIER;
SELECT @ActorUserId=u.Id FROM security.Users u JOIN security.ApplicationUsers au ON au.UserId=u.Id JOIN security.Applications a ON a.Id=au.ApplicationId
WHERE u.UserName=N'$(QaUserName)' AND a.Code=N'ELFARO' AND au.IsActive=1;
SELECT @ActorApplicationId=Id FROM security.Applications WHERE Code=N'ELFARO' AND IsActive=1;
IF @ActorUserId IS NULL OR @ActorApplicationId IS NULL BEGIN SELECT 'T016_BLOCKED|ACTOR_NOT_FOUND'; RETURN; END;
BEGIN TRY EXEC MARVIRTUAL.Chat_AssertFaroAdmin @ActorUserId,@ActorApplicationId; END TRY BEGIN CATCH SELECT 'T016_BLOCKED|ACTOR_GATE'; RETURN; END CATCH;

DECLARE @BaseUtc DATETIME2(7)=DATEADD(DAY,-3,SYSUTCDATETIME()),@ConversationId UNIQUEIDENTIFIER,@ViewId UNIQUEIDENTIFIER,@OperationId UNIQUEIDENTIFIER,@Revision INT,@MessageCount INT;
DECLARE @Deadline DATETIME2(7),@NameAt DATETIME2(7),@CodeAt DATETIME2(7),@AfterDeadline DATETIME2(7);
SET @Deadline=DATEADD(HOUR,24,@BaseUtc); SET @NameAt=DATEADD(MINUTE,1,@BaseUtc); SET @CodeAt=DATEADD(MINUTE,2,@BaseUtc); SET @AfterDeadline=DATEADD(SECOND,1,@Deadline);
DECLARE @CreationRequestId UNIQUEIDENTIFIER=NEWID(),@NameRequestId UNIQUEIDENTIFIER=NEWID(),@CodeRequestId UNIQUEIDENTIFIER=NEWID();
DECLARE @Name NVARCHAR(100)=N'SPEC009 T016 HTTP '+CONVERT(NVARCHAR(36),NEWID());
DECLARE @Code NVARCHAR(50)=N'S9T016HTTP'+REPLACE(CONVERT(NVARCHAR(36),NEWID()),'-','');
DECLARE @Open TABLE(ConversationId UNIQUEIDENTIFIER,GuidedFlowId UNIQUEIDENTIFIER,FlowKind VARCHAR(40),State VARCHAR(16),ActiveStep VARCHAR(16),Revision INT NULL,ViewId UNIQUEIDENTIFIER NULL,OperationId UNIQUEIDENTIFIER NULL,ProposalState VARCHAR(16) NULL,Name NVARCHAR(100) NULL,Code NVARCHAR(50) NULL,CanConfirm BIT,IsCurrent BIT NULL,CommandMessageId BIGINT,CommandText NVARCHAR(120),QuestionMessageId BIGINT,QuestionText NVARCHAR(2000),Replayed BIT);
DECLARE @Result TABLE(ConversationId UNIQUEIDENTIFIER,ViewId UNIQUEIDENTIFIER,OperationId UNIQUEIDENTIFIER,Revision INT,State VARCHAR(16),Name NVARCHAR(100),Code NVARCHAR(50),ResultApplicationId UNIQUEIDENTIFIER,NameErrorCode VARCHAR(32),CodeErrorCode VARCHAR(32),IsCurrent BIT,Replayed BIT);
DECLARE @Cleanup TABLE(State VARCHAR(32),Replayed BIT),@CleanupOk BIT=1,@ErrorCode VARCHAR(40)='NONE',@CleanupRequestId UNIQUEIDENTIFIER=NEWID();
BEGIN TRY
    INSERT @Open EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='OPEN',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@FlowKind='APPLICATION_REGISTRATION',@CreationRequestId=@CreationRequestId,@NowUtc=@BaseUtc;
    SELECT @ConversationId=ConversationId,@ViewId=ViewId FROM @Open;
    IF (SELECT COUNT(*) FROM @Open)<>1 OR @ConversationId IS NULL OR @ViewId IS NULL THROW 51991,'T016_OPEN_FAILED',1;
    INSERT @Result EXEC MARVIRTUAL.Chat_ApplicationRegistration @Action='CAPTURE',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@ConversationId,@ViewId=@ViewId,@ClientRequestId=@NameRequestId,@Field='name',@Value=@Name,@NowUtc=@NameAt;
    SELECT @OperationId=OperationId,@Revision=Revision FROM @Result;
    IF (SELECT State FROM @Result)<>'CAPTURING' OR @OperationId IS NULL OR @Revision<>1 OR (SELECT Name FROM @Result)<>@Name THROW 51991,'T016_NAME_CAPTURE_FAILED',1;
    DELETE @Result;
    INSERT @Result EXEC MARVIRTUAL.Chat_ApplicationRegistration @Action='CAPTURE',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@ConversationId,@ViewId=@ViewId,@OperationId=@OperationId,@Revision=@Revision,@ClientRequestId=@CodeRequestId,@Field='code',@Value=@Code,@NowUtc=@CodeAt;
    SELECT @Revision=Revision FROM @Result;
    IF (SELECT State FROM @Result)<>'READY' OR @Revision<>2 OR (SELECT Name FROM @Result)<>@Name OR (SELECT Code FROM @Result)<>@Code THROW 51991,'T016_CODE_CAPTURE_FAILED',1;
    SET @MessageCount=(SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@ConversationId);
    DELETE @Result;
    INSERT @Result EXEC MARVIRTUAL.Chat_ApplicationRegistration @Action='STATUS',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@ConversationId,@ViewId=@ViewId,@OperationId=@OperationId,@Revision=@Revision,@NowUtc=@AfterDeadline;
    IF (SELECT State FROM @Result)<>'EXPIRED' OR (SELECT State FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@ConversationId)<>'EXPIRED'
       OR (SELECT Name FROM @Result)<>@Name OR (SELECT Code FROM @Result)<>@Code
       OR EXISTS(SELECT 1 FROM security.Applications WHERE Code=@Code)
        THROW 51991,'T016_EXPIRED_FIXTURE_FAILED',1;
    SELECT 'T016_FIXTURE_READY|'+CONVERT(VARCHAR(36),@ConversationId)+'|'+CONVERT(VARCHAR(36),@ViewId)+'|'+CONVERT(VARCHAR(36),@OperationId)+'|'+CONVERT(VARCHAR(10),@Revision)+'|'+CONVERT(VARCHAR(100),@Name)+'|'+CONVERT(VARCHAR(50),@Code)+'|'+CONVERT(VARCHAR(10),@MessageCount);
END TRY
BEGIN CATCH
    SET @ErrorCode=CASE WHEN ERROR_NUMBER() BETWEEN 51990 AND 51999 THEN ERROR_MESSAGE() ELSE 'UNEXPECTED_SQL_ERROR' END;
    IF @ConversationId IS NOT NULL AND EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@ConversationId AND State IN('OPEN','EXPIRED'))
    BEGIN TRY
        INSERT @Cleanup EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='CANCEL',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@ConversationId,@CancelRequestId=@CleanupRequestId,@NowUtc=@AfterDeadline;
    END TRY BEGIN CATCH SET @CleanupOk=0; END CATCH;
    IF @ConversationId IS NOT NULL AND (EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@ConversationId) OR EXISTS(SELECT 1 FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@ConversationId) OR EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationViews WHERE ConversationId=@ConversationId) OR EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationOperations WHERE ViewId=@ViewId)) SET @CleanupOk=0;
    SELECT 'T016_FIXTURE_FAIL|'+@ErrorCode+'|RESET='+CASE WHEN @CleanupOk=1 THEN 'CLEAN' ELSE 'INCOMPLETE' END;
END CATCH;
