-- Faro Azure. Preparado 2026-12-16 America/Mexico_City. NO EJECUTADO. UTF-8.

-- Faro Azure. Preparado 2026-12-16 America/Mexico_City. NO EJECUTADO. UTF-8.
IF DB_NAME()<>N'MarVirtualDb' THROW 52000,N'Destino requerido: MarVirtualDb.',1;
GO
SET NOCOUNT ON; SET XACT_ABORT ON;
IF SCHEMA_ID(N'security') IS NULL THROW 52001,N'Falta esquema security.',1;
IF OBJECT_ID(N'security.Users',N'U') IS NULL THROW 52002,N'Falta security.Users.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Users') AND name=N'Id' AND TYPE_NAME(user_type_id)=N'uniqueidentifier' AND max_length=16 AND precision=0 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Users.Id.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Users') AND name=N'UserName' AND TYPE_NAME(user_type_id)=N'nvarchar' AND max_length=200 AND precision=0 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Users.UserName.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Users') AND name=N'Email' AND TYPE_NAME(user_type_id)=N'nvarchar' AND max_length=512 AND precision=0 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Users.Email.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Users') AND name=N'PasswordHash' AND TYPE_NAME(user_type_id)=N'varbinary' AND max_length=256 AND precision=0 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Users.PasswordHash.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Users') AND name=N'PasswordSalt' AND TYPE_NAME(user_type_id)=N'varbinary' AND max_length=128 AND precision=0 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Users.PasswordSalt.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Users') AND name=N'IsActive' AND TYPE_NAME(user_type_id)=N'bit' AND max_length=1 AND precision=1 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Users.IsActive.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Users') AND name=N'MustChangePass' AND TYPE_NAME(user_type_id)=N'bit' AND max_length=1 AND precision=1 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Users.MustChangePass.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Users') AND name=N'CreatedAt' AND TYPE_NAME(user_type_id)=N'datetime2' AND max_length=8 AND precision=27 AND scale=7 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Users.CreatedAt.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Users') AND name=N'LastLoginAt' AND TYPE_NAME(user_type_id)=N'datetime2' AND max_length=8 AND precision=27 AND scale=7 AND is_nullable=1 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Users.LastLoginAt.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Users') AND name=N'Name' AND TYPE_NAME(user_type_id)=N'nvarchar' AND max_length=300 AND precision=0 AND scale=0 AND is_nullable=1 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Users.Name.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Users') AND name=N'Phone' AND TYPE_NAME(user_type_id)=N'nvarchar' AND max_length=60 AND precision=0 AND scale=0 AND is_nullable=1 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Users.Phone.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Users') AND name=N'CompanyId' AND TYPE_NAME(user_type_id)=N'int' AND max_length=4 AND precision=10 AND scale=0 AND is_nullable=1 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Users.CompanyId.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Users') AND name=N'SalesActivationStatus' AND TYPE_NAME(user_type_id)=N'bit' AND max_length=1 AND precision=1 AND scale=0 AND is_nullable=1 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Users.SalesActivationStatus.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Users') AND name=N'EmailActivated' AND TYPE_NAME(user_type_id)=N'bit' AND max_length=1 AND precision=1 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Users.EmailActivated.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Users') AND name=N'IsBlocked' AND TYPE_NAME(user_type_id)=N'bit' AND max_length=1 AND precision=1 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Users.IsBlocked.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Users') AND name=N'SalesActivatedAt' AND TYPE_NAME(user_type_id)=N'datetime2' AND max_length=8 AND precision=27 AND scale=7 AND is_nullable=1 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Users.SalesActivatedAt.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Users') AND name=N'EmailActivatedAt' AND TYPE_NAME(user_type_id)=N'datetime2' AND max_length=8 AND precision=27 AND scale=7 AND is_nullable=1 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Users.EmailActivatedAt.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Users') AND name=N'BlockedAt' AND TYPE_NAME(user_type_id)=N'datetime2' AND max_length=8 AND precision=27 AND scale=7 AND is_nullable=1 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Users.BlockedAt.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Users') AND name=N'BlockedByUserId' AND TYPE_NAME(user_type_id)=N'uniqueidentifier' AND max_length=16 AND precision=0 AND scale=0 AND is_nullable=1 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Users.BlockedByUserId.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Users') AND name=N'SalesActivatedByUserId' AND TYPE_NAME(user_type_id)=N'uniqueidentifier' AND max_length=16 AND precision=0 AND scale=0 AND is_nullable=1 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Users.SalesActivatedByUserId.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Users') AND name=N'userUrlConfirmation' AND TYPE_NAME(user_type_id)=N'varchar' AND max_length=250 AND precision=0 AND scale=0 AND is_nullable=1 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Users.userUrlConfirmation.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Users') AND name=N'IsDeleted' AND TYPE_NAME(user_type_id)=N'bit' AND max_length=1 AND precision=1 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Users.IsDeleted.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Users') AND name=N'DeletedAt' AND TYPE_NAME(user_type_id)=N'datetime2' AND max_length=8 AND precision=27 AND scale=7 AND is_nullable=1 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Users.DeletedAt.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Users') AND name=N'DeletedByUserId' AND TYPE_NAME(user_type_id)=N'uniqueidentifier' AND max_length=16 AND precision=0 AND scale=0 AND is_nullable=1 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Users.DeletedByUserId.',1;
IF OBJECT_ID(N'security.Applications',N'U') IS NULL THROW 52002,N'Falta security.Applications.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Applications') AND name=N'Id' AND TYPE_NAME(user_type_id)=N'uniqueidentifier' AND max_length=16 AND precision=0 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Applications.Id.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Applications') AND name=N'Code' AND TYPE_NAME(user_type_id)=N'nvarchar' AND max_length=100 AND precision=0 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Applications.Code.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Applications') AND name=N'Name' AND TYPE_NAME(user_type_id)=N'nvarchar' AND max_length=200 AND precision=0 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Applications.Name.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Applications') AND name=N'IsActive' AND TYPE_NAME(user_type_id)=N'bit' AND max_length=1 AND precision=1 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Applications.IsActive.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Applications') AND name=N'CreatedAt' AND TYPE_NAME(user_type_id)=N'datetime2' AND max_length=8 AND precision=27 AND scale=7 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Applications.CreatedAt.',1;
IF OBJECT_ID(N'security.ApplicationUsers',N'U') IS NULL THROW 52002,N'Falta security.ApplicationUsers.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.ApplicationUsers') AND name=N'ApplicationId' AND TYPE_NAME(user_type_id)=N'uniqueidentifier' AND max_length=16 AND precision=0 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.ApplicationUsers.ApplicationId.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.ApplicationUsers') AND name=N'UserId' AND TYPE_NAME(user_type_id)=N'uniqueidentifier' AND max_length=16 AND precision=0 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.ApplicationUsers.UserId.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.ApplicationUsers') AND name=N'IsActive' AND TYPE_NAME(user_type_id)=N'bit' AND max_length=1 AND precision=1 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.ApplicationUsers.IsActive.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.ApplicationUsers') AND name=N'JoinedAt' AND TYPE_NAME(user_type_id)=N'datetime2' AND max_length=8 AND precision=27 AND scale=7 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.ApplicationUsers.JoinedAt.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.ApplicationUsers') AND name=N'LastAccessAt' AND TYPE_NAME(user_type_id)=N'datetime2' AND max_length=8 AND precision=27 AND scale=7 AND is_nullable=1 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.ApplicationUsers.LastAccessAt.',1;
IF OBJECT_ID(N'security.Roles',N'U') IS NULL THROW 52002,N'Falta security.Roles.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Roles') AND name=N'Id' AND TYPE_NAME(user_type_id)=N'int' AND max_length=4 AND precision=10 AND scale=0 AND is_nullable=0 AND is_identity=1) THROW 52003,N'Contrato incompatible: security.Roles.Id.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Roles') AND name=N'Name' AND TYPE_NAME(user_type_id)=N'nvarchar' AND max_length=100 AND precision=0 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Roles.Name.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Roles') AND name=N'Description' AND TYPE_NAME(user_type_id)=N'nvarchar' AND max_length=400 AND precision=0 AND scale=0 AND is_nullable=1 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Roles.Description.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Roles') AND name=N'ApplicationId' AND TYPE_NAME(user_type_id)=N'uniqueidentifier' AND max_length=16 AND precision=0 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Roles.ApplicationId.',1;
IF OBJECT_ID(N'security.UserRoles',N'U') IS NULL THROW 52002,N'Falta security.UserRoles.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.UserRoles') AND name=N'UserId' AND TYPE_NAME(user_type_id)=N'uniqueidentifier' AND max_length=16 AND precision=0 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.UserRoles.UserId.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.UserRoles') AND name=N'RoleId' AND TYPE_NAME(user_type_id)=N'int' AND max_length=4 AND precision=10 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.UserRoles.RoleId.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.UserRoles') AND name=N'AssignedAt' AND TYPE_NAME(user_type_id)=N'datetime2' AND max_length=8 AND precision=27 AND scale=7 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.UserRoles.AssignedAt.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.UserRoles') AND name=N'ApplicationId' AND TYPE_NAME(user_type_id)=N'uniqueidentifier' AND max_length=16 AND precision=0 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.UserRoles.ApplicationId.',1;
IF OBJECT_ID(N'security.Screens',N'U') IS NULL THROW 52002,N'Falta security.Screens.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Screens') AND name=N'Id' AND TYPE_NAME(user_type_id)=N'int' AND max_length=4 AND precision=10 AND scale=0 AND is_nullable=0 AND is_identity=1) THROW 52003,N'Contrato incompatible: security.Screens.Id.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Screens') AND name=N'ApplicationId' AND TYPE_NAME(user_type_id)=N'uniqueidentifier' AND max_length=16 AND precision=0 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Screens.ApplicationId.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Screens') AND name=N'Code' AND TYPE_NAME(user_type_id)=N'nvarchar' AND max_length=160 AND precision=0 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Screens.Code.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Screens') AND name=N'Route' AND TYPE_NAME(user_type_id)=N'nvarchar' AND max_length=400 AND precision=0 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Screens.Route.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Screens') AND name=N'Title' AND TYPE_NAME(user_type_id)=N'nvarchar' AND max_length=240 AND precision=0 AND scale=0 AND is_nullable=1 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Screens.Title.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Screens') AND name=N'IsActive' AND TYPE_NAME(user_type_id)=N'bit' AND max_length=1 AND precision=1 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Screens.IsActive.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Screens') AND name=N'SortOrder' AND TYPE_NAME(user_type_id)=N'int' AND max_length=4 AND precision=10 AND scale=0 AND is_nullable=1 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Screens.SortOrder.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.Screens') AND name=N'CreatedAt' AND TYPE_NAME(user_type_id)=N'datetime2' AND max_length=8 AND precision=27 AND scale=7 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.Screens.CreatedAt.',1;
IF OBJECT_ID(N'security.RoleScreens',N'U') IS NULL THROW 52002,N'Falta security.RoleScreens.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.RoleScreens') AND name=N'RoleId' AND TYPE_NAME(user_type_id)=N'int' AND max_length=4 AND precision=10 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.RoleScreens.RoleId.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.RoleScreens') AND name=N'ScreenId' AND TYPE_NAME(user_type_id)=N'int' AND max_length=4 AND precision=10 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.RoleScreens.ScreenId.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.RoleScreens') AND name=N'GrantedAt' AND TYPE_NAME(user_type_id)=N'datetime2' AND max_length=8 AND precision=27 AND scale=7 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.RoleScreens.GrantedAt.',1;
IF OBJECT_ID(N'security.GeneralCompanies',N'U') IS NULL THROW 52002,N'Falta security.GeneralCompanies.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.GeneralCompanies') AND name=N'Id' AND TYPE_NAME(user_type_id)=N'uniqueidentifier' AND max_length=16 AND precision=0 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.GeneralCompanies.Id.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.GeneralCompanies') AND name=N'Code' AND TYPE_NAME(user_type_id)=N'nvarchar' AND max_length=100 AND precision=0 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.GeneralCompanies.Code.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.GeneralCompanies') AND name=N'Name' AND TYPE_NAME(user_type_id)=N'nvarchar' AND max_length=200 AND precision=0 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.GeneralCompanies.Name.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.GeneralCompanies') AND name=N'IsActive' AND TYPE_NAME(user_type_id)=N'bit' AND max_length=1 AND precision=1 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.GeneralCompanies.IsActive.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.GeneralCompanies') AND name=N'CreatedAt' AND TYPE_NAME(user_type_id)=N'datetime2' AND max_length=8 AND precision=27 AND scale=7 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.GeneralCompanies.CreatedAt.',1;
IF OBJECT_ID(N'security.CompanyApplications',N'U') IS NULL THROW 52002,N'Falta security.CompanyApplications.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.CompanyApplications') AND name=N'GeneralCompanyId' AND TYPE_NAME(user_type_id)=N'uniqueidentifier' AND max_length=16 AND precision=0 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.CompanyApplications.GeneralCompanyId.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.CompanyApplications') AND name=N'ApplicationId' AND TYPE_NAME(user_type_id)=N'uniqueidentifier' AND max_length=16 AND precision=0 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.CompanyApplications.ApplicationId.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.CompanyApplications') AND name=N'IsActive' AND TYPE_NAME(user_type_id)=N'bit' AND max_length=1 AND precision=1 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.CompanyApplications.IsActive.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.CompanyApplications') AND name=N'EnabledAt' AND TYPE_NAME(user_type_id)=N'datetime2' AND max_length=8 AND precision=27 AND scale=7 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.CompanyApplications.EnabledAt.',1;
IF OBJECT_ID(N'security.DeviceRegistrations',N'U') IS NULL THROW 52002,N'Falta security.DeviceRegistrations.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.DeviceRegistrations') AND name=N'Id' AND TYPE_NAME(user_type_id)=N'int' AND max_length=4 AND precision=10 AND scale=0 AND is_nullable=0 AND is_identity=1) THROW 52003,N'Contrato incompatible: security.DeviceRegistrations.Id.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.DeviceRegistrations') AND name=N'UserId' AND TYPE_NAME(user_type_id)=N'uniqueidentifier' AND max_length=16 AND precision=0 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.DeviceRegistrations.UserId.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.DeviceRegistrations') AND name=N'InstallationId' AND TYPE_NAME(user_type_id)=N'nvarchar' AND max_length=200 AND precision=0 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.DeviceRegistrations.InstallationId.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.DeviceRegistrations') AND name=N'PushToken' AND TYPE_NAME(user_type_id)=N'nvarchar' AND max_length=510 AND precision=0 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.DeviceRegistrations.PushToken.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.DeviceRegistrations') AND name=N'Platform' AND TYPE_NAME(user_type_id)=N'nvarchar' AND max_length=40 AND precision=0 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.DeviceRegistrations.Platform.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.DeviceRegistrations') AND name=N'IsActive' AND TYPE_NAME(user_type_id)=N'bit' AND max_length=1 AND precision=1 AND scale=0 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.DeviceRegistrations.IsActive.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.DeviceRegistrations') AND name=N'LastSeen' AND TYPE_NAME(user_type_id)=N'datetime2' AND max_length=8 AND precision=27 AND scale=7 AND is_nullable=1 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.DeviceRegistrations.LastSeen.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.DeviceRegistrations') AND name=N'AppVersion' AND TYPE_NAME(user_type_id)=N'nvarchar' AND max_length=40 AND precision=0 AND scale=0 AND is_nullable=1 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.DeviceRegistrations.AppVersion.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.DeviceRegistrations') AND name=N'CreatedAt' AND TYPE_NAME(user_type_id)=N'datetime2' AND max_length=8 AND precision=27 AND scale=7 AND is_nullable=0 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.DeviceRegistrations.CreatedAt.',1;
IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID(N'security.DeviceRegistrations') AND name=N'UpdatedAt' AND TYPE_NAME(user_type_id)=N'datetime2' AND max_length=8 AND precision=27 AND scale=7 AND is_nullable=1 AND is_identity=0) THROW 52003,N'Contrato incompatible: security.DeviceRegistrations.UpdatedAt.',1;
IF OBJECT_ID(N'MARVIRTUAL.ApplicationRegistrationOperations') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.ApplicationRegistrationOperations',1;
IF OBJECT_ID(N'MARVIRTUAL.ApplicationRegistrationViews') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.ApplicationRegistrationViews',1;
IF OBJECT_ID(N'MARVIRTUAL.ChatConversationContext') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.ChatConversationContext',1;
IF OBJECT_ID(N'MARVIRTUAL.ChatConversations') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.ChatConversations',1;
IF OBJECT_ID(N'MARVIRTUAL.ChatMessages') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.ChatMessages',1;
IF OBJECT_ID(N'MARVIRTUAL.CompanyRegistrationOperations') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.CompanyRegistrationOperations',1;
IF OBJECT_ID(N'MARVIRTUAL.CompanyRegistrationSchemaVersion') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.CompanyRegistrationSchemaVersion',1;
IF OBJECT_ID(N'MARVIRTUAL.CompanyRegistrationViews') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.CompanyRegistrationViews',1;
IF OBJECT_ID(N'MARVIRTUAL.GuidedConversationCancellations') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.GuidedConversationCancellations',1;
IF OBJECT_ID(N'MARVIRTUAL.GuidedConversationLifecycle') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.GuidedConversationLifecycle',1;
IF OBJECT_ID(N'MARVIRTUAL.RoleRegistrationOperations') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.RoleRegistrationOperations',1;
IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistrationOperations') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.ScreenRegistrationOperations',1;
IF OBJECT_ID(N'MARVIRTUAL.UserRegistrationOperations') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.UserRegistrationOperations',1;
IF OBJECT_ID(N'security.GoogleLoginChallenges') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: security.GoogleLoginChallenges',1;
IF OBJECT_ID(N'security.GoogleLoginInvitations') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: security.GoogleLoginInvitations',1;
IF OBJECT_ID(N'security.UserExternalIdentities') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: security.UserExternalIdentities',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_ApplicationRegistration') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.Chat_ApplicationRegistration',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_AssertFaroAdmin') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.Chat_AssertFaroAdmin',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_CompanyRegistration') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.Chat_CompanyRegistration',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_ContextClear') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.Chat_ContextClear',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_ContextGet') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.Chat_ContextGet',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_ContextSave') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.Chat_ContextSave',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_ExploreAccess') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.Chat_ExploreAccess',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_GetConversation') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.Chat_GetConversation',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_GuidedConversationLifecycle') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.Chat_GuidedConversationLifecycle',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_ListConversations') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.Chat_ListConversations',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_ListEntities') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.Chat_ListEntities',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_RoleRegistration') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.Chat_RoleRegistration',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_SaveConversationTurn') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.Chat_SaveConversationTurn',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_UserRegistration') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.Chat_UserRegistration',1;
IF OBJECT_ID(N'MARVIRTUAL.CompanyApplicationLink_v1') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.CompanyApplicationLink_v1',1;
IF OBJECT_ID(N'MARVIRTUAL.RoleScreenLink_v1') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.RoleScreenLink_v1',1;
IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_Cancel') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.ScreenRegistration_Cancel',1;
IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_Capture') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.ScreenRegistration_Capture',1;
IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_Confirm') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.ScreenRegistration_Confirm',1;
IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_Open') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.ScreenRegistration_Open',1;
IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_SearchApplications') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.ScreenRegistration_SearchApplications',1;
IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_Status') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.ScreenRegistration_Status',1;
IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_View') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: MARVIRTUAL.ScreenRegistration_View',1;
IF OBJECT_ID(N'security.Application_Create') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: security.Application_Create',1;
IF OBJECT_ID(N'security.Auth_Google_BootstrapAccess') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: security.Auth_Google_BootstrapAccess',1;
IF OBJECT_ID(N'security.Auth_Google_CompleteLogin') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: security.Auth_Google_CompleteLogin',1;
IF OBJECT_ID(N'security.Auth_Google_CreateInvitation') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: security.Auth_Google_CreateInvitation',1;
IF OBJECT_ID(N'security.Auth_Google_GetEligibleSessionUser') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: security.Auth_Google_GetEligibleSessionUser',1;
IF OBJECT_ID(N'security.Auth_Google_RevertBootstrapAccess') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: security.Auth_Google_RevertBootstrapAccess',1;
IF OBJECT_ID(N'security.Auth_Google_StoreChallenge') IS NOT NULL THROW 52004,N'Instalación inicial: objeto ya existente, conciliar antes: security.Auth_Google_StoreChallenge',1;
IF COL_LENGTH(N'security.GeneralCompanies',N'FaroCodeKey') IS NOT NULL OR COL_LENGTH(N'security.GeneralCompanies',N'FaroNameKey') IS NOT NULL
 THROW 52005,N'Columnas Faro existentes: revisar paquete incremental.',1;
IF EXISTS(SELECT 1 FROM security.GeneralCompanies GROUP BY LTRIM(RTRIM(Code)) COLLATE SQL_Latin1_General_CP1_CI_AS HAVING COUNT_BIG(*)>1)
 OR EXISTS(SELECT 1 FROM security.GeneralCompanies GROUP BY LTRIM(RTRIM(Name)) COLLATE SQL_Latin1_General_CP1_CI_AS HAVING COUNT_BIG(*)>1)
 THROW 52006,N'Compañías con código o nombre canónico duplicado: resolver antes.',1;
IF EXISTS(SELECT 1 FROM security.Applications WHERE Code=N'ELFARO' AND Id<>'B412433E-F36B-1410-89C1-007ABD9C3A9B')
 OR EXISTS(SELECT 1 FROM security.Applications WHERE Id='B412433E-F36B-1410-89C1-007ABD9C3A9B' AND Code<>N'ELFARO')
 THROW 52007,N'ELFARO tiene una identidad incompatible con API.',1;
SELECT N'PREFLIGHT_OK' Estado,DB_NAME() Base,SYSUTCDATETIME() FechaUtc;
GO

SET XACT_ABORT ON;
BEGIN TRANSACTION;
GO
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

