# Cierre — SPEC 006 Portapapeles visual del chat

- **Estado:** `CLOSED` por excepción expresa del PO; orden vigente `PO-006-CLOSE-002`.
- **Fecha de cierre vigente:** 2026-12-07 · `America/Mexico_City`.
- **Nivel:** L3.
- **Autorización:** `PO-006-CLOSE-001` en [AUTHORIZATIONS.md](AUTHORIZATIONS.md).
- **Historial:** `PO-006-CLOSE-001` cerró anteriormente; `PO-006-REOPEN-001` reabrió el SPEC para reconciliar y ejecutar faltantes; la orden vigente `PO-006-CLOSE-002` vuelve a cerrarlo por excepción.
- **Resultado de QA:** `QA_PASSED=NO`; se conserva `READY_TO_CLOSE=NO` como resultado de gates. El cierre administrativo es una excepción del PO y no equivale a aprobar QA ni a completar T078/T079.
- **Alcance:** cierre del SPEC006 y sus pendientes de fase. No autoriza cambios o despliegues posteriores, ni toca producción, permisos, SQL/SP, Foundry o datos.

## Disposición del PO

El PO entregó una tabla final indicando realizados/finalizados los casos 01–02, 04–07, 16–20, 23–24, 28–33, 42, 51–52, 60, 62, 65 y 66–68. Se registra esa disposición como aceptación/cierre del PO según la evidencia compartida en la conversación. No se transforma en PASS independiente de Tester: los casos manuales siguen identificados como manuales; los casos fuera de alcance siguen sin ejecución; y los dictámenes QA anteriores permanecen separados por candidata y SHA.

Decisiones específicas preservadas:

- **Caso60:** fuera de alcance por decisión del PO; no ejecutado, no PASS y no bloqueante para la fase.
- **Casos66–68:** el 68 permanece retirado por auditoría en fix62; las validaciones locales de 66/67 no equivalen por sí solas a QA HTTP/Angular.
- **Casos51–52:** aceptación manual del PO; no se atribuye PASS independiente ni se afirma que la referencia DEVICE fuera seleccionable.
- **T072/T073:** PASS históricos en fix36 únicamente; no se trasladan a otra candidata.
- **T056:** PARTIAL en fix38; conserva la limitación de correlación del request/headers y las flags de reformulación.
- **T066/Q022:** incompleto en fix36; conteos y observaciones sin exact-set suficiente permanecen PARTIAL/BLOCKED.
- **T078/T079:** la última matriz transversal solicitada no tiene cierre de QA independiente completo acreditado en el estado vigente. La ejecución local/parcial, los resultados anteriores de otras candidatas y el smoke de typo que falló no se elevan a PASS. El despliegue/evidencia posterior con SHA distinto se conserva en DEV_REPORT, pero cualquier discrepancia de identidad/estado debe resolverse en una futura reapertura antes de atribuir QA.
- **Otros casos:** se conservan los dictámenes y evidencias manuales/Tester por caso y SHA en `CURRENT_TASK.md`, `TEST_REPORT.md`, `QA_COVERAGE.md` y `EVIDENCE_INDEX.md`; la columna “Resultado” suministrada por el PO no sobrescribe los estados de QA allí registrados.

## Riesgos y límites residuales

1. No todos los criterios de SPEC tienen evidencia técnica y QA independiente en una única candidata final.
2. Parte de la tabla final del PO declara casos realizados, mientras `CURRENT_TASK.md` conserva PARTIAL/BLOCKED/FAIL o una versión anterior. Se cierra por instrucción expresa y se mantiene esa diferencia visible, sin reconstruir evidencias que no se entregaron.
3. `QA_PASSED` y `READY_TO_CLOSE` siguen en `NO`; no se afirma cobertura completa, verificación técnica integral ni aprobación de seguridad.
4. No se realizaron nuevas consultas, cambios de producto, despliegues ni operaciones en producción como parte de este cierre.

## Referencias

- Estado y matriz por caso/SHA: [CURRENT_TASK.md](CURRENT_TASK.md).
- Autorización de cierre: [AUTHORIZATIONS.md](AUTHORIZATIONS.md), `PO-006-CLOSE-001`.
- Reportes propietarios de Development y Tester: `DEV_REPORT.md`, `TEST_REPORT.md`, `QA_COVERAGE.md` y `EVIDENCE_INDEX.md` en sus ubicaciones registradas.

## Reapertura por instrucción posterior del PO

El 2026-12-07 el PO ordenó conciliar la evidencia y ejecutar los faltantes, solicitó una candidata DEV común, revisión independiente y una recomendación sin cierre autónomo. Se registra como `PO-006-REOPEN-001`. El cierre excepcional anterior permanece como antecedente histórico; no satisface `READY_TO_CLOSE` ni impide completar QA. El alcance se mantiene congelado, no incluye Alta de Compañía y no autoriza producción, cambios de permisos ni reabrir el caso68 retirado.

## Cierre vigente por excepción — PO-006-CLOSE-002

El 2026-12-07 el PO ordenó explícitamente «YA cierra el SPEC». Se registra `CLOSED` por excepción aunque permanezcan gates incompletos. Se conservan `QA_PASSED=NO` y `READY_TO_CLOSE=NO`; no se afirma que el SPEC alcanzó aprobación global ni que los casos pendientes pasaron.

Riesgos aceptados para este cierre: T056 PARTIAL; T066/Q022 sin exact-set suficiente; T078/T079 sin smoke live/candidato común/QA independiente completa; T072/T073 con PASS histórico solo en fix36 y sin mapa completo fix36→fix62; caso16 bloqueado y 66/67 sin validación de handler independiente. Fix62 es el baseline DEV, no candidato final de QA. Las aceptaciones manuales del PO, el caso60 fuera de alcance y el caso68 retirado por auditoría mantienen sus dictámenes separados. La evidencia y tabla por caso/SHA permanecen en `CURRENT_TASK.md`, `TEST_REPORT.md`, `QA_COVERAGE.md`, `DEV_REPORT.md` y `EVIDENCE_INDEX.md`.

Este cierre no autoriza consultas, cambios, despliegues ni trabajo posterior. Para continuar se requiere nueva instrucción expresa de reapertura del PO.

