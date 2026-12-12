SET NOEXEC ON;
-- AC-009-25/26/27. Test-only; actor GUIDs supplied through sqlcmd variables.
-- Requires an authenticated preflight and an A-CHAT QA actor verified by Chat_AssertFaroAdmin.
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
IF HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_GuidedConversationLifecycle',N'OBJECT',N'EXECUTE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_ApplicationRegistration',N'OBJECT',N'EXECUTE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_CompanyRegistration',N'OBJECT',N'EXECUTE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatConversations',N'OBJECT',N'INSERT')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatMessages',N'OBJECT',N'INSERT')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatConversations',N'OBJECT',N'DELETE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ApplicationRegistrationViews',N'OBJECT',N'DELETE')<>1
    THROW 51990,'T005_T016_REQUIRED_TEST_PERMISSIONS_MISSING',1;
DECLARE @ActorUserId UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,'$(ActorUserId)');
DECLARE @ActorApplicationId UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,'$(ActorApplicationId)');
IF $(CompileOnly)=1 SET NOEXEC ON;
EXEC MARVIRTUAL.Chat_AssertFaroAdmin @ActorUserId,@ActorApplicationId;
DECLARE @BaseUtc DATETIME2(7)=CONVERT(DATETIME2(7),'2026-12-01T00:00:00.0000000');
DECLARE @Deadline DATETIME2(7)=DATEADD(HOUR,24,@BaseUtc),@Before DATETIME2(7),@After DATETIME2(7);
SET @Before=DATEADD(SECOND,-1,@Deadline); SET @After=DATEADD(SECOND,1,@Deadline);
DECLARE @Plus1 DATETIME2(7)=DATEADD(MINUTE,1,@BaseUtc),@Plus2 DATETIME2(7)=DATEADD(MINUTE,2,@BaseUtc),@Plus3 DATETIME2(7)=DATEADD(MINUTE,3,@BaseUtc);
DECLARE @AppRequest UNIQUEIDENTIFIER=NEWID(),@AppConversation UNIQUEIDENTIFIER,@AppFlow UNIQUEIDENTIFIER,@AppView UNIQUEIDENTIFIER;
DECLARE @AppNameRequest UNIQUEIDENTIFIER=NEWID(),@AppCodeRequest UNIQUEIDENTIFIER=NEWID(),@AppExpiryCaptureRequest UNIQUEIDENTIFIER=NEWID(),@AppExpiredCancelRequest UNIQUEIDENTIFIER=NEWID(),@AppOpenCancelDeleteRequest UNIQUEIDENTIFIER=NEWID();
DECLARE @AppCommandId BIGINT,@AppQuestionId BIGINT,@AppOperation UNIQUEIDENTIFIER,@AppRevision INT,@AppMessages INT;
DECLARE @AppName NVARCHAR(100)=N'SPEC009 synthetic app '+CONVERT(NVARCHAR(36),NEWID());
DECLARE @AppCode NVARCHAR(50)=N'S9T'+REPLACE(CONVERT(NVARCHAR(36),NEWID()),'-','');
SELECT 'OWNED_FIXTURE_IDS' AS FixtureScope,@AppRequest AS AppExpireRequest,@AppCode AS AppDraftCode;
IF EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WHERE OperatorUserId=@ActorUserId AND OperatorApplicationId=@ActorApplicationId AND CreationRequestId=@AppRequest)
    THROW 51990,'AC25_APP_REQUEST_COLLISION',1;
