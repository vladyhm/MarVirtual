SET NOCOUNT ON;
SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' THROW 51163,'T015 cleanup destination mismatch.',1;
DECLARE @Actor UNIQUEIDENTIFIER,@Elfaro UNIQUEIDENTIFIER;
SELECT TOP(1) @Elfaro=a.Id,@Actor=u.Id
FROM security.Applications a
JOIN security.ApplicationUsers au ON au.ApplicationId=a.Id AND au.IsActive=1
JOIN security.Users u ON u.Id=au.UserId
JOIN security.UserRoles ur ON ur.ApplicationId=a.Id AND ur.UserId=u.Id
JOIN security.Roles r ON r.ApplicationId=a.Id AND r.Id=ur.RoleId
WHERE a.Code=N'ELFARO' AND a.IsActive=1 AND r.Name=N'FARO_ADMIN'
  AND u.Email=N'vladyhm@gmail.com' AND u.IsActive=1 AND u.IsDeleted=0 AND u.IsBlocked=0 AND u.EmailActivated=1 AND u.SalesActivationStatus=1;
IF @Actor IS NULL OR @Elfaro IS NULL THROW 51164,'QA actor unavailable for exact cleanup.',1;
DECLARE @Rows TABLE(OperationId UNIQUEIDENTIFIER,ConversationId UNIQUEIDENTIFIER,ViewId UNIQUEIDENTIFIER);
INSERT @Rows
SELECT OperationId,ConversationId,ViewId
FROM MARVIRTUAL.RoleRegistrationOperations
WHERE OperatorUserId=@Actor AND OperatorApplicationId=@Elfaro AND Status='PENDING' AND CurrentStep='APPLICATION'
  AND CreatedAtUtc>='2026-12-12T17:50:00' AND CreatedAtUtc<=SYSUTCDATETIME();
IF (SELECT COUNT(*) FROM @Rows)<>1 THROW 51165,'T015 cleanup correlation is not unique.',1;
DECLARE @Operation UNIQUEIDENTIFIER,@Conversation UNIQUEIDENTIFIER,@View UNIQUEIDENTIFIER;
SELECT @Operation=OperationId,@Conversation=ConversationId,@View=ViewId FROM @Rows;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CANCEL',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@Operation,@ConversationId=@Conversation,@ViewId=@View;
IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.RoleRegistrationOperations WHERE OperationId=@Operation AND Status='CANCELLED' AND Name IS NULL AND TargetApplicationId IS NULL AND ResultRoleId IS NULL)
    THROW 51166,'T015 operation was not cancelled exactly.',1;
PRINT 'T015_ORPHAN_OPERATION=CANCELLED EXACT_MATCH_COUNT=1 ROLE_INSERTS=0';
