/*
  DRAFT — SPEC 003. NO APLICADO.
  Sólo destino MarVirtualDb_Dev. Hace preflight para reutilizar una tabla
  equivalente y crea security.UserExternalIdentities sólo si no existe.
  Detener si se descubre otro candidato con las mismas columnas para revisión.
  No contiene ni almacena tokens, contraseñas o secretos Google.
*/
SET NOCOUNT ON;
SET XACT_ABORT ON;

IF DB_NAME() <> N'MarVirtualDb_Dev'
    THROW 51000, N'SPEC003: target must be MarVirtualDb_Dev; no changes applied.', 1;

IF SCHEMA_ID(N'security') IS NULL
    THROW 51001, N'SPEC003: security schema not found; no changes applied.', 1;

IF OBJECT_ID(N'security.Users', N'U') IS NULL
    THROW 51002, N'SPEC003: security.Users not found; no changes applied.', 1;

IF NOT EXISTS (
    SELECT 1 FROM sys.columns c
    WHERE c.object_id = OBJECT_ID(N'security.Users')
      AND c.name = N'Id'
      AND c.system_type_id = TYPE_ID(N'uniqueidentifier')
      AND c.is_nullable = 0
)
    THROW 51003, N'SPEC003: security.Users.Id type differs from reviewed source; no changes applied.', 1;

DECLARE @IdentityObjectId int = OBJECT_ID(N'security.UserExternalIdentities', N'U');
DECLARE @CandidateCount int;

IF @IdentityObjectId IS NULL
BEGIN
    SELECT @CandidateCount = COUNT(*)
    FROM sys.tables t
    WHERE t.schema_id = SCHEMA_ID(N'security')
      AND EXISTS (SELECT 1 FROM sys.columns c WHERE c.object_id=t.object_id AND c.name=N'UserId')
      AND EXISTS (SELECT 1 FROM sys.columns c WHERE c.object_id=t.object_id AND c.name=N'Provider')
      AND EXISTS (SELECT 1 FROM sys.columns c WHERE c.object_id=t.object_id AND c.name=N'ProviderSubject');

    IF @CandidateCount > 0
        THROW 51004, N'SPEC003: possible external identity table found under another name; inspect and reuse before creating.', 1;

    BEGIN TRY
        BEGIN TRANSACTION;

        CREATE TABLE [security].[UserExternalIdentities]
        (
            [UserId] UNIQUEIDENTIFIER NOT NULL,
            [Provider] NVARCHAR(32) NOT NULL,
            [ProviderSubject] NVARCHAR(255) COLLATE Latin1_General_100_BIN2 NOT NULL,
            [CreatedAt] DATETIME2(7) NOT NULL
                CONSTRAINT [DF_UserExternalIdentities_CreatedAt] DEFAULT (SYSUTCDATETIME()),
            CONSTRAINT [PK_UserExternalIdentities]
                PRIMARY KEY CLUSTERED ([Provider] ASC, [ProviderSubject] ASC),
            CONSTRAINT [FK_UserExternalIdentities_Users]
                FOREIGN KEY ([UserId]) REFERENCES [security].[Users] ([Id])
        );

        EXEC sys.sp_addextendedproperty
            @name = N'SPEC003_Migration',
            @value = N'001-user-external-identities-created-by-spec003',
            @level0type = N'SCHEMA', @level0name = N'security',
            @level1type = N'TABLE', @level1name = N'UserExternalIdentities';

        COMMIT TRANSACTION;
        SELECT N'CREATED' AS [MigrationResult], N'MarVirtualDb_Dev' AS [DatabaseName];
        RETURN;
    END TRY
    BEGIN CATCH
        IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH;
END;

/* If the named object already exists, reuse it only when its shape meets the
   requested contract. This branch makes no changes and does not add marker. */
DECLARE @Columns int, @PrimaryKeyId int, @ValidForeignKey bit = 0, @ValidDefault bit = 0;
SELECT @Columns = COUNT(*) FROM sys.columns WHERE object_id = @IdentityObjectId;

IF @Columns <> 4
    THROW 51005, N'SPEC003: existing named table has extra/missing fields; inspect before reuse.', 1;