DECLARE @OpenResult TABLE(ConversationId UNIQUEIDENTIFIER,GuidedFlowId UNIQUEIDENTIFIER,FlowKind VARCHAR(40),State VARCHAR(16),ActiveStep VARCHAR(16),Revision INT NULL,ViewId UNIQUEIDENTIFIER NULL,OperationId UNIQUEIDENTIFIER NULL,ProposalState VARCHAR(16) NULL,Name NVARCHAR(100) NULL,Code NVARCHAR(50) NULL,CanConfirm BIT,IsCurrent BIT NULL,CommandMessageId BIGINT,CommandText NVARCHAR(120),QuestionMessageId BIGINT,QuestionText NVARCHAR(2000),Replayed BIT);
DECLARE @AppResult TABLE(ConversationId UNIQUEIDENTIFIER,ViewId UNIQUEIDENTIFIER,OperationId UNIQUEIDENTIFIER,Revision INT,State VARCHAR(16),Name NVARCHAR(100),Code NVARCHAR(50),ResultApplicationId UNIQUEIDENTIFIER,NameErrorCode VARCHAR(32),CodeErrorCode VARCHAR(32),IsCurrent BIT,Replayed BIT);
DECLARE @CancelResult TABLE(State VARCHAR(32),Replayed BIT);

-- Application: open, capture, replay current state without duplicate messages.
INSERT @OpenResult EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='OPEN',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@FlowKind='APPLICATION_REGISTRATION',@CreationRequestId=@AppRequest,@NowUtc=@BaseUtc;
SELECT @AppConversation=ConversationId,@AppFlow=GuidedFlowId,@AppView=ViewId,@AppCommandId=CommandMessageId,@AppQuestionId=QuestionMessageId FROM @OpenResult;
IF (SELECT COUNT(*) FROM @OpenResult)<>1 OR @AppConversation IS NULL OR @AppFlow IS NULL OR @AppView IS NULL OR @AppCommandId IS NULL OR @AppQuestionId IS NULL OR (SELECT State FROM @OpenResult)<>'OPEN' OR (SELECT ActiveStep FROM @OpenResult)<>'NAME' OR NULLIF((SELECT CommandText FROM @OpenResult),N'') IS NULL OR NULLIF((SELECT QuestionText FROM @OpenResult),N'') IS NULL
    THROW 51991,'AC25_APP_OPEN_INITIAL_FAILED',1;
IF (SELECT ExpiresAtUtc FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@AppConversation)<>@Deadline THROW 51991,'AC26_APP_DEADLINE_NOT_24H',1;
IF (SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@AppConversation)<>2 THROW 51991,'AC25_APP_INITIAL_MESSAGES_FAILED',1;
DELETE @AppResult;
INSERT @AppResult EXEC MARVIRTUAL.Chat_ApplicationRegistration @Action='CAPTURE',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@AppConversation,@ViewId=@AppView,@ClientRequestId=@AppNameRequest,@Field='name',@Value=@AppName,@NowUtc=@Plus1;
SELECT @AppOperation=OperationId,@AppRevision=Revision FROM @AppResult;
IF @AppOperation IS NULL OR @AppRevision<>1 OR (SELECT State FROM @AppResult)<>'CAPTURING' THROW 51991,'AC25_APP_NAME_CAPTURE_FAILED',1;
DELETE @AppResult;
INSERT @AppResult EXEC MARVIRTUAL.Chat_ApplicationRegistration @Action='CAPTURE',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@AppConversation,@ViewId=@AppView,@OperationId=@AppOperation,@Revision=@AppRevision,@ClientRequestId=@AppCodeRequest,@Field='code',@Value=@AppCode,@NowUtc=@Plus2;
SELECT @AppRevision=Revision FROM @AppResult;
IF @AppRevision<>2 OR (SELECT State FROM @AppResult)<>'READY' THROW 51991,'AC25_APP_CODE_CAPTURE_FAILED',1;
SET @AppMessages=(SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@AppConversation);
DELETE @OpenResult;
INSERT @OpenResult EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='OPEN',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@FlowKind='APPLICATION_REGISTRATION',@CreationRequestId=@AppRequest,@NowUtc=@Plus3;
IF (SELECT ConversationId FROM @OpenResult)<>@AppConversation OR (SELECT GuidedFlowId FROM @OpenResult)<>@AppFlow OR (SELECT State FROM @OpenResult)<>'OPEN' OR (SELECT ActiveStep FROM @OpenResult)<>'REVIEW' OR (SELECT ProposalState FROM @OpenResult)<>'READY' OR (SELECT OperationId FROM @OpenResult)<>@AppOperation OR (SELECT Name FROM @OpenResult)<>@AppName OR (SELECT Code FROM @OpenResult)<>@AppCode OR (SELECT Replayed FROM @OpenResult)<>1 OR (SELECT CommandMessageId FROM @OpenResult)<>@AppCommandId OR (SELECT QuestionMessageId FROM @OpenResult)<>@AppQuestionId OR (SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@AppConversation)<>@AppMessages
    THROW 51991,'AC25_APP_REPLAY_FAILED',1;
