# Modelo de datos — SPEC 011

## Entidad persistida: `security.Roles`

| Columna | Tipo/constraint local | Escritura de alta |
|---|---|---|
| `Id` | `int IDENTITY(1,1)`, PK | Solo devuelve SQL; no acepta valor cliente |
| `ApplicationId` | `uniqueidentifier NOT NULL`, FK `security.Applications(Id)` | ID opaco de selección autorizada; obligatorio |
| `Name` | `nvarchar(50) NOT NULL` | Obligatorio; único por aplicación |
| `Description` | `nvarchar(200) NULL` | Opcional; `NULL` al omitir |

Índice/constraint local: `UQ_Roles_App_Name(ApplicationId, Name)`. Su comportamiento real de comparación depende de la collation vigente y debe documentarse durante el preflight de implementación. La restricción compuesta se conserva como control final ante concurrencia; una consulta previa de disponibilidad no la reemplaza.

## Invariantes

- FK válida al momento de escribir; ApplicationId procede de selección por identidad, nunca de un nombre enviado libremente.
- Un fallo no deja una fila parcial. Una confirmación/repetición de la misma operación crea como máximo un Rol.
- No se escribe `security.RoleScreens`, `security.UserRoles` ni tabla de vínculos al crear Rol.
- No se agregan columnas, tablas, índices ni permisos en este borrador.

