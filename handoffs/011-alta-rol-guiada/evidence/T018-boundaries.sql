SET NOCOUNT ON;
SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' THROW 51220,'T018 destination mismatch.',1;
DECLARE @Actor UNIQUEIDENTIFIER,@Elfaro UNIQUEIDENTIFIER;
DECLARE @App UNIQUEIDENTIFIER='A22F433E-F36B-1410-89C6-007ABD9C3A9B',@OtherApp UNIQUEIDENTIFIER;
SELECT TOP(1) @Elfaro=a.Id,@Actor=u.Id FROM security.Applications a
JOIN security.ApplicationUsers au ON au.ApplicationId=a.Id AND au.IsActive=1
JOIN security.Users u ON u.Id=au.UserId
JOIN security.UserRoles ur ON ur.ApplicationId=a.Id AND ur.UserId=u.Id
JOIN security.Roles r ON r.ApplicationId=a.Id AND r.Id=ur.RoleId
WHERE a.Code=N'ELFARO' AND a.IsActive=1 AND r.Name=N'FARO_ADMIN' AND u.IsActive=1 AND u.IsDeleted=0 AND u.IsBlocked=0 AND u.EmailActivated=1 AND u.SalesActivationStatus=1;
SELECT TOP(1) @OtherApp=Id FROM security.Applications WHERE IsActive=1 AND Id<>@App ORDER BY Code;
IF @Actor IS NULL OR @Elfaro IS NULL OR @OtherApp IS NULL THROW 51221,'T018 active scope fixture unavailable.',1;
IF NOT EXISTS(SELECT 1 FROM security.Applications WHERE Id=@App AND IsActive=1) THROW 51222,'T018 primary application unavailable.',1;
DECLARE @OtherAppText NVARCHAR(36)=CONVERT(NVARCHAR(36),@OtherApp);
DECLARE @Name NVARCHAR(50)=N'SPEC011QA_'+REPLACE(CONVERT(NVARCHAR(36),NEWID()),N'-',N'')+REPLICATE(N'X',8);
DECLARE @Description NVARCHAR(200)=REPLICATE(N'D',200),@AppText NVARCHAR(36)=CONVERT(NVARCHAR(36),@App),@LongName NVARCHAR(51)=REPLICATE(N'L',51),@LongDescription NVARCHAR(201)=REPLICATE(N'D',201);
DECLARE @Create UNIQUEIDENTIFIER=NEWID(),@Op UNIQUEIDENTIFIER,@Conversation UNIQUEIDENTIFIER,@View UNIQUEIDENTIFIER,@Role INT;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='OPEN',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@CreationRequestId=@Create;
SELECT @Op=OperationId,@Conversation=ConversationId,@View=ViewId FROM MARVIRTUAL.RoleRegistrationOperations WHERE CreationRequestId=@Create AND OperatorUserId=@Actor AND OperatorApplicationId=@Elfaro;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CAPTURE',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@Op,@ConversationId=@Conversation,@ViewId=@View,@ExpectedRevision=1,@Field='APPLICATION',@Value=@AppText;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CAPTURE',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@Op,@ConversationId=@Conversation,@ViewId=@View,@ExpectedRevision=2,@Field='NAME',@Value=@Name;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CAPTURE',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@Op,@ConversationId=@Conversation,@ViewId=@View,@ExpectedRevision=3,@Field='DESCRIPTION',@Value=@Description;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CONFIRM',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@Op,@ExpectedRevision=4;
SELECT @Role=ResultRoleId FROM MARVIRTUAL.RoleRegistrationOperations WHERE OperationId=@Op;
IF LEN(@Name)<>50 OR LEN(@Description)<>200 OR @Role IS NULL OR NOT EXISTS(SELECT 1 FROM security.Roles WHERE Id=@Role AND ApplicationId=@App AND Name=@Name AND Description=@Description) THROW 51223,'T018 maximum valid lengths failed.',1;

