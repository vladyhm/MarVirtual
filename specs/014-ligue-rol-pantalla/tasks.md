# Tasks — SPEC 014 Liga guiada de Rol y Pantalla

**Estado:** `CLOSED` por orden expresa del PO A-014-03. QA L3 permanece `PARTIAL`; T009/T019 conservan el residual aceptado de TP-014-09 `NOT_RUN`. Candidata API publicada en DEV; producción excluida.
**Nivel:** L3. Plan de pruebas: [`tests/test-plan.md`](tests/test-plan.md).

## B1 — Alineación del proveedor y contrato

- [x] T001 [Developer] Comparar fuente oficial API local con servicio DEV; registrar SHA/origen, rutas compatibles o faltantes, sin sobrescribir fuente local. Evidencia: `handoffs/014-ligue-rol-pantalla/DEV_REPORT.md`.
- [x] T002 [Developer] Ejecutar preflight SQL DEV autenticado e inspeccionar metadatos de Roles, Screens, Applications y RoleScreens, constraints y permisos mínimos; evidencia saneada en DEV_REPORT.
- [x] T003 [Developer] Cotejar policy Faro y alcance para búsquedas, estado y guardado; confirmar que no hay selector REST dedicado ni conceder permisos nuevos.
- [x] T004 [Coordinator] Cerrar contrato con resultados T001–T003 en `contracts/role-screen-link-v1.md`; no hay operación compatible, por lo que se agrega ruta y SP nuevos.
- [x] T005 [Coordinator] Confirmar referencia visual del conector existente, clases exactas, alerta Default y «sin cambio visual adicional» en `design-reference.md`; no ampliar otros conectores.

## B2 — API compartida y persistencia

- [x] T006 [Developer] Implementar búsqueda protegida de Roles y Pantallas; filtrar por Aplicación activa y limitar opciones por la ApplicationId del extremo seleccionado. Evidencia: API contract test, OpenAPI DEV y smoke autenticado.
- [x] T007 [Developer] Implementar `status` read-only para pareja RoleId/ScreenId, identidad exacta y estados `MISSING`/`LINKED`. Evidencia: smoke UI `/status` 200 y E2E positivo.
- [x] T008 [Developer] Implementar Guardar en SP parametrizado: revalidar elegibilidad/misma ApplicationId, insertar solo relación, estados `CREATED`/`ALREADY_LINKED` y transacción serializable. Evidencia: TP-014-01 `201 CREATED`; permanece pendiente la concurrencia de T009/T019.
- [ ] T009 [Developer] **PARTIAL (residual aceptado por PO)** — IDs inexistentes, extremos cruzados/inactivos, autorización HTTP e idempotencia/concurrencia cuentan con evidencia en DEV_REPORT y TEST_REPORT. TP-014-09 rollback por fault injection conserva `NOT_RUN` por decisión expresa PO A-014-02; no es PASS ni prueba de atomicidad ante fallo inducido.
- [x] T010 [Developer] Construir API, probar regresión focal, empacar/preparar/publicar en `mantarraya-dev`, cotejar OpenAPI y registrar huella/rollback. Evidencia de candidata, digest y rutas en `handoffs/014-ligue-rol-pantalla/DEV_REPORT.md`.

## B3 — Cliente Angular

- [x] T011 [Developer] Activar solo el conector Rol–Pantalla e iniciar el panel guiado izquierdo con Cancelar/restauración, teclado y estado de captura. Evidencia: componente y TP-014-10 visual focal.
- [x] T012 [Developer] Reutilizar selecciones superiores estructuradas y pedir solo el extremo faltante; búsqueda inequívoca y ApplicationId como contexto. Evidencia: pruebas Angular y búsquedas autenticadas DEV.
- [x] T013 [Developer] Implementar estado, resumen editable y Guardar solo para `MISSING`; informar `LINKED` sin duplicar. Evidencia: UI smoke y E2E.
- [x] T014 [Developer] Integrar Save/status/reintento seguro, Default Alerts, éxito solo tras confirmación y errores saneados. Evidencia: E2E 201 y cancelación sin `/save`.
- [x] T015 [Developer] Añadir pruebas Angular, compilar y verificar desktop/móvil. Evidencia: 18 archivos/192 tests, build development, teclado Enter, colores computados, scroll móvil y capturas en `evidence/DEV-T015-*`.

## B4 — E2E Developer y regresión

