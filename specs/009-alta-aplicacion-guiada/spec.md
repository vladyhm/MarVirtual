# Feature Specification: Alta guiada de Aplicaciones en Faro

**Feature Branch**: `009-alta-aplicacion-guiada`

**Created**: 2026-12-09

**Status**: Approved for Development — aprobación expresa del PO en este chat, 2026-12-09

**Input**: Instrucción del Product Owner en este chat: capturar Aplicaciones en pasos guiados, con el mismo flujo de alta de Compañías; pedir nombre y código; cancelar o recuperarse de errores sin perder contexto; mostrar la línea de vida en el panel lateral.

**Nivel de riesgo propuesto**: L3, porque el alta modifica el catálogo persistente de Aplicaciones, que participa en autenticación y autorización.

## Clarifications

### Session 2026-12-09

- Q: ¿Qué autorización debe habilitar crear Aplicaciones? → A: Reutilizar el permiso vigente de CHAT. Toda persona que tenga acceso al CHAT puede realizar las acciones disponibles en él, incluido el alta de Aplicaciones; el servidor valida el permiso en cada operación.
- Q: ¿Qué reglas deben aplicarse a Nombre y Código y con qué estado inicial se registra una Aplicación? → A: Usar las reglas y los valores predeterminados reales de `security.Applications`; capturar solo Nombre y Código. El DDL confirma Name requerido hasta 100 unidades UTF-16, Code requerido hasta 50 y único, `IsActive=1` por default, y defaults para `Id` y `CreatedAt`; no documenta unicidad de Name.
- Q: Si «+» inicia el alta sin una conversación seleccionada y la persona después cancela, ¿debemos conservar la conversación nueva y el comando inicial en el historial? → A: Eliminar la conversación nueva creada para iniciar el alta y su comando inicial al cancelar; restaurar los historiales y la selección previos.
- Q: ¿Debe aplicarse esa cancelación también al alta de Compañías para que ambos flujos sean iguales? → A: Sí. Compañías también elimina la conversación nueva y el comando inicial al cancelar; solo se elimina la conversación creada por «+» para ese alta y se restauran los historiales previos.
- Q: ¿Cuándo se valida si el Código de Aplicación ya existe? → A: Durante la captura se validan formato/longitud y se conserva la propuesta sin consultar duplicados; el resumen se muestra antes. Guardar valida atómicamente Code contra `security.Applications`; un duplicado devuelve `409` asociado al campo y conserva el borrador. Name no tiene unicidad documentada y no se agrega esa regla.
- Q: ¿Qué devuelve `/open`, cómo se reintenta y qué ocurre al vencer a las 24 horas? → A: `/open` devuelve el estado inicial completo para que Angular pinte el panel; repetir `creationRequestId` devuelve la misma conversación y estado vigente, sin duplicar el comando. Aplicaciones y Compañías vencen a las 24 horas: pasan a `EXPIRED`, no admiten Capturar ni Guardar y conservan conversación e historial; continuar exige una apertura nueva. La expiración no borra historial. Cancelar es una acción expresa distinta: borra solo la conversación temporal creada por «+» sin selección y sus mensajes, restaurando historiales/selección previos. Ambos flujos usan las mismas reglas.

## User Scenarios & Testing

### User Story 1 — Capturar Aplicaciones en pasos guiados (Priority: P1)

Una persona autorizada inicia el alta de una Aplicación desde «+» de Aplicaciones o mediante el comando, captura primero el nombre y luego el código, revisa el resumen y guarda.

**Why this priority**: permite incorporar una aplicación al catálogo mediante un flujo explícito y reduce el riesgo de interpretar las respuestas como consultas.

**Independent Test**: con una aplicación de prueba aislada, completar el flujo y comprobar que el resumen conserva nombre y código, que no se registra nada antes de Guardar y que después de la confirmación del servidor existe exactamente un registro con esos valores.

**Acceptance Scenarios**:

1. **Given** el chat normal, **When** la persona pulsa «+» de Aplicaciones con el composer vacío o envía el comando «Dar de alta una aplicación», **Then** Faro inicia el flujo una sola vez sin ejecutar una búsqueda. Si hay un borrador en el composer, lo conserva, avisa y no inicia el alta.
2. **Given** el flujo abierto y el paso Nombre activo, **When** la persona responde, **Then** Faro consume esa respuesta como nombre de la Aplicación aunque parezca una consulta y después pregunta el código.
3. **Given** el paso Código activo, **When** la persona responde, **Then** Faro consume esa respuesta como código, no la envía a búsqueda y presenta el resumen cuando ambos datos sean válidos.
4. **Given** un nombre o código vacío o inválido, **When** la persona lo envía, **Then** ese paso permanece activo, Faro explica qué debe corregirse y conserva el otro dato aceptado.
5. **Given** el resumen válido, **When** la persona elige Guardar, **Then** el alta se confirma solo tras una respuesta satisfactoria del servidor y se registra una sola Aplicación.
6. **Given** Nombre y Código pasan formato y longitud, aunque el Código ya exista, **When** se completan los pasos, **Then** Faro muestra el resumen sin consultar duplicados durante la captura. Al pulsar Guardar, el servidor verifica atómicamente el Código único; si está duplicado responde `409` con error en Código, no crea fila y conserva la propuesta para corregirla y volver a guardar.

### User Story 2 — Cancelar o recuperarse de un error sin perder contexto (Priority: P1)

La persona puede cancelar el flujo o recuperarse de un guardado rechazado sin perder los datos aceptados ni el estado de los historiales de chat.

**Why this priority**: evita altas no deseadas y permite corregir errores sin reconstruir la conversación.

**Independent Test**: cancelar en cada paso y desde el resumen, y provocar un rechazo de guardado; comprobar que no se crea una Aplicación al cancelar o ante un rechazo, que los datos aceptados se conservan durante el error y que los tres historiales vuelven intactos al salir.

**Acceptance Scenarios**:

1. **Given** el flujo en cualquier paso o en el resumen, **When** la persona elige Cancelar, **Then** Faro descarta la propuesta, no crea una Aplicación, vuelve al chat normal y restaura los historiales y la selección previos.
2. **Given** que el servidor rechaza Guardar por duplicidad u otro error, **When** Faro recibe el rechazo, **Then** mantiene abierto el flujo, conserva nombre y código aceptados, identifica el error y no anuncia éxito.
3. **Given** que el servidor confirma el alta, **When** Faro cierra el flujo, **Then** restaura los historiales previos y comunica el éxito después de la confirmación.
4. **Given** que «+» inició el alta al no haber conversación seleccionada, **When** la persona cancela, **Then** Faro elimina únicamente la conversación recién creada y el comando inicial, y restaura los historiales y la selección que existían antes del alta.

### User Story 3 — Ver el avance y el estado del chat (Priority: P2)

La persona identifica el paso activo, los datos aceptados y si está en chat normal o en alta de Aplicaciones.

**Why this priority**: hace visible el estado de la captura mientras la persona mantiene el contexto de la conversación.

**Independent Test**: revisar el flujo en escritorio y móvil; confirmar que la línea de vida, los estados y valores están en el panel lateral, y que las preguntas y respuestas aparecen en el chat sin duplicarse en el panel.

**Acceptance Scenarios**:

1. **Given** el chat normal, **Then** el indicador de estado muestra el mensaje de consulta normal aprobado para Faro.
2. **Given** el alta abierta, **Then** el indicador de estado señala que el alta está en curso y que no se guardará hasta elegir Guardar.
3. **Given** cada paso, **Then** la línea de vida del panel lateral muestra Nombre antes de Código, el paso actual y los datos aceptados; el círculo cambia al estado completado únicamente cuando el dato fue aceptado.
4. **Given** preguntas y respuestas de captura, **Then** se muestran en la conversación del chat; el panel lateral muestra el avance, los valores aceptados, el resumen y los controles, sin duplicar esos mensajes.
5. **Given** Guardar confirmado o Cancelar, **Then** el indicador vuelve al estado normal al salir del flujo; un error de guardado mantiene visible el estado de alta en curso.

