SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' THROW 51280,'T018 reconcile destination mismatch.',1;
SELECT N'OP|' + CONVERT(NVARCHAR(36),o.OperationId) + N'|' + o.Status + N'|' + COALESCE(CONVERT(NVARCHAR(20),o.ResultRoleId),N'NULL') + N'|' + o.Name
FROM MARVIRTUAL.RoleRegistrationOperations o
JOIN security.Users u ON u.Id=o.OperatorUserId
JOIN security.Applications a ON a.Id=o.OperatorApplicationId
WHERE u.Email=N'vladyhm@gmail.com' AND a.Code=N'ELFARO' AND o.CreatedAtUtc>=CONVERT(DATETIME2,N'2026-12-12T18:15:00') AND o.Name LIKE N'SPEC011QA_RACE_%';
SELECT N'ROLE|' + CONVERT(NVARCHAR(20),r.Id) + N'|' + r.Name
FROM security.Roles r WHERE r.ApplicationId='A22F433E-F36B-1410-89C6-007ABD9C3A9B' AND r.Name LIKE N'SPEC011QA_RACE_%';
