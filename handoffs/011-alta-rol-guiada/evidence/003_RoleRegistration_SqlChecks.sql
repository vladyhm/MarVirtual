SET NOCOUNT ON;
SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' THROW 51140,'SPEC011 test destination mismatch.',1;
DECLARE @Actor UNIQUEIDENTIFIER,@Elfaro UNIQUEIDENTIFIER,@App UNIQUEIDENTIFIER='A22F433E-F36B-1410-89C6-007ABD9C3A9B';
DECLARE @AppText NVARCHAR(36)=N'A22F433E-F36B-1410-89C6-007ABD9C3A9B';
SELECT TOP(1) @Elfaro=a.Id,@Actor=u.Id
FROM security.Applications a
JOIN security.ApplicationUsers au ON au.ApplicationId=a.Id AND au.IsActive=1
JOIN security.Users u ON u.Id=au.UserId
JOIN security.UserRoles ur ON ur.ApplicationId=a.Id AND ur.UserId=u.Id
JOIN security.Roles r ON r.ApplicationId=a.Id AND r.Id=ur.RoleId
WHERE a.Code=N'ELFARO' AND a.IsActive=1 AND r.Name=N'FARO_ADMIN'
  AND u.IsActive=1 AND u.IsDeleted=0 AND u.IsBlocked=0 AND u.EmailActivated=1 AND u.SalesActivationStatus=1;
IF @Actor IS NULL OR @Elfaro IS NULL THROW 51141,'No active Faro admin fixture.',1;
IF NOT EXISTS(SELECT 1 FROM security.Applications WHERE Id=@App AND IsActive=1) THROW 51142,'Application fixture unavailable.',1;

DECLARE @Create UNIQUEIDENTIFIER=NEWID(),@Op UNIQUEIDENTIFIER,@Conversation UNIQUEIDENTIFIER,@View UNIQUEIDENTIFIER;
DECLARE @Name NVARCHAR(50)=N'SPEC011QA_ROLE_20261212172931_B6F6A2';
IF EXISTS(SELECT 1 FROM security.Roles WHERE ApplicationId=@App AND Name=@Name) THROW 51143,'Reserved role fixture is no longer free.',1;
DECLARE @BeforeRoleScreens INT=(SELECT COUNT(*) FROM security.RoleScreens rs JOIN security.Roles r ON r.Id=rs.RoleId AND r.ApplicationId=@App);
DECLARE @BeforeUserRoles INT=(SELECT COUNT(*) FROM security.UserRoles WHERE ApplicationId=@App);
DECLARE @BeforeAppUsers INT=(SELECT COUNT(*) FROM security.ApplicationUsers WHERE ApplicationId=@App);

BEGIN TRANSACTION;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='OPEN',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@CreationRequestId=@Create;
SELECT @Op=OperationId,@Conversation=ConversationId,@View=ViewId FROM MARVIRTUAL.RoleRegistrationOperations WHERE CreationRequestId=@Create AND OperatorUserId=@Actor AND OperatorApplicationId=@Elfaro;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CAPTURE',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@Op,@ConversationId=@Conversation,@ViewId=@View,@ExpectedRevision=1,@Field='APPLICATION',@Value=@AppText;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CAPTURE',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@Op,@ConversationId=@Conversation,@ViewId=@View,@ExpectedRevision=2,@Field='NAME',@Value=@Name;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CAPTURE',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@Op,@ConversationId=@Conversation,@ViewId=@View,@ExpectedRevision=3,@Field='DESCRIPTION',@Value=NULL;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CONFIRM',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@Op,@ExpectedRevision=4;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CONFIRM',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@Op,@ExpectedRevision=4;
IF (SELECT COUNT(*) FROM security.Roles WHERE ApplicationId=@App AND Name=@Name)<>1 THROW 51144,'Confirm/replay did not yield exactly one Role.',1;
IF (SELECT COUNT(*) FROM security.RoleScreens rs JOIN security.Roles r ON r.Id=rs.RoleId AND r.ApplicationId=@App)<>@BeforeRoleScreens THROW 51145,'RoleScreens changed.',1;
IF (SELECT COUNT(*) FROM security.UserRoles WHERE ApplicationId=@App)<>@BeforeUserRoles THROW 51146,'UserRoles changed.',1;
IF (SELECT COUNT(*) FROM security.ApplicationUsers WHERE ApplicationId=@App)<>@BeforeAppUsers THROW 51147,'ApplicationUsers changed.',1;
IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.RoleRegistrationOperations WHERE OperationId=@Op AND Status='COMMITTED' AND ResultRoleId IS NOT NULL) THROW 51148,'Committed result missing.',1;
ROLLBACK;

