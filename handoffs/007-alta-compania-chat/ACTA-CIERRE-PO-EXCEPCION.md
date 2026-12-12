# Acta de cierre por excepción — SPEC 007

- **SPEC:** 007 — Alta de compañía desde Faro.
- **Nivel:** L3.
- **Orden:** Product Owner Vladimir, instrucción explícita en Tribu 07 del 2026-12-08.
- **Transición formal:** `IN_DEVELOPMENT` → `CLOSED` por excepción PO, el 2026-12-08 a las 15:31 -06:00 (America/Mexico_City).
- **No se registran** `QA_PASSED` ni `READY_TO_CLOSE`; el cierre excepcional no los simula.

## Decisión y riesgo aceptado

El PO acepta como residual el resultado **PARTIAL** de AC21/D-005 y determina que T036 no bloquee el cierre de SPEC007. Faro respondió las dos consultas y las clasificó como búsqueda de roles por aplicación. No quedó acreditado el filtro exacto recibido por la base de datos: no hay evidencia correlacionada que demuestre `ApplicationQuery=HINEBA` en el SP ni la ausencia efectiva de filtros de compañía, pantalla y sujeto.

La cobertura permanece **23 PASS / 1 PARTIAL**; AC21 conserva `PARTIAL`. No se marca PASS, no se repiten consultas y no se modifica la búsqueda de roles. T036 queda administrativamente dispuesta por esta excepción, no como ejecutada ni aprobada funcionalmente.

## Estado de otros puntos

- **T003 — Login Google DEV:** fuera de alcance, no ejecutada, no PASS y no bloquea cierre. No se solicitó cuenta de Google; los criterios de autorización de Faro no cambian.
- **T032 — Identidad API activa:** Developer cotejó la salida read-only del contenedor con F39. El ID `sha256:f8318da2aa4b777a407f9145cb8d8127edc27e5b2eae12851d9df373aa7d0190` coincide con el manifest-list/index de Enviar F39; el servicio mapea `127.0.0.1:15008` al contenedor `8080/tcp`. El índice no equivale al config digest ni al platform manifest y no atribuye las llamadas históricas D-005 a F39.
- **AC06:** permanece PASS según QA independiente; se preserva la fila sintética conforme a PO-029.

## Evidencia conservada

- [QA_COVERAGE.md](QA_COVERAGE.md): SHA-256 `450982FAA485EE15771002633C7DF4BD206428D57094B6E5DAF0D8E63E69B8D4` (23 PASS / 1 PARTIAL).
- [TEST_REPORT.md](TEST_REPORT.md): SHA-256 `DD99DA211D15138CB521BBE569FB4F731BB0FDD95E3043B37FEBFC7D9221CE22`; Tester SDD-007-133 confirma que los artefactos históricos revisados carecen de trace/correlation ID, versión API y parámetros del SP.
- [DEV_REPORT.md](DEV_REPORT.md): SHA-256 `E98974F9D20E9A072D9BB8E3D2BA474B202DF728BE33FABCA2FD4FEF198EEAB3`; cotejo T032 al nivel manifest-list/index.
- [AUTHORIZATIONS.md](AUTHORIZATIONS.md): PO-007-DEV-034 registra el cierre por excepción y aceptación expresa del residual AC21.

No se hicieron pruebas, consultas, instrumentación, cambios de código/configuración, escrituras ni despliegues durante este cierre.