# Contrato API — `role-registration/v1`

**Estado:** implementado y publicado en DEV para SPEC011; ejecución focal T015 PASS Development. QA L3 independiente sigue pendiente.  
**Proveedor:** API compartida Mantarraya, bajo `api/RAG-MarVirtual/role-registration/v1`.  
**Consumidor:** cliente Angular Faro. Angular no accede a SQL.

## Propósito y límites

Crear un registro de `security.Roles` en una Aplicación seleccionada. La creación no asigna `RoleScreens`, `UserRoles`, `ApplicationUsers` ni permisos. La operación exige sesión administrativa Faro y vuelve a validar en servidor `FARO_ADMIN`, contexto `ELFARO` y Aplicación activa al confirmar.

## Operaciones

Todas son `POST`, requieren autenticación por la policy Faro existente, rechazan query string y aceptan únicamente el DTO declarado. No reciben `actorId`, `roleName` de autorización ni otros campos de seguridad del cliente.

| Ruta | Request lógico | Respuesta / efecto |
|---|---|---|
| `/open` | `ConversationId`, `ViewId`, `CreationRequestId` | Abre/reutiliza una operación temporal idempotente; devuelve `OperationId`, `Revision`, `CurrentStep`, estado y expiración. No crea Role. |
| `/view` | `ConversationId`, `ViewId`, `OperationId` | Snapshot íntegro de la operación propia. No cambia estado. |
| `/capture` | Correladores, `Revision`, `Field`, `Value` | Acepta `APPLICATION`, `NAME` o `DESCRIPTION` solo en orden; valida y devuelve snapshot. No crea Role. |
| `/confirm` | Correladores y `Revision` | Valida sesión, permiso, ApplicationId activo y valores; crea exactamente un Role y devuelve `COMMITTED`, `ResultRoleId` y revisión terminal. Repetir misma operación devuelve el mismo resultado, sin duplicar. |
| `/status` | `OperationId` | Recupera estado y resultado de la misma operación tras timeout o respuesta perdida. No crea una operación nueva. |
| `/cancel` | Correladores y `Revision` | Cancela una operación propia no confirmada; si ya está `COMMITTED`, devuelve su estado terminal sin revertir el Role. |

`ConversationId`/`ViewId` pueden omitirse solo si el patrón vigente de API no los requiere; antes de implementación Developer debe conservar el contrato de ownership equivalente al recurso de captura existente y documentar cualquier desviación necesaria. Las respuestas nunca exponen el body sensible completo.

## Persistencia

- Confirmar crea `security.Roles(ApplicationId, Name, Description)` mediante `MARVIRTUAL.Chat_RoleRegistration` y retorna el `Id` generado.
- El estado idempotente se persiste en `MARVIRTUAL.RoleRegistrationOperations`, aislado del catálogo y de las asignaciones. El delta aditivo a SQL DEV y su rollback fueron autorizados expresamente por PO el 2026-12-12.
- No se agrega índice ni constraint al modelo `security.Roles`; se usa FK y `UQ_Roles_App_Name(ApplicationId, Name)` existentes.
- Conflicto de unicidad devuelve `409 ROLE_ALREADY_EXISTS` con campo `Name`, conserva el borrador y no crea fila.
- Error de campo devuelve `400` con `FIELD_REQUIRED` o `FIELD_TOO_LONG`; sesión ausente `401`; permiso `403`; Aplicación no elegible `404` genérico; conflicto de operación/revisión `409`; indisponibilidad `503` sin mensaje SQL ni secretos.
- Restricción SQL es la autoridad para carreras. No usar `SELECT` previo como única defensa.

## Validaciones

- `ApplicationId`: GUID no vacío, seleccionado por identidad; validar existencia, activo y alcance en `/confirm`.
- `Name`: requerido, 1–50 unidades según semántica SQL/collation observada; no cambiar casing ni acentos fuera de política vigente.
- `Description`: opcional/nula, máximo 200; omisión persiste `NULL`.
- Cliente no puede asignar `Id`, activar el Rol ni indicar destinatarios/permisos.

## Concurrencia y recuperación

- `CreationRequestId` hace idempotente `/open`; `OperationId` + `Revision` protegen orden, confirmación y replay.
- Ante respuesta perdida de `/capture` se consulta `/view`; ante `/confirm`, `/status` de la misma operación. No se reenvía escritura a ciegas.
- El mismo `confirm` repetido devuelve el resultado comprometido original; las carreras entre operaciones distintas quedan protegidas por la unique constraint.
- Cada intento guarda recibo saneado con etapa, códigos y correlación completa en evidencia restringida. Máximo dos intentos por escenario, y el segundo solo con una señal diagnóstica distinta y repetición segura.

## Implementación esperada

Crear un controller/repository/contracts nuevos para `RoleRegistration` en la API compartida existente, reutilizar policy Faro y patrones de captura temporal compatibles, y persistir por parámetro/procedimiento. No reutilizar `User_AssignRole`: asigna un Role existente y no crea el catálogo. No crear API paralela ni modificar el modelo de seguridad salvo el insert confirmado en `security.Roles`.

