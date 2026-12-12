SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR SUSER_SNAME()<>N'marvirtual_dev'
BEGIN SELECT 'T025_LOOKUP|BLOCKED|DB_CONTEXT'; RETURN; END;
IF HAS_PERMS_BY_NAME(N'security.Users',N'OBJECT',N'SELECT')<>1
 OR HAS_PERMS_BY_NAME(N'security.ApplicationUsers',N'OBJECT',N'SELECT')<>1
 OR HAS_PERMS_BY_NAME(N'security.Applications',N'OBJECT',N'SELECT')<>1
 OR HAS_PERMS_BY_NAME(N'security.Applications',N'OBJECT',N'DELETE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.GuidedConversationLifecycle',N'OBJECT',N'SELECT')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.GuidedConversationLifecycle',N'OBJECT',N'DELETE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.GuidedConversationCancellations',N'OBJECT',N'SELECT')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.GuidedConversationCancellations',N'OBJECT',N'DELETE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatConversations',N'OBJECT',N'SELECT')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatConversations',N'OBJECT',N'DELETE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatMessages',N'OBJECT',N'SELECT')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatMessages',N'OBJECT',N'DELETE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ApplicationRegistrationViews',N'OBJECT',N'SELECT')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ApplicationRegistrationViews',N'OBJECT',N'DELETE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ApplicationRegistrationOperations',N'OBJECT',N'SELECT')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ApplicationRegistrationOperations',N'OBJECT',N'DELETE')<>1
 OR HAS_PERMS_BY_NAME(N'MARVIRTUAL.ChatConversationContext',N'OBJECT',N'DELETE')<>1
BEGIN SELECT 'T025_LOOKUP|BLOCKED|PERMISSIONS'; RETURN; END;
SELECT 'T025_PREFLIGHT|PASS|'+DB_NAME()+'|'+USER_NAME()+'|'+SUSER_SNAME();
DECLARE @Actor UNIQUEIDENTIFIER,@App UNIQUEIDENTIFIER;
SELECT @Actor=u.Id FROM security.Users u JOIN security.ApplicationUsers au ON au.UserId=u.Id
  WHERE u.UserName=N'$(QaUserName)' AND au.IsActive=1
  AND EXISTS(SELECT 1 FROM security.Applications a WHERE a.Id=au.ApplicationId AND a.Code=N'ELFARO' AND a.IsActive=1);
SELECT @App=Id FROM security.Applications WHERE Code=N'ELFARO' AND IsActive=1;
IF @Actor IS NULL OR @App IS NULL BEGIN SELECT 'T025_LOOKUP|BLOCKED|QA_ACTOR_NOT_FOUND'; RETURN; END;
DECLARE @RunFromUtc DATETIME2(7)=CONVERT(DATETIME2(7),'2026-12-10T19:20:00.0000000'),
  @RunToUtc DATETIME2(7)=CONVERT(DATETIME2(7),'2026-12-10T19:40:00.0000000');
SELECT 'T025_PREFIX_APPLICATIONS|'+CONVERT(VARCHAR(10),COUNT_BIG(*))
  FROM security.Applications WHERE Code LIKE N'S9T025%' AND Name LIKE N'SPEC009_T025_concurrent_%'
    AND CreatedAt>=@RunFromUtc AND CreatedAt<@RunToUtc;