DECLARE @CancelCreate UNIQUEIDENTIFIER=NEWID(),@CancelOp UNIQUEIDENTIFIER,@CancelConversation UNIQUEIDENTIFIER,@CancelView UNIQUEIDENTIFIER;
BEGIN TRANSACTION;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='OPEN',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@CreationRequestId=@CancelCreate;
SELECT @CancelOp=OperationId,@CancelConversation=ConversationId,@CancelView=ViewId FROM MARVIRTUAL.RoleRegistrationOperations WHERE CreationRequestId=@CancelCreate AND OperatorUserId=@Actor AND OperatorApplicationId=@Elfaro;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CANCEL',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@CancelOp,@ConversationId=@CancelConversation,@ViewId=@CancelView;
IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.RoleRegistrationOperations WHERE OperationId=@CancelOp AND Status='CANCELLED') THROW 51149,'Cancel did not terminate operation.',1;
ROLLBACK;

DECLARE @DuplicateName NVARCHAR(50)=N'SPEC011QA_DUP_'+LEFT(REPLACE(CONVERT(VARCHAR(36),NEWID()),'-',''),34);
DECLARE @DuplicateCreate UNIQUEIDENTIFIER=NEWID(),@DuplicateOp UNIQUEIDENTIFIER,@DuplicateConversation UNIQUEIDENTIFIER,@DuplicateView UNIQUEIDENTIFIER,@DuplicateCaught BIT=0;
BEGIN TRANSACTION;
INSERT security.Roles(ApplicationId,Name,Description) VALUES(@App,@DuplicateName,NULL);
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='OPEN',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@CreationRequestId=@DuplicateCreate;
SELECT @DuplicateOp=OperationId,@DuplicateConversation=ConversationId,@DuplicateView=ViewId FROM MARVIRTUAL.RoleRegistrationOperations WHERE CreationRequestId=@DuplicateCreate AND OperatorUserId=@Actor AND OperatorApplicationId=@Elfaro;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CAPTURE',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@DuplicateOp,@ConversationId=@DuplicateConversation,@ViewId=@DuplicateView,@ExpectedRevision=1,@Field='APPLICATION',@Value=@AppText;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CAPTURE',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@DuplicateOp,@ConversationId=@DuplicateConversation,@ViewId=@DuplicateView,@ExpectedRevision=2,@Field='NAME',@Value=@DuplicateName;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CAPTURE',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@DuplicateOp,@ConversationId=@DuplicateConversation,@ViewId=@DuplicateView,@ExpectedRevision=3,@Field='DESCRIPTION',@Value=NULL;
BEGIN TRY
    EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CONFIRM',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@DuplicateOp,@ExpectedRevision=4;
END TRY
BEGIN CATCH
    IF ERROR_NUMBER()=51109 SET @DuplicateCaught=1;
    IF XACT_STATE()<>0 ROLLBACK;
END CATCH;
IF @DuplicateCaught=0 THROW 51150,'Duplicate conflict was not mapped to ROLE_ALREADY_EXISTS.',1;
IF EXISTS(SELECT 1 FROM security.Roles WHERE ApplicationId=@App AND Name=@DuplicateName) THROW 51151,'Duplicate test fixture cleanup failed.',1;
PRINT 'SPEC011_SQL_CHECKS=PASS CONFIRM_REPLAY=ONE CANCEL=NO_ROLE ASSIGNMENTS=UNCHANGED DUPLICATE=51109 FIXTURES=ROLLED_BACK';
