SET NOEXEC ON;
-- SPEC009 T025 only. Synthetic A-CHAT fixtures; no real conversation lookup/listing.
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
    THROW 51990,'T025_WRONG_DATABASE_OR_PRINCIPAL',1;
IF HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_GuidedConversationLifecycle',N'OBJECT',N'EXECUTE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_ApplicationRegistration',N'OBJECT',N'EXECUTE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatConversations',N'OBJECT',N'INSERT')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatConversations',N'OBJECT',N'DELETE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatMessages',N'OBJECT',N'INSERT')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ApplicationRegistrationViews',N'OBJECT',N'DELETE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.GuidedConversationLifecycle',N'OBJECT',N'DELETE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.GuidedConversationCancellations',N'OBJECT',N'DELETE')<>1
    THROW 51990,'T025_REQUIRED_PERMISSIONS_MISSING',1;

DECLARE @ActorUserId UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,'$(ActorUserId)'),
        @ActorApplicationId UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,'$(ActorApplicationId)');
EXEC MARVIRTUAL.Chat_AssertFaroAdmin @ActorUserId,@ActorApplicationId;

DECLARE @NowUtc DATETIME2(7)=CONVERT(DATETIME2(7),'2026-12-03T00:00:00.0000000'),
        @FlowRequest UNIQUEIDENTIFIER=NEWID(),@FlowCancel UNIQUEIDENTIFIER=NEWID(),
        @OtherOwner UNIQUEIDENTIFIER=NEWID(),@OtherApp UNIQUEIDENTIFIER=NEWID(),@WrongOwnerCancel UNIQUEIDENTIFIER=NEWID(),@WrongAppCancel UNIQUEIDENTIFIER=NEWID(),@CleanupCancel UNIQUEIDENTIFIER=NEWID(),
        @UnsupportedRequest UNIQUEIDENTIFIER=NEWID(),@NoMarker UNIQUEIDENTIFIER=NEWID(),@NoMarkerCancel UNIQUEIDENTIFIER=NEWID(),
        @Ordinary UNIQUEIDENTIFIER=NEWID(),@OrdinaryNonce UNIQUEIDENTIFIER=NEWID(),@OrdinaryCancel UNIQUEIDENTIFIER=NEWID(),
        @FlowConversation UNIQUEIDENTIFIER=NULL,@FlowView UNIQUEIDENTIFIER=NULL,@FlowState VARCHAR(16),
        @FlowCommandCount INT=0,@WrongOwnerError INT=NULL,@WrongAppError INT=NULL,@UnsupportedError INT=NULL,@NoMarkerError INT=NULL,
        @OrdinaryView UNIQUEIDENTIFIER=NULL,@UnexpectedError INT=NULL;
DECLARE @Open TABLE(ConversationId UNIQUEIDENTIFIER,GuidedFlowId UNIQUEIDENTIFIER,FlowKind VARCHAR(40),State VARCHAR(16),ActiveStep VARCHAR(16),Revision INT NULL,ViewId UNIQUEIDENTIFIER NULL,OperationId UNIQUEIDENTIFIER NULL,ProposalState VARCHAR(16) NULL,Name NVARCHAR(100) NULL,Code NVARCHAR(50) NULL,CanConfirm BIT,IsCurrent BIT NULL,CommandMessageId BIGINT,CommandText NVARCHAR(120),QuestionMessageId BIGINT,QuestionText NVARCHAR(2000),Replayed BIT);
DECLARE @AppResult TABLE(ConversationId UNIQUEIDENTIFIER,ViewId UNIQUEIDENTIFIER,OperationId UNIQUEIDENTIFIER NULL,Revision INT NULL,State VARCHAR(16) NULL,Name NVARCHAR(100) NULL,Code NVARCHAR(50) NULL,ResultApplicationId UNIQUEIDENTIFIER NULL,NameErrorCode VARCHAR(32) NULL,CodeErrorCode VARCHAR(32) NULL,IsCurrent BIT,Replayed BIT);
DECLARE @Cancel TABLE(State VARCHAR(32),Replayed BIT);
DECLARE @Results TABLE(TestCase VARCHAR(64),Result VARCHAR(8),ObservedError INT NULL,Detail VARCHAR(96));

