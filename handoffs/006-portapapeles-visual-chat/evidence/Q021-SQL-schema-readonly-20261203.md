# Q021 — esquema SQL leído antes de migración

**Fecha/zona:** 2026-12-03 · America/Mexico_City  
**Ejecutor:** Coordinator  
**Comando:** `Invoke-Q021Sql.ps1 -ScriptPath Q021-schema-readonly.sql` (SQL metadata only)  
**Destino/base/principal:** `127.0.0.1,11433` → `MarVirtualDb_Dev` / `marvirtual_dev`  
**Resultado:** PASS, solo `INFORMATION_SCHEMA.COLUMNS` y PK constraints; ningún DML/DDL ni valores de filas.

PK confirmadas: `GeneralCompanies.Id` UNIQUEIDENTIFIER; `Applications.Id` UNIQUEIDENTIFIER; `Screens.Id` INT; `Roles.Id` INT; `Users.Id` UNIQUEIDENTIFIER; `DeviceRegistrations.Id` INT. Las identidades de pantalla, rol y dispositivo se conservan como identity strings en `RagExplorerRow`; la API crea referencia opaca estructurada para el badge existente y no infiere entidad por texto.

Campos para el listado: Companies `Name, Code, IsActive`; Applications `Name, Code, IsActive`; Screens `Title, Code, Route, ApplicationId, IsActive`; Roles `Name, Description, ApplicationId` (sin campo `IsActive`); Users `Name, UserName, Email, IsActive, IsBlocked, IsDeleted`; DeviceRegistrations `UserId, Platform, IsActive, LastSeen, AppVersion`.

Elegibilidad acordada con el catálogo actual: compañía y aplicación activas; pantalla activa cuyo catálogo padre Application está activo; rol bajo Application activa (Roles no tiene IsActive); usuario activo, no bloqueado y no eliminado; dispositivo activo de usuario elegible. El SP no devuelve `PasswordHash`, `PasswordSalt`, `InstallationId` ni `PushToken`. No usa tablas de asociación para formar listados globales. Para Roles/Pantallas se incluye el ámbito de aplicación que evita confundir homónimos; en respuesta los códigos/IDs quedan estructurados según la presentación seleccionable existente.

La compañía `MarV02` / `TPRefacciones Refa` está activa y tiene cero relaciones activas `CompanyApplications` según `Q021-SQL-preflight-TPRefacciones.txt`. El catálogo general debe incluirla por lectura directa de `GeneralCompanies`.

Chequeo de objeto previo a migración: consulta `OBJECT_ID(N'MARVIRTUAL.Chat_ListEntities',N'P')` bajo `MarVirtualDb_Dev`/`marvirtual_dev` devolvió `NULL`. El nombre nuevo está libre en DEV al 2026-12-03; migración debe usar `CREATE PROCEDURE` y fallar si existe (sin `ALTER` o reemplazo automático).