DELETE @AppResult;
INSERT @AppResult EXEC MARVIRTUAL.Chat_ApplicationRegistration @Action='STATUS',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@AppConversation,@ViewId=@AppView,@OperationId=@AppOperation,@Revision=@AppRevision,@NowUtc=@Before;
IF (SELECT State FROM @AppResult)<>'READY' OR (SELECT State FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@AppConversation)<>'OPEN' THROW 51991,'AC26_APP_BEFORE_DEADLINE_FAILED',1;
DELETE @AppResult;
INSERT @AppResult EXEC MARVIRTUAL.Chat_ApplicationRegistration @Action='CAPTURE',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@AppConversation,@ViewId=@AppView,@OperationId=@AppOperation,@Revision=@AppRevision,@ClientRequestId=@AppExpiryCaptureRequest,@Field='code',@Value=@AppCode,@NowUtc=@Deadline;
IF (SELECT State FROM @AppResult)<>'EXPIRED' THROW 51991,'AC26_APP_CAPTURE_NOT_BLOCKED_AT_DEADLINE',1;
DELETE @AppResult;
INSERT @AppResult EXEC MARVIRTUAL.Chat_ApplicationRegistration @Action='CONFIRM',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@AppConversation,@ViewId=@AppView,@OperationId=@AppOperation,@Revision=@AppRevision,@NowUtc=@Deadline;
IF (SELECT State FROM @AppResult)<>'EXPIRED' OR (SELECT State FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@AppConversation)<>'EXPIRED' OR (SELECT COUNT(*) FROM security.Applications WHERE Code=@AppCode)<>0 OR (SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@AppConversation)<>@AppMessages
    THROW 51991,'AC26_APP_SAVE_OR_HISTORY_FAILED',1;
DELETE @AppResult;
INSERT @AppResult EXEC MARVIRTUAL.Chat_ApplicationRegistration @Action='STATUS',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@AppConversation,@ViewId=@AppView,@OperationId=@AppOperation,@Revision=@AppRevision,@NowUtc=@After;
IF (SELECT State FROM @AppResult)<>'EXPIRED' THROW 51991,'AC26_APP_PLUS_ONE_SECOND_FAILED',1;
DELETE @OpenResult;
INSERT @OpenResult EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='OPEN',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@FlowKind='APPLICATION_REGISTRATION',@CreationRequestId=@AppRequest,@NowUtc=@After;
IF (SELECT ConversationId FROM @OpenResult)<>@AppConversation OR (SELECT State FROM @OpenResult)<>'EXPIRED' OR (SELECT Replayed FROM @OpenResult)<>1 OR (SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@AppConversation)<>@AppMessages
    THROW 51991,'AC26_APP_EXPIRED_REPLAY_FAILED',1;
DELETE @CancelResult;
INSERT @CancelResult EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='CANCEL',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@AppConversation,@CancelRequestId=@AppExpiredCancelRequest,@NowUtc=@After;
IF (SELECT State FROM @CancelResult)<>'CANCELLED_AND_DELETED' OR EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@AppConversation) OR EXISTS(SELECT 1 FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@AppConversation) THROW 51991,'AC27_APP_EXPIRED_CANCEL_FAILED',1;