- [x] T016 [Developer] Preparar pareja sintética propia y cleanup exacto; registrar baseline de ambas entidades y RoleScreens. No usar datos reales. Evidencia: fixture SPEC014 QA, relación baseline 0, cleanup exacto y postcheck.
- [x] T017 [Developer] **PASS focal Development** — TP-014-01 positivo y recuperación de respuesta incierta con `/status`, postcheck de una relación y cleanup exacto; evidencia en DEV_REPORT.
- [x] T018 [Developer] **PASS focal Development** — IDs inexistentes, Aplicación/Pantalla no elegibles y denegación HTTP autenticada; cero relaciones no autorizadas. Evidencia en DEV_REPORT y TEST_REPORT.
- [ ] T019 [Developer] **PARTIAL (residual aceptado por PO)** — Cancelar, replay e idempotencia/concurrencia tienen evidencia en DEV_REPORT/TEST_REPORT. Solo falta la prueba inducida de rollback TP-014-09, aceptada sin ejecución por A-014-02; el riesgo permanece descrito.
- [x] T020 [Developer] **PASS como entrega de reporte** — DEV_REPORT actualizado con resultados, candidata, pruebas, evidencia de la corrección y límites; conserva T009/T019 parciales por TP-014-09 aceptado sin ejecutar.

## B5 — QA L3 y salida

- [x] T021 [Tester] Preparación QA independiente acreditada en TEST_REPORT: Angular, API/SQL DEV, acceso A-CHAT, preflight y datos sintéticos propios.
- [x] T022 [Tester] Reporte independiente TP-014-01–10 emitido y actualizado con retest focal de precarga/búsqueda descriptiva; mantener dictamen global `PARTIAL` y TP-014-09 `NOT_RUN` aceptado por PO, sin declarar PASS global.
- [x] T023 [Coordinator] Conciliar Tasks, DEV_REPORT y TEST_REPORT tras el retest; registrar aceptación PO de TP-014-09 como residual `NOT_RUN` y recomendar cierre solo por orden expresa PO, conservando QA L3 `PARTIAL`.
- [x] T024 [PO] Orden expresa «Listo cerremos el SPEC» registrada como A-014-03; cierre por excepción, sin promover QA L3 ni TP-014-09 a PASS.

## Bloques y dependencias

| Bloque | Resultado completo | Tasks | Depende de | Condición de salida |
|---|---|---|---|---|
| B-SPEC014-001 · Proveedor y contrato | Modelo, policy y ruta sustentados en fuentes activas | T001–T005 | A-014-01 | `COMPLETE`; misma ApplicationId y elegibilidad definidas; contrato sin ambigüedad. |
| B-SPEC014-002 · API/persistencia | Búsqueda, estado y vínculo atómico/idempotente | T006–T010 | B1 y preflight de T002 | Rutas cotejadas, pruebas API/SQL y sin cambios extra. |
| B-SPEC014-003 · Flujo guiado | Selección y confirmación accesibles | T011–T015 | Contrato/proveedor para integración | Suite Angular/build y comparación visual sin diferencias no autorizadas. |
| B-SPEC014-004 · E2E Development | Pareja real sintética vinculada y bordes | T016–T020 | B2/B3, fixture, candidato | Postchecks/cleanup exactos; preflight/smoke sin bloqueos críticos. |
| B-SPEC014-005 · QA L3/cierre | Dictamen independiente, conciliación y decisión | T021–T024 | B4 | QA por caso; recomendación Coordinator; cierre solo PO. |

**Grafo proveedor→consumidor:** B1 → B2 → B3 → B4 → B5. T002/T003 proveen las reglas del proveedor; T006–T010 preceden a la integración T012–T014. No se detectan ciclos. La ausencia de una ruta nueva aún no bloquea análisis ni el contrato propuesto; T001 determina la interfaz efectiva.

## Trazabilidad de criterios

| Criterio | Tasks proveedor/UI/DEV | Casos |
|---|---|---|
| AC-014-01 | T005, T011, T015, T020 | TP-014-01, TP-014-10 |
| AC-014-02 | T011–T015 | TP-014-02, TP-014-03, TP-014-08 |
| AC-014-03 | T006, T012, T015 | TP-014-03 |
| AC-014-04 | T013, T015 | TP-014-01, TP-014-02 |
| AC-014-05 | T002–T004, T006, T008–T009, T018 | TP-014-01, TP-014-04–06 |
| AC-014-06 | T003, T008–T009, T018 | TP-014-06 |
| AC-014-07 | T008–T009, T017, T019 | TP-014-01, TP-014-09 |
| AC-014-08 | T007–T009, T013–T014, T019 | TP-014-07 |
| AC-014-09 | T007, T014, T017, T019 | TP-014-07 |
| AC-014-10 | T011, T014, T016–T019 | TP-014-04–09 |
| AC-014-11 | T005, T015, T022 | TP-014-10 |
