# Cierre por excepción — SPEC 012

**Estado formal:** `CLOSED_BY_PO_EXCEPTION`, por orden expresa PO-012-CLOSE-001.  
**Fecha y zona:** 2026-12-14 12:18 · America/Mexico_City.  
**Nivel:** L3.  
**Orden:** «DALO POR CERRADO» para TP-012-08 y «CERRAR EL SPEC», emitida por Vladimir en este chat.  
**Autorización:** [`AUTHORIZATIONS.md`](AUTHORIZATIONS.md#po-012-close-001--orden-de-cierre-por-excepción).  
**Seguimiento:** [`CURRENT_TASK.md`](CURRENT_TASK.md).

El PO ordenó cerrar SPEC012 aceptando TP-012-08 como residual no ejecutado. El estado formal pasa a `CLOSED_BY_PO_EXCEPTION` desde `IN_PROGRESS_L3`; no se simula `READY_TO_CLOSE` ni `QA_PASSED`. El PO había dado por buenas las pruebas que realizó, pero esa aceptación no se representa como dictamen independiente del Tester ni como QA L3 global.

## Dictámenes y residual conservados

| Referencia | Responsable | Estado conservado al cierre | Excepción y evidencia |
|---|---|---|---|
| T002–T020 | Coordinator / Developer | Tareas conciliadas como completadas conforme a reportes/evidencia y aceptación manual del PO; límites documentales conservados | Detalle en `specs/012-alta-usuario-guiada/tasks.md` y `CURRENT_TASK.md`. No promueve resultados focales a QA global. |
| T021 / TP-012-01 | Developer | `PASS_FOCAL_DEV` | E2E DEV, acceso esperado y cleanup exacto: `evidence/T021-e2e-final-result.json`, `T021-cleanup-result.json`. |
| T022 / TP-012-01 | Tester | `PASS_FOCAL_QA` | Recorrido independiente; candidato atribuido por handoff, runtime digest no observado: `evidence/qa/T022-independent-result.json`, `TEST_REPORT.md`. |
| T023 / TP-012-02 y TP-012-09 | Developer | `PASS_FOCAL_DEV` | Reutilización y replay idempotente según recibos/reportes de `DEV_REPORT.md`; no se eleva a QA independiente. |
| T024 / TP-012-05, 06 y 10 | Developer | `PASS_FOCAL_DEV` | Rechazos de rol/aplicación/pantallas y actor sin permiso según `DEV_REPORT.md`; los límites de QA se conservan. |
| T025 / TP-012-03, 07, 08 y 13 | Developer | `PARTIAL`; TP-012-08 `NOT_RUN`, aceptado como residual por el PO | No existe harness seguro identificado para inducir fallo después del primer insert y observar rollback real. No se declara atomicidad probada. Evidencia de inspección en `evidence/dev/T025-rollback-harness-inspection.md` y `DEV_REPORT.md`. |
| T026 / bordes QA L3 | Tester | `PARTIAL`; subcasos focales conservan sus dictámenes, TP-012-08 continúa `NOT_RUN` | La prueba de rollback no se ejecutó de forma independiente. Evidencia y límites en `TEST_REPORT.md`; no se emite QA L3 global. |
| T027 / TP-012-12 | Tester | `PASS_FOCAL_QA` para los criterios focales documentados | Retest de vista/captura responsive; no cubre recorridos completos legacy ni representa QA global. Evidencia en `TEST_REPORT.md`. |
| T029 · cierre formal | PO / Coordinator | `CLOSED_BY_PO_EXCEPTION` | Orden PO-012-CLOSE-001; cierre directo con aceptación del residual TP-012-08. |

## Aceptación del riesgo residual

El PO acepta para efectos de cierre que TP-012-08 no tiene prueba de fallo inyectado/rollback real y ordena cerrar el SPEC de todos modos. Su resultado funcional permanece `NOT_RUN`; T025 y T026 permanecen `PARTIAL`. No se declara `QA_PASSED`, `READY_TO_CLOSE` ni PASS global. Los dictámenes históricos y la ausencia de evidencia de rollback se conservan sin cambios.

El cierre no autoriza actividad posterior, cambios fuera del alcance, producción, nuevos despliegues, commit o push. No se ejecutaron pruebas, consultas ni operaciones de negocio al registrar esta orden.
