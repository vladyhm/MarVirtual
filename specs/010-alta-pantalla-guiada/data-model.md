# Modelo de datos — SPEC 010 Alta guiada de Pantallas

**Base:** DDL local inspeccionado; no se consultó SQL DEV.

## Aplicación

Entidad existente `security.Applications`, identificada por Id (uniqueidentifier), Name, Code e IsActive. Se referencia desde `security.Screens.ApplicationId`. El selector devuelve ID, nombre y código solo para opciones cuyo alcance valida el servidor.

## Pantalla

| Campo | Modelo inspeccionado | Regla SPEC010 |
|---|---|---|
| Id | int IDENTITY, PK | Lo genera la BD |
| ApplicationId | uniqueidentifier NOT NULL, FK a security.Applications.Id | ID seleccionado/autorizado, nunca nombre libre |
| Code | nvarchar(80) NOT NULL; único con ApplicationId por UQ_Screens_App_Code | Obligatorio, máximo 80, conflicto recuperable |
| Route | nvarchar(200) NOT NULL; IX_Screens_App_Route no es único | Obligatoria, máximo 200; no imponer unicidad |
| Title | nvarchar(120) NULL | Opcional, máximo 120 |
| IsActive | bit NOT NULL, default 1 | No enviar; conservar default BD |
| SortOrder | int NULL | Opcional; respetar nulabilidad/default actual |
| CreatedAt | datetime2(7) NOT NULL, default sysutcdatetime() | No enviar; conservar default BD |

## Operación temporal

El alta requiere identidad de conversación/revisión/operación idempotente. La revisión T006 confirmó que el almacenamiento durable existente está acoplado a Application/Company y no conserva `ResultScreenId`; `security.Screens` no relaciona request key/OperationId. La extensión aditiva `[MARVIRTUAL].[ScreenRegistrationOperations]` quedó aplicada en DEV con `OperationId`, `UserId uniqueidentifier`, `SessionApplicationId uniqueidentifier`, `CreationRequestId`, conversation/view, propuesta, paso/revisión, estado, expiración y `ResultScreenId`. El API deriva `UserId` y contexto de sesión de claims firmados; la policy valida `ELFARO` y `FARO_ADMIN`. Los siete SP parametrizados de T006 se procesaron con exit 0. TTL 24 h; `EXPIRED` se materializa idempotentemente al acceder después del límite. No se purgan terminales en esta versión para no liberar la clave idempotente; el crecimiento indefinido queda como riesgo. El rollback exacto permanece sin ejecutar. La ejecución no acredita aún pruebas funcionales de los SP ni del API; no hubo fixture/alta. Cancelar no elimina conversaciones previas ni modifica SP de SPEC009. Evidencia de aplicación: `handoffs/010-alta-pantalla-guiada/evidence/T006-apply-20261211.md`.

## Invariantes

- Cada Pantalla pertenece a una Aplicación existente.
- En una Aplicación, Code no se repite bajo constraint/colación actuales.
- Code puede repetirse en otra Aplicación.
- DDL inspeccionado no declara Route única.
- Crear Pantalla no crea RoleScreens ni grants.
- Confirmación repetida no genera segundo registro.