DECLARE @OtherCreate UNIQUEIDENTIFIER=NEWID(),@OtherOp UNIQUEIDENTIFIER,@OtherConversation UNIQUEIDENTIFIER,@OtherView UNIQUEIDENTIFIER,@OtherRole INT;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='OPEN',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@CreationRequestId=@OtherCreate;
SELECT @OtherOp=OperationId,@OtherConversation=ConversationId,@OtherView=ViewId FROM MARVIRTUAL.RoleRegistrationOperations WHERE CreationRequestId=@OtherCreate AND OperatorUserId=@Actor AND OperatorApplicationId=@Elfaro;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CAPTURE',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@OtherOp,@ConversationId=@OtherConversation,@ViewId=@OtherView,@ExpectedRevision=1,@Field='APPLICATION',@Value=@OtherAppText;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CAPTURE',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@OtherOp,@ConversationId=@OtherConversation,@ViewId=@OtherView,@ExpectedRevision=2,@Field='NAME',@Value=@Name;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CAPTURE',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@OtherOp,@ConversationId=@OtherConversation,@ViewId=@OtherView,@ExpectedRevision=3,@Field='DESCRIPTION',@Value=NULL;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CONFIRM',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@OtherOp,@ExpectedRevision=4;
SELECT @OtherRole=ResultRoleId FROM MARVIRTUAL.RoleRegistrationOperations WHERE OperationId=@OtherOp;
IF @OtherRole IS NULL OR NOT EXISTS(SELECT 1 FROM security.Roles WHERE Id=@OtherRole AND ApplicationId=@OtherApp AND Name=@Name AND Description IS NULL) THROW 51224,'T018 same name across applications failed.',1;

DECLARE @BlankCreate UNIQUEIDENTIFIER=NEWID(),@BlankOp UNIQUEIDENTIFIER,@BlankConversation UNIQUEIDENTIFIER,@BlankView UNIQUEIDENTIFIER,@CaughtBlank BIT=0;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='OPEN',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@CreationRequestId=@BlankCreate;
SELECT @BlankOp=OperationId,@BlankConversation=ConversationId,@BlankView=ViewId FROM MARVIRTUAL.RoleRegistrationOperations WHERE CreationRequestId=@BlankCreate AND OperatorUserId=@Actor AND OperatorApplicationId=@Elfaro;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CAPTURE',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@BlankOp,@ConversationId=@BlankConversation,@ViewId=@BlankView,@ExpectedRevision=1,@Field='APPLICATION',@Value=@AppText;
BEGIN TRY EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CAPTURE',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@BlankOp,@ConversationId=@BlankConversation,@ViewId=@BlankView,@ExpectedRevision=2,@Field='NAME',@Value=N'   '; END TRY
BEGIN CATCH IF ERROR_NUMBER()=51101 SET @CaughtBlank=1; END CATCH;
IF @CaughtBlank=0 THROW 51225,'T018 blank name was not rejected.',1;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CANCEL',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@BlankOp,@ConversationId=@BlankConversation,@ViewId=@BlankView;

DECLARE @LongCreate UNIQUEIDENTIFIER=NEWID(),@LongOp UNIQUEIDENTIFIER,@LongConversation UNIQUEIDENTIFIER,@LongView UNIQUEIDENTIFIER,@CaughtLong BIT=0;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='OPEN',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@CreationRequestId=@LongCreate;
SELECT @LongOp=OperationId,@LongConversation=ConversationId,@LongView=ViewId FROM MARVIRTUAL.RoleRegistrationOperations WHERE CreationRequestId=@LongCreate AND OperatorUserId=@Actor AND OperatorApplicationId=@Elfaro;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CAPTURE',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@LongOp,@ConversationId=@LongConversation,@ViewId=@LongView,@ExpectedRevision=1,@Field='APPLICATION',@Value=@AppText;
BEGIN TRY EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CAPTURE',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@LongOp,@ConversationId=@LongConversation,@ViewId=@LongView,@ExpectedRevision=2,@Field='NAME',@Value=@LongName; END TRY
BEGIN CATCH IF ERROR_NUMBER()=51102 SET @CaughtLong=1; END CATCH;
IF @CaughtLong=0 THROW 51226,'T018 51-character name was not rejected.',1;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CANCEL',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@LongOp,@ConversationId=@LongConversation,@ViewId=@LongView;

