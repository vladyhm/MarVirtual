CREATE   PROCEDURE MARVIRTUAL.UserRoleLink_v1
    @Action VARCHAR(24),
    @Query NVARCHAR(200)=NULL,
    @UserId UNIQUEIDENTIFIER=NULL,
    @RoleId INT=NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    IF @Action IN('SEARCH_USERS','SEARCH_ROLES')
    BEGIN
        IF @Action='SEARCH_USERS'
        BEGIN
            IF ((@Query IS NULL OR LEN(LTRIM(RTRIM(@Query)))=0) AND @UserId IS NULL)
               OR (@Query IS NOT NULL AND (LEN(LTRIM(RTRIM(@Query)))=0 OR LEN(@Query)>200) AND @UserId IS NULL)
               OR (@Query IS NOT NULL AND @UserId IS NOT NULL)
                THROW 51312,'SPEC015: búsqueda de usuario inválida.',1;
            SELECT TOP(50) u.Id AS UserId,COALESCE(NULLIF(LTRIM(RTRIM(u.Name)),N''),u.UserName) AS Name,
                u.UserName,COALESCE(u.Email,N'') AS Email
            FROM security.Users u
            WHERE u.IsActive=1 AND u.IsBlocked=0 AND u.IsDeleted=0 AND u.EmailActivated=1 AND u.SalesActivationStatus=1
              AND (@UserId IS NULL OR u.Id=@UserId)
              AND (@UserId IS NOT NULL OR CHARINDEX(LTRIM(RTRIM(@Query)),u.UserName)>0
                   OR CHARINDEX(LTRIM(RTRIM(@Query)),COALESCE(u.Email,N''))>0
                   OR CHARINDEX(LTRIM(RTRIM(@Query)),COALESCE(u.Name,N''))>0)
            ORDER BY COALESCE(NULLIF(LTRIM(RTRIM(u.Name)),N''),u.UserName),u.UserName,u.Id;
            RETURN;
        END;

        IF ((@Query IS NULL OR LEN(LTRIM(RTRIM(@Query)))=0) AND @RoleId IS NULL)
           OR (@Query IS NOT NULL AND (LEN(LTRIM(RTRIM(@Query)))=0 OR LEN(@Query)>200) AND @RoleId IS NULL)
           OR (@Query IS NOT NULL AND @RoleId IS NOT NULL) OR (@RoleId IS NOT NULL AND @RoleId<=0)
            THROW 51312,'SPEC015: búsqueda de rol inválida.',1;
        SELECT TOP(50) r.Id AS RoleId,r.Name,r.Description,a.Id AS ApplicationId,a.Name AS ApplicationName,a.Code AS ApplicationCode,
            COUNT(DISTINCT s.Id) AS ActiveScreenCount
        FROM security.Roles r
        JOIN security.Applications a ON a.Id=r.ApplicationId AND a.IsActive=1
        JOIN security.RoleScreens rs ON rs.RoleId=r.Id
        JOIN security.Screens s ON s.Id=rs.ScreenId AND s.ApplicationId=r.ApplicationId AND s.IsActive=1
        WHERE (@RoleId IS NULL OR r.Id=@RoleId)
          AND (@RoleId IS NOT NULL OR CHARINDEX(LTRIM(RTRIM(@Query)),r.Name)>0
               OR CHARINDEX(LTRIM(RTRIM(@Query)),a.Code)>0 OR CHARINDEX(LTRIM(RTRIM(@Query)),a.Name)>0
               OR NOT EXISTS (SELECT 1 FROM STRING_SPLIT(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LTRIM(RTRIM(@Query)),N'-',N' '),N'(',N' '),N')',N' '),N'·',N' '),N',',N' '),N' ') q
                  WHERE NULLIF(LTRIM(RTRIM(q.value)),N'') IS NOT NULL
                    AND CHARINDEX(LTRIM(RTRIM(q.value)),CONCAT(r.Name,N' ',a.Name,N' ',a.Code))=0))
        GROUP BY r.Id,r.Name,r.Description,a.Id,a.Name,a.Code
        ORDER BY a.Name,r.Name,r.Id;
        RETURN;
    END;

    IF @Action NOT IN('STATUS','SAVE') OR @Query IS NOT NULL OR @UserId IS NULL OR @UserId='00000000-0000-0000-0000-000000000000' OR @RoleId IS NULL OR @RoleId<=0
        THROW 51312,'SPEC015: los identificadores de usuario y rol son obligatorios.',1;

    IF @Action='STATUS'
    BEGIN
        DECLARE @StatusApplicationId UNIQUEIDENTIFIER,@StatusApplicationName NVARCHAR(200),@StatusApplicationCode NVARCHAR(100),@StatusActiveScreenCount INT;
        SELECT @StatusApplicationId=a.Id,@StatusApplicationName=a.Name,@StatusApplicationCode=a.Code,
            @StatusActiveScreenCount=COUNT(DISTINCT s.Id)
        FROM security.Users u
        JOIN security.Roles r ON r.Id=@RoleId
        JOIN security.Applications a ON a.Id=r.ApplicationId AND a.IsActive=1
        JOIN security.RoleScreens rs ON rs.RoleId=r.Id
        JOIN security.Screens s ON s.Id=rs.ScreenId AND s.ApplicationId=a.Id AND s.IsActive=1
        WHERE u.Id=@UserId AND u.IsActive=1 AND u.IsBlocked=0 AND u.IsDeleted=0 AND u.EmailActivated=1 AND u.SalesActivationStatus=1
        GROUP BY a.Id,a.Name,a.Code;
        IF @StatusApplicationId IS NULL THROW 51311,'SPEC015: la pareja no es elegible.',1;

        DECLARE @StatusMembershipState VARCHAR(16)='MISSING',@StatusAssigned BIT=0;
        SELECT @StatusMembershipState=CASE WHEN au.IsActive=1 THEN 'ACTIVE' ELSE 'INACTIVE' END
        FROM security.ApplicationUsers au WHERE au.ApplicationId=@StatusApplicationId AND au.UserId=@UserId;
        IF EXISTS(SELECT 1 FROM security.UserRoles ur WHERE ur.ApplicationId=@StatusApplicationId AND ur.UserId=@UserId AND ur.RoleId=@RoleId) SET @StatusAssigned=1;
        SELECT CASE WHEN @StatusAssigned=1 AND @StatusMembershipState<>'ACTIVE' THEN 'INTEGRITY_CONFLICT'
                    WHEN @StatusAssigned=1 THEN 'ASSIGNED' ELSE 'MISSING' END AS State,
            @StatusMembershipState AS MembershipState,@UserId AS UserId,@RoleId AS RoleId,@StatusApplicationId AS ApplicationId,
            @StatusApplicationName AS ApplicationName,@StatusApplicationCode AS ApplicationCode,@StatusActiveScreenCount AS ActiveScreenCount;
        RETURN;
    END;

    SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
    BEGIN TRY
        BEGIN TRANSACTION;
        DECLARE @ApplicationId UNIQUEIDENTIFIER,@ApplicationName NVARCHAR(200),@ApplicationCode NVARCHAR(100),@ActiveScreenCount INT;
        SELECT @ApplicationId=a.Id,@ApplicationName=a.Name,@ApplicationCode=a.Code,@ActiveScreenCount=COUNT(DISTINCT s.Id)
        FROM security.Users u WITH(UPDLOCK,HOLDLOCK)
        JOIN security.Roles r WITH(UPDLOCK,HOLDLOCK) ON r.Id=@RoleId
        JOIN security.Applications a WITH(UPDLOCK,HOLDLOCK) ON a.Id=r.ApplicationId AND a.IsActive=1
        JOIN security.RoleScreens rs WITH(HOLDLOCK) ON rs.RoleId=r.Id
        JOIN security.Screens s WITH(HOLDLOCK) ON s.Id=rs.ScreenId AND s.ApplicationId=a.Id AND s.IsActive=1
        WHERE u.Id=@UserId AND u.IsActive=1 AND u.IsBlocked=0 AND u.IsDeleted=0 AND u.EmailActivated=1 AND u.SalesActivationStatus=1
        GROUP BY a.Id,a.Name,a.Code;
        IF @ApplicationId IS NULL THROW 51311,'SPEC015: la pareja no es elegible.',1;

        DECLARE @MembershipState VARCHAR(16)='MISSING',@Assigned BIT=0;
        SELECT @MembershipState=CASE WHEN au.IsActive=1 THEN 'ACTIVE' ELSE 'INACTIVE' END
        FROM security.ApplicationUsers au WITH(UPDLOCK,HOLDLOCK) WHERE au.ApplicationId=@ApplicationId AND au.UserId=@UserId;
        SELECT @Assigned=1 FROM security.UserRoles ur WITH(UPDLOCK,HOLDLOCK)
        WHERE ur.ApplicationId=@ApplicationId AND ur.UserId=@UserId AND ur.RoleId=@RoleId;
        IF @Assigned=1 AND @MembershipState<>'ACTIVE' THROW 51314,'SPEC015: UserRole sin membresía activa.',1;
        IF @MembershipState='INACTIVE' THROW 51313,'SPEC015: membresía inactiva; no se reactiva.',1;

        IF @Assigned=1
        BEGIN
            COMMIT TRANSACTION;
            SELECT 'ALREADY_ASSIGNED' AS State,@MembershipState AS MembershipState,@UserId AS UserId,@RoleId AS RoleId,
                @ApplicationId AS ApplicationId,@ApplicationName AS ApplicationName,@ApplicationCode AS ApplicationCode,@ActiveScreenCount AS ActiveScreenCount;
            RETURN;
        END;

        IF @MembershipState='MISSING'
        BEGIN
            INSERT security.ApplicationUsers(ApplicationId,UserId,IsActive,JoinedAt)
            VALUES(@ApplicationId,@UserId,1,SYSUTCDATETIME());
            SET @MembershipState='ACTIVE';
        END;
        INSERT security.UserRoles(UserId,RoleId,AssignedAt,ApplicationId)
        VALUES(@UserId,@RoleId,SYSUTCDATETIME(),@ApplicationId);
        COMMIT TRANSACTION;
        SELECT 'CREATED' AS State,@MembershipState AS MembershipState,@UserId AS UserId,@RoleId AS RoleId,
            @ApplicationId AS ApplicationId,@ApplicationName AS ApplicationName,@ApplicationCode AS ApplicationCode,@ActiveScreenCount AS ActiveScreenCount;
    END TRY
    BEGIN CATCH
        IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH;
END;