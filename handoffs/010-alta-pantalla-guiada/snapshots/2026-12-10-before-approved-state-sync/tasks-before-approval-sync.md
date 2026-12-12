# Tasks — SPEC 010 Alta guiada de Pantallas

**Input:** spec.md, plan.md, research.md, data-model.md, contracts/, tests/test-plan.md
**Estado:** aprobado por el PO el 2026-12-10; preparación en curso. La aprobación permite ejecutar el alcance autorizado, pero las puertas de dependencia siguen condicionando `READY_FOR_DEV` y cualquier cambio API.
**Organización:** tareas por historia; el primer caso funcional siempre es E2E AC-010-01.
**Auditoría aplicada:** `audit-spec008-spec009.md`; Clarify: `clarify.md`.

## Phase 1 — Setup

**Objetivo:** confirmar alcance, referencias y candidato antes del trabajo funcional.

- [ ] T001 Inventariar suites Angular, API y fixtures aplicables a SPEC010 en specs/010-alta-pantalla-guiada/research.md; registrar rutas exactas sin cambios de código.
- [ ] T002 [P] Localizar y enlazar en specs/010-alta-pantalla-guiada/design-references.md las capturas PreClinic aprobadas y las piezas exactas de timeline/alerta/Guardar/Cancelar; si falta una referencia, registrar solo ese elemento como gate.
- [ ] T003 Completar matriz de candidato, cuenta/rol QA, preparación y reset en specs/010-alta-pantalla-guiada/tests/test-plan.md sin publicar secretos.

## Phase 2 — Fundacional

**Objetivo:** resolver dependencias que bloquean todas las historias.

- [ ] T004 Identificar permiso de alta y regla server-side de alcance por Aplicación en API oficial; documentar evidencia y no cambiar grants en specs/010-alta-pantalla-guiada/research.md.
- [ ] T005 [P] Confirmar operación de selector no conversacional o proponer contrato compatible con filtros de alcance en specs/010-alta-pantalla-guiada/contracts/application-selector-v1.md.
- [ ] T006 Confirmar operación existente de escritura de Screens, persistencia idempotente y consulta de estado; cotejar DDL en specs/010-alta-pantalla-guiada/contracts/screen-registration-v1.md.
- [ ] T007 Cerrar grafo proveedor/consumidor, contrato y decisiones de alcance en specs/010-alta-pantalla-guiada/plan.md; Coordinator eleva solo decisiones materiales no resueltas.
- [ ] T008 Preparar cuenta QA autorizada, fixtures sintéticos propios/IDs correlacionados, cleanup verificable y preflight SQL autenticado del entorno de Development en specs/010-alta-pantalla-guiada/tests/test-plan.md; no ejecutar escritura aún.
- [ ] T009 [Coordinator] Validar la referencia visual aprobada y mapear clase/token/variante por componente; elevar al PO solo la pieza que siga sin variante aprobada en specs/010-alta-pantalla-guiada/design-references.md.
- [ ] T031 [US1] Antes del primer cambio API, traer por el runbook vigente la referencia activa de Mac a carpeta separada; comparar sin sobrescribir API_dev y validar el mapeo de Empacar en staging, en D:/Proyectos/API_dev y handoffs/010-alta-pantalla-guiada/DEV_REPORT.md.

**Gate:** aprobación PO satisfecha. T004–T009 y T031 y precondiciones por caso deben estar listos antes de `READY_FOR_DEV`.

## Phase 3 — US1 P1 MVP: alta punta a punta

**Objetivo:** crear exactamente una Pantalla en Aplicación correcta, sin asignaciones nuevas.

**Prueba independiente:** AC-010-01 E2E real DEV primero por Development y luego ejecución independiente de Tester sobre el mismo candidato reiniciable.

- [ ] T010 [US1] Implementar contrato y prueba del selector de ApplicationId autorizado conforme a specs/010-alta-pantalla-guiada/contracts/application-selector-v1.md.
- [ ] T011 [US1] Implementar pruebas de contrato de alta, permiso, persistencia idempotente y estado en D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/Spec010ScreenRegistrationContractTests.cs.
- [ ] T012 [US1] Implementar escritura API parametrizada de una fila en security.Screens según specs/010-alta-pantalla-guiada/contracts/screen-registration-v1.md; respetar Code máximo 80, Route máximo 200 y defaults actuales, sin RoleScreens.
- [ ] T013 [US1] Integrar captura temporal, selector, resumen y confirmación con panel/timeline en MarVirtualWeb/src/app/features/access-admin/; conservar conversación y mostrar verde solo tras confirmación servidor.
- [ ] T032 [US1] Tras compilar y probar el cambio de API, congelar paquete y SHA; publicarlo en Mantarraya DEV con el runbook autorizado, conservar versión previa/rollback, cotejar rutas esperadas sin tratar Swagger como prueba funcional y registrar recibos en handoffs/010-alta-pantalla-guiada/DEV_REPORT.md.
- [ ] T014 [US1] Ejecutar primero AC-010-01 E2E Development en DEV con QA autorizado, 1440×900 y 390×844; comprobar una fila/vínculo/valores correctos y cero RoleScreens nuevas en specs/010-alta-pantalla-guiada/evidence/AC-010-01/.
- [ ] T015 [US1] Después del primer E2E, acreditar cleanup correlacionado, smoke del mismo candidato publicado, build/tests y preflight aplicable en handoffs/010-alta-pantalla-guiada/DEV_REPORT.md antes de handoff QA.
- [ ] T016 [US1] Ejecutar AC-010-01 independientemente con contexto Tester; validar candidato, cuenta, reset y captura aprobada y emitir dictamen en handoffs/010-alta-pantalla-guiada/TEST_REPORT.md.

