# Tasks — SPEC 013 Liga guiada de Compañía y Aplicación

**Estado:** `CLOSED` por orden PO-013-CLOSE-001 del 2026-12-14, como excepción; T017 permanece `PARTIAL` y QA L3 global no se declara.
**Nivel:** L3. Plan de pruebas: [`tests/test-plan.md`](tests/test-plan.md).

## B1 — especificación y preparación

- [x] T001 [Coordinator] Resolver Clarify de comportamiento del vínculo existente/inactivo, permisos y estados de entidades conforme a C-013-01: solo entidades activas/autorizadas; par activo existente no se duplica; vínculo inactivo no se reactiva ni se duplica implícitamente. Evidencia: `clarify.md`; aprobación PO-013-DEV-001 registrada.
- [x] T002 [Developer] Inventariar estructura `GeneralCompanies` / `CompanyApplications`, FK/índices/estados, SP y API/OpenAPI actuales, así como policy de autorización, mediante fuentes autorizadas; documentar si hay operación compatible. Sin implementar. Evidencia: `research.md`, copia de fuente activa obtenida por ruta documentada y `handoffs/013-ligue-compania-aplicacion/evidence/sql-schema-inspection-spec013.mjs`; preflight PASS como `marvirtual_dev`.
- [x] T003 [Coordinator] Cerrar modelo de datos y contrato de búsqueda/guardado/status; definir idempotencia por la clave de pareja existente y errores con IDs/autorización server-side. Evidencia: [`contracts/company-application-link-v1.md`](contracts/company-application-link-v1.md).
- [x] T004 [Developer] Confirmar preflight API/SQL DEV y preparar un par sintético de Company/Application con cleanup correlacionado; no usar ni modificar datos reales. Preflight SQL/API y fixtures sintéticos correlacionados con cleanup exacto documentados en `handoffs/013-ligue-compania-aplicacion/DEV_REPORT.md` y evidencia.
- [x] T005 [Coordinator] Completar mapa visual con la captura, componente fuente y clase/token exactos del estado amarillo/ámbar y Default Alerts; mantener fuera de alcance cambios visuales adicionales. Evidencia: `design-reference.md`, T014 y TP-013-09.

## B2 — proveedor y persistencia

- [x] T006 [Developer] Implementar/reusar búsqueda protegida de Compañías y Aplicaciones activas, devolviendo IDs y etiquetas; evidencia de API/OpenAPI en `handoffs/013-ligue-compania-aplicacion/DEV_REPORT.md`.
- [x] T007 [Developer] Implementar `POST company-application-link/v1/save` con revalidación FARO_ADMIN, existencia y estado activo; no duplica ni reactiva vínculo inactivo. Contrato, pruebas y retest Tester referidos en reportes.
- [x] T008 [Developer] Persistir por SP transaccional parametrizado; idempotencia por clave compuesta, status, concurrencia y errores saneados. `MARVIRTUAL.CompanyApplicationLink_v1` aplicado en DEV; fault test TP-013-08 y recuperación TP-013-07 documentados.
- [x] T009 [Developer] Pruebas de contrato/persistencia: vínculo nuevo, duplicado, estados inválidos, autorización, fallo transaccional, carrera y respuesta incierta. Pruebas API/SQL en DEV_REPORT; bordes y postchecks independientes en TEST_REPORT.
- [x] T010 [Developer] Publicar API en DEV bajo alcance aprobado y verificar OpenAPI/rutas publicadas. SHA del paquete y las cuatro rutas registrados en `DEV_REPORT.md`.

## B3 — captura Angular

- [x] T011 [Developer] Activar el conector y panel guiado; resaltado ámbar, panel, timeline, accesibilidad y retorno/cancelación implementados; evidencia DEV_REPORT y T014 visual.
- [x] T012 [Developer] Resolver selecciones del catálogo por identidad canónica, preguntar solo el campo faltante, manejar ambigüedad por nombre/código y mantener captura fuera del chat general. TP-013-02 en TEST_REPORT.
- [x] T013 [Developer] Resumen, estados, Guardar/Cancelar, alertas, errores, status e idempotencia implementados y focalmente probados (TP-013-01/03/07/09).
- [x] T014 [Developer] Pruebas unitarias, regresión, build y fidelidad visual desktop/móvil. `evidence/T014-visual-dev-attempt03.json`, 51 pruebas focales finales y build `development` exitosos; warnings SCSS preexistentes registrados.

## B4 — integración y QA L3

- [x] T015 [Developer] Ejecutar el E2E funcional DEV y postchecks/cleanup sintéticos; evidencia `DEV_REPORT.md`.
- [x] T016 [Tester] Repetir independientemente el E2E principal; `PASS_QA_FOCAL` con HTTP 201, una relación, y cleanup `0/0/0`; `TEST_REPORT.md`.
- [ ] T017 [Developer] Bordes ejecutados por partes en Development; los residuales de ejecución propia se conservan `PARTIAL`. Tester cubrió por separado sus casos QA focales. El PO aceptó este residual al ordenar cierre por excepción; no se transforma en PASS.
- [x] T018 [Tester] QA independiente focal de bordes y regresión visual en DEV, casos TP-013-01 a TP-013-09; resultado por caso en `TEST_REPORT.md`. No equivale a QA L3 global.
- [x] T019 [Coordinator] Conciliar matriz y reportes; registrar la orden expresa PO de cierre por excepción, mantener los estados originales y documentar el riesgo residual en `handoffs/013-ligue-compania-aplicacion/CLOSURE.md`.

## Dependencias

T001/T005 completadas y aprobación del paquete → T002–T004 → T006–T010 → T011–T014 → T015 → T016–T018 → T019. T011/T012 pueden avanzar aislados solo en elementos que no dependan del contrato final. API precede E2E; build/HTTP/pruebas unitarias no sustituyen T015/T016.