BEGIN TRY
    -- Unsupported OPEN must fail before creating marker/conversation.
    BEGIN TRY
        DELETE @Open;
        INSERT @Open EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='OPEN',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@FlowKind='T025_UNREGISTERED',@CreationRequestId=@UnsupportedRequest,@NowUtc=@NowUtc;
        SET @UnsupportedError=0;
    END TRY BEGIN CATCH
        SET @UnsupportedError=ERROR_NUMBER();
        IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
    END CATCH;
    INSERT @Results VALUES('unsupported_flow_rejected',IIF(@UnsupportedError=51708 AND NOT EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WHERE OperatorUserId=@ActorUserId AND OperatorApplicationId=@ActorApplicationId AND CreationRequestId=@UnsupportedRequest),'PASS','FAIL'),@UnsupportedError,'no marker or conversation created');

    -- Fresh own temporary Application chat, then negative identity/application checks.
    DELETE @Open;
    INSERT @Open EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='OPEN',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@FlowKind='APPLICATION_REGISTRATION',@CreationRequestId=@FlowRequest,@NowUtc=@NowUtc;
    SELECT @FlowConversation=ConversationId,@FlowView=ViewId,@FlowState=State FROM @Open;
    SET @FlowCommandCount=(SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@FlowConversation);

    BEGIN TRY
        DELETE @Cancel;
        INSERT @Cancel EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='CANCEL',@OperatorUserId=@OtherOwner,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@FlowConversation,@CancelRequestId=@WrongOwnerCancel,@NowUtc=@NowUtc;
        SET @WrongOwnerError=0;
    END TRY BEGIN CATCH
        SET @WrongOwnerError=ERROR_NUMBER();
        IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
    END CATCH;
    INSERT @Results VALUES('different_owner_rejected',IIF(@WrongOwnerError=51601 AND EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@FlowConversation AND OwnerUserId=@ActorUserId AND OwnerApplicationId=@ActorApplicationId) AND (SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@FlowConversation)=@FlowCommandCount,'PASS','FAIL'),@WrongOwnerError,'own temporal chat and history unchanged');

    BEGIN TRY
        DELETE @Cancel;
        INSERT @Cancel EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='CANCEL',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@OtherApp,@ConversationId=@FlowConversation,@CancelRequestId=@WrongAppCancel,@NowUtc=@NowUtc;
        SET @WrongAppError=0;
    END TRY BEGIN CATCH
        SET @WrongAppError=ERROR_NUMBER();
        IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
    END CATCH;
    INSERT @Results VALUES('different_application_rejected',IIF(@WrongAppError=51601 AND EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@FlowConversation AND OwnerUserId=@ActorUserId AND OwnerApplicationId=@ActorApplicationId) AND (SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@FlowConversation)=@FlowCommandCount,'PASS','FAIL'),@WrongAppError,'wrong application cannot cancel own flow');

    -- CANCEL has no public FlowKind field. A deliberately mismatched optional SQL argument must not choose the handler;
    -- the persisted marker owns dispatch. Then replay exactly the same cancellation key.
    DELETE @Cancel;
    INSERT @Cancel EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='CANCEL',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@FlowKind='COMPANY_REGISTRATION',@ConversationId=@FlowConversation,@CancelRequestId=@FlowCancel,@NowUtc=@NowUtc;
    INSERT @Results VALUES('mismatched_flow_uses_marker',IIF((SELECT State FROM @Cancel)='CANCELLED_AND_DELETED' AND NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@FlowConversation) AND NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@FlowConversation) AND NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationViews WHERE ConversationId=@FlowConversation) AND NOT EXISTS(SELECT 1 FROM MARVIRTUAL.CompanyRegistrationViews WHERE ConversationId=@FlowConversation),'PASS','FAIL'),NULL,'marker-selected Application handler deleted only own temporary chat');
    DELETE @Cancel;
    INSERT @Cancel EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='CANCEL',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@FlowConversation,@CancelRequestId=@FlowCancel,@NowUtc=@NowUtc;
    INSERT @Results VALUES('repeat_cancel_is_idempotent',IIF((SELECT State FROM @Cancel)='CANCELLED_AND_DELETED' AND (SELECT Replayed FROM @Cancel)=1 AND NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@FlowConversation) AND (SELECT COUNT(*) FROM MARVIRTUAL.GuidedConversationCancellations WHERE OperatorUserId=@ActorUserId AND OperatorApplicationId=@ActorApplicationId AND CancelRequestId=@FlowCancel AND ConversationId=@FlowConversation AND ResultState='CANCELLED_AND_DELETED')=1,'PASS','FAIL'),NULL,'same request returns prior result');

    -- Existing ordinary chat without marker or registration view must fail closed and retain its history.
    INSERT MARVIRTUAL.ChatConversations(ConversationId,OwnerUserId,OwnerApplicationId,Title) VALUES(@NoMarker,@ActorUserId,@ActorApplicationId,N'SPEC009 T025 ordinary no-marker');
    INSERT MARVIRTUAL.ChatMessages(ConversationId,Sequence,Role,Content,Intent) VALUES(@NoMarker,1,'user',N'SPEC009 T025 no-marker synthetic history',NULL);
    BEGIN TRY
        DELETE @Cancel;
        INSERT @Cancel EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='CANCEL',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@FlowKind='APPLICATION_REGISTRATION',@ConversationId=@NoMarker,@CancelRequestId=@NoMarkerCancel,@NowUtc=@NowUtc;
        SET @NoMarkerError=0;
    END TRY BEGIN CATCH
        SET @NoMarkerError=ERROR_NUMBER();
        IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
    END CATCH;
    INSERT @Results VALUES('marker_absent_rejected_without_delete',IIF(@NoMarkerError=51704 AND EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@NoMarker AND OwnerUserId=@ActorUserId AND OwnerApplicationId=@ActorApplicationId AND Title=N'SPEC009 T025 ordinary no-marker') AND (SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@NoMarker)=1 AND NOT EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@NoMarker),'PASS','FAIL'),@NoMarkerError,'conversation and one synthetic message retained');

    -- Selected/pre-existing ordinary chat: a registration view without a temporal marker is preserved by CANCEL.
    INSERT MARVIRTUAL.ChatConversations(ConversationId,OwnerUserId,OwnerApplicationId,Title) VALUES(@Ordinary,@ActorUserId,@ActorApplicationId,N'SPEC009 T025 preselected ordinary');
    INSERT MARVIRTUAL.ChatMessages(ConversationId,Sequence,Role,Content,Intent) VALUES(@Ordinary,1,'user',N'SPEC009 T025 selected history sentinel',NULL);
    DELETE @AppResult;
    INSERT @AppResult EXEC MARVIRTUAL.Chat_ApplicationRegistration @Action='OPEN_VIEW',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@Ordinary,@ClientViewNonce=@OrdinaryNonce,@NowUtc=@NowUtc;
    SELECT @OrdinaryView=ViewId FROM @AppResult;
    DELETE @Cancel;
    INSERT @Cancel EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='CANCEL',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@Ordinary,@CancelRequestId=@OrdinaryCancel,@NowUtc=@NowUtc;
    INSERT @Results VALUES('ordinary_preselected_history_preserved',IIF((SELECT State FROM @Cancel)='CANCELLED_PRESERVED' AND (SELECT COUNT(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Ordinary AND OwnerUserId=@ActorUserId AND OwnerApplicationId=@ActorApplicationId AND Title=N'SPEC009 T025 preselected ordinary')=1 AND (SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@Ordinary AND Content=N'SPEC009 T025 selected history sentinel')=1 AND NOT EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@Ordinary),'PASS','FAIL'),NULL,'one sentinel message and chat retained before fixture reset');
