SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @Action nvarchar(10)=N'$(Action)';
IF @Action NOT IN (N'Load',N'Reset',N'Verify') THROW 52900,N'Action must be Load, Reset, or Verify.',1;
IF DB_NAME()<>N'MarVirtualDb_Dev' OR USER_NAME()<>N'marvirtual_dev' OR ORIGINAL_LOGIN()<>N'marvirtual_dev'
    THROW 52901,N'Unexpected database or principal; no fixture action was applied.',1;

IF EXISTS (
    SELECT 1 FROM sys.triggers t
    WHERE t.is_disabled=0 AND t.parent_id IN (
      OBJECT_ID(N'security.GeneralCompanies'),OBJECT_ID(N'security.Applications'),
      OBJECT_ID(N'security.CompanyApplications'),OBJECT_ID(N'security.Users'),
      OBJECT_ID(N'security.ApplicationUsers'),OBJECT_ID(N'security.Roles'),
      OBJECT_ID(N'security.Screens'),OBJECT_ID(N'security.RoleScreens'),
      OBJECT_ID(N'security.UserRoles'),OBJECT_ID(N'security.DeviceRegistrations'))
      AND NOT (
        t.name=N'trg_RoleScreens_EnforceSameApp'
        AND t.parent_id=OBJECT_ID(N'security.RoleScreens')
        AND t.is_instead_of_trigger=0
        AND OBJECT_DEFINITION(t.object_id) LIKE N'%r.ApplicationId <> s.ApplicationId%'
        AND OBJECT_DEFINITION(t.object_id) LIKE N'%ROLLBACK TRANSACTION%'
        AND OBJECT_DEFINITION(t.object_id) LIKE N'%RAISERROR%'
        AND OBJECT_DEFINITION(t.object_id) NOT LIKE N'%INSERT INTO %'
        AND OBJECT_DEFINITION(t.object_id) NOT LIKE N'%UPDATE [security].%'
        AND OBJECT_DEFINITION(t.object_id) NOT LIKE N'%DELETE FROM %'
      )
    )
    THROW 52902,N'An unreviewed enabled trigger exists on a fixture target; review is required.',1;

DECLARE @CompanyId uniqueidentifier='D5E00668-0000-4000-8000-000000000010';
DECLARE @AppA uniqueidentifier='D5E00668-0000-4000-8000-000000000101';
DECLARE @AppB uniqueidentifier='D5E00668-0000-4000-8000-000000000102';
DECLARE @AppOrphan uniqueidentifier='D5E00668-0000-4000-8000-000000000103';
DECLARE @User01 uniqueidentifier='D5E00668-0000-4000-8000-000000000201';
DECLARE @User02 uniqueidentifier='D5E00668-0000-4000-8000-000000000202';
DECLARE @User03 uniqueidentifier='D5E00668-0000-4000-8000-000000000203';
DECLARE @User04 uniqueidentifier='D5E00668-0000-4000-8000-000000000204';

DECLARE @HinebaCompany uniqueidentifier;
SELECT @HinebaCompany=Id FROM security.GeneralCompanies WHERE Code=N'MarV01' AND Name=N'HINEBA Soluciones H y N' AND IsActive=1;
IF @HinebaCompany IS NULL OR (SELECT COUNT(*) FROM security.GeneralCompanies WHERE Code=N'MarV01' AND Name=N'HINEBA Soluciones H y N' AND IsActive=1)<>1
    THROW 52903,N'Expected active GeneralCompanies HINEBA row is unavailable; no fixture action was applied.',1;

DECLARE @Apps TABLE(AppCode nvarchar(100) PRIMARY KEY, ApplicationId uniqueidentifier NOT NULL UNIQUE, IsFixture bit NOT NULL);
INSERT @Apps(AppCode,ApplicationId,IsFixture)
SELECT Code,Id,0 FROM security.Applications WHERE Code IN (N'ELFARO',N'HINEBA',N'REVANNCHA',N'TURNNO') AND IsActive=1;
IF (SELECT COUNT(*) FROM @Apps)<>4 THROW 52904,N'Expected active DEV applications are unavailable; no fixture action was applied.',1;
INSERT @Apps VALUES (N'SPEC006CHAT68QA_APP_A',@AppA,1),(N'SPEC006CHAT68QA_APP_B',@AppB,1);

DECLARE @Users TABLE(UserId uniqueidentifier PRIMARY KEY, UserName nvarchar(200) UNIQUE, Email nvarchar(512) UNIQUE, DisplayName nvarchar(300));
INSERT @Users VALUES
(@User01,N'SPEC006CHAT68QA_USER01',N'qa.chat68.01@example.test',N'Spec006 Chat68 Homonimo'),
(@User02,N'SPEC006CHAT68QA_USER02',N'qa.chat68.02@example.test',N'Spec006 Chat68 Homonimo'),
(@User03,N'SPEC006CHAT68QA_CARLOS',N'qa.chat68.carlos@example.test',N'Carlos Delgado SPEC006CHAT68QA'),
(@User04,N'SPEC006CHAT68QA_VLADY',N'qa.chat68.vlady@example.test',N'Vlady QA SPEC006CHAT68QA');

