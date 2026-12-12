# Propuesta de contrato — Screen Registration v1 (SPEC010)

**Estado:** contrato aprobado para SPEC010. T004 define `FARO_ADMIN` en `ELFARO` y Aplicaciones activas globales; la policy del endpoint nuevo requiere prueba runtime. El PO autorizó y Development aplicó en DEV la persistencia T006 con los hashes exactos; la aplicación de DDL/SP no acredita comportamiento funcional. No autoriza grants ni cambios a SP de SPEC009.

**Base:** `/api/RAG-MarVirtual/screen-registration/v1/`

## Operaciones

| Método/ruta | Uso | Efecto en catálogo |
|---|---|---|
| `POST /open` | Abre/recupera el estado temporal Screen con `creationRequestId` idempotente; devuelve `conversationId`, `viewId`, `operationId`, revisión, primer paso y prompt | Ningún insert en `security.Screens` |
| `POST /view` | Lee estado de la operación temporal propia | Ningún insert |
| `POST /capture` | Acepta el paso activo o corrige un dato desde el resumen (ApplicationId, Code, Route, Title u Orden); servidor valida paso/campo, largo y revisión | Ningún insert |
| `POST /confirm` | Confirma propuesta revisada con `operationId` estable; revalida permiso, alcance y Application activa; transacción inserta una fila en `security.Screens` | Única operación que puede insertar Screen; nunca inserta `RoleScreens` |
| `POST /status` | Resuelve la misma operación tras respuesta incierta | Lectura de resultado; solo responde `COMMITTED` si prueba el registro correlacionado |
| `POST /cancel` | Descarta estado temporal propio antes de Confirm y restaura el chat | No crea ni borra Screen/conversaciones previas |

El selector permanece en `POST /api/RAG-MarVirtual/application-selector/v1/search`. Las respuestas capturadas nunca se mandan al buscador general.

## Identidad y cuerpos conceptuales

`open`:

```json
{ "creationRequestId": "guid" }
```

`capture`:

```json
{ "conversationId": "guid", "viewId": "guid", "operationId": "guid", "revision": 1, "field": "APPLICATION|CODE|ROUTE|TITLE|SORT_ORDER|SKIP_TITLE|SKIP_SORT_ORDER", "value": "texto o ApplicationId seleccionado; null al omitir opcionales" }
```

`capture` identifica el dato mediante `field`. Los campos obligatorios son `APPLICATION`, `CODE` y `ROUTE`; `TITLE` y `SORT_ORDER` son opcionales. Para omitirlos se envía `SKIP_TITLE` o `SKIP_SORT_ORDER` con `value: null`, avanzando el paso sin guardar valor. La revisión debe coincidir con el snapshot actual.

Cuando `CurrentStep=REVIEW`, `capture` también acepta esos mismos campos para corregir el resumen; valida el dato, conserva los demás valores y permanece en `REVIEW` con `Revision` incrementada. `APPLICATION` recibe el GUID del selector y se valida de nuevo como activa. Omitir opcionales desde REVIEW conserva `NULL`. Confirmar requiere la revisión más reciente, de modo que una corrección concurrente invalida una confirmación con revisión vieja.

`confirm`:

```json
{ "conversationId": "guid", "viewId": "guid", "operationId": "guid", "revision": 4 }
```

El servidor inicia `revision` en 1 e incrementa tras cada captura/corrección aceptada. Usa la propuesta ya aceptada, no confía en campos repetidos por el cliente y no permite saltar etapas. La identidad de usuario proviene de la sesión. `ApplicationId` se conserva como GUID seleccionado, no como texto de chat.

## Reglas de resultado

- `open`, `view`, `capture` y resumen no insertan; la alerta sigue azul. Solo una confirmación servidor persistida vuelve verde la alerta.
- `confirm` es idempotente por propietario/operación/tipo de flujo y devuelve el mismo `ScreenId`/resultado en replay. Code duplicado en la misma Application devuelve `409 CODE_ALREADY_EXISTS`, preserva la propuesta y no inserta; misma Code en otra Application se decide por la constraint vigente.
- `status` devuelve los estados persistidos `PENDING`, `COMMITTED`, `CANCELLED` o `EXPIRED`. Si no encuentra una operación accesible bajo el propietario y contexto de sesión autenticados, responde `NOT_FOUND` sin revelar si existe una operación ajena. `UNKNOWN` es un estado local del cliente cuando una falla de transporte/servidor impide resolver el resultado; no es una respuesta de negocio emitida por SQL/API ni prueba cancelación. `CANCELLED` solo es válido si se demuestra el tombstone exacto; nunca se infiere por timeout. `EXPIRED` se materializa idempotentemente al primer acceso posterior al límite.
- Validación por campo devuelve error tipado y preserva Application/valores previos. Aplicación inexistente o inactiva no filtra datos y deja cero filas; cualquier actor sin `FARO_ADMIN` es rechazado.
- `cancel` repetido mantiene resultado terminal; cancela solo temporal propia y conserva conversaciones preexistentes.
- El insert omite `IsActive` y `CreatedAt`, usa defaults existentes, y escribe únicamente `security.Screens`.

## Gate de idempotencia/persistencia

La tabla `security.Screens` no contiene `operationId`; su unique `(ApplicationId, Code)` evita códigos repetidos, pero por sí sola no demuestra replay de la misma operación ni resolución segura de respuesta perdida. La extensión `MARVIRTUAL.ScreenRegistrationOperations` se aplicó en DEV con persistencia de request key/OperationId, actor, contexto de sesión, aplicación destino, estado y `ResultScreenId`. El modelo usa GUID de `sub` y `applicationId`; el código `ELFARO` se valida junto con la policy en API. La retención es permanente para COMMITTED/CANCELLED/EXPIRED en esta SPEC, sin purga, para no liberar la clave idempotente; el crecimiento indefinido queda como riesgo operativo. Los scripts T006 terminaron exit 0 y el rollback no se ejecutó; esto no acredita todavía replay, atomicidad, idempotencia funcional o autorización runtime. No asumir que los SP/T034 de SPEC009 acreditan este contrato ni modificarlos. Evidencia de aplicación: `handoffs/010-alta-pantalla-guiada/evidence/T006-apply-20261211.md`.