### User Story 4 — Cancelar de forma coherente el alta de Compañías y Aplicaciones (Priority: P2)

Cuando «+» inicia un alta en una conversación nueva porque no había una seleccionada, Cancelar elimina esa conversación temporal y su comando inicial tanto para Aplicaciones como para Compañías, y restaura los historiales previos.

**Why this priority**: mantiene un resultado predecible entre los dos flujos y evita dejar conversaciones creadas solo para un alta cancelada.

**Independent Test**: ejecutar el caso con ambos flujos usando una cuenta QA con permiso CHAT; comprobar que cada «+» crea la conversación, Cancelar elimina solo esa conversación y sus mensajes, y todos los historiales/selección previos se restauran.

**Acceptance Scenarios**:

1. **Given** no hay conversación seleccionada y el composer está vacío, **When** se pulsa «+» de Aplicaciones o Compañías y después Cancelar, **Then** se elimina la conversación recién creada para ese flujo, incluido su comando inicial, y se restauran sin cambios la selección y los historiales anteriores.
2. **Given** que ya existía una conversación seleccionada, **When** se cancela un alta abierta allí, **Then** Faro descarta la propuesta y restaura el historial sin borrar ni alterar esa conversación.
3. **Given** que el composer contiene un borrador, **When** se pulsa cualquiera de los dos botones «+», **Then** el borrador se conserva y no se crea ni elimina ninguna conversación.
4. **Given** que «+» inicia un alta sin conversación seleccionada, **When** Faro abre el flujo o reintenta la apertura, **Then** crea una sola conversación temporal, comando inicial, primera pregunta y marcador de servidor; el panel lateral refleja el estado inicial sin duplicar esos mensajes.
5. **Given** un flujo guiado registrado para usar el ciclo común, **When** se cancela, **Then** el servidor usa el mismo contrato público y garantías de propiedad/idempotencia; un tipo de flujo no registrado se rechaza sin crear o borrar historial.
6. **Given** un alta temporal de Aplicación o Compañía que alcanza sus 24 horas, **When** el flujo vence, **Then** pasa a `EXPIRED`, se bloquean Capturar y Guardar y se conserva conversación/historial; Cancelar posterior sigue siendo explícito y elimina solo esa temporal no confirmada.
7. **Given** que Confirm y Cancel se ejecutan concurrentemente y Cancel gana, **When** Confirm no puede saber el resultado por el conflicto transaccional, **Then** responde `503 OPERATION_UNKNOWN`; STATUS consulta el tombstone usando el mismo `operationId` y devuelve `CANCELLED` solo si coincide la identidad, aplicación, flujo y operación. La interfaz cierra el alta y restaura conversación/selección anteriores sin reintentar Guardar.
8. **Given** que Confirm gana la carrera antes de Cancel, **When** llega Cancel, **Then** responde `ALREADY_COMMITTED` y conserva la conversación; nunca elimina el chat como compensación del alta confirmada.

### Edge Cases

- La respuesta capturada contiene palabras de búsqueda o coincide con una Aplicación existente; se consume como respuesta al paso activo y no dispara una consulta.
- Nombre o código vacío, compuesto solo por espacios, con Unicode o fuera del límite permitido; no truncar ni cambiar silenciosamente el valor. Los máximos son 100 unidades UTF-16 para Name y 50 para Code.
- Código duplicado, ya sea por catálogo o por una operación concurrente; el servidor rechaza el alta, no crea una segunda fila y el flujo conserva los datos recuperables.
- Código ya existente durante la captura; la duplicidad se resuelve solo en Guardar, no impide mostrar el resumen ni dispara una consulta de catálogo.
- Dos confirmaciones concurrentes con el mismo Código; la unicidad debe ser atómica en la operación final para que solo una pueda registrar la Aplicación.
- Rechazo de red, timeout o respuesta ambigua durante Guardar; Faro no anuncia éxito ni repite una escritura que pudiera haberse confirmado sin consultar el estado de la operación.
- Cancelación durante o después del envío de Guardar; el resultado real confirmado por el servidor determina el mensaje mostrado.
- Si Cancel gana: `503 OPERATION_UNKNOWN` de Confirm se resuelve consultando STATUS; `CANCELLED` cierra el flujo y restaura el contexto sin segundo Guardar. Si Confirm gana: Cancel informa `ALREADY_COMMITTED` y conserva el chat. Ambos órdenes de serialización deben probarse.
- «+» pulsado con un borrador en el composer; se conserva el borrador y no se inicia el alta.
- «+» pulsado sin conversación seleccionada; Cancelar elimina solo la conversación temporal creada para ese flujo y restaura los historiales y la selección previos.
- Cambio de conversación o actualización de la página durante el alta; no se mezclan valores con otro chat ni se convierten en consultas retroactivas.
- Reintentar `/open` con el mismo `creationRequestId` después de avanzar o expirar; devuelve la misma conversación y estado actual sin repetir el comando/pregunta.
- Capturar o Guardar justo en `ExpiresAtUtc`; debe quedar bloqueado sin eliminar ni mutar el historial.

