SET NOCOUNT ON;
SET XACT_ABORT ON;
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev'
BEGIN SELECT 'T016_RESET_BLOCKED|DB_CONTEXT'; RETURN; END;
IF HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_GuidedConversationLifecycle',N'OBJECT',N'EXECUTE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatConversations',N'OBJECT',N'DELETE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.GuidedConversationLifecycle',N'OBJECT',N'DELETE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.GuidedConversationCancellations',N'OBJECT',N'DELETE')<>1
BEGIN SELECT 'T016_RESET_BLOCKED|PERMISSIONS'; RETURN; END;

DECLARE @ActorUserId UNIQUEIDENTIFIER,@ActorApplicationId UNIQUEIDENTIFIER;
SELECT @ActorUserId=u.Id FROM security.Users u JOIN security.ApplicationUsers au ON au.UserId=u.Id JOIN security.Applications a ON a.Id=au.ApplicationId
WHERE u.UserName=N'$(QaUserName)' AND a.Code=N'ELFARO' AND au.IsActive=1;
SELECT @ActorApplicationId=Id FROM security.Applications WHERE Code=N'ELFARO' AND IsActive=1;
IF @ActorUserId IS NULL OR @ActorApplicationId IS NULL BEGIN SELECT 'T016_RESET_BLOCKED|ACTOR_NOT_FOUND'; RETURN; END;
BEGIN TRY EXEC MARVIRTUAL.Chat_AssertFaroAdmin @ActorUserId,@ActorApplicationId; END TRY BEGIN CATCH SELECT 'T016_RESET_BLOCKED|ACTOR_GATE'; RETURN; END CATCH;

DECLARE @ConversationId UNIQUEIDENTIFIER=TRY_CONVERT(UNIQUEIDENTIFIER,'$(ConversationId)'),@ExpectedMessageCount INT=TRY_CONVERT(INT,'$(ExpectedMessageCount)');
DECLARE @ViewId UNIQUEIDENTIFIER,@OperationId UNIQUEIDENTIFIER,@Name NVARCHAR(100),@Code NVARCHAR(50),@CancelRequestId UNIQUEIDENTIFIER=NEWID(),@NowUtc DATETIME2(7)=SYSUTCDATETIME();
DECLARE @Cancel TABLE(State VARCHAR(32),Replayed BIT);
IF @ConversationId IS NULL OR @ExpectedMessageCount IS NULL BEGIN SELECT 'T016_RESET_BLOCKED|BAD_FIXTURE_ARGUMENT'; RETURN; END;
SELECT @ViewId=ViewId FROM MARVIRTUAL.ApplicationRegistrationViews WHERE ConversationId=@ConversationId;
SELECT @OperationId=OperationId,@Name=Name,@Code=Code FROM MARVIRTUAL.ApplicationRegistrationOperations WHERE ViewId=@ViewId;
IF @ViewId IS NULL OR @OperationId IS NULL OR @Name IS NULL OR @Code IS NULL BEGIN SELECT 'T016_RESET_BLOCKED|FIXTURE_NOT_FOUND'; RETURN; END;
IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@ConversationId AND OwnerUserId=@ActorUserId AND OwnerApplicationId=@ActorApplicationId)
 OR NOT EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@ConversationId AND OperatorUserId=@ActorUserId AND OperatorApplicationId=@ActorApplicationId AND FlowKind='APPLICATION_REGISTRATION' AND State='EXPIRED')
BEGIN SELECT 'T016_RESET_BLOCKED|FIXTURE_OWNERSHIP'; RETURN; END;
DECLARE @DraftPreserved BIT=CASE WHEN EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationOperations WHERE OperationId=@OperationId AND State='EXPIRED' AND Name=@Name AND Code=@Code) THEN 1 ELSE 0 END;
DECLARE @HistoryPreserved BIT=CASE WHEN (SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@ConversationId)=@ExpectedMessageCount THEN 1 ELSE 0 END;
DECLARE @AppAbsentBefore BIT=CASE WHEN NOT EXISTS(SELECT 1 FROM security.Applications WHERE Code=@Code) THEN 1 ELSE 0 END;
IF @AppAbsentBefore<>1 BEGIN SELECT 'T016_RESET_BLOCKED|APP_EXISTS'; RETURN; END;
BEGIN TRY
    INSERT @Cancel EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='CANCEL',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@ConversationId,@CancelRequestId=@CancelRequestId,@NowUtc=@NowUtc;
    IF (SELECT State FROM @Cancel)<>'CANCELLED_AND_DELETED'
       OR EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@ConversationId)
       OR EXISTS(SELECT 1 FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@ConversationId)
       OR EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationViews WHERE ConversationId=@ConversationId)
       OR EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationOperations WHERE ViewId=@ViewId)
       OR EXISTS(SELECT 1 FROM security.Applications WHERE Code=@Code)
       OR NOT EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@ConversationId AND State='CANCELLED')
       OR NOT EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationCancellations WHERE ConversationId=@ConversationId AND CancelRequestId=@CancelRequestId AND ResultState='CANCELLED_AND_DELETED')
        THROW 51992,'T016_RESET_VERIFY_FAILED',1;
    SELECT 'T016_RESET|PASS|DRAFT='+CONVERT(VARCHAR(1),@DraftPreserved)+'|HISTORY='+CONVERT(VARCHAR(1),@HistoryPreserved)+'|APP_ABSENT_BEFORE='+CONVERT(VARCHAR(1),@AppAbsentBefore)+'|APP_ABSENT_AFTER=1|APP_ROWS_DELETED=0';
END TRY
BEGIN CATCH
    SELECT 'T016_RESET|FAIL|CODE='+CASE WHEN ERROR_NUMBER() BETWEEN 51990 AND 51999 THEN ERROR_MESSAGE() ELSE 'RESET_SQL_ERROR' END;
END CATCH;
