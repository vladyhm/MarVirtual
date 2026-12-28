SET NOCOUNT ON;
SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' THROW 51240,'T021 cleanup destination mismatch.',1;
DECLARE @User UNIQUEIDENTIFIER=(SELECT Id FROM security.Users WHERE Email=N'vladyhm@gmail.com');
DECLARE @AuthApp UNIQUEIDENTIFIER=(SELECT Id FROM security.Applications WHERE Code=N'ELFARO' AND IsActive=1);
IF @User IS NULL OR @AuthApp IS NULL THROW 51241,'T021 cleanup actor/context unavailable.',1;
DECLARE @Ops TABLE(OperationId UNIQUEIDENTIFIER,ConversationId UNIQUEIDENTIFIER,ViewId UNIQUEIDENTIFIER,Revision INT);
INSERT @Ops SELECT OperationId,ConversationId,ViewId,Revision FROM MARVIRTUAL.RoleRegistrationOperations
WHERE OperatorUserId=@User AND OperatorApplicationId=@AuthApp AND Status='PENDING' AND CreatedAtUtc>='2026-12-12T18:17:00';
IF (SELECT COUNT(*) FROM @Ops)<>1 THROW 51242,'T021 cleanup correlation not unique.',1;
DECLARE @Operation UNIQUEIDENTIFIER,@Conversation UNIQUEIDENTIFIER,@View UNIQUEIDENTIFIER,@Revision INT;
SELECT @Operation=OperationId,@Conversation=ConversationId,@View=ViewId,@Revision=Revision FROM @Ops;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CANCEL',@OperatorUserId=@User,@OperatorApplicationId=@AuthApp,@ConversationId=@Conversation,@ViewId=@View,@OperationId=@Operation,@ExpectedRevision=@Revision;
IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.RoleRegistrationOperations WHERE OperationId=@Operation AND Status='CANCELLED' AND ResultRoleId IS NULL)
    THROW 51243,'T021 temp operation was not cancelled.',1;
IF EXISTS(SELECT 1 FROM security.Roles WHERE Name=N'SPEC011QA_VISUAL_REVIEW') THROW 51244,'T021 review should not have created a Role.',1;
SELECT N'T021_FAILED_REVIEW_CANCELLED' AS Result;