DECLARE @ExpectedAppUsers TABLE(UserId uniqueidentifier, ApplicationId uniqueidentifier, PRIMARY KEY(UserId,ApplicationId));
INSERT @ExpectedAppUsers
SELECT @User01,ApplicationId FROM @Apps
UNION ALL SELECT @User02,ApplicationId FROM @Apps WHERE AppCode=N'HINEBA'
UNION ALL SELECT @User03,ApplicationId FROM @Apps WHERE AppCode=N'REVANNCHA'
UNION ALL SELECT @User04,ApplicationId FROM @Apps;

DECLARE @RoleRows TABLE(ApplicationId uniqueidentifier PRIMARY KEY, AppCode nvarchar(100), RoleId int NULL);
INSERT @RoleRows(ApplicationId,AppCode)
SELECT ApplicationId,AppCode FROM @Apps;

DECLARE @ScreenRows TABLE(ApplicationId uniqueidentifier PRIMARY KEY, AppCode nvarchar(100), ScreenId int NULL);
INSERT @ScreenRows(ApplicationId,AppCode)
SELECT ApplicationId,AppCode FROM @Apps;

DECLARE @ExpectedUserRoles TABLE(UserId uniqueidentifier, ApplicationId uniqueidentifier, PRIMARY KEY(UserId,ApplicationId));
INSERT @ExpectedUserRoles
SELECT @User04,a.ApplicationId FROM @Apps a WHERE a.AppCode<>N'HINEBA'
UNION ALL SELECT @User03,ApplicationId FROM @Apps WHERE AppCode=N'REVANNCHA';

