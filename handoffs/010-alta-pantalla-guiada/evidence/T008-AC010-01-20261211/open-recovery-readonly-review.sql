/*
SPEC010 T008 — propuesta para revisión, NO EJECUTAR en este despacho.
Read-only; requiere preflight SQL de la ejecución futura.
Ventana exploratoria autorizada PO: 2026-12-11 15:18:40.3524087Z inclusive
a 2026-12-11 15:22:40.3524087Z exclusive. La consulta solo devuelve cantidad
y prefijos/sufijos saneados de cuatro IDs.
*/
SET NOCOUNT ON;

DECLARE @OpenStartUtc datetime2(7) = CONVERT(datetime2(7), '2026-12-11T15:18:40.3524087');
DECLARE @OpenEndUtc datetime2(7) = CONVERT(datetime2(7), '2026-12-11T15:22:40.3524087');

DECLARE @AChatUserId uniqueidentifier =
(
    SELECT Id FROM security.Users WHERE Email = N'vladyhm@gmail.com'
);
DECLARE @ElfaroSessionApplicationId uniqueidentifier =
(
    SELECT Id FROM security.Applications WHERE Code = N'ELFARO'
);

IF @AChatUserId IS NULL OR @ElfaroSessionApplicationId IS NULL
    THROW 51920, 'Recovery candidate identity/context is not unique or absent.', 1;

WITH Candidate AS
(
    SELECT OperationId, CreationRequestId, ConversationId, ViewId
    FROM MARVIRTUAL.ScreenRegistrationOperations
    WHERE UserId = @AChatUserId
      AND SessionApplicationId = @ElfaroSessionApplicationId
      AND Status = 'PENDING'
      AND CurrentStep = 'APPLICATION'
      AND TargetApplicationId IS NULL
      AND Code IS NULL AND Route IS NULL
      AND Title IS NULL AND SortOrder IS NULL
      AND ResultScreenId IS NULL
      AND Revision = 1
      AND CreatedAtUtc >= @OpenStartUtc
      AND CreatedAtUtc <  @OpenEndUtc
)
SELECT
    COUNT_BIG(*) AS CandidateCount,
    CASE WHEN COUNT_BIG(*) = 1 THEN MAX(CONCAT(LEFT(CONVERT(varchar(36), OperationId), 8), N'…', RIGHT(CONVERT(varchar(36), OperationId), 4))) END AS OperationIdSanitized,
    CASE WHEN COUNT_BIG(*) = 1 THEN MAX(CONCAT(LEFT(CONVERT(varchar(36), CreationRequestId), 8), N'…', RIGHT(CONVERT(varchar(36), CreationRequestId), 4))) END AS CreationRequestIdSanitized,
    CASE WHEN COUNT_BIG(*) = 1 THEN MAX(CONCAT(LEFT(CONVERT(varchar(36), ConversationId), 8), N'…', RIGHT(CONVERT(varchar(36), ConversationId), 4))) END AS ConversationIdSanitized,
    CASE WHEN COUNT_BIG(*) = 1 THEN MAX(CONCAT(LEFT(CONVERT(varchar(36), ViewId), 8), N'…', RIGHT(CONVERT(varchar(36), ViewId), 4))) END AS ViewIdSanitized
FROM Candidate;
