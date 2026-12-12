# Reconciliación T056 por criterio — fix21

**Fecha/zona:** 2026-12-05 · America/Mexico_City.

Se cotejaron Tasks T056, el smoke DEV y TEST-006-061. La candidata es fix21 API package SHA `2AB13ED45F1995C43A5D4E77B57F2813CEBDF40D575729477E68DE5371263115`, manifest OCI `sha256:64d7ab7192aee358d29a81cbeb2f0f7f908b0377b627a5fe1951c7353f96fca0`.

## Criterios acreditados en fix21

- Catálogo determinista directo: PASS de Development en API normal, HTTP 200, 2 marcadores sintéticos, Foundry=0. Aún no es un retest Angular independiente de esa consulta.
- Reformulación ROLE_USER: PASS_SMOKE_ONLY de Development, HTTP 200, 1 llamada Foundry, `reintentar`, retry `ACCEPTED`, 1 grupo/resultado con marcadores sintéticos. El paquete configura pin5; la evidencia JSON no reporta el header de versión por petición.
- Q-011 de referencia USER: PASS focal independiente Tester en Angular. Type/ID conservados; DTO/ficha/inserción email-only; burbuja sin cambio; click/inserción no genera nuevo request. Una petición total.

## Criterios todavía sin evidencia específica de fix21

- Aclaración, fuera de alcance y no-match devueltos naturalmente por el agente real, visibles en Faro y con tratamiento seguro.
- Error/timeout/JSON inválido: aviso controlado, como máximo una llamada, cero SP y sin fallback directo.
- Guard de operador no autorizado antes de datos/SP.
- Minimización del payload y regresiones exactas bajo la candidata fix21.

No se trasladan PASS/PARTIAL/BLOCKED de fix10, fix20 o fix13. La reconciliación asigna a Development una sola tarea residual sobre la candidata ya activa, sin redeploy: probar con API normal las ramas reales factibles; separar claramente pruebas controladas de error/JSON y guard de la integración con Foundry; y etiquetar cada criterio PASS/FAIL/BLOCKED con evidencia. No modificar código, agente, SQL/SP, datos, permisos o producción. Si una rama no puede probarse bajo alcance, indicar requisito concreto y dejarla BLOCKED. Luego Coordinator asignará a Tester únicamente las ramas reales factibles en Angular.

Estado: T056 global `PARTIAL`; `QA_PASSED=NO`; `READY_TO_CLOSE=NO`. Caso51/caso52 y los demás gates SPEC006 no cambian.

Evidencia: Development `evidence/DEV-Q020-T056-fix21-api-smoke-20261205.json`, SHA `D9B7DA30E6983F9BD795BE4498D0A94C295F8757822E00BB36BCF12302BC0BD2`; Tester `evidence/TESTER-Q020-T056-fix21-angular-20261205.json`, SHA `D4F9A94A153A03DD4E0076ED0FAC498C0B402A4FDA81F079F52AE8DC448A2A50`; TEST_REPORT SHA `3C0E99D83ECD38F7ABF1F28F560F20722FCE33F6F390273F23505A7C8FAAFDB4`; QA_COVERAGE SHA `0D482C13A5D1375D6C15623FC758A8688DBA5E277721A60EF4331D02837C1D2E`.

Snapshot previo: `snapshots/CURRENT_TASK-v154.md`, SHA-256 `E097A47FB019B8609FF8622CB4DD53EFD761A39A564F44F886B69B97068D4E3B`.