IF @Action IN (N'Load',N'Reset')
BEGIN
  BEGIN TRY
    BEGIN TRANSACTION;

    IF EXISTS (SELECT 1 FROM security.GeneralCompanies WHERE Code=N'SPEC006CHAT68QA_COMPANY' AND Id<>@CompanyId)
       OR EXISTS (SELECT 1 FROM security.GeneralCompanies WHERE Id=@CompanyId AND Code<>N'SPEC006CHAT68QA_COMPANY')
       THROW 52910,N'Fixture company key collision; no fixture action was applied.',1;
    IF EXISTS (SELECT 1 FROM security.Applications WHERE Code IN (N'SPEC006CHAT68QA_APP_A',N'SPEC006CHAT68QA_APP_B') AND Id NOT IN (@AppA,@AppB))
       OR EXISTS (SELECT 1 FROM security.Applications WHERE Id IN (@AppA,@AppB) AND Code NOT IN (N'SPEC006CHAT68QA_APP_A',N'SPEC006CHAT68QA_APP_B'))
       THROW 52911,N'Fixture application key collision; no fixture action was applied.',1;
    -- Q021: la nueva fila huérfana no participa en @Apps ni en sus relaciones.
    IF EXISTS (SELECT 1 FROM security.Applications WHERE Code=N'SPEC006CHAT68QA_APP_ORPHAN' AND Id<>@AppOrphan)
       OR EXISTS (SELECT 1 FROM security.Applications WHERE Id=@AppOrphan AND Code<>N'SPEC006CHAT68QA_APP_ORPHAN')
       THROW 52931,N'Orphan application key collision; no fixture action was applied.',1;
    IF EXISTS (SELECT 1 FROM security.CompanyApplications WHERE ApplicationId=@AppOrphan)
       OR EXISTS (SELECT 1 FROM security.ApplicationUsers WHERE ApplicationId=@AppOrphan)
       OR EXISTS (SELECT 1 FROM security.Roles WHERE ApplicationId=@AppOrphan)
       OR EXISTS (SELECT 1 FROM security.Screens WHERE ApplicationId=@AppOrphan)
       THROW 52932,N'Orphan application unexpectedly has relations; no fixture action was applied.',1;
    IF EXISTS (SELECT 1 FROM @Users u JOIN security.Users d ON d.UserName=u.UserName AND d.Id<>u.UserId)
       OR EXISTS (SELECT 1 FROM @Users u JOIN security.Users d ON d.Email=u.Email AND d.Id<>u.UserId)
       OR EXISTS (SELECT 1 FROM @Users u JOIN security.Users d ON d.Id=u.UserId AND d.UserName<>u.UserName)
       THROW 52912,N'Fixture user key collision; no fixture action was applied.',1;
    IF EXISTS (SELECT 1 FROM @Apps a JOIN security.Roles r ON r.ApplicationId=a.ApplicationId AND r.Name=N'SPEC006CHAT68QA_ADMIN' GROUP BY a.ApplicationId HAVING COUNT(*)>1)
       OR EXISTS (SELECT 1 FROM @Apps a JOIN security.Screens s ON s.ApplicationId=a.ApplicationId AND s.Code=N'SPEC006CHAT68QA_SCREEN' GROUP BY a.ApplicationId HAVING COUNT(*)>1)
       THROW 52913,N'Fixture role/screen natural key is ambiguous; no fixture action was applied.',1;
    IF EXISTS (SELECT 1 FROM security.Roles WHERE Name=N'SPEC006CHAT68QA_ADMIN' AND (Description IS NULL OR Description NOT LIKE N'SPEC006CHAT68QA synthetic admin %'))
       OR EXISTS (SELECT 1 FROM security.Screens WHERE Code=N'SPEC006CHAT68QA_SCREEN' AND (Title IS NULL OR Title NOT LIKE N'SPEC006CHAT68QA Screen %' OR Route NOT LIKE N'/spec006chat68qa/%'))
       THROW 52925,N'Reserved role/screen marker belongs to an unexpected row; no fixture action was applied.',1;
    IF (SELECT COUNT(*) FROM security.DeviceRegistrations WHERE UserId=@User01 AND InstallationId=N'SPEC006CHAT68QA_DEVICE01')>1
       THROW 52914,N'Fixture device natural key is ambiguous; no fixture action was applied.',1;

    IF NOT EXISTS (SELECT 1 FROM security.GeneralCompanies WHERE Id=@CompanyId)
      INSERT security.GeneralCompanies(Id,Code,Name,IsActive,CreatedAt) VALUES(@CompanyId,N'SPEC006CHAT68QA_COMPANY',N'SPEC006CHAT68QA Company',1,SYSUTCDATETIME());
    ELSE IF @Action=N'Reset'
      UPDATE security.GeneralCompanies SET Name=N'SPEC006CHAT68QA Company',IsActive=1 WHERE Id=@CompanyId AND Code=N'SPEC006CHAT68QA_COMPANY';
    ELSE IF NOT EXISTS (SELECT 1 FROM security.GeneralCompanies WHERE Id=@CompanyId AND Code=N'SPEC006CHAT68QA_COMPANY' AND Name=N'SPEC006CHAT68QA Company' AND IsActive=1)
      THROW 52915,N'Fixture company drift detected; use Reset after reviewing the reserved fixture row.',1;

    IF NOT EXISTS (SELECT 1 FROM security.Applications WHERE Id=@AppA)
      INSERT security.Applications(Id,Code,Name,IsActive,CreatedAt) VALUES(@AppA,N'SPEC006CHAT68QA_APP_A',N'SPEC006CHAT68QA App A',1,SYSUTCDATETIME());
    ELSE IF @Action=N'Reset'
      UPDATE security.Applications SET Name=N'SPEC006CHAT68QA App A',IsActive=1 WHERE Id=@AppA AND Code=N'SPEC006CHAT68QA_APP_A';
    ELSE IF NOT EXISTS (SELECT 1 FROM security.Applications WHERE Id=@AppA AND Code=N'SPEC006CHAT68QA_APP_A' AND Name=N'SPEC006CHAT68QA App A' AND IsActive=1)
      THROW 52916,N'Fixture app A drift detected; use Reset after reviewing the reserved fixture row.',1;

    IF NOT EXISTS (SELECT 1 FROM security.Applications WHERE Id=@AppB)
      INSERT security.Applications(Id,Code,Name,IsActive,CreatedAt) VALUES(@AppB,N'SPEC006CHAT68QA_APP_B',N'SPEC006CHAT68QA App B',1,SYSUTCDATETIME());
    ELSE IF @Action=N'Reset'
      UPDATE security.Applications SET Name=N'SPEC006CHAT68QA App B',IsActive=1 WHERE Id=@AppB AND Code=N'SPEC006CHAT68QA_APP_B';
    ELSE IF NOT EXISTS (SELECT 1 FROM security.Applications WHERE Id=@AppB AND Code=N'SPEC006CHAT68QA_APP_B' AND Name=N'SPEC006CHAT68QA App B' AND IsActive=1)
      THROW 52917,N'Fixture app B drift detected; use Reset after reviewing the reserved fixture row.',1;

    IF NOT EXISTS (SELECT 1 FROM security.Applications WHERE Id=@AppOrphan)
      INSERT security.Applications(Id,Code,Name,IsActive,CreatedAt)
      VALUES(@AppOrphan,N'SPEC006CHAT68QA_APP_ORPHAN',N'SPEC006CHAT68QA App Orphan',1,SYSUTCDATETIME());
    ELSE IF @Action=N'Reset'
      UPDATE security.Applications SET Name=N'SPEC006CHAT68QA App Orphan',IsActive=1
      WHERE Id=@AppOrphan AND Code=N'SPEC006CHAT68QA_APP_ORPHAN';
    ELSE IF NOT EXISTS (SELECT 1 FROM security.Applications WHERE Id=@AppOrphan AND Code=N'SPEC006CHAT68QA_APP_ORPHAN' AND Name=N'SPEC006CHAT68QA App Orphan' AND IsActive=1)
      THROW 52933,N'Orphan application drift detected; review reserved fixture row before Reset.',1;

    INSERT security.Users(Id,UserName,Email,PasswordHash,PasswordSalt,IsActive,MustChangePass,CreatedAt,LastLoginAt,Name,Phone,CompanyId,SalesActivationStatus,EmailActivated,IsBlocked,SalesActivatedAt,EmailActivatedAt,BlockedAt,BlockedByUserId,SalesActivatedByUserId,userUrlConfirmation,IsDeleted,DeletedAt,DeletedByUserId)
    SELECT u.UserId,u.UserName,u.Email,0x0101010101010101010101010101010101010101010101010101010101010101,0x02020202020202020202020202020202,1,1,SYSUTCDATETIME(),NULL,u.DisplayName,CASE WHEN u.UserId=@User04 THEN N'SPEC006CHAT68QA_PHONE_01' ELSE NULL END,NULL,1,1,0,SYSUTCDATETIME(),SYSUTCDATETIME(),NULL,NULL,NULL,NULL,0,NULL,NULL
    FROM @Users u WHERE NOT EXISTS (SELECT 1 FROM security.Users d WHERE d.Id=u.UserId);
    IF @Action=N'Reset'
      UPDATE d SET Email=u.Email,PasswordHash=0x0101010101010101010101010101010101010101010101010101010101010101,PasswordSalt=0x02020202020202020202020202020202,IsActive=1,MustChangePass=1,LastLoginAt=NULL,Name=u.DisplayName,Phone=CASE WHEN u.UserId=@User04 THEN N'SPEC006CHAT68QA_PHONE_01' ELSE NULL END,CompanyId=NULL,SalesActivationStatus=1,EmailActivated=1,IsBlocked=0,SalesActivatedAt=SYSUTCDATETIME(),EmailActivatedAt=SYSUTCDATETIME(),BlockedAt=NULL,BlockedByUserId=NULL,SalesActivatedByUserId=NULL,userUrlConfirmation=NULL,IsDeleted=0,DeletedAt=NULL,DeletedByUserId=NULL
      FROM security.Users d JOIN @Users u ON u.UserId=d.Id AND u.UserName=d.UserName;
    ELSE IF EXISTS (SELECT 1 FROM @Users u JOIN security.Users d ON d.Id=u.UserId WHERE d.Email<>u.Email OR d.Name<>u.DisplayName OR d.IsActive<>1 OR d.IsBlocked<>0 OR d.IsDeleted<>0 OR d.EmailActivated<>1 OR d.SalesActivationStatus<>1)
      THROW 52918,N'Fixture user drift detected; use Reset after reviewing reserved fixture rows.',1;

    INSERT security.Roles(Name,Description,ApplicationId)
    SELECT N'SPEC006CHAT68QA_ADMIN',CONCAT(N'SPEC006CHAT68QA synthetic admin ',a.AppCode),a.ApplicationId
    FROM @Apps a WHERE NOT EXISTS (SELECT 1 FROM security.Roles r WHERE r.ApplicationId=a.ApplicationId AND r.Name=N'SPEC006CHAT68QA_ADMIN');
    IF @Action=N'Reset'
      UPDATE r SET Description=CONCAT(N'SPEC006CHAT68QA synthetic admin ',a.AppCode)
      FROM security.Roles r JOIN @Apps a ON a.ApplicationId=r.ApplicationId AND r.Name=N'SPEC006CHAT68QA_ADMIN';
    ELSE IF EXISTS (SELECT 1 FROM security.Roles r JOIN @Apps a ON a.ApplicationId=r.ApplicationId AND r.Name=N'SPEC006CHAT68QA_ADMIN' WHERE r.Description<>CONCAT(N'SPEC006CHAT68QA synthetic admin ',a.AppCode))
      THROW 52919,N'Fixture role drift detected; use Reset after reviewing reserved fixture rows.',1;
    UPDATE rr SET RoleId=r.Id FROM @RoleRows rr JOIN security.Roles r ON r.ApplicationId=rr.ApplicationId AND r.Name=N'SPEC006CHAT68QA_ADMIN';

    INSERT security.Screens(ApplicationId,Code,Route,Title,IsActive,SortOrder,CreatedAt)
    SELECT a.ApplicationId,N'SPEC006CHAT68QA_SCREEN',CONCAT(N'/spec006chat68qa/',LOWER(a.AppCode)),CONCAT(N'SPEC006CHAT68QA Screen ',a.AppCode),1,90000,SYSUTCDATETIME()
    FROM @Apps a WHERE NOT EXISTS (SELECT 1 FROM security.Screens s WHERE s.ApplicationId=a.ApplicationId AND s.Code=N'SPEC006CHAT68QA_SCREEN');
    IF @Action=N'Reset'
      UPDATE s SET Route=CONCAT(N'/spec006chat68qa/',LOWER(a.AppCode)),Title=CONCAT(N'SPEC006CHAT68QA Screen ',a.AppCode),IsActive=1,SortOrder=90000
      FROM security.Screens s JOIN @Apps a ON a.ApplicationId=s.ApplicationId AND s.Code=N'SPEC006CHAT68QA_SCREEN';
    ELSE IF EXISTS (SELECT 1 FROM security.Screens s JOIN @Apps a ON a.ApplicationId=s.ApplicationId AND s.Code=N'SPEC006CHAT68QA_SCREEN' WHERE s.Route<>CONCAT(N'/spec006chat68qa/',LOWER(a.AppCode)) OR s.Title<>CONCAT(N'SPEC006CHAT68QA Screen ',a.AppCode) OR s.IsActive<>1)
      THROW 52920,N'Fixture screen drift detected; use Reset after reviewing reserved fixture rows.',1;
    UPDATE sr SET ScreenId=s.Id FROM @ScreenRows sr JOIN security.Screens s ON s.ApplicationId=sr.ApplicationId AND s.Code=N'SPEC006CHAT68QA_SCREEN';

    IF EXISTS (SELECT 1 FROM security.DeviceRegistrations WHERE UserId=@User01 AND InstallationId=N'SPEC006CHAT68QA_DEVICE01' AND (PushToken<>N'SPEC006CHAT68QA_DUMMYTOKEN_001' OR Platform<>N'TEST')) AND @Action<>N'Reset'
      THROW 52921,N'Fixture device drift detected; use Reset after reviewing the reserved fixture row.',1;
    IF NOT EXISTS (SELECT 1 FROM security.DeviceRegistrations WHERE UserId=@User01 AND InstallationId=N'SPEC006CHAT68QA_DEVICE01')
      INSERT security.DeviceRegistrations(UserId,InstallationId,PushToken,Platform,IsActive,LastSeen,AppVersion,CreatedAt,UpdatedAt)
      VALUES(@User01,N'SPEC006CHAT68QA_DEVICE01',N'SPEC006CHAT68QA_DUMMYTOKEN_001',N'TEST',1,NULL,N'SPEC006QA',SYSUTCDATETIME(),NULL);
    ELSE IF @Action=N'Reset'
      UPDATE security.DeviceRegistrations SET PushToken=N'SPEC006CHAT68QA_DUMMYTOKEN_001',Platform=N'TEST',IsActive=1,LastSeen=NULL,AppVersion=N'SPEC006QA',UpdatedAt=NULL WHERE UserId=@User01 AND InstallationId=N'SPEC006CHAT68QA_DEVICE01';

    IF @Action=N'Reset'
    BEGIN
      UPDATE ca SET IsActive=1,EnabledAt=SYSUTCDATETIME() FROM security.CompanyApplications ca JOIN @Apps a ON a.ApplicationId=ca.ApplicationId AND a.IsFixture=1 WHERE ca.GeneralCompanyId IN (@CompanyId,@HinebaCompany);
      UPDATE au SET IsActive=1,LastAccessAt=NULL,JoinedAt=SYSUTCDATETIME() FROM security.ApplicationUsers au JOIN @ExpectedAppUsers e ON e.ApplicationId=au.ApplicationId AND e.UserId=au.UserId;
      UPDATE ur SET AssignedAt=SYSUTCDATETIME() FROM security.UserRoles ur JOIN @ExpectedUserRoles e ON e.ApplicationId=ur.ApplicationId AND e.UserId=ur.UserId JOIN @RoleRows rr ON rr.ApplicationId=ur.ApplicationId AND rr.RoleId=ur.RoleId;
      UPDATE rs SET GrantedAt=SYSUTCDATETIME() FROM security.RoleScreens rs JOIN @RoleRows rr ON rr.RoleId=rs.RoleId JOIN @ScreenRows sr ON sr.ScreenId=rs.ScreenId AND sr.ApplicationId=rr.ApplicationId;
    END;
    DELETE ur
    FROM security.UserRoles ur
    JOIN @Users u ON u.UserId=ur.UserId
    JOIN @RoleRows rr ON rr.RoleId=ur.RoleId AND rr.ApplicationId=ur.ApplicationId
    WHERE NOT EXISTS (SELECT 1 FROM @ExpectedUserRoles e WHERE e.UserId=ur.UserId AND e.ApplicationId=ur.ApplicationId);
    INSERT security.CompanyApplications(GeneralCompanyId,ApplicationId,IsActive,EnabledAt)
      SELECT c.CompanyId,a.ApplicationId,1,SYSUTCDATETIME() FROM (VALUES(@CompanyId),(@HinebaCompany)) c(CompanyId) CROSS JOIN @Apps a
      WHERE a.IsFixture=1 AND NOT EXISTS (SELECT 1 FROM security.CompanyApplications ca WHERE ca.GeneralCompanyId=c.CompanyId AND ca.ApplicationId=a.ApplicationId);
    INSERT security.ApplicationUsers(ApplicationId,UserId,IsActive,JoinedAt,LastAccessAt)
      SELECT e.ApplicationId,e.UserId,1,SYSUTCDATETIME(),NULL FROM @ExpectedAppUsers e
      WHERE NOT EXISTS (SELECT 1 FROM security.ApplicationUsers au WHERE au.ApplicationId=e.ApplicationId AND au.UserId=e.UserId);
    INSERT security.UserRoles(UserId,RoleId,AssignedAt,ApplicationId)
      SELECT e.UserId,rr.RoleId,SYSUTCDATETIME(),e.ApplicationId FROM @ExpectedUserRoles e JOIN @RoleRows rr ON rr.ApplicationId=e.ApplicationId
      WHERE NOT EXISTS (SELECT 1 FROM security.UserRoles ur WHERE ur.UserId=e.UserId AND ur.RoleId=rr.RoleId AND ur.ApplicationId=e.ApplicationId);
    INSERT security.RoleScreens(RoleId,ScreenId,GrantedAt)
      SELECT rr.RoleId,sr.ScreenId,SYSUTCDATETIME() FROM @RoleRows rr JOIN @ScreenRows sr ON sr.ApplicationId=rr.ApplicationId
      WHERE NOT EXISTS (SELECT 1 FROM security.RoleScreens rs WHERE rs.RoleId=rr.RoleId AND rs.ScreenId=sr.ScreenId);

    IF EXISTS (SELECT 1 FROM security.CompanyApplications ca JOIN @Apps a ON a.ApplicationId=ca.ApplicationId WHERE a.IsFixture=1 AND ca.GeneralCompanyId NOT IN (@CompanyId,@HinebaCompany))
      THROW 52922,N'Unexpected company relation for fixture application; inspect before continuing.',1;
    IF EXISTS (SELECT 1 FROM security.ApplicationUsers au JOIN @Users u ON u.UserId=au.UserId JOIN @ExpectedAppUsers e ON e.UserId=au.UserId AND e.ApplicationId=au.ApplicationId GROUP BY au.UserId HAVING COUNT(*)<>(SELECT COUNT(*) FROM @ExpectedAppUsers x WHERE x.UserId=au.UserId))
      THROW 52923,N'Unexpected application relation count for fixture user; inspect before continuing.',1;
    IF EXISTS (SELECT 1 FROM security.UserRoles ur JOIN @Users u ON u.UserId=ur.UserId JOIN @ExpectedUserRoles e ON e.UserId=ur.UserId AND e.ApplicationId=ur.ApplicationId JOIN @RoleRows rr ON rr.ApplicationId=ur.ApplicationId AND rr.RoleId=ur.RoleId GROUP BY ur.UserId HAVING COUNT(*)<>(SELECT COUNT(*) FROM @ExpectedUserRoles x WHERE x.UserId=ur.UserId))
      THROW 52924,N'Unexpected role relation count for fixture user; inspect before continuing.',1;

    UPDATE rr SET RoleId=r.Id FROM @RoleRows rr JOIN security.Roles r ON r.ApplicationId=rr.ApplicationId AND r.Name=N'SPEC006CHAT68QA_ADMIN';
    UPDATE sr SET ScreenId=s.Id FROM @ScreenRows sr JOIN security.Screens s ON s.ApplicationId=sr.ApplicationId AND s.Code=N'SPEC006CHAT68QA_SCREEN';
    IF (SELECT COUNT(*) FROM security.GeneralCompanies WHERE Id=@CompanyId AND Code=N'SPEC006CHAT68QA_COMPANY' AND Name=N'SPEC006CHAT68QA Company' AND IsActive=1)<>1
       OR (SELECT COUNT(*) FROM security.Applications WHERE Id IN (@AppA,@AppB) AND Code LIKE N'SPEC006CHAT68QA_APP_%' AND IsActive=1)<>2
       OR (SELECT COUNT(*) FROM @Users u JOIN security.Users d ON d.Id=u.UserId AND d.UserName=u.UserName AND d.Email=u.Email AND d.Name=u.DisplayName AND d.IsActive=1 AND d.IsBlocked=0 AND d.IsDeleted=0 AND d.EmailActivated=1 AND d.SalesActivationStatus=1)<>4
       OR (SELECT COUNT(*) FROM @RoleRows rr JOIN security.Roles r ON r.Id=rr.RoleId AND r.ApplicationId=rr.ApplicationId AND r.Name=N'SPEC006CHAT68QA_ADMIN' AND r.Description=CONCAT(N'SPEC006CHAT68QA synthetic admin ',rr.AppCode))<>6
       OR (SELECT COUNT(*) FROM @ScreenRows sr JOIN security.Screens s ON s.Id=sr.ScreenId AND s.ApplicationId=sr.ApplicationId AND s.Code=N'SPEC006CHAT68QA_SCREEN' AND s.IsActive=1)<>6
       OR (SELECT COUNT(*) FROM security.CompanyApplications ca JOIN @Apps a ON a.ApplicationId=ca.ApplicationId AND a.IsFixture=1 WHERE ca.GeneralCompanyId IN (@CompanyId,@HinebaCompany) AND ca.IsActive=1)<>4
       OR (SELECT COUNT(*) FROM security.ApplicationUsers au JOIN @ExpectedAppUsers e ON e.ApplicationId=au.ApplicationId AND e.UserId=au.UserId AND au.IsActive=1)<>(SELECT COUNT(*) FROM @ExpectedAppUsers)
       OR (SELECT COUNT(*) FROM security.UserRoles ur JOIN @ExpectedUserRoles e ON e.UserId=ur.UserId AND e.ApplicationId=ur.ApplicationId JOIN @RoleRows rr ON rr.ApplicationId=ur.ApplicationId AND rr.RoleId=ur.RoleId)<>(SELECT COUNT(*) FROM @ExpectedUserRoles)
       OR (SELECT COUNT(*) FROM security.RoleScreens rs JOIN @RoleRows rr ON rr.RoleId=rs.RoleId JOIN @ScreenRows sr ON sr.ScreenId=rs.ScreenId AND sr.ApplicationId=rr.ApplicationId)<>6
       OR (SELECT COUNT(*) FROM security.DeviceRegistrations WHERE UserId=@User01 AND InstallationId=N'SPEC006CHAT68QA_DEVICE01' AND PushToken=N'SPEC006CHAT68QA_DUMMYTOKEN_001' AND Platform=N'TEST' AND IsActive=1)<>1
       OR (SELECT COUNT(*) FROM security.DeviceRegistrations WHERE UserId=@User01)<>1
       OR (SELECT COUNT(*) FROM security.CompanyApplications ca JOIN @Apps a ON a.ApplicationId=ca.ApplicationId AND a.IsFixture=1)<>4
       OR (SELECT COUNT(*) FROM security.ApplicationUsers au JOIN @Users u ON u.UserId=au.UserId)<>(SELECT COUNT(*) FROM @ExpectedAppUsers)
       OR (SELECT COUNT(*) FROM security.UserRoles ur JOIN @Users u ON u.UserId=ur.UserId)<>(SELECT COUNT(*) FROM @ExpectedUserRoles)
       OR (SELECT COUNT(*) FROM security.Roles r JOIN @Apps a ON a.ApplicationId=r.ApplicationId WHERE r.Name LIKE N'SPEC006CHAT68QA%')<>6
       OR (SELECT COUNT(*) FROM security.Screens s JOIN @Apps a ON a.ApplicationId=s.ApplicationId WHERE s.Code LIKE N'SPEC006CHAT68QA%')<>6
       OR (SELECT COUNT(*) FROM security.GeneralCompanies WHERE Code LIKE N'SPEC006CHAT68QA%')<>1
       OR (SELECT COUNT(*) FROM security.Applications WHERE Code LIKE N'SPEC006CHAT68QA%')<>3
       OR (SELECT COUNT(*) FROM security.Users WHERE UserName LIKE N'SPEC006CHAT68QA%')<>4
       OR (SELECT COUNT(*) FROM security.Roles WHERE Name LIKE N'SPEC006CHAT68QA%')<>6
       OR (SELECT COUNT(*) FROM security.Screens WHERE Code LIKE N'SPEC006CHAT68QA%')<>6
      THROW 52930,N'Fixture verification failed; transaction rolled back.',1;

    IF (SELECT COUNT(*) FROM security.Applications WHERE Id=@AppOrphan AND Code=N'SPEC006CHAT68QA_APP_ORPHAN' AND Name=N'SPEC006CHAT68QA App Orphan' AND IsActive=1)<>1
       OR EXISTS (SELECT 1 FROM security.CompanyApplications WHERE ApplicationId=@AppOrphan)
       OR EXISTS (SELECT 1 FROM security.ApplicationUsers WHERE ApplicationId=@AppOrphan)
       OR EXISTS (SELECT 1 FROM security.Roles WHERE ApplicationId=@AppOrphan)
       OR EXISTS (SELECT 1 FROM security.Screens WHERE ApplicationId=@AppOrphan)
       THROW 52934,N'Orphan fixture verification failed; no fixture action was committed.',1;

    COMMIT TRANSACTION;
  END TRY
  BEGIN CATCH
    IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
    THROW;
  END CATCH;