-- Application OPEN cancellation path.
DECLARE @AppOpenCancelRequest UNIQUEIDENTIFIER=NEWID(),@AppOpenCancelConversation UNIQUEIDENTIFIER;
SELECT 'OWNED_FIXTURE_IDS' AS FixtureScope,@AppOpenCancelRequest AS AppOpenCancelRequest;
DELETE @OpenResult;
INSERT @OpenResult EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='OPEN',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@FlowKind='APPLICATION_REGISTRATION',@CreationRequestId=@AppOpenCancelRequest,@NowUtc=@BaseUtc;
SELECT @AppOpenCancelConversation=ConversationId FROM @OpenResult;
DELETE @CancelResult;
INSERT @CancelResult EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='CANCEL',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@AppOpenCancelConversation,@CancelRequestId=@AppOpenCancelDeleteRequest,@NowUtc=@Plus1;
IF (SELECT State FROM @CancelResult)<>'CANCELLED_AND_DELETED' OR EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@AppOpenCancelConversation) OR EXISTS(SELECT 1 FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@AppOpenCancelConversation) THROW 51991,'AC27_APP_OPEN_CANCEL_FAILED',1;

-- Company: same open/replay/24h deadline and explicit expiration/open cancellation.
DECLARE @CompanyRequest UNIQUEIDENTIFIER=NEWID(),@CompanyConversation UNIQUEIDENTIFIER,@CompanyFlow UNIQUEIDENTIFIER,@CompanyView UNIQUEIDENTIFIER,@CompanyCommandId BIGINT,@CompanyQuestionId BIGINT;
DECLARE @CompanyNameRequest UNIQUEIDENTIFIER=NEWID(),@CompanyCodeRequest UNIQUEIDENTIFIER=NEWID(),@CompanyExpiredCancelRequest UNIQUEIDENTIFIER=NEWID(),@CompanyOpenCancelDeleteRequest UNIQUEIDENTIFIER=NEWID();
DECLARE @CompanyOperation UNIQUEIDENTIFIER,@CompanyRevision INT,@CompanyMessages INT,@CompanyName NVARCHAR(100)=N'SPEC009 synthetic company '+CONVERT(NVARCHAR(36),NEWID()),@CompanyCode NVARCHAR(50)=N'S9C'+REPLACE(CONVERT(NVARCHAR(36),NEWID()),'-','');
SELECT 'OWNED_FIXTURE_IDS' AS FixtureScope,@CompanyRequest AS CompanyExpireRequest,@CompanyCode AS CompanyDraftCode;
IF EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WHERE OperatorUserId=@ActorUserId AND OperatorApplicationId=@ActorApplicationId AND CreationRequestId=@CompanyRequest)
    THROW 51990,'AC25_COMPANY_REQUEST_COLLISION',1;
