-- SPEC007 fixture-only batch. Invoked with typed parameters by Invoke-Spec007Fixture.ps1.
-- No schema changes, account mutations or writes to CompanyApplications.
SET NOCOUNT ON;
SET XACT_ABORT ON;
IF @@TRANCOUNT=0 THROW 51900,'SPEC007_FIXTURE_TRANSACTION_REQUIRED',1;
IF @Mode NOT IN(N'Load',N'Verify',N'Reset') OR ISJSON(@ManifestJson)<>1
    THROW 51901,'SPEC007_FIXTURE_INPUT_INVALID',1;
DECLARE @RunId uniqueidentifier=TRY_CONVERT(uniqueidentifier,JSON_VALUE(@ManifestJson,'$.RunId'));
DECLARE @Tag nvarchar(32)=LOWER(REPLACE(CONVERT(nvarchar(36),@RunId),N'-',N''));
DECLARE @CodePrefix nvarchar(40)=N'S007_'+@Tag+N'_';
DECLARE @NamePrefix nvarchar(50)=N'SPEC007 '+@Tag+N' ';
IF @RunId IS NULL OR JSON_VALUE(@ManifestJson,'$.Spec')<>N'007'
    THROW 51902,'SPEC007_FIXTURE_RUN_INVALID',1;
DECLARE @LockResult int;
DECLARE @LockName nvarchar(255)=N'SPEC007Fixture:'+CONVERT(nvarchar(36),@RunId);
EXEC @LockResult=sys.sp_getapplock @Resource=@LockName,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
IF @LockResult<0 THROW 51903,'SPEC007_FIXTURE_BUSY',1;
IF OBJECT_ID(N'security.GeneralCompanies',N'U') IS NULL OR OBJECT_ID(N'security.CompanyApplications',N'U') IS NULL
    THROW 51904,'SPEC007_FIXTURE_SCHEMA_MISSING',1;
IF @Mode=N'Reset' AND ISNULL(HAS_PERMS_BY_NAME(DB_NAME(),N'DATABASE',N'VIEW DEFINITION'),0)<>1
    THROW 51925,'SPEC007_FIXTURE_METADATA_PERMISSION_REQUIRED',1;
IF @Mode=N'Reset' AND EXISTS(SELECT 1 FROM sys.foreign_keys WHERE referenced_object_id IN(
    OBJECT_ID(N'security.GeneralCompanies'),OBJECT_ID(N'MARVIRTUAL.CompanyRegistrationViews'),OBJECT_ID(N'MARVIRTUAL.CompanyRegistrationOperations')) AND delete_referential_action<>0)
    THROW 51926,'SPEC007_FIXTURE_CASCADE_RESET_DENIED',1;
IF @Mode IN(N'Load',N'Reset') AND EXISTS(SELECT 1 FROM sys.triggers WHERE parent_id IN(
    OBJECT_ID(N'security.GeneralCompanies'),OBJECT_ID(N'MARVIRTUAL.CompanyRegistrationViews'),OBJECT_ID(N'MARVIRTUAL.CompanyRegistrationOperations')) AND is_disabled=0)
    THROW 51927,'SPEC007_FIXTURE_TRIGGER_MUTATION_DENIED',1;

DECLARE @Companies table([Key] nvarchar(40) PRIMARY KEY,Id uniqueidentifier NULL,Code nvarchar(50),Name nvarchar(100),IsActive bit,CreatedAt datetime2(7) NULL);
INSERT @Companies([Key],Id,Code,Name,IsActive,CreatedAt)
SELECT [Key],Id,Code,Name,IsActive,CreatedAt FROM OPENJSON(@ManifestJson,'$.Companies')
WITH([Key] nvarchar(40),Id uniqueidentifier,Code nvarchar(50),Name nvarchar(100),IsActive bit,CreatedAt datetime2(7));
DECLARE @CandidateCode nvarchar(50)=JSON_VALUE(@ManifestJson,'$.Candidate.Code');
DECLARE @CandidateName nvarchar(100)=JSON_VALUE(@ManifestJson,'$.Candidate.Name');
DECLARE @CandidateId uniqueidentifier=TRY_CONVERT(uniqueidentifier,JSON_VALUE(@ManifestJson,'$.Candidate.Id'));
DECLARE @CandidateCreatedAt datetime2(7)=TRY_CONVERT(datetime2(7),JSON_VALUE(@ManifestJson,'$.Candidate.CreatedAt'));
IF (SELECT COUNT(*) FROM @Companies)<>7 OR EXISTS(SELECT 1 FROM @Companies WHERE
    LEFT(Code,LEN(@CodePrefix)) COLLATE Latin1_General_100_BIN2<>@CodePrefix COLLATE Latin1_General_100_BIN2 OR
    LEFT(Name,DATALENGTH(@NamePrefix)/2) COLLATE Latin1_General_100_BIN2<>@NamePrefix COLLATE Latin1_General_100_BIN2 OR
    Code IS NULL OR Name IS NULL OR IsActive IS NULL)
    OR LEFT(@CandidateCode,LEN(@CodePrefix)) COLLATE Latin1_General_100_BIN2<>@CodePrefix COLLATE Latin1_General_100_BIN2
    OR LEFT(@CandidateName,DATALENGTH(@NamePrefix)/2) COLLATE Latin1_General_100_BIN2<>@NamePrefix COLLATE Latin1_General_100_BIN2
    OR @CandidateCode IS NULL OR @CandidateName IS NULL
    THROW 51905,'SPEC007_FIXTURE_OWNERSHIP_INVALID',1;
