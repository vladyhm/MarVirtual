# Contrato propuesto — Liga Rol–Pantalla v1

**Estado:** contrato B1 cerrado tras T001–T005; implementación autorizada por A-014-01.
**Proveedor:** API compartida Mantarraya, bajo `RAG-MarVirtual`; Angular no conecta a SQL.

## Autenticación y autorización

Bearer de la sesión Faro vigente y policy administrativa existente. El servidor verifica actor, contexto `ELFARO`, `FARO_ADMIN` y permiso aplicable a ambos catálogos al consultar y guardar. No se acepta actor o permiso declarado por el cliente.

## Rutas propuestas

Base: `/api/RAG-MarVirtual/role-screen-link/v1` (T001: no existe ruta compatible en OpenAPI DEV ni en el código activo; se agrega a la API Mantarraya compartida).

| Método/ruta | Cuerpo lógico | Propósito |
|---|---|---|
| `POST /roles/search` | `{ "query": "...", "screenId": 123 }` (`screenId` opcional; entero positivo) | Devolver Roles de Aplicaciones activas; con `screenId`, validar que la Pantalla existe y está activa y restringir Roles a su Aplicación. |
| `POST /screens/search` | `{ "query": "...", "roleId": 123 }` (`roleId` opcional; entero positivo) | Devolver Pantallas activas de Aplicaciones activas; con `roleId`, validar el Rol y restringir Pantallas a su Aplicación. |
| `POST /status` | `{ "roleId": 123, "screenId": 456 }` | Leer `MISSING` o `LINKED`; no muta. |
| `POST /save` | `{ "roleId": 123, "screenId": 456 }` | Revalidar y agregar la relación. |

Las búsquedas aceptan texto no vacío de hasta 200 caracteres, devuelven como máximo 50 coincidencias y requieren selección inequívoca por ID. DTOs rechazan campos extra, IDs no positivos y parámetros en URL. Las opciones devuelven identidad, nombre/código y contexto de Aplicación; no se resuelve una entidad persistente a partir de texto libre. No hay selector REST reutilizable (T003).

Autorización verificada en código: `RagMarVirtualAccessPolicy` exige sesión autenticada, contexto de Aplicación `ELFARO`, rol `FARO_ADMIN` y excluye `GUEST`; el controlador además valida `sub` GUID y `applicationCode=ELFARO`, siguiendo el endpoint existente de compañía-aplicación. Esta policy permite al Faro Admin administrar los catálogos de Aplicaciones; no se reciben permisos ni contexto de Aplicación confiados al cliente.

## Resultado de Guardar

- `201 Created`, `CREATED`: la pareja fue insertada y confirmada.
- `200 OK`, `ALREADY_LINKED`: el par ya existía, incluso si otra solicitud concurrente lo insertó; no se duplica.
- `POST /status` retorna `MISSING` o `LINKED` para extremos actualmente elegibles.
- `400 INVALID_REQUEST`; `401 INVALID_SESSION`; `403 FORBIDDEN`; `404 ENTITY_NOT_ELIGIBLE` para IDs inexistentes, Aplicación inactiva, Pantalla inactiva o Aplicaciones distintas; `503 PERSISTENCE_UNAVAILABLE`/`OPERATION_UNKNOWN` saneado.
- T002 confirmó que `security.Roles` no tiene columna de estado/baja; se exige que el Rol exista y que su Aplicación esté activa. `security.Screens.IsActive=1` y `security.Applications.IsActive=1` son obligatorios.

## Idempotencia y persistencia

T002 confirmó `RoleId int`, `ScreenId int`, `GrantedAt datetime2`, PK `(RoleId, ScreenId)` y FKs independientes a Roles/Screens. Las FKs no garantizan igualdad de `ApplicationId`; el SP `MARVIRTUAL.RoleScreenLink_v1` debe hacer la validación server-side. No se altera tabla ni se agrega índice. `SAVE` usa transacción serializable y bloqueos de pareja para insertar exactamente una fila; la PK compuesta es defensa final contra concurrencia. `/status` consulta la pareja después de una respuesta incierta. No se agrega tabla temporal.

La escritura no altera otras relaciones ni datos de Rol/Pantalla. No existe `/delete` en este alcance. No devolver detalles SQL o información de catálogos fuera del alcance autorizado.
