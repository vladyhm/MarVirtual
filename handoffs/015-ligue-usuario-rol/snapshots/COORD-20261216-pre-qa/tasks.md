# Tasks — SPEC 015 Liga guiada de Usuario y Rol

**Estado:** `DRAFT`; aprobación conjunta pendiente. No iniciar tareas técnicas antes del gate.  
**Nivel:** L3. Plan de pruebas: [`tests/test-plan.md`](tests/test-plan.md).

## B1 — Contrato, proveedor y política

- [ ] T001 [Developer] Cotejar inventario técnico ya documentado con fuente oficial Mantarraya, OpenAPI DEV y esquema autorizado: determinar operación compatible, semántica de autorización, tipos/FK/constraints y capacidad transaccional de `User_AssignRole`; ejecutar el preflight SQL autenticado antes de actividad SQL DEV. Entregar matriz de rutas/objetos y resultado saneado al Coordinator; no cambiar código ni esquema en esta tarea.
- [ ] T002 [Coordinator] Cerrar DTO, rutas, estados, errores e idempotencia en `contracts/user-role-link-v1.md`, usando servicio compartido; resolver si el proveedor existente requiere adaptación o ruta versionada dentro de Mantarraya. No crear API paralela ni migración. Evidencia: contrato cotejado con fuente/OpenAPI.
- [ ] T003 [Coordinator] Cotejar política Faro vigente y decisiones SPEC012 de Roles globales, cuenta elegible y membresía. Evidencia: referencias y casos de autorización en reportes/contrato.
- [ ] T004 [Coordinator] Cotejar diseño visual de ambos conectores, estados/colores Default Alerts y teclado; confirmar cambio limitado al conector Rol–Usuario. Evidencia: `design-reference.md` con componentes/clases existentes.

## B2 — API compartida y persistencia

- [ ] T005 [Developer] Implementar búsquedas autorizadas de Usuarios elegibles y Roles de Aplicaciones activas; devolver IDs y contexto mínimo, sin credenciales/datos innecesarios.
- [ ] T006 [Developer] Implementar consulta de estado por UserId/RoleId con Aplicación derivada, asignación `MISSING`/`ASSIGNED` y membresía `ACTIVE`/`MISSING`/`INACTIVE`.
- [ ] T007 [Developer] Implementar Guardar en operación transaccional: revalidar autorización, elegibilidad, aplicación y pantallas activas; insertar membresía si falta y UserRole si falta; rechazar membresía inactiva; mapear conflictos a respuesta idempotente.
- [ ] T008 [Developer] Añadir pruebas API/SP de permiso, entradas inválidas, cruces, repetición, concurrencia y atomicidad/rollback; no usar fault injection que altere esquema o datos ajenos.
- [ ] T009 [Developer] Compilar, ejecutar regresiones de proveedor, publicar la API actualizada a DEV conforme a este paquete aprobado, cotejar OpenAPI/versión y documentar rollback/artefacto. Producción excluida.

## B3 — Cliente Angular

- [ ] T010 [Developer] Activar solo el conector Rol–Usuario y abrir panel izquierdo siguiendo los conectores aprobados; Cancelar restaura estado, chat e IDs anteriores.
- [ ] T011 [Developer] Reutilizar IDs estructurados de tarjetas; preguntar solo por el extremo faltante, permitir búsqueda y exigir selección explícita de catálogo.
- [ ] T012 [Developer] Integrar `/status` y resumen con Usuario, Rol, Aplicación derivada y membresía; mostrar Guardar solo cuando falte la asignación y no haya bloqueo.
- [ ] T013 [Developer] Integrar guardado, estado incierto, reconsulta antes de reintentar, alertas Default por resultado y errores saneados; sin botón/confirmación duplicados ni éxito prematuro.
- [ ] T014 [Developer] Añadir pruebas Angular y verificación de teclado, accesibilidad, desktop/móvil y estilos del conector; compilar el cliente y registrar evidencia focal.

## B4 — E2E Development y preparación QA

- [ ] T015 [Developer] Ejecutar preflight/smoke aplicables; fijar candidato API+Angular exacto y OpenAPI. Bloquear solo escenarios dependientes si un servicio/túnel no está disponible.
- [ ] T016 [Developer] Preparar usuario/Rol sintéticos propios, preferiblemente con membresía ya activa para el positivo y segundo usuario sin membresía para validar creación; guardar baselines e IDs protegidos en evidencia.
- [ ] T017 [Developer] Completar primero TP-015-01 desde Faro: asignación nueva end-to-end, postcheck exacto, conservar perfil y roles previos y cleanup exacto.
- [ ] T018 [Developer] Ejecutar casos de replay, membresía faltante/inactiva, estado inconsistente preexistente, cuenta/rol/aplicación/pantallas no elegibles, actor no autorizado, cancelación, fallo atómico, respuesta incierta y alertas/accesibilidad según TP-015-02–12; reportar resultado por caso, no elevar NOT_RUN.
- [ ] T019 [Developer] Emitir DEV_REPORT con candidata, pruebas, recibos saneados, postchecks y límites.

## B5 — QA L3 independiente y cierre

- [ ] T020 [Tester] Acreditar preparación propia contra candidata exacta y ejecutar TP-015-01 primero; usar fixture sintético propio independiente, autenticación rutinaria aprobada y cleanup exacto.
- [ ] T021 [Tester] Ejecutar TP-015-02–12 independientemente, informar HTTP/UI/postchecks y evidencia saneada; fallos dentro del alcance se corrigen y retestean.
- [ ] T022 [Coordinator] Conciliar cada AC, Task, DEV_REPORT y TEST_REPORT; conservar `PARTIAL`/`NOT_RUN` y riesgos sin convertirlos en PASS.
- [ ] T023 [Coordinator] Presentar al PO la recomendación de cierre con cualquier residual y su riesgo. Registrar `CLOSED` solo tras orden expresa del PO; no convertir la aceptación de un caso pendiente en QA L3 completo.

## Dependencias y salida

| Bloque | Tasks | Depende de | Condición de salida |
|---|---|---|---|
| B1 Contrato/proveedor | T001–T004 | Paquete aprobado para comenzar implementación | Ruta, permisos, estados y modelo cotejados; cambio sin esquema. |
| B2 API/SQL | T005–T009 | B1, preflight SQL y autorización de DEV del paquete | Contrato/regresiones; publicación DEV y OpenAPI cotejados. |
| B3 Angular | T010–T014 | Contrato cerrado; API publicada para integración | Flujo y build focal verificados; solo conector previsto. |
| B4 Desarrollo E2E | T015–T019 | B2+B3 y fixture propio | Recorrido real más resultados por caso, postchecks y DEV_REPORT. |
| B5 QA/cierre | T020–T023 | B4 y candidata accesible | Dictamen independiente y decisión expresa de cierre. |

**Grafo:** B1 → B2 → B3 → B4 → B5. Ninguna Task técnica está iniciada por este paquete; la aprobación conjunta es el gate de inicio.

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
