SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
SET ANSI_PADDING ON;
SET ANSI_WARNINGS ON;
SET ARITHABORT ON;
SET CONCAT_NULL_YIELDS_NULL ON;
SET NUMERIC_ROUNDABORT OFF;
SET NOCOUNT ON;
SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev' THROW 51990,'T025_RACE_WRONG_TARGET',1;
DECLARE @Actor UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,'$(ActorUserId)'),@App UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,'$(ActorApplicationId)'),
  @Request UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,'$(CreationRequestId)'),@CancelRequest UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,'$(CancelRequestId)'),
  @Conversation UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,'$(ConversationId)'),@View UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,'$(ViewId)'),
  @Operation UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,'$(OperationId)'),@Name NVARCHAR(100)=N'$(AppName)',@Code NVARCHAR(50)=N'$(AppCode)',
  @MarkerState VARCHAR(16),@OperationState VARCHAR(16),@ResultApplicationId UNIQUEIDENTIFIER,@ApplicationId UNIQUEIDENTIFIER,
  @CancellationResult VARCHAR(32),@ConversationCount INT,@MessageCount INT,@ViewCount INT,@OperationCount INT,@AppCount INT,@RaceOutcome VARCHAR(24),
  @CleanupNow DATETIME2(7)=CONVERT(DATETIME2(7),'2026-12-03T00:06:00.0000000');
SELECT @MarkerState=State FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@Conversation AND OperatorUserId=@Actor AND OperatorApplicationId=@App AND FlowKind='APPLICATION_REGISTRATION' AND CreationRequestId=@Request;
SELECT @OperationState=State,@ResultApplicationId=ResultApplicationId FROM MARVIRTUAL.ApplicationRegistrationOperations WHERE OperationId=@Operation AND ViewId=@View;
SELECT @CancellationResult=ResultState FROM MARVIRTUAL.GuidedConversationCancellations WHERE OperatorUserId=@Actor AND OperatorApplicationId=@App AND CancelRequestId=@CancelRequest AND ConversationId=@Conversation;
SELECT @ApplicationId=Id FROM security.Applications WHERE Code=@Code AND Name=@Name;
SELECT @ConversationCount=COUNT(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conversation AND OwnerUserId=@Actor AND OwnerApplicationId=@App;
SELECT @MessageCount=COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conversation;
SELECT @ViewCount=COUNT(*) FROM MARVIRTUAL.ApplicationRegistrationViews WHERE ViewId=@View AND ConversationId=@Conversation AND OperatorUserId=@Actor AND OperatorApplicationId=@App;
SELECT @OperationCount=COUNT(*) FROM MARVIRTUAL.ApplicationRegistrationOperations WHERE OperationId=@Operation AND ViewId=@View;
SELECT @AppCount=COUNT(*) FROM security.Applications WHERE Code=@Code AND Name=@Name;
IF @OperationState='COMMITTED' AND @MarkerState='COMMITTED' AND @ApplicationId IS NOT NULL AND @ApplicationId=@ResultApplicationId AND @ConversationCount=1 AND @MessageCount>=3 AND @ViewCount=1 AND @OperationCount=1 AND @CancellationResult IS NULL
    SET @RaceOutcome='CONFIRM_WON';
ELSE IF @MarkerState='CANCELLED' AND @CancellationResult='CANCELLED_AND_DELETED' AND @ApplicationId IS NULL AND @AppCount=0 AND @ConversationCount=0 AND @MessageCount=0 AND @ViewCount=0 AND @OperationCount=0
    SET @RaceOutcome='CANCEL_WON';
ELSE SET @RaceOutcome='INCONSISTENT';

-- If the race left our own pending flow open, finish its explicit cancel before reset.
IF @RaceOutcome='INCONSISTENT' AND @MarkerState='OPEN' AND @ApplicationId IS NULL AND @ConversationCount=1
BEGIN
    DECLARE @ResetResult TABLE(State VARCHAR(32),Replayed BIT);
    INSERT @ResetResult EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='CANCEL',@OperatorUserId=@Actor,@OperatorApplicationId=@App,@ConversationId=@Conversation,@CancelRequestId=@CancelRequest,@NowUtc=@CleanupNow;
    SELECT @CancellationResult=State FROM @ResetResult;
END;

-- Guard ownership/identity before removing only this test-created chat and registration rows.
IF EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conversation AND (OwnerUserId<>@Actor OR OwnerApplicationId<>@App))
    THROW 51992,'T025_RACE_CONVERSATION_OWNERSHIP_GUARD',1;
IF EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@Conversation AND (OperatorUserId<>@Actor OR OperatorApplicationId<>@App OR FlowKind<>'APPLICATION_REGISTRATION' OR CreationRequestId<>@Request))
    THROW 51992,'T025_RACE_LIFECYCLE_GUARD',1;