END TRY BEGIN CATCH
    SET @UnexpectedError=ERROR_NUMBER();
    IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
    INSERT @Results VALUES('unexpected_sql_error','FAIL',@UnexpectedError,'unexpected error; cleanup still attempted');
END CATCH;

-- Exact, own-fixture cleanup. Keep no test business records or messages/views/operations; remove own test tombstones too.
IF @FlowConversation IS NOT NULL
BEGIN
    IF EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@FlowConversation AND OwnerUserId=@ActorUserId AND OwnerApplicationId=@ActorApplicationId)
    BEGIN
        BEGIN TRY
            DELETE @Cancel;
            INSERT @Cancel EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='CANCEL',@OperatorUserId=@ActorUserId,@OperatorApplicationId=@ActorApplicationId,@ConversationId=@FlowConversation,@CancelRequestId=@CleanupCancel,@NowUtc=@NowUtc;
        END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK TRANSACTION; END CATCH;
    END;
    DELETE MARVIRTUAL.GuidedConversationCancellations WHERE OperatorUserId=@ActorUserId AND OperatorApplicationId=@ActorApplicationId AND ConversationId=@FlowConversation AND CancelRequestId=@FlowCancel;
    DELETE MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@FlowConversation AND OperatorUserId=@ActorUserId AND OperatorApplicationId=@ActorApplicationId AND FlowKind='APPLICATION_REGISTRATION' AND CreationRequestId=@FlowRequest;
