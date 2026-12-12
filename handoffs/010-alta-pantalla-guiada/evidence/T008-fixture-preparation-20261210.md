# SPEC010 T008 — preparación del fixture Screen y preflight

**Fecha/zona:** 2026-12-10 · America/Mexico_City  
**Responsable/HMS:** Developer · `PARTIAL / BLOCKED_SQL_PREFLIGHT`  
**Alcance:** propuesta estática de fixture, baseline y cleanup correlacionado; ejecutar únicamente el preflight SQL estándar. Sin query de filas, DDL/DML, seed/reset, endpoints ni escritura de negocio.

## Preflight ejecutado

Comando: `node handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs` desde `D:\Proyectos\MarVirtualPlatform`, con ejecución local aprobada para este comando. Es el preflight existente: lector `readDatabaseCredential`/`DB-DEV` en memoria, `SQLCMDPASSWORD` solo para el proceso y una consulta `DB_NAME()`/`USER_NAME()` al destino estándar `127.0.0.1,11433`, base `MarVirtualDb_Dev`, usuario esperado `marvirtual_dev`.

Resultado real: exit 1; stdout saneado `SQL_PREFLIGHT=FAIL CODE=PREFLIGHT_FAILED`. No entregó la identidad efectiva. No se intentó otra vía ni se repitió. La falla bloquea el baseline y cualquier preparación SQL dependiente; no cambia la ruta autorizada ni autoriza cambiar principal.

## Fixture propuesto (no creado)

- Actor previsto: cuenta QA ya autorizada `A-CHAT` (`vladyhm@gmail.com`), policy `FARO_ADMIN` en sesión `ELFARO`. El API deriva los GUID de identidad/contexto de claims; no se aceptan desde el body.
- Aplicación destino: solo una Aplicación de prueba sintética ya existente, activa y elegible para el alcance global. Antes de ejecutar, identificar su `ApplicationId` exacto por el procedimiento de fixture aprobado y registrar baseline. No crear ni modificar `security.Applications`; si no existe una opción sintética, detener el caso y resolver fixture por la vía SDD.
- Identidad de corrida: prefijo lógico `SPEC010-T008-20261210-R01`; en la ejecución futura generar GUID nuevos para `CreationRequestId`, `OperationId` (respuesta de Open), `ConversationId` y `ViewId`. No se reservó ni registró ninguno durante esta preparación.
- Campos Screen: código `QA010_<runId>` (máximo 80), ruta `/__qa/spec010/<runId>` (máximo 200), título `QA SPEC010 <runId>` (máximo 120), SortOrder de prueba solo si el contrato lo requiere. Los valores deben comprobarse contra el límite y baseline exacto antes de abrir.

## Baseline y salida esperada

Con preflight exitoso y autorización específica de fixture/escritura, capturar antes del caso, filtrado por el `ApplicationId` sintético y código exacto:

1. Cero filas Screen con la pareja `(ApplicationId, Code)` y cero coincidencias de Route únicamente como dato de baseline (Route no se asume única).
2. Cero asignaciones `RoleScreens` para cualquier `ScreenId` que pudiera corresponder al fixture. No agregar asignaciones durante el caso.
3. Cero operaciones `ScreenRegistrationOperations` para la nueva `CreationRequestId`; el Open debe producir una nueva operación `PENDING`, `Revision=1`, sin `ResultScreenId`.
4. Tras Confirm, verificar exactamente una Screen con ID devuelto, `ApplicationId`, Code, Route y opcionales esperados; exactamente una operación con mismo `OperationId` en `COMMITTED` y `ResultScreenId` igual al `ScreenId`; cero filas nuevas de `RoleScreens`.

Estas son lecturas/baselines para un futuro caso autorizado; no se ejecutaron aquí.

## Cleanup correlacionado (borrador de procedimiento, no ejecutable en este despacho)

Conservar en memoria del ejecutor y en evidencia saneada los GUID emitidos por Open, sin secretos: `CreationRequestId`, `OperationId`, `ConversationId`, `ViewId`; tras Confirm, `ResultScreenId`. No buscar ni limpiar por prefijo amplio.

- Primero resolver el estado mediante STATUS con la misma clave. No repetir Confirm ante respuesta perdida; si la operación no se puede correlacionar, detener cleanup.
- Si `PENDING`, cancelar por API y exigir estado terminal antes de retirar cualquier fixture. No borrar conversación/historial preexistente.
- Para una operación sintética de esta corrida ya terminal, cualquier borrado futuro deberá ser un script SQL revisado y autorizado por separado, en transacción y bajo guards de DB/user; limitarse al `OperationId` y request key exactos del actor/contexto y a su `ResultScreenId` exacto. Si `COMMITTED`, verificar antes que la Screen siga enlazada al mismo ApplicationId, Code y Route y no tenga referencias en RoleScreens; retirar primero la operación por la FK `ResultScreenId` y después esa única Screen. Exigir `@@ROWCOUNT=1` para cada borrado esperado; cualquier mismatch hace rollback completo. Si existe una asignación o identidad no coincidente, no borrar y escalar.
- Post-cleanup read-only futuro: cero filas para la request key/OperationId exactos, cero Screen para `(ApplicationId, Code)`, y baseline de RoleScreens sin cambios. No eliminar Application ni conversación ajena.
- La retención/idempotencia de tombstones del draft T006 hace que borrar operación no sea mantenimiento ordinario: solo podría ser cleanup de una operación de prueba, tras verificación de propiedad y permiso aparte. Este texto no autoriza ejecutar ese borrador.

## Límites y resultado

No se creó fixture, no se consultaron filas, no se ejecutaron endpoints, ni DDL/DML/seed/reset. El preflight fallido impide afirmar baseline o que la aplicación/tabla T006 existan en DEV. T008 queda `PARTIAL / BLOCKED_SQL_PREFLIGHT`; la preparación local del procedimiento no equivale a fixture listo ni `READY_FOR_QA`.
