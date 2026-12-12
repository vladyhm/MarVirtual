SET NOCOUNT ON;
DECLARE @OpenStartUtc datetime2(7) = CONVERT(datetime2(7), '2026-12-11T15:18:40.3524087');
DECLARE @OpenEndUtc datetime2(7) = CONVERT(datetime2(7), '2026-12-11T15:22:40.3524087');
DECLARE @AChatUserId uniqueidentifier = (SELECT Id FROM security.Users WHERE Email=N'vladyhm@gmail.com');
DECLARE @ElfaroSessionApplicationId uniqueidentifier = (SELECT Id FROM security.Applications WHERE Code=N'ELFARO');
IF @AChatUserId IS NULL OR @ElfaroSessionApplicationId IS NULL
    THROW 51920, 'Recovery candidate identity/context is not unique or absent.', 1;
WITH Candidate AS
(
    SELECT OperationId, CreationRequestId, ConversationId, ViewId, Status, CurrentStep, Revision
    FROM MARVIRTUAL.ScreenRegistrationOperations
    WHERE UserId=@AChatUserId AND SessionApplicationId=@ElfaroSessionApplicationId
      AND Status IN ('PENDING','CANCELLED') AND CurrentStep='APPLICATION'
      AND TargetApplicationId IS NULL AND Code IS NULL AND Route IS NULL
      AND Title IS NULL AND SortOrder IS NULL AND ResultScreenId IS NULL
      AND Revision=1 AND CreatedAtUtc>=@OpenStartUtc AND CreatedAtUtc<@OpenEndUtc
)
SELECT COUNT_BIG(*) AS CandidateCount,
  CASE WHEN COUNT_BIG(*)=1 THEN MAX(CONVERT(varchar(36),OperationId)) ELSE '' END AS OperationId,
  CASE WHEN COUNT_BIG(*)=1 THEN MAX(CONVERT(varchar(36),CreationRequestId)) ELSE '' END AS CreationRequestId,
  CASE WHEN COUNT_BIG(*)=1 THEN MAX(CONVERT(varchar(36),ConversationId)) ELSE '' END AS ConversationId,
  CASE WHEN COUNT_BIG(*)=1 THEN MAX(CONVERT(varchar(36),ViewId)) ELSE '' END AS ViewId,
  CASE WHEN COUNT_BIG(*)=1 THEN MAX(Status) ELSE '' END AS Status,
  CASE WHEN COUNT_BIG(*)=1 THEN MAX(CurrentStep) ELSE '' END AS CurrentStep,
  CASE WHEN COUNT_BIG(*)=1 THEN MAX(CONVERT(varchar(12),Revision)) ELSE '' END AS Revision
FROM Candidate;