-- Faro Azure. Preparado 2026-12-16 America/Mexico_City. NO EJECUTADO. UTF-8.
IF DB_NAME()<>N'MarVirtualDb' THROW 52000,N'Destino requerido: MarVirtualDb.',1;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE MARVIRTUAL.Chat_ApplicationRegistration
    @Action VARCHAR(16),
    @OperatorUserId UNIQUEIDENTIFIER,
    @OperatorApplicationId UNIQUEIDENTIFIER,
    @ConversationId UNIQUEIDENTIFIER=NULL,
    @ClientViewNonce UNIQUEIDENTIFIER=NULL,
    @ClientRequestId UNIQUEIDENTIFIER=NULL,
    @ViewId UNIQUEIDENTIFIER=NULL,
    @OperationId UNIQUEIDENTIFIER=NULL,
    @Revision INT=NULL,
    @Field VARCHAR(8)=NULL,
    @Value NVARCHAR(MAX)=NULL,
    @NowUtc DATETIME2(7)=NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    SET @NowUtc=COALESCE(@NowUtc,SYSUTCDATETIME());
    IF @Action NOT IN('OPEN_VIEW','CAPTURE','STATUS','CONFIRM') THROW 51701,'INVALID_REQUEST',1;
    EXEC MARVIRTUAL.Chat_AssertFaroAdmin @OperatorUserId,@OperatorApplicationId;
    DECLARE @Current BIT=0,@Replayed BIT=0,@State VARCHAR(16),@Name NVARCHAR(100),@Code NVARCHAR(50),
      @NameError VARCHAR(32),@CodeError VARCHAR(32),@ResultApplicationId UNIQUEIDENTIFIER,@Now DATETIME2(7)=@NowUtc,
      @LockResult INT,@ExistingView UNIQUEIDENTIFIER,@ExistingConversation UNIQUEIDENTIFIER,@Answer NVARCHAR(2000),@Changed BIT=0,@InputOperationId UNIQUEIDENTIFIER=@OperationId,@ExpectedRevision INT=@Revision;

    IF @Action='OPEN_VIEW'
    BEGIN
        IF @ConversationId IS NULL OR @ClientViewNonce IS NULL OR @ClientViewNonce='00000000-0000-0000-0000-000000000000' THROW 51701,'INVALID_REQUEST',1;
        IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@ConversationId AND OwnerUserId=@OperatorUserId AND OwnerApplicationId=@OperatorApplicationId)
          THROW 51704,'FLOW_NOT_FOUND',1;
        BEGIN TRANSACTION;
        SET @LockResult=0;
        DECLARE @ViewLock NVARCHAR(255)=N'FaroApplicationRegistration:View:'+CONVERT(NVARCHAR(36),@OperatorUserId)+N':'+CONVERT(NVARCHAR(36),@OperatorApplicationId)+N':'+CONVERT(NVARCHAR(36),@ConversationId);
        EXEC @LockResult=sys.sp_getapplock @Resource=@ViewLock,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
        IF @LockResult<0 THROW 51703,'RETRYABLE_CONFLICT',1;
        UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED'
          WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId
            AND FlowKind='APPLICATION_REGISTRATION' AND State='OPEN' AND ExpiresAtUtc<=@NowUtc;
        UPDATE o SET State='EXPIRED',UpdatedAtUtc=@NowUtc
          FROM MARVIRTUAL.ApplicationRegistrationOperations o JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ViewId=o.ViewId
          JOIN MARVIRTUAL.GuidedConversationLifecycle g ON g.ConversationId=v.ConversationId
          WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
            AND g.FlowKind='APPLICATION_REGISTRATION' AND g.State='EXPIRED' AND o.State IN('CAPTURING','READY');
        SELECT @ViewId=ViewId,@ExistingConversation=ConversationId,@Current=IsCurrent FROM MARVIRTUAL.ApplicationRegistrationViews WITH(UPDLOCK,HOLDLOCK)
          WHERE OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND ClientViewNonce=@ClientViewNonce;
        IF @ViewId IS NULL AND EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND FlowKind='APPLICATION_REGISTRATION')
        BEGIN
            SELECT TOP(1) @ViewId=ViewId,@Current=IsCurrent FROM MARVIRTUAL.ApplicationRegistrationViews WITH(UPDLOCK,HOLDLOCK)
              WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND IsCurrent=1
              ORDER BY CreatedAtUtc DESC;
            IF @ViewId IS NOT NULL BEGIN SET @ExistingConversation=@ConversationId; SET @Replayed=1; END;
        END;
        IF @ViewId IS NOT NULL
        BEGIN
            IF @ExistingConversation<>@ConversationId THROW 51704,'FLOW_NOT_FOUND',1;
            SET @Replayed=1;
        END
        ELSE
        BEGIN
            UPDATE MARVIRTUAL.ApplicationRegistrationViews SET IsCurrent=0 WHERE OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND ConversationId=@ConversationId AND IsCurrent=1;
            UPDATE MARVIRTUAL.ApplicationRegistrationOperations SET State='EXPIRED',UpdatedAtUtc=@Now
              WHERE State IN('CAPTURING','READY') AND ViewId IN(SELECT ViewId FROM MARVIRTUAL.ApplicationRegistrationViews WHERE OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND ConversationId=@ConversationId);
            SET @ViewId=NEWID(); SET @Current=1;
            INSERT MARVIRTUAL.ApplicationRegistrationViews(ViewId,OperatorUserId,OperatorApplicationId,ConversationId,ClientViewNonce,IsCurrent)
              VALUES(@ViewId,@OperatorUserId,@OperatorApplicationId,@ConversationId,@ClientViewNonce,1);
            IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId)
              AND NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationOperations o JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId)
            BEGIN
                DECLARE @Seq INT=ISNULL((SELECT MAX(Sequence) FROM MARVIRTUAL.ChatMessages WITH(UPDLOCK,HOLDLOCK) WHERE ConversationId=@ConversationId),0)+1;
                INSERT MARVIRTUAL.ChatMessages(ConversationId,Sequence,Role,Content,Intent)
                  VALUES(@ConversationId,@Seq,'user',N'Dar de alta una aplicaciÃƒÂ³n','application_registration'),(@ConversationId,@Seq+1,'assistant',N'Ã‚Â¿CÃƒÂ³mo se llama la aplicaciÃƒÂ³n?','application_registration');
            END;
        END;
        SELECT TOP(1) @OperationId=OperationId,@State=State,@Revision=Revision,@Name=Name,@Code=Code,
          @NameError=NameErrorCode,@CodeError=CodeErrorCode,@ResultApplicationId=ResultApplicationId
          FROM MARVIRTUAL.ApplicationRegistrationOperations WHERE ViewId=@ViewId ORDER BY CreatedAtUtc DESC;
        SET @Current=COALESCE((SELECT IsCurrent FROM MARVIRTUAL.ApplicationRegistrationViews WHERE ViewId=@ViewId),0);
        COMMIT TRANSACTION;
        GOTO ReturnSnapshot;
    END;

    IF @Action='CAPTURE'
    BEGIN
        IF @ConversationId IS NULL OR @ViewId IS NULL OR @ClientRequestId IS NULL OR @ClientRequestId='00000000-0000-0000-0000-000000000000' OR @Field NOT IN('name','code') OR @Value IS NULL OR LEN(@Value)>2000
          THROW 51701,'INVALID_REQUEST',1;
        BEGIN TRANSACTION;
        DECLARE @CaptureLock NVARCHAR(255)=N'FaroApplicationRegistration:Conversation:'+CONVERT(NVARCHAR(36),@OperatorUserId)+N':'+CONVERT(NVARCHAR(36),@OperatorApplicationId)+N':'+CONVERT(NVARCHAR(36),@ConversationId);
        EXEC @LockResult=sys.sp_getapplock @Resource=@CaptureLock,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
        IF @LockResult<0 THROW 51703,'RETRYABLE_CONFLICT',1;
        SELECT @Current=IsCurrent FROM MARVIRTUAL.ApplicationRegistrationViews WITH(UPDLOCK,HOLDLOCK)
          WHERE ViewId=@ViewId AND ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId;
        IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationViews WHERE ViewId=@ViewId AND ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId) THROW 51704,'FLOW_NOT_FOUND',1;
        IF EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WITH(UPDLOCK,HOLDLOCK) WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND FlowKind='APPLICATION_REGISTRATION' AND State IN('OPEN','EXPIRED') AND (State='EXPIRED' OR ExpiresAtUtc<=@NowUtc))
        BEGIN
            UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED' WHERE ConversationId=@ConversationId AND FlowKind='APPLICATION_REGISTRATION' AND State='OPEN';
            UPDATE o SET State='EXPIRED',UpdatedAtUtc=@NowUtc FROM MARVIRTUAL.ApplicationRegistrationOperations o JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId AND o.State IN('CAPTURING','READY');
            SELECT TOP(1) @OperationId=OperationId,@Revision=Revision,@Name=Name,@Code=Code,@NameError=NameErrorCode,@CodeError=CodeErrorCode,@ResultApplicationId=ResultApplicationId FROM MARVIRTUAL.ApplicationRegistrationOperations WHERE ViewId=@ViewId ORDER BY CreatedAtUtc DESC;
            SET @State='EXPIRED'; COMMIT TRANSACTION; GOTO ReturnSnapshot;
        END;
        IF @Current=0 THROW 51706,'FLOW_NOT_CURRENT',1;
        SELECT TOP(1) @OperationId=OperationId,@State=State,@Revision=Revision,@Name=Name,@Code=Code,
          @NameError=NameErrorCode,@CodeError=CodeErrorCode,@ResultApplicationId=ResultApplicationId
          FROM MARVIRTUAL.ApplicationRegistrationOperations WITH(UPDLOCK,HOLDLOCK) WHERE ViewId=@ViewId ORDER BY CreatedAtUtc DESC;
        IF EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationOperations WHERE OperationId=@OperationId AND LastRequestId=@ClientRequestId)
        BEGIN SET @Replayed=1; COMMIT TRANSACTION; GOTO ReturnSnapshot; END;
        IF @OperationId IS NULL
        BEGIN
            IF @InputOperationId IS NOT NULL OR @Field<>'name' THROW 51707,'REVISION_CONFLICT',1;
            SET @OperationId=NEWID(); SET @Revision=1; SET @State='CAPTURING';
            INSERT MARVIRTUAL.ApplicationRegistrationOperations(OperationId,ViewId,Revision,State,LastRequestId)
              VALUES(@OperationId,@ViewId,@Revision,@State,@ClientRequestId);
        END
        ELSE
        BEGIN
            IF @InputOperationId IS NULL OR @InputOperationId<>@OperationId OR @ExpectedRevision IS NULL OR @ExpectedRevision<>@Revision OR @State NOT IN('CAPTURING','READY')
              THROW 51707,'REVISION_CONFLICT',1;
        END;

        DECLARE @Normalized NVARCHAR(MAX)=@Value,@FieldError VARCHAR(32)=NULL;
        IF NULLIF(LTRIM(RTRIM(@Normalized)),N'') IS NULL SET @FieldError='FIELD_REQUIRED';
        ELSE IF (@Field='name' AND DATALENGTH(@Normalized)>200) OR (@Field='code' AND DATALENGTH(@Normalized)>100) SET @FieldError='FIELD_TOO_LONG';
        IF @Field='name'
        BEGIN
            IF @FieldError IS NULL BEGIN SET @Name=CONVERT(NVARCHAR(100),@Normalized); SET @NameError=NULL; END ELSE SET @NameError=@FieldError;
        END
        ELSE
        BEGIN
            IF @Name IS NULL OR @NameError IS NOT NULL THROW 51707,'REVISION_CONFLICT',1;
            IF @FieldError IS NULL BEGIN SET @Code=CONVERT(NVARCHAR(50),@Normalized); SET @CodeError=NULL; END ELSE SET @CodeError=@FieldError;
        END;
        SET @State=CASE WHEN @Name IS NOT NULL AND @Code IS NOT NULL AND @NameError IS NULL AND @CodeError IS NULL THEN 'READY' ELSE 'CAPTURING' END;
        UPDATE MARVIRTUAL.ApplicationRegistrationOperations SET Name=@Name,Code=@Code,NameErrorCode=@NameError,CodeErrorCode=@CodeError,
          State=@State,Revision=CASE WHEN @InputOperationId IS NULL THEN Revision ELSE Revision+1 END,
          LastRequestId=@ClientRequestId,UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
        SELECT @Revision=Revision FROM MARVIRTUAL.ApplicationRegistrationOperations WHERE OperationId=@OperationId;
        SET @Answer=CASE WHEN @FieldError='FIELD_REQUIRED' THEN IIF(@Field='name',N'El nombre es obligatorio. Escribe el nombre de la aplicaciÃƒÂ³n.',N'El cÃƒÂ³digo es obligatorio. Escribe el cÃƒÂ³digo de la aplicaciÃƒÂ³n.')
          WHEN @FieldError='FIELD_TOO_LONG' THEN IIF(@Field='name',N'El nombre admite hasta 100 unidades UTF-16. CorrÃƒÂ­gelo.',N'El cÃƒÂ³digo admite hasta 50 unidades UTF-16. CorrÃƒÂ­gelo.')
          WHEN @State='READY' THEN N'Vas a registrar '+@Name+N' con el cÃƒÂ³digo '+@Code+N'. Ã‚Â¿Confirmas el alta?'
          WHEN @Name IS NULL THEN N'Ã‚Â¿CÃƒÂ³mo se llama la aplicaciÃƒÂ³n?'
          ELSE N'Ã‚Â¿CuÃƒÂ¡l es el cÃƒÂ³digo de la aplicaciÃƒÂ³n?' END;
        DECLARE @MessageSequence INT=ISNULL((SELECT MAX(Sequence) FROM MARVIRTUAL.ChatMessages WITH(UPDLOCK,HOLDLOCK) WHERE ConversationId=@ConversationId),0)+1;
        INSERT MARVIRTUAL.ChatMessages(ConversationId,Sequence,Role,Content,Intent)
          VALUES(@ConversationId,@MessageSequence,'user',@Value,'application_registration'),(@ConversationId,@MessageSequence+1,'assistant',@Answer,'application_registration');
        UPDATE MARVIRTUAL.ChatConversations SET UpdatedAt=@Now WHERE ConversationId=@ConversationId;
        COMMIT TRANSACTION;
        GOTO ReturnSnapshot;
    END;

    IF @Action='STATUS' OR @Action='CONFIRM'
    BEGIN
        IF @ConversationId IS NULL OR @ViewId IS NULL OR @OperationId IS NULL OR (@Action='CONFIRM' AND (@Revision IS NULL OR @Revision<1))
          THROW 51701,'INVALID_REQUEST',1;
        BEGIN TRANSACTION;
        DECLARE @ActionLock NVARCHAR(255)=N'FaroApplicationRegistration:Conversation:'+CONVERT(NVARCHAR(36),@OperatorUserId)+N':'+CONVERT(NVARCHAR(36),@OperatorApplicationId)+N':'+CONVERT(NVARCHAR(36),@ConversationId);
        EXEC @LockResult=sys.sp_getapplock @Resource=@ActionLock,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
        IF @LockResult<0 THROW 51703,'RETRYABLE_CONFLICT',1;
        SELECT @Current=IsCurrent FROM MARVIRTUAL.ApplicationRegistrationViews WITH(UPDLOCK,HOLDLOCK)
          WHERE ViewId=@ViewId AND ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId;
        IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationViews WHERE ViewId=@ViewId AND ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId) THROW 51704,'FLOW_NOT_FOUND',1;
        SELECT @State=State,@Revision=Revision,@Name=Name,@Code=Code,@NameError=NameErrorCode,@CodeError=CodeErrorCode,@ResultApplicationId=ResultApplicationId
          FROM MARVIRTUAL.ApplicationRegistrationOperations WITH(UPDLOCK,HOLDLOCK) WHERE OperationId=@OperationId AND ViewId=@ViewId;
        IF @State IS NULL THROW 51704,'FLOW_NOT_FOUND',1;
        IF EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WITH(UPDLOCK,HOLDLOCK) WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND FlowKind='APPLICATION_REGISTRATION' AND State IN('OPEN','EXPIRED') AND (State='EXPIRED' OR ExpiresAtUtc<=@NowUtc))
        BEGIN
            UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED' WHERE ConversationId=@ConversationId AND FlowKind='APPLICATION_REGISTRATION' AND State='OPEN';
            UPDATE MARVIRTUAL.ApplicationRegistrationOperations SET State='EXPIRED',UpdatedAtUtc=@NowUtc WHERE OperationId=@OperationId AND State IN('CAPTURING','READY');
            SET @State='EXPIRED'; COMMIT TRANSACTION; GOTO ReturnSnapshot;
        END;
        IF @Action='CONFIRM'
        BEGIN
            IF @State='COMMITTED' BEGIN SET @Replayed=1; COMMIT TRANSACTION; GOTO ReturnSnapshot; END;
            IF @Current=0 OR @State NOT IN('READY') THROW 51707,'REVISION_CONFLICT',1;
            IF @ExpectedRevision IS NULL OR @Revision<>@ExpectedRevision THROW 51707,'REVISION_CONFLICT',1;
            IF @NameError IS NOT NULL OR @CodeError IS NOT NULL THROW 51707,'REVISION_CONFLICT',1;
            DECLARE @CreatedApplicationId UNIQUEIDENTIFIER,@CodeExists BIT=0;
            EXEC security.Application_Create @OperatorUserId=@OperatorUserId,@OperatorApplicationId=@OperatorApplicationId,
              @Code=@Code,@Name=@Name,@ApplicationId=@CreatedApplicationId OUTPUT,@CodeAlreadyExists=@CodeExists OUTPUT;
            IF @CodeExists=1
            BEGIN
                SET @CodeError='CODE_ALREADY_EXISTS';
                UPDATE MARVIRTUAL.ApplicationRegistrationOperations SET CodeErrorCode=@CodeError,UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
                COMMIT TRANSACTION; GOTO ReturnSnapshot;
            END;
            UPDATE MARVIRTUAL.ApplicationRegistrationOperations SET State='COMMITTED',ResultApplicationId=@CreatedApplicationId,
              CodeErrorCode=NULL,UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
            UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='COMMITTED' WHERE ConversationId=@ConversationId AND State='OPEN';
            SET @State='COMMITTED'; SET @ResultApplicationId=@CreatedApplicationId; SET @Replayed=0;
            DECLARE @SuccessSequence INT=ISNULL((SELECT MAX(Sequence) FROM MARVIRTUAL.ChatMessages WITH(UPDLOCK,HOLDLOCK) WHERE ConversationId=@ConversationId),0)+1;
            INSERT MARVIRTUAL.ChatMessages(ConversationId,Sequence,Role,Content,Intent)
              VALUES(@ConversationId,@SuccessSequence,'assistant',N'AplicaciÃƒÂ³n '+@Name+N' ('+@Code+N') registrada.','application_registration');
            UPDATE MARVIRTUAL.ChatConversations SET UpdatedAt=@Now WHERE ConversationId=@ConversationId;
        END;
        COMMIT TRANSACTION;
        GOTO ReturnSnapshot;
    END;

    THROW 51701,'INVALID_REQUEST',1;

ReturnSnapshot:
    SELECT @ConversationId AS ConversationId,@ViewId AS ViewId,@OperationId AS OperationId,@Revision AS Revision,
      @State AS State,@Name AS Name,@Code AS Code,@ResultApplicationId AS ResultApplicationId,
      @NameError AS NameErrorCode,@CodeError AS CodeErrorCode,CONVERT(BIT,COALESCE(@Current,0)) AS IsCurrent,@Replayed AS Replayed;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE MARVIRTUAL.Chat_AssertFaroAdmin
    @OperatorUserId UNIQUEIDENTIFIER,
    @OperatorApplicationId UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;
    IF NOT EXISTS
    (
        SELECT 1
        FROM security.Applications a
        INNER JOIN security.ApplicationUsers au ON au.ApplicationId=a.Id AND au.UserId=@OperatorUserId AND au.IsActive=1
        INNER JOIN security.Users u ON u.Id=au.UserId
        INNER JOIN security.UserRoles ur ON ur.ApplicationId=a.Id AND ur.UserId=u.Id
        INNER JOIN security.Roles r ON r.ApplicationId=a.Id AND r.Id=ur.RoleId
        WHERE a.Id=@OperatorApplicationId AND a.Code=N'ELFARO' AND a.IsActive=1
          AND r.Name=N'FARO_ADMIN' AND u.IsActive=1 AND u.IsDeleted=0 AND u.IsBlocked=0
          AND u.EmailActivated=1 AND u.SalesActivationStatus=1
    )
        THROW 51601, 'Faro chat operator is not authorized.', 1;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE MARVIRTUAL.Chat_CompanyRegistration
    @Action VARCHAR(24),
    @OperatorUserId UNIQUEIDENTIFIER,
    @OperatorApplicationId UNIQUEIDENTIFIER,
    @ConversationId UNIQUEIDENTIFIER=NULL,
    @ClientViewNonce UNIQUEIDENTIFIER=NULL,
    @ClientRequestId UNIQUEIDENTIFIER=NULL,
    @ViewId UNIQUEIDENTIFIER=NULL,
    @OperationId UNIQUEIDENTIFIER=NULL,
    @Revision INT=NULL,
    @HasCode BIT=0,
    @Code NVARCHAR(MAX)=NULL,
    @HasName BIT=0,
    @Name NVARCHAR(MAX)=NULL,
    @Question NVARCHAR(2000)=NULL,
    @Answer NVARCHAR(MAX)=NULL,
    @Intent VARCHAR(32)=NULL,
    @PresentationJson NVARCHAR(MAX)=NULL,
    @NowUtc DATETIME2(7)=NULL