IF EXISTS(SELECT Code COLLATE SQL_Latin1_General_CP1_CI_AS FROM @Companies GROUP BY Code COLLATE SQL_Latin1_General_CP1_CI_AS HAVING COUNT(*)>1)
 OR EXISTS(SELECT Name COLLATE SQL_Latin1_General_CP1_CI_AS FROM @Companies GROUP BY Name COLLATE SQL_Latin1_General_CP1_CI_AS HAVING COUNT(*)>1)
    THROW 51906,'SPEC007_FIXTURE_COLLISION_INVALID',1;

DECLARE @AppsJson nvarchar(max)=(SELECT ca.* FROM security.CompanyApplications ca ORDER BY ca.GeneralCompanyId,ca.ApplicationId FOR JSON PATH,INCLUDE_NULL_VALUES);
DECLARE @AppsDigest varchar(64)=CONVERT(varchar(64),HASHBYTES('SHA2_256',COALESCE(@AppsJson,N'[]')),2);
DECLARE @SavedAppsDigest varchar(64)=JSON_VALUE(@ManifestJson,'$.CompanyApplicationsDigest');
IF @Mode<>N'Load' AND @SavedAppsDigest IS NOT NULL AND @SavedAppsDigest<>@AppsDigest
    THROW 51907,'SPEC007_FIXTURE_ASSIGNMENTS_CHANGED',1;

IF @Mode=N'Load'
BEGIN
    -- Reserve all exact keys before inserting; no deletion or cleanup on collision.
    IF EXISTS(SELECT 1 FROM security.GeneralCompanies g WITH(UPDLOCK,HOLDLOCK) WHERE EXISTS(
        SELECT 1 FROM @Companies f WHERE g.Code COLLATE SQL_Latin1_General_CP1_CI_AS=f.Code OR g.Name COLLATE SQL_Latin1_General_CP1_CI_AS=f.Name)
        OR g.Code COLLATE SQL_Latin1_General_CP1_CI_AS=@CandidateCode OR g.Name COLLATE SQL_Latin1_General_CP1_CI_AS=@CandidateName)
        THROW 51908,'SPEC007_FIXTURE_RESERVED_KEY_EXISTS',1;
    INSERT security.GeneralCompanies(Code,Name,IsActive) SELECT Code,Name,IsActive FROM @Companies;
    UPDATE f SET Id=g.Id,CreatedAt=g.CreatedAt FROM @Companies f JOIN security.GeneralCompanies g ON g.Code=f.Code;
    SET @ManifestJson=JSON_MODIFY(@ManifestJson,'$.LoadedAtUtc',CONVERT(nvarchar(33),SYSUTCDATETIME(),126));
    SET @ManifestJson=JSON_MODIFY(@ManifestJson,'$.CompanyApplicationsDigest',@AppsDigest);
