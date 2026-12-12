-- PREVIEW: solo agregados. No contiene INSERT/UPDATE/DELETE ni llama SP.
SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR SUSER_SNAME()<>N'marvirtual_dev' OR USER_NAME()<>N'marvirtual_dev'
    THROW 51790,'SPEC007_PREVIEW_DESTINATION_MISMATCH',1;
SELECT
 (SELECT COUNT(*) FROM security.Users u WHERE u.UserName=@Lookup) AS UserNameMatches,
 (SELECT COUNT(*) FROM security.Users u WHERE u.UserName=@Lookup AND u.IsActive=1
    AND u.IsDeleted=0 AND u.IsBlocked=0 AND u.EmailActivated=1 AND u.SalesActivationStatus=1) AS ReadyAccountStates,
 (SELECT COUNT(*) FROM security.Applications a WHERE a.Code=N'ELFARO' AND a.IsActive=1) AS ActiveApplicationMatches,
 (SELECT COUNT(*) FROM security.Users u JOIN security.ApplicationUsers au ON au.UserId=u.Id
  JOIN security.Applications a ON a.Id=au.ApplicationId WHERE u.UserName=@Lookup AND a.Code=N'ELFARO') AS ExistingMemberships,
 (SELECT COUNT(*) FROM security.Users u JOIN security.UserRoles ur ON ur.UserId=u.Id
  JOIN security.Applications a ON a.Id=ur.ApplicationId WHERE u.UserName=@Lookup AND a.Code=N'ELFARO') AS ExistingApplicationRoleLinks,
 CAST(HAS_PERMS_BY_NAME(N'security.ApplicationUsers',N'OBJECT',N'INSERT') AS int) AS CurrentPrincipalCanInsertMembership,
 CAST(HAS_PERMS_BY_NAME(N'security.ApplicationUsers',N'OBJECT',N'DELETE') AS int) AS CurrentPrincipalCanDeleteMembership;
