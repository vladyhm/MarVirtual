# Tasks — SPEC 015 Liga guiada de Usuario y Rol

**Estado:** `CLOSED` por excepción con orden PO A-015-02 (2026-12-16); QA L3 permanece `PARTIAL`.  
**Nivel:** L3. Plan de pruebas: [`tests/test-plan.md`](tests/test-plan.md).

## B1 — Contrato, proveedor y política

- [x] T001 [Developer] Cotejó API fuente, OpenAPI de DEV, esquema y política; preflight autenticado DEV PASS. Sin migración de esquema; procedimiento nuevo autorizado en SQL DEV.
- [x] T002 [Coordinator] Contrato versionado definido y cotejado con proveedor/rutas publicadas.
- [x] T003 [Coordinator] Política Faro y decisiones vigentes de SPEC012 cotejadas; todos los Roles de Aplicaciones activas permitidos, validación servidor.
- [x] T004 [Coordinator] Diseño y variantes fuente identificados; comparación de ejecución/escritorio/móvil queda como verificación Tester T021.

## B2 — API compartida y persistencia

- [x] T005 [Developer] Búsquedas autorizadas de Usuarios elegibles y Roles de Aplicaciones activas implementadas.
- [x] T006 [Developer] Estado por IDs estructurados implementado, con Aplicación derivada y estados de asignación/membresía.
- [x] T007 [Developer] Guardado transaccional serializable implementado; membresía faltante y UserRole atómicos; inactiva/conflictos rechazados.
- [ ] T008 [Developer] Pruebas focales PASS para autorización, elegibilidad, cruces, repetición/concurrencia y estados relacionales; rollback ante fallo interno sigue `BLOCKED/NOT_RUN` bajo TP-015-11. No alterar esquema/triggers/permisos/datos ajenos para inyectar fallo.
- [x] T009 [Developer] Build Release y pruebas de contrato/regresión ejecutados; API publicada a DEV, OpenAPI cotejado, huella/hash y runbook registrados. Producción excluida.

## B3 — Cliente Angular

- [x] T010 [Developer] Conector y panel guiado implementados; Cancelar restaura el estado sin escritura.
- [x] T011 [Developer] IDs estructurados, selección explícita y búsqueda/captura de extremos integrados; preselección ambos chips cubierta por test Angular.
- [x] T012 [Developer] `/status`, resumen y condición de Guardar integrados.
- [x] T013 [Developer] Guardado, estados recuperables, idempotencia y Default Alerts/error saneado integrados.
- [x] T014 [Developer] Build y suite Angular PASS (18 archivos/201 pruebas); corrección del estado activo Warning incorporada, regla contrastada con fuente PreClinic. Evidencia y snapshot de la corrección en `handoffs/015-ligue-usuario-rol/DEV_REPORT.md`; retest visual/teclado independiente T021 PASS focal. Auditoría de accesibilidad completa no forma parte de este resultado.

## B4 — E2E Development y preparación QA

- [x] T015 [Developer] Preflight/smoke PASS; candidato API publicado identificado por SHA-256, Angular local por árbol SHA-256 y OpenAPI DEV cotejado.
- [x] T016 [Developer] Cuatro fixtures sintéticas propias preparadas; baselines y IDs en receipts. Cleanup exacto y postchecks PASS, ver receipts T019.
- [x] T017 [Developer] TP-015-01 asignación positiva E2E desde Faro; membresía activa y faltante, perfiles intactos, replay; postcheck y cleanup exactos PASS focal DEV.
- [ ] T018 [Developer] `PARTIAL`: Development cubrió focalmente elegibilidad, autorización, otra Aplicación activa, membresía inactiva, conflicto, Cancelar, concurrencia, revocación de pantalla y alertas; Tester añadió de forma independiente Aplicación inactiva y cinco estados de usuario no elegible/rol sin pantalla activa. TP-015-11 rollback/error incierto sigue `BLOCKED/NOT_RUN`; falta conciliar la evidencia Tester sin atribuirla a Development.
- [x] T019 [Developer] DEV_REPORT, recibos saneados, postchecks, cleanup y límites registrados.

## B5 — QA L3 independiente y cierre