END
ELSE
BEGIN
    IF @Mode=N'Reset' AND NOT EXISTS(SELECT 1 FROM security.GeneralCompanies g JOIN @Companies f ON g.Id=f.Id)
        AND NOT EXISTS(SELECT 1 FROM security.GeneralCompanies WHERE Code=@CandidateCode OR Name=@CandidateName OR Id=@CandidateId)
    BEGIN
        -- Recover an uncommitted Load or a completed Reset whose final receipt was interrupted.
        IF EXISTS(SELECT 1 FROM OPENJSON(@ManifestJson,'$.Views'))
           AND EXISTS(SELECT 1 FROM MARVIRTUAL.CompanyRegistrationViews v JOIN OPENJSON(@ManifestJson,'$.Views') j ON v.ViewId=TRY_CONVERT(uniqueidentifier,j.[value]))
            THROW 51924,'SPEC007_FIXTURE_RESET_RECEIPT_INCONSISTENT',1;
        IF EXISTS(SELECT 1 FROM OPENJSON(@ManifestJson,'$.Operations'))
           AND EXISTS(SELECT 1 FROM MARVIRTUAL.CompanyRegistrationOperations o JOIN OPENJSON(@ManifestJson,'$.Operations') j ON o.OperationId=TRY_CONVERT(uniqueidentifier,j.[value]))
            THROW 51924,'SPEC007_FIXTURE_RESET_RECEIPT_INCONSISTENT',1;
        SET @ManifestJson=JSON_MODIFY(@ManifestJson,'$.State',N'RESET');
        SELECT @ManifestJson AS ManifestJson;
        RETURN;
    END
    IF EXISTS(SELECT 1 FROM @Companies f LEFT JOIN security.GeneralCompanies g WITH(UPDLOCK,HOLDLOCK) ON g.Id=f.Id
       WHERE g.Id IS NULL OR g.Code COLLATE Latin1_General_100_BIN2<>f.Code COLLATE Latin1_General_100_BIN2
       OR g.Name COLLATE Latin1_General_100_BIN2<>f.Name COLLATE Latin1_General_100_BIN2 OR g.IsActive<>f.IsActive OR g.CreatedAt<>f.CreatedAt)
        THROW 51909,'SPEC007_FIXTURE_CONTROL_CONTENT_CHANGED',1;
END

DECLARE @CandidateCount int=(SELECT COUNT(*) FROM security.GeneralCompanies WITH(UPDLOCK,HOLDLOCK) WHERE Code=@CandidateCode OR Name=@CandidateName);
IF @Mode=N'Verify'
BEGIN
    IF @CandidateCount<>@ExpectedNewCompanyCount THROW 51910,'SPEC007_FIXTURE_CANDIDATE_COUNT_MISMATCH',1;
    IF @CandidateCount=1
    BEGIN
        IF EXISTS(SELECT 1 FROM security.GeneralCompanies WHERE (Code=@CandidateCode OR Name=@CandidateName)
            AND (Code COLLATE Latin1_General_100_BIN2<>@CandidateCode COLLATE Latin1_General_100_BIN2
            OR Name COLLATE Latin1_General_100_BIN2<>@CandidateName COLLATE Latin1_General_100_BIN2 OR IsActive<>1))
            THROW 51911,'SPEC007_FIXTURE_CANDIDATE_CONTENT_INVALID',1;
        SELECT @CandidateId=Id,@CandidateCreatedAt=CreatedAt FROM security.GeneralCompanies WHERE Code=@CandidateCode AND Name=@CandidateName;
        IF @CandidateCreatedAt<TRY_CONVERT(datetime2(7),JSON_VALUE(@ManifestJson,'$.LoadedAtUtc')) THROW 51912,'SPEC007_FIXTURE_CANDIDATE_PREDATES_RUN',1;
        SET @ManifestJson=JSON_MODIFY(@ManifestJson,'$.Candidate.Id',CONVERT(nvarchar(36),@CandidateId));
        SET @ManifestJson=JSON_MODIFY(@ManifestJson,'$.Candidate.CreatedAt',CONVERT(nvarchar(33),@CandidateCreatedAt,126));
    END
END
IF @Mode=N'Reset' AND @CandidateCount>0
BEGIN
    IF @CandidateId IS NULL OR @CandidateCount<>1 OR NOT EXISTS(SELECT 1 FROM security.GeneralCompanies WHERE Id=@CandidateId
       AND Code COLLATE Latin1_General_100_BIN2=@CandidateCode COLLATE Latin1_General_100_BIN2
       AND Name COLLATE Latin1_General_100_BIN2=@CandidateName COLLATE Latin1_General_100_BIN2 AND IsActive=1 AND CreatedAt=@CandidateCreatedAt)
        THROW 51913,'SPEC007_FIXTURE_CANDIDATE_NOT_RECORDED',1;
END
IF @Mode=N'Reset' AND @CandidateId IS NOT NULL AND @CandidateCount=0
    THROW 51923,'SPEC007_FIXTURE_RECORDED_CANDIDATE_MISSING',1;
IF EXISTS(SELECT 1 FROM security.CompanyApplications ca WHERE ca.GeneralCompanyId=@CandidateId
    OR ca.GeneralCompanyId IN(SELECT Id FROM @Companies))
    THROW 51914,'SPEC007_FIXTURE_COMPANY_HAS_ASSIGNMENTS',1;

