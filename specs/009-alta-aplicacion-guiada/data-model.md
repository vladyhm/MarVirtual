# Modelo de datos — SPEC 009

## Catálogo persistente existente

`security.Applications` permanece con su definición actual. No se planea alterar columnas ni constraints.

| Campo | Tipo/constraint | Solicitud | Estado inicial |
|---|---|---|---|
| `Id` | `uniqueidentifier NOT NULL`, PK, default `newsequentialid()` | No | Generado por DB |
| `Code` | `nvarchar(50) NOT NULL`, único | Sí, obligatorio | Valor confirmado por la persona |
| `Name` | `nvarchar(100) NOT NULL`, sin unicidad documentada | Sí, obligatorio | Valor confirmado por la persona |
| `IsActive` | `bit NOT NULL`, default `1` | No | Activa |
| `CreatedAt` | `datetime2(7) NOT NULL`, default `sysutcdatetime()` | No | UTC de creación |

Durante captura se valida requerido, formato y longitud, y se conserva la propuesta sin consultar duplicados. El resumen aparece antes de comprobar duplicidad. Al Guardar, la unicidad efectiva de Code la decide el índice SQL bajo su collation vigente en la operación final atómica. Name no tiene unicidad documentada. La aplicación conserva exactamente los valores válidos, no trunca ni normaliza silenciosamente.

## Estado transitorio de registro

El Plan prevé almacenamiento técnico transitorio, análogo al patrón `Operations`/`Views` del flujo guiado existente y separado de la tabla de Aplicaciones. El diseño de implementación debe definir una entidad de operaciones y, si el contrato lo requiere, una entidad de vistas/versiones. Como mínimo la operación conserva:

| Atributo conceptual | Descripción |
|---|---|
| `operationId` | GUID estable para idempotencia y consulta de resultado de Guardar. |
| `conversationId`, `ownerUserId`, `applicationId` | Alcance del contexto y aislamiento por sesión/usuario/aplicación. |
| `name`, `code` | Datos aceptados; Code `nvarchar(50)`, Name `nvarchar(100)`. |
| `state`, `revision` | Estado explícito/transición y versión para evitar capturas obsoletas. |
| `expiresAtUtc` | Expiración de propuesta abierta para recuperación y limpieza técnica. |
| `resultApplicationId` | Referencia al resultado confirmado para reintentos, nullable hasta `COMMITTED`. |

La retención mínima, expiración, concurrencia y tratamiento de resultados confirmados se fijan en el diseño del SP y migración reversible; no se usa para auditoría administrativa.

## Propuesta de alta

| Atributo | Descripción |
|---|---|
| `operationId` | GUID estable para correlación/idempotencia del Guardar y la recuperación ante timeout; se conserva en la entidad transitoria anterior. |
| `conversationId` | Conversación del flujo autenticada contra la identidad y aplicación de sesión. |
| `name` | Campo capturado, máximo 100 unidades UTF-16. |
| `code` | Campo capturado, máximo 50 unidades UTF-16. |
| `state` | `CAPTURING`, `READY`, `COMMITTING`, `COMMITTED`, `REJECTED`, `CANCELLED`, `EXPIRED`; estados/transiciones finales se validan al implementar contrato. |
| `revision` | Versión creciente para descartar capturas/respuestas obsoletas o concurrentes. |

La propuesta no es una fila de Aplicaciones. Un SP de confirmación inserta en la tabla existente y devuelve ID/valores finales de forma no sensible. Un `operationId` confirmado se resuelve al mismo resultado en solicitudes repetidas; un rechazo por Code duplicado no borra Name/Code capturados.

## Conversación temporal de alta

La conversación temporal es una conversación normal únicamente durante el ciclo de alta; la marca sirve para una cancelación restringida, no para conceder permiso.

El servidor crea chat, comando inicial, primera pregunta, estado inicial y marcador temporal como una unidad idempotente al accionar «+» sin conversación seleccionada. Una solicitud manual escrita en el composer conserva el comportamiento normal de chat y no adquiere marcador temporal; cancelarla conserva su historial.

| Atributo conceptual | Propósito |
|---|---|
| `conversationId` | Referencia exacta de la conversación creada por «+». |
| `ownerUserId`, `applicationId` | Verificación de sesión/propiedad y aislamiento entre aplicaciones. |
| `guidedFlowKind` | Tipo registrado por el servidor. En SPEC009: `APPLICATION_REGISTRATION` o `COMPANY_REGISTRATION`; tipos no registrados se rechazan. |
| `creationRequestId` | Evitar conversaciones duplicadas si se reintenta crear el contexto. |
| `state` | `OPEN`, `CANCELLED`, `COMMITTED` o `EXPIRED` para `APPLICATION_REGISTRATION` y `COMPANY_REGISTRATION`; Cancelar explícito admite `OPEN`/`EXPIRED` no confirmado. |
| `createdAtUtc`, `expiresAtUtc` | Apertura UTC y vencimiento exacto a las 24 horas para Application y Company; pasa a `EXPIRED`, sin borrar conversación ni mensajes. |

Para ambos `flowKind`, el marcador, conversación, comando, primera pregunta y estado inicial se crean en la misma operación idempotente; su respuesta permite pintar directamente el panel. Reintentar `creationRequestId` devuelve la conversación y estado vigentes. En cada operación relevante, si `now >= expiresAtUtc`, el servidor materializa `EXPIRED`; Capturar/Guardar no aceptan ese estado. Vencer no borra historial. La cancelación explícita exige permiso CHAT vigente, identidad/app coincidentes y ausencia de alta confirmada; acepta marcador `OPEN` o `EXPIRED` y borra exclusivamente la conversación temporal y sus mensajes por la relación en cascada verificada. La operación es idempotente. La conversación seleccionada antes del flujo, otros historiales y chats ordinarios quedan fuera de la operación. Si el marcador no se valida, no se intenta borrado alternativo.

## Tombstone compartido de cancelación — Q7

`GuidedConversationCancellations` conserva el resultado terminal para Application y Company aun después de eliminar View/Operation y la conversación temporal. Se amplía de forma aditiva con `OperationId UNIQUEIDENTIFIER NULL`.

| Clave/atributo | Regla |
|---|---|
| `OperationId` | Identificador exacto de la operación de Guardar activa al cancelar. Se captura dentro de la misma transacción que guarda el tombstone y borra el flujo. Puede ser NULL en filas anteriores a la migración; no se hace backfill ni se infiere un valor. |
| Consulta STATUS | Resolver `CANCELLED` solo si coinciden `OperationId`, propietario, aplicación y `guidedFlowKind`. Aplicar idéntica semántica a `APPLICATION_REGISTRATION` y `COMPANY_REGISTRATION`. |
| Clave NULL/incorrecta/no encontrada | Responder `404 FLOW_NOT_FOUND` genérico para no revelar la existencia/estado de otra operación. No devolver `CANCELLED`; el cliente conserva el resultado como no resuelto y no reintenta Guardar. |

El índice, si hace falta para el patrón de consulta, se determina mediante revisión del esquema real y se incorpora a la migración reversible; no se agregan otras columnas ni se hace backfill.

## Relaciones y límites

- Una propuesta de alta pertenece a una identidad de sesión, aplicación y conversación.
- Una conversación temporal tiene un propietario y una sola clase de flujo.
- `ChatMessages` depende de `ChatConversations` según la relación de cascada actual; verificarla en SQL DEV antes de modificar.
- No existe relación nueva entre usuarios y compañías generales.
- No agregar bitácora de cambios administrativos.