END;

UPDATE rr SET RoleId=r.Id FROM @RoleRows rr JOIN security.Roles r ON r.ApplicationId=rr.ApplicationId AND r.Name=N'SPEC006CHAT68QA_ADMIN';
UPDATE sr SET ScreenId=s.Id FROM @ScreenRows sr JOIN security.Screens s ON s.ApplicationId=sr.ApplicationId AND s.Code=N'SPEC006CHAT68QA_SCREEN';

IF EXISTS (SELECT 1 FROM @Apps a WHERE a.IsFixture=1 AND NOT EXISTS (SELECT 1 FROM security.Applications d WHERE d.Id=a.ApplicationId AND d.Code=a.AppCode AND d.Name=CONCAT(N'SPEC006CHAT68QA App ',RIGHT(a.AppCode,1)) AND d.IsActive=1))
   OR (SELECT COUNT(*) FROM security.GeneralCompanies WHERE Id=@CompanyId AND Code=N'SPEC006CHAT68QA_COMPANY' AND Name=N'SPEC006CHAT68QA Company' AND IsActive=1)<>1
   OR (SELECT COUNT(*) FROM @Users u JOIN security.Users d ON d.Id=u.UserId AND d.UserName=u.UserName AND d.Email=u.Email AND d.Name=u.DisplayName AND d.IsActive=1 AND d.IsBlocked=0 AND d.IsDeleted=0 AND d.EmailActivated=1 AND d.SalesActivationStatus=1)<>4
   OR (SELECT COUNT(*) FROM @RoleRows rr JOIN security.Roles r ON r.Id=rr.RoleId AND r.ApplicationId=rr.ApplicationId AND r.Name=N'SPEC006CHAT68QA_ADMIN' AND r.Description=CONCAT(N'SPEC006CHAT68QA synthetic admin ',rr.AppCode))<>6
   OR (SELECT COUNT(*) FROM @ScreenRows sr JOIN security.Screens s ON s.Id=sr.ScreenId AND s.ApplicationId=sr.ApplicationId AND s.Code=N'SPEC006CHAT68QA_SCREEN' AND s.IsActive=1)<>6
       OR (SELECT COUNT(*) FROM security.CompanyApplications ca JOIN @Apps a ON a.ApplicationId=ca.ApplicationId AND a.IsFixture=1 WHERE ca.GeneralCompanyId IN (@CompanyId,@HinebaCompany) AND ca.IsActive=1)<>4
       OR (SELECT COUNT(*) FROM security.ApplicationUsers au JOIN @ExpectedAppUsers e ON e.ApplicationId=au.ApplicationId AND e.UserId=au.UserId AND au.IsActive=1)<>(SELECT COUNT(*) FROM @ExpectedAppUsers)
   OR (SELECT COUNT(*) FROM security.UserRoles ur JOIN @ExpectedUserRoles e ON e.UserId=ur.UserId AND e.ApplicationId=ur.ApplicationId JOIN @RoleRows rr ON rr.ApplicationId=ur.ApplicationId AND rr.RoleId=ur.RoleId)<>(SELECT COUNT(*) FROM @ExpectedUserRoles)
   OR (SELECT COUNT(*) FROM security.RoleScreens rs JOIN @RoleRows rr ON rr.RoleId=rs.RoleId JOIN @ScreenRows sr ON sr.ScreenId=rs.ScreenId AND sr.ApplicationId=rr.ApplicationId)<>6
   OR (SELECT COUNT(*) FROM security.DeviceRegistrations WHERE UserId=@User01 AND InstallationId=N'SPEC006CHAT68QA_DEVICE01' AND PushToken=N'SPEC006CHAT68QA_DUMMYTOKEN_001' AND Platform=N'TEST' AND IsActive=1)<>1
   OR (SELECT COUNT(*) FROM security.CompanyApplications ca JOIN @Apps a ON a.ApplicationId=ca.ApplicationId AND a.IsFixture=1)<>4
   OR (SELECT COUNT(*) FROM security.ApplicationUsers au JOIN @Users u ON u.UserId=au.UserId)<>(SELECT COUNT(*) FROM @ExpectedAppUsers)
   OR (SELECT COUNT(*) FROM security.UserRoles ur JOIN @Users u ON u.UserId=ur.UserId)<>(SELECT COUNT(*) FROM @ExpectedUserRoles)
   OR (SELECT COUNT(*) FROM security.Roles r JOIN @Apps a ON a.ApplicationId=r.ApplicationId WHERE r.Name LIKE N'SPEC006CHAT68QA%')<>6
   OR (SELECT COUNT(*) FROM security.Screens s JOIN @Apps a ON a.ApplicationId=s.ApplicationId WHERE s.Code LIKE N'SPEC006CHAT68QA%')<>6
       OR (SELECT COUNT(*) FROM security.GeneralCompanies WHERE Code LIKE N'SPEC006CHAT68QA%')<>1
       OR (SELECT COUNT(*) FROM security.Applications WHERE Code LIKE N'SPEC006CHAT68QA%')<>3
       OR (SELECT COUNT(*) FROM security.Users WHERE UserName LIKE N'SPEC006CHAT68QA%')<>4
       OR (SELECT COUNT(*) FROM security.Roles WHERE Name LIKE N'SPEC006CHAT68QA%')<>6
       OR (SELECT COUNT(*) FROM security.Screens WHERE Code LIKE N'SPEC006CHAT68QA%')<>6
  THROW 52930,N'Fixture verification failed; inspect synthetic markers before any further action.',1;

