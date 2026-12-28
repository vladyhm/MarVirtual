# Tasks — SPEC 017

**Estado AWAITING_PO_CLOSURE** Implementación DEV entregada. Ver reportes en el handoff 017.

## B1 · Puerta y preparación
- [x] T001 [Coordinator] Registrar aprobación conjunta SPEC/Plan/Tasks/test-plan en handoffs/017-ligue-compania-aplicacion-usuario/CURRENT_TASK.md.
- [x] T002 [Developer] Cotejar fuente oficial API, SQL DEV autenticado, permisos y referencias de diseño; registrar preflight en DEV_REPORT.md del handoff.

## B2 · Persistencia y proveedor
- [x] T003 [Developer] Crear SP versionado en API_dev/DataBase/RAG-MarVirtual/SPEC017/ con búsquedas, estado y guardado transaccional; validar bases activas y actor.
- [x] T004 [Developer] Implementar contrato y repositorio/controller en API_dev para operaciones de contracts/user-company-application-link-v1.md.
- [x] T005 [Developer] Verificar autorización, idempotencia, concurrencia y rollback; acreditar candidata y publicación DEV autorizada antes del consumidor.

## B3 · Captura guiada
- [x] T006 [Developer] [US1] Integrar conector superior en MarVirtualWeb/src/app/features/access-admin/components/entity-relationships/.
- [x] T007 [Developer] [US1] Implementar selección, precarga y edición dependiente en MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts y .html.
- [x] T008 [Developer] [US2] Integrar contrato tipado en MarVirtualWeb/src/app/features/access-admin/services/ y models/; resumen y Guardar explícito.
- [x] T009 [Developer] [US3] Implementar alertas, cancelación y consulta de estado incierto en access-admin-page.ts y .html.

## B4 · Verificación
- [x] T010 [Developer] Ejecutar pruebas unitarias, build y smoke en archivos de pruebas del módulo y registrar DEV_REPORT.md.
- [x] T011 [Developer] Entregar candidata exacta, fixtures reiniciables y evidencia de preflight/smoke en handoff para QA.
- [x] T012 [Tester] Ejecutar matriz independiente de tests/test-plan.md y registrar TEST_REPORT.md.
- [ ] T013 [Coordinator] Conciliar dictamen y solicitar decisión formal de cierre en CURRENT_TASK.md.

## Orden
T001 → T002 → T003 → T004 → T005. T006 y T007 dependen de T002 y del contrato estable; T008 y T009 dependen de T004 y T007. T010 requiere T005–T009; T011 → T012 → T013. T013 no cierra sin orden del PO.

