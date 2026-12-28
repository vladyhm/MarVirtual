# Estado actual — SPEC 013 Liga guiada de Compañía y Aplicación

**Actualizado:** 2026-12-14T22:01:26-06:00 · America/Mexico_City  
**Estado:** `CLOSED` por orden PO-013-CLOSE-001, registrada como excepción PO.  
**Nivel:** L3. QA individual focal registrada; `QA L3 PASS` no emitido. Producción excluida.  
**Selector:** `.specify/feature.json` apunta a `specs/013-ligue-compania-aplicacion`.

## Orden y conciliación

El PO ordenó «cierra el SPEC» en este chat. Coordinator registra cierre por excepción y acepta explícitamente los residuales listados en [`CLOSURE.md`](CLOSURE.md), sin alterar resultados históricos ni promover estados parciales. `AUTHORIZATIONS.md` contiene PO-013-CLOSE-001.

Tester reportó TP-013-01 a TP-013-09 como `PASS_QA_FOCAL`; consultar [`TEST_REPORT.md`](TEST_REPORT.md) para evidencia y límites por caso. La corrección de AC-05 ante `ENTITY_NOT_ELIGIBLE` pasó 51 pruebas focales Angular, build development y retest E2E; véase [`DEV_REPORT.md`](DEV_REPORT.md). El API DEV está identificado por el paquete/hash registrado allí.

## Pendiente residual cerrado por excepción

| Referencia | Responsable | Estado verificable | Condición de salida | Evidencia/faltante |
|---|---|---|---|---|
| T017 — suite de bordes propia de Development | Developer | `PARTIAL`; no reabre el SPEC por orden PO de cierre | No aplica al SPEC ya cerrado; si el PO ordena reabrir, completar solo los subcasos de Development que falten | Tester cubrió los bordes independientemente en TP-013-02–09; el alcance exacto del residual está en [`tasks.md`](../../specs/013-ligue-compania-aplicacion/tasks.md) y `DEV_REPORT.md`. |
| Identidad de la candidata Angular | Coordinator | Riesgo aceptado por la excepción; árbol local con cambios y sin hash global inmutable | No aplica al cierre por excepción; revalidar SHA/candidata si se requiere certificar una entrega posterior | Hashes de archivos relevantes y límites en `TEST_REPORT.md`; build local PASS. |
| QA L3 global | Tester | No declarado; los estados conservan `PASS_QA_FOCAL` por caso | No aplica al cierre por excepción | Dictamen íntegro en `TEST_REPORT.md`; no se cambia a `QA L3 PASS`. |

## Integridad

Fixtures sintéticos de esta ronda: todos limpiados con comprobación `0/0/0`; no hay registros de prueba pendientes. No se tocó producción, no hubo commit ni push. La autoridad de estado es este archivo y el acta enlazada; el índice del proyecto es solo navegación.
