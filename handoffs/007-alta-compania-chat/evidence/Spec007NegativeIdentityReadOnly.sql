-- Diagnóstico limitado a agregados, no devuelve identificadores o datos personales.
-- @Lookup se suministra parametrizado en memoria desde la entrada A-SIN-CHAT.
SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR SUSER_SNAME()<>N'marvirtual_dev' OR USER_NAME()<>N'marvirtual_dev'
    THROW 51790,'SPEC007_DIAGNOSTIC_DESTINATION_MISMATCH',1;

SELECT
 (SELECT COUNT(*) FROM security.Applications a WHERE a.Code=N'ELFARO') AS ApplicationMatches,
 (SELECT COUNT(*) FROM security.Applications a WHERE a.Code=N'ELFARO' AND a.IsActive=1) AS ActiveApplicationMatches,
 (SELECT COUNT(*) FROM security.Users u WHERE u.UserName=@Lookup) AS UserNameMatches,
 (SELECT COUNT(*) FROM security.Users u WHERE u.Email=@Lookup) AS EmailMatches,
 (SELECT COUNT(*) FROM security.Users u WHERE u.UserName=@Lookup AND u.IsActive=1) AS ActiveUserNameMatches,
 (SELECT COUNT(*) FROM security.Users u WHERE u.UserName=@Lookup AND u.IsDeleted=1) AS DeletedUserNameMatches,
 (SELECT COUNT(*) FROM security.Users u WHERE u.UserName=@Lookup AND u.IsBlocked=1) AS BlockedUserNameMatches,
 (SELECT COUNT(*) FROM security.Users u WHERE u.UserName=@Lookup AND u.EmailActivated=1) AS EmailActivatedUserNameMatches,
 (SELECT COUNT(*) FROM security.Users u WHERE u.UserName=@Lookup AND u.SalesActivationStatus=1) AS ApprovedUserNameMatches,
 (SELECT COUNT(*) FROM security.Users u WHERE u.UserName=@Lookup AND u.SalesActivationStatus IS NULL) AS UnverifiedUserNameMatches,
 (SELECT COUNT(*) FROM security.Users u JOIN security.ApplicationUsers au ON au.UserId=u.Id
  JOIN security.Applications a ON a.Id=au.ApplicationId WHERE u.UserName=@Lookup AND a.Code=N'ELFARO') AS ApplicationMemberships,
 (SELECT COUNT(*) FROM security.Users u JOIN security.ApplicationUsers au ON au.UserId=u.Id
  JOIN security.Applications a ON a.Id=au.ApplicationId WHERE u.UserName=@Lookup AND a.Code=N'ELFARO' AND au.IsActive=1) AS ActiveApplicationMemberships,
 (SELECT COUNT(*) FROM security.Users u JOIN security.ApplicationUsers au ON au.UserId=u.Id
  JOIN security.Applications a ON a.Id=au.ApplicationId WHERE u.UserName=@Lookup AND a.Code=N'ELFARO' AND au.IsActive=0) AS InactiveApplicationMemberships,
 (SELECT COUNT(*) FROM security.Users u JOIN security.UserRoles ur ON ur.UserId=u.Id
  JOIN security.Roles r ON r.Id=ur.RoleId AND r.ApplicationId=ur.ApplicationId
  JOIN security.Applications a ON a.Id=ur.ApplicationId WHERE u.UserName=@Lookup AND a.Code=N'ELFARO' AND r.Name=N'FARO_ADMIN') AS ChatRoleLinks,
 (SELECT COUNT(*) FROM security.Users u JOIN security.UserRoles ur ON ur.UserId=u.Id
  JOIN security.Roles r ON r.Id=ur.RoleId AND r.ApplicationId=ur.ApplicationId
  JOIN security.Applications a ON a.Id=ur.ApplicationId WHERE u.UserName=@Lookup AND a.Code=N'ELFARO' AND r.Name=N'GUEST') AS GuestRoleLinks,
 (SELECT COUNT(*) FROM security.Users u JOIN security.ApplicationUsers au ON au.UserId=u.Id
  JOIN security.Applications a ON a.Id=au.ApplicationId WHERE u.UserName=@Lookup AND a.Code=N'ELFARO' AND au.IsActive=1) AS NormalLoginResolverMatches,
 (SELECT COUNT(*) FROM security.Users u JOIN security.ApplicationUsers au ON au.UserId=u.Id
  JOIN security.Applications a ON a.Id=au.ApplicationId WHERE u.Email=@Lookup AND a.Code=N'ELFARO' AND au.IsActive=1) AS EmailMatchActiveMemberships,
 (SELECT COUNT(*) FROM security.Users u WHERE u.Email=@Lookup AND u.IsActive=1 AND u.IsDeleted=0
  AND u.IsBlocked=0 AND u.EmailActivated=1 AND u.SalesActivationStatus=1) AS EmailMatchReadyAccountStates,
 (SELECT COUNT(*) FROM security.Users u JOIN security.UserRoles ur ON ur.UserId=u.Id
  JOIN security.Roles r ON r.Id=ur.RoleId AND r.ApplicationId=ur.ApplicationId
  JOIN security.Applications a ON a.Id=ur.ApplicationId WHERE u.Email=@Lookup AND a.Code=N'ELFARO' AND r.Name=N'FARO_ADMIN') AS EmailMatchChatRoleLinks,
 CAST(CASE WHEN EXISTS(
  SELECT 1 FROM security.Users u JOIN security.ApplicationUsers au ON au.UserId=u.Id AND au.IsActive=1
  JOIN security.Applications a ON a.Id=au.ApplicationId AND a.Code=N'ELFARO' AND a.IsActive=1
  JOIN security.UserRoles ur ON ur.UserId=u.Id AND ur.ApplicationId=a.Id
  JOIN security.Roles r ON r.Id=ur.RoleId AND r.ApplicationId=a.Id AND r.Name=N'FARO_ADMIN'
  WHERE u.UserName=@Lookup AND u.IsActive=1 AND u.IsDeleted=0 AND u.IsBlocked=0
   AND u.EmailActivated=1 AND u.SalesActivationStatus=1
 ) THEN 1 ELSE 0 END AS bit) AS ChatAssertionMatches;
