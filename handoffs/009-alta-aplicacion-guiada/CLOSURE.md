# Cierre por excepción — SPEC 009

**Estado formal:** `CLOSED` por orden expresa del Product Owner, PO-009-017.  
**Fecha y zona:** 2026-12-10 21:19 · America/Mexico_City.  
**Nivel:** L3.  
**Orden:** «Listo si ya terminamos ya cierra el SPEC».  
**Autorización:** [`AUTHORIZATIONS.md`](AUTHORIZATIONS.md#po-009-017--orden-formal-de-cierre-por-excepción).  
**Seguimiento vigente:** [`CURRENT_TASK.md`](CURRENT_TASK.md).

El PO ordenó cerrar SPEC009 por excepción, después de aceptar expresamente T021, T034/riesgo de carrera y los gates funcionales/QA restantes para consideración de cierre. Se registra el estado `CLOSED` directamente desde el estado vigente, según `handoffs/WORKFLOW.md`. El cierre no declara `READY_TO_CLOSE`, `QA_PASSED`, cumplimiento WCAG ni cobertura integral.

**Transición:** `IN_DEVELOPMENT` → `CLOSED`. El PO emitió la orden; Coordinator la registró. Motivo: cierre por excepción aceptando los riesgos y gates no completados que se enumeran aquí. La recomendación y solicitud de cierre anteriores en `CURRENT_TASK.md` son históricas y quedan sustituidas por esta transición.

## Dictámenes y excepciones conservados

| Referencia | Responsable | Estado al cierre | Excepción y evidencia conservada |
|---|---|---|---|
| T021 — visual y accesibilidad | Tester | `PARTIAL` | Vista normal PASS focal; «Nombre aceptado / Código pendiente» FAIL de contraste; contraste del foco, error de Código y Narrador `NOT_RUN`. No se modificaron colores ni se repitió QA. Seguimiento de contraste fuera de SPEC009. `TEST_REPORT.md` y evidencia WCAG. |
| T034 / AC-009-29 — Q7 STATUS y tombstone | Developer | `BLOCKED` / `NOT_RUN` | Diagnóstico cerrado por el PO. No habrá más lecturas, escrituras, migración ni rollback en SPEC009. Reconciliación separada; no sobrescribir SP ni usarlos para acreditar casos dependientes. |
| Carrera Confirm/Cancel con respuesta perdida | Developer | Excepción de cobertura | El PO acepta dejar ese resultado sin verificar. No equivale a PASS. |
| AC-009-26 / AC-009-27 | Developer | `PARTIAL` | Se conservan resultados focales, límites y auditorías pendientes. No se afirma cobertura completa. |
| AC-009-23-NEG | Developer | `BLOCKED_BEFORE_POST` | No se repitió el POST; faltó atribuir el runtime activo a T032-R. |
| AC-009-25, T005/T006, T015/T019/T026 | Developer | `PARTIAL` | Integración/recuperación incompleta; no se elevan resultados offline a PASS integrado. Ver `CURRENT_TASK.md`, `DEV_REPORT.md` y `TEST_REPORT.md`. |
| T016 | Developer | `BLOCKED_AT_FIXTURE_SETUP` | HTTP no ejecutado; no se repitió setup que podría alcanzar Confirm. |
| T028 — smoke DEV | Developer | `GATED` | Smoke no ejecutado; sin evidencia de smoke. |
| T029 — QA L3 independiente | Tester | No iniciado | Sin dictamen L3 ni `QA PASS`. |
| Correcciones locales recientes del chat | Developer | Build PASS; QA visual pendiente | Mojibake e inicio aislado de alta compilaron; falta verificación mediante `runLocalQaCase`. No se presentan como QA PASS. |

## Seguimiento posterior fuera de SPEC009

- **Developer:** reconciliar los tres procedimientos SQL DEV únicamente por una nueva vía/alcance autorizado fuera de SPEC009; hasta entonces no sobrescribirlos ni usarlos para aprobar pruebas dependientes.
- **Developer:** tratar la remediación de contraste T021 fuera de SPEC009, conservando el dictamen y evidencia originales.
- **Developer:** verificar por el QA local establecido las correcciones recientes del chat si se retoma ese trabajo; el build actual es PASS, la comprobación visual sigue pendiente.

No se realizó en este cierre ninguna prueba, llamada API/SQL, migración, rollback, smoke, QA, despliegue, commit ni push.
