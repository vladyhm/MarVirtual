SET NOEXEC ON;
-- Company-only remainder after Application AC pass; synthetic actor/data, UTC clock.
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
    THROW 51990,'T005_T016_WRONG_DATABASE_OR_PRINCIPAL',1;
IF HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_GuidedConversationLifecycle',N'OBJECT',N'EXECUTE')<>1 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_CompanyRegistration',N'OBJECT',N'EXECUTE')<>1 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_ApplicationRegistration',N'OBJECT',N'EXECUTE')<>1 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatConversations',N'OBJECT',N'INSERT')<>1 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatMessages',N'OBJECT',N'INSERT')<>1 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatConversations',N'OBJECT',N'DELETE')<>1 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ApplicationRegistrationViews',N'OBJECT',N'DELETE')<>1 THROW 51990,'T005_T016_REQUIRED_TEST_PERMISSIONS_MISSING',1;
DECLARE @ActorUserId UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,'$(ActorUserId)'),@ActorApplicationId UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,'$(ActorApplicationId)');
EXEC MARVIRTUAL.Chat_AssertFaroAdmin @ActorUserId,@ActorApplicationId;
DECLARE @BaseUtc DATETIME2(7)=CONVERT(DATETIME2(7),'2026-12-01T00:00:00.0000000'),@Deadline DATETIME2(7),@Before DATETIME2(7),@After DATETIME2(7),@Plus1 DATETIME2(7),@Plus2 DATETIME2(7),@Plus3 DATETIME2(7);
SET @Deadline=DATEADD(HOUR,24,@BaseUtc); SET @Before=DATEADD(SECOND,-1,@Deadline); SET @After=DATEADD(SECOND,1,@Deadline); SET @Plus1=DATEADD(MINUTE,1,@BaseUtc); SET @Plus2=DATEADD(MINUTE,2,@BaseUtc); SET @Plus3=DATEADD(MINUTE,3,@BaseUtc);
DECLARE @Request UNIQUEIDENTIFIER=NEWID(),@NameRequest UNIQUEIDENTIFIER=NEWID(),@CodeRequest UNIQUEIDENTIFIER=NEWID(),@ExpiredCancel UNIQUEIDENTIFIER=NEWID(),@OpenCancel UNIQUEIDENTIFIER=NEWID();
DECLARE @Conversation UNIQUEIDENTIFIER,@Flow UNIQUEIDENTIFIER,@View UNIQUEIDENTIFIER,@CommandId BIGINT,@QuestionId BIGINT,@Operation UNIQUEIDENTIFIER,@Revision INT,@MessageCount INT,@Code NVARCHAR(50)=N'S9C'+REPLACE(CONVERT(NVARCHAR(36),NEWID()),'-',''),@Name NVARCHAR(100)=N'SPEC009 synthetic company '+CONVERT(NVARCHAR(36),NEWID());
DECLARE @Open TABLE(ConversationId UNIQUEIDENTIFIER,GuidedFlowId UNIQUEIDENTIFIER,FlowKind VARCHAR(40),State VARCHAR(16),ActiveStep VARCHAR(16),Revision INT NULL,ViewId UNIQUEIDENTIFIER NULL,OperationId UNIQUEIDENTIFIER NULL,ProposalState VARCHAR(16) NULL,Name NVARCHAR(100) NULL,Code NVARCHAR(50) NULL,CanConfirm BIT,IsCurrent BIT NULL,CommandMessageId BIGINT,CommandText NVARCHAR(120),QuestionMessageId BIGINT,QuestionText NVARCHAR(2000),Replayed BIT);
DECLARE @CaptureBlocked BIT=0,@CaptureTransactionLeaked BIT=0,@SaveBlocked BIT=0,@SaveTransactionLeaked BIT=0;
DECLARE @Cancel TABLE(State VARCHAR(32),Replayed BIT);
SELECT 'OWNED_FIXTURE_IDS' AS Fixture,@Request AS CompanyRequest,@Code AS DraftCode;
IF EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WHERE OperatorUserId=@ActorUserId AND OperatorApplicationId=@ActorApplicationId AND CreationRequestId=@Request) THROW 51990,'COMPANY_REQUEST_COLLISION',1;
INSERT @Open EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='OPEN',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@FlowKind='COMPANY_REGISTRATION',@CreationRequestId=@Request,@NowUtc=@BaseUtc;
SELECT @Conversation=ConversationId,@Flow=GuidedFlowId,@View=ViewId,@CommandId=CommandMessageId,@QuestionId=QuestionMessageId FROM @Open;
IF @Conversation IS NULL OR @Flow IS NULL OR @View IS NULL OR @CommandId IS NULL OR @QuestionId IS NULL OR (SELECT State FROM @Open)<>'OPEN' OR (SELECT ActiveStep FROM @Open)<>'CODE_NAME' THROW 51991,'COMPANY_INITIAL_OPEN_FAILED',1;
EXEC MARVIRTUAL.Chat_CompanyRegistration @Action='BEGIN_CAPTURE',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@Conversation,@ClientViewNonce=@Request,@ClientRequestId=@NameRequest,@ViewId=@View,@HasName=1,@Name=@Name,@NowUtc=@Plus1;
SELECT TOP(1) @Operation=OperationId,@Revision=Revision FROM MARVIRTUAL.CompanyRegistrationOperations WHERE ViewId=@View ORDER BY CreatedAtUtc DESC;
IF @Operation IS NULL OR @Revision<>1 OR (SELECT State FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@Operation)<>'CAPTURING' THROW 51991,'COMPANY_NAME_CAPTURE_FAILED',1;
EXEC MARVIRTUAL.Chat_CompanyRegistration @Action='UPDATE',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@Conversation,@ViewId=@View,@OperationId=@Operation,@Revision=@Revision,@ClientRequestId=@CodeRequest,@HasCode=1,@Code=@Code,@NowUtc=@Plus2;
SELECT @Revision=Revision FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@Operation;
IF @Revision<>2 OR (SELECT State FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@Operation)<>'READY' OR (SELECT ExpiresAtUtc FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@Operation)<>@Deadline THROW 51991,'COMPANY_CODE_OR_DEADLINE_FAILED',1;
SET @MessageCount=(SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conversation);
DELETE @Open;
INSERT @Open EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='OPEN',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@FlowKind='COMPANY_REGISTRATION',@CreationRequestId=@Request,@NowUtc=@Plus3;
IF (SELECT ConversationId FROM @Open)<>@Conversation OR (SELECT GuidedFlowId FROM @Open)<>@Flow OR (SELECT State FROM @Open)<>'OPEN' OR (SELECT ActiveStep FROM @Open)<>'REVIEW' OR (SELECT ProposalState FROM @Open)<>'READY' OR (SELECT OperationId FROM @Open)<>@Operation OR (SELECT Name FROM @Open)<>@Name OR (SELECT Code FROM @Open)<>@Code OR (SELECT Replayed FROM @Open)<>1 OR (SELECT CommandMessageId FROM @Open)<>@CommandId OR (SELECT QuestionMessageId FROM @Open)<>@QuestionId OR (SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conversation)<>@MessageCount THROW 51991,'COMPANY_REPLAY_AFTER_CAPTURE_FAILED',1;
EXEC MARVIRTUAL.Chat_CompanyRegistration @Action='STATUS',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@Conversation,@ViewId=@View,@OperationId=@Operation,@Revision=@Revision,@NowUtc=@Before;
IF (SELECT State FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@Operation)<>'READY' OR (SELECT State FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@Conversation)<>'OPEN' THROW 51991,'COMPANY_BEFORE_DEADLINE_FAILED',1;
BEGIN TRY
    EXEC MARVIRTUAL.Chat_CompanyRegistration @Action='UPDATE',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@Conversation,@ViewId=@View,@OperationId=@Operation,@Revision=@Revision,@HasCode=1,@Code=@Code,@NowUtc=@Deadline;
