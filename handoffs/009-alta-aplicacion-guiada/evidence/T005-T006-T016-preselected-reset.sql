-- Guarded cleanup of the one synthetic ordinary conversation created by AC-27.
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
    THROW 51990,'AC27_RESET_WRONG_DATABASE_OR_PRINCIPAL',1;
DECLARE @ActorUserId UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,'$(ActorUserId)');
DECLARE @ActorApplicationId UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,'$(ActorApplicationId)');
DECLARE @ConversationId UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,'$(ConversationId)');
DECLARE @ExpectedMessages INT=CONVERT(INT,'$(ExpectedMessages)'),@ViewId UNIQUEIDENTIFIER;
BEGIN TRANSACTION;
IF (SELECT COUNT(*) FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@ConversationId AND OwnerUserId=@ActorUserId AND OwnerApplicationId=@ActorApplicationId AND Title LIKE N'SPEC009 synthetic ordinary %')<>1
    THROW 51992,'AC27_RESET_CONVERSATION_OWNERSHIP_GUARD_FAILED',1;
IF EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@ConversationId)
    THROW 51992,'AC27_RESET_UNEXPECTED_TEMPORARY_MARKER',1;
SELECT @ViewId=ViewId FROM MARVIRTUAL.ApplicationRegistrationViews WHERE ConversationId=@ConversationId AND OperatorUserId=@ActorUserId AND OperatorApplicationId=@ActorApplicationId AND IsCurrent=0;
IF @ViewId IS NULL OR (SELECT COUNT(*) FROM MARVIRTUAL.ApplicationRegistrationViews WHERE ConversationId=@ConversationId AND OperatorUserId=@ActorUserId AND OperatorApplicationId=@ActorApplicationId)<>1
    THROW 51992,'AC27_RESET_VIEW_OWNERSHIP_GUARD_FAILED',1;
IF EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationOperations WHERE ViewId=@ViewId)
    THROW 51992,'AC27_RESET_UNEXPECTED_OPERATION',1;
IF (SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@ConversationId)<>@ExpectedMessages
   OR (SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@ConversationId AND Content=N'SPEC009 synthetic ordinary history')<>1
    THROW 51992,'AC27_RESET_MESSAGE_GUARD_FAILED',1;
DELETE MARVIRTUAL.ApplicationRegistrationViews WHERE ViewId=@ViewId AND ConversationId=@ConversationId AND OperatorUserId=@ActorUserId AND OperatorApplicationId=@ActorApplicationId AND IsCurrent=0;
IF @@ROWCOUNT<>1 THROW 51992,'AC27_RESET_VIEW_DELETE_COUNT',1;
DELETE MARVIRTUAL.ChatConversations WHERE ConversationId=@ConversationId AND OwnerUserId=@ActorUserId AND OwnerApplicationId=@ActorApplicationId AND Title LIKE N'SPEC009 synthetic ordinary %';
IF @@ROWCOUNT<>1 THROW 51992,'AC27_RESET_CONVERSATION_DELETE_COUNT',1;
COMMIT TRANSACTION;
IF EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@ConversationId) OR EXISTS(SELECT 1 FROM MARVIRTUAL.ChatMessages WHERE ConversationId=@ConversationId)
    THROW 51992,'AC27_RESET_POST_DELETE_VERIFY_FAILED',1;
SELECT N'RESET_OK' AS Result,CONVERT(INT,1) AS ViewsDeleted,CONVERT(INT,1) AS ConversationsDeleted,CONVERT(INT,0) AS RemainingConversations,CONVERT(INT,0) AS RemainingMessages;