DELETE @OpenResult;
INSERT @OpenResult EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='OPEN',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@FlowKind='COMPANY_REGISTRATION',@CreationRequestId=@CompanyRequest,@NowUtc=@BaseUtc;
SELECT @CompanyConversation=ConversationId,@CompanyFlow=GuidedFlowId,@CompanyView=ViewId,@CompanyCommandId=CommandMessageId,@CompanyQuestionId=QuestionMessageId FROM @OpenResult;
IF @CompanyConversation IS NULL OR @CompanyFlow IS NULL OR @CompanyView IS NULL OR @CompanyCommandId IS NULL OR @CompanyQuestionId IS NULL OR (SELECT State FROM @OpenResult)<>'OPEN' OR (SELECT ActiveStep FROM @OpenResult)<>'CODE_NAME' OR NULLIF((SELECT CommandText FROM @OpenResult),N'') IS NULL OR NULLIF((SELECT QuestionText FROM @OpenResult),N'') IS NULL THROW 51991,'AC25_COMPANY_OPEN_INITIAL_FAILED',1;
EXEC MARVIRTUAL.Chat_CompanyRegistration @Action='BEGIN_CAPTURE',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@CompanyConversation,@ClientViewNonce=@CompanyRequest,@ClientRequestId=@CompanyNameRequest,@ViewId=@CompanyView,@HasName=1,@Name=@CompanyName,@NowUtc=@Plus1;
SELECT TOP(1) @CompanyOperation=OperationId,@CompanyRevision=Revision FROM MARVIRTUAL.CompanyRegistrationOperations WHERE ViewId=@CompanyView ORDER BY CreatedAtUtc DESC;
IF @CompanyOperation IS NULL OR @CompanyRevision<>1 OR (SELECT State FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@CompanyOperation)<>'CAPTURING' THROW 51991,'AC25_COMPANY_NAME_CAPTURE_FAILED',1;
EXEC MARVIRTUAL.Chat_CompanyRegistration @Action='UPDATE',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@CompanyConversation,@ViewId=@CompanyView,@OperationId=@CompanyOperation,@Revision=@CompanyRevision,@ClientRequestId=@CompanyCodeRequest,@HasCode=1,@Code=@CompanyCode,@NowUtc=@Plus2;
SELECT @CompanyRevision=Revision FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@CompanyOperation;
IF @CompanyRevision<>2 OR (SELECT State FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@CompanyOperation)<>'READY' THROW 51991,'AC25_COMPANY_CODE_CAPTURE_FAILED',1;
IF (SELECT ExpiresAtUtc FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@CompanyOperation)<>@Deadline THROW 51991,'AC26_COMPANY_DEADLINE_NOT_24H',1;
SET @CompanyMessages=(SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@CompanyConversation);
DELETE @OpenResult;
INSERT @OpenResult EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='OPEN',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@FlowKind='COMPANY_REGISTRATION',@CreationRequestId=@CompanyRequest,@NowUtc=@Plus3;
IF (SELECT ConversationId FROM @OpenResult)<>@CompanyConversation OR (SELECT GuidedFlowId FROM @OpenResult)<>@CompanyFlow OR (SELECT State FROM @OpenResult)<>'OPEN' OR (SELECT ActiveStep FROM @OpenResult)<>'REVIEW' OR (SELECT ProposalState FROM @OpenResult)<>'READY' OR (SELECT OperationId FROM @OpenResult)<>@CompanyOperation OR (SELECT Name FROM @OpenResult)<>@CompanyName OR (SELECT Code FROM @OpenResult)<>@CompanyCode OR (SELECT Replayed FROM @OpenResult)<>1 OR (SELECT CommandMessageId FROM @OpenResult)<>@CompanyCommandId OR (SELECT QuestionMessageId FROM @OpenResult)<>@CompanyQuestionId OR (SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@CompanyConversation)<>@CompanyMessages THROW 51991,'AC25_COMPANY_REPLAY_FAILED',1;
EXEC MARVIRTUAL.Chat_CompanyRegistration @Action='STATUS',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@CompanyConversation,@ViewId=@CompanyView,@OperationId=@CompanyOperation,@Revision=@CompanyRevision,@NowUtc=@Before;
IF (SELECT State FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@CompanyOperation)<>'READY' OR (SELECT State FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@CompanyConversation)<>'OPEN' THROW 51991,'AC26_COMPANY_BEFORE_DEADLINE_FAILED',1;
DECLARE @CompanyCaptureBlocked BIT=0,@CompanySaveBlocked BIT=0;
BEGIN TRY
    EXEC MARVIRTUAL.Chat_CompanyRegistration @Action='UPDATE',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@CompanyConversation,@ViewId=@CompanyView,@OperationId=@CompanyOperation,@Revision=@CompanyRevision,@HasCode=1,@Code=@CompanyCode,@NowUtc=@Deadline;
END TRY BEGIN CATCH IF ERROR_NUMBER()=51706 SET @CompanyCaptureBlocked=1; ELSE THROW; END CATCH;
BEGIN TRY
    EXEC MARVIRTUAL.Chat_CompanyRegistration @Action='CONFIRM',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@CompanyConversation,@ViewId=@CompanyView,@OperationId=@CompanyOperation,@Revision=@CompanyRevision,@NowUtc=@Deadline;
