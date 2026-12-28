# Development — SPEC 017

**Fecha** 2026-12-28 · America/Mexico_City
**Estado** Implementación DEV verificada focalmente.

| Tarea | Resultado | Evidencia |
|---|---|---|
| T002 | PASS | Fuente oficial API y SQL DEV autenticado cotejados; política RagMarVirtualAdmin. |
| T003–T004 | IMPLEMENTADO | SP MARVIRTUAL.UserCompanyApplicationLink_v1, controlador, repositorio y contratos en API_dev. Sin tablas nuevas. |
| T005 | PASS focal | API compilada y publicada en DEV. Candidata SHA256 fe70517e18313ff8ae62348f9db6cbde1d4c69738ac95d16bf84d451f5cc6d59. Cinco rutas verificadas en Swagger. |
| T006–T009 | IMPLEMENTADO | Conector, flujo, servicio y alertas Angular. El ajuste visual solicitado elimina la línea superior y deja tres conexiones sobre Compañías, Aplicaciones y Usuarios. |
| T010 | PASS focal | Build Angular y 225/225 pruebas unitarias. dev-smoke.json, dev-replay.json, dev-api-check.ps1 y dev-negative.ps1 acreditan recorrido, repetición y rechazo. Advertencias previas de importación SCSS. |
| T011 | ENTREGADO | Candidata y procedimientos de fixture aislado en evidence/. Limpieza comprobada. QA independiente documentado en TEST_REPORT.md. |

Sin cambios en producción, commit ni push.
