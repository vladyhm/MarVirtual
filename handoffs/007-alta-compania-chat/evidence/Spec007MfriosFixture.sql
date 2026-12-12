-- PO-007-DEV-026. Preview de solo lectura; no contiene INSERT/UPDATE/DELETE.
SET NOCOUNT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR SUSER_SNAME()<>N'marvirtual_dev' OR USER_NAME()<>N'marvirtual_dev'
 THROW 51790,'FIXTURE_DESTINATION_MISMATCH',1;
DECLARE @UserId uniqueidentifier,@ApplicationId uniqueidentifier;
IF (SELECT COUNT(*) FROM security.Users WHERE UserName=@Lookup)<>1
 THROW 51790,'FIXTURE_ACCOUNT_NOT_UNIQUE',1;
SELECT @UserId=Id FROM security.Users
 WHERE UserName=@Lookup AND IsActive=1 AND IsDeleted=0 AND IsBlocked=0 AND EmailActivated=1 AND SalesActivationStatus=1;
IF @UserId IS NULL THROW 51790,'FIXTURE_ACCOUNT_STATE_CHANGED',1;
IF (SELECT COUNT(*) FROM security.Applications WHERE Code=N'ELFARO' AND IsActive=1)<>1
 THROW 51790,'FIXTURE_APPLICATION_STATE_CHANGED',1;
SELECT @ApplicationId=Id FROM security.Applications WHERE Code=N'ELFARO' AND IsActive=1;
SELECT
 (SELECT COUNT(*) FROM security.ApplicationUsers WHERE ApplicationId=@ApplicationId AND UserId=@UserId) AS MembershipCount,
 (SELECT COUNT(*) FROM security.ApplicationUsers WHERE ApplicationId=@ApplicationId AND UserId=@UserId AND IsActive=1) AS ActiveMembershipCount,
 (SELECT COUNT(*) FROM security.ApplicationUsers WHERE ApplicationId=@ApplicationId AND UserId=@UserId AND IsActive=0) AS InactiveMembershipCount,
 (SELECT COUNT(*) FROM security.UserRoles WHERE ApplicationId=@ApplicationId AND UserId=@UserId) AS ApplicationRoleCount;
