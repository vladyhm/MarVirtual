# Contrato propuesto — `user-role-link/v1`

**Estado:** contrato técnico definido para implementación tras instrucción expresa del PO de iniciar SPEC015 (2026-12-16). La ruta es nueva dentro de Mantarraya compartida porque el inventario oficial no encontró una operación compatible. No se crea API paralela.

## Operaciones requeridas

| Acción | Propósito | Entrada lógica | Respuesta lógica |
|---|---|---|---|
| `POST /users/search` | Encontrar cuentas elegibles para seleccionar | `query` o `userId` | `items`: userId, name, userName y email; no devolver credenciales ni flags internos. |
| `POST /roles/search` | Encontrar Roles elegibles de todas las Aplicaciones activas autorizadas | `query` o `roleId` | `items`: RoleId, name, description, ApplicationId, código/nombre de Aplicación y conteo de pantallas activas. |
| `POST /status` | Resolver vínculo antes de Guardar/reintentar | `userId`, `roleId` | `applicationId`, código/nombre de Aplicación, conteo de pantallas activas; estado `ASSIGNED`, `MISSING` o `INTEGRITY_CONFLICT`; membresía `ACTIVE`, `MISSING` o `INACTIVE`. |
| `POST /save` | Conceder un Rol existente a Usuario existente | IDs seleccionados; la unicidad del modelo y el estado de pareja hacen idempotente la operación | HTTP 201 `CREATED` o HTTP 200 `ALREADY_ASSIGNED`; rechazo tipado si no elegible. |

## Reglas del contrato

- Las operaciones requieren autenticación y `RagMarVirtualAccessPolicy` en el servidor, sesión emitida para `ELFARO`, y autorización administrativa Faro. El mismo control rige búsqueda, estado y guardado.
- Los nombres son para búsqueda/presentación; persistencia y autorización usan IDs estructurados.
- Guardar deriva `ApplicationId` desde el Rol; el cliente no puede usar un ApplicationId distinto.
- Búsquedas y estado no filtran ni enumeran cuentas/Roles fuera del alcance que puede gestionar el actor.
- Guardar revalida Usuario, Rol, Aplicación, pantallas activas del Rol, membresía y autorización bajo una consistencia transaccional apropiada.
- Miembro faltante + UserRole se escriben atómicamente; membresía inactiva no se reactiva. UserRole existente responde como asignado sin duplicar.
- Si UserRole existe pero ApplicationUsers falta o está inactiva, no reparar automáticamente; devolver conflicto de integridad/estado sin escritura.
- No recibe ni expone contraseñas, token, hash, salt, CompanyId ni atributos ajenos al vínculo.
- Error HTTP distingue: `INVALID_SESSION`, `ENTITY_NOT_ELIGIBLE`, `MEMBERSHIP_INACTIVE`, `INTEGRITY_CONFLICT`, `OPERATION_UNKNOWN` e `PERSISTENCE_UNAVAILABLE`. No revelar detalles internos ni datos de cuentas no elegibles.

## Persistencia

La ruta invoca `MARVIRTUAL.UserRoleLink_v1` mediante parámetros. `SEARCH_USERS`, `SEARCH_ROLES` y `STATUS` son de lectura; `SAVE` ejecuta una transacción serializable, revalida cuenta/Rol/Aplicación/pantallas, crea `ApplicationUsers` solo cuando falta y luego inserta `UserRoles`. Una membresía inactiva se rechaza; un `UserRole` preexistente sin membresía activa produce conflicto sin reparación implícita. No se agregan tablas, columnas, índices ni bitácoras.

El SP `security.User_AssignRole` no satisface las reglas por sí solo. El runtime OpenAPI del túnel local no respondió en T001; el cotejo de ruta desplegada queda pendiente de T009, antes de la integración/smoke.
