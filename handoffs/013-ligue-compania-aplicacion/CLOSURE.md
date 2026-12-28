# Cierre — SPEC 013 Liga guiada de Compañía y Aplicación

- **Estado:** `CLOSED` por excepción expresa del PO.
- **Fecha:** 2026-12-14T22:01:26-06:00 · `America/Mexico_City`.
- **Orden:** PO-013-CLOSE-001, mensaje del Product Owner en este chat: «cierra el SPEC».
- **Alcance cerrado:** SPEC 013 aprobado para DEV por PO-013-DEV-001; producción excluida.
- **Evidencia principal:** [`TEST_REPORT.md`](TEST_REPORT.md), [`DEV_REPORT.md`](DEV_REPORT.md) y tareas conciliadas en [`tasks.md`](../../specs/013-ligue-compania-aplicacion/tasks.md).
- **Tipo de cierre:** excepción PO. No equivale a `QA L3 PASS`, `QA_PASSED` ni a certificación de un paquete Angular congelado.

## Resultado conservado

Tester registró `PASS_QA_FOCAL` por caso para TP-013-01 a TP-013-09 en DEV. El E2E independiente confirmó HTTP 201, una relación sintética exacta (`1/1/1`) y limpieza exacta (`0/0/0`). Las búsquedas parciales, sin resultado y ambiguas; relación activa/inactiva; autorización; cancelación; concurrencia/respuesta perdida; rollback y alertas tienen evidencia enlazada en `TEST_REPORT.md`.

Durante TP-013-04 se corrigió el manejo Angular de `404 ENTITY_NOT_ELIGIBLE`: retest UI confirmó alerta Danger, ausencia de vínculo y postcheck SQL `pairRows=0`. Las 51 pruebas focales Angular pasaron y el build development terminó sin errores, con dos warnings SCSS `@import` ya observados. El API DEV permanece identificado por el SHA-256 publicado en `DEV_REPORT.md`.

## Residuales aceptados por la orden de cierre

| Residual | Estado original | Riesgo/alcance aceptado |
|---|---|---|
| T017 — bordes ejecutados por Development | `PARTIAL`; Tester cubrió independientemente esos criterios en sus casos focales. | El conjunto de pruebas propias de Development no quedó completo como estaba redactado en T017. No se reetiqueta como PASS. |
| Candidata Angular del último retest | Probada localmente desde un árbol de trabajo con cambios; hashes de los archivos de la página registrados en `TEST_REPORT.md`, pero sin una candidata completa congelada/inmutable por SHA. | No se garantiza que una versión distribuida posterior coincida byte por byte con toda la candidata ejecutada. No se afirma publicación de esta corrección fuera del Angular local. |
| Dictamen de QA del SPEC | TP-013-01–09 `PASS_QA_FOCAL`; no se emitió `QA L3 PASS`. | El PO ordenó cerrar aceptando expresamente esos límites; los resultados individuales conservan su alcance focal. |

## Integridad y límites

- Los fixtures sintéticos creados en esta ronda quedaron con postcheck de cleanup `0/0/0`; la inspección de la carpeta de fixtures no encontró residuos.
- No se modificaron datos reales ni producción. No se hizo commit ni push.
- Se conservan sin alteración los resultados históricos `FAIL_QA`/parciales de harness; solo los retests válidos cuentan como PASS.
- La excepción de cierre no cambia `TEST_REPORT.md` a PASS global ni altera el alcance aprobado.
