SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' THROW 51200,'SPEC011 T016 destination mismatch.',1;
DECLARE @App UNIQUEIDENTIFIER='A22F433E-F36B-1410-89C6-007ABD9C3A9B';
DECLARE @Name NVARCHAR(50)=N'SPEC011QA_T016_20261212_X';
IF NOT EXISTS(SELECT 1 FROM security.Applications WHERE Id=@App AND IsActive=1 AND Name=N'11' AND Code=N'1111') THROW 51201,'T016 application unavailable.',1;
IF EXISTS(SELECT 1 FROM security.Roles WHERE ApplicationId=@App AND Name=@Name) THROW 51202,'T016 fixture name unavailable.',1;
IF EXISTS(SELECT 1 FROM MARVIRTUAL.RoleRegistrationOperations WHERE Name=@Name) THROW 51203,'T016 operation fixture exists.',1;
SELECT N'T016_PREFLIGHT_PASS' AS Result,CONVERT(INT,0) AS FixtureRoleCount,
 (SELECT COUNT(*) FROM security.RoleScreens rs JOIN security.Roles r ON r.Id=rs.RoleId WHERE r.ApplicationId=@App) AS RoleScreensBefore,
 (SELECT COUNT(*) FROM security.UserRoles WHERE ApplicationId=@App) AS UserRolesBefore,
 (SELECT COUNT(*) FROM security.ApplicationUsers WHERE ApplicationId=@App) AS ApplicationUsersBefore;