IF NOT EXISTS (
    SELECT 1 FROM sys.columns c
    WHERE c.object_id=@IdentityObjectId AND c.name=N'UserId'
      AND c.system_type_id=TYPE_ID(N'uniqueidentifier') AND c.is_nullable=0
      AND c.user_type_id=(SELECT user_type_id FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Users') AND name=N'Id')
)
    THROW 51006, N'SPEC003: existing UserId is not required type or nullable.', 1;

IF NOT EXISTS (
    SELECT 1 FROM sys.columns c JOIN sys.types ty ON ty.user_type_id=c.user_type_id
    WHERE c.object_id=@IdentityObjectId AND c.name=N'Provider' AND c.is_nullable=0
      AND ty.name IN (N'char',N'varchar',N'nchar',N'nvarchar')
      AND ((ty.name IN (N'char',N'varchar') AND c.max_length>=6)
        OR (ty.name IN (N'nchar',N'nvarchar') AND c.max_length>=12))
)
    THROW 51007, N'SPEC003: existing Provider must be required text with room for Google.', 1;

IF NOT EXISTS (
    SELECT 1 FROM sys.columns c JOIN sys.types ty ON ty.user_type_id=c.user_type_id
    WHERE c.object_id=@IdentityObjectId AND c.name=N'ProviderSubject' AND c.is_nullable=0
      AND ty.name IN (N'char',N'varchar',N'nchar',N'nvarchar')
      AND ((ty.name IN (N'char',N'varchar') AND c.max_length>=255)
        OR (ty.name IN (N'nchar',N'nvarchar') AND c.max_length>=510))
)
    THROW 51008, N'SPEC003: existing ProviderSubject must be required text with room for Google sub values.', 1;

IF NOT EXISTS (
    SELECT 1 FROM sys.columns c JOIN sys.types ty ON ty.user_type_id=c.user_type_id
    WHERE c.object_id=@IdentityObjectId AND c.name=N'CreatedAt' AND c.is_nullable=0 AND ty.name=N'datetime2'
)
    THROW 51009, N'SPEC003: existing CreatedAt must be required datetime2 UTC.', 1;

IF EXISTS (
    SELECT 1 FROM sys.columns c
    WHERE c.object_id=@IdentityObjectId
      AND (c.name LIKE N'%token%' OR c.name LIKE N'%password%' OR c.name LIKE N'%secret%')
)
    THROW 51010, N'SPEC003: existing identity table contains a forbidden sensitive field.', 1;

SELECT @PrimaryKeyId=i.index_id
FROM sys.indexes i
WHERE i.object_id=@IdentityObjectId AND i.is_primary_key=1
  AND (SELECT COUNT(*) FROM sys.index_columns ic WHERE ic.object_id=i.object_id AND ic.index_id=i.index_id AND ic.key_ordinal>0)=2
  AND EXISTS (SELECT 1 FROM sys.index_columns ic JOIN sys.columns c ON c.object_id=ic.object_id AND c.column_id=ic.column_id WHERE ic.object_id=i.object_id AND ic.index_id=i.index_id AND ic.key_ordinal=1 AND c.name=N'Provider')
  AND EXISTS (SELECT 1 FROM sys.index_columns ic JOIN sys.columns c ON c.object_id=ic.object_id AND c.column_id=ic.column_id WHERE ic.object_id=i.object_id AND ic.index_id=i.index_id AND ic.key_ordinal=2 AND c.name=N'ProviderSubject');

IF @PrimaryKeyId IS NULL
    THROW 51011, N'SPEC003: existing primary key is not (Provider, ProviderSubject).', 1;

IF EXISTS (
    SELECT 1 FROM sys.foreign_key_columns fkc
    WHERE fkc.parent_object_id=@IdentityObjectId
      AND fkc.parent_column_id=(SELECT column_id FROM sys.columns WHERE object_id=@IdentityObjectId AND name=N'UserId')
      AND fkc.referenced_object_id=OBJECT_ID(N'security.Users')
      AND fkc.referenced_column_id=(SELECT column_id FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Users') AND name=N'Id')
)
    SET @ValidForeignKey=1;

IF @ValidForeignKey=0
    THROW 51012, N'SPEC003: existing table lacks UserId FK to security.Users(Id).', 1;

IF EXISTS (
    SELECT 1 FROM sys.default_constraints d
    JOIN sys.columns c ON c.object_id=d.parent_object_id AND c.column_id=d.parent_column_id
    WHERE d.parent_object_id=@IdentityObjectId AND c.name=N'CreatedAt'
      AND LOWER(d.definition) LIKE N'%sysutcdatetime%'
)
    SET @ValidDefault=1;

IF @ValidDefault=0
    THROW 51013, N'SPEC003: existing CreatedAt default is not UTC; inspect before reuse.', 1;

SELECT N'REUSED' AS [MigrationResult], N'MarVirtualDb_Dev' AS [DatabaseName];
