# Inventario local de Mantarraya/DEV — SPEC 003

**Fecha:** 2026-11-29 · `America/Mexico_City`.

> El PO fijó el ambiente en Angular/API/SQL locales. El preflight
> `000-preflight-dev.sql` pasó el 2026-11-29T18:27:36Z y confirmó
> `DB_NAME() = MarVirtualDb_Dev`. Sólo se leyeron metadatos; no hubo DDL ni
> lectura de filas de usuarios. La raíz/API no tienen Git metadata verificable.

| Objeto/contrato | Archivo/fuente local | Resultado |
|---|---|---|
| Auth routes | `API/Mantarraya.Auth.Api/Controllers/AuthController.cs` | POST `login`, `refresh`, `logout`; GET `my-screens`; no `login/google`. |
| DTO legacy | `AuthController.LoginRequest`, `RefreshRequest` | Login con UserName/Password/ApplicationCode; refresh/logout con RefreshToken/ApplicationCode. |
| Eligibility | `AuthController.Login`, helper `IsSessionUserActive`; columnas DEV `security.Users` | DEV contiene `IsActive`, `IsDeleted`, `IsBlocked`, `EmailActivated`, `SalesActivationStatus`; `Auth_GetUserWithRoles` está presente. Falta cotejar reglas efectivas del SP con Auth local para login/refresh. |
| Fuente de elegibilidad | `Auth_GetUserWithRoles.StoredProcedure.sql` y `Auth_GetUserWithRoles.Alter.StoredProcedure.sql` | Dos scripts locales difieren en DDL (`CREATE` vs `CREATE OR ALTER`); ambos devuelven flags/membership, mientras el controller aplica parte de la elegibilidad en C#. El SP runtime DEV no está confirmado. |
| User/app roles | Preflight DEV: `security.Users`, `ApplicationUsers`, `UserRoles`, `Roles` | `Users.Id uniqueidentifier`; `ApplicationUsers` tiene PK `(ApplicationId, UserId)` y `IsActive`; `UserRoles` está particionada por `ApplicationId`; roles/screens tienen FK por aplicación. |
| Operador inicial | Consulta DEV por cuenta designada por PO (solo lectura) | Una coincidencia; `IsActive=1`, `IsDeleted=0`, `IsBlocked=0`, `EmailActivated=1`, `SalesActivationStatus=1`. No se registra email ni `UserId` en evidencia; no hay membership Faro porque la aplicación falta. |
| Pantallas | DEV `security.Auth_GetUserScreens` (`@UserId uniqueidentifier`, `@ApplicationId uniqueidentifier`) | SP presente; interfaz local entrega `{userId, applicationId, screens}`. Validar DTO y autorización efectiva en API antes de integración. |
| Refresh SQL | DEV `Auth_GetRefreshToken`, `Auth_SaveRefreshToken`, `Auth_RevokeRefreshToken` | SP presentes; el hash es `varbinary(32)` y los contratos incluyen `ApplicationId`. Falta verificar elegibilidad/rotación efectiva. |
| App catalog | DEV `security.Applications`, `Auth_GetApplicationIdByCode` | El GUID designado por PO existe como `Id`; su fila activa tiene `Code=ELFARO`, `Name=ELFARO`. No crear fila duplicada. |
| Bootstrap Faro | DEV `ApplicationUsers`, `Roles`, `Screens`, `UserRoles`, `RoleScreens` | La cuenta elegible designada no tiene membership; ELFARO tiene cero roles y cero pantallas. No se asignaron permisos; PO debe aprobar role/screen y grant inicial. |
| External identities | Catálogo de metadatos DEV | No existe `security.UserExternalIdentities` ni tabla con columnas `UserId + Provider + ProviderSubject`; tampoco SP con nombres ExternalIdentity/GoogleInvite/GoogleChallenge/GoogleAuth. Puede prepararse la migración de tabla; invitación/challenge/SP requieren definición. |
| DB config | `API/Mantarraya.Auth.Api/Run-Dev.ps1`, `.secrets/Credenciales.env` | El lanzador local usa `127.0.0.1,11433` y `MarVirtualDb_Dev`; consulta `DB_NAME()` confirmada. La API Auth consume `ConnectionStrings:DefaultConnection`; no se guardaron credenciales en código. |
| API launch profile | `Properties/launchSettings.json` | Dev local: 5008 HTTP / 7126 HTTPS; no es URL de despliegue confirmada. |
| CORS | appsettings Development + Program.cs | `AllowedOrigins` vacío; local policy POST/OPTIONS + Content-Type; no basta para GIS/my-screens desde Angular. |
| Angular local | `MarVirtualWeb/README.md`, `.vscode/launch.json` | Origen local `http://localhost:4200`; host remoto de DEV desconocido. |
| Google client | `.secrets` metadata only | Client ID web presente; authorized origins incluyen localhost y localhost:4200. Client Secret no se mostró ni se usó; propiedad de ElFaroMV no demostrada. |
| Checkout version | `API/.git` / `git -C API` | Branch/HEAD `NO_DISPONIBLE`; el PO confirmó el checkout local `API/Mantarraya.Auth.Api/` como destino de desarrollo, sin publicar. |