END TRY BEGIN CATCH IF ERROR_NUMBER()=51706 SET @CompanySaveBlocked=1; ELSE THROW; END CATCH;
EXEC MARVIRTUAL.Chat_CompanyRegistration @Action='STATUS',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@CompanyConversation,@ViewId=@CompanyView,@OperationId=@CompanyOperation,@Revision=@CompanyRevision,@NowUtc=@After;
IF @CompanyCaptureBlocked<>1 OR @CompanySaveBlocked<>1 OR (SELECT State FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@CompanyOperation)<>'EXPIRED' OR (SELECT State FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@CompanyConversation)<>'EXPIRED' OR (SELECT COUNT(*) FROM security.GeneralCompanies WHERE Code=@CompanyCode)<>0 OR (SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@CompanyConversation)<>@CompanyMessages THROW 51991,'AC26_COMPANY_EXPIRY_OR_BLOCK_FAILED',1;
DELETE @OpenResult;
INSERT @OpenResult EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='OPEN',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@FlowKind='COMPANY_REGISTRATION',@CreationRequestId=@CompanyRequest,@NowUtc=@After;
IF (SELECT ConversationId FROM @OpenResult)<>@CompanyConversation OR (SELECT State FROM @OpenResult)<>'EXPIRED' OR (SELECT Replayed FROM @OpenResult)<>1 OR (SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@CompanyConversation)<>@CompanyMessages THROW 51991,'AC26_COMPANY_EXPIRED_REPLAY_FAILED',1;
DELETE @CancelResult;
INSERT @CancelResult EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='CANCEL',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@CompanyConversation,@CancelRequestId=@CompanyExpiredCancelRequest,@NowUtc=@After;
IF (SELECT State FROM @CancelResult)<>'CANCELLED_AND_DELETED' OR EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@CompanyConversation) OR EXISTS(SELECT 1 FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@CompanyConversation) THROW 51991,'AC27_COMPANY_EXPIRED_CANCEL_FAILED',1;
DECLARE @CompanyOpenCancelRequest UNIQUEIDENTIFIER=NEWID(),@CompanyOpenCancelConversation UNIQUEIDENTIFIER;
SELECT 'OWNED_FIXTURE_IDS' AS FixtureScope,@CompanyOpenCancelRequest AS CompanyOpenCancelRequest;
DELETE @OpenResult;
INSERT @OpenResult EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='OPEN',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@FlowKind='COMPANY_REGISTRATION',@CreationRequestId=@CompanyOpenCancelRequest,@NowUtc=@BaseUtc;
SELECT @CompanyOpenCancelConversation=ConversationId FROM @OpenResult;
DELETE @CancelResult;
INSERT @CancelResult EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='CANCEL',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@CompanyOpenCancelConversation,@CancelRequestId=@CompanyOpenCancelDeleteRequest,@NowUtc=@Plus1;
IF (SELECT State FROM @CancelResult)<>'CANCELLED_AND_DELETED' OR EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@CompanyOpenCancelConversation) OR EXISTS(SELECT 1 FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@CompanyOpenCancelConversation) THROW 51991,'AC27_COMPANY_OPEN_CANCEL_FAILED',1;

