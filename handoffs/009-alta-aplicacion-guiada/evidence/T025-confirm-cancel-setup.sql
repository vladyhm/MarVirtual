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
  @Request UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,'$(CreationRequestId)'),@NameRequest UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,'$(NameRequestId)'),
  @CodeRequest UNIQUEIDENTIFIER=CONVERT(UNIQUEIDENTIFIER,'$(CodeRequestId)'),@Name NVARCHAR(100)=N'$(AppName)',@Code NVARCHAR(50)=N'$(AppCode)',
  @Now DATETIME2(7)=CONVERT(DATETIME2(7),'2026-12-03T00:00:00.0000000'),@NameAt DATETIME2(7),@CodeAt DATETIME2(7);
SET @NameAt=DATEADD(MINUTE,1,@Now); SET @CodeAt=DATEADD(MINUTE,2,@Now);
EXEC MARVIRTUAL.Chat_AssertFaroAdmin @Actor,@App;
IF EXISTS(SELECT 1 FROM security.Applications WHERE Code=@Code OR Name=@Name) THROW 51990,'T025_SYNTHETIC_CATALOG_COLLISION',1;
DECLARE @Opened TABLE(ConversationId UNIQUEIDENTIFIER,GuidedFlowId UNIQUEIDENTIFIER,FlowKind VARCHAR(40),State VARCHAR(16),ActiveStep VARCHAR(16),Revision INT NULL,ViewId UNIQUEIDENTIFIER NULL,OperationId UNIQUEIDENTIFIER NULL,ProposalState VARCHAR(16) NULL,Name NVARCHAR(100) NULL,Code NVARCHAR(50) NULL,CanConfirm BIT,IsCurrent BIT NULL,CommandMessageId BIGINT,CommandText NVARCHAR(120),QuestionMessageId BIGINT,QuestionText NVARCHAR(2000),Replayed BIT);
DECLARE @Result TABLE(ConversationId UNIQUEIDENTIFIER,ViewId UNIQUEIDENTIFIER,OperationId UNIQUEIDENTIFIER NULL,Revision INT NULL,State VARCHAR(16) NULL,Name NVARCHAR(100) NULL,Code NVARCHAR(50) NULL,ResultApplicationId UNIQUEIDENTIFIER NULL,NameErrorCode VARCHAR(32) NULL,CodeErrorCode VARCHAR(32) NULL,IsCurrent BIT,Replayed BIT);
INSERT @Opened EXEC MARVIRTUAL.Chat_GuidedConversationLifecycle @Action='OPEN',@OperatorUserId=@Actor,@OperatorApplicationId=@App,@FlowKind='APPLICATION_REGISTRATION',@CreationRequestId=@Request,@NowUtc=@Now;
DECLARE @Conversation UNIQUEIDENTIFIER=(SELECT ConversationId FROM @Opened),@View UNIQUEIDENTIFIER=(SELECT ViewId FROM @Opened),@Operation UNIQUEIDENTIFIER,@Revision INT;
IF @Conversation IS NULL OR @View IS NULL OR (SELECT State FROM @Opened)<>'OPEN' THROW 51991,'T025_RACE_OPEN_FAILED',1;
INSERT @Result EXEC MARVIRTUAL.Chat_ApplicationRegistration @Action='CAPTURE',@OperatorUserId=@Actor,@OperatorApplicationId=@App,@ConversationId=@Conversation,@ViewId=@View,@ClientRequestId=@NameRequest,@Field='name',@Value=@Name,@NowUtc=@NameAt;
SELECT TOP(1) @Operation=OperationId,@Revision=Revision FROM MARVIRTUAL.ApplicationRegistrationOperations WHERE ViewId=@View ORDER BY CreatedAtUtc DESC;
IF @Operation IS NULL OR @Revision<>1 OR (SELECT State FROM MARVIRTUAL.ApplicationRegistrationOperations WHERE OperationId=@Operation)<>'CAPTURING' THROW 51991,'T025_RACE_NAME_SETUP_FAILED',1;
DELETE @Result;
INSERT @Result EXEC MARVIRTUAL.Chat_ApplicationRegistration @Action='CAPTURE',@OperatorUserId=@Actor,@OperatorApplicationId=@App,@ConversationId=@Conversation,@ViewId=@View,@OperationId=@Operation,@Revision=@Revision,@ClientRequestId=@CodeRequest,@Field='code',@Value=@Code,@NowUtc=@CodeAt;
SELECT @Revision=Revision FROM MARVIRTUAL.ApplicationRegistrationOperations WHERE OperationId=@Operation;
IF @Revision<>2 OR (SELECT State FROM MARVIRTUAL.ApplicationRegistrationOperations WHERE OperationId=@Operation)<>'READY' OR (SELECT Code FROM MARVIRTUAL.ApplicationRegistrationOperations WHERE OperationId=@Operation)<>@Code THROW 51991,'T025_RACE_READY_SETUP_FAILED',1;
SELECT 'RACE_FIXTURE_READY|'+CONVERT(VARCHAR(36),@Conversation)+'|'+CONVERT(VARCHAR(36),@View)+'|'+CONVERT(VARCHAR(36),@Operation)+'|'+CONVERT(VARCHAR(10),@Revision);