## Requirements

### Functional Requirements

- **FR-001**: Faro MUST iniciar únicamente el alta de una Aplicación desde «+» de Aplicaciones o desde el comando acordado; no iniciará el alta de Compañías u otras entidades.
- **FR-002**: Faro MUST solicitar primero el nombre y después el código de la Aplicación.
- **FR-003**: Cada respuesta MUST consumirse exclusivamente por el paso activo; los datos capturados MUST NOT activar búsquedas, catálogo, consultas conversacionales ni acciones inferidas por IA.
- **FR-004**: Faro MUST pedir Nombre y Código y aplicar las reglas documentadas de `security.Applications`: ambos son requeridos, Name tiene máximo 100 y Code máximo 50 unidades UTF-16, Code es único, Name no tiene restricción única documentada y una fila nueva usa `IsActive=1` por default. Faro no truncará ni transformará silenciosamente los valores. `Id` y `CreatedAt` se generan por defaults y no se solicitan al usuario.
- **FR-005**: Antes de Guardar, Faro MUST presentar un resumen con nombre y código y ofrecer explícitamente Guardar y Cancelar.
- **FR-006**: La propuesta MUST NOT crear una Aplicación antes de la acción explícita Guardar. El alta confirmada MUST registrar exactamente una Aplicación; la respuesta del servidor es la autoridad sobre éxito, duplicados y estado final.
- **FR-007**: Ante un rechazo o error, Faro MUST mantener el flujo y los valores aceptados que puedan corregirse, mostrar el error sin información sensible y no anunciar éxito.
- **FR-008**: Cancelar MUST abandonar la propuesta sin crear una Aplicación, salir al chat normal y restaurar los tres historiales y la selección previos sin modificar sus mensajes.
- **FR-009**: La pregunta y respuesta de cada paso MUST aparecer en el chat. La línea de vida, el paso actual, los datos aceptados, el resumen y los controles MUST mostrarse en el panel lateral y no duplicar los mensajes del chat.
- **FR-010**: El panel lateral MUST distinguir Nombre y Código, indicar el paso activo y marcar un paso como completado solo cuando su dato haya sido aceptado.
- **FR-011**: El estado visual MUST indicar cuándo el chat está normal y cuándo la captura de Aplicación está en curso; Guardar exitoso o Cancelar vuelve al estado normal y un error mantiene la captura activa.
- **FR-012**: El alta MUST reutilizar el permiso vigente de CHAT. Toda persona autorizada para CHAT puede realizar las acciones disponibles en este, incluido crear Aplicaciones. El permiso MUST comprobarse y aplicarse en el servidor en cada operación; ocultar el «+» o una ruta no es control de autorización.
- **FR-013**: El alcance incluye crear Aplicaciones y alinear únicamente la cancelación del alta de Compañías cuando «+» haya creado una conversación nueva por no existir selección previa. No incluye editar o desactivar Aplicaciones, asignar usuarios, compañías, pantallas, roles o permisos ni modificar otros comportamientos de Compañías.
- **FR-014**: Los detalles de validación, autorización y persistencia MUST ajustarse al catálogo de Aplicaciones y a las decisiones aprobadas; el comportamiento de Compañías es referencia del flujo de interacción, no prueba de que sus reglas de datos sean iguales.
- **FR-015**: Si el «+» de Aplicaciones o Compañías inicia un alta sin conversación seleccionada, el servidor MUST crear una sola conversación temporal, comando inicial, primera pregunta, estado inicial y marcador de flujo mediante una operación idempotente. Cancelar explícitamente MUST eliminar únicamente esa conversación temporal no confirmada y sus mensajes, sin modificar conversaciones previas; en ambos flujos puede cancelar el marcador `OPEN` o `EXPIRED`. Faro MUST restaurar selección e historiales. La expiración por sí sola MUST NOT borrar historial. El servidor MUST comprobar CHAT, propietario, aplicación y marcador antes de borrar; repetir apertura o cancelación debe ser seguro.
- **FR-016**: Los flujos guiados registrados MUST reutilizar un único contrato público y coordinador server-side de ciclo de vida para abrir/cancelar conversaciones temporales; cada flujo registra su manejador de propuesta bajo las mismas validaciones de sesión CHAT, propiedad, idempotencia y transacción. En SPEC009 se registran Aplicaciones y Compañías. Habilitar otras entidades requerirá incorporarlas explícitamente y aprobar su alcance en su propio SDD.
- **FR-017**: Durante captura, Faro MUST validar formato/longitud y conservar Nombre y Código en la propuesta sin consultar duplicados, y MUST permitir llegar al resumen si esos campos son válidos. Al Guardar, API/SP MUST resolver la unicidad de Code en la operación final de forma atómica contra `security.Applications`; no existe unicidad documentada para Name, por lo que no se agrega una regla duplicada de Name. Si Code ya existe, responder `409` asociado a Code, sin insertar, conservar la propuesta y permitir corrección/reintento. Solicitudes repetidas o concurrentes MUST mantener idempotencia/constraint para registrar a lo sumo una fila.
- **FR-018**: `/guided-conversation/v1/open` MUST devolver identificador de conversación, estado del alta, paso actual y primera pregunta para pintar el panel desde la respuesta inicial. Repetir `creationRequestId` MUST devolver la misma conversación y su estado vigente, sin crear otra ni duplicar comando/pregunta.
- **FR-019**: Para `APPLICATION_REGISTRATION` y `COMPANY_REGISTRATION`, a las 24 horas UTC desde la apertura, el estado temporal MUST pasar a `EXPIRED`; Capturar y Guardar posteriores MUST ser rechazados sin confirmar el alta. El servidor conserva conversación, comando y mensajes y no los elimina automáticamente. Continuar requiere un `creationRequestId` nuevo. Cancelar explícitamente mantiene la regla de FR-015. Ambos flujos MUST aplicar el mismo límite y comportamiento.
- **FR-020**: La carrera Confirm/Cancel MUST resolverse de forma atómica y recuperable. El registro compartido de cancelación MUST conservar `OperationId UNIQUEIDENTIFIER NULL` para Application y Company. Si Cancel gana, Confirm responde `503 OPERATION_UNKNOWN`; STATUS devuelve terminal `CANCELLED` solo al coincidir propietario, aplicación, flujo y `OperationId` del tombstone, aunque se haya eliminado la conversación; el cliente sale/restaura contexto sin reintentar Guardar. Si Confirm gana, Cancel responde `409 ALREADY_COMMITTED` y conserva conversación y Aplicación. Tombstones anteriores con `OperationId IS NULL`, operación desconocida o clave no coincidente responden `404 FLOW_NOT_FOUND` genérico, sin revelar existencia ni estado de otra operación; el cliente no anuncia cancelación ni éxito y no repite Guardar.

