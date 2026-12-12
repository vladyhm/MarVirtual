# Cobertura de coordinación — SPEC 006

**Fecha/zona:** 2026-12-02 · America/Mexico_City. Fuente: Coordinator, sólo diseño.

La matriz canónica es `specs/006-portapapeles-visual-chat/tests/test-plan.md`.
Sus 27 casos tienen preparación **BLOCKED** y no han sido ejecutados. No hay
dictamen independiente ni TEST_REPORT creado para simularlo.

| Casos | Requisito / bloque | Resultado actual | Fuente / evidencia | Limitación |
|---|---|---|---|---|
| CT-006-01..07 | Selección/reemplazo/identidad; B-003 | BLOCKED / no ejecutados | Coordinator; matriz de diseño | Esperan contrato, fixture, candidato y recursos. |
| CT-006-08..14 | Inserción/no envío/payload; B-004 | BLOCKED / no ejecutados | Coordinator; matriz de diseño | Esperan implementación y runner real. |
| CT-006-15..20/25 | Temporalidad/legacy/no persistencia; B-005 | BLOCKED / no ejecutados | Coordinator; matriz de diseño | Esperan navegación/reset/historial sintéticos. |
| CT-006-21/22 | Contrato/seguridad; B-002 | BLOCKED / no ejecutados | Coordinator; matriz de diseño | Esperan candidata API y pruebas aisladas. |
| CT-006-23/24 | Visual/accesibilidad; B-006 | BLOCKED / no ejecutados | Coordinator; matriz/mapa visual | Esperan fuentes locales, referencia/candidato y evidencia propia. |
| CT-006-26 | Startup autónomo; B-007 | BLOCKED / no ejecutado | Coordinator; quickstart contractual | Es preflight, no PASS funcional. |
| CT-006-27 | Integración DEV; B-007 | BLOCKED / no ejecutado | Coordinator; matriz E-DEV | Falta candidato/acceso/fixture del proveedor. |

Conteos de casos únicos: PASS 0, FAIL 0, PARTIAL 0, BLOCKED 27. Ejecuciones
Tester 0. Estos bloqueos son preparación documentada, no una ejecución QA fallida.