- [ ] T020 [Tester] `PARTIAL / BLOCKED por indisponibilidad actual de DEV`: asignación/membresía/replay y postcheck desde Faro PASS focal; falta login destino y autorización efectiva. Reanudación 2026-12-16: el proxy HINEBA aislado carga `/api/** → 127.0.0.1:15009`, pero el intento terminó en seed porque SQL `127.0.0.1,11433` agotó conexión; `NO_FIXTURE_CREATED`, sin Save/login. Evidencia `evidence/T020-hineba-login-e2e-DF95FD4769914F9A8A707BDA07414E09.json` y detalle en `TEST_REPORT.md`. Reanudar cuando vuelvan SQL/API DEV y Angular local.
- [ ] T021 [Tester] `PARTIAL`: autorización negativa, Cancelar/contexto, conector responsive/teclado, Aplicación inactiva, cinco estados no elegibles, rol sin pantalla, membresía inactiva e integridad tienen PASS focal. También se recorrieron refs reales de Usuario/Rol desde RAG, chips, revisión y Save 201 en escritorio 1280×800 y móvil 390×844; postchecks confirmaron una membresía/UserRole y cleanup exacto sin residuo. `alert-success` visible en ambas vistas y sin overflow. Restan login efectivo en la Aplicación destino, matriz completa de alertas/accesibilidad y TP-015-11 `BLOCKED/NOT_RUN`. Recibos en `handoffs/015-ligue-usuario-rol/TEST_REPORT.md` y `evidence/T021-*`.
- [x] T022 [Coordinator] Conciliación global AC/Tasks/DEV_REPORT/TEST_REPORT actualizada en `CURRENT_TASK.md`, `QA_COVERAGE.md` y `TEST_REPORT.md`; registra los nuevos negativos QA, mantiene T020/T021 `PARTIAL` y TP-015-11 `BLOCKED/NOT_RUN`, sin declarar QA global.
- [x] T023 [Coordinator] Cierre formal por orden expresa del PO «ok cerremos el SPEC», registrado como excepción en `handoffs/015-ligue-usuario-rol/AUTHORIZATIONS.md` A-015-02 y `CLOSURE.md`. Se aceptan los residuales T008/TP-015-11, T018, T020/TP-015-01 y T021; sus resultados conservan `BLOCKED/NOT_RUN` o `PARTIAL`, sin declarar QA L3 completo.

## Dependencias y salida

| Bloque | Tasks | Depende de | Condición de salida |
|---|---|---|---|
| B1 Contrato/proveedor | T001–T004 | Instrucción directa PO de iniciar el desarrollo 2026-12-16 | Ruta, permisos, estados y modelo cotejados; cambio sin esquema. |
| B2 API/SQL | T005–T009 | B1, preflight SQL y autorización expresa de DEV | Contrato/regresiones; publicación DEV y OpenAPI cotejados. |
| B3 Angular | T010–T014 | Contrato cerrado; API publicada para integración | Flujo y build focal verificados; solo conector previsto. |
| B4 Desarrollo E2E | T015–T019 | B2+B3 y fixture propio | Recorrido real más resultados por caso, postchecks y DEV_REPORT. |
| B5 QA/cierre | T020–T023 | B4 y candidata accesible; salida normal por QA o excepción expresa PO | Cerrado por excepción PO; residuales y dictamen incompleto conservados. |

**Grafo:** B1 → B2 → B3 → B4 → B5. El gate de inicio se cumplió con la orden explícita del PO «Adelante con el desarrollo». B5 cerró por excepción PO; los resultados incompletos se conservan tal como fueron observados y no se elevan a PASS.

## Trazabilidad AC → Tasks → casos

| Criterio | Tasks | Casos |
|---|---|---|
| AC-015-01 inicio/precarga | T004, T010–T011, T014 | TP-015-01, 10 |
| AC-015-02 búsqueda explícita | T002, T005, T011, T014 | TP-015-01, 10 |
| AC-015-03 resumen | T002, T006, T012 | TP-015-01, 10 |
| AC-015-04 escritura atómica | T001–T002, T007–T009, T017–T018 | TP-015-01–02, 11 |
| AC-015-05 idempotencia | T006–T008, T018 | TP-015-03, 09, 11 |
| AC-015-06 elegibilidad | T003, T005–T008, T018 | TP-015-04–08 |
| AC-015-07 autorización | T003, T005–T008, T018 | TP-015-01, 07 |
| AC-015-08 no modificar cuenta | T007, T016–T018 | TP-015-01, 02 |
| AC-015-09 cancelación/fallos | T007–T008, T010, T013, T018 | TP-015-02, 08, 10–11 |
| AC-015-10 respuesta incierta | T006–T008, T013, T018 | TP-015-11 |
| AC-015-11 presentación/accesibilidad | T004, T010–T014, T021 | TP-015-01, TP-015-10, TP-015-12 |
| AC-015-12 inconsistencia preexistente | T001–T002, T006–T008, T018, T021 | TP-015-09 |
