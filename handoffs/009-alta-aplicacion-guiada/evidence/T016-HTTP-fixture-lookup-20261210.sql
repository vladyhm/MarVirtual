SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev'
BEGIN SELECT 'T016_LOOKUP_BLOCKED|DB_CONTEXT'; RETURN; END;
IF HAS_PERMS_BY_NAME(N'MARVIRTUAL.Chat_GuidedConversationLifecycle',N'OBJECT',N'EXECUTE')<>1
BEGIN SELECT 'T016_LOOKUP_BLOCKED|LIFECYCLE_PERMISSION'; RETURN; END;
DECLARE @ActorUserId UNIQUEIDENTIFIER,@ActorApplicationId UNIQUEIDENTIFIER;
SELECT @ActorUserId=u.Id FROM security.Users u JOIN security.ApplicationUsers au ON au.UserId=u.Id JOIN security.Applications a ON a.Id=au.ApplicationId
WHERE u.UserName=N'$(QaUserName)' AND a.Code=N'ELFARO' AND au.IsActive=1;
SELECT @ActorApplicationId=Id FROM security.Applications WHERE Code=N'ELFARO' AND IsActive=1;
IF @ActorUserId IS NULL OR @ActorApplicationId IS NULL BEGIN SELECT 'T016_LOOKUP_BLOCKED|ACTOR_NOT_FOUND'; RETURN; END;
BEGIN TRY EXEC MARVIRTUAL.Chat_AssertFaroAdmin @ActorUserId,@ActorApplicationId; END TRY BEGIN CATCH SELECT 'T016_LOOKUP_BLOCKED|ACTOR_GATE'; RETURN; END CATCH;
DECLARE @Candidate TABLE(ConversationId UNIQUEIDENTIFIER,ViewId UNIQUEIDENTIFIER,OperationId UNIQUEIDENTIFIER,MessageCount INT,AppExists BIT);
INSERT @Candidate
SELECT c.ConversationId,v.ViewId,o.OperationId,(SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages m WHERE m.ConversationId=c.ConversationId),
       CASE WHEN EXISTS(SELECT 1 FROM security.Applications a WHERE a.Code=o.Code) THEN 1 ELSE 0 END
FROM MARVIRTUAL.ChatConversations c
JOIN MARVIRTUAL.GuidedConversationLifecycle l ON l.ConversationId=c.ConversationId
JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ConversationId=c.ConversationId
JOIN MARVIRTUAL.ApplicationRegistrationOperations o ON o.ViewId=v.ViewId
WHERE c.OwnerUserId=@ActorUserId AND c.OwnerApplicationId=@ActorApplicationId
  AND l.OperatorUserId=@ActorUserId AND l.OperatorApplicationId=@ActorApplicationId
  AND l.FlowKind='APPLICATION_REGISTRATION' AND l.State='EXPIRED' AND o.State='EXPIRED'
  AND o.Name LIKE N'SPEC009 T016 HTTP %' AND o.Code LIKE N'S9T016HTTP%'
  AND LEN(o.Name)=LEN(N'SPEC009 T016 HTTP ')+36 AND LEN(o.Code)=LEN(N'S9T016HTTP')+32
  AND REPLACE(SUBSTRING(o.Name,LEN(N'SPEC009 T016 HTTP ')+1,36),N'-',N'')=SUBSTRING(o.Code,LEN(N'S9T016HTTP')+1,32);
SELECT 'T016_CANDIDATES|'+CONVERT(VARCHAR(10),COUNT(*)) FROM @Candidate;
SELECT 'T016_CANDIDATE|'+CONVERT(VARCHAR(36),ConversationId)+'|'+CONVERT(VARCHAR(36),ViewId)+'|'+CONVERT(VARCHAR(36),OperationId)+'|'+CONVERT(VARCHAR(10),MessageCount)+'|'+CONVERT(VARCHAR(1),AppExists) FROM @Candidate;
