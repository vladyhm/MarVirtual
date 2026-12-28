-- Faro Azure. Preparado 2026-12-16 America/Mexico_City. NO EJECUTADO. UTF-8.
IF DB_NAME()<>N'MarVirtualDb' THROW 52000,N'Destino requerido: MarVirtualDb.',1;
GO
SET ANSI_NULLS ON; SET QUOTED_IDENTIFIER ON; SET ANSI_PADDING ON; SET ANSI_WARNINGS ON; SET ARITHABORT ON; SET CONCAT_NULL_YIELDS_NULL ON; SET NUMERIC_ROUNDABORT OFF; SET XACT_ABORT ON;
GO
IF SCHEMA_ID(N'MARVIRTUAL') IS NULL EXEC(N'CREATE SCHEMA MARVIRTUAL AUTHORIZATION dbo');
GO
CREATE TABLE [MARVIRTUAL].[ApplicationRegistrationOperations] (
 [OperationId] [uniqueidentifier] NOT NULL CONSTRAINT [DF_ApplicationRegistrationOperations_Id] DEFAULT (newsequentialid()),
 [ViewId] [uniqueidentifier] NOT NULL,
 [Revision] [int] NOT NULL,
 [State] [varchar](16) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
 [OperationSlotKey] AS (case when [State]='READY' OR [State]='CAPTURING' then N'P:'+CONVERT([nvarchar](36),[ViewId]) else N'O:'+CONVERT([nvarchar](36),[OperationId]) end) PERSISTED,
 [Name] [nvarchar](100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
 [Code] [nvarchar](50) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
 [NameErrorCode] [varchar](32) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
 [CodeErrorCode] [varchar](32) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
 [LastRequestId] [uniqueidentifier] NULL,
 [ResultApplicationId] [uniqueidentifier] NULL,
 [CreatedAtUtc] [datetime2](7) NOT NULL CONSTRAINT [DF_ApplicationRegistrationOperations_Created] DEFAULT (sysutcdatetime()),
 [UpdatedAtUtc] [datetime2](7) NOT NULL CONSTRAINT [DF_ApplicationRegistrationOperations_Updated] DEFAULT (sysutcdatetime())
);
GO
CREATE TABLE [MARVIRTUAL].[ApplicationRegistrationViews] (
 [ViewId] [uniqueidentifier] NOT NULL CONSTRAINT [DF_ApplicationRegistrationViews_Id] DEFAULT (newsequentialid()),
 [OperatorUserId] [uniqueidentifier] NOT NULL,
 [OperatorApplicationId] [uniqueidentifier] NOT NULL,
 [ConversationId] [uniqueidentifier] NOT NULL,
 [ClientViewNonce] [uniqueidentifier] NOT NULL,
 [IsCurrent] [bit] NOT NULL CONSTRAINT [DF_ApplicationRegistrationViews_IsCurrent] DEFAULT ((1)),
 [CreatedAtUtc] [datetime2](7) NOT NULL CONSTRAINT [DF_ApplicationRegistrationViews_Created] DEFAULT (sysutcdatetime())
);
GO
CREATE TABLE [MARVIRTUAL].[ChatConversationContext] (
 [ConversationId] [uniqueidentifier] NOT NULL,
 [OwnerUserId] [uniqueidentifier] NOT NULL,
 [OwnerApplicationId] [uniqueidentifier] NOT NULL,
 [RelationCode] [varchar](32) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
 [DirectionCode] [varchar](32) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
 [SubjectQuery] [nvarchar](100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
 [CompanyQuery] [nvarchar](100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
 [ApplicationQuery] [nvarchar](100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
 [ListEntityOnly] [bit] NOT NULL CONSTRAINT [DF_MARVIRTUAL_ChatContext_ListOnly] DEFAULT ((0)),
 [ExpiresAtUtc] [datetime2](7) NOT NULL,
 [UpdatedAtUtc] [datetime2](7) NOT NULL CONSTRAINT [DF_MARVIRTUAL_ChatContext_Updated] DEFAULT (sysutcdatetime())
);
GO
CREATE TABLE [MARVIRTUAL].[ChatConversations] (
 [ConversationId] [uniqueidentifier] NOT NULL CONSTRAINT [DF_MARVIRTUAL_ChatConversations_Id] DEFAULT (newsequentialid()),
 [OwnerUserId] [uniqueidentifier] NOT NULL,
 [OwnerApplicationId] [uniqueidentifier] NOT NULL,
 [Title] [nvarchar](120) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
 [CreatedAt] [datetime2](7) NOT NULL CONSTRAINT [DF_MARVIRTUAL_ChatConversations_CreatedAt] DEFAULT (sysutcdatetime()),
 [UpdatedAt] [datetime2](7) NOT NULL CONSTRAINT [DF_MARVIRTUAL_ChatConversations_UpdatedAt] DEFAULT (sysutcdatetime())
);
GO
CREATE TABLE [MARVIRTUAL].[ChatMessages] (
 [MessageId] [bigint] IDENTITY(1,1) NOT NULL,
 [ConversationId] [uniqueidentifier] NOT NULL,
 [Sequence] [int] NOT NULL,
 [Role] [varchar](12) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
 [Content] [nvarchar](MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
 [Intent] [varchar](32) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
 [CreatedAt] [datetime2](7) NOT NULL CONSTRAINT [DF_MARVIRTUAL_ChatMessages_CreatedAt] DEFAULT (sysutcdatetime()),
 [PresentationJson] [nvarchar](MAX) COLLATE SQL_Latin1_General_CP1_CI_AS NULL
);
GO
CREATE TABLE [MARVIRTUAL].[CompanyRegistrationOperations] (
 [OperationId] [uniqueidentifier] NOT NULL CONSTRAINT [DF_CompanyRegistrationOperations_Id] DEFAULT (newsequentialid()),
 [ViewId] [uniqueidentifier] NOT NULL,
 [ClientRequestId] [uniqueidentifier] NOT NULL,
 [Revision] [int] NOT NULL,
 [State] [varchar](16) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
 [IsPending] AS (CONVERT([bit],case when [State]='READY' OR [State]='CAPTURING' then (1) else (0) end)) PERSISTED,
 [Code] [nvarchar](50) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
 [Name] [nvarchar](100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
 [CodeErrorCode] [nvarchar](32) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
 [NameErrorCode] [nvarchar](32) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
 [ExpiresAtUtc] [datetime2](7) NOT NULL,
 [CompanyId] [uniqueidentifier] NULL,
 [ResultCode] [nvarchar](50) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
 [ResultName] [nvarchar](100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
 [CreatedAtUtc] [datetime2](7) NOT NULL CONSTRAINT [DF_CompanyRegistrationOperations_CreatedAt] DEFAULT (sysutcdatetime()),
 [UpdatedAtUtc] [datetime2](7) NOT NULL CONSTRAINT [DF_CompanyRegistrationOperations_UpdatedAt] DEFAULT (sysutcdatetime())
);
GO
CREATE TABLE [MARVIRTUAL].[CompanyRegistrationSchemaVersion] (
 [VersionKey] [nvarchar](16) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
 [Signature] [nvarchar](64) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
 [AppliedAtUtc] [datetime2](7) NOT NULL CONSTRAINT [DF_CompanyRegistrationSchemaVersion_AppliedAt] DEFAULT (sysutcdatetime())
);
GO
CREATE TABLE [MARVIRTUAL].[CompanyRegistrationViews] (
 [ViewId] [uniqueidentifier] NOT NULL CONSTRAINT [DF_CompanyRegistrationViews_Id] DEFAULT (newsequentialid()),
 [OperatorUserId] [uniqueidentifier] NOT NULL,
 [OperatorApplicationId] [uniqueidentifier] NOT NULL,
 [ConversationId] [uniqueidentifier] NOT NULL,
 [ClientViewNonce] [uniqueidentifier] NOT NULL,
 [IsCurrent] [bit] NOT NULL CONSTRAINT [DF_CompanyRegistrationViews_IsCurrent] DEFAULT ((1)),
 [CreatedAtUtc] [datetime2](7) NOT NULL CONSTRAINT [DF_CompanyRegistrationViews_CreatedAt] DEFAULT (sysutcdatetime())
);
GO
CREATE TABLE [MARVIRTUAL].[GuidedConversationCancellations] (
 [OperatorUserId] [uniqueidentifier] NOT NULL,
 [OperatorApplicationId] [uniqueidentifier] NOT NULL,
 [CancelRequestId] [uniqueidentifier] NOT NULL,
 [ConversationId] [uniqueidentifier] NOT NULL,
 [ResultState] [varchar](32) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
 [CreatedAtUtc] [datetime2](7) NOT NULL CONSTRAINT [DF_GuidedConversationCancellations_Created] DEFAULT (sysutcdatetime())
);
GO
CREATE TABLE [MARVIRTUAL].[GuidedConversationLifecycle] (
 [ConversationId] [uniqueidentifier] NOT NULL,
 [OperatorUserId] [uniqueidentifier] NOT NULL,
 [OperatorApplicationId] [uniqueidentifier] NOT NULL,
 [FlowKind] [varchar](40) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
 [CreationRequestId] [uniqueidentifier] NOT NULL,
 [State] [varchar](16) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL CONSTRAINT [DF_GuidedConversationLifecycle_State] DEFAULT ('OPEN'),
 [CreatedAtUtc] [datetime2](7) NOT NULL CONSTRAINT [DF_GuidedConversationLifecycle_Created] DEFAULT (sysutcdatetime()),
 [ExpiresAtUtc] [datetime2](7) NOT NULL,
 [CancelRequestId] [uniqueidentifier] NULL,
 [GuidedFlowId] [uniqueidentifier] NOT NULL CONSTRAINT [DF_GuidedConversationLifecycle_GuidedFlowId] DEFAULT (newsequentialid())
);
GO
CREATE TABLE [MARVIRTUAL].[RoleRegistrationOperations] (
 [OperationId] [uniqueidentifier] NOT NULL CONSTRAINT [DF_RoleRegistrationOperations_Id] DEFAULT (newsequentialid()),
 [CreationRequestId] [uniqueidentifier] NOT NULL,
 [OperatorUserId] [uniqueidentifier] NOT NULL,
 [OperatorApplicationId] [uniqueidentifier] NOT NULL,
 [ConversationId] [uniqueidentifier] NOT NULL,
 [ViewId] [uniqueidentifier] NOT NULL,
 [Revision] [int] NOT NULL CONSTRAINT [DF_RoleRegistrationOperations_Revision] DEFAULT ((1)),
 [Status] [varchar](16) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL CONSTRAINT [DF_RoleRegistrationOperations_Status] DEFAULT ('PENDING'),
 [CurrentStep] [varchar](16) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL CONSTRAINT [DF_RoleRegistrationOperations_Step] DEFAULT ('APPLICATION'),
 [TargetApplicationId] [uniqueidentifier] NULL,
 [Name] [nvarchar](50) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
 [Description] [nvarchar](200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
 [ResultRoleId] [int] NULL,
 [ExpiresAtUtc] [datetime2](7) NOT NULL,
 [CreatedAtUtc] [datetime2](7) NOT NULL CONSTRAINT [DF_RoleRegistrationOperations_Created] DEFAULT (sysutcdatetime()),
 [UpdatedAtUtc] [datetime2](7) NOT NULL CONSTRAINT [DF_RoleRegistrationOperations_Updated] DEFAULT (sysutcdatetime())
);
GO
CREATE TABLE [MARVIRTUAL].[ScreenRegistrationOperations] (
 [OperationId] [uniqueidentifier] NOT NULL,
 [UserId] [uniqueidentifier] NOT NULL,
 [SessionApplicationId] [uniqueidentifier] NOT NULL,
 [CreationRequestId] [uniqueidentifier] NOT NULL,
 [ConversationId] [uniqueidentifier] NOT NULL,
 [ViewId] [uniqueidentifier] NOT NULL,
 [TargetApplicationId] [uniqueidentifier] NULL,
 [Code] [nvarchar](80) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
 [Route] [nvarchar](200) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
 [Title] [nvarchar](120) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
 [SortOrder] [int] NULL,
 [CurrentStep] [varchar](24) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
 [Status] [varchar](12) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
 [Revision] [int] NOT NULL CONSTRAINT [DF_ScreenRegistrationOperations_Revision] DEFAULT ((1)),
 [CreatedAtUtc] [datetime2](7) NOT NULL CONSTRAINT [DF_ScreenRegistrationOperations_CreatedAtUtc] DEFAULT (sysutcdatetime()),
 [UpdatedAtUtc] [datetime2](7) NOT NULL CONSTRAINT [DF_ScreenRegistrationOperations_UpdatedAtUtc] DEFAULT (sysutcdatetime()),
 [ExpiresAtUtc] [datetime2](7) NOT NULL,
 [ResultScreenId] [int] NULL,
 [RowVersion] [timestamp] NOT NULL
);
GO
CREATE TABLE [MARVIRTUAL].[UserRegistrationOperations] (
 [OperationId] [uniqueidentifier] NOT NULL CONSTRAINT [DF_UserRegistrationOperations_Id] DEFAULT (newsequentialid()),
 [CreationRequestId] [uniqueidentifier] NOT NULL,
 [OperatorUserId] [uniqueidentifier] NOT NULL,
 [OperatorApplicationId] [uniqueidentifier] NOT NULL,
 [ConversationId] [uniqueidentifier] NOT NULL,
 [ViewId] [uniqueidentifier] NOT NULL,
 [Revision] [int] NOT NULL CONSTRAINT [DF_UserRegistrationOperations_Revision] DEFAULT ((1)),
 [Status] [varchar](16) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL CONSTRAINT [DF_UserRegistrationOperations_Status] DEFAULT ('PENDING'),
 [CurrentStep] [varchar](16) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL CONSTRAINT [DF_UserRegistrationOperations_Step] DEFAULT ('EMAIL'),
 [Email] [nvarchar](256) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
 [ExistingUser] [bit] NULL,
 [TargetApplicationId] [uniqueidentifier] NULL,
 [TargetRoleId] [int] NULL,
 [Name] [nvarchar](150) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
 [Phone] [nvarchar](30) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
 [ResultUserId] [uniqueidentifier] NULL,
 [ExpiresAtUtc] [datetime2](7) NOT NULL,
 [CreatedAtUtc] [datetime2](7) NOT NULL CONSTRAINT [DF_UserRegistrationOperations_Created] DEFAULT (sysutcdatetime()),
 [UpdatedAtUtc] [datetime2](7) NOT NULL CONSTRAINT [DF_UserRegistrationOperations_Updated] DEFAULT (sysutcdatetime())
);
GO
CREATE TABLE [security].[GoogleLoginChallenges] (
 [ChallengeHash] [varbinary](32) NOT NULL,
 [ApplicationId] [uniqueidentifier] NOT NULL,
 [CreatedAt] [datetime2](7) NOT NULL CONSTRAINT [DF_GoogleLoginChallenges_CreatedAt] DEFAULT (sysutcdatetime()),
 [ExpiresAt] [datetime2](7) NOT NULL,
 [ConsumedAt] [datetime2](7) NULL
);
GO
CREATE TABLE [security].[GoogleLoginInvitations] (
 [InvitationId] [uniqueidentifier] NOT NULL CONSTRAINT [DF_GoogleLoginInvitations_Id] DEFAULT (newsequentialid()),
 [ApplicationId] [uniqueidentifier] NOT NULL,
 [UserId] [uniqueidentifier] NOT NULL,
 [CodeHash] [varbinary](32) NOT NULL,
 [CreatedAt] [datetime2](7) NOT NULL CONSTRAINT [DF_GoogleLoginInvitations_CreatedAt] DEFAULT (sysutcdatetime()),
 [ExpiresAt] [datetime2](7) NOT NULL,
 [ConsumedAt] [datetime2](7) NULL
);
GO
CREATE TABLE [security].[UserExternalIdentities] (
 [UserId] [uniqueidentifier] NOT NULL,
 [Provider] [nvarchar](32) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
 [ProviderSubject] [nvarchar](255) COLLATE Latin1_General_100_BIN2 NOT NULL,
 [CreatedAt] [datetime2](7) NOT NULL CONSTRAINT [DF_UserExternalIdentities_CreatedAt] DEFAULT (sysutcdatetime())
);
GO
ALTER TABLE [security].[GeneralCompanies] ADD [FaroCodeKey] AS ((ltrim(rtrim([Code]))) collate SQL_Latin1_General_CP1_CI_AS) PERSISTED;
GO
ALTER TABLE [security].[GeneralCompanies] ADD [FaroNameKey] AS ((ltrim(rtrim([Name]))) collate SQL_Latin1_General_CP1_CI_AS) PERSISTED;
GO
ALTER TABLE [MARVIRTUAL].[ApplicationRegistrationOperations] ADD CONSTRAINT [PK_ApplicationRegistrationOperations] PRIMARY KEY CLUSTERED ([OperationId] ASC);
GO
CREATE UNIQUE NONCLUSTERED INDEX [UX_ApplicationRegistrationOperations_OperationSlot] ON [MARVIRTUAL].[ApplicationRegistrationOperations] ([OperationSlotKey] ASC);
GO
CREATE NONCLUSTERED INDEX [IX_ApplicationRegistrationOperations_ViewState] ON [MARVIRTUAL].[ApplicationRegistrationOperations] ([ViewId] ASC, [UpdatedAtUtc] DESC) INCLUDE ([Revision], [State], [LastRequestId]);
GO
ALTER TABLE [MARVIRTUAL].[ApplicationRegistrationViews] ADD CONSTRAINT [PK_ApplicationRegistrationViews] PRIMARY KEY CLUSTERED ([ViewId] ASC);
GO
ALTER TABLE [MARVIRTUAL].[ApplicationRegistrationViews] ADD CONSTRAINT [UQ_ApplicationRegistrationViews_ActorNonce] UNIQUE NONCLUSTERED ([OperatorUserId] ASC, [OperatorApplicationId] ASC, [ClientViewNonce] ASC);
GO
CREATE UNIQUE NONCLUSTERED INDEX [UX_ApplicationRegistrationViews_CurrentConversation] ON [MARVIRTUAL].[ApplicationRegistrationViews] ([OperatorUserId] ASC, [OperatorApplicationId] ASC, [ConversationId] ASC) WHERE ([IsCurrent]=(1));
GO
ALTER TABLE [MARVIRTUAL].[ChatConversationContext] ADD CONSTRAINT [PK_MARVIRTUAL_ChatConversationContext] PRIMARY KEY CLUSTERED ([ConversationId] ASC);
GO
ALTER TABLE [MARVIRTUAL].[ChatConversations] ADD CONSTRAINT [PK_MARVIRTUAL_ChatConversations] PRIMARY KEY CLUSTERED ([ConversationId] ASC);
GO
CREATE NONCLUSTERED INDEX [IX_MARVIRTUAL_ChatConversations_Owner_Updated] ON [MARVIRTUAL].[ChatConversations] ([OwnerUserId] ASC, [OwnerApplicationId] ASC, [UpdatedAt] DESC) INCLUDE ([Title], [CreatedAt]);
GO
ALTER TABLE [MARVIRTUAL].[ChatMessages] ADD CONSTRAINT [PK_MARVIRTUAL_ChatMessages] PRIMARY KEY CLUSTERED ([MessageId] ASC);
GO
ALTER TABLE [MARVIRTUAL].[ChatMessages] ADD CONSTRAINT [UQ_MARVIRTUAL_ChatMessages_Conversation_Sequence] UNIQUE NONCLUSTERED ([ConversationId] ASC, [Sequence] ASC);
GO
CREATE NONCLUSTERED INDEX [IX_MARVIRTUAL_ChatMessages_Conversation_Sequence] ON [MARVIRTUAL].[ChatMessages] ([ConversationId] ASC, [Sequence] ASC) INCLUDE ([Role], [CreatedAt]);
GO
ALTER TABLE [MARVIRTUAL].[CompanyRegistrationOperations] ADD CONSTRAINT [PK_CompanyRegistrationOperations] PRIMARY KEY CLUSTERED ([OperationId] ASC);
GO
ALTER TABLE [MARVIRTUAL].[CompanyRegistrationOperations] ADD CONSTRAINT [UQ_CompanyRegistrationOperations_ViewRequest] UNIQUE NONCLUSTERED ([ViewId] ASC, [ClientRequestId] ASC);
GO
CREATE UNIQUE NONCLUSTERED INDEX [UX_CompanyRegistrationOperations_PendingView] ON [MARVIRTUAL].[CompanyRegistrationOperations] ([ViewId] ASC) WHERE ([State] IN ('CAPTURING', 'READY'));
GO
CREATE UNIQUE NONCLUSTERED INDEX [UX_CompanyRegistrationOperations_Company] ON [MARVIRTUAL].[CompanyRegistrationOperations] ([CompanyId] ASC) WHERE ([CompanyId] IS NOT NULL);
GO
CREATE NONCLUSTERED INDEX [IX_CompanyRegistrationOperations_ViewState] ON [MARVIRTUAL].[CompanyRegistrationOperations] ([ViewId] ASC, [UpdatedAtUtc] DESC) INCLUDE ([ClientRequestId], [Revision], [State], [IsPending], [ExpiresAtUtc]);
GO
ALTER TABLE [MARVIRTUAL].[CompanyRegistrationSchemaVersion] ADD CONSTRAINT [PK_CompanyRegistrationSchemaVersion] PRIMARY KEY CLUSTERED ([VersionKey] ASC);
GO
ALTER TABLE [MARVIRTUAL].[CompanyRegistrationViews] ADD CONSTRAINT [PK_CompanyRegistrationViews] PRIMARY KEY CLUSTERED ([ViewId] ASC);
GO
ALTER TABLE [MARVIRTUAL].[CompanyRegistrationViews] ADD CONSTRAINT [UQ_CompanyRegistrationViews_ActorNonce] UNIQUE NONCLUSTERED ([OperatorUserId] ASC, [OperatorApplicationId] ASC, [ClientViewNonce] ASC);
GO
CREATE UNIQUE NONCLUSTERED INDEX [UX_CompanyRegistrationViews_CurrentConversation] ON [MARVIRTUAL].[CompanyRegistrationViews] ([OperatorUserId] ASC, [OperatorApplicationId] ASC, [ConversationId] ASC) WHERE ([IsCurrent]=(1));
GO
CREATE NONCLUSTERED INDEX [IX_CompanyRegistrationViews_Conversation] ON [MARVIRTUAL].[CompanyRegistrationViews] ([OperatorUserId] ASC, [OperatorApplicationId] ASC, [ConversationId] ASC, [CreatedAtUtc] DESC) INCLUDE ([IsCurrent], [ClientViewNonce]);
GO
ALTER TABLE [MARVIRTUAL].[GuidedConversationCancellations] ADD CONSTRAINT [PK_GuidedConversationCancellations] PRIMARY KEY CLUSTERED ([OperatorUserId] ASC, [OperatorApplicationId] ASC, [CancelRequestId] ASC);
GO
ALTER TABLE [MARVIRTUAL].[GuidedConversationLifecycle] ADD CONSTRAINT [PK_GuidedConversationLifecycle] PRIMARY KEY CLUSTERED ([ConversationId] ASC);
GO
ALTER TABLE [MARVIRTUAL].[GuidedConversationLifecycle] ADD CONSTRAINT [UQ_GuidedConversationLifecycle_Request] UNIQUE NONCLUSTERED ([OperatorUserId] ASC, [OperatorApplicationId] ASC, [FlowKind] ASC, [CreationRequestId] ASC);
GO
ALTER TABLE [MARVIRTUAL].[RoleRegistrationOperations] ADD CONSTRAINT [PK_RoleRegistrationOperations] PRIMARY KEY CLUSTERED ([OperationId] ASC);
GO
ALTER TABLE [MARVIRTUAL].[RoleRegistrationOperations] ADD CONSTRAINT [UQ_RoleRegistrationOperations_Request] UNIQUE NONCLUSTERED ([OperatorUserId] ASC, [OperatorApplicationId] ASC, [CreationRequestId] ASC);
GO
ALTER TABLE [MARVIRTUAL].[ScreenRegistrationOperations] ADD CONSTRAINT [PK_ScreenRegistrationOperations] PRIMARY KEY CLUSTERED ([OperationId] ASC);
GO
ALTER TABLE [MARVIRTUAL].[ScreenRegistrationOperations] ADD CONSTRAINT [UQ_ScreenRegistrationOperations_OwnerRequest] UNIQUE NONCLUSTERED ([UserId] ASC, [SessionApplicationId] ASC, [CreationRequestId] ASC);
GO
CREATE NONCLUSTERED INDEX [IX_ScreenRegistrationOperations_Expiry] ON [MARVIRTUAL].[ScreenRegistrationOperations] ([Status] ASC, [ExpiresAtUtc] ASC) INCLUDE ([OperationId], [UserId], [SessionApplicationId]);
GO
CREATE NONCLUSTERED INDEX [IX_ScreenRegistrationOperations_OwnerStatus] ON [MARVIRTUAL].[ScreenRegistrationOperations] ([UserId] ASC, [SessionApplicationId] ASC, [Status] ASC, [CreatedAtUtc] DESC);
GO
ALTER TABLE [MARVIRTUAL].[UserRegistrationOperations] ADD CONSTRAINT [PK_UserRegistrationOperations] PRIMARY KEY CLUSTERED ([OperationId] ASC);
GO
ALTER TABLE [MARVIRTUAL].[UserRegistrationOperations] ADD CONSTRAINT [UQ_UserRegistrationOperations_Request] UNIQUE NONCLUSTERED ([OperatorUserId] ASC, [OperatorApplicationId] ASC, [CreationRequestId] ASC);
GO
CREATE UNIQUE NONCLUSTERED INDEX [UX_GeneralCompanies_FaroCodeKey] ON [security].[GeneralCompanies] ([FaroCodeKey] ASC);
GO
CREATE UNIQUE NONCLUSTERED INDEX [UX_GeneralCompanies_FaroNameKey] ON [security].[GeneralCompanies] ([FaroNameKey] ASC);
GO
ALTER TABLE [security].[GoogleLoginChallenges] ADD CONSTRAINT [PK_GoogleLoginChallenges] PRIMARY KEY CLUSTERED ([ChallengeHash] ASC);
GO
ALTER TABLE [security].[GoogleLoginInvitations] ADD CONSTRAINT [PK_GoogleLoginInvitations] PRIMARY KEY CLUSTERED ([InvitationId] ASC);
GO
ALTER TABLE [security].[GoogleLoginInvitations] ADD CONSTRAINT [UQ_GoogleLoginInvitations_CodeHash] UNIQUE NONCLUSTERED ([CodeHash] ASC);
GO
ALTER TABLE [security].[UserExternalIdentities] ADD CONSTRAINT [PK_UserExternalIdentities] PRIMARY KEY CLUSTERED ([Provider] ASC, [ProviderSubject] ASC);
GO