DECLARE @Views table(ViewId uniqueidentifier PRIMARY KEY);
DECLARE @Operations table(OperationId uniqueidentifier PRIMARY KEY);
INSERT @Views SELECT TRY_CONVERT(uniqueidentifier,[value]) FROM OPENJSON(@ManifestJson,'$.Views');
INSERT @Operations SELECT TRY_CONVERT(uniqueidentifier,[value]) FROM OPENJSON(@ManifestJson,'$.Operations');
IF @Mode=N'Verify'
BEGIN
    INSERT @Views SELECT DISTINCT TRY_CONVERT(uniqueidentifier,j.[value]) FROM OPENJSON(@TrackViews) j WHERE NOT EXISTS(SELECT 1 FROM @Views v WHERE v.ViewId=TRY_CONVERT(uniqueidentifier,j.[value]));
    INSERT @Operations SELECT DISTINCT TRY_CONVERT(uniqueidentifier,j.[value]) FROM OPENJSON(@TrackOperations) j WHERE NOT EXISTS(SELECT 1 FROM @Operations o WHERE o.OperationId=TRY_CONVERT(uniqueidentifier,j.[value]));
END
IF EXISTS(SELECT 1 FROM @Views) OR EXISTS(SELECT 1 FROM @Operations)
BEGIN
    IF OBJECT_ID(N'MARVIRTUAL.CompanyRegistrationViews',N'U') IS NULL OR OBJECT_ID(N'MARVIRTUAL.CompanyRegistrationOperations',N'U') IS NULL
        THROW 51915,'SPEC007_FIXTURE_OPERATION_SCHEMA_MISSING',1;
    DECLARE @OperatorUserId uniqueidentifier=TRY_CONVERT(uniqueidentifier,JSON_VALUE(@ManifestJson,'$.Identity.OperatorUserId'));
    DECLARE @OperatorApplicationId uniqueidentifier=TRY_CONVERT(uniqueidentifier,JSON_VALUE(@ManifestJson,'$.Identity.OperatorApplicationId'));
    DECLARE @ConversationId uniqueidentifier=TRY_CONVERT(uniqueidentifier,JSON_VALUE(@ManifestJson,'$.Identity.ConversationId'));
    IF @OperatorUserId IS NULL OR @OperatorApplicationId IS NULL OR @ConversationId IS NULL
       OR @OperatorUserId='00000000-0000-0000-0000-000000000000' OR @OperatorApplicationId='00000000-0000-0000-0000-000000000000' OR @ConversationId='00000000-0000-0000-0000-000000000000'
        THROW 51916,'SPEC007_FIXTURE_OPERATION_IDENTITY_REQUIRED',1;
    IF EXISTS(SELECT 1 FROM @Views own LEFT JOIN MARVIRTUAL.CompanyRegistrationViews v WITH(UPDLOCK,HOLDLOCK) ON v.ViewId=own.ViewId
        WHERE v.ViewId IS NULL OR v.OperatorUserId<>@OperatorUserId OR v.OperatorApplicationId<>@OperatorApplicationId OR v.ConversationId<>@ConversationId)
        THROW 51917,'SPEC007_FIXTURE_FOREIGN_VIEW',1;
    IF EXISTS(SELECT 1 FROM @Operations own LEFT JOIN MARVIRTUAL.CompanyRegistrationOperations o WITH(UPDLOCK,HOLDLOCK) ON o.OperationId=own.OperationId
       WHERE o.OperationId IS NULL OR NOT EXISTS(SELECT 1 FROM @Views v WHERE v.ViewId=o.ViewId))
        THROW 51918,'SPEC007_FIXTURE_FOREIGN_OPERATION',1;
    IF @Mode=N'Reset'
    BEGIN
        IF EXISTS(SELECT 1 FROM MARVIRTUAL.CompanyRegistrationOperations o JOIN @Views v ON o.ViewId=v.ViewId
            WHERE NOT EXISTS(SELECT 1 FROM @Operations own WHERE own.OperationId=o.OperationId))
            THROW 51919,'SPEC007_FIXTURE_UNTRACKED_OPERATION',1;
        IF EXISTS(SELECT 1 FROM MARVIRTUAL.CompanyRegistrationOperations o JOIN @Operations own ON o.OperationId=own.OperationId
            WHERE o.CompanyId IS NOT NULL AND (@CandidateId IS NULL OR o.CompanyId<>@CandidateId))
            THROW 51920,'SPEC007_FIXTURE_OPERATION_FOREIGN_COMPANY',1;
        DELETE o FROM MARVIRTUAL.CompanyRegistrationOperations o JOIN @Operations own ON o.OperationId=own.OperationId;
        DELETE v FROM MARVIRTUAL.CompanyRegistrationViews v JOIN @Views own ON v.ViewId=own.ViewId;
    END