END TRY BEGIN CATCH
    IF ERROR_NUMBER()=51706 SET @CaptureBlocked=1; ELSE THROW;
    IF XACT_STATE()<>0 BEGIN SET @CaptureTransactionLeaked=1; ROLLBACK TRANSACTION; END;
END CATCH;
BEGIN TRY
    EXEC MARVIRTUAL.Chat_CompanyRegistration @Action='CONFIRM',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@Conversation,@ViewId=@View,@OperationId=@Operation,@Revision=@Revision,@NowUtc=@Deadline;
END TRY BEGIN CATCH
    IF ERROR_NUMBER()=51706 SET @SaveBlocked=1; ELSE THROW;
    IF XACT_STATE()<>0 BEGIN SET @SaveTransactionLeaked=1; ROLLBACK TRANSACTION; END;
END CATCH;
EXEC MARVIRTUAL.Chat_CompanyRegistration @Action='STATUS',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@Conversation,@ViewId=@View,@OperationId=@Operation,@Revision=@Revision,@NowUtc=@After;
IF @CaptureBlocked<>1 OR @SaveBlocked<>1 OR (SELECT State FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@Operation)<>'EXPIRED' OR (SELECT State FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@Conversation)<>'EXPIRED' OR (SELECT COUNT(*) FROM security.GeneralCompanies WHERE Code=@Code)<>0 OR (SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conversation)<>@MessageCount THROW 51991,'COMPANY_EXPIRY_SAVE_OR_HISTORY_FAILED',1;
DELETE @Open;
INSERT @Open EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='OPEN',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@FlowKind='COMPANY_REGISTRATION',@CreationRequestId=@Request,@NowUtc=@After;
IF (SELECT ConversationId FROM @Open)<>@Conversation OR (SELECT State FROM @Open)<>'EXPIRED' OR (SELECT Replayed FROM @Open)<>1 OR (SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conversation)<>@MessageCount THROW 51991,'COMPANY_EXPIRED_REPLAY_FAILED',1;
DELETE @Cancel;
INSERT @Cancel EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='CANCEL',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@Conversation,@CancelRequestId=@ExpiredCancel,@NowUtc=@After;
IF (SELECT State FROM @Cancel)<>'CANCELLED_AND_DELETED' OR EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conversation) OR EXISTS(SELECT 1 FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Conversation) THROW 51991,'COMPANY_EXPIRED_CANCEL_FAILED',1;