END;
IF @Ordinary IS NOT NULL
BEGIN
    DELETE MARVIRTUAL.ApplicationRegistrationOperations WHERE ViewId=@OrdinaryView AND OperationId IS NULL;
    DELETE MARVIRTUAL.ApplicationRegistrationViews WHERE ViewId=@OrdinaryView AND ConversationId=@Ordinary AND OperatorUserId=@ActorUserId AND OperatorApplicationId=@ActorApplicationId AND IsCurrent=0;
    DELETE MARVIRTUAL.GuidedConversationCancellations WHERE OperatorUserId=@ActorUserId AND OperatorApplicationId=@ActorApplicationId AND ConversationId=@Ordinary AND CancelRequestId=@OrdinaryCancel AND ResultState='CANCELLED_PRESERVED';
    IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversationContext WHERE ConversationId=@Ordinary)
        DELETE MARVIRTUAL.ChatConversations WHERE ConversationId=@Ordinary AND OwnerUserId=@ActorUserId AND OwnerApplicationId=@ActorApplicationId AND Title=N'SPEC009 T025 preselected ordinary';
END;
IF @NoMarker IS NOT NULL AND NOT EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@NoMarker)
   AND NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversationContext WHERE ConversationId=@NoMarker)
    DELETE MARVIRTUAL.ChatConversations WHERE ConversationId=@NoMarker AND OwnerUserId=@ActorUserId AND OwnerApplicationId=@ActorApplicationId AND Title=N'SPEC009 T025 ordinary no-marker';

DECLARE @Leftover INT=(SELECT COUNT(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId IN(@FlowConversation,@NoMarker,@Ordinary))
  +(SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId IN(@FlowConversation,@NoMarker,@Ordinary))
  +(SELECT COUNT(*) FROM MARVIRTUAL.ApplicationRegistrationViews WHERE ConversationId IN(@FlowConversation,@NoMarker,@Ordinary))
  +(SELECT COUNT(*) FROM MARVIRTUAL.CompanyRegistrationViews WHERE ConversationId IN(@FlowConversation,@NoMarker,@Ordinary))
  +(SELECT COUNT(*) FROM MARVIRTUAL.ApplicationRegistrationOperations o JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId IN(@FlowConversation,@NoMarker,@Ordinary))
  +(SELECT COUNT(*) FROM MARVIRTUAL.CompanyRegistrationOperations o JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId IN(@FlowConversation,@NoMarker,@Ordinary))
  +(SELECT COUNT(*) FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId IN(@FlowConversation,@NoMarker,@Ordinary) OR CreationRequestId=@FlowRequest)
  +(SELECT COUNT(*) FROM MARVIRTUAL.GuidedConversationCancellations WHERE OperatorUserId=@ActorUserId AND OperatorApplicationId=@ActorApplicationId AND (ConversationId IN(@FlowConversation,@NoMarker,@Ordinary) OR CancelRequestId IN(@FlowCancel,@CleanupCancel,@NoMarkerCancel,@OrdinaryCancel)));
INSERT @Results VALUES('own_fixture_reset',IIF(@Leftover=0,'PASS','FAIL'),NULL,CONVERT(VARCHAR(96),@Leftover)+' own rows remain');

SELECT TestCase,Result,ObservedError,Detail FROM @Results ORDER BY TestCase;
SELECT CASE WHEN EXISTS(SELECT 1 FROM @Results WHERE Result='FAIL') THEN 'FAIL' ELSE 'PASS' END AS T025_NegativeAndIdempotence;
IF EXISTS(SELECT 1 FROM @Results WHERE Result='FAIL') THROW 51991,'T025_ASSERTION_FAILED',1;