DECLARE @Candidates TABLE(
  ActorId UNIQUEIDENTIFIER, ActorApplicationId UNIQUEIDENTIFIER,
  ApplicationId UNIQUEIDENTIFIER, AppCode NVARCHAR(50), AppName NVARCHAR(100),
  OperationId UNIQUEIDENTIFIER, ViewId UNIQUEIDENTIFIER, ConversationId UNIQUEIDENTIFIER,
  CreationRequestId UNIQUEIDENTIFIER, MarkerState VARCHAR(16), OperationState VARCHAR(16),
  OwnerMatches INT, ViewMatches INT, OperationMatches INT, LifecycleMatches INT,
  MessageCount INT, ExpectedTitleMatches INT, CancellationRows INT
);
INSERT @Candidates
SELECT @Actor,@App,a.Id,a.Code,a.Name,o.OperationId,v.ViewId,l.ConversationId,l.CreationRequestId,l.State,o.State,
  (SELECT COUNT(*) FROM MARVIRTUAL.ChatConversations c WHERE c.ConversationId=l.ConversationId AND c.OwnerUserId=@Actor AND c.OwnerApplicationId=@App),
  (SELECT COUNT(*) FROM MARVIRTUAL.ApplicationRegistrationViews v2 WHERE v2.ViewId=v.ViewId AND v2.ConversationId=l.ConversationId AND v2.OperatorUserId=@Actor AND v2.OperatorApplicationId=@App),
  (SELECT COUNT(*) FROM MARVIRTUAL.ApplicationRegistrationOperations o2 WHERE o2.OperationId=o.OperationId AND o2.ViewId=v.ViewId AND o2.Code=a.Code AND o2.Name=a.Name AND o2.ResultApplicationId=a.Id),
  (SELECT COUNT(*) FROM MARVIRTUAL.GuidedConversationLifecycle l2 WHERE l2.ConversationId=l.ConversationId AND l2.OperatorUserId=@Actor AND l2.OperatorApplicationId=@App AND l2.FlowKind='APPLICATION_REGISTRATION' AND l2.CreationRequestId=l.CreationRequestId AND l2.State='COMMITTED'),
  (SELECT COUNT(*) FROM MARVIRTUAL.ChatMessages m WHERE m.ConversationId=l.ConversationId),
  (SELECT COUNT(*) FROM MARVIRTUAL.ChatConversations c WHERE c.ConversationId=l.ConversationId AND c.OwnerUserId=@Actor AND c.OwnerApplicationId=@App AND c.Title=N'Dar de alta una aplicación'),
  (SELECT COUNT(*) FROM MARVIRTUAL.GuidedConversationCancellations x WHERE x.ConversationId=l.ConversationId AND x.OperatorUserId=@Actor AND x.OperatorApplicationId=@App)
FROM security.Applications a
JOIN MARVIRTUAL.ApplicationRegistrationOperations o ON o.ResultApplicationId=a.Id AND o.Code=a.Code AND o.Name=a.Name
JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ViewId=o.ViewId
JOIN MARVIRTUAL.GuidedConversationLifecycle l ON l.ConversationId=v.ConversationId
WHERE a.Code LIKE N'S9T025%' AND a.Name LIKE N'SPEC009_T025_concurrent_%' AND a.CreatedAt>=@RunFromUtc AND a.CreatedAt<@RunToUtc
  AND o.State='COMMITTED' AND v.OperatorUserId=@Actor AND v.OperatorApplicationId=@App
  AND l.OperatorUserId=@Actor AND l.OperatorApplicationId=@App AND l.FlowKind='APPLICATION_REGISTRATION' AND l.State='COMMITTED';
SELECT 'T025_CANDIDATES|'+CONVERT(VARCHAR(10),COUNT(*)) FROM @Candidates;
SELECT 'T025_OWNED_COMMITTED|'+CONVERT(VARCHAR(36),ActorId)+'|'+CONVERT(VARCHAR(36),ActorApplicationId)+'|'
  +CONVERT(VARCHAR(36),ApplicationId)+'|'+AppCode+'|'+AppName+'|'
  +CONVERT(VARCHAR(36),OperationId)+'|'+CONVERT(VARCHAR(36),ViewId)+'|'+CONVERT(VARCHAR(36),ConversationId)+'|'
  +CONVERT(VARCHAR(36),CreationRequestId)+'|'+MarkerState+'|'+OperationState+'|'
  +CONVERT(VARCHAR(10),OwnerMatches)+'|'+CONVERT(VARCHAR(10),ViewMatches)+'|'+CONVERT(VARCHAR(10),OperationMatches)+'|'
  +CONVERT(VARCHAR(10),LifecycleMatches)+'|'+CONVERT(VARCHAR(10),MessageCount)+'|'
  +CONVERT(VARCHAR(10),ExpectedTitleMatches)+'|'+CONVERT(VARCHAR(10),CancellationRows)
FROM @Candidates;
