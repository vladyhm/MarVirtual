# Modelo de datos — SPEC 015

## Relaciones existentes

```text
security.Users (1) ── (N) security.ApplicationUsers (N) ── (1) security.Applications
       │
       └── (N) security.UserRoles (N) ── (1) security.Roles (N) ── (1) security.Applications
                                                   │
                                                   └── (N) security.RoleScreens (N) ── (1) security.Screens
```

La pertenencia de un rol a una Aplicación se define en `Roles.ApplicationId`. Una pantalla elegible pertenece a la misma Aplicación del rol y está activa. El administrador debe poder gestionar esa asignación según la policy Faro.

## Campos y restricciones relevantes observados en DDL

| Tabla | Columnas relevantes | Claves/reglas relevantes |
|---|---|---|
| `security.Users` | `Id`, `UserName`, `Email`, `IsActive`, `IsBlocked`, `IsDeleted`, `EmailActivated`, `SalesActivationStatus` | Identidad global existente. No modificar en este flujo. |
| `security.Applications` | `Id`, `Code`, `Name`, `IsActive` | La Aplicación del vínculo procede del Rol y debe seguir activa. |
| `security.ApplicationUsers` | `ApplicationId`, `UserId`, `IsActive`, `JoinedAt` | PK `(ApplicationId, UserId)`; FKs a Aplicación y Usuario. |
| `security.Roles` | `Id`, `ApplicationId`, `Name`, `Description` | `Id` identity; unique `(ApplicationId, Name)`; no tiene bandera propia de activo observada. |
| `security.UserRoles` | `ApplicationId`, `UserId`, `RoleId`, `AssignedAt` | PK `(ApplicationId, UserId, RoleId)`; FK a Usuario y FK compuesto `(ApplicationId, RoleId)` a Rol. |
| `security.RoleScreens` | `RoleId`, `ScreenId` | Relación rol/pantalla existente; elegibilidad exige al menos una pantalla activa de esa Aplicación. |

El DDL inspeccionado no muestra FK desde `UserRoles` a `ApplicationUsers`; la API debe garantizar la membresía activa y consistente antes de conceder el rol. Los nombres/tipos deben revalidarse con preflight autenticado T001 antes de SQL/API dependiente.

## Persistencia al Guardar

1. Revalidar identidad autenticada y autorización en servidor.
2. Cargar por IDs el usuario, rol, aplicación y pantallas; validar elegibilidad y pertenencia.
3. Inspeccionar `ApplicationUsers` para `(ApplicationId, UserId)`.
4. Si existe inactiva, rechazar sin cambio. Si activa, conservar sin modificar `JoinedAt` ni otros campos.
5. En transacción: insertar la membresía activa solo si falta y después insertar `UserRoles` solo si no existe. La unicidad existente resuelve concurrencia y toda falla revierte cualquier inserción hecha por esta operación.
6. Si `UserRoles` ya existe, devolver estado asignado sin duplicar ni crear efectos secundarios.

Si el estado previo contiene `UserRoles` sin membresía correspondiente activa, no se asume que sea un estado válido ni se repara automáticamente; se informa conflicto y no se escribe. Esta regla evita conceder acceso como efecto secundario de una consulta repetida.

No se agrega tabla, columna, índice ni bitácora administrativa. El nivel de aislamiento, orden de locks, tratamiento de conflictos y shape HTTP final se especifican en contrato/T001 sin debilitar atomicidad ni exponer detalles internos.
