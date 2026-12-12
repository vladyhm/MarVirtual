# T004 — permiso y alcance por ApplicationId, cotejo de solo lectura

**Fecha/zona:** 2026-12-10 · America/Mexico_City  
**Estado:** `BLOCKED / POLICY_NOT_FOUND`; no se cambió grant, API, SQL ni dato.

## Fuente

- `RagMarVirtualAccessPolicy` (`D:/Proyectos/API_dev/Mantarraya.Auth.Api/Services/RagMarVirtualAccessPolicy.cs`, SHA-256 `E97554B846158D48D89425267974A63491C4190CBC9E6F172BF69EBE0773767B`) exige usuario autenticado/no GUEST, un `applicationId` de sesión correspondiente a ELFARO, `applicationCode=ELFARO` y rol `FARO_ADMIN`. Es la política del conjunto RAG, no una policy de creación Screen; no lleva ni valida el ApplicationId objetivo de Screens.
- `MARVIRTUAL.Chat_AssertFaroAdmin` (`D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/002_RAGMarVirtual_ChatProcedures.sql:9–28`, SHA-256 `86990D6797830FCE6FCBA854533BF2DD687796724E77FE0756EDB181F9ECCE83`) requiere Application ELFARO activa, membresía activa y rol FARO_ADMIN, además de estado de usuario válido. Los procedimientos de chat lo invocan; no se encontró una operación Screen que lo use.
- `AuthController.GetMyScreens` (`D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/AuthController.cs:771–795`) deriva UserId y `applicationId` del JWT y solo lee pantallas propias de ese contexto. `AuthRepository.GetUserScreensAsync` pasa ambos valores a `security.Auth_GetUserScreens`. Ese SP filtra por `ApplicationUsers.ApplicationId`/`UserId`, roles y pantallas activas; es lectura y no un permiso de escritura.
- La búsqueda de API/SQL fuente no encontró una tabla/claim/capability de `ScreenCreate`/`CreateScreen`, un `security.Permissions`, un endpoint de alta Screen ni una ruta de consulta de estado para Screens. `application-registration/v1` administra Applications y no acredita autorización para Screens.

## Metadatos DEV permitidos

Se reutilizó el preflight SQL fresco PASS registrado en `preparation.md`; no se repitió. Una única llamada read-only por túnel existente y `DB-DEV` con `secret-reader.mjs` enumeró solo nombres de tablas, columnas seleccionadas y relaciones FK dentro de `security`; no leyó filas, asignaciones de usuario, nombres de usuarios ni valores de negocio. SQLCMD exit 0, sin error SQL.

Resultado saneado:

- Tablas relacionadas presentes: `security.Applications`, `ApplicationUsers`, `Roles`, `UserRoles`, `Screens`, `RoleScreens`.
- No apareció una tabla cuyo nombre incluya `Permission`.
- Columnas relevantes: `Applications(Id, Code, Name, IsActive)`; `ApplicationUsers(ApplicationId, UserId, IsActive)`; `Roles(Id, ApplicationId, Name)`; `UserRoles(ApplicationId, UserId, RoleId)`; `Screens(Id, ApplicationId, Code, IsActive, Route, SortOrder, Title)`; `RoleScreens(RoleId, ScreenId)`.
- Relaciones: ApplicationUsers→Applications; Roles→Applications; UserRoles→Applications/Roles; Screens→Applications; RoleScreens→Roles/Screens.

Esto acredita estructura de membresía/roles por aplicación y grants de visibilidad RoleScreens, pero no una capability para crear Screen. No se consultaron filas de Roles/UserRoles ni se infirió permiso por FARO_ADMIN o pertenencia a ApplicationUsers.

## Decisión mínima necesaria

Para definir una política nueva, Product/Coordinator debe fijar: (1) qué capability/rol concede **crear** Screen (por ejemplo, un permiso administrativo explícito; no asumir FARO_ADMIN); y (2) cómo se determina el conjunto de ApplicationId objetivo permitido para ese operador, incluso para IDs inexistentes/inactivos/fuera de alcance. La API debe derivar la identidad de sesión, validar ambos puntos en servidor por cada acción y volver a comprobarlos al confirmar. Esta evidencia no propone ni aplica grants concretos.

Hasta esa decisión y el contrato de proveedor, T004 sigue `BLOCKED`; autenticación A-CHAT no cambia ese estado. No se ejecutaron endpoints, tests, preflight nuevo, DML/DDL/EXEC, fixtures ni consultas a conversaciones.

## Hashes fuente adicionales

- `security.Roles.Table.sql`: `BB966AF487D3B35F8B8D792F500FFD83E5CAAF861C9646AD7F5D7D371C86D440`.
- `security.UserRoles.Table.sql`: `12127482D6B886C378EA61C124550A58A5A80814AE6000229F4E75AF07C66655`.
- `security.ApplicationUsers.Table.sql`: `B540A7EDF3132D0BBBA64C58677B8A5EDCBFF2D884D90FB361F6D9B0EC113DA6`.
- `security.Applications.Table.sql`: `491BF7E4E08EB7F3952B145EDB4FD2D76836AEB795C290A47895398C06AA8E0A`.
- `security.Auth_GetUserScreens.StoredProcedure.sql`: `5DDA736C89241D7B17AA6BEA85137DD044D1BC01D75B685139725AB594EABEB3`.
- `security.Screens.Table.sql`: `07E5D497CECA47C4D0DD7CC1631885B6C0541C4D588B3716E214D866A9FDB051`.
- `security.RoleScreens.Table.sql`: `ED88042A176590E5E25F7F6B1D06E1077990E1301EB842E59DFFDC59017FD090`.
