# Contrato aprobado — Apertura, expiración y cancelación de conversación guiada v1

**Estado:** reglas aprobadas por el PO el 2026-12-09; alineación local de API/SP en curso.  
**Propósito:** abrir el contexto de un alta iniciada por «+» sin selección previa y cancelarlo de forma segura si la persona abandona.

## Apertura temporal desde «+»

`POST /api/RAG-MarVirtual/guided-conversation/v1/open`

Se llama solo cuando «+» inicia el alta y no existe conversación seleccionada. La sesión determina identidad y aplicación; el navegador no envía `conversationId`, `ownerUserId`, `applicationId`, comando ni prompt.

```json
{
  "flowKind": "APPLICATION_REGISTRATION",
  "creationRequestId": "guid"
}
```

`flowKind` admite los flujos guiados registrados por el servidor. En el alcance actual son `APPLICATION_REGISTRATION` y `COMPANY_REGISTRATION`; una entidad futura requiere registrar su handler server-side y aprobar su alcance antes de usarlo. El servidor selecciona el comando inicial correspondiente y, de forma transaccional, crea la conversación, persiste exactamente una vez el comando y la primera pregunta, inicializa el estado guiado y registra el marcador temporal `OPEN` con propietario, aplicación, flujo y `creationRequestId`. Toda la operación exige sesión válida y permiso CHAT. Un tipo no registrado se rechaza sin crear historial.

La respuesta de apertura incluye `conversationId`, `guidedFlowId`, `flowKind`, `state` (`OPEN`), `activeStep` (`NAME`), `revision`, IDs/textos saneados del comando inicial y la primera pregunta, y la vista inicial necesaria para que Angular muestre el panel lateral sin una llamada inicial adicional a `/view`. El avance se presenta en el panel; los mensajes aparecen únicamente en el chat.

`creationRequestId` es idempotente por propietario/aplicación/flujo: un reintento devuelve la misma conversación y su estado vigente, sin crear otra ni duplicar comando/pregunta. Esto aplica si el flujo avanzó o llegó a `EXPIRED`. Si no se pueden crear todos los elementos del contexto inicial, se revierte la operación completa. Una conversación ya seleccionada no usa este endpoint ni se marca como temporal.

Para `APPLICATION_REGISTRATION` y `COMPANY_REGISTRATION`, el marcador vence a las 24 horas UTC desde la apertura (`ExpiresAtUtc`). A partir de ese instante la operación pasa a `EXPIRED`; Capturar y Guardar se rechazan y no pueden confirmar el alta. Vencer conserva conversación, comando y mensajes, sin borrado automático. Para continuar, la persona inicia un alta nueva con un `creationRequestId` nuevo. El servidor aplica el mismo límite en ambos flujos, en cada lectura/mutación relevante, y materializa `EXPIRED` al detectar el vencimiento, sin requerir un job de borrado.

El comando escrito manualmente en el composer sigue el flujo normal de chat. En una conversación seleccionada, el alta se abre allí sin marcador temporal. El caso «+» sin selección es el único que activa la apertura temporal y la eliminación al cancelar.

## Garantías

1. La API deriva usuario y aplicación de la sesión; comprueba permiso CHAT en cada invocación.
2. La conversación debe tener un marcador transitorio emitido por servidor que asocia `conversationId`, dueño, aplicación, flujo (`APPLICATION_REGISTRATION` o `COMPANY_REGISTRATION`), petición de creación, `createdAtUtc`, `expiresAtUtc` y estado (`OPEN`, `EXPIRED`, `CANCELLED` o `COMMITTED`).
3. El servidor no acepta un `conversationId` arbitrario como prueba de propiedad temporal. Marcador, dueño y aplicación deben coincidir antes de leer, expirar o cancelar. Para ambos `flowKind`, Capturar/Guardar requieren `OPEN` y `now < ExpiresAtUtc`; al vencer, se materializa `EXPIRED` y no se permite confirmar.
4. Vencer no elimina conversación ni mensajes. Cancelar es una acción expresa distinta: para conversación temporal no confirmada (`OPEN` o `EXPIRED`) de Application o Company, elimina transaccionalmente solo esa conversación y sus mensajes, incluido el comando inicial. Para una conversación preseleccionada se descarta la propuesta y se conserva conversación/mensajes.
5. Si el flujo ya fue `COMMITTED`, el chat no se elimina como compensación. Si la marca falta o falla la verificación, se rechaza la limpieza y se conserva el historial.
6. Repetir la misma petición devuelve resultado final y no afecta otros chats. La UI restaura la selección y las listas previas luego de una confirmación de cancelación; si la operación falla, conserva el contexto e informa que no se eliminó.
7. Confirm/Cancel compiten mediante una transición atómica. El tombstone compartido conserva `OperationId UNIQUEIDENTIFIER NULL` para los handlers Application y Company. Si Cancel gana, Confirm puede responder `503 OPERATION_UNKNOWN`; `status` consulta el tombstone por el mismo `operationId`, propietario, aplicación y flujo, y devuelve terminal `CANCELLED` aunque el chat temporal y sus mensajes se hayan eliminado. La UI cierra el alta y restaura conversación/selección anteriores sin reintentar Guardar. Si Confirm ya ganó, Cancel devuelve `409 ALREADY_COMMITTED` y conserva el chat y la Aplicación confirmada.