END

IF @Mode=N'Reset'
BEGIN
    -- Inspect every inbound FK, including unknown business modules, then abort rather than cascade.
    DECLARE @IdsJson nvarchar(max)=(SELECT own.Id FROM (SELECT Id FROM @Companies UNION ALL SELECT @CandidateId WHERE @CandidateId IS NOT NULL) own FOR JSON PATH);
    DECLARE @Schema sysname,@Table sysname,@Column sysname,@Sql nvarchar(max),@Referenced bit;
    IF EXISTS(SELECT 1 FROM sys.foreign_keys fk JOIN sys.foreign_key_columns fc ON fc.constraint_object_id=fk.object_id
       WHERE fk.referenced_object_id=OBJECT_ID(N'security.GeneralCompanies') AND (fc.constraint_column_id<>1 OR COL_NAME(fc.referenced_object_id,fc.referenced_column_id)<>N'Id'))
        THROW 51921,'SPEC007_FIXTURE_UNSUPPORTED_INBOUND_FK',1;
    DECLARE fk CURSOR LOCAL FAST_FORWARD FOR
        SELECT OBJECT_SCHEMA_NAME(fc.parent_object_id),OBJECT_NAME(fc.parent_object_id),COL_NAME(fc.parent_object_id,fc.parent_column_id)
        FROM sys.foreign_key_columns fc WHERE fc.referenced_object_id=OBJECT_ID(N'security.GeneralCompanies');
    OPEN fk;FETCH NEXT FROM fk INTO @Schema,@Table,@Column;
    WHILE @@FETCH_STATUS=0
    BEGIN
        SET @Referenced=0;
        SET @Sql=N'SELECT @found=CASE WHEN EXISTS(SELECT 1 FROM '+QUOTENAME(@Schema)+N'.'+QUOTENAME(@Table)+N' r JOIN OPENJSON(@ids) WITH(Id uniqueidentifier) own ON r.'+QUOTENAME(@Column)+N'=own.Id) THEN 1 ELSE 0 END;';
        EXEC sys.sp_executesql @Sql,N'@ids nvarchar(max),@found bit OUTPUT',@ids=@IdsJson,@found=@Referenced OUTPUT;
        IF @Referenced=1 BEGIN CLOSE fk;DEALLOCATE fk;THROW 51922,'SPEC007_FIXTURE_FOREIGN_DEPENDENCY',1;END
        FETCH NEXT FROM fk INTO @Schema,@Table,@Column;
    END
    CLOSE fk;DEALLOCATE fk;
    DELETE g FROM security.GeneralCompanies g WHERE g.Id IN(SELECT Id FROM @Companies) OR g.Id=@CandidateId;
    SET @ManifestJson=JSON_MODIFY(@ManifestJson,'$.State',N'RESET');
END
ELSE
BEGIN
    SET @ManifestJson=JSON_MODIFY(@ManifestJson,'$.Companies',JSON_QUERY((SELECT [Key],CONVERT(nvarchar(36),Id) AS Id,Code,Name,IsActive,CONVERT(nvarchar(33),CreatedAt,126) AS CreatedAt FROM @Companies ORDER BY [Key] FOR JSON PATH,INCLUDE_NULL_VALUES)));
    SET @ManifestJson=JSON_MODIFY(@ManifestJson,'$.Views',JSON_QUERY(COALESCE((SELECT N'['+STRING_AGG(N'"'+CONVERT(nvarchar(max),ViewId)+N'"',N',')+N']' FROM @Views),N'[]')));
    SET @ManifestJson=JSON_MODIFY(@ManifestJson,'$.Operations',JSON_QUERY(COALESCE((SELECT N'['+STRING_AGG(N'"'+CONVERT(nvarchar(max),OperationId)+N'"',N',')+N']' FROM @Operations),N'[]')));
    SET @ManifestJson=JSON_MODIFY(@ManifestJson,'$.State',N'LOADED');
END
SET @ManifestJson=JSON_MODIFY(@ManifestJson,'$.LastVerification',CONVERT(nvarchar(33),SYSUTCDATETIME(),126));
SELECT @ManifestJson AS ManifestJson;