AS
BEGIN
    -- SPEC007/CHAT_COMPANY_REGISTRATION/1
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    SET @NowUtc=COALESCE(@NowUtc,SYSUTCDATETIME());
    IF @Action NOT IN ('OPEN_VIEW','BEGIN','BEGIN_CAPTURE','UPDATE','STATUS','CONFIRM','REJECT','RECONCILE_HISTORY')
        THROW 51701,'INVALID_REQUEST',1;
    EXEC MARVIRTUAL.Chat_AssertFaroAdmin @OperatorUserId,@OperatorApplicationId;

    IF @ConversationId IS NOT NULL
    BEGIN
        UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED'
          WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId
            AND FlowKind='COMPANY_REGISTRATION' AND State='OPEN' AND ExpiresAtUtc<=@NowUtc;
        UPDATE o SET State='EXPIRED',UpdatedAtUtc=@NowUtc
          FROM MARVIRTUAL.CompanyRegistrationOperations o
          JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId
          JOIN MARVIRTUAL.GuidedConversationLifecycle g ON g.ConversationId=v.ConversationId
          WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
            AND g.FlowKind='COMPANY_REGISTRATION' AND g.State='EXPIRED' AND o.State IN('CAPTURING','READY');
        UPDATE o SET ExpiresAtUtc=COALESCE(g.ExpiresAtUtc,DATEADD(HOUR,24,o.CreatedAtUtc))
          FROM MARVIRTUAL.CompanyRegistrationOperations o
          JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId
          LEFT JOIN MARVIRTUAL.GuidedConversationLifecycle g ON g.ConversationId=v.ConversationId AND g.OperatorUserId=v.OperatorUserId AND g.OperatorApplicationId=v.OperatorApplicationId AND g.FlowKind='COMPANY_REGISTRATION'
          WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
            AND o.State IN('CAPTURING','READY');
    END;

    DECLARE @State VARCHAR(16)=NULL,@Current BIT=NULL,@Replayed BIT=0,
      @CompanyId UNIQUEIDENTIFIER=NULL,@ResultCode NVARCHAR(50)=NULL,@ResultName NVARCHAR(100)=NULL,
      @CodeError VARCHAR(32)=NULL,@NameError VARCHAR(32)=NULL,@Now DATETIME2(7)=@NowUtc,@GuidedExpiresAtUtc DATETIME2(7)=NULL,@GuidedState VARCHAR(16)=NULL,
      @LockResult INT,@LockResource NVARCHAR(255),@ExistingConversation UNIQUEIDENTIFIER,
      @ExpectedRevision INT=@Revision,@InputCode NVARCHAR(MAX)=@Code,@InputName NVARCHAR(MAX)=@Name;

    IF @Action='BEGIN'
    BEGIN
        IF @ClientViewNonce IS NULL OR @ClientRequestId IS NULL OR @Question IS NULL OR @Answer IS NULL
            THROW 51701,'INVALID_REQUEST',1;
        IF @ConversationId IS NULL
        BEGIN
            DECLARE @PriorViewId UNIQUEIDENTIFIER,@PriorOp UNIQUEIDENTIFIER;
            SELECT @PriorViewId=v.ViewId,@ConversationId=v.ConversationId
            FROM MARVIRTUAL.CompanyRegistrationViews v
            JOIN MARVIRTUAL.CompanyRegistrationOperations o ON o.ViewId=v.ViewId AND o.ClientRequestId=@ClientRequestId
            WHERE v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
              AND v.ClientViewNonce=@ClientViewNonce;
            IF @PriorViewId IS NOT NULL
            BEGIN
                SELECT TOP(1) @OperationId=o.OperationId,@State=o.State,@Revision=o.Revision,
                  @Code=o.Code,@Name=o.Name,@CodeError=o.CodeErrorCode,@NameError=o.NameErrorCode,
                  @CompanyId=o.CompanyId,@ResultCode=o.ResultCode,@ResultName=o.ResultName
                FROM MARVIRTUAL.CompanyRegistrationOperations o WHERE o.ViewId=@PriorViewId AND o.ClientRequestId=@ClientRequestId;
                SET @ViewId=@PriorViewId; SET @Replayed=1;
                GOTO ReturnSnapshot;
            END;
        END;

        IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations
          WHERE ConversationId=@ConversationId AND OwnerUserId=@OperatorUserId AND OwnerApplicationId=@OperatorApplicationId)
          AND @ConversationId IS NOT NULL
            THROW 51704,'OPERATION_NOT_FOUND',1;

        BEGIN TRANSACTION;
        SET @LockResource=N'FaroCompanyRegistration:Nonce:'+CONVERT(NVARCHAR(36),@OperatorUserId)+N':'+CONVERT(NVARCHAR(36),@OperatorApplicationId)+N':'+CONVERT(NVARCHAR(36),@ClientViewNonce);
        EXEC @LockResult=sys.sp_getapplock @Resource=@LockResource,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
        IF @LockResult<0 THROW 51703,'RETRYABLE_CONFLICT',1;

        -- Recheck after the nonce lock: another request may have committed while this one waited.
        SELECT @PriorViewId=v.ViewId,@ExistingConversation=v.ConversationId,@Current=v.IsCurrent
        FROM MARVIRTUAL.CompanyRegistrationViews v WITH(UPDLOCK,HOLDLOCK)
        WHERE v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
          AND v.ClientViewNonce=@ClientViewNonce;
        IF @PriorViewId IS NOT NULL
        BEGIN
            IF @ConversationId IS NOT NULL AND @ConversationId<>@ExistingConversation
                THROW 51704,'OPERATION_NOT_FOUND',1;
            SET @ConversationId=@ExistingConversation; SET @ViewId=@PriorViewId;
            SELECT @OperationId=o.OperationId,@State=o.State,@Revision=o.Revision,@Code=o.Code,@Name=o.Name,
              @CodeError=o.CodeErrorCode,@NameError=o.NameErrorCode,@CompanyId=o.CompanyId,@ResultCode=o.ResultCode,@ResultName=o.ResultName
            FROM MARVIRTUAL.CompanyRegistrationOperations o WITH(UPDLOCK,HOLDLOCK)
            WHERE o.ViewId=@ViewId AND o.ClientRequestId=@ClientRequestId;
            IF @OperationId IS NOT NULL
            BEGIN SET @Replayed=1; COMMIT TRANSACTION; GOTO ReturnSnapshot; END;
            IF @Current=0
            BEGIN
                SELECT TOP(1) @OperationId=o.OperationId,@State=o.State,@Revision=o.Revision,@Code=o.Code,@Name=o.Name,
                  @CodeError=o.CodeErrorCode,@NameError=o.NameErrorCode,@CompanyId=o.CompanyId,@ResultCode=o.ResultCode,@ResultName=o.ResultName
                FROM MARVIRTUAL.CompanyRegistrationOperations o WHERE o.ViewId=@ViewId ORDER BY o.CreatedAtUtc DESC;
                SET @Replayed=1; COMMIT TRANSACTION; GOTO ReturnSnapshot;
            END;
        END;

        IF @ConversationId IS NULL
        BEGIN
            DECLARE @NewConversation TABLE(ConversationId UNIQUEIDENTIFIER);
            INSERT MARVIRTUAL.ChatConversations(OwnerUserId,OwnerApplicationId,Title)
              OUTPUT inserted.ConversationId INTO @NewConversation
              VALUES(@OperatorUserId,@OperatorApplicationId,LEFT(LTRIM(RTRIM(@Question)),120));
            SELECT @ConversationId=ConversationId FROM @NewConversation;
        END;
        ELSE IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WITH(UPDLOCK,HOLDLOCK)
            WHERE ConversationId=@ConversationId AND OwnerUserId=@OperatorUserId AND OwnerApplicationId=@OperatorApplicationId)
            THROW 51704,'OPERATION_NOT_FOUND',1;

        SELECT @ViewId=ViewId FROM MARVIRTUAL.CompanyRegistrationViews WITH(UPDLOCK,HOLDLOCK)
          WHERE OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId
            AND ClientViewNonce=@ClientViewNonce AND ConversationId=@ConversationId AND IsCurrent=1;

        IF @ViewId IS NULL
        BEGIN
            UPDATE v SET IsCurrent=0
            FROM MARVIRTUAL.CompanyRegistrationViews v
            WHERE v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
              AND v.ConversationId=@ConversationId AND v.IsCurrent=1;
            UPDATE o SET State='EXPIRED',UpdatedAtUtc=@Now
            FROM MARVIRTUAL.CompanyRegistrationOperations o
            JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId
            WHERE v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
              AND v.ConversationId=@ConversationId AND o.IsPending=1;
            SET @ViewId=NEWID();
            INSERT MARVIRTUAL.CompanyRegistrationViews(ViewId,OperatorUserId,OperatorApplicationId,ConversationId,ClientViewNonce,IsCurrent)
              VALUES(@ViewId,@OperatorUserId,@OperatorApplicationId,@ConversationId,@ClientViewNonce,1);
        END;

        SELECT @OperationId=o.OperationId,@State=o.State,@Revision=o.Revision,@Code=o.Code,@Name=o.Name,
          @CodeError=o.CodeErrorCode,@NameError=o.NameErrorCode,@CompanyId=o.CompanyId,@ResultCode=o.ResultCode,@ResultName=o.ResultName
        FROM MARVIRTUAL.CompanyRegistrationOperations o WITH(UPDLOCK,HOLDLOCK)
        WHERE o.ViewId=@ViewId AND o.ClientRequestId=@ClientRequestId;
        IF @OperationId IS NOT NULL
        BEGIN
            SET @Replayed=1;
            COMMIT TRANSACTION;
            GOTO ReturnSnapshot;
        END;

        UPDATE MARVIRTUAL.CompanyRegistrationOperations SET State='EXPIRED',UpdatedAtUtc=@Now
        WHERE ViewId=@ViewId AND IsPending=1;

        SET @OperationId=NEWID(); SET @Revision=1; SET @State='CAPTURING';
        INSERT MARVIRTUAL.CompanyRegistrationOperations(OperationId,ViewId,ClientRequestId,Revision,State,
          CodeErrorCode,NameErrorCode,ExpiresAtUtc)
          VALUES(@OperationId,@ViewId,@ClientRequestId,@Revision,@State,N'FIELD_REQUIRED',N'FIELD_REQUIRED',COALESCE((SELECT ExpiresAtUtc FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND FlowKind='COMPANY_REGISTRATION'),DATEADD(HOUR,24,@Now)));
        DECLARE @HistoryConversation TABLE(ConversationId UNIQUEIDENTIFIER);
        INSERT @HistoryConversation EXEC MARVIRTUAL.Chat_SaveConversationTurn
          @OperatorUserId=@OperatorUserId,@OperatorApplicationId=@OperatorApplicationId,@ConversationId=@ConversationId,
          @Question=@Question,@Answer=@Answer,@Intent=@Intent,@PresentationJson=@PresentationJson;
        COMMIT TRANSACTION;
        GOTO ReturnSnapshot;
    END;

    IF @Action='BEGIN_CAPTURE'
    BEGIN
        IF @ConversationId IS NULL OR @ClientViewNonce IS NULL OR @ClientRequestId IS NULL OR @ViewId IS NULL
           OR @HasName=0 OR @HasCode=1 OR @Name IS NULL
            THROW 51701,'INVALID_REQUEST',1;
        IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations
          WHERE ConversationId=@ConversationId AND OwnerUserId=@OperatorUserId AND OwnerApplicationId=@OperatorApplicationId)
            THROW 51704,'OPERATION_NOT_FOUND',1;

        BEGIN TRANSACTION;
        SET @LockResource=N'FaroCompanyRegistration:Nonce:'+CONVERT(NVARCHAR(36),@OperatorUserId)+N':'+CONVERT(NVARCHAR(36),@OperatorApplicationId)+N':'+CONVERT(NVARCHAR(36),@ClientViewNonce);
        EXEC @LockResult=sys.sp_getapplock @Resource=@LockResource,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
        IF @LockResult<0 THROW 51703,'RETRYABLE_CONFLICT',1;

        SELECT @Current=IsCurrent,@ExistingConversation=ConversationId
        FROM MARVIRTUAL.CompanyRegistrationViews WITH(UPDLOCK,HOLDLOCK)
        WHERE ViewId=@ViewId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId
          AND (ClientViewNonce=@ClientViewNonce OR EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle g WHERE g.ConversationId=@ConversationId AND g.OperatorUserId=@OperatorUserId AND g.OperatorApplicationId=@OperatorApplicationId AND g.FlowKind='COMPANY_REGISTRATION'));
        IF @Current IS NULL OR @ExistingConversation<>@ConversationId
            THROW 51704,'OPERATION_NOT_FOUND',1;
        SELECT @GuidedExpiresAtUtc=ExpiresAtUtc,@GuidedState=State FROM MARVIRTUAL.GuidedConversationLifecycle WITH(UPDLOCK,HOLDLOCK)
          WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND FlowKind='COMPANY_REGISTRATION';
        IF @GuidedState='EXPIRED' OR (@GuidedState='OPEN' AND @GuidedExpiresAtUtc<=@Now)
        BEGIN
            UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED' WHERE ConversationId=@ConversationId AND State='OPEN' AND ExpiresAtUtc<=@Now;
            UPDATE o SET State='EXPIRED',UpdatedAtUtc=@Now FROM MARVIRTUAL.CompanyRegistrationOperations o JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId AND o.State IN('CAPTURING','READY');
            SET @State='EXPIRED'; COMMIT TRANSACTION; GOTO ReturnSnapshot;
        END;
        IF @Current=0 THROW 51706,'VIEW_EXPIRED',1;

        SELECT @OperationId=OperationId,@State=State,@Revision=Revision,@Code=Code,@Name=Name,
          @CodeError=CodeErrorCode,@NameError=NameErrorCode,@CompanyId=CompanyId,@ResultCode=ResultCode,@ResultName=ResultName
        FROM MARVIRTUAL.CompanyRegistrationOperations WITH(UPDLOCK,HOLDLOCK)
        WHERE ViewId=@ViewId AND ClientRequestId=@ClientRequestId;
        IF @OperationId IS NOT NULL
        BEGIN
            SET @Replayed=1;
            COMMIT TRANSACTION;
            GOTO ReturnSnapshot;
        END;

        UPDATE MARVIRTUAL.CompanyRegistrationOperations SET State='EXPIRED',UpdatedAtUtc=@Now
          WHERE ViewId=@ViewId AND IsPending=1;

        DECLARE @CaptureNameNorm NVARCHAR(MAX)=LTRIM(RTRIM(@InputName)),
          @CaptureName NVARCHAR(100)=NULL,@CaptureNameError NVARCHAR(32)=NULL;
        IF @CaptureNameNorm IS NULL OR DATALENGTH(@CaptureNameNorm)=0
            SET @CaptureNameError=N'FIELD_REQUIRED';
        ELSE IF DATALENGTH(@CaptureNameNorm)/2>100
            SET @CaptureNameError=N'FIELD_TOO_LONG';

        ELSE
            SET @CaptureName=CONVERT(NVARCHAR(100),@CaptureNameNorm);

        SET @OperationId=NEWID();
        SET @Revision=1;
        SET @State='CAPTURING';
        SET @Code=NULL;
        SET @CodeError=N'FIELD_REQUIRED';
        SET @Name=@CaptureName;
        SET @NameError=@CaptureNameError;
        INSERT MARVIRTUAL.CompanyRegistrationOperations(OperationId,ViewId,ClientRequestId,Revision,State,Code,Name,
          CodeErrorCode,NameErrorCode,ExpiresAtUtc)
          VALUES(@OperationId,@ViewId,@ClientRequestId,@Revision,@State,@Code,@Name,@CodeError,@NameError,COALESCE(@GuidedExpiresAtUtc,DATEADD(HOUR,24,@Now)));
        COMMIT TRANSACTION;
        GOTO ReturnSnapshot;
    END;

    IF @Action='OPEN_VIEW'
    BEGIN
        IF @ConversationId IS NULL OR @ClientViewNonce IS NULL THROW 51701,'INVALID_REQUEST',1;
        IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations
          WHERE ConversationId=@ConversationId AND OwnerUserId=@OperatorUserId AND OwnerApplicationId=@OperatorApplicationId)
            THROW 51704,'OPERATION_NOT_FOUND',1;
        BEGIN TRANSACTION;
        SET @LockResource=N'FaroCompanyRegistration:Nonce:'+CONVERT(NVARCHAR(36),@OperatorUserId)+N':'+CONVERT(NVARCHAR(36),@OperatorApplicationId)+N':'+CONVERT(NVARCHAR(36),@ClientViewNonce);
        EXEC @LockResult=sys.sp_getapplock @Resource=@LockResource,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
        IF @LockResult<0 THROW 51703,'RETRYABLE_CONFLICT',1;
        SELECT @GuidedExpiresAtUtc=ExpiresAtUtc,@GuidedState=State FROM MARVIRTUAL.GuidedConversationLifecycle WITH(UPDLOCK,HOLDLOCK)
          WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND FlowKind='COMPANY_REGISTRATION';
        IF @GuidedState='OPEN' AND @GuidedExpiresAtUtc<=@Now
        BEGIN
            UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED' WHERE ConversationId=@ConversationId AND State='OPEN';
            UPDATE o SET State='EXPIRED',UpdatedAtUtc=@Now FROM MARVIRTUAL.CompanyRegistrationOperations o JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId AND o.State IN('CAPTURING','READY');
            SET @GuidedState='EXPIRED';
        END;
        SELECT @ViewId=ViewId,@Current=IsCurrent,@ExistingConversation=ConversationId
        FROM MARVIRTUAL.CompanyRegistrationViews WITH(UPDLOCK,HOLDLOCK)
        WHERE OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId
          AND ClientViewNonce=@ClientViewNonce;
        IF @ViewId IS NULL AND @GuidedState IS NOT NULL
        BEGIN
            SELECT TOP(1) @ViewId=ViewId,@Current=IsCurrent FROM MARVIRTUAL.CompanyRegistrationViews WITH(UPDLOCK,HOLDLOCK)
              WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND IsCurrent=1
              ORDER BY CreatedAtUtc DESC;
            IF @ViewId IS NOT NULL BEGIN SET @ExistingConversation=@ConversationId; SET @Replayed=1; END;
        END;
        IF @ViewId IS NOT NULL
        BEGIN
            IF @ExistingConversation<>@ConversationId THROW 51704,'OPERATION_NOT_FOUND',1;
            SELECT TOP(1) @OperationId=o.OperationId,@State=o.State,@Revision=o.Revision,@Code=o.Code,@Name=o.Name,
              @CodeError=o.CodeErrorCode,@NameError=o.NameErrorCode,@CompanyId=o.CompanyId,@ResultCode=o.ResultCode,@ResultName=o.ResultName
            FROM MARVIRTUAL.CompanyRegistrationOperations o WHERE o.ViewId=@ViewId ORDER BY o.CreatedAtUtc DESC;
            IF @OperationId IS NULL AND @GuidedState='EXPIRED' SET @State='EXPIRED';
            ELSE IF @OperationId IS NULL AND @GuidedState='OPEN' SET @State='CAPTURING';
            SET @Replayed=1;
            COMMIT TRANSACTION;
            GOTO ReturnSnapshot;
        END;
        UPDATE MARVIRTUAL.CompanyRegistrationViews SET IsCurrent=0
          WHERE OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId
            AND ConversationId=@ConversationId AND IsCurrent=1;
        UPDATE o SET State='EXPIRED',UpdatedAtUtc=@Now
        FROM MARVIRTUAL.CompanyRegistrationOperations o
        JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId
        WHERE v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
          AND v.ConversationId=@ConversationId AND o.IsPending=1;
        SET @ViewId=NEWID(); SET @Current=1;
        INSERT MARVIRTUAL.CompanyRegistrationViews(ViewId,OperatorUserId,OperatorApplicationId,ConversationId,ClientViewNonce,IsCurrent)
          VALUES(@ViewId,@OperatorUserId,@OperatorApplicationId,@ConversationId,@ClientViewNonce,1);
        COMMIT TRANSACTION;
        GOTO ReturnSnapshot;
    END;

    IF @Action='UPDATE'
    BEGIN
        IF @ConversationId IS NULL OR @ViewId IS NULL OR @OperationId IS NULL OR @Revision IS NULL OR @Revision<1
            THROW 51701,'INVALID_REQUEST',1;
        BEGIN TRANSACTION;
        SET @LockResource=N'FaroCompanyRegistration:Conversation:'+CONVERT(NVARCHAR(36),@OperatorUserId)+N':'+CONVERT(NVARCHAR(36),@OperatorApplicationId)+N':'+CONVERT(NVARCHAR(36),@ConversationId);
        EXEC @LockResult=sys.sp_getapplock @Resource=@LockResource,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
        IF @LockResult<0 THROW 51703,'RETRYABLE_CONFLICT',1;
        SELECT @Current=v.IsCurrent FROM MARVIRTUAL.CompanyRegistrationViews v WITH(UPDLOCK,HOLDLOCK)
        WHERE v.ViewId=@ViewId AND v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId;
        IF @Current IS NULL THROW 51704,'OPERATION_NOT_FOUND',1;
        SELECT @State=o.State,@Revision=o.Revision,@Code=o.Code,@Name=o.Name,@CodeError=o.CodeErrorCode,@NameError=o.NameErrorCode,
          @CompanyId=o.CompanyId,@ResultCode=o.ResultCode,@ResultName=o.ResultName
        FROM MARVIRTUAL.CompanyRegistrationOperations o WITH(UPDLOCK,HOLDLOCK)
        WHERE o.OperationId=@OperationId AND o.ViewId=@ViewId;
        IF @State IS NULL THROW 51704,'OPERATION_NOT_FOUND',1;
        IF @State='COMMITTED' THROW 51705,'ALREADY_COMMITTED',1;
        IF @State='EXPIRED' OR @Now>=(SELECT ExpiresAtUtc FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@OperationId)
        BEGIN
            UPDATE MARVIRTUAL.CompanyRegistrationOperations SET State='EXPIRED',UpdatedAtUtc=@Now WHERE OperationId=@OperationId AND State IN('CAPTURING','READY');
            UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED' WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND FlowKind='COMPANY_REGISTRATION' AND State='OPEN' AND ExpiresAtUtc<=@Now;
            COMMIT TRANSACTION;
            THROW 51706,'VIEW_EXPIRED',1;
        END;
        IF @Current=0 OR @State='CANCELLED'
        BEGIN
            ROLLBACK TRANSACTION;
            THROW 51706,'VIEW_EXPIRED',1;
        END;
        IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@ConversationId AND OwnerUserId=@OperatorUserId AND OwnerApplicationId=@OperatorApplicationId)
        BEGIN
            UPDATE MARVIRTUAL.CompanyRegistrationOperations SET State='EXPIRED',UpdatedAtUtc=@Now WHERE OperationId=@OperationId AND IsPending=1;
            COMMIT TRANSACTION; SET @State='EXPIRED'; GOTO ReturnSnapshot;
        END;
        IF @ExpectedRevision<>@Revision THROW 51707,'SUMMARY_STALE',1;
        DECLARE @OldRevision INT=(SELECT Revision FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@OperationId),
          @NextCode NVARCHAR(50)=@Code,@NextName NVARCHAR(100)=@Name,
          @NextCodeError VARCHAR(32)=NULL,@NextNameError VARCHAR(32)=NULL,
          @CodeNorm NVARCHAR(MAX)=CASE WHEN @HasCode=1 THEN LTRIM(RTRIM(@InputCode)) ELSE @Code END,
          @NameNorm NVARCHAR(MAX)=CASE WHEN @HasName=1 THEN LTRIM(RTRIM(@InputName)) ELSE @Name END,
          @Invalid BIT=0;
        IF @HasCode=1
        BEGIN
            IF @CodeNorm IS NULL OR DATALENGTH(@CodeNorm)=0 BEGIN SET @NextCode=NULL; SET @NextCodeError='FIELD_REQUIRED'; END
            ELSE IF DATALENGTH(@CodeNorm)/2>50 BEGIN SET @NextCode=NULL; SET @NextCodeError='FIELD_TOO_LONG'; END

            ELSE SET @NextCode=CONVERT(NVARCHAR(50),@CodeNorm);
        END;
        IF @HasName=1
        BEGIN
            IF @NameNorm IS NULL OR DATALENGTH(@NameNorm)=0 BEGIN SET @NextName=NULL; SET @NextNameError='FIELD_REQUIRED'; END
            ELSE IF DATALENGTH(@NameNorm)/2>100 BEGIN SET @NextName=NULL; SET @NextNameError='FIELD_TOO_LONG'; END

            ELSE SET @NextName=CONVERT(NVARCHAR(100),@NameNorm);
        END;
        IF @HasCode=0 AND @NextCode IS NULL SET @NextCodeError='FIELD_REQUIRED';
        IF @HasName=0 AND @NextName IS NULL SET @NextNameError='FIELD_REQUIRED';
        IF @HasCode=0 SET @NextCodeError=@CodeError;
        IF @HasName=0 SET @NextNameError=@NameError;
        IF @HasCode=0 AND @Code IS NULL AND @NextCode IS NOT NULL SET @NextCodeError=NULL;
        IF @HasName=0 AND @Name IS NULL AND @NextName IS NOT NULL SET @NextNameError=NULL;
        DECLARE @Changed BIT=CASE WHEN ISNULL(CONVERT(VARBINARY(MAX),@NextCode),0x01)<>ISNULL(CONVERT(VARBINARY(MAX),@Code),0x01)
          OR ISNULL(CONVERT(VARBINARY(MAX),@NextName),0x01)<>ISNULL(CONVERT(VARBINARY(MAX),@Name),0x01)
          OR ISNULL(@NextCodeError,'')<>ISNULL(@CodeError,'') OR ISNULL(@NextNameError,'')<>ISNULL(@NameError,'') THEN 1 ELSE 0 END;
        SET @Revision=@OldRevision+CASE WHEN @Changed=1 THEN 1 ELSE 0 END;
        SET @State=CASE WHEN @NextCode IS NOT NULL AND @NextName IS NOT NULL AND @NextCodeError IS NULL AND @NextNameError IS NULL THEN 'READY' ELSE 'CAPTURING' END;
        UPDATE MARVIRTUAL.CompanyRegistrationOperations SET Code=@NextCode,Name=@NextName,CodeErrorCode=@NextCodeError,
          NameErrorCode=@NextNameError,Revision=@Revision,State=@State,UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
        COMMIT TRANSACTION;
        SET @Code=@NextCode; SET @Name=@NextName; SET @CodeError=@NextCodeError; SET @NameError=@NextNameError;
        GOTO ReturnSnapshot;
    END;

    IF @Action='STATUS' OR @Action='CONFIRM' OR @Action='REJECT' OR @Action='RECONCILE_HISTORY'
    BEGIN
        IF @ConversationId IS NULL OR @ViewId IS NULL OR @OperationId IS NULL
            THROW 51701,'INVALID_REQUEST',1;
        IF @Action IN ('CONFIRM','REJECT') AND (@Revision IS NULL OR @Revision<1) THROW 51701,'INVALID_REQUEST',1;
        BEGIN TRANSACTION;
        SET @LockResource=N'FaroCompanyRegistration:Conversation:'+CONVERT(NVARCHAR(36),@OperatorUserId)+N':'+CONVERT(NVARCHAR(36),@OperatorApplicationId)+N':'+CONVERT(NVARCHAR(36),@ConversationId);
        EXEC @LockResult=sys.sp_getapplock @Resource=@LockResource,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
        IF @LockResult<0 THROW 51703,'RETRYABLE_CONFLICT',1;
        SELECT @Current=v.IsCurrent FROM MARVIRTUAL.CompanyRegistrationViews v WITH(UPDLOCK,HOLDLOCK)
        WHERE v.ViewId=@ViewId AND v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId;
        IF @Current IS NULL THROW 51704,'OPERATION_NOT_FOUND',1;
        SELECT @State=o.State,@Revision=o.Revision,@Code=o.Code,@Name=o.Name,@CodeError=o.CodeErrorCode,@NameError=o.NameErrorCode,
          @CompanyId=o.CompanyId,@ResultCode=o.ResultCode,@ResultName=o.ResultName
        FROM MARVIRTUAL.CompanyRegistrationOperations o WITH(UPDLOCK,HOLDLOCK)
        WHERE o.OperationId=@OperationId AND o.ViewId=@ViewId;
        IF @State IS NULL THROW 51704,'OPERATION_NOT_FOUND',1;
        IF @Action='STATUS'
        BEGIN
            IF @State IN ('CAPTURING','READY') AND @Now>=(SELECT ExpiresAtUtc FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@OperationId)
            BEGIN
                UPDATE MARVIRTUAL.CompanyRegistrationOperations SET State='EXPIRED',UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
            UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED' WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND FlowKind='COMPANY_REGISTRATION' AND State='OPEN' AND ExpiresAtUtc<=@Now;
                SET @State='EXPIRED';
            END;
            COMMIT TRANSACTION; GOTO ReturnSnapshot;
        END;
        IF @Action='RECONCILE_HISTORY'
        BEGIN
            IF @State<>'COMMITTED' BEGIN COMMIT TRANSACTION; GOTO ReturnSnapshot; END;
            IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatMessages m JOIN MARVIRTUAL.ChatConversations c ON c.ConversationId=m.ConversationId
              WHERE c.ConversationId=@ConversationId AND c.OwnerUserId=@OperatorUserId AND c.OwnerApplicationId=@OperatorApplicationId
                AND m.Role='assistant' AND ISJSON(m.PresentationJson)=1
                AND JSON_VALUE(m.PresentationJson,'$.CompanyRegistration.OperationId')=CONVERT(NVARCHAR(36),@OperationId))
            BEGIN
                DECLARE @ResultAnswer NVARCHAR(MAX)=N'CompaÃƒÂ±ÃƒÂ­a '+@ResultName+N' ('+@ResultCode+N') registrada. No se asignaron aplicaciones ni accesos.';
                DECLARE @ResultHistory TABLE(ConversationId UNIQUEIDENTIFIER);
                INSERT @ResultHistory EXEC MARVIRTUAL.Chat_SaveConversationTurn
                  @OperatorUserId=@OperatorUserId,@OperatorApplicationId=@OperatorApplicationId,@ConversationId=@ConversationId,
                  @Question=@ResultAnswer,@Answer=@ResultAnswer,@Intent='company_registration',@PresentationJson=@PresentationJson;
            END;
            SET @Replayed=1;
            COMMIT TRANSACTION; GOTO ReturnSnapshot;
        END;
        IF @Action='REJECT'
        BEGIN
            IF @State='COMMITTED' BEGIN ROLLBACK TRANSACTION; THROW 51708,'ALREADY_COMMITTED',1; END;
            IF @State='CANCELLED' BEGIN SET @Replayed=1; COMMIT TRANSACTION; GOTO ReturnSnapshot; END;
            IF @State='EXPIRED' BEGIN ROLLBACK TRANSACTION; THROW 51706,'VIEW_EXPIRED',1; END;
            IF @Current=0 BEGIN ROLLBACK TRANSACTION; THROW 51706,'VIEW_EXPIRED',1; END;
            IF @Now>=(SELECT ExpiresAtUtc FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@OperationId)
            BEGIN UPDATE MARVIRTUAL.CompanyRegistrationOperations SET State='EXPIRED',UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
            UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED' WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND FlowKind='COMPANY_REGISTRATION' AND State='OPEN' AND ExpiresAtUtc<=@Now; COMMIT TRANSACTION; SET @State='EXPIRED'; GOTO ReturnSnapshot; END;
            IF @ExpectedRevision<>(SELECT Revision FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@OperationId)
            BEGIN ROLLBACK TRANSACTION; THROW 51707,'SUMMARY_STALE',1; END;
            UPDATE MARVIRTUAL.CompanyRegistrationOperations SET State='CANCELLED',UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
            SET @State='CANCELLED'; COMMIT TRANSACTION; GOTO ReturnSnapshot;
        END;

        IF @Action='CONFIRM'
        BEGIN
            IF @State='COMMITTED'
            BEGIN
                IF @ExpectedRevision<>(SELECT Revision FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@OperationId)
                BEGIN ROLLBACK TRANSACTION; THROW 51707,'SUMMARY_STALE',1; END;
                SET @Replayed=1; COMMIT TRANSACTION; GOTO ReturnSnapshot;
            END;
            IF @State='EXPIRED' BEGIN ROLLBACK TRANSACTION; THROW 51706,'VIEW_EXPIRED',1; END;
            IF @Current=0 BEGIN ROLLBACK TRANSACTION; THROW 51706,'VIEW_EXPIRED',1; END;
            IF @State<>'READY' BEGIN ROLLBACK TRANSACTION; THROW 51702,'SUMMARY_STALE',1; END;
            IF @ExpectedRevision<>(SELECT Revision FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@OperationId)
            BEGIN ROLLBACK TRANSACTION; THROW 51707,'SUMMARY_STALE',1; END;
            IF @Now>=(SELECT ExpiresAtUtc FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@OperationId)
            BEGIN UPDATE MARVIRTUAL.CompanyRegistrationOperations SET State='EXPIRED',UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
            UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED' WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND FlowKind='COMPANY_REGISTRATION' AND State='OPEN' AND ExpiresAtUtc<=@Now;
            COMMIT TRANSACTION; THROW 51706,'VIEW_EXPIRED',1; END;
            IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@ConversationId AND OwnerUserId=@OperatorUserId AND OwnerApplicationId=@OperatorApplicationId)
            BEGIN UPDATE MARVIRTUAL.CompanyRegistrationOperations SET State='EXPIRED',UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
            UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED' WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND FlowKind='COMPANY_REGISTRATION' AND State='OPEN' AND ExpiresAtUtc<=@Now; COMMIT TRANSACTION; SET @State='EXPIRED'; GOTO ReturnSnapshot; END;

            DECLARE @CodeResource NVARCHAR(255)=N'FaroCompanyRegistration:Code:'+CONVERT(VARCHAR(64),HASHBYTES('SHA2_256',CONVERT(VARBINARY(MAX),@Code)),2),
              @NameResource NVARCHAR(255)=N'FaroCompanyRegistration:Name:'+CONVERT(VARCHAR(64),HASHBYTES('SHA2_256',CONVERT(VARBINARY(MAX),@Name)),2),
              @FirstResource NVARCHAR(255),@SecondResource NVARCHAR(255),@CodeLock INT,@NameLock INT;
            IF @CodeResource<@NameResource BEGIN SET @FirstResource=@CodeResource; SET @SecondResource=@NameResource; END
            ELSE BEGIN SET @FirstResource=@NameResource; SET @SecondResource=@CodeResource; END;
            EXEC @LockResult=sys.sp_getapplock @Resource=@FirstResource,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
            IF @LockResult<0 BEGIN ROLLBACK TRANSACTION; THROW 51703,'RETRYABLE_CONFLICT',1; END;
            EXEC @LockResult=sys.sp_getapplock @Resource=@SecondResource,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
            IF @LockResult<0 BEGIN ROLLBACK TRANSACTION; THROW 51703,'RETRYABLE_CONFLICT',1; END;
            IF EXISTS(SELECT 1 FROM security.GeneralCompanies WHERE FaroCodeKey=@Code COLLATE SQL_Latin1_General_CP1_CI_AS)
               OR EXISTS(SELECT 1 FROM security.GeneralCompanies WHERE FaroNameKey=@Name COLLATE SQL_Latin1_General_CP1_CI_AS)
            BEGIN
                SET @CodeError=CASE WHEN EXISTS(SELECT 1 FROM security.GeneralCompanies WHERE FaroCodeKey=@Code COLLATE SQL_Latin1_General_CP1_CI_AS) THEN 'CODE_EXISTS' ELSE NULL END;
                SET @NameError=CASE WHEN EXISTS(SELECT 1 FROM security.GeneralCompanies WHERE FaroNameKey=@Name COLLATE SQL_Latin1_General_CP1_CI_AS) THEN 'NAME_EXISTS' ELSE NULL END;

                SET @Revision=@Revision+1; SET @State='CAPTURING';
                UPDATE MARVIRTUAL.CompanyRegistrationOperations SET Code=@Code,Name=@Name,CodeErrorCode=@CodeError,NameErrorCode=@NameError,
                  Revision=@Revision,State=@State,UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
                COMMIT TRANSACTION; GOTO ReturnSnapshot;
            END;
            DECLARE @Created TABLE(Id UNIQUEIDENTIFIER);
            BEGIN TRY
                INSERT security.GeneralCompanies(Code,Name,IsActive) OUTPUT inserted.Id INTO @Created VALUES(@Code,@Name,1);
            END TRY
            BEGIN CATCH
                IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
                IF ERROR_NUMBER() IN (2601,2627)
                BEGIN
                    BEGIN TRANSACTION;
                    SET @CodeError=CASE WHEN EXISTS(SELECT 1 FROM security.GeneralCompanies WHERE FaroCodeKey=@Code COLLATE SQL_Latin1_General_CP1_CI_AS) THEN 'CODE_EXISTS' ELSE NULL END;
                    SET @NameError=CASE WHEN EXISTS(SELECT 1 FROM security.GeneralCompanies WHERE FaroNameKey=@Name COLLATE SQL_Latin1_General_CP1_CI_AS) THEN 'NAME_EXISTS' ELSE NULL END;
                    IF @CodeError IS NULL AND @NameError IS NULL BEGIN ROLLBACK TRANSACTION; THROW; END;

                    SET @Revision=@Revision+1; SET @State='CAPTURING';
                    UPDATE MARVIRTUAL.CompanyRegistrationOperations SET Code=@Code,Name=@Name,CodeErrorCode=@CodeError,NameErrorCode=@NameError,
                      Revision=@Revision,State=@State,UpdatedAtUtc=SYSUTCDATETIME() WHERE OperationId=@OperationId;
                    COMMIT TRANSACTION; GOTO ReturnSnapshot;
                END;
                THROW;
            END CATCH;
            SELECT @CompanyId=Id FROM @Created;
            SET @ResultCode=@Code; SET @ResultName=@Name; SET @State='COMMITTED';
            UPDATE MARVIRTUAL.CompanyRegistrationOperations SET State='COMMITTED',CompanyId=@CompanyId,ResultCode=@ResultCode,ResultName=@ResultName,
              CodeErrorCode=NULL,NameErrorCode=NULL,UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
            UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='COMMITTED' WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND FlowKind='COMPANY_REGISTRATION' AND State='OPEN';
            COMMIT TRANSACTION;
            GOTO ReturnSnapshot;
        END;
    END;

ReturnSnapshot:
    IF @ViewId IS NOT NULL AND @OperationId IS NULL
        SELECT TOP(1) @OperationId=OperationId,@Revision=Revision,@State=State,@Code=Code,@Name=Name,
          @CodeError=CodeErrorCode,@NameError=NameErrorCode,@CompanyId=CompanyId,@ResultCode=ResultCode,@ResultName=ResultName
        FROM MARVIRTUAL.CompanyRegistrationOperations WHERE ViewId=@ViewId ORDER BY CreatedAtUtc DESC;
    SELECT @ConversationId AS ConversationId,@ViewId AS ViewId,@OperationId AS OperationId,@Revision AS Revision,
      @State AS State,@Code AS Code,@Name AS Name,@CodeError AS CodeErrorCode,@NameError AS NameErrorCode,
      (SELECT ExpiresAtUtc FROM MARVIRTUAL.CompanyRegistrationOperations WHERE OperationId=@OperationId) AS ExpiresAtUtc,
      @CompanyId AS CompanyId,@ResultCode AS ResultCode,@ResultName AS ResultName,@Replayed AS Replayed,
      (SELECT IsCurrent FROM MARVIRTUAL.CompanyRegistrationViews WHERE ViewId=@ViewId) AS IsCurrent;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE MARVIRTUAL.Chat_ContextClear
 @OperatorUserId UNIQUEIDENTIFIER,@OperatorApplicationId UNIQUEIDENTIFIER
AS
BEGIN
 SET NOCOUNT ON; EXEC MARVIRTUAL.Chat_AssertFaroAdmin @OperatorUserId,@OperatorApplicationId;
 DELETE MARVIRTUAL.ChatConversationContext WHERE OwnerUserId=@OperatorUserId AND OwnerApplicationId=@OperatorApplicationId;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE MARVIRTUAL.Chat_ContextGet
 @OperatorUserId UNIQUEIDENTIFIER,@OperatorApplicationId UNIQUEIDENTIFIER,@ConversationId UNIQUEIDENTIFIER