### Key Entities

- **Aplicación**: fila de `security.Applications`: `Id` GUID con default `newsequentialid()`, `Code` requerido `nvarchar(50)` único, `Name` requerido `nvarchar(100)` sin unicidad documentada, `IsActive` con default 1 y `CreatedAt` con default UTC. El formulario solicita solo Name y Code.
- **Propuesta de alta**: nombre y código aceptados durante el flujo, más el paso y estado de captura; no constituye una Aplicación registrada hasta que el servidor confirma Guardar.

## Success Criteria

### Measurable Outcomes

- **SC-001**: En el 100% de los flujos válidos de prueba, el resumen muestra el nombre y código capturados y coincide con el único registro creado después de Guardar.
- **SC-002**: Antes de Guardar, el número de nuevas Aplicaciones creadas por el flujo es cero; después de una confirmación satisfactoria, es exactamente uno.
- **SC-003**: En el 100% de los casos de cancelación o rechazo de Guardar, no se presenta un alta exitosa sin confirmación del servidor y los historiales de chat se restauran sin cambios en sus mensajes.
- **SC-004**: En escritorio y móvil, cada paso del flujo presenta el avance en el panel lateral y mantiene las preguntas y respuestas en el chat sin duplicarlas en el panel.
- **SC-005**: En todos los reintentos con el mismo `creationRequestId`, `/open` devuelve la misma conversación y estado vigente con un solo comando/pregunta inicial.
- **SC-006**: Al cumplir 24 horas en `APPLICATION_REGISTRATION` o `COMPANY_REGISTRATION`, Capturar y Guardar se rechazan y el historial permanece hasta una cancelación expresa; cancelar solo elimina la conversación temporal no confirmada. Ambos flujos presentan el mismo comportamiento.