IF EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationViews WHERE ViewId=@View AND (ConversationId<>@Conversation OR OperatorUserId<>@Actor OR OperatorApplicationId<>@App))
    THROW 51992,'T025_RACE_VIEW_GUARD',1;
IF EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationOperations WHERE OperationId=@Operation AND (ViewId<>@View OR Code<>@Code OR Name<>@Name OR (ResultApplicationId IS NOT NULL AND ResultApplicationId<>@ApplicationId)))
    THROW 51992,'T025_RACE_OPERATION_GUARD',1;
IF @ApplicationId IS NOT NULL AND EXISTS(SELECT 1 FROM security.Applications WHERE Id=@ApplicationId AND (Code<>@Code OR Name<>@Name))
    THROW 51992,'T025_RACE_APPLICATION_GUARD',1;

IF @ConversationCount=1
BEGIN
    DELETE MARVIRTUAL.ChatConversationContext WHERE ConversationId=@Conversation AND OwnerApplicationId=@App;
    DELETE MARVIRTUAL.ChatMessages WHERE ConversationId=@Conversation;
END;
DELETE MARVIRTUAL.ApplicationRegistrationOperations WHERE OperationId=@Operation AND ViewId=@View;
DELETE MARVIRTUAL.ApplicationRegistrationViews WHERE ViewId=@View AND ConversationId=@Conversation AND OperatorUserId=@Actor AND OperatorApplicationId=@App;
DELETE MARVIRTUAL.ChatConversations WHERE ConversationId=@Conversation AND OwnerUserId=@Actor AND OwnerApplicationId=@App;
DELETE MARVIRTUAL.GuidedConversationCancellations WHERE OperatorUserId=@Actor AND OperatorApplicationId=@App AND CancelRequestId=@CancelRequest AND ConversationId=@Conversation;
DELETE MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@Conversation AND OperatorUserId=@Actor AND OperatorApplicationId=@App AND FlowKind='APPLICATION_REGISTRATION' AND CreationRequestId=@Request;

IF @ApplicationId IS NOT NULL
BEGIN
    DECLARE @FkSql NVARCHAR(MAX);
    DECLARE @Fk TABLE(ForeignKeyName SYSNAME,ReferenceCount BIGINT);
    SELECT @FkSql=STRING_AGG(CONVERT(NVARCHAR(MAX),N'SELECT N'''+REPLACE(fk.name,N'''',N'''''')+N''' AS ForeignKeyName,COUNT_BIG(*) AS ReferenceCount FROM '+QUOTENAME(OBJECT_SCHEMA_NAME(fkc.parent_object_id))+N'.'+QUOTENAME(OBJECT_NAME(fkc.parent_object_id))+N' WHERE '+QUOTENAME(pc.name)+N'=@ApplicationId'),N' UNION ALL ')
      FROM sys.foreign_keys fk JOIN sys.foreign_key_columns fkc ON fkc.constraint_object_id=fk.object_id
      JOIN sys.columns pc ON pc.object_id=fkc.parent_object_id AND pc.column_id=fkc.parent_column_id
      WHERE fk.referenced_object_id=OBJECT_ID(N'security.Applications');
    INSERT @Fk EXEC sys.sp_executesql @FkSql,N'@ApplicationId UNIQUEIDENTIFIER',@ApplicationId=@ApplicationId;
    IF EXISTS(SELECT 1 FROM @Fk WHERE ReferenceCount>0) THROW 51992,'T025_RACE_APPLICATION_HAS_REFERENCES',1;
    DELETE security.Applications WHERE Id=@ApplicationId AND Code=@Code AND Name=@Name;
    IF @@ROWCOUNT<>1 THROW 51992,'T025_RACE_APPLICATION_RESET_FAILED',1;
END;

SELECT @ConversationCount=COUNT(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conversation;
SELECT @MessageCount=COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conversation;
SELECT @ViewCount=COUNT(*) FROM MARVIRTUAL.ApplicationRegistrationViews WHERE ViewId=@View;
SELECT @OperationCount=COUNT(*) FROM MARVIRTUAL.ApplicationRegistrationOperations WHERE OperationId=@Operation;
SELECT @AppCount=COUNT(*) FROM security.Applications WHERE Code=@Code OR Name=@Name;
IF @ConversationCount<>0 OR @MessageCount<>0 OR @ViewCount<>0 OR @OperationCount<>0 OR @AppCount<>0
    THROW 51992,'T025_RACE_RESET_VERIFY_FAILED',1;
SELECT @RaceOutcome AS RaceOutcome,'RESET_OK' AS Cleanup,(SELECT COUNT(*) FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@Conversation OR CreationRequestId=@Request) AS LifecycleRows,(SELECT COUNT(*) FROM MARVIRTUAL.GuidedConversationCancellations WHERE OperatorUserId=@Actor AND OperatorApplicationId=@App AND (ConversationId=@Conversation OR CancelRequestId=@CancelRequest)) AS CancellationRows;