AS
BEGIN
 SET NOCOUNT ON; EXEC MARVIRTUAL.Chat_AssertFaroAdmin @OperatorUserId,@OperatorApplicationId;
 SELECT c.RelationCode,c.DirectionCode,c.SubjectQuery,c.CompanyQuery,c.ApplicationQuery,c.ListEntityOnly,c.ExpiresAtUtc FROM MARVIRTUAL.ChatConversationContext c JOIN MARVIRTUAL.ChatConversations h ON h.ConversationId=c.ConversationId WHERE c.ConversationId=@ConversationId AND c.OwnerUserId=@OperatorUserId AND c.OwnerApplicationId=@OperatorApplicationId AND c.ExpiresAtUtc>SYSUTCDATETIME();
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE MARVIRTUAL.Chat_ContextSave
 @OperatorUserId UNIQUEIDENTIFIER,@OperatorApplicationId UNIQUEIDENTIFIER,@ConversationId UNIQUEIDENTIFIER,
 @RelationCode VARCHAR(32)=NULL,@DirectionCode VARCHAR(32)=NULL,@SubjectQuery NVARCHAR(100)=NULL,@CompanyQuery NVARCHAR(100)=NULL,@ApplicationQuery NVARCHAR(100)=NULL,@ListEntityOnly BIT=0,@ExpiresAtUtc DATETIME2(7)
AS
BEGIN
 SET NOCOUNT ON; SET XACT_ABORT ON; EXEC MARVIRTUAL.Chat_AssertFaroAdmin @OperatorUserId,@OperatorApplicationId;
 IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@ConversationId AND OwnerUserId=@OperatorUserId AND OwnerApplicationId=@OperatorApplicationId) THROW 51608,'Chat conversation is unavailable.',1;
 MERGE MARVIRTUAL.ChatConversationContext AS t USING(SELECT @ConversationId ConversationId) s ON t.ConversationId=s.ConversationId
 WHEN MATCHED THEN UPDATE SET RelationCode=@RelationCode,DirectionCode=@DirectionCode,SubjectQuery=@SubjectQuery,CompanyQuery=@CompanyQuery,ApplicationQuery=@ApplicationQuery,ListEntityOnly=@ListEntityOnly,ExpiresAtUtc=@ExpiresAtUtc,UpdatedAtUtc=SYSUTCDATETIME()
 WHEN NOT MATCHED THEN INSERT(ConversationId,OwnerUserId,OwnerApplicationId,RelationCode,DirectionCode,SubjectQuery,CompanyQuery,ApplicationQuery,ListEntityOnly,ExpiresAtUtc) VALUES(@ConversationId,@OperatorUserId,@OperatorApplicationId,@RelationCode,@DirectionCode,@SubjectQuery,@CompanyQuery,@ApplicationQuery,@ListEntityOnly,@ExpiresAtUtc);
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE MARVIRTUAL.Chat_ExploreAccess
 @OperatorUserId UNIQUEIDENTIFIER,
 @OperatorApplicationId UNIQUEIDENTIFIER,
 @RelationCode VARCHAR(32),
 @DirectionCode VARCHAR(32),
 @SubjectQuery NVARCHAR(100)=NULL,
 @CompanyQuery NVARCHAR(100)=NULL,
 @ApplicationQuery NVARCHAR(100)=NULL
AS
BEGIN
 SET NOCOUNT ON;
 -- Q023-010 marker; this migration expands only the approved relationship catalog.
 EXEC MARVIRTUAL.Chat_AssertFaroAdmin @OperatorUserId,@OperatorApplicationId;
 IF @RelationCode IS NULL OR @RelationCode NOT IN ('COMPANY_APPLICATION','APPLICATION_SCREEN','SCREEN_ROLE','ROLE_USER','APPLICATION_USER','USER_DEVICE','USER_VISIBLE_SCREENS','APPLICATION_ROLE','COMPANY_SCREEN','COMPANY_ROLE','COMPANY_APPLICATION_USER','ROLE_DESCRIPTION','USER_EMAIL','USER_PHONE') THROW 51602,'Unsupported explorer relation.',1;
 IF @DirectionCode IS NULL OR @DirectionCode NOT IN ('LEFT_TO_RIGHT','RIGHT_TO_LEFT') THROW 51603,'Unsupported explorer direction.',1;
 IF LEN(@SubjectQuery)>100 OR LEN(@CompanyQuery)>100 OR LEN(@ApplicationQuery)>100 THROW 51604,'Explorer filter exceeds allowed length.',1;
 IF (@RelationCode IN ('USER_DEVICE','COMPANY_APPLICATION_USER','USER_EMAIL','USER_PHONE') AND @DirectionCode<>'LEFT_TO_RIGHT') THROW 51606,'Unsupported explorer direction for this relation.',1;
 DECLARE @q NVARCHAR(100)=NULLIF(LTRIM(RTRIM(@SubjectQuery)),N''), @c NVARCHAR(100)=NULLIF(LTRIM(RTRIM(@CompanyQuery)),N''), @a NVARCHAR(100)=NULLIF(LTRIM(RTRIM(@ApplicationQuery)),N'');
 IF (@RelationCode='COMPANY_APPLICATION' AND @DirectionCode='LEFT_TO_RIGHT' AND @c IS NULL)
  OR (@RelationCode='COMPANY_APPLICATION' AND @DirectionCode='RIGHT_TO_LEFT' AND @a IS NULL)
  OR (@RelationCode='APPLICATION_SCREEN' AND @DirectionCode='LEFT_TO_RIGHT' AND @a IS NULL)
  OR (@RelationCode='APPLICATION_SCREEN' AND @DirectionCode='RIGHT_TO_LEFT' AND @q IS NULL)
  OR (@RelationCode='SCREEN_ROLE' AND @q IS NULL)
  OR (@RelationCode='ROLE_USER' AND @q IS NULL)
  OR (@RelationCode='APPLICATION_USER' AND @DirectionCode='LEFT_TO_RIGHT' AND @a IS NULL)
  OR (@RelationCode='APPLICATION_USER' AND @DirectionCode='RIGHT_TO_LEFT' AND @q IS NULL AND @a IS NULL)
  OR (@RelationCode='USER_DEVICE' AND @q IS NULL)
  OR (@RelationCode='USER_VISIBLE_SCREENS' AND (@q IS NULL OR @a IS NULL))
  OR (@RelationCode='APPLICATION_ROLE' AND @DirectionCode='LEFT_TO_RIGHT' AND @a IS NULL)
  OR (@RelationCode='APPLICATION_ROLE' AND @DirectionCode='RIGHT_TO_LEFT' AND @q IS NULL)
  OR (@RelationCode='COMPANY_SCREEN' AND @DirectionCode='LEFT_TO_RIGHT' AND @c IS NULL)
  OR (@RelationCode='COMPANY_SCREEN' AND @DirectionCode='RIGHT_TO_LEFT' AND @q IS NULL)
  OR (@RelationCode='COMPANY_ROLE' AND @DirectionCode='LEFT_TO_RIGHT' AND @c IS NULL)
  OR (@RelationCode='COMPANY_ROLE' AND @DirectionCode='RIGHT_TO_LEFT' AND @q IS NULL)
  OR (@RelationCode='COMPANY_APPLICATION_USER' AND @c IS NULL)
  OR (@RelationCode IN ('USER_EMAIL','USER_PHONE') AND @q IS NULL)
   THROW 51605,'Required relationship source or application filter is missing.',1;
 DECLARE @p NVARCHAR(205)=CASE WHEN @q IS NULL THEN NULL ELSE N'%'+REPLACE(REPLACE(REPLACE(@q,N'[',N'[[]'),N'%',N'[%]'),N'_',N'[_]')+N'%' END;
 DECLARE @cp NVARCHAR(205)=CASE WHEN @c IS NULL THEN NULL ELSE N'%'+REPLACE(REPLACE(REPLACE(@c,N'[',N'[[]'),N'%',N'[%]'),N'_',N'[_]')+N'%' END;
 CREATE TABLE #R(LeftName NVARCHAR(200),LeftCode NVARCHAR(100),RightName NVARCHAR(200),RightCode NVARCHAR(100),LeftStatus NVARCHAR(32),RightStatus NVARCHAR(32),Detail NVARCHAR(300),LastSeen DATETIME2(7) NULL);

 IF @RelationCode='COMPANY_APPLICATION'
  INSERT #R SELECT gc.Name,gc.Code,a.Name,a.Code,IIF(gc.IsActive=1,N'Activa',N'Inactiva'),IIF(a.IsActive=1,N'Activa',N'Inactiva'),NULL,NULL FROM security.CompanyApplications ca JOIN security.GeneralCompanies gc ON gc.Id=ca.GeneralCompanyId JOIN security.Applications a ON a.Id=ca.ApplicationId WHERE ca.IsActive=1 AND gc.IsActive=1 AND a.IsActive=1 AND (@cp IS NULL OR gc.Name LIKE @cp OR gc.Code LIKE @cp) AND (@a IS NULL OR a.Name=@a OR a.Code=@a);
 IF @RelationCode='APPLICATION_SCREEN'
  INSERT #R SELECT a.Name,a.Code,COALESCE(s.Title,s.Code),s.Code,IIF(a.IsActive=1,N'Activa',N'Inactiva'),IIF(s.IsActive=1,N'Activa',N'Inactiva'),s.Route,NULL FROM security.Applications a JOIN security.Screens s ON s.ApplicationId=a.Id WHERE a.IsActive=1 AND s.IsActive=1 AND (@a IS NULL OR a.Name=@a OR a.Code=@a) AND (@p IS NULL OR s.Code LIKE @p OR s.Title LIKE @p OR s.Route LIKE @p);
 IF @RelationCode='SCREEN_ROLE'
  INSERT #R SELECT COALESCE(s.Title,s.Code),s.Code,r.Name,CONVERT(NVARCHAR(100),r.Id),N'Activa',N'Definido',a.Code,NULL FROM security.Screens s JOIN security.RoleScreens rs ON rs.ScreenId=s.Id JOIN security.Roles r ON r.Id=rs.RoleId AND r.ApplicationId=s.ApplicationId JOIN security.Applications a ON a.Id=s.ApplicationId WHERE s.IsActive=1 AND a.IsActive=1 AND (@a IS NULL OR a.Code=@a OR a.Name=@a) AND ((@DirectionCode='LEFT_TO_RIGHT' AND (@p IS NULL OR s.Code LIKE @p OR s.Title LIKE @p)) OR (@DirectionCode='RIGHT_TO_LEFT' AND (@p IS NULL OR r.Name LIKE @p)));
 IF @RelationCode='ROLE_USER'
  INSERT #R SELECT r.Name,CONVERT(NVARCHAR(100),r.Id),COALESCE(NULLIF(u.Name,N''),u.UserName),u.UserName,N'Definido',N'Activa',a.Code,NULL FROM security.UserRoles ur JOIN security.Roles r ON r.Id=ur.RoleId AND r.ApplicationId=ur.ApplicationId JOIN security.Users u ON u.Id=ur.UserId JOIN security.ApplicationUsers au ON au.UserId=u.Id AND au.ApplicationId=ur.ApplicationId AND au.IsActive=1 JOIN security.Applications a ON a.Id=ur.ApplicationId WHERE u.IsActive=1 AND u.IsBlocked=0 AND u.IsDeleted=0 AND a.IsActive=1 AND (@a IS NULL OR a.Code=@a OR a.Name=@a) AND ((@DirectionCode='LEFT_TO_RIGHT' AND (@p IS NULL OR r.Name LIKE @p)) OR (@DirectionCode='RIGHT_TO_LEFT' AND (@p IS NULL OR u.Name LIKE @p OR u.UserName LIKE @p OR u.Email LIKE @p)));
 IF @RelationCode='APPLICATION_USER'
  INSERT #R SELECT a.Name,a.Code,COALESCE(NULLIF(u.Name,N''),u.UserName),u.UserName,N'Activa',N'Activa',NULL,NULL FROM security.ApplicationUsers au JOIN security.Applications a ON a.Id=au.ApplicationId JOIN security.Users u ON u.Id=au.UserId WHERE au.IsActive=1 AND a.IsActive=1 AND u.IsActive=1 AND u.IsBlocked=0 AND u.IsDeleted=0 AND (@a IS NULL OR a.Code=@a OR a.Name=@a) AND (@p IS NULL OR u.Name LIKE @p OR u.UserName LIKE @p OR u.Email LIKE @p);
 IF @RelationCode='USER_VISIBLE_SCREENS' AND @DirectionCode='LEFT_TO_RIGHT'
  INSERT #R SELECT DISTINCT COALESCE(NULLIF(u.Name,N''),u.UserName),u.UserName,COALESCE(s.Title,s.Code),s.Code,N'Activa',N'Activa',CONCAT(N'AplicaciÃ³n ',a.Code),NULL FROM security.Users u JOIN security.ApplicationUsers au ON au.UserId=u.Id AND au.IsActive=1 JOIN security.Applications a ON a.Id=au.ApplicationId AND a.IsActive=1 JOIN security.UserRoles ur ON ur.UserId=u.Id AND ur.ApplicationId=a.Id JOIN security.Roles r ON r.Id=ur.RoleId AND r.ApplicationId=a.Id JOIN security.RoleScreens rs ON rs.RoleId=r.Id JOIN security.Screens s ON s.Id=rs.ScreenId AND s.ApplicationId=a.Id AND s.IsActive=1 WHERE u.IsActive=1 AND u.IsBlocked=0 AND u.IsDeleted=0 AND u.EmailActivated=1 AND u.SalesActivationStatus=1 AND (@p IS NULL OR u.Name LIKE @p OR u.UserName LIKE @p OR u.Email LIKE @p) AND (@a IS NULL OR a.Code=@a OR a.Name=@a);
 IF @RelationCode='USER_VISIBLE_SCREENS' AND @DirectionCode='RIGHT_TO_LEFT'
  INSERT #R SELECT DISTINCT COALESCE(NULLIF(u.Name,N''),u.UserName),u.UserName,COALESCE(s.Title,s.Code),s.Code,N'Activa',N'Activa',CONCAT(N'AplicaciÃ³n ',a.Code),NULL FROM security.Users u JOIN security.ApplicationUsers au ON au.UserId=u.Id AND au.IsActive=1 JOIN security.Applications a ON a.Id=au.ApplicationId AND a.IsActive=1 JOIN security.UserRoles ur ON ur.UserId=u.Id AND ur.ApplicationId=a.Id JOIN security.Roles r ON r.Id=ur.RoleId AND r.ApplicationId=a.Id JOIN security.RoleScreens rs ON rs.RoleId=r.Id JOIN security.Screens s ON s.Id=rs.ScreenId AND s.ApplicationId=a.Id AND s.IsActive=1 WHERE u.IsActive=1 AND u.IsBlocked=0 AND u.IsDeleted=0 AND u.EmailActivated=1 AND u.SalesActivationStatus=1 AND (@p IS NULL OR s.Code LIKE @p OR s.Title LIKE @p OR s.Route LIKE @p) AND (@a IS NULL OR a.Code=@a OR a.Name=@a);
 IF @RelationCode='USER_DEVICE'
  INSERT #R SELECT COALESCE(NULLIF(u.Name,N''),u.UserName),u.UserName,CONCAT(N'Registro de dispositivo (',COALESCE(dr.Platform,N'plataforma no indicada'),N')'),NULL,N'Activa',N'Registro activo',CONCAT(N'VersiÃ³n registrada ',COALESCE(dr.AppVersion,N'no indicada')),dr.LastSeen FROM security.DeviceRegistrations dr JOIN security.Users u ON u.Id=dr.UserId WHERE dr.IsActive=1 AND u.IsActive=1 AND u.IsBlocked=0 AND u.IsDeleted=0 AND (@p IS NULL OR u.Name LIKE @p OR u.UserName LIKE @p OR u.Email LIKE @p);
 IF @RelationCode='ROLE_DESCRIPTION'
  INSERT #R SELECT r.Name,CONVERT(NVARCHAR(100),r.Id),CAST(NULL AS NVARCHAR(200)),CAST(NULL AS NVARCHAR(100)),CAST(NULL AS NVARCHAR(32)),CAST(NULL AS NVARCHAR(32)),r.Description,NULL FROM security.Roles r JOIN security.Applications a ON a.Id=r.ApplicationId WHERE a.IsActive=1 AND (@a IS NULL OR a.Code=@a OR a.Name=@a) AND (@p IS NULL OR r.Name LIKE @p OR r.Description LIKE @p);
 IF @RelationCode='USER_EMAIL'
  INSERT #R SELECT COALESCE(NULLIF(u.Name,N''),u.UserName),u.UserName,N'Correo electrÃ³nico',N'Email',N'Activa',CAST(NULL AS NVARCHAR(32)),u.Email,NULL FROM security.Users u WHERE u.IsActive=1 AND u.IsBlocked=0 AND u.IsDeleted=0 AND (@p IS NULL OR u.Name LIKE @p OR u.UserName LIKE @p OR u.Email LIKE @p);
 IF @RelationCode='USER_PHONE'
  INSERT #R SELECT COALESCE(NULLIF(u.Name,N''),u.UserName),u.UserName,N'TelÃ©fono',N'Phone',N'Activa',CAST(NULL AS NVARCHAR(32)),u.Phone,NULL FROM security.Users u WHERE u.IsActive=1 AND u.IsBlocked=0 AND u.IsDeleted=0 AND (@p IS NULL OR u.Name LIKE @p OR u.UserName LIKE @p OR u.Email LIKE @p); IF @RelationCode='APPLICATION_ROLE' AND @DirectionCode='LEFT_TO_RIGHT'
  INSERT #R SELECT a.Name,a.Code,r.Name,CONVERT(NVARCHAR(100),r.Id),N'Activa',N'Definido',CONCAT(N'AplicaciÃ³n ',LEFT(a.Code,100),N' Â· DescripciÃ³n: ',LEFT(COALESCE(r.Description,N''),170)),NULL FROM security.Applications a JOIN security.Roles r ON r.ApplicationId=a.Id WHERE a.IsActive=1 AND (@a IS NULL OR a.Name=@a OR a.Code=@a) AND (@p IS NULL OR r.Name LIKE @p);
 IF @RelationCode='APPLICATION_ROLE' AND @DirectionCode='RIGHT_TO_LEFT'
  INSERT #R SELECT a.Name,a.Code,r.Name,CONVERT(NVARCHAR(100),r.Id),N'Activa',N'Definido',CONCAT(N'AplicaciÃ³n ',LEFT(a.Code,100),N' Â· DescripciÃ³n: ',LEFT(COALESCE(r.Description,N''),170)),NULL FROM security.Roles r JOIN security.Applications a ON a.Id=r.ApplicationId WHERE a.IsActive=1 AND (@a IS NULL OR a.Name=@a OR a.Code=@a) AND (@p IS NULL OR r.Name LIKE @p);
 IF @RelationCode='COMPANY_SCREEN' AND @DirectionCode='LEFT_TO_RIGHT'
  INSERT #R SELECT gc.Name,gc.Code,COALESCE(s.Title,s.Code),s.Code,N'Activa',N'Activa',CONCAT(N'AplicaciÃ³n ',LEFT(a.Name,160),N' (',LEFT(a.Code,100),N')'),NULL FROM security.CompanyApplications ca JOIN security.GeneralCompanies gc ON gc.Id=ca.GeneralCompanyId JOIN security.Applications a ON a.Id=ca.ApplicationId JOIN security.Screens s ON s.ApplicationId=a.Id WHERE ca.IsActive=1 AND gc.IsActive=1 AND a.IsActive=1 AND s.IsActive=1 AND (@cp IS NULL OR gc.Name LIKE @cp OR gc.Code LIKE @cp) AND (@a IS NULL OR a.Name=@a OR a.Code=@a) AND (@p IS NULL OR s.Code LIKE @p OR s.Title LIKE @p OR s.Route LIKE @p);
 IF @RelationCode='COMPANY_SCREEN' AND @DirectionCode='RIGHT_TO_LEFT'
  INSERT #R SELECT gc.Name,gc.Code,COALESCE(s.Title,s.Code),s.Code,N'Activa',N'Activa',CONCAT(N'AplicaciÃ³n ',LEFT(a.Name,160),N' (',LEFT(a.Code,100),N')'),NULL FROM security.CompanyApplications ca JOIN security.GeneralCompanies gc ON gc.Id=ca.GeneralCompanyId JOIN security.Applications a ON a.Id=ca.ApplicationId JOIN security.Screens s ON s.ApplicationId=a.Id WHERE ca.IsActive=1 AND gc.IsActive=1 AND a.IsActive=1 AND s.IsActive=1 AND (@cp IS NULL OR gc.Name LIKE @cp OR gc.Code LIKE @cp) AND (@a IS NULL OR a.Name=@a OR a.Code=@a) AND (@p IS NULL OR s.Code LIKE @p OR s.Title LIKE @p OR s.Route LIKE @p);
 IF @RelationCode='COMPANY_ROLE' AND @DirectionCode='LEFT_TO_RIGHT'
  INSERT #R SELECT gc.Name,gc.Code,r.Name,CONVERT(NVARCHAR(100),r.Id),N'Activa',N'Definido',CONCAT(N'AplicaciÃ³n ',LEFT(a.Code,100),N' Â· DescripciÃ³n: ',LEFT(COALESCE(r.Description,N''),170)),NULL FROM security.CompanyApplications ca JOIN security.GeneralCompanies gc ON gc.Id=ca.GeneralCompanyId JOIN security.Applications a ON a.Id=ca.ApplicationId JOIN security.Roles r ON r.ApplicationId=a.Id WHERE ca.IsActive=1 AND gc.IsActive=1 AND a.IsActive=1 AND (@cp IS NULL OR gc.Name LIKE @cp OR gc.Code LIKE @cp) AND (@a IS NULL OR a.Name=@a OR a.Code=@a) AND (@p IS NULL OR r.Name LIKE @p);
 IF @RelationCode='COMPANY_ROLE' AND @DirectionCode='RIGHT_TO_LEFT'
  INSERT #R SELECT gc.Name,gc.Code,r.Name,CONVERT(NVARCHAR(100),r.Id),N'Activa',N'Definido',CONCAT(N'AplicaciÃ³n ',LEFT(a.Code,100),N' Â· DescripciÃ³n: ',LEFT(COALESCE(r.Description,N''),170)),NULL FROM security.CompanyApplications ca JOIN security.GeneralCompanies gc ON gc.Id=ca.GeneralCompanyId JOIN security.Applications a ON a.Id=ca.ApplicationId JOIN security.Roles r ON r.ApplicationId=a.Id WHERE ca.IsActive=1 AND gc.IsActive=1 AND a.IsActive=1 AND (@cp IS NULL OR gc.Name LIKE @cp OR gc.Code LIKE @cp) AND (@a IS NULL OR a.Name=@a OR a.Code=@a) AND (@p IS NULL OR r.Name LIKE @p);
 IF @RelationCode='COMPANY_APPLICATION_USER'
  INSERT #R SELECT gc.Name,gc.Code,COALESCE(NULLIF(u.Name,N''),u.UserName),u.UserName,N'Activa',N'Activa',CONCAT(N'AplicaciÃ³n ',LEFT(a.Name,160),N' (',LEFT(a.Code,100),N')'),NULL FROM security.CompanyApplications ca JOIN security.GeneralCompanies gc ON gc.Id=ca.GeneralCompanyId JOIN security.Applications a ON a.Id=ca.ApplicationId JOIN security.ApplicationUsers au ON au.ApplicationId=a.Id AND au.IsActive=1 JOIN security.Users u ON u.Id=au.UserId WHERE ca.IsActive=1 AND gc.IsActive=1 AND a.IsActive=1 AND u.IsActive=1 AND u.IsBlocked=0 AND u.IsDeleted=0 AND (@cp IS NULL OR gc.Name LIKE @cp OR gc.Code LIKE @cp) AND (@a IS NULL OR a.Name=@a OR a.Code=@a) AND (@p IS NULL OR u.Name LIKE @p OR u.UserName LIKE @p OR u.Email LIKE @p);

 IF @DirectionCode='LEFT_TO_RIGHT' SELECT LeftName,LeftCode,RightName,RightCode,LeftStatus,RightStatus,Detail,LastSeen FROM #R ORDER BY LeftName,RightName;
 ELSE SELECT RightName AS LeftName,RightCode AS LeftCode,LeftName AS RightName,LeftCode AS RightCode,RightStatus AS LeftStatus,LeftStatus AS RightStatus,Detail,LastSeen FROM #R ORDER BY RightName,LeftName;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE MARVIRTUAL.Chat_GetConversation
    @OperatorUserId UNIQUEIDENTIFIER,@OperatorApplicationId UNIQUEIDENTIFIER,@ConversationId UNIQUEIDENTIFIER,@IncludePresentation BIT=0
