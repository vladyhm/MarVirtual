SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' THROW 51160,'SPEC011 T019 destination mismatch.',1;
DECLARE @App UNIQUEIDENTIFIER='A22F433E-F36B-1410-89C6-007ABD9C3A9B';
DECLARE @Name NVARCHAR(50)=N'SPEC011QA_ROLE_20261212_R3_LOST';
IF NOT EXISTS(SELECT 1 FROM security.Applications WHERE Id=@App AND IsActive=1) THROW 51161,'T019 application unavailable.',1;
IF EXISTS(SELECT 1 FROM security.Roles WHERE ApplicationId=@App AND Name=@Name) THROW 51162,'T019 fixture name unavailable.',1;
SELECT N'T019_PREFLIGHT_PASS' AS Result,a.Name,a.Code,a.IsActive,
       (SELECT COUNT(*) FROM security.Roles r WHERE r.ApplicationId=a.Id AND r.Name=@Name) AS ExactNameCount
FROM security.Applications a WHERE a.Id=@App;