-- OPEN cancel path for Company.
DECLARE @OpenCancelRequest UNIQUEIDENTIFIER=NEWID(),@OpenCancelConversation UNIQUEIDENTIFIER;
SELECT 'OWNED_FIXTURE_IDS' AS Fixture,@OpenCancelRequest AS CompanyOpenCancelRequest;
DELETE @Open;
INSERT @Open EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='OPEN',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@FlowKind='COMPANY_REGISTRATION',@CreationRequestId=@OpenCancelRequest,@NowUtc=@BaseUtc;
SELECT @OpenCancelConversation=ConversationId FROM @Open;
DELETE @Cancel;
INSERT @Cancel EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='CANCEL',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@OpenCancelConversation,@CancelRequestId=@OpenCancel,@NowUtc=@Plus1;
IF (SELECT State FROM @Cancel)<>'CANCELLED_AND_DELETED' OR EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@OpenCancelConversation) OR EXISTS(SELECT 1 FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@OpenCancelConversation) THROW 51991,'COMPANY_OPEN_CANCEL_FAILED',1;

-- Preselected ordinary conversation: cancellation preserves it, then guarded reset removes this owned fixture.
DECLARE @Preselected UNIQUEIDENTIFIER=NEWID(),@PreselectedTitle NVARCHAR(120)=N'SPEC009 synthetic ordinary '+CONVERT(NVARCHAR(36),NEWID()),@PreselectedNonce UNIQUEIDENTIFIER=NEWID(),@PreselectedCancel UNIQUEIDENTIFIER=NEWID(),@PreselectedView UNIQUEIDENTIFIER,@PreMessages INT,@Preserved VARCHAR(32),@ViewTime DATETIME2(7)=@Plus1,@CancelTime DATETIME2(7)=@Plus2;
SELECT 'OWNED_FIXTURE_IDS' AS Fixture,@Preselected AS PreselectedConversation,@PreselectedNonce AS PreselectedNonce,@PreselectedCancel AS PreselectedCancel;
INSERT MARVIRTUAL.ChatConversations(ConversationId,OwnerUserId,OwnerApplicationId,Title) VALUES(@Preselected,@ActorUserId,@ActorApplicationId,@PreselectedTitle);
INSERT MARVIRTUAL.ChatMessages(ConversationId,Sequence,Role,Content,Intent) VALUES(@Preselected,1,'user',N'SPEC009 synthetic ordinary history',NULL);
EXEC MARVIRTUAL.Chat_ApplicationRegistration @Action='OPEN_VIEW',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@Preselected,@ClientViewNonce=@PreselectedNonce,@NowUtc=@ViewTime;
SELECT @PreselectedView=ViewId FROM MARVIRTUAL.ApplicationRegistrationViews WHERE ConversationId=@Preselected AND OperatorUserId=@ActorUserId AND OperatorApplicationId=@ActorApplicationId AND IsCurrent=1;
SET @PreMessages=(SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Preselected);
DELETE @Cancel;
INSERT @Cancel EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='CANCEL',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@Preselected,@CancelRequestId=@PreselectedCancel,@NowUtc=@CancelTime;
SELECT @Preserved=State FROM @Cancel;
IF @Preserved<>'CANCELLED_PRESERVED' OR @PreselectedView IS NULL OR (SELECT COUNT(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Preselected AND OwnerUserId=@ActorUserId AND OwnerApplicationId=@ActorApplicationId AND Title=@PreselectedTitle)<>1 OR (SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Preselected)<>@PreMessages OR (SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Preselected AND Content=N'SPEC009 synthetic ordinary history')<>1 THROW 51991,'PRESELECTED_HISTORY_NOT_PRESERVED',1;
BEGIN TRANSACTION;
IF EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@Preselected) OR (SELECT COUNT(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Preselected AND OwnerUserId=@ActorUserId AND OwnerApplicationId=@ActorApplicationId AND Title=@PreselectedTitle)<>1 OR (SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Preselected)<>@PreMessages OR EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationOperations WHERE ViewId=@PreselectedView) THROW 51992,'PRESELECTED_RESET_GUARD_FAILED',1;
DELETE MARVIRTUAL.ApplicationRegistrationViews WHERE ViewId=@PreselectedView AND ConversationId=@Preselected AND OperatorUserId=@ActorUserId AND OperatorApplicationId=@ActorApplicationId AND IsCurrent=0;
IF @@ROWCOUNT<>1 THROW 51992,'PRESELECTED_RESET_VIEW_FAILED',1;
DELETE MARVIRTUAL.ChatConversations WHERE ConversationId=@Preselected AND OwnerUserId=@ActorUserId AND OwnerApplicationId=@ActorApplicationId AND Title=@PreselectedTitle;
IF @@ROWCOUNT<>1 THROW 51992,'PRESELECTED_RESET_CONVERSATION_FAILED',1;
COMMIT TRANSACTION;
IF EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Preselected) OR EXISTS(SELECT 1 FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Preselected) THROW 51992,'PRESELECTED_RESET_VERIFY_FAILED',1;
SELECT CASE WHEN @CaptureBlocked=1 AND @SaveBlocked=1 AND @CaptureTransactionLeaked=0 AND @SaveTransactionLeaked=0 THEN 'PASS' ELSE 'FAIL' END AS Company_ExactBoundary_BlockAndTransaction,'PASS' AS Company_OpenReplay,'PASS' AS Company_ExpiryPreservesHistory,'PASS' AS Company_CancelOpenExpired,'PASS' AS Preselected_CancelPreservedAndReset,@CaptureTransactionLeaked AS CaptureTransactionLeaked,@SaveTransactionLeaked AS SaveTransactionLeaked;