AS
BEGIN
    SET NOCOUNT ON;
    EXEC MARVIRTUAL.Chat_AssertFaroAdmin @OperatorUserId,@OperatorApplicationId;
    SELECT ConversationId,Title,UpdatedAt FROM MARVIRTUAL.ChatConversations
    WHERE ConversationId=@ConversationId AND OwnerUserId=@OperatorUserId AND OwnerApplicationId=@OperatorApplicationId;
    IF @IncludePresentation=1
    SELECT m.Role,m.Content,m.Intent,m.CreatedAt,m.PresentationJson FROM MARVIRTUAL.ChatMessages m
    JOIN MARVIRTUAL.ChatConversations c ON c.ConversationId=m.ConversationId
    WHERE c.ConversationId=@ConversationId AND c.OwnerUserId=@OperatorUserId AND c.OwnerApplicationId=@OperatorApplicationId
    ORDER BY m.Sequence;
    ELSE
    SELECT m.Role,m.Content,m.Intent,m.CreatedAt FROM MARVIRTUAL.ChatMessages m
    JOIN MARVIRTUAL.ChatConversations c ON c.ConversationId=m.ConversationId
    WHERE c.ConversationId=@ConversationId AND c.OwnerUserId=@OperatorUserId AND c.OwnerApplicationId=@OperatorApplicationId
    ORDER BY m.Sequence;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE MARVIRTUAL.Chat_GuidedConversationLifecycle
    @Action VARCHAR(12),
    @OperatorUserId UNIQUEIDENTIFIER,
    @OperatorApplicationId UNIQUEIDENTIFIER,
    @FlowKind VARCHAR(40)=NULL,
    @CreationRequestId UNIQUEIDENTIFIER=NULL,
    @ConversationId UNIQUEIDENTIFIER=NULL,
    @CancelRequestId UNIQUEIDENTIFIER=NULL,
    @NowUtc DATETIME2(7)=NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    SET @NowUtc=COALESCE(@NowUtc,SYSUTCDATETIME());
    IF @Action NOT IN('OPEN','CANCEL') THROW 51701,'INVALID_REQUEST',1;
    EXEC MARVIRTUAL.Chat_AssertFaroAdmin @OperatorUserId,@OperatorApplicationId;

    IF @Action='OPEN'
    BEGIN
        IF @FlowKind IS NULL OR @CreationRequestId IS NULL OR @CreationRequestId='00000000-0000-0000-0000-000000000000' THROW 51701,'INVALID_REQUEST',1;
        IF @FlowKind NOT IN('APPLICATION_REGISTRATION','COMPANY_REGISTRATION') THROW 51708,'UNSUPPORTED_FLOW',1;
        DECLARE @Command NVARCHAR(120),@Prompt NVARCHAR(2000),@OpenedConversation UNIQUEIDENTIFIER,@GuidedFlowId UNIQUEIDENTIFIER,
          @OpenState VARCHAR(16),@Replayed BIT=0,@Lock INT,@ViewId UNIQUEIDENTIFIER,@OperationId UNIQUEIDENTIFIER,
          @ProposalState VARCHAR(16),@Name NVARCHAR(100),@Code NVARCHAR(50),@Revision INT,@ActiveStep VARCHAR(16),
          @IsCurrent BIT=0,@CommandMessageId BIGINT,@QuestionMessageId BIGINT;
        SET @Command=CASE @FlowKind WHEN 'APPLICATION_REGISTRATION' THEN N'Dar de alta una aplicaciÃ³n' ELSE N'Dar de alta una compaÃ±Ã­a' END;
        SET @Prompt=CASE @FlowKind WHEN 'APPLICATION_REGISTRATION' THEN N'Â¿CÃ³mo se llama la aplicaciÃ³n?' ELSE N'Â¿CuÃ¡l es el cÃ³digo y el nombre de la compaÃ±Ã­a?' END;
        BEGIN TRANSACTION;
        DECLARE @OpenResource NVARCHAR(255)=N'FaroGuidedOpen:'+CONVERT(NVARCHAR(36),@OperatorUserId)+N':'+CONVERT(NVARCHAR(36),@OperatorApplicationId)+N':'+@FlowKind+N':'+CONVERT(NVARCHAR(36),@CreationRequestId);
        EXEC @Lock=sys.sp_getapplock @Resource=@OpenResource,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
        IF @Lock<0 THROW 51703,'RETRYABLE_CONFLICT',1;
        SELECT @OpenedConversation=ConversationId,@GuidedFlowId=GuidedFlowId,@OpenState=State
          FROM MARVIRTUAL.GuidedConversationLifecycle WITH(UPDLOCK,HOLDLOCK)
          WHERE OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND FlowKind=@FlowKind AND CreationRequestId=@CreationRequestId;
        IF @OpenedConversation IS NOT NULL
        BEGIN
            IF @OpenState='CANCELLED' THROW 51706,'FLOW_NOT_CURRENT',1;
            SET @Replayed=1;
        END
        ELSE
        BEGIN
            DECLARE @NewConversation TABLE(ConversationId UNIQUEIDENTIFIER);
            INSERT MARVIRTUAL.ChatConversations(OwnerUserId,OwnerApplicationId,Title)
              OUTPUT inserted.ConversationId INTO @NewConversation VALUES(@OperatorUserId,@OperatorApplicationId,LEFT(@Command,120));
            SELECT @OpenedConversation=ConversationId FROM @NewConversation;
            INSERT MARVIRTUAL.ChatMessages(ConversationId,Sequence,Role,Content,Intent)
              VALUES(@OpenedConversation,1,'user',@Command,@FlowKind),(@OpenedConversation,2,'assistant',@Prompt,@FlowKind);
            INSERT MARVIRTUAL.GuidedConversationLifecycle(ConversationId,OperatorUserId,OperatorApplicationId,FlowKind,CreationRequestId,CreatedAtUtc,ExpiresAtUtc)
              VALUES(@OpenedConversation,@OperatorUserId,@OperatorApplicationId,@FlowKind,@CreationRequestId,@NowUtc,DATEADD(HOUR,24,@NowUtc));
            SELECT @GuidedFlowId=GuidedFlowId FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@OpenedConversation;
            SET @OpenState='OPEN';
            IF @FlowKind='APPLICATION_REGISTRATION'
            BEGIN
                SET @ViewId=NEWID();
                INSERT MARVIRTUAL.ApplicationRegistrationViews(ViewId,OperatorUserId,OperatorApplicationId,ConversationId,ClientViewNonce,IsCurrent)
                  VALUES(@ViewId,@OperatorUserId,@OperatorApplicationId,@OpenedConversation,@CreationRequestId,1);
                SET @IsCurrent=1;
            END
            ELSE IF @FlowKind='COMPANY_REGISTRATION'
            BEGIN
                SET @ViewId=NEWID();
                INSERT MARVIRTUAL.CompanyRegistrationViews(ViewId,OperatorUserId,OperatorApplicationId,ConversationId,ClientViewNonce,IsCurrent)
                  VALUES(@ViewId,@OperatorUserId,@OperatorApplicationId,@OpenedConversation,@CreationRequestId,1);
                SET @IsCurrent=1;
            END;
            UPDATE MARVIRTUAL.ChatConversations SET UpdatedAt=@NowUtc WHERE ConversationId=@OpenedConversation;
        END;
        IF @FlowKind IN('APPLICATION_REGISTRATION','COMPANY_REGISTRATION')
        BEGIN
            IF EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WITH(UPDLOCK,HOLDLOCK)
              WHERE ConversationId=@OpenedConversation AND State IN('OPEN','EXPIRED') AND ExpiresAtUtc<=@NowUtc)
            BEGIN
                UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED'
                  WHERE ConversationId=@OpenedConversation AND State='OPEN' AND ExpiresAtUtc<=@NowUtc;
                IF @FlowKind='APPLICATION_REGISTRATION'
                    UPDATE o SET State='EXPIRED',UpdatedAtUtc=@NowUtc
                      FROM MARVIRTUAL.ApplicationRegistrationOperations o
                      JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ViewId=o.ViewId
                      WHERE v.ConversationId=@OpenedConversation AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
                        AND o.State IN('CAPTURING','READY');
                ELSE
                    UPDATE o SET State='EXPIRED',UpdatedAtUtc=@NowUtc
                      FROM MARVIRTUAL.CompanyRegistrationOperations o
                      JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId
                      WHERE v.ConversationId=@OpenedConversation AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
                        AND o.State IN('CAPTURING','READY');
            END;
            SELECT @OpenState=State FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@OpenedConversation;
            IF @FlowKind='APPLICATION_REGISTRATION'
                SELECT TOP(1) @ViewId=v.ViewId,@IsCurrent=v.IsCurrent,@OperationId=o.OperationId,@ProposalState=o.State,
                  @Revision=o.Revision,@Name=o.Name,@Code=o.Code
                  FROM MARVIRTUAL.ApplicationRegistrationViews v LEFT JOIN MARVIRTUAL.ApplicationRegistrationOperations o ON o.ViewId=v.ViewId
                  WHERE v.ConversationId=@OpenedConversation AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
                  ORDER BY v.IsCurrent DESC,v.CreatedAtUtc DESC,o.CreatedAtUtc DESC;
            ELSE
                SELECT TOP(1) @ViewId=v.ViewId,@IsCurrent=v.IsCurrent,@OperationId=o.OperationId,@ProposalState=o.State,
                  @Revision=o.Revision,@Name=o.Name,@Code=o.Code
                  FROM MARVIRTUAL.CompanyRegistrationViews v LEFT JOIN MARVIRTUAL.CompanyRegistrationOperations o ON o.ViewId=v.ViewId
                  WHERE v.ConversationId=@OpenedConversation AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId
                  ORDER BY v.IsCurrent DESC,v.CreatedAtUtc DESC,o.CreatedAtUtc DESC;
        END;        SET @ActiveStep=CASE WHEN @OpenState='EXPIRED' THEN 'EXPIRED' WHEN @OpenState='COMMITTED' THEN 'DONE'
          WHEN @ProposalState='READY' THEN 'REVIEW' WHEN @Name IS NOT NULL THEN 'CODE'
          WHEN @FlowKind='COMPANY_REGISTRATION' THEN 'CODE_NAME' ELSE 'NAME' END;
        SELECT @CommandMessageId=MessageId,@Command=Content FROM MARVIRTUAL.ChatMessages
          WHERE ConversationId=@OpenedConversation AND Sequence=1 AND Role='user';
        SELECT @QuestionMessageId=MessageId,@Prompt=Content FROM MARVIRTUAL.ChatMessages
          WHERE ConversationId=@OpenedConversation AND Sequence=2 AND Role='assistant';
        COMMIT TRANSACTION;
        SELECT @OpenedConversation AS ConversationId,@GuidedFlowId AS GuidedFlowId,@FlowKind AS FlowKind,@OpenState AS State,
          @ActiveStep AS ActiveStep,@Revision AS Revision,@ViewId AS ViewId,@OperationId AS OperationId,
          CASE WHEN @OpenState='EXPIRED' THEN 'EXPIRED' WHEN @OpenState='COMMITTED' THEN 'COMMITTED' ELSE COALESCE(@ProposalState,CASE WHEN @FlowKind IN('APPLICATION_REGISTRATION','COMPANY_REGISTRATION') THEN 'CAPTURING' END) END AS ProposalState,
          @Name AS Name,@Code AS Code,CONVERT(BIT,CASE WHEN @ProposalState='READY' AND @IsCurrent=1 AND @OpenState='OPEN' THEN 1 ELSE 0 END) AS CanConfirm,
          @IsCurrent AS IsCurrent,@CommandMessageId AS CommandMessageId,@Command AS CommandText,
          @QuestionMessageId AS QuestionMessageId,@Prompt AS QuestionText,@Replayed AS Replayed;
        RETURN;
    END;

    IF @ConversationId IS NULL OR @CancelRequestId IS NULL OR @ConversationId='00000000-0000-0000-0000-000000000000' OR @CancelRequestId='00000000-0000-0000-0000-000000000000'
        THROW 51701,'INVALID_REQUEST',1;
    DECLARE @PriorResult VARCHAR(32),@Result VARCHAR(32),@MarkerState VARCHAR(16),@MarkerOwner UNIQUEIDENTIFIER,@MarkerApp UNIQUEIDENTIFIER,@MarkerFlow VARCHAR(40),@CancelLock INT;
    SELECT @PriorResult=ResultState FROM MARVIRTUAL.GuidedConversationCancellations
      WHERE OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND CancelRequestId=@CancelRequestId;
    IF @PriorResult IS NOT NULL
    BEGIN SELECT @PriorResult AS State,CONVERT(BIT,1) AS Replayed; RETURN; END;
    BEGIN TRANSACTION;
    DECLARE @CancelResource NVARCHAR(255)=N'FaroGuidedCancel:'+CONVERT(NVARCHAR(36),@OperatorUserId)+N':'+CONVERT(NVARCHAR(36),@OperatorApplicationId)+N':'+CONVERT(NVARCHAR(36),@ConversationId);
    EXEC @CancelLock=sys.sp_getapplock @Resource=@CancelResource,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
    IF @CancelLock<0 THROW 51703,'RETRYABLE_CONFLICT',1;
    SELECT @PriorResult=ResultState FROM MARVIRTUAL.GuidedConversationCancellations WITH(UPDLOCK,HOLDLOCK)
      WHERE OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND CancelRequestId=@CancelRequestId;
    IF @PriorResult IS NOT NULL
    BEGIN COMMIT TRANSACTION; SELECT @PriorResult AS State,CONVERT(BIT,1) AS Replayed; RETURN; END;
    IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WITH(UPDLOCK,HOLDLOCK)
      WHERE ConversationId=@ConversationId AND OwnerUserId=@OperatorUserId AND OwnerApplicationId=@OperatorApplicationId)
      THROW 51704,'FLOW_NOT_FOUND',1;
    SELECT @MarkerState=State,@MarkerOwner=OperatorUserId,@MarkerApp=OperatorApplicationId,@MarkerFlow=FlowKind
      FROM MARVIRTUAL.GuidedConversationLifecycle WITH(UPDLOCK,HOLDLOCK) WHERE ConversationId=@ConversationId;
    IF @MarkerState IS NOT NULL AND (@MarkerOwner<>@OperatorUserId OR @MarkerApp<>@OperatorApplicationId)
      THROW 51704,'FLOW_NOT_FOUND',1;
    IF @MarkerState='OPEN' AND @MarkerFlow IN('APPLICATION_REGISTRATION','COMPANY_REGISTRATION') AND EXISTS(SELECT 1 FROM MARVIRTUAL.GuidedConversationLifecycle WHERE ConversationId=@ConversationId AND ExpiresAtUtc<=@NowUtc)
    BEGIN
        UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='EXPIRED' WHERE ConversationId=@ConversationId AND State='OPEN';
        IF @MarkerFlow='APPLICATION_REGISTRATION'
            UPDATE o SET State='EXPIRED',UpdatedAtUtc=@NowUtc FROM MARVIRTUAL.ApplicationRegistrationOperations o JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId AND o.State IN('CAPTURING','READY');
        ELSE
            UPDATE o SET State='EXPIRED',UpdatedAtUtc=@NowUtc FROM MARVIRTUAL.CompanyRegistrationOperations o JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId AND o.State IN('CAPTURING','READY');
        SET @MarkerState='EXPIRED';
    END;
    IF @MarkerState='OPEN'
    BEGIN
        IF (@MarkerFlow='APPLICATION_REGISTRATION' AND EXISTS(SELECT 1 FROM MARVIRTUAL.ApplicationRegistrationOperations o JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId AND o.State='COMMITTED'))
          OR (@MarkerFlow='COMPANY_REGISTRATION' AND EXISTS(SELECT 1 FROM MARVIRTUAL.CompanyRegistrationOperations o JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId AND o.State='COMMITTED'))
        BEGIN ROLLBACK TRANSACTION; SELECT CAST('ALREADY_COMMITTED' AS VARCHAR(32)) AS State,CONVERT(BIT,0) AS Replayed; RETURN; END;
    END
    ELSE
    BEGIN
        SELECT TOP(1) @MarkerFlow=FlowKind FROM
        (
            SELECT CAST('APPLICATION_REGISTRATION' AS VARCHAR(40)) AS FlowKind,COALESCE(o.UpdatedAtUtc,v.CreatedAtUtc) AS LastActivity
              FROM MARVIRTUAL.ApplicationRegistrationViews v LEFT JOIN MARVIRTUAL.ApplicationRegistrationOperations o ON o.ViewId=v.ViewId AND o.State IN('CAPTURING','READY')
             WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId AND v.IsCurrent=1
            UNION ALL
            SELECT CAST('COMPANY_REGISTRATION' AS VARCHAR(40)),COALESCE(o.UpdatedAtUtc,v.CreatedAtUtc)
              FROM MARVIRTUAL.CompanyRegistrationViews v LEFT JOIN MARVIRTUAL.CompanyRegistrationOperations o ON o.ViewId=v.ViewId AND o.State IN('CAPTURING','READY')
             WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId AND v.IsCurrent=1
        ) AS activeFlow
        ORDER BY LastActivity DESC,FlowKind;
        IF @MarkerFlow IS NULL THROW 51704,'FLOW_NOT_FOUND',1;
    END;

    IF @MarkerFlow='COMPANY_REGISTRATION'
    BEGIN
        UPDATE MARVIRTUAL.CompanyRegistrationOperations SET State='CANCELLED',Code=NULL,Name=NULL,CodeErrorCode=NULL,NameErrorCode=NULL,UpdatedAtUtc=SYSUTCDATETIME()
          WHERE State IN('CAPTURING','READY','EXPIRED') AND ViewId IN(SELECT ViewId FROM MARVIRTUAL.CompanyRegistrationViews WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId);
        UPDATE MARVIRTUAL.CompanyRegistrationViews SET IsCurrent=0 WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId;
    END
    ELSE IF @MarkerFlow='APPLICATION_REGISTRATION'
    BEGIN
        UPDATE MARVIRTUAL.ApplicationRegistrationOperations SET State='CANCELLED',Name=NULL,Code=NULL,NameErrorCode=NULL,CodeErrorCode=NULL,UpdatedAtUtc=SYSUTCDATETIME()
          WHERE State IN('CAPTURING','READY','EXPIRED') AND ViewId IN(SELECT ViewId FROM MARVIRTUAL.ApplicationRegistrationViews WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId);
        UPDATE MARVIRTUAL.ApplicationRegistrationViews SET IsCurrent=0 WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId;
    END
    ELSE THROW 51704,'FLOW_NOT_FOUND',1;

    IF @MarkerState='OPEN' OR (@MarkerFlow IN('APPLICATION_REGISTRATION','COMPANY_REGISTRATION') AND @MarkerState='EXPIRED')
    BEGIN
        UPDATE MARVIRTUAL.GuidedConversationLifecycle SET State='CANCELLED',CancelRequestId=@CancelRequestId WHERE ConversationId=@ConversationId;
        IF @MarkerFlow='APPLICATION_REGISTRATION'
        BEGIN
            DELETE o FROM MARVIRTUAL.ApplicationRegistrationOperations o JOIN MARVIRTUAL.ApplicationRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId;
            DELETE MARVIRTUAL.ApplicationRegistrationViews WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId;
        END
        ELSE IF @MarkerFlow='COMPANY_REGISTRATION'
        BEGIN
            DELETE o FROM MARVIRTUAL.CompanyRegistrationOperations o JOIN MARVIRTUAL.CompanyRegistrationViews v ON v.ViewId=o.ViewId WHERE v.ConversationId=@ConversationId AND v.OperatorUserId=@OperatorUserId AND v.OperatorApplicationId=@OperatorApplicationId;
            DELETE MARVIRTUAL.CompanyRegistrationViews WHERE ConversationId=@ConversationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId;
        END;
        DELETE MARVIRTUAL.ChatConversations WHERE ConversationId=@ConversationId AND OwnerUserId=@OperatorUserId AND OwnerApplicationId=@OperatorApplicationId;
        SET @Result='CANCELLED_AND_DELETED';
    END
    ELSE SET @Result='CANCELLED_PRESERVED';
    INSERT MARVIRTUAL.GuidedConversationCancellations(OperatorUserId,OperatorApplicationId,CancelRequestId,ConversationId,ResultState)
      VALUES(@OperatorUserId,@OperatorApplicationId,@CancelRequestId,@ConversationId,@Result);
    COMMIT TRANSACTION;
    SELECT @Result AS State,CONVERT(BIT,0) AS Replayed;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE MARVIRTUAL.Chat_ListConversations
    @OperatorUserId UNIQUEIDENTIFIER,@OperatorApplicationId UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;
    EXEC MARVIRTUAL.Chat_AssertFaroAdmin @OperatorUserId,@OperatorApplicationId;
    SELECT TOP (3) ConversationId,Title,UpdatedAt FROM MARVIRTUAL.ChatConversations
    WHERE OwnerUserId=@OperatorUserId AND OwnerApplicationId=@OperatorApplicationId
    ORDER BY UpdatedAt DESC,ConversationId DESC;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE MARVIRTUAL.Chat_ListEntities
    @OperatorUserId UNIQUEIDENTIFIER,
    @OperatorApplicationId UNIQUEIDENTIFIER,
    @EntityType VARCHAR(16)
