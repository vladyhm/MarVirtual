/*
SPEC010 / T006 — BORRADOR PARA REVISION
Estado: NO APLICADO. Requiere revision del esquema/rollback y autorizacion PO
de la ejecucion SQL concreta. Solo crea el almacen operativo de Screens.
No modifica SP existentes, seguridad.Screens ni RoleScreens.
*/
SET NOCOUNT ON;
SET XACT_ABORT ON;

IF SCHEMA_ID(N'MARVIRTUAL') IS NULL
    THROW 51000, 'T006 precondition: schema MARVIRTUAL is missing.', 1;

IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistrationOperations', N'U') IS NOT NULL
    THROW 51001, 'T006 precondition: ScreenRegistrationOperations already exists.', 1;

IF OBJECT_ID(N'security.Applications', N'U') IS NULL
   OR COL_LENGTH(N'security.Applications', N'Id') IS NULL
   OR OBJECT_ID(N'security.Screens', N'U') IS NULL
   OR COL_LENGTH(N'security.Screens', N'Id') IS NULL
    THROW 51002, 'T006 precondition: expected security catalog tables are missing.', 1;

BEGIN TRANSACTION;

CREATE TABLE [MARVIRTUAL].[ScreenRegistrationOperations]
(
    [OperationId] uniqueidentifier NOT NULL,
    [UserId] uniqueidentifier NOT NULL,
    [SessionApplicationId] uniqueidentifier NOT NULL,
    [CreationRequestId] uniqueidentifier NOT NULL,
    [ConversationId] uniqueidentifier NOT NULL,
    [ViewId] uniqueidentifier NOT NULL,
    [TargetApplicationId] uniqueidentifier NULL,
    [Code] nvarchar(80) NULL,
    [Route] nvarchar(200) NULL,
    [Title] nvarchar(120) NULL,
    [SortOrder] int NULL,
    [CurrentStep] varchar(24) NOT NULL,
    [Status] varchar(12) NOT NULL,
    [Revision] int NOT NULL
        CONSTRAINT [DF_ScreenRegistrationOperations_Revision] DEFAULT (1),
    [CreatedAtUtc] datetime2(7) NOT NULL
        CONSTRAINT [DF_ScreenRegistrationOperations_CreatedAtUtc] DEFAULT (sysutcdatetime()),
    [UpdatedAtUtc] datetime2(7) NOT NULL
        CONSTRAINT [DF_ScreenRegistrationOperations_UpdatedAtUtc] DEFAULT (sysutcdatetime()),
    [ExpiresAtUtc] datetime2(7) NOT NULL,
    [ResultScreenId] int NULL,
    [RowVersion] rowversion NOT NULL,

    CONSTRAINT [PK_ScreenRegistrationOperations]
        PRIMARY KEY CLUSTERED ([OperationId]),
    CONSTRAINT [UQ_ScreenRegistrationOperations_OwnerRequest]
        UNIQUE ([UserId], [SessionApplicationId], [CreationRequestId]),
    CONSTRAINT [FK_ScreenRegistrationOperations_User]
        FOREIGN KEY ([UserId]) REFERENCES [security].[Users]([Id]),
    CONSTRAINT [FK_ScreenRegistrationOperations_SessionApplication]
        FOREIGN KEY ([SessionApplicationId]) REFERENCES [security].[Applications]([Id]),
    CONSTRAINT [FK_ScreenRegistrationOperations_TargetApplication]
        FOREIGN KEY ([TargetApplicationId]) REFERENCES [security].[Applications]([Id]),
    CONSTRAINT [FK_ScreenRegistrationOperations_ResultScreen]
        FOREIGN KEY ([ResultScreenId]) REFERENCES [security].[Screens]([Id]),
    CONSTRAINT [CK_ScreenRegistrationOperations_Status]
        CHECK ([Status] IN ('PENDING', 'COMMITTED', 'CANCELLED', 'EXPIRED')),
    CONSTRAINT [CK_ScreenRegistrationOperations_CurrentStep]
        CHECK ([CurrentStep] IN ('APPLICATION', 'CODE', 'ROUTE', 'TITLE_OPTIONAL', 'SORT_ORDER_OPTIONAL', 'REVIEW', 'DONE')),
    CONSTRAINT [CK_ScreenRegistrationOperations_Revision]
        CHECK ([Revision] >= 1),
    CONSTRAINT [CK_ScreenRegistrationOperations_Result]
        CHECK
        (
            ([Status] = 'COMMITTED' AND [ResultScreenId] IS NOT NULL)
            OR ([Status] <> 'COMMITTED' AND [ResultScreenId] IS NULL)
        )
);

CREATE INDEX [IX_ScreenRegistrationOperations_Expiry]
    ON [MARVIRTUAL].[ScreenRegistrationOperations] ([Status], [ExpiresAtUtc])
        INCLUDE ([OperationId], [UserId], [SessionApplicationId]);

CREATE INDEX [IX_ScreenRegistrationOperations_OwnerStatus]
    ON [MARVIRTUAL].[ScreenRegistrationOperations]
       ([UserId], [SessionApplicationId], [Status], [CreatedAtUtc] DESC);

COMMIT TRANSACTION;
