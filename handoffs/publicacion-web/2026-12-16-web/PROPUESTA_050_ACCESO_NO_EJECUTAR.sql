IF DB_NAME()<>N'MarVirtualDb' THROW 52000,N'Destino requerido: MarVirtualDb.',1;
GO
SET NOCOUNT ON;
SET XACT_ABORT ON;
-- Propuesta para revisión del PO. NO EJECUTADA.
-- Resolver únicamente la cuenta existente indicada por el PO; sin crear ni reactivar usuarios.
IF (SELECT COUNT(*) FROM security.Users WHERE Email=N'vladyhm@gmail.com')<>1
 THROW 52030,N'La cuenta indicada debe existir y ser única.',1;
DECLARE @OperatorUserId UNIQUEIDENTIFIER = (SELECT Id FROM security.Users WHERE Email=N'vladyhm@gmail.com');
DECLARE @ApplicationId UNIQUEIDENTIFIER='B412433E-F36B-1410-89C1-007ABD9C3A9B';
DECLARE @RoleId INT, @ScreenId INT;
IF @OperatorUserId IS NULL THROW 52030,N'Definir el operador Azure autorizado antes de aprovisionar.',1;
BEGIN TRY
 BEGIN TRANSACTION;
 IF NOT EXISTS(SELECT 1 FROM security.Users WITH(UPDLOCK,HOLDLOCK) WHERE Id=@OperatorUserId AND IsActive=1 AND IsDeleted=0 AND IsBlocked=0 AND EmailActivated=1 AND SalesActivationStatus=1)
  THROW 52031,N'Operador inexistente o no elegible; no se cambia su estado.',1;
 IF EXISTS(SELECT 1 FROM security.Applications WITH(UPDLOCK,HOLDLOCK) WHERE (Code=N'ELFARO' AND Id<>@ApplicationId) OR (Id=@ApplicationId AND (Code<>N'ELFARO' OR IsActive<>1)))
  THROW 52032,N'Identidad o estado ELFARO incompatible.',1;
 IF NOT EXISTS(SELECT 1 FROM security.Applications WITH(UPDLOCK,HOLDLOCK) WHERE Id=@ApplicationId)
  INSERT security.Applications(Id,Code,Name,IsActive,CreatedAt) VALUES(@ApplicationId,N'ELFARO',N'Faro',1,SYSUTCDATETIME());
 IF (SELECT COUNT(*) FROM security.Roles WITH(UPDLOCK,HOLDLOCK) WHERE ApplicationId=@ApplicationId AND Name=N'FARO_ADMIN')>1
  THROW 52033,N'Rol FARO_ADMIN ambiguo.',1;
 SELECT @RoleId=Id FROM security.Roles WHERE ApplicationId=@ApplicationId AND Name=N'FARO_ADMIN';
 IF @RoleId IS NULL
 BEGIN
  INSERT security.Roles(Name,Description,ApplicationId) VALUES(N'FARO_ADMIN',N'Administración de accesos Faro',@ApplicationId);
  SET @RoleId=CONVERT(INT,SCOPE_IDENTITY());
 END;
 IF (SELECT COUNT(*) FROM security.Screens WITH(UPDLOCK,HOLDLOCK) WHERE ApplicationId=@ApplicationId AND Code=N'ACCESOS_SISTEMAS')>1
  THROW 52034,N'Pantalla de acceso ambigua.',1;
 IF EXISTS(SELECT 1 FROM security.Screens WHERE ApplicationId=@ApplicationId AND Code=N'ACCESOS_SISTEMAS' AND (Route<>N'/administracion-accesos' OR IsActive<>1))
  THROW 52035,N'Pantalla existente incompatible; no se modifica.',1;
 SELECT @ScreenId=Id FROM security.Screens WHERE ApplicationId=@ApplicationId AND Code=N'ACCESOS_SISTEMAS';
 IF @ScreenId IS NULL
 BEGIN
  INSERT security.Screens(ApplicationId,Code,Route,Title,IsActive,SortOrder)
   VALUES(@ApplicationId,N'ACCESOS_SISTEMAS',N'/administracion-accesos',N'Accesos a sistemas',1,1);
  SET @ScreenId=CONVERT(INT,SCOPE_IDENTITY());
 END;
 IF EXISTS(SELECT 1 FROM security.ApplicationUsers WITH(UPDLOCK,HOLDLOCK) WHERE ApplicationId=@ApplicationId AND UserId=@OperatorUserId AND IsActive<>1)
  THROW 52036,N'Acceso existente deshabilitado; no se reactiva.',1;
 IF NOT EXISTS(SELECT 1 FROM security.ApplicationUsers WHERE ApplicationId=@ApplicationId AND UserId=@OperatorUserId)
  INSERT security.ApplicationUsers(ApplicationId,UserId,IsActive,JoinedAt) VALUES(@ApplicationId,@OperatorUserId,1,SYSUTCDATETIME());
 IF NOT EXISTS(SELECT 1 FROM security.RoleScreens WITH(UPDLOCK,HOLDLOCK) WHERE RoleId=@RoleId AND ScreenId=@ScreenId)
  INSERT security.RoleScreens(RoleId,ScreenId,GrantedAt) VALUES(@RoleId,@ScreenId,SYSUTCDATETIME());
 IF NOT EXISTS(SELECT 1 FROM security.UserRoles WITH(UPDLOCK,HOLDLOCK) WHERE ApplicationId=@ApplicationId AND UserId=@OperatorUserId AND RoleId=@RoleId)
  INSERT security.UserRoles(ApplicationId,UserId,RoleId,AssignedAt) VALUES(@ApplicationId,@OperatorUserId,@RoleId,SYSUTCDATETIME());
 COMMIT TRANSACTION;
 SELECT N'ACCESO_APROVISIONADO_NO_EQUIVALE_LOGIN_VERIFICADO' Estado;
END TRY
BEGIN CATCH
 IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
 THROW;
END CATCH;
GO
