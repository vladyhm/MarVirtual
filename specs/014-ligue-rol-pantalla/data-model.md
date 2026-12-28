# Modelo de datos — SPEC 014

**Base del análisis:** documentos versionados de SPEC010–013 y metadatos de SQL DEV consultados en T002 el 2026-12-15.

## Entidades involucradas

| Objeto | Modelo documentado | Uso |
|---|---|---|
| `security.Roles` | `Id int`; `ApplicationId uniqueidentifier`; `Name nvarchar(100)`; `Description nvarchar(200)` nullable; no contiene estado activo/baja. Índices únicos por `(ApplicationId, Id)` y `(ApplicationId, Name)`. | Lectura y validación del Rol seleccionado; elegible si existe y la Aplicación está activa. |
| `security.Screens` | `Id int`; `ApplicationId uniqueidentifier`; `Code nvarchar(160)`, `Route nvarchar(400)`, `Title nvarchar(240)` nullable, `IsActive bit`. | Leer; elegir solo Pantallas activas de la Aplicación del Rol. |
| `security.Applications` | `Id uniqueidentifier`, `Code nvarchar(50)`, `Name nvarchar(100)`, `IsActive bit`. | Contexto compartido; debe estar activa al guardar. |
| `security.RoleScreens` | `RoleId int`, `ScreenId int`, `GrantedAt datetime2`; PK `(RoleId, ScreenId)`, FKs independientes a Roles/Screens. | Insertar exactamente una pareja nueva en Guardar; consultar presencia para estado/duplicado. |

## Invariantes propuestos

- `RoleId` y `ScreenId` deben existir y corresponder a las identidades del catálogo seleccionadas.
- `Roles.ApplicationId` debe ser igual a `Screens.ApplicationId`; la Aplicación debe continuar activa.
- La Pantalla debe continuar activa al Guardar. Para Rol, validar estado/baja si el modelo los ofrece; si no existe dicho campo, la elegibilidad se basa en la existencia del Rol y su Aplicación activa.
- La PK compuesta limita a una fila por pareja incluso bajo concurrencia; no añadir duplicado ni desvincular implícitamente.
- Una operación fallida no altera Rol, Pantalla, Aplicación ni asignaciones ajenas.
- El cambio de vínculo usa el patrón de acceso mediante Mantarraya → repositorio → SP parametrizado y transacción. Angular no conecta a SQL.
- No se modifica `RoleScreens` mediante borrados, soft-delete o flags de estado sin decisión y evidencia de que el modelo lo soporta.

## Verificación obligatoria antes de contrato final

T002 confirma que las FKs separadas no fuerzan igualdad de Aplicación; el servidor debe comparar `Roles.ApplicationId = Screens.ApplicationId` y validar Aplicación activa y Pantalla activa en `SAVE`. No hay campo de estado en Roles. El principal de preflight `marvirtual_dev` tiene permisos `SELECT` sobre Roles, Screens y Applications; `SELECT`/`INSERT` sobre RoleScreens; `CREATE PROCEDURE`, `ALTER` en esquema MARVIRTUAL y `EXECUTE` del esquema. Solo existe el SP de Company–Application, sin SP o ruta Role–Screen compatible. No se añade tabla auxiliar ni se modifica el esquema de catálogos.