DECLARE @DescCreate UNIQUEIDENTIFIER=NEWID(),@DescOp UNIQUEIDENTIFIER,@DescConversation UNIQUEIDENTIFIER,@DescView UNIQUEIDENTIFIER,@CaughtDesc BIT=0;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='OPEN',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@CreationRequestId=@DescCreate;
SELECT @DescOp=OperationId,@DescConversation=ConversationId,@DescView=ViewId FROM MARVIRTUAL.RoleRegistrationOperations WHERE CreationRequestId=@DescCreate AND OperatorUserId=@Actor AND OperatorApplicationId=@Elfaro;
DECLARE @DescName NVARCHAR(50)=N'SPEC011QA_DESC_'+REPLACE(CONVERT(NVARCHAR(36),NEWID()),N'-',N'');
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CAPTURE',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@DescOp,@ConversationId=@DescConversation,@ViewId=@DescView,@ExpectedRevision=1,@Field='APPLICATION',@Value=@AppText;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CAPTURE',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@DescOp,@ConversationId=@DescConversation,@ViewId=@DescView,@ExpectedRevision=2,@Field='NAME',@Value=@DescName;
DECLARE @AfterName INT=(SELECT Revision FROM MARVIRTUAL.RoleRegistrationOperations WHERE OperationId=@DescOp);
BEGIN TRY EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CAPTURE',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@DescOp,@ConversationId=@DescConversation,@ViewId=@DescView,@ExpectedRevision=@AfterName,@Field='DESCRIPTION',@Value=@LongDescription; END TRY
BEGIN CATCH IF ERROR_NUMBER()=51102 SET @CaughtDesc=1; END CATCH;
IF @CaughtDesc=0 THROW 51227,'T018 201-character description was not rejected.',1;
EXEC MARVIRTUAL.Chat_RoleRegistration @Action='CANCEL',@OperatorUserId=@Actor,@OperatorApplicationId=@Elfaro,@OperationId=@DescOp,@ConversationId=@DescConversation,@ViewId=@DescView;

IF EXISTS(SELECT 1 FROM security.RoleScreens WHERE RoleId IN(@Role,@OtherRole)) OR EXISTS(SELECT 1 FROM security.UserRoles WHERE RoleId IN(@Role,@OtherRole)) THROW 51228,'T018 created access assignments.',1;
IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.RoleRegistrationOperations WHERE OperationId IN(@BlankOp,@LongOp,@DescOp) AND Status='CANCELLED') THROW 51229,'T018 invalid fixtures were not cancelled.',1;
BEGIN TRANSACTION;
DELETE FROM MARVIRTUAL.RoleRegistrationOperations WHERE OperationId IN(@Op,@OtherOp,@BlankOp,@LongOp,@DescOp);
IF @@ROWCOUNT<>5 THROW 51230,'T018 operation cleanup mismatch.',1;
DELETE FROM security.Roles WHERE Id IN(@Role,@OtherRole);
IF @@ROWCOUNT<>2 THROW 51231,'T018 role cleanup mismatch.',1;
IF EXISTS(SELECT 1 FROM security.Roles WHERE Id IN(@Role,@OtherRole)) OR EXISTS(SELECT 1 FROM MARVIRTUAL.RoleRegistrationOperations WHERE OperationId IN(@Op,@OtherOp,@BlankOp,@LongOp,@DescOp)) THROW 51232,'T018 cleanup verification failed.',1;
COMMIT;
SELECT N'T018_PASS' AS Result,N'Name50/Description200 accepted; Name0/Name51/Description201 rejected; same name in separate active applications accepted; cleanup exact.' AS Summary;