IF (SELECT COUNT(*) FROM security.Applications WHERE Id=@AppOrphan AND Code=N'SPEC006CHAT68QA_APP_ORPHAN' AND Name=N'SPEC006CHAT68QA App Orphan' AND IsActive=1)<>1
   OR EXISTS (SELECT 1 FROM security.CompanyApplications WHERE ApplicationId=@AppOrphan)
   OR EXISTS (SELECT 1 FROM security.ApplicationUsers WHERE ApplicationId=@AppOrphan)
   OR EXISTS (SELECT 1 FROM security.Roles WHERE ApplicationId=@AppOrphan)
   OR EXISTS (SELECT 1 FROM security.Screens WHERE ApplicationId=@AppOrphan)
   THROW 52934,N'Orphan fixture verification failed; inspect reserved row before further actions.',1;

SELECT CASE @Action WHEN N'Load' THEN N'LOAD_PASS' WHEN N'Reset' THEN N'RESET_PASS' ELSE N'VERIFY_PASS' END AS result,
       N'MarVirtualDb_Dev' AS database_name,N'marvirtual_dev' AS database_user,
       N'company=1;apps=3;orphan_apps=1;users=4;roles=6;screens=6;company_apps=4;app_users=14;user_roles=6;role_screens=6;devices=1' AS fixture_summary;