## Phase 4 — US2 P2: selector y validación

**Objetivo:** resolver Aplicación correcta y corregir datos inválidos sin perder avance.

**Prueba independiente:** AC-010-04/05, selector único/ambiguo y validaciones por campo.

- [ ] T017 [US2] Implementar lista/búsqueda de Aplicaciones autorizadas con nombre, código e identidad, sin enviar capturas al buscador general, en MarVirtualWeb/src/app/features/access-admin/.
- [ ] T018 [US2] Implementar validaciones server-side de Code, Route, Title y SortOrder en D:/Proyectos/API_dev/Mantarraya.Auth.Api/.
- [ ] T019 [US2] Ejecutar AC-010-04/05 con ambigüedad, sin resultados, Unicode y límites 80/81, 200/201, 120/121; verificar conservación de avance en specs/010-alta-pantalla-guiada/evidence/.

## Phase 5 — US3 P2: cancelar e idempotencia

**Objetivo:** preservar chat y no duplicar al cancelar, repetir o perder respuesta.

**Prueba independiente:** AC-010-06/07 con estado previo y operación sintética propia.

- [ ] T020 [US3] Integrar cancelar y restauración de chat/selección/historial reutilizando solo mecanismo compatible en MarVirtualWeb/src/app/features/access-admin/.
- [ ] T021 [US3] Completar confirmación repetida, status tras respuesta perdida y resolución de operación en D:/Proyectos/API_dev/Mantarraya.Auth.Api/.
- [ ] T022 [US3] Ejecutar AC-010-06/07 y verificar cero insert al cancelar, una fila tras replay y conservación de conversaciones previas en specs/010-alta-pantalla-guiada/evidence/.

## Phase 6 — US4 P2: autorización y conflictos

**Objetivo:** rechazar Aplicaciones fuera de alcance y códigos duplicados sin fuga ni mutación.

**Prueba independiente:** AC-010-08/09 con control positivo/negativo y fixtures separados.

- [ ] T023 [US4] Revalidar permiso, alcance y Aplicación activa en toda escritura en D:/Proyectos/API_dev/Mantarraya.Auth.Api/.
- [ ] T024 [US4] Implementar conflicto recuperable por Code duplicado sin pérdida de propuesta en D:/Proyectos/API_dev/Mantarraya.Auth.Api/.
- [ ] T025 [US4] Ejecutar AC-010-08/09: Aplicación inexistente/fuera de alcance; Code duplicado en misma Aplicación y permitido en otra; comprobar cero filtración/escritura denegada en specs/010-alta-pantalla-guiada/evidence/.

## Phase 7 — Polish, regresión y salida

- [ ] T026 [P] Ejecutar regresión focal de altas guiadas de Compañías y Aplicaciones solo en componentes/contratos modificados y enlazar resultados en handoffs/010-alta-pantalla-guiada/DEV_REPORT.md.
- [ ] T027 [P] Comparar referencia visual desktop/móvil y documentar capturas/computed styles en handoffs/010-alta-pantalla-guiada/DEV_REPORT.md.
- [ ] T028 [US1] Verificar renderizado fiel de texto español/Unicode y autoscroll del contenedor con overflow en navegador real, desktop y móvil; complementar sin sustituir con pruebas DOM en MarVirtualWeb/src/app/features/access-admin/.
- [ ] T029 [US3] Verificar que iniciar Pantallas tras consulta ordinaria/flujo previo crea estado inicial limpio y que Cancelar/Guardar restaura el chat anterior, sin burbujas ni etapas obsoletas, en MarVirtualWeb/src/app/features/access-admin/.
- [ ] T030 Completar matriz AC-010-01..12 y `REG-010-01` después de T026–T027 y T028–T029; conservar fallos/bloqueos y preparar recomendación en handoffs/010-alta-pantalla-guiada/CURRENT_TASK.md.

## Bloques verificables (SDD v3.0)

