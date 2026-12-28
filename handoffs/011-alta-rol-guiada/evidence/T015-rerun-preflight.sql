SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' THROW 51160,'SPEC011 T015 destination mismatch.',1;
DECLARE @App UNIQUEIDENTIFIER='A22F433E-F36B-1410-89C6-007ABD9C3A9B';
DECLARE @Name NVARCHAR(50)=N'SPEC011QA_ROLE_20261212_R2_A';
IF NOT EXISTS(SELECT 1 FROM security.Applications WHERE Id=@App AND IsActive=1) THROW 51161,'T006 application unavailable.',1;
IF EXISTS(SELECT 1 FROM security.Roles WHERE ApplicationId=@App AND Name=@Name) THROW 51162,'T015 rerun fixture name unavailable.',1;
SELECT a.Id AS ApplicationId,a.Name,a.Code,a.IsActive,
       (SELECT COUNT(*) FROM security.Roles r WHERE r.ApplicationId=a.Id AND r.Name=@Name) AS FixtureNameCount,
       (SELECT COUNT(*) FROM security.RoleScreens rs JOIN security.Roles r ON r.Id=rs.RoleId WHERE r.ApplicationId=a.Id) AS RoleScreensBefore,
       (SELECT COUNT(*) FROM security.UserRoles ur WHERE ur.ApplicationId=a.Id) AS UserRolesBefore,
       (SELECT COUNT(*) FROM security.ApplicationUsers au WHERE au.ApplicationId=a.Id) AS ApplicationUsersBefore
FROM security.Applications a WHERE a.Id=@App;
