# Propuesta de persistencia para STATUS de Q7

**Estado:** propuesta para decisión del PO; todavía no modifica SPEC, modelo aprobado, API ni SQL.
**Fecha/zona:** 2026-12-10 · America/Mexico_City.
**Decisión relacionada:** Q7 / FR-020 de SPEC009: Cancel ganador → Confirm `503 OPERATION_UNKNOWN`; STATUS del mismo `operationId` devuelve `CANCELLED`; Confirm ganador → Cancel `409 ALREADY_COMMITTED` y conserva el chat.

## Hallazgo confirmado

La revisión estática de Development confirma que `GuidedConversationCancellations` persiste propietario, aplicación, `CancelRequestId`, `ConversationId`, resultado y fecha, pero no `OperationId`. Application STATUS consulta el tombstone después del borrado, aunque puede devolver `CANCELLED` sin comparar el `operationId` recibido. Company STATUS busca primero View y Operation; al borrarse estas filas no alcanza el tombstone y devuelve `51704`. No hay un dato durable existente que permita satisfacer el contrato para ambos flujos.

Development registró esta revisión estática en `DEV_REPORT.md`, SHA-256 `17796AC7E1FEEF0C2713F01564ABC135290697B65A58DAD92154DAFBC40250E7`. No ejecutó API, pruebas, SQL ni hizo cambios en este diagnóstico.

## Cambio mínimo propuesto

1. Añadir `OperationId UNIQUEIDENTIFIER NULL` al registro de cancelación compartido `GuidedConversationCancellations` mediante una migración reversible e idempotente, con índice acotado para localizar el tombstone por identidad, aplicación y operación si el análisis del esquema confirma su conveniencia.
2. Durante la misma transacción de Cancel, obtener `OperationId` del registro activo del handler Application o Company, insertar el tombstone con esa clave y luego eliminar View/Operation/conversación según el comportamiento ya aprobado.
3. En ambos endpoints/SP STATUS, consultar el tombstone antes de depender de View/Operation. Devolver `CANCELLED` solo si coinciden sesión/propietario, aplicación, flujo y el `OperationId` solicitado; evitar respuestas que revelen estado de otra persona u operación.
4. Para tombstones antiguos con `OperationId IS NULL`, no inventar un valor ni inferir la relación: no devolver `CANCELLED` por coincidencia de ConversationId solamente; usar la respuesta genérica segura de flujo/operación no encontrada que se acuerde al aprobar el contrato.
5. Añadir casos para Application y Company: STATUS tras Cancel y borrado, operación correcta, OperationId distinto, identidad/aplicación/flujo distintos y tombstone antiguo sin clave. Mantener la carrera ya ejecutada como evidencia; no repetirla por este cambio.

## Alcance e impacto

La persistencia común y sus consumidores son compartidos por Application y Company. El cambio requiere revisar `001_GuidedConversationLifecycle.sql`, `002_ApplicationRegistration.sql`, `SPEC007/001_CompanyRegistration.sql`, el modelo de datos, los dos contratos y AC-009-28. Requiere preflight SQL, revisión de migración/rollback y prueba focal de SP/API en el destino autorizado antes de actualizar el estado del caso. El API local Q7 ya tiene verificación offline 40/40, pero no prueba esta correlación ni reemplaza integración SQL/HTTP.

No se propone cambio a `security.Applications`, backfill histórico, nueva ruta pública, permiso, exposición de datos, despliegue, smoke ni QA independiente en esta decisión.

## Solicitud al PO

Autorizar o rechazar la ampliación de modelo/contrato para persistir y validar `OperationId` en el tombstone compartido, con los casos de compatibilidad descritos. Si se aprueba, Coordinator actualizará data-model, contratos, Tasks y matriz antes de despachar la migración/SP a Development. Hasta entonces no se toca SQL ni se afirma que FR-020 esté integrado.
