SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' THROW 51240,'T018 recovery preflight destination mismatch.',1;
DECLARE @Actor UNIQUEIDENTIFIER=(SELECT Id FROM security.Users WHERE Email=N'vladyhm@gmail.com');
IF EXISTS(SELECT 1 FROM security.Roles WHERE Name LIKE N'SPEC011QA_%' AND Id>=1000000) THROW 51241,'T018 recovery saw unrelated broad role fixture; inspect before continuing.',1;
IF EXISTS(SELECT 1 FROM MARVIRTUAL.RoleRegistrationOperations WHERE OperatorUserId=@Actor AND CreatedAtUtc>=DATEADD(MINUTE,-10,SYSUTCDATETIME()) AND Name LIKE N'SPEC011QA_%') THROW 51242,'T018 prior partial operation needs exact reconciliation.',1;
SELECT N'T018_RECOVERY_PREFLIGHT_PASS' AS Result;