AS
BEGIN
    -- SPEC006_Q021_GENERAL_CATALOGS_V1
    SET NOCOUNT ON;
    EXEC MARVIRTUAL.Chat_AssertFaroAdmin @OperatorUserId, @OperatorApplicationId;
    IF @EntityType IS NULL OR @EntityType NOT IN ('COMPANY','APPLICATION','SCREEN','ROLE','USER','DEVICE')
        THROW 51610, N'Unsupported catalog entity.', 1;
    CREATE TABLE #Catalog(
        LeftName NVARCHAR(200), LeftCode NVARCHAR(256), RightName NVARCHAR(200), RightCode NVARCHAR(256),
        LeftStatus NVARCHAR(32), RightStatus NVARCHAR(32), Detail NVARCHAR(300), LastSeen DATETIME2(7),
        LeftIdentity NVARCHAR(100), RightIdentity NVARCHAR(100), AppName NVARCHAR(200));
    IF @EntityType='COMPANY'
        INSERT #Catalog(LeftName,LeftCode,LeftStatus,LeftIdentity)
        SELECT Name,Code,N'Activa',CONVERT(NVARCHAR(100),Id) FROM security.GeneralCompanies WHERE IsActive=1;
    IF @EntityType='APPLICATION'
        INSERT #Catalog(LeftName,LeftCode,LeftStatus,LeftIdentity)
        SELECT Name,Code,N'Activa',CONVERT(NVARCHAR(100),Id) FROM security.Applications WHERE IsActive=1;
    IF @EntityType='SCREEN'
        INSERT #Catalog(LeftName,LeftCode,LeftStatus,Detail,LeftIdentity,AppName)
        SELECT COALESCE(NULLIF(s.Title,N''),s.Code),s.Code,N'Activa',s.Route,CONVERT(NVARCHAR(100),s.Id),a.Code
        FROM security.Screens s JOIN security.Applications a ON a.Id=s.ApplicationId
        WHERE s.IsActive=1 AND a.IsActive=1;
    IF @EntityType='ROLE'
        INSERT #Catalog(LeftName,LeftCode,Detail,LeftIdentity,AppName)
        SELECT r.Name,r.Name,r.Description,CONVERT(NVARCHAR(100),r.Id),a.Code
        FROM security.Roles r JOIN security.Applications a ON a.Id=r.ApplicationId WHERE a.IsActive=1;
    IF @EntityType='USER'
        INSERT #Catalog(LeftName,LeftCode,LeftStatus,LeftIdentity)
        SELECT COALESCE(NULLIF(Name,N''),UserName),COALESCE(NULLIF(Email,N''),UserName),N'Activa',CONVERT(NVARCHAR(100),Id)
        FROM security.Users WHERE IsActive=1 AND IsBlocked=0 AND IsDeleted=0;
    IF @EntityType='DEVICE'
        INSERT #Catalog(LeftName,LeftStatus,Detail,LastSeen,LeftIdentity)
        SELECT CONCAT(N'Registro de dispositivo (',COALESCE(dr.Platform,N'plataforma no indicada'),N')'),N'Registro activo',
            CONCAT(N'VersiÃ³n registrada ',COALESCE(dr.AppVersion,N'no indicada')),dr.LastSeen,CONVERT(NVARCHAR(100),dr.Id)
        FROM security.DeviceRegistrations dr JOIN security.Users u ON u.Id=dr.UserId
        WHERE dr.IsActive=1 AND u.IsActive=1 AND u.IsBlocked=0 AND u.IsDeleted=0;
    SELECT LeftName,LeftCode,RightName,RightCode,LeftStatus,RightStatus,Detail,LastSeen,LeftIdentity,RightIdentity,AppName
    FROM #Catalog ORDER BY LeftName,AppName,LeftCode,LeftIdentity;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE MARVIRTUAL.Chat_RoleRegistration
    @Action VARCHAR(16),
    @OperatorUserId UNIQUEIDENTIFIER,
    @OperatorApplicationId UNIQUEIDENTIFIER,
    @CreationRequestId UNIQUEIDENTIFIER=NULL,
    @ConversationId UNIQUEIDENTIFIER=NULL,
    @ViewId UNIQUEIDENTIFIER=NULL,
    @OperationId UNIQUEIDENTIFIER=NULL,
    @ExpectedRevision INT=NULL,
    @Field VARCHAR(16)=NULL,
    @Value NVARCHAR(MAX)=NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    IF DB_NAME() <> N'MarVirtualDb' THROW 51110, 'SPEC011: destino no autorizado.', 1;
    IF @OperatorUserId IS NULL OR @OperatorApplicationId IS NULL
        THROW 51101, 'INVALID_REQUEST', 1;
    EXEC MARVIRTUAL.Chat_AssertFaroAdmin @OperatorUserId,@OperatorApplicationId;

    DECLARE @Now DATETIME2(7)=SYSUTCDATETIME();
    DECLARE @ClientRevision INT=@ExpectedRevision;
    IF @Action='OPEN'
    BEGIN
        IF @CreationRequestId IS NULL OR @CreationRequestId='00000000-0000-0000-0000-000000000000'
            THROW 51101, 'INVALID_REQUEST', 1;
        BEGIN TRANSACTION;
        SELECT @OperationId=OperationId
        FROM MARVIRTUAL.RoleRegistrationOperations WITH(UPDLOCK,HOLDLOCK)
        WHERE OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId
          AND CreationRequestId=@CreationRequestId;
        IF @OperationId IS NULL
        BEGIN
            SET @OperationId=NEWID(); SET @ConversationId=NEWID(); SET @ViewId=NEWID();
            INSERT MARVIRTUAL.RoleRegistrationOperations
                (OperationId,CreationRequestId,OperatorUserId,OperatorApplicationId,ConversationId,ViewId,ExpiresAtUtc)
            VALUES(@OperationId,@CreationRequestId,@OperatorUserId,@OperatorApplicationId,@ConversationId,@ViewId,DATEADD(HOUR,24,@Now));
        END;
        COMMIT;
    END
    ELSE IF @Action IN('CAPTURE','VIEW','CANCEL')
    BEGIN
        IF @OperationId IS NULL OR @ConversationId IS NULL OR @ViewId IS NULL
            THROW 51101, 'INVALID_REQUEST', 1;
        IF @Action='CAPTURE' AND (@ExpectedRevision IS NULL OR @ExpectedRevision<=0)
            THROW 51101, 'INVALID_REQUEST', 1;
        BEGIN TRANSACTION;
        SELECT @ExpectedRevision=Revision
        FROM MARVIRTUAL.RoleRegistrationOperations WITH(UPDLOCK,HOLDLOCK)
        WHERE OperationId=@OperationId AND ConversationId=@ConversationId AND ViewId=@ViewId
          AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId;
        IF @@ROWCOUNT=0 BEGIN ROLLBACK; THROW 51104, 'NOT_FOUND', 1; END;
        IF @Action='CAPTURE'
        BEGIN
            IF @ClientRevision <> @ExpectedRevision
            BEGIN ROLLBACK; THROW 51107, 'REVISION_CONFLICT', 1; END;
            IF EXISTS(SELECT 1 FROM MARVIRTUAL.RoleRegistrationOperations WHERE OperationId=@OperationId AND Status<>'PENDING')
            BEGIN ROLLBACK; THROW 51108, 'OPERATION_TERMINAL', 1; END;
            IF EXISTS(SELECT 1 FROM MARVIRTUAL.RoleRegistrationOperations WHERE OperationId=@OperationId AND ExpiresAtUtc<=@Now)
            BEGIN
                UPDATE MARVIRTUAL.RoleRegistrationOperations SET Status='EXPIRED',CurrentStep='APPLICATION',TargetApplicationId=NULL,Name=NULL,Description=NULL,UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
            END
            ELSE
            BEGIN
                IF @Field='APPLICATION'
                BEGIN
                    DECLARE @SelectedApplicationId UNIQUEIDENTIFIER=TRY_CONVERT(UNIQUEIDENTIFIER,@Value);
                    IF @SelectedApplicationId IS NULL OR NOT EXISTS(SELECT 1 FROM security.Applications WHERE Id=@SelectedApplicationId AND IsActive=1)
                    BEGIN ROLLBACK; THROW 51106, 'APPLICATION_NOT_ELIGIBLE', 1; END;
                    UPDATE MARVIRTUAL.RoleRegistrationOperations SET TargetApplicationId=@SelectedApplicationId,CurrentStep='NAME',Name=NULL,Description=NULL,Revision=Revision+1,UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
                END
                ELSE IF @Field='NAME'
                BEGIN
                    IF NULLIF(LTRIM(RTRIM(@Value)),N'') IS NULL BEGIN ROLLBACK; THROW 51101, 'FIELD_REQUIRED', 1; END;
                    IF DATALENGTH(@Value)>100 BEGIN ROLLBACK; THROW 51102, 'FIELD_TOO_LONG', 1; END;
                    UPDATE MARVIRTUAL.RoleRegistrationOperations SET Name=CONVERT(NVARCHAR(50),@Value),CurrentStep=CASE WHEN CurrentStep='REVIEW' THEN 'REVIEW' ELSE 'DESCRIPTION' END,Revision=Revision+1,UpdatedAtUtc=@Now WHERE OperationId=@OperationId AND TargetApplicationId IS NOT NULL;
                    IF @@ROWCOUNT=0 BEGIN ROLLBACK; THROW 51105, 'CAPTURE_ORDER_INVALID', 1; END;
                END
                ELSE IF @Field='DESCRIPTION'
                BEGIN
                    IF @Value IS NOT NULL AND DATALENGTH(@Value)>400 BEGIN ROLLBACK; THROW 51102, 'FIELD_TOO_LONG', 1; END;
                    UPDATE MARVIRTUAL.RoleRegistrationOperations SET Description=NULLIF(CONVERT(NVARCHAR(200),@Value),N''),CurrentStep='REVIEW',Revision=Revision+1,UpdatedAtUtc=@Now WHERE OperationId=@OperationId AND TargetApplicationId IS NOT NULL AND Name IS NOT NULL;
                    IF @@ROWCOUNT=0 BEGIN ROLLBACK; THROW 51105, 'CAPTURE_ORDER_INVALID', 1; END;
                END
                ELSE BEGIN ROLLBACK; THROW 51101, 'INVALID_REQUEST', 1; END;
            END;
        END
        ELSE IF @Action='CANCEL'
        BEGIN
            UPDATE MARVIRTUAL.RoleRegistrationOperations SET Status='CANCELLED',CurrentStep='APPLICATION',TargetApplicationId=NULL,Name=NULL,Description=NULL,UpdatedAtUtc=@Now
            WHERE OperationId=@OperationId AND Status='PENDING';
        END;
        COMMIT;
    END
    ELSE IF @Action IN('STATUS','CONFIRM')
    BEGIN
        IF @OperationId IS NULL THROW 51101, 'INVALID_REQUEST', 1;
        BEGIN TRANSACTION;
        DECLARE @StoredStatus VARCHAR(16);
        SELECT @ConversationId=ConversationId,@ViewId=ViewId,@ExpectedRevision=Revision,@StoredStatus=Status
        FROM MARVIRTUAL.RoleRegistrationOperations WITH(UPDLOCK,HOLDLOCK)
        WHERE OperationId=@OperationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId;
        IF @@ROWCOUNT=0 BEGIN ROLLBACK; THROW 51104, 'NOT_FOUND', 1; END;
        IF @Action='CONFIRM'
        BEGIN
            IF @StoredStatus='COMMITTED'
            BEGIN COMMIT; END
            ELSE
            BEGIN
                IF @ClientRevision IS NULL OR @ClientRevision <> @ExpectedRevision
                BEGIN ROLLBACK; THROW 51107, 'REVISION_CONFLICT', 1; END;
                IF EXISTS(SELECT 1 FROM MARVIRTUAL.RoleRegistrationOperations WHERE OperationId=@OperationId AND Status<>'PENDING')
                BEGIN ROLLBACK; THROW 51108, 'OPERATION_TERMINAL', 1; END;
                IF EXISTS(SELECT 1 FROM MARVIRTUAL.RoleRegistrationOperations WHERE OperationId=@OperationId AND ExpiresAtUtc<=@Now)
                BEGIN
                    UPDATE MARVIRTUAL.RoleRegistrationOperations SET Status='EXPIRED',CurrentStep='APPLICATION',TargetApplicationId=NULL,Name=NULL,Description=NULL,UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
                    COMMIT;
                END
                ELSE
                BEGIN
                    DECLARE @AppId UNIQUEIDENTIFIER,@RoleName NVARCHAR(50),@RoleDescription NVARCHAR(200),@RoleId INT;
                    SELECT @AppId=TargetApplicationId,@RoleName=Name,@RoleDescription=Description
                    FROM MARVIRTUAL.RoleRegistrationOperations WHERE OperationId=@OperationId AND CurrentStep='REVIEW';
                    IF @AppId IS NULL OR @RoleName IS NULL BEGIN ROLLBACK; THROW 51105, 'CAPTURE_INCOMPLETE', 1; END;
                    IF NOT EXISTS(SELECT 1 FROM security.Applications WITH(UPDLOCK,HOLDLOCK) WHERE Id=@AppId AND IsActive=1)
                    BEGIN ROLLBACK; THROW 51106, 'APPLICATION_NOT_ELIGIBLE', 1; END;
                    DECLARE @LockResult INT,@LockResource NVARCHAR(255)=N'FaroRole:'+CONVERT(NVARCHAR(36),@AppId)+N':'+@RoleName;
                    EXEC @LockResult=sys.sp_getapplock @Resource=@LockResource,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
                    IF @LockResult<0 BEGIN ROLLBACK; THROW 51122, 'RETRYABLE_CONFLICT', 1; END;
                    IF EXISTS(SELECT 1 FROM security.Roles WITH(UPDLOCK,HOLDLOCK) WHERE ApplicationId=@AppId AND Name=@RoleName)
                    BEGIN ROLLBACK; THROW 51109, 'ROLE_ALREADY_EXISTS', 1; END;
                    DECLARE @Inserted TABLE(Id INT);
                    BEGIN TRY
                        INSERT security.Roles(ApplicationId,Name,Description)
                            OUTPUT inserted.Id INTO @Inserted(Id) VALUES(@AppId,@RoleName,@RoleDescription);
                    END TRY
                    BEGIN CATCH
                        IF ERROR_NUMBER() IN(2601,2627) BEGIN ROLLBACK; THROW 51109, 'ROLE_ALREADY_EXISTS', 1; END;
                        THROW;
                    END CATCH;
                    SELECT @RoleId=Id FROM @Inserted;
                    UPDATE MARVIRTUAL.RoleRegistrationOperations SET Status='COMMITTED',CurrentStep='DONE',ResultRoleId=@RoleId,Revision=Revision+1,UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
                    COMMIT;
                END;
            END;
        END
        ELSE COMMIT;
    END
    ELSE THROW 51101, 'INVALID_REQUEST', 1;

    SELECT OperationId,ConversationId,ViewId,Revision,Status,CurrentStep,
           TargetApplicationId,Name,Description,ResultRoleId,ExpiresAtUtc
    FROM MARVIRTUAL.RoleRegistrationOperations WHERE OperationId=@OperationId;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE MARVIRTUAL.Chat_SaveConversationTurn
    @OperatorUserId UNIQUEIDENTIFIER,@OperatorApplicationId UNIQUEIDENTIFIER,@ConversationId UNIQUEIDENTIFIER=NULL,
    @Question NVARCHAR(2000),@Answer NVARCHAR(MAX),@Intent VARCHAR(32)=NULL,@PresentationJson NVARCHAR(MAX)=NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    EXEC MARVIRTUAL.Chat_AssertFaroAdmin @OperatorUserId,@OperatorApplicationId;
    IF NULLIF(LTRIM(RTRIM(@Question)),N'') IS NULL OR LEN(@Question)>2000 OR @Answer IS NULL
        THROW 51605,'Invalid chat turn.',1;

    BEGIN TRANSACTION;
    DECLARE @LockResult INT,@LockResource NVARCHAR(255)=N'FaroChatConversation:'+CONVERT(NVARCHAR(36),@OperatorUserId);
    EXEC @LockResult=sys.sp_getapplock @Resource=@LockResource,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
    IF @LockResult<0 THROW 51607,'Could not lock Faro chat history.',1;

    IF @ConversationId IS NULL
    BEGIN
        DECLARE @NewConversation TABLE(ConversationId UNIQUEIDENTIFIER);
        INSERT INTO MARVIRTUAL.ChatConversations(OwnerUserId,OwnerApplicationId,Title)
        OUTPUT inserted.ConversationId INTO @NewConversation
        VALUES(@OperatorUserId,@OperatorApplicationId,LEFT(LTRIM(RTRIM(@Question)),120));
        SELECT @ConversationId=ConversationId FROM @NewConversation;
    END
    ELSE IF NOT EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations
                       WHERE ConversationId=@ConversationId AND OwnerUserId=@OperatorUserId AND OwnerApplicationId=@OperatorApplicationId)
        THROW 51608,'Chat conversation is unavailable.',1;

    DECLARE @Sequence INT=ISNULL((SELECT MAX(Sequence) FROM MARVIRTUAL.ChatMessages WITH(UPDLOCK,HOLDLOCK)
                                  WHERE ConversationId=@ConversationId),0)+1;
    INSERT INTO MARVIRTUAL.ChatMessages(ConversationId,Sequence,Role,Content,Intent,PresentationJson)
    VALUES(@ConversationId,@Sequence,'user',@Question,NULL,NULL),(@ConversationId,@Sequence+1,'assistant',@Answer,@Intent,@PresentationJson);
    UPDATE MARVIRTUAL.ChatConversations SET UpdatedAt=SYSUTCDATETIME()
    WHERE ConversationId=@ConversationId AND OwnerUserId=@OperatorUserId AND OwnerApplicationId=@OperatorApplicationId;

    ;WITH Ranked AS
    (
        SELECT ConversationId,ROW_NUMBER() OVER(ORDER BY UpdatedAt DESC,ConversationId DESC) RowNumber
        FROM MARVIRTUAL.ChatConversations WHERE OwnerUserId=@OperatorUserId AND OwnerApplicationId=@OperatorApplicationId
    )
    DELETE c FROM MARVIRTUAL.ChatConversations c JOIN Ranked r ON r.ConversationId=c.ConversationId WHERE r.RowNumber>3;

    COMMIT TRANSACTION;
    SELECT @ConversationId ConversationId;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE MARVIRTUAL.Chat_UserRegistration
    @Action VARCHAR(16), @OperatorUserId UNIQUEIDENTIFIER, @OperatorApplicationId UNIQUEIDENTIFIER,
    @CreationRequestId UNIQUEIDENTIFIER=NULL, @ConversationId UNIQUEIDENTIFIER=NULL, @ViewId UNIQUEIDENTIFIER=NULL,
    @OperationId UNIQUEIDENTIFIER=NULL, @ExpectedRevision INT=NULL, @Field VARCHAR(16)=NULL,
    @Value NVARCHAR(MAX)=NULL, @TargetApplicationId UNIQUEIDENTIFIER=NULL,
    @PasswordHash VARBINARY(256)=NULL, @PasswordSalt VARBINARY(128)=NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF DB_NAME() <> N'MarVirtualDb' THROW 51220, 'SPEC012: destino no autorizado.', 1;
    IF @OperatorUserId IS NULL OR @OperatorApplicationId IS NULL THROW 51201, 'INVALID_REQUEST', 1;
    EXEC MARVIRTUAL.Chat_AssertFaroAdmin @OperatorUserId,@OperatorApplicationId;
    DECLARE @Now DATETIME2(7)=SYSUTCDATETIME(), @ClientRevision INT=@ExpectedRevision;

    IF @Action='ROLES'
    BEGIN
        IF @TargetApplicationId IS NULL THROW 51201, 'INVALID_REQUEST', 1;
        IF NOT EXISTS(SELECT 1 FROM security.Applications WITH(UPDLOCK,HOLDLOCK) WHERE Id=@TargetApplicationId AND IsActive=1)
            THROW 51205, 'APPLICATION_NOT_ELIGIBLE', 1;
        SELECT r.Id AS RoleId,r.Name,r.Description,s.Id AS ScreenId,s.Code AS ScreenCode,s.Title AS ScreenTitle,s.Route AS ScreenRoute
        FROM security.Roles r
        JOIN security.RoleScreens rs ON rs.RoleId=r.Id
        JOIN security.Screens s ON s.Id=rs.ScreenId AND s.ApplicationId=@TargetApplicationId AND s.IsActive=1
        WHERE r.ApplicationId=@TargetApplicationId
        ORDER BY r.Name,s.SortOrder,s.Id;
        RETURN;
    END;

    IF @Action='OPEN'
    BEGIN
        IF @CreationRequestId IS NULL OR @CreationRequestId='00000000-0000-0000-0000-000000000000' THROW 51201, 'INVALID_REQUEST', 1;
        BEGIN TRANSACTION;
        UPDATE MARVIRTUAL.UserRegistrationOperations SET Status='EXPIRED',CurrentStep='EMAIL',Email=NULL,ExistingUser=NULL,
            TargetApplicationId=NULL,TargetRoleId=NULL,Name=NULL,Phone=NULL,UpdatedAtUtc=@Now
        WHERE Status='PENDING' AND ExpiresAtUtc<=@Now;
        DELETE MARVIRTUAL.UserRegistrationOperations WHERE Status<>'PENDING' AND ExpiresAtUtc<DATEADD(DAY,-7,@Now);
        SELECT @OperationId=OperationId FROM MARVIRTUAL.UserRegistrationOperations WITH(UPDLOCK,HOLDLOCK)
        WHERE OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId AND CreationRequestId=@CreationRequestId;
        IF @OperationId IS NULL
        BEGIN
            SET @OperationId=NEWID(); SET @ConversationId=NEWID(); SET @ViewId=NEWID();
            INSERT MARVIRTUAL.UserRegistrationOperations(OperationId,CreationRequestId,OperatorUserId,OperatorApplicationId,ConversationId,ViewId,ExpiresAtUtc)
            VALUES(@OperationId,@CreationRequestId,@OperatorUserId,@OperatorApplicationId,@ConversationId,@ViewId,DATEADD(HOUR,1,@Now));
        END;
        COMMIT;
    END
    ELSE IF @Action IN('CAPTURE','VIEW','CANCEL')
    BEGIN
        IF @OperationId IS NULL OR @ConversationId IS NULL OR @ViewId IS NULL THROW 51201, 'INVALID_REQUEST', 1;
        IF @Action='CAPTURE' AND (@ExpectedRevision IS NULL OR @ExpectedRevision<=0) THROW 51201, 'INVALID_REQUEST', 1;
        BEGIN TRANSACTION;
        SELECT @ExpectedRevision=Revision FROM MARVIRTUAL.UserRegistrationOperations WITH(UPDLOCK,HOLDLOCK)
        WHERE OperationId=@OperationId AND ConversationId=@ConversationId AND ViewId=@ViewId
          AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId;
        IF @@ROWCOUNT=0 BEGIN ROLLBACK; THROW 51204, 'NOT_FOUND', 1; END;
        IF EXISTS(SELECT 1 FROM MARVIRTUAL.UserRegistrationOperations WHERE OperationId=@OperationId AND Status='PENDING' AND ExpiresAtUtc<=@Now)
            UPDATE MARVIRTUAL.UserRegistrationOperations SET Status='EXPIRED',CurrentStep='EMAIL',Email=NULL,ExistingUser=NULL,
                TargetApplicationId=NULL,TargetRoleId=NULL,Name=NULL,Phone=NULL,UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
        IF @Action='CAPTURE'
        BEGIN
            IF @ClientRevision<>@ExpectedRevision BEGIN ROLLBACK; THROW 51208, 'REVISION_CONFLICT', 1; END;
            IF EXISTS(SELECT 1 FROM MARVIRTUAL.UserRegistrationOperations WHERE OperationId=@OperationId AND Status<>'PENDING')
                BEGIN ROLLBACK; THROW 51209, 'OPERATION_TERMINAL', 1; END;
            IF @Field='EMAIL'
            BEGIN
                DECLARE @Email NVARCHAR(256)=LTRIM(RTRIM(@Value)),@ExistingUserId UNIQUEIDENTIFIER,@ExistingActive BIT,@Blocked BIT,@Deleted BIT;
                IF NULLIF(@Email,N'') IS NULL OR DATALENGTH(@Email)>512 OR @Email LIKE N'% %' OR @Email NOT LIKE N'%_@_%._%'
                    BEGIN ROLLBACK; THROW 51201, 'INVALID_EMAIL', 1; END;
                SELECT @ExistingUserId=Id,@ExistingActive=IsActive,@Blocked=IsBlocked,@Deleted=IsDeleted
                FROM security.Users WITH(UPDLOCK,HOLDLOCK) WHERE Email=@Email;
                IF @ExistingUserId IS NOT NULL AND (@ExistingActive<>1 OR @Blocked=1 OR @Deleted=1)
                    BEGIN ROLLBACK; THROW 51204, 'ACCOUNT_UNAVAILABLE', 1; END;
                IF @ExistingUserId IS NULL AND LEN(@Email)>100
                    BEGIN ROLLBACK; THROW 51213, 'USERNAME_TOO_LONG', 1; END;
                IF @ExistingUserId IS NULL AND EXISTS(SELECT 1 FROM security.Users WITH(UPDLOCK,HOLDLOCK) WHERE UserName=@Email)
                    BEGIN ROLLBACK; THROW 51203, 'USERNAME_CONFLICT', 1; END;
                UPDATE MARVIRTUAL.UserRegistrationOperations SET Email=@Email,ExistingUser=IIF(@ExistingUserId IS NULL,0,1),
                    CurrentStep='APPLICATION',Name=NULL,Phone=NULL,
                    TargetApplicationId=NULL,TargetRoleId=NULL,Revision=Revision+1,UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
            END
            ELSE IF @Field='APPLICATION'
            BEGIN
                DECLARE @AppId UNIQUEIDENTIFIER=TRY_CONVERT(UNIQUEIDENTIFIER,@Value);
                IF @AppId IS NULL OR NOT EXISTS(SELECT 1 FROM security.Applications WITH(UPDLOCK,HOLDLOCK) WHERE Id=@AppId AND IsActive=1)
                    BEGIN ROLLBACK; THROW 51205, 'APPLICATION_NOT_ELIGIBLE', 1; END;
                UPDATE MARVIRTUAL.UserRegistrationOperations SET TargetApplicationId=@AppId,TargetRoleId=NULL,
                    CurrentStep='ROLE',Revision=Revision+1,UpdatedAtUtc=@Now WHERE OperationId=@OperationId AND CurrentStep IN('APPLICATION','ROLE','REVIEW') AND Email IS NOT NULL;
                IF @@ROWCOUNT=0 BEGIN ROLLBACK; THROW 51210, 'CAPTURE_ORDER_INVALID', 1; END;
            END
            ELSE IF @Field='ROLE'
            BEGIN
                DECLARE @RoleId INT=TRY_CONVERT(INT,@Value),@RoleApp UNIQUEIDENTIFIER;
                SELECT @RoleApp=r.ApplicationId FROM security.Roles r WITH(UPDLOCK,HOLDLOCK)
                WHERE r.Id=@RoleId AND r.ApplicationId=(SELECT TargetApplicationId FROM MARVIRTUAL.UserRegistrationOperations WHERE OperationId=@OperationId);
                IF @RoleApp IS NULL OR NOT EXISTS(SELECT 1 FROM security.RoleScreens rs JOIN security.Screens s ON s.Id=rs.ScreenId
                    WHERE rs.RoleId=@RoleId AND s.ApplicationId=@RoleApp AND s.IsActive=1)
                    BEGIN ROLLBACK; THROW 51206, 'ROLE_NOT_ELIGIBLE', 1; END;
                UPDATE MARVIRTUAL.UserRegistrationOperations SET TargetRoleId=@RoleId,
                    CurrentStep=CASE WHEN ExistingUser=1 OR (Name IS NOT NULL AND Phone IS NOT NULL) THEN 'REVIEW' ELSE 'NAME' END,Revision=Revision+1,UpdatedAtUtc=@Now
                WHERE OperationId=@OperationId AND CurrentStep IN('ROLE','REVIEW') AND TargetApplicationId=@RoleApp;
                IF @@ROWCOUNT=0 BEGIN ROLLBACK; THROW 51210, 'CAPTURE_ORDER_INVALID', 1; END;
            END
            ELSE IF @Field='NAME'
            BEGIN
                IF NULLIF(LTRIM(RTRIM(@Value)),N'') IS NULL OR DATALENGTH(@Value)>300 BEGIN ROLLBACK; THROW 51202, 'INVALID_NAME', 1; END;
                UPDATE MARVIRTUAL.UserRegistrationOperations SET Name=@Value,CurrentStep=CASE WHEN Phone IS NULL THEN 'PHONE' ELSE 'REVIEW' END,Revision=Revision+1,UpdatedAtUtc=@Now
                WHERE OperationId=@OperationId AND ExistingUser=0 AND CurrentStep IN('NAME','REVIEW') AND TargetRoleId IS NOT NULL;
                IF @@ROWCOUNT=0 BEGIN ROLLBACK; THROW 51210, 'CAPTURE_ORDER_INVALID', 1; END;
            END
            ELSE IF @Field='PHONE'
            BEGIN
                IF NULLIF(LTRIM(RTRIM(@Value)),N'') IS NULL OR DATALENGTH(@Value)>60 BEGIN ROLLBACK; THROW 51202, 'INVALID_PHONE', 1; END;
                UPDATE MARVIRTUAL.UserRegistrationOperations SET Phone=@Value,CurrentStep='REVIEW',Revision=Revision+1,UpdatedAtUtc=@Now
                WHERE OperationId=@OperationId AND ExistingUser=0 AND CurrentStep IN('PHONE','REVIEW') AND Name IS NOT NULL;
                IF @@ROWCOUNT=0 BEGIN ROLLBACK; THROW 51210, 'CAPTURE_ORDER_INVALID', 1; END;
            END
            ELSE BEGIN ROLLBACK; THROW 51201, 'INVALID_REQUEST', 1; END;
        END
        ELSE IF @Action='CANCEL'
        BEGIN
            UPDATE MARVIRTUAL.UserRegistrationOperations SET Status='CANCELLED',CurrentStep='EMAIL',Email=NULL,ExistingUser=NULL,
                TargetApplicationId=NULL,TargetRoleId=NULL,Name=NULL,Phone=NULL,UpdatedAtUtc=@Now
            WHERE OperationId=@OperationId AND Status='PENDING';
        END;
        COMMIT;
    END
    ELSE IF @Action IN('STATUS','CONFIRM')
    BEGIN
        IF @OperationId IS NULL THROW 51201, 'INVALID_REQUEST', 1;
        BEGIN TRANSACTION;
        DECLARE @StoredStatus VARCHAR(16),@CurrentRevision INT,@EmailCurrent NVARCHAR(256),@IsExisting BIT,
            @TargetApp UNIQUEIDENTIFIER,@TargetRole INT,@NameCurrent NVARCHAR(150),@PhoneCurrent NVARCHAR(30),@UserId UNIQUEIDENTIFIER;
        SELECT @ConversationId=ConversationId,@ViewId=ViewId,@CurrentRevision=Revision,@StoredStatus=Status,
            @EmailCurrent=Email,@IsExisting=ExistingUser,@TargetApp=TargetApplicationId,@TargetRole=TargetRoleId,
            @NameCurrent=Name,@PhoneCurrent=Phone,@UserId=ResultUserId
        FROM MARVIRTUAL.UserRegistrationOperations WITH(UPDLOCK,HOLDLOCK)
        WHERE OperationId=@OperationId AND OperatorUserId=@OperatorUserId AND OperatorApplicationId=@OperatorApplicationId;
        IF @@ROWCOUNT=0 BEGIN ROLLBACK; THROW 51204, 'NOT_FOUND', 1; END;
        IF @StoredStatus='PENDING' AND EXISTS(SELECT 1 FROM MARVIRTUAL.UserRegistrationOperations WHERE OperationId=@OperationId AND ExpiresAtUtc<=@Now)
        BEGIN
            UPDATE MARVIRTUAL.UserRegistrationOperations SET Status='EXPIRED',CurrentStep='EMAIL',Email=NULL,ExistingUser=NULL,
                TargetApplicationId=NULL,TargetRoleId=NULL,Name=NULL,Phone=NULL,UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
            COMMIT;
        END
        ELSE IF @Action='CONFIRM' AND @StoredStatus='COMMITTED' COMMIT;
        ELSE IF @Action='CONFIRM'
        BEGIN
            IF @StoredStatus<>'PENDING' BEGIN ROLLBACK; THROW 51209, 'OPERATION_TERMINAL', 1; END;
            IF @ClientRevision IS NULL OR @ClientRevision<>@CurrentRevision BEGIN ROLLBACK; THROW 51208, 'REVISION_CONFLICT', 1; END;
            IF @CurrentRevision<1 OR @EmailCurrent IS NULL OR @TargetApp IS NULL OR @TargetRole IS NULL OR
               EXISTS(SELECT 1 FROM MARVIRTUAL.UserRegistrationOperations WHERE OperationId=@OperationId AND CurrentStep<>'REVIEW') OR
               (@IsExisting=0 AND (@NameCurrent IS NULL OR @PhoneCurrent IS NULL OR @PasswordHash IS NULL OR @PasswordSalt IS NULL))
                BEGIN ROLLBACK; THROW 51210, 'CAPTURE_INCOMPLETE', 1; END;
            IF NOT EXISTS(SELECT 1 FROM security.Applications WITH(UPDLOCK,HOLDLOCK) WHERE Id=@TargetApp AND IsActive=1)
                BEGIN ROLLBACK; THROW 51205, 'APPLICATION_NOT_ELIGIBLE', 1; END;
            IF NOT EXISTS(SELECT 1 FROM security.Roles r WITH(UPDLOCK,HOLDLOCK) JOIN security.RoleScreens rs ON rs.RoleId=r.Id
                JOIN security.Screens s WITH(UPDLOCK,HOLDLOCK) ON s.Id=rs.ScreenId AND s.ApplicationId=@TargetApp AND s.IsActive=1
                WHERE r.Id=@TargetRole AND r.ApplicationId=@TargetApp)
                BEGIN ROLLBACK; THROW 51206, 'ROLE_NOT_ELIGIBLE', 1; END;
            DECLARE @LockResult INT,@LockResource NVARCHAR(255)=N'FaroUser:'+LOWER(@EmailCurrent);
            EXEC @LockResult=sys.sp_getapplock @Resource=@LockResource,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
            IF @LockResult<0 BEGIN ROLLBACK; THROW 51211, 'RETRYABLE_CONFLICT', 1; END;
            SELECT @UserId=Id FROM security.Users WITH(UPDLOCK,HOLDLOCK) WHERE Email=@EmailCurrent;
            IF @IsExisting=0
            BEGIN
                IF @UserId IS NOT NULL BEGIN ROLLBACK; THROW 51212, 'EMAIL_CONFLICT', 1; END;
                IF LEN(@EmailCurrent)>100 BEGIN ROLLBACK; THROW 51213, 'USERNAME_TOO_LONG', 1; END;
                IF EXISTS(SELECT 1 FROM security.Users WITH(UPDLOCK,HOLDLOCK) WHERE UserName=@EmailCurrent) BEGIN ROLLBACK; THROW 51203, 'USERNAME_CONFLICT', 1; END;
                DECLARE @NewUser TABLE(Id UNIQUEIDENTIFIER);
                BEGIN TRY
                    INSERT security.Users(UserName,Email,Name,Phone,CompanyId,PasswordHash,PasswordSalt,IsActive,MustChangePass,
                        EmailActivated,EmailActivatedAt,SalesActivationStatus,IsBlocked,IsDeleted)
                    OUTPUT inserted.Id INTO @NewUser(Id)
                    VALUES(@EmailCurrent,@EmailCurrent,@NameCurrent,@PhoneCurrent,NULL,@PasswordHash,@PasswordSalt,1,0,1,@Now,1,0,0);
                END TRY
                BEGIN CATCH
                    IF ERROR_NUMBER() IN(2601,2627) BEGIN ROLLBACK; THROW 51212, 'EMAIL_CONFLICT', 1; END;
                    THROW;
                END CATCH;
                SELECT @UserId=Id FROM @NewUser;
            END
            ELSE
            BEGIN
                IF @UserId IS NULL OR NOT EXISTS(SELECT 1 FROM security.Users WITH(UPDLOCK,HOLDLOCK)
                    WHERE Id=@UserId AND IsActive=1 AND IsBlocked=0 AND IsDeleted=0)
                    BEGIN ROLLBACK; THROW 51204, 'ACCOUNT_UNAVAILABLE', 1; END;
            END;
            DECLARE @MembershipActive BIT;
            SELECT @MembershipActive=IsActive FROM security.ApplicationUsers WITH(UPDLOCK,HOLDLOCK)
            WHERE ApplicationId=@TargetApp AND UserId=@UserId;
            IF @MembershipActive=0 BEGIN ROLLBACK; THROW 51207, 'MEMBERSHIP_INACTIVE', 1; END;
            IF @MembershipActive IS NULL INSERT security.ApplicationUsers(ApplicationId,UserId,IsActive,JoinedAt)
                VALUES(@TargetApp,@UserId,1,SYSUTCDATETIME());
            IF NOT EXISTS(SELECT 1 FROM security.UserRoles WITH(UPDLOCK,HOLDLOCK)
                WHERE ApplicationId=@TargetApp AND UserId=@UserId AND RoleId=@TargetRole)
                INSERT security.UserRoles(ApplicationId,UserId,RoleId,AssignedAt) VALUES(@TargetApp,@UserId,@TargetRole,SYSUTCDATETIME());
            UPDATE MARVIRTUAL.UserRegistrationOperations SET Status='COMMITTED',CurrentStep='DONE',ResultUserId=@UserId,
                Email=NULL,ExistingUser=NULL,TargetApplicationId=NULL,TargetRoleId=NULL,Name=NULL,Phone=NULL,
                Revision=Revision+1,UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
            COMMIT;
        END
        ELSE COMMIT;
    END
    ELSE THROW 51201, 'INVALID_REQUEST', 1;

    SELECT o.OperationId,o.ConversationId,o.ViewId,o.Revision,o.Status,o.CurrentStep,o.Email,o.ExistingUser,
        o.TargetApplicationId,a.Name AS ApplicationName,a.Code AS ApplicationCode,o.TargetRoleId,r.Name AS RoleName,
        o.Name,o.Phone,o.ResultUserId,o.ExpiresAtUtc,
        CONVERT(bit,CASE WHEN o.Status='PENDING' AND o.CurrentStep='REVIEW' THEN 1 ELSE 0 END) AS CanConfirm,
        JSON_QUERY((SELECT s.Id AS ScreenId,s.Code,s.Title,s.Route FROM security.RoleScreens rs
            JOIN security.Screens s ON s.Id=rs.ScreenId AND s.ApplicationId=o.TargetApplicationId AND s.IsActive=1
            WHERE rs.RoleId=o.TargetRoleId ORDER BY s.SortOrder,s.Id FOR JSON PATH)) AS ScreensJson
    FROM MARVIRTUAL.UserRegistrationOperations o
    LEFT JOIN security.Applications a ON a.Id=o.TargetApplicationId
    LEFT JOIN security.Roles r ON r.Id=o.TargetRoleId AND r.ApplicationId=o.TargetApplicationId
    WHERE o.OperationId=@OperationId;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE MARVIRTUAL.CompanyApplicationLink_v1
    @Action VARCHAR(24),
    @Query NVARCHAR(200)=NULL,
    @CompanyId UNIQUEIDENTIFIER=NULL,
    @ApplicationId UNIQUEIDENTIFIER=NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    IF @Action IN('SEARCH_COMPANIES','SEARCH_APPLICATIONS')
    BEGIN
        IF @Query IS NULL OR LEN(LTRIM(RTRIM(@Query)))=0 OR LEN(@Query)>200
            THROW 51302,'SPEC013: bÃºsqueda invÃ¡lida.',1;
        IF @Action='SEARCH_COMPANIES'
        BEGIN
            SELECT TOP(50) Id AS CompanyId,Name,Code
            FROM security.GeneralCompanies
            WHERE IsActive=1 AND (CHARINDEX(LTRIM(RTRIM(@Query)),Name)>0 OR CHARINDEX(LTRIM(RTRIM(@Query)),Code)>0)
            ORDER BY Name,Code,Id;
            RETURN;
        END;
        SELECT TOP(50) Id AS ApplicationId,Name,Code
        FROM security.Applications
        WHERE IsActive=1 AND (CHARINDEX(LTRIM(RTRIM(@Query)),Name)>0 OR CHARINDEX(LTRIM(RTRIM(@Query)),Code)>0)
        ORDER BY Name,Code,Id;
        RETURN;
    END;

    IF @CompanyId IS NULL OR @CompanyId='00000000-0000-0000-0000-000000000000'
       OR @ApplicationId IS NULL OR @ApplicationId='00000000-0000-0000-0000-000000000000'
        THROW 51302,'SPEC013: los IDs de la pareja son obligatorios.',1;

    IF @Action NOT IN('STATUS','SAVE') THROW 51302,'SPEC013: acciÃ³n invÃ¡lida.',1;

    -- Status and Save must agree that both selected IDs refer to currently eligible catalog rows.
    IF NOT EXISTS(SELECT 1 FROM security.GeneralCompanies WHERE Id=@CompanyId AND IsActive=1)
       OR NOT EXISTS(SELECT 1 FROM security.Applications WHERE Id=@ApplicationId AND IsActive=1)
        THROW 51301,'SPEC013: extremos inexistentes o inactivos.',1;

    IF @Action='STATUS'
    BEGIN
        SELECT CASE WHEN ca.GeneralCompanyId IS NULL THEN 'MISSING'
                    WHEN ca.IsActive=1 THEN 'ACTIVE' ELSE 'INACTIVE' END AS State,
               @CompanyId AS CompanyId,@ApplicationId AS ApplicationId
        FROM (VALUES(1)) AS seed(n)
        LEFT JOIN security.CompanyApplications AS ca
          ON ca.GeneralCompanyId=@CompanyId AND ca.ApplicationId=@ApplicationId;
        RETURN;
    END;

    SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
    BEGIN TRY
        BEGIN TRANSACTION;
        DECLARE @State VARCHAR(24)=NULL;
        SELECT @State=CASE WHEN IsActive=1 THEN 'ALREADY_ACTIVE' ELSE 'INACTIVE' END
        FROM security.CompanyApplications WITH(UPDLOCK,HOLDLOCK)
        WHERE GeneralCompanyId=@CompanyId AND ApplicationId=@ApplicationId;

        IF @State IS NULL
        BEGIN
            INSERT security.CompanyApplications(GeneralCompanyId,ApplicationId,IsActive)
            VALUES(@CompanyId,@ApplicationId,1);
            SET @State='CREATED';
        END;
        COMMIT TRANSACTION;
        SELECT @State AS State,@CompanyId AS CompanyId,@ApplicationId AS ApplicationId;
    END TRY
    BEGIN CATCH
        IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE MARVIRTUAL.RoleScreenLink_v1
    @Action VARCHAR(24),
    @Query NVARCHAR(200)=NULL,
    @RoleId INT=NULL,
    @ScreenId INT=NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    IF @Action IN('SEARCH_ROLES','SEARCH_SCREENS')
    BEGIN
        IF @Action='SEARCH_ROLES'
        BEGIN
            IF (@Query IS NULL OR LEN(LTRIM(RTRIM(@Query)))=0) AND @RoleId IS NULL
                OR @Query IS NOT NULL AND (LEN(LTRIM(RTRIM(@Query)))=0 OR LEN(@Query)>200)
                OR @RoleId IS NOT NULL AND @RoleId<=0
                THROW 51302,'SPEC014: b├║squeda de rol inv├ílida.',1;
            IF @ScreenId IS NOT NULL AND NOT EXISTS
            (
                SELECT 1 FROM security.Screens s
                JOIN security.Applications a ON a.Id=s.ApplicationId AND a.IsActive=1
                WHERE s.Id=@ScreenId AND s.IsActive=1
            ) THROW 51301,'SPEC014: pantalla inexistente o no elegible.',1;

            SELECT TOP(50) r.Id AS RoleId,r.Name,r.Description,a.Id AS ApplicationId,a.Name AS ApplicationName,a.Code AS ApplicationCode
            FROM security.Roles r
            JOIN security.Applications a ON a.Id=r.ApplicationId AND a.IsActive=1
            WHERE (@ScreenId IS NULL OR r.ApplicationId=(SELECT s.ApplicationId FROM security.Screens s WHERE s.Id=@ScreenId AND s.IsActive=1))
              AND (@RoleId IS NULL OR r.Id=@RoleId)
              AND (@RoleId IS NOT NULL OR CHARINDEX(LTRIM(RTRIM(@Query)),r.Name)>0 OR CHARINDEX(LTRIM(RTRIM(@Query)),a.Code)>0 OR CHARINDEX(LTRIM(RTRIM(@Query)),a.Name)>0
                   OR CHARINDEX(LTRIM(RTRIM(@Query)),CONCAT(r.Name,N'-',a.Name))>0 OR CHARINDEX(LTRIM(RTRIM(@Query)),CONCAT(r.Name,N'-',a.Code))>0
                   OR CHARINDEX(LTRIM(RTRIM(@Query)),CONCAT(r.Name,N' ┬À ',a.Name,N' (',a.Code,N')'))>0
                   OR NOT EXISTS (SELECT 1 FROM STRING_SPLIT(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LTRIM(RTRIM(@Query)),N'-',N' '),N'(',N' '),N')',N' '),N'┬À',N' '),N',',N' '),N' ') q
                       WHERE NULLIF(LTRIM(RTRIM(q.value)),N'') IS NOT NULL AND CHARINDEX(LTRIM(RTRIM(q.value)),CONCAT(r.Name,N' ',a.Name,N' ',a.Code))=0))
            ORDER BY a.Name,r.Name,r.Id;
            RETURN;
        END;

        IF (@Query IS NULL OR LEN(LTRIM(RTRIM(@Query)))=0) AND @ScreenId IS NULL
            OR @Query IS NOT NULL AND (LEN(LTRIM(RTRIM(@Query)))=0 OR LEN(@Query)>200)
            OR @ScreenId IS NOT NULL AND @ScreenId<=0
            THROW 51302,'SPEC014: b├║squeda de pantalla inv├ílida.',1;
        IF @RoleId IS NOT NULL AND NOT EXISTS
        (
            SELECT 1 FROM security.Roles r
            JOIN security.Applications a ON a.Id=r.ApplicationId AND a.IsActive=1
            WHERE r.Id=@RoleId
        ) THROW 51301,'SPEC014: rol inexistente o no elegible.',1;

        SELECT TOP(50) s.Id AS ScreenId,s.Code,s.Title,s.Route,a.Id AS ApplicationId,a.Name AS ApplicationName,a.Code AS ApplicationCode
        FROM security.Screens s
        JOIN security.Applications a ON a.Id=s.ApplicationId AND a.IsActive=1
        WHERE s.IsActive=1
          AND (@ScreenId IS NULL OR s.Id=@ScreenId)
          AND (@RoleId IS NULL OR s.ApplicationId=(SELECT r.ApplicationId FROM security.Roles r WHERE r.Id=@RoleId))
          AND (@ScreenId IS NOT NULL OR CHARINDEX(LTRIM(RTRIM(@Query)),s.Code)>0 OR CHARINDEX(LTRIM(RTRIM(@Query)),COALESCE(s.Title,N''))>0
               OR CHARINDEX(LTRIM(RTRIM(@Query)),s.Route)>0 OR CHARINDEX(LTRIM(RTRIM(@Query)),a.Code)>0 OR CHARINDEX(LTRIM(RTRIM(@Query)),a.Name)>0
               OR CHARINDEX(LTRIM(RTRIM(@Query)),CONCAT(COALESCE(NULLIF(s.Title,N''),s.Code),N' (',s.Code,N') ┬À ',a.Name,N' (',a.Code,N')'))>0
               OR CHARINDEX(LTRIM(RTRIM(@Query)),CONCAT(COALESCE(NULLIF(s.Title,N''),s.Code),N' ┬À ',a.Name))>0
               OR NOT EXISTS (SELECT 1 FROM STRING_SPLIT(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LTRIM(RTRIM(@Query)),N'-',N' '),N'(',N' '),N')',N' '),N'┬À',N' '),N',',N' '),N' ') q
                   WHERE NULLIF(LTRIM(RTRIM(q.value)),N'') IS NOT NULL AND CHARINDEX(LTRIM(RTRIM(q.value)),CONCAT(s.Code,N' ',COALESCE(s.Title,N''),N' ',s.Route,N' ',a.Name,N' ',a.Code))=0))
        ORDER BY a.Name,COALESCE(s.Title,s.Code),s.Code,s.Id;
        RETURN;
    END;

    IF @Query IS NOT NULL OR @RoleId IS NULL OR @RoleId<=0 OR @ScreenId IS NULL OR @ScreenId<=0
       OR @Action NOT IN('STATUS','SAVE')
        THROW 51302,'SPEC014: los IDs de la pareja son obligatorios o la acci├│n es inv├ílida.',1;

    IF @Action='STATUS'
    BEGIN
        DECLARE @StatusApplicationId UNIQUEIDENTIFIER;
        SELECT @StatusApplicationId=r.ApplicationId
        FROM security.Roles r
        JOIN security.Applications a ON a.Id=r.ApplicationId AND a.IsActive=1
        JOIN security.Screens s ON s.ApplicationId=r.ApplicationId AND s.Id=@ScreenId AND s.IsActive=1
        WHERE r.Id=@RoleId;
        IF @StatusApplicationId IS NULL THROW 51301,'SPEC014: rol y pantalla no son elegibles en la misma aplicaci├│n.',1;

        SELECT CASE WHEN EXISTS(SELECT 1 FROM security.RoleScreens rs WHERE rs.RoleId=@RoleId AND rs.ScreenId=@ScreenId)
                    THEN 'LINKED' ELSE 'MISSING' END AS State,
               @RoleId AS RoleId,@ScreenId AS ScreenId,@StatusApplicationId AS ApplicationId;
        RETURN;
    END;

    SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
    BEGIN TRY
        BEGIN TRANSACTION;
        DECLARE @ApplicationId UNIQUEIDENTIFIER;
        SELECT @ApplicationId=r.ApplicationId
        FROM security.Roles r WITH(HOLDLOCK)
        JOIN security.Applications a WITH(HOLDLOCK) ON a.Id=r.ApplicationId AND a.IsActive=1
        JOIN security.Screens s WITH(HOLDLOCK) ON s.ApplicationId=r.ApplicationId AND s.Id=@ScreenId AND s.IsActive=1
        WHERE r.Id=@RoleId;
        IF @ApplicationId IS NULL THROW 51301,'SPEC014: rol y pantalla no son elegibles en la misma aplicaci├│n.',1;

        DECLARE @State VARCHAR(24)=NULL;
        SELECT @State='ALREADY_LINKED'
        FROM security.RoleScreens WITH(UPDLOCK,HOLDLOCK)
        WHERE RoleId=@RoleId AND ScreenId=@ScreenId;

        IF @State IS NULL
        BEGIN
            INSERT security.RoleScreens(RoleId,ScreenId,GrantedAt)
            VALUES(@RoleId,@ScreenId,SYSUTCDATETIME());
            SET @State='CREATED';
        END;
        COMMIT TRANSACTION;
        SELECT @State AS State,@RoleId AS RoleId,@ScreenId AS ScreenId,@ApplicationId AS ApplicationId;
    END TRY
    BEGIN CATCH
        IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE [MARVIRTUAL].[ScreenRegistration_Cancel]
    @OperatorUserId uniqueidentifier,
    @SessionApplicationId uniqueidentifier,
    @OperationId uniqueidentifier,
    @ConversationId uniqueidentifier,
    @ViewId uniqueidentifier
AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    DECLARE @Now datetime2(7)=SYSUTCDATETIME();
    BEGIN TRY
        BEGIN TRANSACTION;
        UPDATE [MARVIRTUAL].[ScreenRegistrationOperations] WITH (UPDLOCK)
        SET Status=CASE WHEN ExpiresAtUtc<=@Now THEN 'EXPIRED' ELSE 'CANCELLED' END,
            UpdatedAtUtc=@Now
        WHERE OperationId=@OperationId AND UserId=@OperatorUserId
          AND SessionApplicationId=@SessionApplicationId AND ConversationId=@ConversationId
          AND ViewId=@ViewId AND Status='PENDING';
        SELECT OperationId,Status,ResultScreenId,Revision,ExpiresAtUtc
        FROM [MARVIRTUAL].[ScreenRegistrationOperations]
        WHERE OperationId=@OperationId AND UserId=@OperatorUserId
          AND SessionApplicationId=@SessionApplicationId AND ConversationId=@ConversationId AND ViewId=@ViewId;
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE [MARVIRTUAL].[ScreenRegistration_Capture]
    @OperatorUserId uniqueidentifier,
    @SessionApplicationId uniqueidentifier,
    @OperationId uniqueidentifier,
    @ConversationId uniqueidentifier,
    @ViewId uniqueidentifier,
    @ExpectedRevision int,
    @Field varchar(24),
    @Value nvarchar(4000)=NULL
AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    DECLARE @Now datetime2(7)=SYSUTCDATETIME(), @Status varchar(12),
            @Step varchar(24), @Revision int, @AppId uniqueidentifier;
    BEGIN TRY
        BEGIN TRANSACTION;
        SELECT @Status=Status,@Step=CurrentStep,@Revision=Revision,@AppId=TargetApplicationId
        FROM [MARVIRTUAL].[ScreenRegistrationOperations] WITH (UPDLOCK,HOLDLOCK)
        WHERE OperationId=@OperationId AND UserId=@OperatorUserId
          AND SessionApplicationId=@SessionApplicationId
          AND ConversationId=@ConversationId AND ViewId=@ViewId;
        IF @Status IS NULL THROW 51804, 'Operation is unavailable.', 1;
        IF @Status='PENDING' AND EXISTS
           (SELECT 1 FROM [MARVIRTUAL].[ScreenRegistrationOperations]
            WHERE OperationId=@OperationId AND ExpiresAtUtc<=@Now)
        BEGIN
            UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
            SET Status='EXPIRED',UpdatedAtUtc=@Now
            WHERE OperationId=@OperationId;
            COMMIT TRANSACTION;
            SELECT OperationId,ConversationId,ViewId,CurrentStep,Status,Revision,
                   TargetApplicationId,Code,Route,Title,SortOrder,ResultScreenId,ExpiresAtUtc
            FROM [MARVIRTUAL].[ScreenRegistrationOperations]
            WHERE OperationId=@OperationId AND UserId=@OperatorUserId
              AND SessionApplicationId=@SessionApplicationId;
            RETURN;
        END;
        IF @Status<>'PENDING'
        BEGIN
            COMMIT TRANSACTION;
            SELECT OperationId,ConversationId,ViewId,CurrentStep,Status,Revision,
                   TargetApplicationId,Code,Route,Title,SortOrder,ResultScreenId,ExpiresAtUtc
            FROM [MARVIRTUAL].[ScreenRegistrationOperations]
            WHERE OperationId=@OperationId AND UserId=@OperatorUserId
              AND SessionApplicationId=@SessionApplicationId;
            RETURN;
        END;
        IF @ExpectedRevision<>@Revision THROW 51807, 'Revision conflict.', 1;

        IF @Field='APPLICATION' AND @Step='APPLICATION'
        BEGIN
            SET @AppId=TRY_CONVERT(uniqueidentifier,@Value);
            IF @AppId IS NULL OR NOT EXISTS
                (SELECT 1 FROM [security].[Applications] WHERE Id=@AppId AND IsActive=1)
                THROW 51801, 'Selected application is invalid.', 1;
            UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
              SET TargetApplicationId=@AppId,
                  CurrentStep=CASE WHEN @Step='REVIEW' THEN 'REVIEW' ELSE 'CODE' END,
                  Revision=Revision+1,UpdatedAtUtc=@Now
            WHERE OperationId=@OperationId;
        END
        ELSE IF @Field='CODE' AND @Step IN ('CODE','REVIEW') AND @AppId IS NOT NULL AND NULLIF(LTRIM(RTRIM(@Value)),N'') IS NOT NULL AND LEN(@Value)<=80
            UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
            SET Code=LTRIM(RTRIM(@Value)),CurrentStep=CASE WHEN @Step='REVIEW' THEN 'REVIEW' ELSE 'ROUTE' END,
                Revision=Revision+1,UpdatedAtUtc=@Now
            WHERE OperationId=@OperationId;
        ELSE IF @Field='ROUTE' AND @Step IN ('ROUTE','REVIEW') AND @AppId IS NOT NULL AND NULLIF(LTRIM(RTRIM(@Value)),N'') IS NOT NULL AND LEN(@Value)<=200
            UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
            SET Route=LTRIM(RTRIM(@Value)),CurrentStep=CASE WHEN @Step='REVIEW' THEN 'REVIEW' ELSE 'TITLE_OPTIONAL' END,
                Revision=Revision+1,UpdatedAtUtc=@Now
            WHERE OperationId=@OperationId;
        ELSE IF @Field='TITLE' AND @Step IN ('TITLE_OPTIONAL','REVIEW') AND @Value IS NOT NULL AND LEN(@Value)<=120
            UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
            SET Title=@Value,CurrentStep=CASE WHEN @Step='REVIEW' THEN 'REVIEW' ELSE 'SORT_ORDER_OPTIONAL' END,
                Revision=Revision+1,UpdatedAtUtc=@Now
            WHERE OperationId=@OperationId;
        ELSE IF @Field='SKIP_TITLE' AND @Step IN ('TITLE_OPTIONAL','REVIEW') AND @Value IS NULL
            UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
            SET Title=NULL,CurrentStep=CASE WHEN @Step='REVIEW' THEN 'REVIEW' ELSE 'SORT_ORDER_OPTIONAL' END,
                Revision=Revision+1,UpdatedAtUtc=@Now
            WHERE OperationId=@OperationId;
        ELSE IF @Field='SORT_ORDER' AND @Step IN ('SORT_ORDER_OPTIONAL','REVIEW') AND TRY_CONVERT(int,@Value) IS NOT NULL
            UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
            SET SortOrder=TRY_CONVERT(int,@Value),CurrentStep='REVIEW',Revision=Revision+1,UpdatedAtUtc=@Now
            WHERE OperationId=@OperationId;
        ELSE IF @Field='SKIP_SORT_ORDER' AND @Step IN ('SORT_ORDER_OPTIONAL','REVIEW') AND @Value IS NULL
            UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
            SET SortOrder=NULL,CurrentStep='REVIEW',Revision=Revision+1,UpdatedAtUtc=@Now
            WHERE OperationId=@OperationId;
        ELSE THROW 51801, 'Field does not match the current step or is invalid.', 1;

        COMMIT TRANSACTION;
        SELECT OperationId,ConversationId,ViewId,CurrentStep,Status,Revision,
               TargetApplicationId,Code,Route,Title,SortOrder,ResultScreenId,ExpiresAtUtc
        FROM [MARVIRTUAL].[ScreenRegistrationOperations]
        WHERE OperationId=@OperationId AND UserId=@OperatorUserId
          AND SessionApplicationId=@SessionApplicationId;
    END TRY
    BEGIN CATCH
        IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE [MARVIRTUAL].[ScreenRegistration_Confirm]
    @OperatorUserId uniqueidentifier,
    @SessionApplicationId uniqueidentifier,
    @OperationId uniqueidentifier,
    @ConversationId uniqueidentifier,
    @ViewId uniqueidentifier,
    @ExpectedRevision int
AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    DECLARE @Now datetime2(7)=SYSUTCDATETIME(), @Status varchar(12),@Step varchar(24),
            @Revision int,@AppId uniqueidentifier,@Code nvarchar(80),@Route nvarchar(200),
            @Title nvarchar(120),@SortOrder int,@ScreenId int;
    BEGIN TRY
        SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
        BEGIN TRANSACTION;
        SELECT @Status=Status,@Step=CurrentStep,@Revision=Revision,@AppId=TargetApplicationId,
               @Code=Code,@Route=Route,@Title=Title,@SortOrder=SortOrder,@ScreenId=ResultScreenId
        FROM [MARVIRTUAL].[ScreenRegistrationOperations] WITH (UPDLOCK,HOLDLOCK)
        WHERE OperationId=@OperationId AND UserId=@OperatorUserId
          AND SessionApplicationId=@SessionApplicationId
          AND ConversationId=@ConversationId AND ViewId=@ViewId;
        IF @Status IS NULL THROW 51804, 'Operation is unavailable.', 1;
        IF @Status='COMMITTED'
        BEGIN
            COMMIT TRANSACTION; SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
            SELECT 'COMMITTED' AS Status,@ScreenId AS ResultScreenId; RETURN;
        END;
        IF @Status='PENDING' AND EXISTS
           (SELECT 1 FROM [MARVIRTUAL].[ScreenRegistrationOperations]
            WHERE OperationId=@OperationId AND ExpiresAtUtc<=@Now)
        BEGIN
            UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
            SET Status='EXPIRED',UpdatedAtUtc=@Now WHERE OperationId=@OperationId;
            COMMIT TRANSACTION; SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
            SELECT 'EXPIRED' AS Status,CAST(NULL AS int) AS ResultScreenId; RETURN;
        END;
        IF @Status<>'PENDING' THROW 51808, 'Operation is terminal or expired.', 1;
        IF @Revision<>@ExpectedRevision OR @Step<>'REVIEW' OR @AppId IS NULL
           OR @Code IS NULL OR @Route IS NULL
            THROW 51807, 'Operation is incomplete or revision changed.', 1;
        IF NOT EXISTS (SELECT 1 FROM [security].[Applications] WHERE Id=@AppId AND IsActive=1)
            THROW 51801, 'Selected application is unavailable.', 1;
        /* El Ã­ndice Ãºnico de App+Code y SERIALIZABLE protegen concurrencia. */
        IF EXISTS (SELECT 1 FROM [security].[Screens] WITH (UPDLOCK,HOLDLOCK)
                   WHERE ApplicationId=@AppId AND Code=@Code)
            THROW 51809, 'CODE_ALREADY_EXISTS', 1;
        INSERT [security].[Screens](ApplicationId,Code,Route,Title,SortOrder)
        VALUES(@AppId,@Code,@Route,@Title,@SortOrder);
        SET @ScreenId=CONVERT(int,SCOPE_IDENTITY());
        UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
        SET Status='COMMITTED',ResultScreenId=@ScreenId,CurrentStep='DONE',
            Revision=Revision+1,UpdatedAtUtc=@Now
        WHERE OperationId=@OperationId AND Status='PENDING';
        IF @@ROWCOUNT<>1 THROW 51807, 'Operation terminal transition failed.', 1;
        COMMIT TRANSACTION;
        SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
        SELECT 'COMMITTED' AS Status,@ScreenId AS ResultScreenId;
    END TRY
    BEGIN CATCH
        IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
        SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
        THROW;
    END CATCH;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE [MARVIRTUAL].[ScreenRegistration_Open]
    @OperatorUserId uniqueidentifier,
    @SessionApplicationId uniqueidentifier,
    @CreationRequestId uniqueidentifier
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF @OperatorUserId IS NULL OR @SessionApplicationId IS NULL OR @CreationRequestId IS NULL
        THROW 51801, 'Invalid operation key.', 1;

    DECLARE @OperationId uniqueidentifier, @ConversationId uniqueidentifier,
            @ViewId uniqueidentifier, @Now datetime2(7)=SYSUTCDATETIME();
    BEGIN TRY
        SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
        BEGIN TRANSACTION;
        SELECT @OperationId=OperationId, @ConversationId=ConversationId, @ViewId=ViewId
        FROM [MARVIRTUAL].[ScreenRegistrationOperations] WITH (UPDLOCK, HOLDLOCK)
        WHERE UserId=@OperatorUserId AND SessionApplicationId=@SessionApplicationId
          AND CreationRequestId=@CreationRequestId;

        IF @OperationId IS NULL
        BEGIN
            SET @OperationId=NEWID(); SET @ConversationId=NEWID(); SET @ViewId=NEWID();
            INSERT [MARVIRTUAL].[ScreenRegistrationOperations]
                (OperationId,UserId,SessionApplicationId,CreationRequestId,ConversationId,ViewId,
                 CurrentStep,Status,CreatedAtUtc,UpdatedAtUtc,ExpiresAtUtc)
            VALUES
                (@OperationId,@OperatorUserId,@SessionApplicationId,@CreationRequestId,
                 @ConversationId,@ViewId,'APPLICATION','PENDING',@Now,@Now,DATEADD(hour,24,@Now));
        END
        ELSE
        BEGIN
            UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
            SET Status='EXPIRED', UpdatedAtUtc=@Now
            WHERE OperationId=@OperationId AND Status='PENDING' AND ExpiresAtUtc<=@Now;
        END;

        COMMIT TRANSACTION;
        SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
        SELECT OperationId,ConversationId,ViewId,CurrentStep,Status,Revision,
               TargetApplicationId,Code,Route,Title,SortOrder,ResultScreenId,ExpiresAtUtc
        FROM [MARVIRTUAL].[ScreenRegistrationOperations]
        WHERE OperationId=@OperationId AND UserId=@OperatorUserId
          AND SessionApplicationId=@SessionApplicationId;
    END TRY
    BEGIN CATCH
        IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
        SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
        THROW;
    END CATCH;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE [MARVIRTUAL].[ScreenRegistration_SearchApplications]
    @Query nvarchar(100)
AS
BEGIN
    SET NOCOUNT ON;
    SET @Query=LTRIM(RTRIM(@Query));
    IF NULLIF(@Query,N'') IS NULL OR LEN(@Query)>100
        THROW 51801, 'Invalid application search.', 1;
    DECLARE @Pattern nvarchar(204) = N'%' + REPLACE(REPLACE(REPLACE(@Query,N'[',N'[[]'),N'%',N'[%]'),N'_',N'[_]') + N'%';
    SELECT TOP (50) Id AS ApplicationId, Name, Code
    FROM [security].[Applications]
    WHERE IsActive=1 AND (Name LIKE @Pattern OR Code LIKE @Pattern)
    ORDER BY Name, Code, Id;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE [MARVIRTUAL].[ScreenRegistration_Status]
    @OperatorUserId uniqueidentifier,
    @SessionApplicationId uniqueidentifier,
    @OperationId uniqueidentifier
AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    DECLARE @Now datetime2(7)=SYSUTCDATETIME();
    BEGIN TRANSACTION;
    UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
    SET Status='EXPIRED',UpdatedAtUtc=@Now
    WHERE OperationId=@OperationId AND UserId=@OperatorUserId
      AND SessionApplicationId=@SessionApplicationId AND Status='PENDING' AND ExpiresAtUtc<=@Now;
    SELECT OperationId,ConversationId,ViewId,CurrentStep,Status,Revision,
           TargetApplicationId,Code,Route,Title,SortOrder,ResultScreenId,ExpiresAtUtc
    FROM [MARVIRTUAL].[ScreenRegistrationOperations]
    WHERE OperationId=@OperationId AND UserId=@OperatorUserId
      AND SessionApplicationId=@SessionApplicationId;
    COMMIT TRANSACTION;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE [MARVIRTUAL].[ScreenRegistration_View]
    @OperatorUserId uniqueidentifier,
    @SessionApplicationId uniqueidentifier,
    @OperationId uniqueidentifier,
    @ConversationId uniqueidentifier,
    @ViewId uniqueidentifier
AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    DECLARE @Now datetime2(7)=SYSUTCDATETIME();
    BEGIN TRANSACTION;
    UPDATE [MARVIRTUAL].[ScreenRegistrationOperations]
    SET Status='EXPIRED',UpdatedAtUtc=@Now
    WHERE OperationId=@OperationId AND UserId=@OperatorUserId
      AND SessionApplicationId=@SessionApplicationId AND ConversationId=@ConversationId
      AND ViewId=@ViewId AND Status='PENDING' AND ExpiresAtUtc<=@Now;
    SELECT OperationId,ConversationId,ViewId,CurrentStep,Status,Revision,
           TargetApplicationId,Code,Route,Title,SortOrder,ResultScreenId,ExpiresAtUtc
    FROM [MARVIRTUAL].[ScreenRegistrationOperations]
    WHERE OperationId=@OperationId AND UserId=@OperatorUserId
      AND SessionApplicationId=@SessionApplicationId AND ConversationId=@ConversationId AND ViewId=@ViewId;
    COMMIT TRANSACTION;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE security.Application_Create
    @OperatorUserId UNIQUEIDENTIFIER,
    @OperatorApplicationId UNIQUEIDENTIFIER,
    @Code NVARCHAR(50),
    @Name NVARCHAR(100),
    @ApplicationId UNIQUEIDENTIFIER OUTPUT,
    @CodeAlreadyExists BIT OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    EXEC MARVIRTUAL.Chat_AssertFaroAdmin @OperatorUserId,@OperatorApplicationId;
    IF @@TRANCOUNT=0 THROW 51901,'TRANSACTION_REQUIRED',1;
    IF NULLIF(LTRIM(RTRIM(@Code)),N'') IS NULL OR NULLIF(LTRIM(RTRIM(@Name)),N'') IS NULL OR DATALENGTH(@Code)>100 OR DATALENGTH(@Name)>200
      THROW 51701,'INVALID_REQUEST',1;
    DECLARE @LockResult INT,@LockResource NVARCHAR(255)=N'FaroApplicationCode:'+UPPER(LTRIM(RTRIM(@Code)));
    EXEC @LockResult=sys.sp_getapplock @Resource=@LockResource,@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=5000;
    IF @LockResult<0 THROW 51703,'RETRYABLE_CONFLICT',1;
    SET @ApplicationId=NULL; SET @CodeAlreadyExists=0;
    IF EXISTS(SELECT 1 FROM security.Applications WITH(UPDLOCK,HOLDLOCK) WHERE Code=@Code)
    BEGIN SET @CodeAlreadyExists=1; RETURN; END;
    DECLARE @Inserted TABLE(Id UNIQUEIDENTIFIER);
    INSERT security.Applications(Code,Name)
      OUTPUT inserted.Id INTO @Inserted(Id) VALUES(@Code,@Name);
    SELECT @ApplicationId=Id FROM @Inserted;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE security.Auth_Google_BootstrapAccess
    @ApplicationId UNIQUEIDENTIFIER,
    @OperatorEmail NVARCHAR(512)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF NOT EXISTS (SELECT 1 FROM security.Applications WHERE Id=@ApplicationId AND Code=N'ELFARO' AND IsActive=1)
        THROW 51440, N'SPEC003: la aplicación no coincide con ELFARO activo.', 1;

    DECLARE @UserId UNIQUEIDENTIFIER, @RoleId INT, @ScreenId INT;
    SELECT @UserId=Id FROM security.Users
    WHERE Email=@OperatorEmail AND IsActive=1 AND IsDeleted=0 AND IsBlocked=0
      AND EmailActivated=1 AND SalesActivationStatus=1;
    IF @UserId IS NULL
        THROW 51441, N'SPEC003: el operador no existe o no cumple la elegibilidad vigente.', 1;
    IF EXISTS (SELECT 1 FROM security.ApplicationUsers WHERE ApplicationId=@ApplicationId AND UserId=@UserId)
        THROW 51442, N'SPEC003: ya existe una membership; no se altera ni se registra como grant de esta SPEC.', 1;
    IF EXISTS (SELECT 1 FROM security.Roles WHERE ApplicationId=@ApplicationId AND Name=N'FARO_ADMIN')
        THROW 51443, N'SPEC003: el rol aprobado ya existe; revisar antes de aprovisionar.', 1;
    IF EXISTS (SELECT 1 FROM security.Screens WHERE ApplicationId=@ApplicationId AND Code=N'ACCESOS_SISTEMAS')
        THROW 51444, N'SPEC003: la pantalla aprobada ya existe; revisar antes de aprovisionar.', 1;

    BEGIN TRY
        BEGIN TRANSACTION;
        INSERT INTO security.ApplicationUsers (ApplicationId,UserId) VALUES (@ApplicationId,@UserId);

        INSERT INTO security.Roles (Name,Description,ApplicationId)
            VALUES (N'FARO_ADMIN',N'Administración de accesos Faro',@ApplicationId);
        SET @RoleId=CONVERT(INT,SCOPE_IDENTITY());

        INSERT INTO security.Screens (ApplicationId,Code,Route,Title,IsActive,SortOrder)
            VALUES (@ApplicationId,N'ACCESOS_SISTEMAS',N'/administracion-accesos',N'Accesos a sistemas',1,1);
        SET @ScreenId=CONVERT(INT,SCOPE_IDENTITY());

        INSERT INTO security.RoleScreens (RoleId,ScreenId) VALUES (@RoleId,@ScreenId);
        INSERT INTO security.UserRoles (ApplicationId,UserId,RoleId,AssignedAt)
            VALUES (@ApplicationId,@UserId,@RoleId,SYSUTCDATETIME());

        COMMIT TRANSACTION;
        SELECT N'BOOTSTRAPPED' AS Result;
    END TRY
    BEGIN CATCH
        IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE security.Auth_Google_CompleteLogin
    @ApplicationId UNIQUEIDENTIFIER,
    @ProviderSubject NVARCHAR(255),
    @ChallengeHash VARBINARY(32),
    @InvitationCodeHash VARBINARY(32)=NULL,
    @ReturnSessionData BIT=1,
    @CompanyId UNIQUEIDENTIFIER=NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF NULLIF(@ProviderSubject,N'') IS NULL OR DATALENGTH(@ProviderSubject)>510 OR DATALENGTH(@ChallengeHash)<>32
        THROW 51430, N'SPEC003: credencial de vínculo inválida.', 1;
    IF @InvitationCodeHash IS NOT NULL AND DATALENGTH(@InvitationCodeHash)<>32
        THROW 51431, N'SPEC003: código de invitación inválido.', 1;

    DECLARE @Now DATETIME2(7)=SYSUTCDATETIME(), @UserId UNIQUEIDENTIFIER, @InvitationId UNIQUEIDENTIFIER;
    CREATE TABLE #FaroUser (UserId UNIQUEIDENTIFIER NOT NULL, UserName NVARCHAR(200) NOT NULL, Email NVARCHAR(512) NOT NULL, RoleName NVARCHAR(100) NULL);

    BEGIN TRY
        BEGIN TRANSACTION;
        UPDATE security.GoogleLoginChallenges WITH (UPDLOCK,ROWLOCK)
        SET ConsumedAt=@Now
        WHERE ChallengeHash=@ChallengeHash AND ApplicationId=@ApplicationId AND ConsumedAt IS NULL AND ExpiresAt>@Now;
        IF @@ROWCOUNT<>1
        BEGIN
            COMMIT TRANSACTION;
            RETURN;
        END;

        SELECT @UserId=UserId
        FROM security.UserExternalIdentities WITH (UPDLOCK,HOLDLOCK)
        WHERE Provider=N'Google' AND ProviderSubject=@ProviderSubject;

        IF @UserId IS NULL AND @InvitationCodeHash IS NOT NULL
        BEGIN
            SELECT @InvitationId=InvitationId,@UserId=UserId
            FROM security.GoogleLoginInvitations WITH (UPDLOCK,HOLDLOCK)
            WHERE CodeHash=@InvitationCodeHash AND ApplicationId=@ApplicationId
              AND ConsumedAt IS NULL AND ExpiresAt>@Now;
        END;

        IF @UserId IS NULL
        BEGIN
            COMMIT TRANSACTION;
            RETURN;
        END;

        INSERT INTO #FaroUser (UserId,UserName,Email,RoleName)
            EXEC security.Auth_Google_GetEligibleSessionUser @UserId=@UserId,@ApplicationId=@ApplicationId,@CompanyId=@CompanyId;
        IF NOT EXISTS (SELECT 1 FROM #FaroUser)
        BEGIN
            COMMIT TRANSACTION;
            RETURN;
        END;

        IF @InvitationId IS NOT NULL
        BEGIN
            UPDATE security.GoogleLoginInvitations SET ConsumedAt=@Now
            WHERE InvitationId=@InvitationId AND ApplicationId=@ApplicationId AND ConsumedAt IS NULL AND ExpiresAt>@Now;
            IF @@ROWCOUNT<>1
                THROW 51432, N'SPEC003: no fue posible consumir la invitación.', 1;
            INSERT INTO security.UserExternalIdentities (UserId,Provider,ProviderSubject,CreatedAt)
                VALUES (@UserId,N'Google',@ProviderSubject,@Now);
        END;

        COMMIT TRANSACTION;
        IF @ReturnSessionData=1
            SELECT UserId,UserName,Email,RoleName FROM #FaroUser;
    END TRY
    BEGIN CATCH
        IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE security.Auth_Google_CreateInvitation
    @ApplicationId UNIQUEIDENTIFIER,
    @OperatorEmail NVARCHAR(512),
    @CodeHash VARBINARY(32),
    @ReturnRecipient BIT=1
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF DATALENGTH(@CodeHash)<>32
        THROW 51420, N'SPEC003: hash de invitación inválido.', 1;
    IF NOT EXISTS (SELECT 1 FROM security.Applications WHERE Id=@ApplicationId AND Code IN (N'ELFARO',N'RUTTO') AND IsActive=1)
        THROW 51421, N'SPEC003: aplicación Google inactiva o inválida.', 1;

    DECLARE @UserId UNIQUEIDENTIFIER, @Email NVARCHAR(512), @Name NVARCHAR(300), @Now DATETIME2(7)=SYSUTCDATETIME();
    SELECT @UserId=u.Id,@Email=u.Email,@Name=u.Name
    FROM security.Users u
    INNER JOIN security.ApplicationUsers au ON au.UserId=u.Id AND au.ApplicationId=@ApplicationId AND au.IsActive=1
    WHERE u.Email=@OperatorEmail AND u.IsActive=1 AND u.IsDeleted=0 AND u.IsBlocked=0
      AND u.EmailActivated=1 AND u.SalesActivationStatus=1;
    IF @UserId IS NULL
        THROW 51422, N'SPEC003: el destinatario no cumple la elegibilidad de la aplicación.', 1;
    IF EXISTS (SELECT 1 FROM security.Applications WHERE Id=@ApplicationId AND Code=N'RUTTO')
       AND NOT EXISTS (
           SELECT 1 FROM security.UserRoles ur
           JOIN security.Roles r ON r.Id=ur.RoleId AND r.ApplicationId=ur.ApplicationId
           WHERE ur.UserId=@UserId AND ur.ApplicationId=@ApplicationId
             AND r.Name IN (N'Administrador',N'Operador')
       )
        THROW 51422, N'SPEC003: el destinatario no cumple la elegibilidad de la aplicación.', 1;
    IF EXISTS (SELECT 1 FROM security.UserExternalIdentities WHERE Provider=N'Google' AND UserId=@UserId)
        THROW 51423, N'SPEC003: el operador ya tiene una identidad vinculada.', 1;
    IF EXISTS (SELECT 1 FROM security.GoogleLoginInvitations WHERE ApplicationId=@ApplicationId AND UserId=@UserId AND ConsumedAt IS NULL AND ExpiresAt>@Now)
        THROW 51424, N'SPEC003: ya existe una invitación vigente.', 1;

    INSERT INTO security.GoogleLoginInvitations (ApplicationId,UserId,CodeHash,CreatedAt,ExpiresAt)
        VALUES (@ApplicationId,@UserId,@CodeHash,@Now,DATEADD(MINUTE,15,@Now));
    IF @ReturnRecipient=1
        SELECT @UserId AS UserId,@Email AS Email,@Name AS Name,DATEADD(MINUTE,15,@Now) AS ExpiresAt;
    ELSE
        SELECT N'CREATED' AS Result;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE security.Auth_Google_GetEligibleSessionUser
    @UserId UNIQUEIDENTIFIER,
    @ApplicationId UNIQUEIDENTIFIER,
    @CompanyId UNIQUEIDENTIFIER=NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT u.Id AS UserId, u.UserName, u.Email, r.Name AS RoleName
    FROM security.Users u
    INNER JOIN security.ApplicationUsers au
        ON au.UserId=u.Id AND au.ApplicationId=@ApplicationId AND au.IsActive=1
    LEFT JOIN security.UserRoles ur
        ON ur.UserId=u.Id AND ur.ApplicationId=@ApplicationId
    LEFT JOIN security.Roles r
        ON r.Id=ur.RoleId AND r.ApplicationId=@ApplicationId
    WHERE u.Id=@UserId
      AND u.IsActive=1
      AND u.IsDeleted=0
      AND u.IsBlocked=0
      AND u.EmailActivated=1
      AND u.SalesActivationStatus=1
      AND EXISTS (
          SELECT 1 FROM security.Applications a
          WHERE a.Id=@ApplicationId AND a.IsActive=1 AND (
              a.Code=N'ELFARO'
              OR (
                  a.Code=N'RUTTO' AND EXISTS (
                      SELECT 1 FROM security.CompanyApplications ca
                      JOIN security.GeneralCompanies c ON c.Id=ca.GeneralCompanyId
                      WHERE ca.ApplicationId=a.Id AND ca.GeneralCompanyId=@CompanyId
                        AND ca.IsActive=1 AND c.IsActive=1
                  )
                  AND (
                      r.Name=N'Administrador'
                      OR (r.Name=N'Operador' AND EXISTS (
                          SELECT 1 FROM RUTTO.Operador o
                          WHERE o.UserId=u.Id AND o.CompanyId=@CompanyId AND o.Activo=1
                      ))
                  )
              )
          )
      );
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE security.Auth_Google_RevertBootstrapAccess
    @ApplicationId UNIQUEIDENTIFIER,
    @OperatorEmail NVARCHAR(512)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    DECLARE @UserId UNIQUEIDENTIFIER, @RoleId INT, @ScreenId INT;
    SELECT @UserId=Id FROM security.Users WHERE Email=@OperatorEmail;
    IF @UserId IS NULL RETURN;
    SELECT @RoleId=Id FROM security.Roles WHERE ApplicationId=@ApplicationId AND Name=N'FARO_ADMIN';
    SELECT @ScreenId=Id FROM security.Screens WHERE ApplicationId=@ApplicationId AND Code=N'ACCESOS_SISTEMAS';

    IF EXISTS (SELECT 1 FROM security.UserExternalIdentities WHERE UserId=@UserId AND Provider=N'Google')
       OR EXISTS (SELECT 1 FROM security.GoogleLoginInvitations WHERE ApplicationId=@ApplicationId AND UserId=@UserId)
        THROW 51450, N'SPEC003 rollback: el operador ya tiene invitación o identidad; conservar el grant.', 1;
    IF @RoleId IS NOT NULL AND EXISTS (SELECT 1 FROM security.UserRoles WHERE ApplicationId=@ApplicationId AND RoleId=@RoleId AND UserId<>@UserId)
        THROW 51451, N'SPEC003 rollback: FARO_ADMIN fue asignado a otro usuario; conservar el rol.', 1;
    IF @RoleId IS NOT NULL AND EXISTS (SELECT 1 FROM security.RoleScreens WHERE RoleId=@RoleId AND ScreenId<>@ScreenId)
        THROW 51452, N'SPEC003 rollback: FARO_ADMIN tiene otras pantallas; conservar el rol.', 1;
    IF @ScreenId IS NOT NULL AND EXISTS (SELECT 1 FROM security.RoleScreens WHERE ScreenId=@ScreenId AND RoleId<>@RoleId)
        THROW 51453, N'SPEC003 rollback: la pantalla fue asignada a otro rol; conservarla.', 1;
    IF EXISTS (SELECT 1 FROM security.UserRoles WHERE ApplicationId=@ApplicationId AND UserId=@UserId AND RoleId<>ISNULL(@RoleId,-1))
        THROW 51454, N'SPEC003 rollback: el operador tiene otros roles Faro; conservar su membership.', 1;

    BEGIN TRY
        BEGIN TRANSACTION;
        IF @RoleId IS NOT NULL DELETE FROM security.UserRoles WHERE ApplicationId=@ApplicationId AND UserId=@UserId AND RoleId=@RoleId;
        IF @RoleId IS NOT NULL AND @ScreenId IS NOT NULL DELETE FROM security.RoleScreens WHERE RoleId=@RoleId AND ScreenId=@ScreenId;
        IF @ScreenId IS NOT NULL DELETE FROM security.Screens WHERE Id=@ScreenId;
        IF @RoleId IS NOT NULL DELETE FROM security.Roles WHERE Id=@RoleId;
        DELETE FROM security.ApplicationUsers WHERE ApplicationId=@ApplicationId AND UserId=@UserId;
        COMMIT TRANSACTION;
        SELECT N'REVERTED' AS Result;
    END TRY
    BEGIN CATCH
        IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH;
END;
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE security.Auth_Google_StoreChallenge
    @ApplicationId UNIQUEIDENTIFIER,
    @ChallengeHash VARBINARY(32)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF DATALENGTH(@ChallengeHash)<>32
        THROW 51410, N'SPEC003: challenge hash inválido.', 1;
    IF NOT EXISTS (SELECT 1 FROM security.Applications WHERE Id=@ApplicationId AND Code IN (N'ELFARO',N'RUTTO') AND IsActive=1)
        THROW 51411, N'SPEC003: aplicación Google inactiva o inválida.', 1;

    DECLARE @Now DATETIME2(7)=SYSUTCDATETIME();
    DELETE FROM security.GoogleLoginChallenges WHERE ApplicationId=@ApplicationId AND ExpiresAt < DATEADD(DAY,-1,@Now);
    INSERT INTO security.GoogleLoginChallenges (ChallengeHash,ApplicationId,CreatedAt,ExpiresAt)
        VALUES (@ChallengeHash,@ApplicationId,@Now,DATEADD(MINUTE,5,@Now));
    SELECT DATEADD(MINUTE,5,@Now) AS ExpiresAt;
END;
GO

-- Faro Azure. Preparado 2026-12-16 America/Mexico_City. NO EJECUTADO. UTF-8.
IF DB_NAME()<>N'MarVirtualDb' THROW 52000,N'Destino requerido: MarVirtualDb.',1;
GO
INSERT MARVIRTUAL.CompanyRegistrationSchemaVersion(VersionKey,Signature) VALUES(N'v1',N'SPEC007-COMPANY-REGISTRATION-V1-20261207');
GO

COMMIT TRANSACTION;
GO
-- Faro Azure. Preparado 2026-12-16 America/Mexico_City. NO EJECUTADO. UTF-8.
IF DB_NAME()<>N'MarVirtualDb' THROW 52000,N'Destino requerido: MarVirtualDb.',1;
GO
SET NOCOUNT ON;
IF OBJECT_ID(N'MARVIRTUAL.ApplicationRegistrationOperations',N'U') IS NULL THROW 52020,N'Falta MARVIRTUAL.ApplicationRegistrationOperations',1;
IF OBJECT_ID(N'MARVIRTUAL.ApplicationRegistrationViews',N'U') IS NULL THROW 52020,N'Falta MARVIRTUAL.ApplicationRegistrationViews',1;
IF OBJECT_ID(N'MARVIRTUAL.ChatConversationContext',N'U') IS NULL THROW 52020,N'Falta MARVIRTUAL.ChatConversationContext',1;
IF OBJECT_ID(N'MARVIRTUAL.ChatConversations',N'U') IS NULL THROW 52020,N'Falta MARVIRTUAL.ChatConversations',1;
IF OBJECT_ID(N'MARVIRTUAL.ChatMessages',N'U') IS NULL THROW 52020,N'Falta MARVIRTUAL.ChatMessages',1;
IF OBJECT_ID(N'MARVIRTUAL.CompanyRegistrationOperations',N'U') IS NULL THROW 52020,N'Falta MARVIRTUAL.CompanyRegistrationOperations',1;
IF OBJECT_ID(N'MARVIRTUAL.CompanyRegistrationSchemaVersion',N'U') IS NULL THROW 52020,N'Falta MARVIRTUAL.CompanyRegistrationSchemaVersion',1;
IF OBJECT_ID(N'MARVIRTUAL.CompanyRegistrationViews',N'U') IS NULL THROW 52020,N'Falta MARVIRTUAL.CompanyRegistrationViews',1;
IF OBJECT_ID(N'MARVIRTUAL.GuidedConversationCancellations',N'U') IS NULL THROW 52020,N'Falta MARVIRTUAL.GuidedConversationCancellations',1;
IF OBJECT_ID(N'MARVIRTUAL.GuidedConversationLifecycle',N'U') IS NULL THROW 52020,N'Falta MARVIRTUAL.GuidedConversationLifecycle',1;
IF OBJECT_ID(N'MARVIRTUAL.RoleRegistrationOperations',N'U') IS NULL THROW 52020,N'Falta MARVIRTUAL.RoleRegistrationOperations',1;
IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistrationOperations',N'U') IS NULL THROW 52020,N'Falta MARVIRTUAL.ScreenRegistrationOperations',1;
IF OBJECT_ID(N'MARVIRTUAL.UserRegistrationOperations',N'U') IS NULL THROW 52020,N'Falta MARVIRTUAL.UserRegistrationOperations',1;
IF OBJECT_ID(N'security.GoogleLoginChallenges',N'U') IS NULL THROW 52020,N'Falta security.GoogleLoginChallenges',1;
IF OBJECT_ID(N'security.GoogleLoginInvitations',N'U') IS NULL THROW 52020,N'Falta security.GoogleLoginInvitations',1;
IF OBJECT_ID(N'security.UserExternalIdentities',N'U') IS NULL THROW 52020,N'Falta security.UserExternalIdentities',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_ApplicationRegistration',N'P') IS NULL THROW 52020,N'Falta MARVIRTUAL.Chat_ApplicationRegistration',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_AssertFaroAdmin',N'P') IS NULL THROW 52020,N'Falta MARVIRTUAL.Chat_AssertFaroAdmin',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_CompanyRegistration',N'P') IS NULL THROW 52020,N'Falta MARVIRTUAL.Chat_CompanyRegistration',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_ContextClear',N'P') IS NULL THROW 52020,N'Falta MARVIRTUAL.Chat_ContextClear',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_ContextGet',N'P') IS NULL THROW 52020,N'Falta MARVIRTUAL.Chat_ContextGet',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_ContextSave',N'P') IS NULL THROW 52020,N'Falta MARVIRTUAL.Chat_ContextSave',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_ExploreAccess',N'P') IS NULL THROW 52020,N'Falta MARVIRTUAL.Chat_ExploreAccess',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_GetConversation',N'P') IS NULL THROW 52020,N'Falta MARVIRTUAL.Chat_GetConversation',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_GuidedConversationLifecycle',N'P') IS NULL THROW 52020,N'Falta MARVIRTUAL.Chat_GuidedConversationLifecycle',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_ListConversations',N'P') IS NULL THROW 52020,N'Falta MARVIRTUAL.Chat_ListConversations',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_ListEntities',N'P') IS NULL THROW 52020,N'Falta MARVIRTUAL.Chat_ListEntities',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_RoleRegistration',N'P') IS NULL THROW 52020,N'Falta MARVIRTUAL.Chat_RoleRegistration',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_SaveConversationTurn',N'P') IS NULL THROW 52020,N'Falta MARVIRTUAL.Chat_SaveConversationTurn',1;
IF OBJECT_ID(N'MARVIRTUAL.Chat_UserRegistration',N'P') IS NULL THROW 52020,N'Falta MARVIRTUAL.Chat_UserRegistration',1;
IF OBJECT_ID(N'MARVIRTUAL.CompanyApplicationLink_v1',N'P') IS NULL THROW 52020,N'Falta MARVIRTUAL.CompanyApplicationLink_v1',1;
IF OBJECT_ID(N'MARVIRTUAL.RoleScreenLink_v1',N'P') IS NULL THROW 52020,N'Falta MARVIRTUAL.RoleScreenLink_v1',1;
IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_Cancel',N'P') IS NULL THROW 52020,N'Falta MARVIRTUAL.ScreenRegistration_Cancel',1;
IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_Capture',N'P') IS NULL THROW 52020,N'Falta MARVIRTUAL.ScreenRegistration_Capture',1;
IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_Confirm',N'P') IS NULL THROW 52020,N'Falta MARVIRTUAL.ScreenRegistration_Confirm',1;
IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_Open',N'P') IS NULL THROW 52020,N'Falta MARVIRTUAL.ScreenRegistration_Open',1;
IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_SearchApplications',N'P') IS NULL THROW 52020,N'Falta MARVIRTUAL.ScreenRegistration_SearchApplications',1;
IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_Status',N'P') IS NULL THROW 52020,N'Falta MARVIRTUAL.ScreenRegistration_Status',1;
IF OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_View',N'P') IS NULL THROW 52020,N'Falta MARVIRTUAL.ScreenRegistration_View',1;
IF OBJECT_ID(N'security.Application_Create',N'P') IS NULL THROW 52020,N'Falta security.Application_Create',1;
IF OBJECT_ID(N'security.Auth_Google_BootstrapAccess',N'P') IS NULL THROW 52020,N'Falta security.Auth_Google_BootstrapAccess',1;
IF OBJECT_ID(N'security.Auth_Google_CompleteLogin',N'P') IS NULL THROW 52020,N'Falta security.Auth_Google_CompleteLogin',1;
IF OBJECT_ID(N'security.Auth_Google_CreateInvitation',N'P') IS NULL THROW 52020,N'Falta security.Auth_Google_CreateInvitation',1;
IF OBJECT_ID(N'security.Auth_Google_GetEligibleSessionUser',N'P') IS NULL THROW 52020,N'Falta security.Auth_Google_GetEligibleSessionUser',1;
IF OBJECT_ID(N'security.Auth_Google_RevertBootstrapAccess',N'P') IS NULL THROW 52020,N'Falta security.Auth_Google_RevertBootstrapAccess',1;
IF OBJECT_ID(N'security.Auth_Google_StoreChallenge',N'P') IS NULL THROW 52020,N'Falta security.Auth_Google_StoreChallenge',1;
SELECT N'ESTRUCTURA_PRESENTE_NO_EQUIVALE_QA' Estado,DB_NAME() Base,SYSUTCDATETIME() FechaUtc;
GO

