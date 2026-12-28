# Autorizaciones — SPEC 015

## A-015-01 — Inicio de desarrollo y QA en DEV

- **PO:** Vladimir.
- **Fecha:** 2026-12-16 · America/Mexico_City.
- **Orden observada:** «Adelante con el desarrollo» y órdenes posteriores para continuar las pruebas.
- **Alcance:** implementar SPEC015 y ejecutar sus verificaciones en Angular local, API Mantarraya y SQL DEV por el túnel documentado. Producción excluida.
- **Límites:** sin producción, esquema adicional, cambios de permisos globales, commit ni push.

## A-015-02 — Cierre formal por excepción con QA incompleta

- **PO:** Vladimir.
- **Fecha:** 2026-12-16 · America/Mexico_City.
- **Orden observada:** «ok cerremos el SPEC».
- **Decisión:** cerrar formalmente SPEC015 como `CLOSED` por excepción desde `IN_QA`, conforme a `handoffs/WORKFLOW.md` y `handoffs/SDD_BLOCKS.md`.
- **Aceptación de residuales:** el PO acepta el cierre con los siguientes resultados incompletos, que no se convierten en PASS:
  - T008 / TP-015-11: `BLOCKED / NOT_RUN`; no se indujo un fallo dentro de la transacción ni una respuesta incierta.
  - T018: `PARTIAL`; el conjunto completo de pruebas de Development no se concilió como tarea terminada.
  - T020 / TP-015-01: `PARTIAL`; falta login sintético en HINEBA y verificación de pantallas efectivas. El último intento se detuvo antes de fixture por indisponibilidad de SQL/API DEV y Angular local.
  - T021: `PARTIAL`; queda matriz de alertas, saneamiento y accesibilidad sin cobertura integral.
- **Dictamen que permanece:** QA L3 `PARTIAL`; no se declara `QA_PASSED` ni `READY_TO_CLOSE`.
- **Riesgos residuales aceptados:** sin la prueba TP-015-11 no hay demostración empírica independiente de rollback/recuperación ante respuesta incierta; sin TP-015-01 completo no se confirma el acceso efectivo a la aplicación destino; y la revisión integral de alertas/accesibilidad sigue pendiente.
- **Evidencia de estado:** `CURRENT_TASK.md`, `TEST_REPORT.md`, `QA_COVERAGE.md`, `specs/015-ligue-usuario-rol/tasks.md` y recibo de reanudación `evidence/T020-hineba-login-e2e-DF95FD4769914F9A8A707BDA07414E09.json`.