| Bloque | Resultado funcional | Tasks | Dependencias | Aceptación | Riesgo/mitigación | Evidencia/salida |
|---|---|---|---|---|---|---|
| B-SPEC010-001 — Contratos y permisos | Política existente, selector autorizado y escritura/estado definidos; referencia activa de API comparada | T004–T007, T031 | Ninguna | No hay ciclos; no se presupone FARO_ADMIN ni endpoint inexistente; referencia de Mac y mapeo de paquete validados antes del primer cambio API | Alta sin alcance/permiso y drift del proveedor; revisión de política y paquete en staging separado | Research/contratos y comparación de fuente; salida a proveedor/consumidor |
| B-SPEC010-002 — Preparación DEV/visual/fixtures | Candidato, referencia, cuenta y fixture reiniciable listos | T001–T003, T008–T009 | B-001 para fixtures de escritura | Matriz completa; SQL preflight cuando aplica; referencia y reset exactos | Contaminación/reversión; fixture sintético con IDs registrados y cleanup correlacionado | Matriz por AC, captura fuente y checklist; listo para Development |
| B-SPEC010-003 — Alta principal | Alta de una Pantalla con ApplicationId elegido y cero RoleScreens | T010–T016, T032 | B-001, B-002; API/proveedor precede Angular consumidor; publicar antes del E2E | AC-010-01 real en DEV; paquete/hash publicado; Developer y Tester, una fila exacta, smoke mismo candidato | Duplicado/permisos; idempotencia, verificación servidor/DB y versión previa disponible para rollback | DEV_REPORT + TEST_REPORT + recibos de publicación + evidencia/cleanup propio |
| B-SPEC010-004 — Selector, errores y recuperación | Búsqueda autorizada, validación, cancelación y respuesta perdida | T017–T025 | B-001..003; casos de escritura secuenciales por fixture | AC-010-04..09 | Fuga de Aplicación, datos perdidos o duplicados; negativos y correlación | Resultados por AC; no inferir paridad entre rutas sin caso ejecutado |
| B-SPEC010-005 — Interfaz, transición y salida | Texto español/scroll, inicio limpio tras consulta, visual exacto, regresión y recomendación | T026–T030 | B-003; candidato congelado antes de QA | AC-010-10..12, `REG-010-01`, criterios visuales aprobados y cobertura preservada | Regresión o estado no visible; navegador real y Tester independiente | Evidencia desktop/móvil, matriz y recomendación; el PO conserva cierre |

## Matriz de dependencias proveedor → consumidor

| Bloque | Depende de | Proveedor | Condición de inicio | Estado |
|---|---|---|---|---|
| B-SPEC010-001 | SDD aprobado | PO/Coordinator | Aprobación de SPEC/Plan/Tasks | PASS; aprobación PO registrada en handoff |
| B-SPEC010-001 (API) | B-001 SDD aprobado | API activa de Mac / runbook vigente | T031 compara referencia en carpeta separada y valida mapeo de staging antes del primer cambio API | EN CURSO |
| B-SPEC010-002 | B-001; ruta DEV rutinaria | Development + referencia PreClinic | Permisos/alcance y contratos identificados; fixture propio preparado; no pedir al PO reconfirmar túneles/credenciales rutinarias | PENDIENTE |
| B-SPEC010-003 | B-001 y B-002 | API/SQL proveedor → UI Angular | Operaciones/contratos compatibles; preflight SQL; candidato y smoke aplicables | BLOQUEADO por gates técnicos/preparación pendientes |
| B-SPEC010-004 | B-003 | API/Angular/fixtures | E2E principal demostrado; nuevos fixtures aislados y reset por AC | PENDIENTE |
| B-SPEC010-005 | B-003 | UI/browser QA | Candidato entregado; referencia aprobada; mismo navegador y viewports | PENDIENTE |

Grafo revisado: B-001 → B-002 → B-003 → B-004/B-005. No contiene ciclos. La aprobación SDD ya está registrada; los bloques B-003 a B-005 esperan sus dependencias técnicas y visuales aplicables. T031 precede cambios API; T032 publica el candidato autorizado tras build/pruebas y precede AC-010-01.

## Dependencias y paralelismo

- T001–T003 son preparación documental paralelizable en archivos separados.
- T004–T009 preceden READY_FOR_DEV; no paralelizar decisión de permiso/alcance con implementación de escritura.
- US1 precede todas las pruebas de borde US2–US4; el primer caso funcional es el E2E real.
- Dentro de la preparación autorizada, conexiones conocidas no se elevan a pendientes del PO: Web/API usa QA_LOGIN_DEV/runLocalQaCase y su proxy existente; SQL usa el túnel `127.0.0.1,11433` y el preflight de WORKFLOW. Una falla confirmada la atiende el rol técnico y bloquea solo tareas dependientes.
- Dentro de US1, contrato API/persistencia precede UI integrada; E2E Development precede QA independiente.
- Texto/scroll de T028 y transición de T029 se validan con navegador real; DOM/jsdom solo complementa. Regresión y comparación visual (T026–T027) pueden correr en paralelo tras congelar candidato si no comparten fixture mutable.
- Pruebas SQL mutables no comparten fixture en paralelo.

## Estrategia de entrega

MVP es US1 completa con AC-010-01 Development y Tester, autorización server-side y ausencia de RoleScreens. Build o contrato aislado no acreditan MVP. Después: bordes, regresión focal y recomendación L3 de cierre.
