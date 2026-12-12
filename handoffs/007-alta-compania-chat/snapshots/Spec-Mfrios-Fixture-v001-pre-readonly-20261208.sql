-- PO-007-DEV-026. Fixture temporal A-MFRIOS→ELFARO, sin roles ni permiso CHAT.
SET NOCOUNT ON;
SET XACT_ABORT ON;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR SUSER_SNAME()<>N'marvirtual_dev' OR USER_NAME()<>N'marvirtual_dev'
 THROW 51790,'FIXTURE_DESTINATION_MISMATCH',1;
IF @Mode NOT IN ('Apply','Verify','Reset','Preview') THROW 51790,'FIXTURE_MODE_INVALID',1;
IF (SELECT COUNT(*) FROM sys.columns WHERE object_id=OBJECT_ID(N'security.ApplicationUsers'))<>5
 THROW 51790,'FIXTURE_SCHEMA_CHANGED',1;
IF EXISTS(SELECT 1 FROM sys.triggers WHERE parent_id=OBJECT_ID(N'security.ApplicationUsers') AND is_disabled=0)
 THROW 51790,'FIXTURE_TRIGGER_REVIEW_REQUIRED',1;
DECLARE @UserId uniqueidentifier,@ApplicationId uniqueidentifier,@Proof varchar(64),@Changed int=0;
IF (SELECT COUNT(*) FROM security.Users WITH(UPDLOCK,HOLDLOCK) WHERE UserName=@Lookup)<>1
 THROW 51790,'FIXTURE_ACCOUNT_NOT_UNIQUE',1;
SELECT @UserId=Id FROM security.Users WITH(UPDLOCK,HOLDLOCK)
 WHERE UserName=@Lookup AND IsActive=1 AND IsDeleted=0 AND IsBlocked=0 AND EmailActivated=1 AND SalesActivationStatus=1;
IF @UserId IS NULL THROW 51790,'FIXTURE_ACCOUNT_STATE_CHANGED',1;
IF (SELECT COUNT(*) FROM security.Applications WITH(UPDLOCK,HOLDLOCK) WHERE Code=N'ELFARO' AND IsActive=1)<>1
 THROW 51790,'FIXTURE_APPLICATION_STATE_CHANGED',1;
SELECT @ApplicationId=Id FROM security.Applications WITH(UPDLOCK,HOLDLOCK) WHERE Code=N'ELFARO' AND IsActive=1;
IF EXISTS(SELECT 1 FROM security.UserRoles WITH(UPDLOCK,HOLDLOCK) WHERE UserId=@UserId AND ApplicationId=@ApplicationId)
 THROW 51790,'FIXTURE_UNEXPECTED_ROLE_LINK',1;
SET @Proof=CONVERT(varchar(64),HASHBYTES('SHA2_256',CONCAT(CONVERT(nvarchar(36),@UserId),N'|',CONVERT(nvarchar(36),@ApplicationId),N'|',@RunId)),2);
IF @ExpectedProof IS NOT NULL AND @Proof<>@ExpectedProof THROW 51790,'FIXTURE_IDENTITY_CHANGED',1;
IF @Mode='Apply'
BEGIN
 IF @ExpectedProof IS NOT NULL THROW 51790,'FIXTURE_APPLY_HAS_EXISTING_PROOF',1;
 IF EXISTS(SELECT 1 FROM security.ApplicationUsers WITH(UPDLOCK,HOLDLOCK) WHERE ApplicationId=@ApplicationId AND UserId=@UserId)
  THROW 51790,'FIXTURE_MEMBERSHIP_ALREADY_EXISTS',1;
 INSERT security.ApplicationUsers(ApplicationId,UserId,IsActive,JoinedAt,LastAccessAt)
 VALUES(@ApplicationId,@UserId,1,@SeedJoinedAtUtc,NULL);
 SET @Changed=@@ROWCOUNT;
 IF @Changed<>1 THROW 51790,'FIXTURE_INSERT_COUNT_INVALID',1;
END;
IF @Mode='Reset'
BEGIN
 IF @ExpectedProof IS NULL THROW 51790,'FIXTURE_RESET_REQUIRES_MANIFEST',1;
 IF NOT EXISTS(SELECT 1 FROM security.ApplicationUsers WITH(UPDLOCK,HOLDLOCK)
   WHERE ApplicationId=@ApplicationId AND UserId=@UserId AND IsActive=1 AND JoinedAt=@SeedJoinedAtUtc AND LastAccessAt IS NULL)
  THROW 51790,'FIXTURE_RESET_ROW_CHANGED',1;
 DELETE FROM security.ApplicationUsers
 WHERE ApplicationId=@ApplicationId AND UserId=@UserId AND IsActive=1 AND JoinedAt=@SeedJoinedAtUtc AND LastAccessAt IS NULL;
 SET @Changed=@@ROWCOUNT;
 IF @Changed<>1 THROW 51790,'FIXTURE_DELETE_COUNT_INVALID',1;
END;
SELECT @Changed AS RowsChanged,@Proof AS IdentityProof,
 (SELECT COUNT(*) FROM security.ApplicationUsers WHERE ApplicationId=@ApplicationId AND UserId=@UserId) AS MembershipCount,
 (SELECT COUNT(*) FROM security.ApplicationUsers WHERE ApplicationId=@ApplicationId AND UserId=@UserId AND IsActive=1) AS ActiveMembershipCount,
 (SELECT COUNT(*) FROM security.ApplicationUsers WHERE ApplicationId=@ApplicationId AND UserId=@UserId AND IsActive=0) AS InactiveMembershipCount,
 (SELECT COUNT(*) FROM security.ApplicationUsers WHERE ApplicationId=@ApplicationId AND UserId=@UserId AND IsActive=1 AND JoinedAt=@SeedJoinedAtUtc AND LastAccessAt IS NULL) AS ExactFixtureRowCount,
 (SELECT COUNT(*) FROM security.UserRoles WHERE ApplicationId=@ApplicationId AND UserId=@UserId) AS ApplicationRoleCount;