## Operación conceptual

`POST /api/RAG-MarVirtual/guided-conversation/v1/cancel`

```json
{
  "conversationId": "guid",
  "cancelRequestId": "guid"
}
```

El servidor deriva propietario, aplicación, tipo de flujo y operación activa desde sesión/estado guiado; no confía en esos datos desde el navegador. Esta es la única operación pública de cancelar para todos los handlers guiados registrados; en el alcance actual la usan Application y Company. El coordinador común carga el handler del `flowKind`, descarta su propuesta activa y, si existe un marcador temporal `OPEN` o `EXPIRED` válido y no confirmado, elimina en la misma transacción esa conversación y todos sus mensajes, incluido el comando inicial. Si la conversación ya estaba seleccionada antes del alta, el handler cancela la propuesta y el coordinador conserva intactos conversación y mensajes.

Cada handler implementa el mismo contrato interno de ciclo de vida: reconstruir/validar su propuesta por conversación, cancelar su estado de negocio dentro de la transacción y devolver un resultado estable. El coordinador común conserva la validación de sesión/CHAT, propiedad, idempotencia y decisión de borrar o preservar el historial. Un flujo nuevo se registra detrás de este contrato; no necesita crear otra ruta pública ni relajar estas garantías.

## Resultado y errores

- Resultado idempotente: `CANCELLED_AND_DELETED` para chat temporal propio; `CANCELLED_PRESERVED` para conversación preexistente. Repetir `cancelRequestId` devuelve el resultado final sin volver a alterar historial. Si la confirmación de negocio ganó, devolver `409 ALREADY_COMMITTED`, preservar Aplicación y conversación.
- `status` puede devolver un snapshot terminal `CANCELLED` a partir del registro de ciclo de vida/cancelación incluso si la conversación temporal fue eliminada; no depende de que sobreviva una fila de View/Operation asociada solo al chat.
- El tombstone solo acredita el estado de la operación si coinciden `OperationId`, propietario, aplicación y flujo. Para un tombstone previo con `OperationId IS NULL`, un identificador distinto o no encontrado se usa el error genérico `404 FLOW_NOT_FOUND`; no se devuelve `CANCELLED`, no se distingue entre otra operación y recurso inexistente, y el cliente no repite Guardar.
- `401 INVALID_SESSION`, `403 CHAT_ACCESS_REQUIRED`, `404 FLOW_NOT_FOUND`, `409 FLOW_NOT_CURRENT` o `409 TEMPORARY_MARKER_INVALID` no eliminan chats.
- `422 UNSUPPORTED_FLOW` al abrir un tipo no registrado; no crea conversación ni estado parcial.
- `409 FLOW_EXPIRED` al intentar Capturar o Guardar una propuesta vencida; no altera catálogo ni historial. Continuar requiere un `creationRequestId` nuevo.
- Las respuestas no revelan si una conversación de otra persona existe.

## Dependencia de implementación

La transacción/procedimiento y la ubicación del marcador se determinan contra el esquema real en el preflight SQL DEV. El contrato exige crear marcador, conversación, comando inicial, primer prompt y estado de flujo en una operación transaccional idempotente; no se acepta un borrado genérico por ID ni un chat temporal sin marcador verificable.
