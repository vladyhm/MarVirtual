-- Faro Azure. Preparado 2026-12-16 America/Mexico_City. NO EJECUTADO. UTF-8.
IF DB_NAME()<>N'MarVirtualDb' THROW 52000,N'Destino requerido: MarVirtualDb.',1;
GO
ALTER TABLE [MARVIRTUAL].[ApplicationRegistrationOperations] WITH CHECK ADD CONSTRAINT [FK_ApplicationRegistrationOperations_View] FOREIGN KEY ([ViewId]) REFERENCES [MARVIRTUAL].[ApplicationRegistrationViews] ([ViewId]) ON DELETE NO ACTION ON UPDATE NO ACTION;
GO
ALTER TABLE [MARVIRTUAL].[ChatConversationContext] WITH CHECK ADD CONSTRAINT [FK_MARVIRTUAL_ChatContext_Application] FOREIGN KEY ([OwnerApplicationId]) REFERENCES [security].[Applications] ([Id]) ON DELETE NO ACTION ON UPDATE NO ACTION;
GO
ALTER TABLE [MARVIRTUAL].[ChatConversationContext] WITH CHECK ADD CONSTRAINT [FK_MARVIRTUAL_ChatContext_Conversation] FOREIGN KEY ([ConversationId]) REFERENCES [MARVIRTUAL].[ChatConversations] ([ConversationId]) ON DELETE CASCADE ON UPDATE NO ACTION;
GO
ALTER TABLE [MARVIRTUAL].[ChatConversationContext] WITH CHECK ADD CONSTRAINT [FK_MARVIRTUAL_ChatContext_User] FOREIGN KEY ([OwnerUserId]) REFERENCES [security].[Users] ([Id]) ON DELETE NO ACTION ON UPDATE NO ACTION;
GO
ALTER TABLE [MARVIRTUAL].[ChatConversations] WITH CHECK ADD CONSTRAINT [FK_MARVIRTUAL_ChatConversations_Applications] FOREIGN KEY ([OwnerApplicationId]) REFERENCES [security].[Applications] ([Id]) ON DELETE NO ACTION ON UPDATE NO ACTION;
GO
ALTER TABLE [MARVIRTUAL].[ChatConversations] WITH CHECK ADD CONSTRAINT [FK_MARVIRTUAL_ChatConversations_Users] FOREIGN KEY ([OwnerUserId]) REFERENCES [security].[Users] ([Id]) ON DELETE NO ACTION ON UPDATE NO ACTION;
GO
ALTER TABLE [MARVIRTUAL].[ChatMessages] WITH CHECK ADD CONSTRAINT [FK_MARVIRTUAL_ChatMessages_Conversations] FOREIGN KEY ([ConversationId]) REFERENCES [MARVIRTUAL].[ChatConversations] ([ConversationId]) ON DELETE CASCADE ON UPDATE NO ACTION;
GO
ALTER TABLE [MARVIRTUAL].[CompanyRegistrationOperations] WITH CHECK ADD CONSTRAINT [FK_CompanyRegistrationOperations_Company] FOREIGN KEY ([CompanyId]) REFERENCES [security].[GeneralCompanies] ([Id]) ON DELETE NO ACTION ON UPDATE NO ACTION;
GO
ALTER TABLE [MARVIRTUAL].[CompanyRegistrationOperations] WITH CHECK ADD CONSTRAINT [FK_CompanyRegistrationOperations_View] FOREIGN KEY ([ViewId]) REFERENCES [MARVIRTUAL].[CompanyRegistrationViews] ([ViewId]) ON DELETE NO ACTION ON UPDATE NO ACTION;
GO
ALTER TABLE [MARVIRTUAL].[ScreenRegistrationOperations] WITH CHECK ADD CONSTRAINT [FK_ScreenRegistrationOperations_ResultScreen] FOREIGN KEY ([ResultScreenId]) REFERENCES [security].[Screens] ([Id]) ON DELETE NO ACTION ON UPDATE NO ACTION;
GO
ALTER TABLE [MARVIRTUAL].[ScreenRegistrationOperations] WITH CHECK ADD CONSTRAINT [FK_ScreenRegistrationOperations_SessionApplication] FOREIGN KEY ([SessionApplicationId]) REFERENCES [security].[Applications] ([Id]) ON DELETE NO ACTION ON UPDATE NO ACTION;
GO
ALTER TABLE [MARVIRTUAL].[ScreenRegistrationOperations] WITH CHECK ADD CONSTRAINT [FK_ScreenRegistrationOperations_TargetApplication] FOREIGN KEY ([TargetApplicationId]) REFERENCES [security].[Applications] ([Id]) ON DELETE NO ACTION ON UPDATE NO ACTION;
GO
ALTER TABLE [MARVIRTUAL].[ScreenRegistrationOperations] WITH CHECK ADD CONSTRAINT [FK_ScreenRegistrationOperations_User] FOREIGN KEY ([UserId]) REFERENCES [security].[Users] ([Id]) ON DELETE NO ACTION ON UPDATE NO ACTION;
GO
ALTER TABLE [security].[GoogleLoginChallenges] WITH CHECK ADD CONSTRAINT [FK_GoogleLoginChallenges_Applications] FOREIGN KEY ([ApplicationId]) REFERENCES [security].[Applications] ([Id]) ON DELETE NO ACTION ON UPDATE NO ACTION;
GO
ALTER TABLE [security].[GoogleLoginInvitations] WITH CHECK ADD CONSTRAINT [FK_GoogleLoginInvitations_Applications] FOREIGN KEY ([ApplicationId]) REFERENCES [security].[Applications] ([Id]) ON DELETE NO ACTION ON UPDATE NO ACTION;
GO
ALTER TABLE [security].[GoogleLoginInvitations] WITH CHECK ADD CONSTRAINT [FK_GoogleLoginInvitations_Users] FOREIGN KEY ([UserId]) REFERENCES [security].[Users] ([Id]) ON DELETE NO ACTION ON UPDATE NO ACTION;
GO
ALTER TABLE [security].[UserExternalIdentities] WITH CHECK ADD CONSTRAINT [FK_UserExternalIdentities_Users] FOREIGN KEY ([UserId]) REFERENCES [security].[Users] ([Id]) ON DELETE NO ACTION ON UPDATE NO ACTION;
GO
ALTER TABLE [MARVIRTUAL].[ApplicationRegistrationOperations] WITH CHECK ADD CONSTRAINT [CK_ApplicationRegistrationOperations_Revision] CHECK ([Revision]>(0));
GO
ALTER TABLE [MARVIRTUAL].[UserRegistrationOperations] WITH CHECK ADD CONSTRAINT [CK_UserRegistrationOperations_Revision] CHECK ([Revision]>(0));
GO
ALTER TABLE [MARVIRTUAL].[ApplicationRegistrationOperations] WITH CHECK ADD CONSTRAINT [CK_ApplicationRegistrationOperations_State] CHECK ([State]='EXPIRED' OR [State]='COMMITTED' OR [State]='CANCELLED' OR [State]='READY' OR [State]='CAPTURING');
GO
ALTER TABLE [MARVIRTUAL].[UserRegistrationOperations] WITH CHECK ADD CONSTRAINT [CK_UserRegistrationOperations_Status] CHECK ([Status]='EXPIRED' OR [Status]='COMMITTED' OR [Status]='CANCELLED' OR [Status]='PENDING');
GO
ALTER TABLE [MARVIRTUAL].[ApplicationRegistrationOperations] WITH CHECK ADD CONSTRAINT [CK_ApplicationRegistrationOperations_NameError] CHECK ([NameErrorCode] IS NULL OR ([NameErrorCode]='FIELD_TOO_LONG' OR [NameErrorCode]='FIELD_REQUIRED'));
GO
ALTER TABLE [MARVIRTUAL].[UserRegistrationOperations] WITH CHECK ADD CONSTRAINT [CK_UserRegistrationOperations_Step] CHECK ([CurrentStep]='DONE' OR [CurrentStep]='REVIEW' OR [CurrentStep]='PHONE' OR [CurrentStep]='NAME' OR [CurrentStep]='ROLE' OR [CurrentStep]='APPLICATION' OR [CurrentStep]='EMAIL');
GO
ALTER TABLE [MARVIRTUAL].[ApplicationRegistrationOperations] WITH CHECK ADD CONSTRAINT [CK_ApplicationRegistrationOperations_CodeError] CHECK ([CodeErrorCode] IS NULL OR ([CodeErrorCode]='CODE_ALREADY_EXISTS' OR [CodeErrorCode]='FIELD_TOO_LONG' OR [CodeErrorCode]='FIELD_REQUIRED'));
GO
ALTER TABLE [MARVIRTUAL].[UserRegistrationOperations] WITH CHECK ADD CONSTRAINT [CK_UserRegistrationOperations_Commit] CHECK ([Status]='COMMITTED' AND [ResultUserId] IS NOT NULL AND [CurrentStep]='DONE' OR [Status]<>'COMMITTED' AND [ResultUserId] IS NULL);
GO
ALTER TABLE [MARVIRTUAL].[ApplicationRegistrationOperations] WITH CHECK ADD CONSTRAINT [CK_ApplicationRegistrationOperations_Ready] CHECK ([State]<>'READY' OR [Name] IS NOT NULL AND [Code] IS NOT NULL);
GO
ALTER TABLE [MARVIRTUAL].[ApplicationRegistrationOperations] WITH CHECK ADD CONSTRAINT [CK_ApplicationRegistrationOperations_Committed] CHECK ([State]='COMMITTED' AND [ResultApplicationId] IS NOT NULL OR [State]<>'COMMITTED' AND [ResultApplicationId] IS NULL);
GO
ALTER TABLE [MARVIRTUAL].[ChatMessages] WITH CHECK ADD CONSTRAINT [CK_MARVIRTUAL_ChatMessages_Role] CHECK ([Role]='assistant' OR [Role]='user');
GO
ALTER TABLE [MARVIRTUAL].[ScreenRegistrationOperations] WITH CHECK ADD CONSTRAINT [CK_ScreenRegistrationOperations_Status] CHECK ([Status]='EXPIRED' OR [Status]='CANCELLED' OR [Status]='COMMITTED' OR [Status]='PENDING');
GO
ALTER TABLE [MARVIRTUAL].[ScreenRegistrationOperations] WITH CHECK ADD CONSTRAINT [CK_ScreenRegistrationOperations_CurrentStep] CHECK ([CurrentStep]='DONE' OR [CurrentStep]='REVIEW' OR [CurrentStep]='SORT_ORDER_OPTIONAL' OR [CurrentStep]='TITLE_OPTIONAL' OR [CurrentStep]='ROUTE' OR [CurrentStep]='CODE' OR [CurrentStep]='APPLICATION');
GO
ALTER TABLE [MARVIRTUAL].[ScreenRegistrationOperations] WITH CHECK ADD CONSTRAINT [CK_ScreenRegistrationOperations_Revision] CHECK ([Revision]>=(1));
GO
ALTER TABLE [MARVIRTUAL].[ScreenRegistrationOperations] WITH CHECK ADD CONSTRAINT [CK_ScreenRegistrationOperations_Result] CHECK ([Status]='COMMITTED' AND [ResultScreenId] IS NOT NULL OR [Status]<>'COMMITTED' AND [ResultScreenId] IS NULL);
GO
ALTER TABLE [MARVIRTUAL].[RoleRegistrationOperations] WITH CHECK ADD CONSTRAINT [CK_RoleRegistrationOperations_Revision] CHECK ([Revision]>(0));
GO
ALTER TABLE [MARVIRTUAL].[RoleRegistrationOperations] WITH CHECK ADD CONSTRAINT [CK_RoleRegistrationOperations_Status] CHECK ([Status]='EXPIRED' OR [Status]='COMMITTED' OR [Status]='CANCELLED' OR [Status]='PENDING');
GO
ALTER TABLE [MARVIRTUAL].[RoleRegistrationOperations] WITH CHECK ADD CONSTRAINT [CK_RoleRegistrationOperations_Step] CHECK ([CurrentStep]='DONE' OR [CurrentStep]='REVIEW' OR [CurrentStep]='DESCRIPTION' OR [CurrentStep]='NAME' OR [CurrentStep]='APPLICATION');
GO
ALTER TABLE [MARVIRTUAL].[RoleRegistrationOperations] WITH CHECK ADD CONSTRAINT [CK_RoleRegistrationOperations_Commit] CHECK ([Status]='COMMITTED' AND [ResultRoleId] IS NOT NULL AND [CurrentStep]='DONE' OR [Status]<>'COMMITTED' AND [ResultRoleId] IS NULL);
GO
ALTER TABLE [MARVIRTUAL].[RoleRegistrationOperations] WITH CHECK ADD CONSTRAINT [CK_RoleRegistrationOperations_Pending] CHECK ([Status]<>'PENDING' OR [CurrentStep]<>'REVIEW' OR [TargetApplicationId] IS NOT NULL AND [Name] IS NOT NULL);
GO
ALTER TABLE [MARVIRTUAL].[CompanyRegistrationOperations] WITH CHECK ADD CONSTRAINT [CK_CompanyRegistrationOperations_Revision] CHECK ([Revision]>(0));
GO
ALTER TABLE [MARVIRTUAL].[CompanyRegistrationOperations] WITH CHECK ADD CONSTRAINT [CK_CompanyRegistrationOperations_State] CHECK ([State]='EXPIRED' OR [State]='COMMITTED' OR [State]='CANCELLED' OR [State]='READY' OR [State]='CAPTURING');
GO
ALTER TABLE [MARVIRTUAL].[CompanyRegistrationOperations] WITH CHECK ADD CONSTRAINT [CK_CompanyRegistrationOperations_CodeError] CHECK ([CodeErrorCode] IS NULL OR ([CodeErrorCode]=N'CODE_EXISTS' OR [CodeErrorCode]=N'FIELD_TOO_LONG' OR [CodeErrorCode]=N'FIELD_REQUIRED'));
GO
ALTER TABLE [MARVIRTUAL].[CompanyRegistrationOperations] WITH CHECK ADD CONSTRAINT [CK_CompanyRegistrationOperations_NameError] CHECK ([NameErrorCode] IS NULL OR ([NameErrorCode]=N'NAME_EXISTS' OR [NameErrorCode]=N'FIELD_TOO_LONG' OR [NameErrorCode]=N'FIELD_REQUIRED'));
GO
ALTER TABLE [MARVIRTUAL].[CompanyRegistrationOperations] WITH CHECK ADD CONSTRAINT [CK_CompanyRegistrationOperations_Ready] CHECK ([State]<>'READY' OR [Code] IS NOT NULL AND [Name] IS NOT NULL AND [CodeErrorCode] IS NULL AND [NameErrorCode] IS NULL);
GO
ALTER TABLE [MARVIRTUAL].[CompanyRegistrationOperations] WITH CHECK ADD CONSTRAINT [CK_CompanyRegistrationOperations_Committed] CHECK ([State]='COMMITTED' AND [CompanyId] IS NOT NULL AND [ResultCode] IS NOT NULL AND [ResultName] IS NOT NULL OR [State]<>'COMMITTED' AND [CompanyId] IS NULL AND [ResultCode] IS NULL AND [ResultName] IS NULL);
GO
ALTER TABLE [MARVIRTUAL].[GuidedConversationLifecycle] WITH CHECK ADD CONSTRAINT [CK_GuidedConversationLifecycle_Flow] CHECK ([FlowKind]='COMPANY_REGISTRATION' OR [FlowKind]='APPLICATION_REGISTRATION');
GO
ALTER TABLE [MARVIRTUAL].[GuidedConversationLifecycle] WITH CHECK ADD CONSTRAINT [CK_GuidedConversationLifecycle_State] CHECK ([State]='EXPIRED' OR [State]='COMMITTED' OR [State]='CANCELLED' OR [State]='OPEN');
GO
ALTER TABLE [MARVIRTUAL].[GuidedConversationCancellations] WITH CHECK ADD CONSTRAINT [CK_GuidedConversationCancellations_Result] CHECK ([ResultState]='CANCELLED_PRESERVED' OR [ResultState]='CANCELLED_AND_DELETED');
GO
