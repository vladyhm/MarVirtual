# SPEC010 T006 — diseño de persistencia idempotente y rollback

**Fecha/zona:** 2026-12-11 · America/Mexico_City  
**HMS:** Developer / IN_PROGRESS (preparación de diseño)  
**Autorización:** PO autorizó la ampliación aditiva de T006. Este recibo y sus SQL son borradores: no ejecutados. La revisión PO del diseño/rollback y la autorización de la ejecución SQL concreta siguen siendo obligatorias antes de cualquier escritura.  
**Límites respetados:** no hubo consulta/escritura SQL, migración, rollback, lectura de SP, cambio de API/producto, deploy, llamada HTTP ni prueba.

## Recomendación

Agregar un almacén separado `[MARVIRTUAL].[ScreenRegistrationOperations]` y mantenerlo separado del lifecycle Application/Company. La estructura existente acopla resultados a Application/Company y no guarda `ResultScreenId`; no usar ni modificar SP ni almacenes de SPEC009. El almacén nuevo conserva los datos mínimos para recuperar la misma operación Screen y enlazar el resultado ya confirmado.

## Contrato de persistencia propuesto

- La clave de apertura es `(UserId, SessionApplicationCode, CreationRequestId)`, única; un replay de apertura devuelve la misma conversación, vista y `OperationId`, sin duplicar operación.
- `OperationId` identifica una operación globalmente; toda lectura/modificación de estado filtra también por `UserId` y contexto `ELFARO`. No revelar si existe una operación de otro actor.
- Se persisten `TargetApplicationId`, Code, Route, Title, SortOrder, `CurrentStep`, `Revision`, Status y `ResultScreenId`. Títulos/códigos/rutas quedan nullable hasta que sus pasos sean aceptados.
- Estados persistidos: `PENDING`, `COMMITTED`, `CANCELLED`, `EXPIRED`. `COMMITTED` exige `ResultScreenId`; otros estados prohíben uno. `NOT_FOUND`/`UNKNOWN` son resultados de lectura, no filas.
- `/confirm` usa una única transacción: bloquear la operación del propietario, comprobar `PENDING`/no vencida, volver a validar sesión, `FARO_ADMIN`, Aplicación activa y propuesta completa, insertar exactamente una fila `security.Screens`, guardar el `ResultScreenId` y cambiar a `COMMITTED`. El insert y el cambio terminal deben confirmar o revertir juntos. Repetir después de COMMITTED devuelve el mismo ScreenId sin segundo insert.
- Para duplicado `(ApplicationId, Code)`, no se marca COMMITTED: se devuelve `409 CODE_ALREADY_EXISTS`, preservando la propuesta para corregir/reintentar según el flujo.
- `/cancel` transiciona solo `PENDING` a `CANCELLED`; un cancel repetido devuelve estado terminal. Si ya está COMMITTED, Status prevalece y no se borra la Pantalla. Conversaciones/mensajes preexistentes nunca se eliminan.

## Temporalidad y cleanup recomendados

- TTL de operación temporal: 24 horas desde creación, con `ExpiresAtUtc` en UTC. Confirm/Capture/Cancellation posteriores al vencimiento no mutan `security.Screens`; el primer acceso de estado/captura/confirmación puede materializar `EXPIRED` de forma idempotente.
- `COMMITTED` se conserva permanentemente para garantizar que una misma clave nunca vuelva a crear otra Pantalla y para resolver STATUS aun después de una respuesta perdida. `CANCELLED`/`EXPIRED` permanecen 30 días para replay/diagnóstico y luego pueden purgarse. Solo purgar estados terminales antiguos; jamás `PENDING`, nunca `COMMITTED`.
- Nota histórica: el contrato inicial aún no enumeraba `EXPIRED` y el primer borrador sugería retención de 30 días. Ambas propuestas quedaron supersedidas: el contrato vigente enumera `EXPIRED` y esta SPEC no incluye purga para conservar idempotencia.

## Archivos preparados

- `0001-create-screen-registration-operations.sql`: borrador transaccional con PK `OperationId`, unicidad del request por dueño/contexto, FK a Aplicación y resultado Screen, checks de estado/revisión, rowversion e índices de expiración/consulta. Valida precondiciones estructurales sin leer ni ejecutar nada. Sin `UserId` FK: la tabla de identidad no está descrita en el modelo aprobado; se debe añadir la FK solo tras confirmar nombre/tipo en el paquete SQL revisado.
- `0002-drop-screen-registration-operations.sql`: rollback exacto de la única tabla creada; se detiene si hay filas. Es reversible antes de usar. Tras la primera operación, preservar estado y preparar recuperación con datos; no ejecutar este rollback automáticamente.

## Decisiones y riesgos vigentes tras el addendum

1. T006 autoriza preparar la extensión, no ejecutar SQL. Los scripts exactos quedan para revisión y autorización PO específica antes del preflight fresco y cualquier escritura.
 2. El primer addendum incorporó `EXPIRED`, contexto GUID y seis SP parametrizados; después el selector dedicado añadió el séptimo SP. Las menciones previas a campos/relaciones y ausencia de SP de este documento histórico están supersedidas por `T006-design-addendum-20261211.md` y por los drafts vigentes.
3. Se conserva permanentemente el request key y tombstone; no se incluye purga en esta SPEC para no permitir que una clave repetida cree otra Pantalla. El crecimiento indefinido queda como riesgo operativo aceptado para diseño, no como algo probado.
4. Los scripts no fueron compilados en SQL Server ni ejecutados. Los borradores requieren revisión funcional/SQL y autorización concreta antes de cualquier escritura.
5. Los contratos ahora definen `SKIP_TITLE`/`SKIP_SORT_ORDER`; la consulta no accesible se mapea igual que ausente para no filtrar operaciones ajenas. `UNKNOWN` es local del cliente ante incertidumbre de transporte, no un estado de negocio SQL/API.

## Pruebas de contrato requeridas (no ejecutadas)

- Dos aperturas concurrentes con el mismo request key del mismo actor producen una sola operación/ConversationId/OperationId.
- Mismo `OperationId` con dueño/contexto distinto no revela resultado ni permite consultar la operación ajena.
- Confirm concurrente/doble y replay tras timeout dejan una sola fila y recuperan el mismo `ResultScreenId`.
- Fallo entre insert y marcar COMMITTED revierte ambos efectos; fallo tras commit y antes de la respuesta se resuelve como COMMITTED por STATUS.
- Code duplicado no incrementa filas y preserva estado capturado; ApplicationId inactiva/no existente y actor no autorizado no insertan.
- Cancel en cada paso no escribe Screen ni borra conversación previa; confirmación terminal y cancelación concurrente dejan un estado terminal determinista.
- TTL en 24 h−1 s/instante/+1 s. La purga quedó fuera de alcance: no se diseñó ni se probará un mecanismo de purga en esta SPEC; conservar tombstones evita liberar la clave idempotente.

## Estado de revisión tras el addendum

El diseño estático está preparado para revisión PO. Hasta la revisión y autorización de ejecución específica no se ejecutan scripts ni se consulta/escribe SQL.

## Actualización técnica posterior

El anexo [T006-design-addendum-20261211.md](T006-design-addendum-20261211.md) y los archivos `0001`, `0002` y `0003` son la versión técnica vigente para identidad, FKs, SP y retención. Sustituyen las menciones anteriores a `SessionApplicationCode`, ausencia de FK User y purga sugerida a 30 días. Se conserva la advertencia de que todos los archivos son drafts no ejecutados y requieren revisión/autorización específica antes de SQL.