-- Ordinary preselected history: explicit cancel preserves it; exact guarded reset afterward.
DECLARE @Preselected UNIQUEIDENTIFIER=NEWID(),@PreselectedTitle NVARCHAR(120)=N'SPEC009 synthetic ordinary '+CONVERT(NVARCHAR(36),NEWID()),@PreselectedView UNIQUEIDENTIFIER=NEWID(),@PreselectedNonce UNIQUEIDENTIFIER=NEWID(),@PreselectedCancel UNIQUEIDENTIFIER=NEWID(),@PreMessages INT,@PreservedState VARCHAR(32);
DECLARE @PreselectedOpenTime DATETIME2(7)=DATEADD(MINUTE,1,@BaseUtc),@PreselectedCancelTime DATETIME2(7)=DATEADD(MINUTE,2,@BaseUtc);
SELECT 'OWNED_FIXTURE_IDS' AS FixtureScope,@Preselected AS PreselectedConversation,@PreselectedNonce AS PreselectedNonce,@PreselectedCancel AS PreselectedCancel;
INSERT MARVIRTUAL.ChatConversations(ConversationId,OwnerUserId,OwnerApplicationId,Title) VALUES(@Preselected,@ActorUserId,@ActorApplicationId,@PreselectedTitle);
INSERT MARVIRTUAL.ChatMessages(ConversationId,Sequence,Role,Content,Intent) VALUES(@Preselected,1,'user',N'SPEC009 synthetic ordinary history',NULL);
IF EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@Preselected) THROW 51991,'AC27_PRESELECTED_HAS_MARKER',1;
EXEC MARVIRTUAL.Chat_ApplicationRegistration @Action='OPEN_VIEW',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@Preselected,@ClientViewNonce=@PreselectedNonce,@NowUtc=@PreselectedOpenTime;
SELECT @PreselectedView=ViewId FROM MARVIRTUAL.ApplicationRegistrationViews WHERE ConversationId=@Preselected AND OperatorUserId=@ActorUserId AND OperatorApplicationId=@ActorApplicationId AND IsCurrent=1;
SET @PreMessages=(SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Preselected);
DELETE @CancelResult;
INSERT @CancelResult EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='CANCEL',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@Preselected,@CancelRequestId=@PreselectedCancel,@NowUtc=@PreselectedCancelTime;
SELECT @PreservedState=State FROM @CancelResult;
IF @PreservedState<>'CANCELLED_PRESERVED' OR NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Preselected AND OwnerUserId=@ActorUserId AND OwnerApplicationId=@ActorApplicationId AND Title=@PreselectedTitle) OR (SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Preselected)<>@PreMessages OR NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Preselected AND Content=N'SPEC009 synthetic ordinary history') THROW 51991,'AC27_PRESELECTED_HISTORY_NOT_PRESERVED',1;
BEGIN TRANSACTION;
IF EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@Preselected) OR @PreselectedView IS NULL OR (SELECT COUNT(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Preselected AND OwnerUserId=@ActorUserId AND OwnerApplicationId=@ActorApplicationId AND Title=@PreselectedTitle)<>1 OR (SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Preselected)<>@PreMessages
    THROW 51992,'AC27_PRESELECTED_RESET_GUARD_FAILED',1;
DELETE MARVIRTUAL.ApplicationRegistrationViews WHERE ViewId=@PreselectedView AND ConversationId=@Preselected AND OperatorUserId=@ActorUserId AND OperatorApplicationId=@ActorApplicationId AND IsCurrent=0;
IF @@ROWCOUNT<>1 THROW 51992,'AC27_PRESELECTED_VIEW_RESET_FAILED',1;
DELETE MARVIRTUAL.ChatConversations WHERE ConversationId=@Preselected AND OwnerUserId=@ActorUserId AND OwnerApplicationId=@ActorApplicationId AND Title=@PreselectedTitle;
IF @@ROWCOUNT<>1 THROW 51992,'AC27_PRESELECTED_CONVERSATION_RESET_FAILED',1;
COMMIT TRANSACTION;
IF EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Preselected) OR EXISTS(SELECT 1 FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Preselected) THROW 51992,'AC27_PRESELECTED_RESET_VERIFY_FAILED',1;

SELECT 'PASS' AS AC00925_Application_OpenReplay,'PASS' AS AC00925_Company_OpenReplay,'PASS' AS AC00926_Application_24h,'PASS' AS AC00926_Company_24h,'PASS' AS AC00927_Application_CancelOpenExpired,'PASS' AS AC00927_Company_CancelOpenExpired,'PASS' AS AC00927_PreselectedHistoryPreservedAndFixtureReset;
