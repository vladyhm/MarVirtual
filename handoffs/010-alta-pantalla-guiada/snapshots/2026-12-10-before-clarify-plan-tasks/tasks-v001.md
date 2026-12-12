# Tasks — SPEC 010 Alta guiada de Pantallas

**Input:** spec.md, plan.md, research.md, data-model.md, contracts/, tests/test-plan.md
**Estado:** borrador; no autoriza implementación hasta aprobar SPEC/Plan/Tasks y levantar gates.
**Organización:** tareas por historia; el primer caso funcional siempre es E2E AC-010-01.

## Phase 1 — Setup

**Objetivo:** confirmar alcance, referencias y candidato antes del trabajo funcional.

- [ ] T001 Inventariar suites Angular, API y fixtures aplicables a SPEC010 en specs/010-alta-pantalla-guiada/research.md; registrar rutas exactas sin cambios de código.
- [ ] T002 [P] Enlazar captura aprobada de PreClinic y piezas exactas de timeline/alerta/Guardar/Cancelar en specs/010-alta-pantalla-guiada/design-references.md.
- [ ] T003 Completar matriz de candidato, cuenta/rol QA, preparación y reset en specs/010-alta-pantalla-guiada/tests/test-plan.md sin publicar secretos.

## Phase 2 — Fundacional

**Objetivo:** resolver dependencias que bloquean todas las historias.

- [ ] T004 Identificar permiso de alta y regla server-side de alcance por Aplicación en API oficial; documentar evidencia y no cambiar grants en specs/010-alta-pantalla-guiada/research.md.
- [ ] T005 [P] Confirmar operación de selector no conversacional o proponer contrato compatible con filtros de alcance en specs/010-alta-pantalla-guiada/contracts/application-selector-v1.md.
- [ ] T006 Confirmar operación existente de escritura de Screens, persistencia idempotente y consulta de estado; cotejar DDL en specs/010-alta-pantalla-guiada/contracts/screen-registration-v1.md.
- [ ] T007 Cerrar grafo proveedor/consumidor, contrato y decisiones de alcance en specs/010-alta-pantalla-guiada/plan.md; Coordinator eleva solo decisiones materiales no resueltas.
- [ ] T008 Preparar cuenta QA autorizada, fixtures sintéticos propios y reset correlacionado en specs/010-alta-pantalla-guiada/tests/test-plan.md; no ejecutar escritura aún.
- [ ] T009 Aprobar captura visual y mapear clase/token/variante por componente en specs/010-alta-pantalla-guiada/design-references.md.

**Gate:** T004–T009, aprobación PO de SPEC/Plan/Tasks y precondiciones por caso listas antes de READY_FOR_DEV.

## Phase 3 — US1 P1 MVP: alta punta a punta

**Objetivo:** crear exactamente una Pantalla en Aplicación correcta, sin asignaciones nuevas.

**Prueba independiente:** AC-010-01 E2E real DEV primero por Development y luego ejecución independiente de Tester sobre el mismo candidato reiniciable.

- [ ] T010 [US1] Implementar contrato y prueba del selector de ApplicationId autorizado conforme a specs/010-alta-pantalla-guiada/contracts/application-selector-v1.md.
- [ ] T011 [US1] Implementar pruebas de contrato de alta, permiso, persistencia idempotente y estado en D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/Spec010ScreenRegistrationContractTests.cs.
- [ ] T012 [US1] Implementar escritura API parametrizada de una fila en security.Screens según specs/010-alta-pantalla-guiada/contracts/screen-registration-v1.md; respetar Code máximo 80, Route máximo 200 y defaults actuales, sin RoleScreens.
- [ ] T013 [US1] Integrar captura temporal, selector, resumen y confirmación con panel/timeline en MarVirtualWeb/src/app/features/access-admin/; conservar conversación y mostrar verde solo tras confirmación servidor.
- [ ] T014 [US1] Ejecutar primero AC-010-01 E2E Development en DEV con QA autorizado, 1440×900 y 390×844; comprobar una fila/vínculo/valores correctos y cero RoleScreens nuevas en specs/010-alta-pantalla-guiada/evidence/AC-010-01/.
- [ ] T015 [US1] Acreditar cleanup del fixture propio, smoke del mismo candidato, build/tests y preflight aplicable en handoffs/010-alta-pantalla-guiada/DEV_REPORT.md antes de handoff QA.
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
- [ ] T028 Completar matriz AC-010-01..09, conservar fallos/bloqueos y preparar recomendación en handoffs/010-alta-pantalla-guiada/CURRENT_TASK.md.

## Dependencias y paralelismo

- T001–T003 son preparación documental paralelizable en archivos separados.
- T004–T009 preceden READY_FOR_DEV; no paralelizar decisión de permiso/alcance con implementación de escritura.
- US1 precede todas las pruebas de borde US2–US4; el primer caso funcional es el E2E real.
- Dentro de US1, contrato API/persistencia precede UI integrada; E2E Development precede QA independiente.
- Regresión y verificación visual (T026–T027) pueden correr en paralelo tras congelar candidato y si no comparten fixture mutable.
- Pruebas SQL mutables no comparten fixture en paralelo.

## Estrategia de entrega

MVP es US1 completa con AC-010-01 Development y Tester, autorización server-side y ausencia de RoleScreens. Build o contrato aislado no acreditan MVP. Después: bordes, regresión focal y recomendación L3 de cierre.
