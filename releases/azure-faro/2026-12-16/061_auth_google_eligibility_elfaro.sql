-- Corrección 061 autorizada y aplicada en Azure MarVirtualDb el 2026-12-16.
-- Reejecución solo dentro de una entrega autorizada; no cambia permisos ni otras ramas.
IF DB_NAME()<>N'MarVirtualDb' THROW 52000,N'Destino requerido: MarVirtualDb.',1;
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

    -- La elegibilidad de ELFARO no depende de tablas de otros módulos.
    IF EXISTS (SELECT 1 FROM security.Applications WHERE Id=@ApplicationId AND Code=N'ELFARO' AND IsActive=1)
    BEGIN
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
          AND u.SalesActivationStatus=1;
        RETURN;
    END;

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