## Assumptions

- El flujo visual y de interacción toma como referencia el alta guiada de Compañías: captura Nombre→Código, resumen, Guardar/Cancelar, mensajes en el chat y seguimiento en el panel lateral.
- La captura solicita Nombre y Código. `Id` y `CreatedAt` son generados por defaults; `IsActive` queda activo por default de la tabla.
- La fuente DDL `D:\Proyectos\API_dev\DataBase\security.Applications.Table.sql` define Code único, Name/Code requeridos y límites 100/50; no define unicidad para Name.
- La operación de persistencia debe ejecutarse en el servidor y por las vías autorizadas del proyecto. La existencia y alcance de una operación reutilizable para alta de Aplicaciones se determinará durante investigación y planificación.
- La presentación debe conservar la fidelidad visual exigida para PreClinic Angular y usar el patrón aprobado de la SPEC 008; no se autoriza un rediseño.

## Resolved Decisions and Plan Research

1. **Autorización — Resuelto**: reutilizar el permiso vigente de CHAT; cualquier persona con ese permiso puede realizar las acciones del chat, incluido crear Aplicaciones. El servidor valida el permiso en cada operación.
2. **Reglas del catálogo — Resuelto**: aplicar restricciones/defaults de `security.Applications`: Name `nvarchar(100)` requerido; Code `nvarchar(50)` requerido y único; `IsActive=1`; `Id` y `CreatedAt` automáticos.
3. **Conversación al cancelar — Resuelto**: si el alta comenzó en una conversación nueva creada por «+» sin selección previa, Cancelar elimina solo esa conversación y los mensajes del flujo, incluido el comando inicial; restaura la selección y los historiales anteriores.
4. **Paridad de cancelación — Resuelto**: el Product Owner pidió que el alta de Compañías use la misma regla de cancelación que Aplicaciones en este caso acotado; no se cambian otros comportamientos de Compañías.
5. **Timing de duplicidad — Resuelto**: aplicar al alta de Aplicaciones el patrón de captura/confirmación indicado por el PO para Compañías, adaptando el campo único a la tabla real: no consultar duplicados durante captura; al Guardar resolver Code único de forma atómica, devolver `409` por Code y preservar la propuesta. Name no es único según el DDL vigente.

## Scope Boundaries

- No modificar otras entidades ni relaciones del catálogo.
- No incluir autorización por empresa general ni cambios en `GeneralCompanies`/`CompanyApplications`.
- No implementar alta vía SQL desde Angular, ni crear una API paralela.
- No incluir edición, baja, cambios de estado, importación masiva ni administración de roles/pantallas.
- No cambiar otros comportamientos del alta de Compañías; la única excepción es la cancelación acotada en FR-015.
- No introducir bitácora de cambios administrativos.
