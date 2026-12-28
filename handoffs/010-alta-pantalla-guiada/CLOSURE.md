# Cierre por excepción — SPEC 010

**Estado formal:** `CLOSED` por orden expresa del Product Owner, PO-010-005.  
**Fecha y zona:** 2026-12-11 22:15 · America/Mexico_City.  
**Nivel:** L3.  
**Orden:** «Adelante», en respuesta a la recomendación de cerrar por excepción descrita abajo.  
**Autorización:** [`AUTHORIZATIONS.md`](AUTHORIZATIONS.md#po-010-005--orden-formal-de-cierre-por-excepción).  
**Seguimiento:** [`CURRENT_TASK.md`](CURRENT_TASK.md).

El PO ordenó el cierre por excepción después de recibir la recomendación que identificaba los criterios `PARTIAL`/`NOT_RUN` y sus riesgos. El estado pasa directamente de `APPROVED / IMPLEMENTATION_IN_PROGRESS` a `CLOSED`, sin simular `READY_TO_CLOSE` ni `QA_PASSED`. QA L3 continúa `NOT_RUN`, excluida expresamente por PO-010-002.

## Dictámenes y excepciones conservados

| Referencia | Responsable | Estado al cierre | Excepción y evidencia conservada |
|---|---|---|---|
| T019 / AC-010-04 — Aplicación inactiva | Developer | `NOT_RUN_NO_INACTIVE_APPLICATION_FIXTURE` | El inventario no encontró una Aplicación inactiva y no se modificó el catálogo. `evidence/T019-inactive-selector-20261212/outcome.md`. |
| T019 / AC-010-05 — límites Code/Route/Title/SortOrder | Developer | `PARTIAL` | UI attempt-16 aceptó Route51, Title120 y SortOrder42; attempt-17 aceptó Route200. La suite contractual local fue 79/79; no acredita por sí sola el runtime DEV. Title121 y Orden no entero fueron bloqueados por la UI antes de llegar a API. Helpers directos previos devolvieron 400 genérico para Route199/200, en discrepancia con la UI y sin causa atribuida. Runtime image `NOT_OBSERVED`. Evidencia attempt-16/17 y suite en `CURRENT_TASK.md` y `tests/test-plan.md`. |
| T021 / AC-010-07 — pérdida de respuesta | Developer | Replay exacto `PASS_FOCAL`; pérdida de respuesta `NOT_RUN` | No se encontró un método de prueba de descarte de respuesta ya establecido. Un intento previo conservó posible operación sin estado/cleanup conocido; no se buscó ni tocó por aproximación. Se conserva replay y límite en `tests/test-plan.md`. |
| T023 / AC-010-08 — actor sin permiso | Developer | Aplicación inexistente `PASS_FOCAL`; actor sin permiso `NOT_RUN_BLOCKED_BEFORE_SCREEN_ENDPOINT` | La policy `[Authorize]` solo se confirmó estáticamente. El helper oficial de login negativo ejecuta además POST fijos de historial y `company-registration/confirm`, ajenos al caso; no se ejecutaron ni se cambiaron runner/grants. Evidencia y revisión en `CURRENT_TASK.md`/`DEV_REPORT.md`. |
| T016 — QA L3 independiente | Tester | `NOT_RUN`, excluida por PO-010-002 | No se emite dictamen independiente ni `QA PASS`. La exclusión no altera los resultados focales existentes. |

Los casos que sí pasaron conservan sus estados y evidencias originales; no se cambian a PASS global. En particular, T014/AC-010-01 permanece `PASS_FOCAL_DEV`, T022/AC-010-06 `PASS_FOCAL`, T025/AC-010-09 `PASS_FOCAL`, T028/AC-010-10/11 `PASS_FOCAL_DEV` y T029/AC-010-12 `PASS_FOCAL`.

No se hicieron pruebas, consultas o escrituras SQL, llamadas API, migraciones, rollbacks, despliegues, smoke, QA L3, commits ni pushes al registrar este cierre. La orden no modifica los pendientes ni autoriza trabajo posterior dentro de SPEC010.
 
## Cierre formal vigente PO-010-009 — 2026-12-12
 
Orden: «cierra el SPEC», emitida directamente por el PO en este chat el 2026-12-12.
Estado formal vigente: CLOSED por orden expresa, después del seguimiento REOPENED_FOLLOWUP.
Autorización: AUTHORIZATIONS.md, PO-010-009.
 
El PO informó que el ajuste de la segunda alta de Pantallas ya funciona y que realizó sus pruebas manuales. Se registra solo ese alcance: no se especificó ambiente, binario, casos, cantidad de registros ni cleanup. Las pruebas locales T044 permanecen separadas (PASS_FOCAL_LOCAL, 17/17 y build exit 0); no son dictamen Tester ni QA L3.
 
| Referencia | Responsable | Estado conservado al cierre | Excepción / evidencia |
|---|---|---|---|
| T044 · recuperación de Capture | Developer | PASS_FOCAL_LOCAL (17/17), build exit 0 | Solo validación local de flujo; no runtime DEV. Evidencia evidence/T044-capture-response-reconciliation-20261212.md. |
| Segunda alta de Pantallas | PO (Vladimir) | PO_REPORTED_WORKS | El PO dijo que funciona y realizó pruebas; ambiente, casos, registros y cleanup no especificados, sin atribuir dictamen QA. |
| T034 · frase runtime «Buscar las pantallas de la aplicación TURNNO» | Developer | NOT_RUN | Prueba/parser/build/publicación previos se conservan; falta observación runtime. evidence/T034-query-verb-regression-20261212.md. |
| T038 · frase runtime «traime las aplicaciones de Transportes El Minero» | Developer | NOT_RUN | Prueba determinística/build/publicación previos se conservan; falta observación runtime. evidence/T038-T039-T042-dev-publication-20261212.md. |
| QA L3 independiente | Tester | NOT_RUN, excluida por PO-010-002 | No existe dictamen independiente; no se informa QA PASS. |
 
El cierre es directo por orden del PO. No cambia estados anteriores a PASS, no reabre ni repite pruebas y no autoriza cambios de SQL/API, despliegue, commit o push.

## Cierre formal del seguimiento posterior — PO-010-013 — 2026-12-13

El PO ordenó: «Listo entonces cerremos este SPEC». SPEC010 permanece `CLOSED`; esta orden consolida el cierre después del trabajo de seguimiento posterior, sin borrar ni sustituir el cierre histórico PO-010-009.

### Resultado nuevo incorporado

| Referencia | Responsable | Estado conservado | Evidencia y límite |
|---|---|---|---|
| T050 — consulta de Pantallas por Rol | Developer | `OBSERVED_FOCAL` | La frase exacta `treme las pantallas del rol HINADMIN-HINEBA` devolvió `ConsultaCatalogo`, `Familias` y `Marcas`; HTTP 200 y texto visible coincidente. Prueba determinística focal 1/1 PASS y publicación DEV del paquete SHA `F0341458298C9739054C08CD9B0F09C4317A894B98510513C3716BEA6B0FD288`. No representa QA independiente ni PASS global. `evidence/T050-role-screen-query-20261213/result.md`. |
| T049 — búsqueda singular de Aplicación por nombre/código | Developer | `PASS_FOCAL_LOCAL_AND_DEV_PUBLISHED`; respuesta runtime `NOT_RUN` | Prueba determinística 1/1 y paquete enviado; no se observó respuesta funcional runtime para esa frase. `evidence/T049-busqueda-aplicacion-nombre-20261213.md`. |
| T034/T038 — frases de Pantallas TURNNO y Aplicaciones por compañía | Developer | `NOT_RUN` | Se conservan los límites y el resultado histórico. T050 no reejecutó ni acredita esas consultas. |
| QA L3 independiente | Tester | `NOT_RUN`, excluida por PO-010-002 | No se emite dictamen independiente ni QA PASS. |

El T050 se ejecutó con una conversación QA sintética propia y de solo lectura; las sesiones del runner se cerraron. No hubo SQL, altas, cambios de datos, producción ni escrituras de catálogo. Los dictámenes previos —incluidos T019 `PARTIAL`, T021/T023 con sus resultados no ejecutados, T034/T038 `NOT_RUN`, T044 `PO_REPORTED_WORKS` y las exclusiones ya registradas— permanecen intactos. La orden PO-010-013 cierra el seguimiento sin convertir ninguna brecha en PASS y no autoriza nuevas actividades dentro de SPEC010.

