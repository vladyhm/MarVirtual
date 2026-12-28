# Tasks — SPEC 011 Alta guiada de Roles

**Estado:** aprobado por PO para implementación DEV el 2026-12-12; secuencia en ejecución conforme a gates.
**User story:** US1, crear un Rol en una Aplicación activa sin asignar accesos.
**Pruebas:** requeridas por `spec.md` y mapeadas en `tests/test-plan.md`.

## B1 — investigación y cierre de diseño

- [x] T001 Inspeccionar el API local y registrar que no se encontró endpoint de creación de Role; diferenciar `User_AssignRole` de alta de catálogo en `specs/011-alta-rol-guiada/research.md`.
- [x] T002 [Developer] Ejecutar preflight SQL DEV y documentar collation/comparación efectiva de `security.Roles.Name`, sin leer filas de negocio ni cambiar normalización; evidencia en `handoffs/011-alta-rol-guiada/evidence/T002-name-collation.md`.
- [x] T003 [Coordinator] Preparar contrato nuevo `role-registration/v1` en `contracts/role-registration-v1.md`; contempla captura temporal, confirmación, status/recovery, validación, idempotencia y persistencia sin asignaciones. No está implementado.
- [x] T004 [Coordinator] Registrar reutilización visual y funcional exacta de Pantallas, sin cambio visual, en `design-references.md` conforme a decisión PO. La comparación contra implementación se hace en T021.

## B2 — preflight y fixture DEV

- [x] T005 [Developer] Verificar preflight Web/API y SQL por rutas existentes y registrar ambiente/versión observados en `handoffs/011-alta-rol-guiada/evidence/T005-preflight.md`; no solicitar al PO accesos rutinarios.
- [x] T006 [US1] [Developer] Elegir una Aplicación existente y activa permitida sin modificarla; preparar solo el fixture de Rol sintético con Name único, baseline de `security.Roles` y cero asignaciones; guardar correlación y cleanup exacto en `handoffs/011-alta-rol-guiada/evidence/T006-fixture.md` antes de cualquier alta.

## B3 — US1 proveedor API y persistencia

**Meta:** contrato del proveedor disponible y protegido, sin crear una API paralela ni modificar asignaciones.
**Prueba independiente:** contract/unit tests de éxito, validación y autorización; la primera prueba funcional integrada sigue siendo T015.

- [x] T007 [US1] [Developer] Implementar/reutilizar el endpoint versionado en `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualRoleRegistrationController.cs` siguiendo T003; validar identidad, `FARO_ADMIN`, `ELFARO`, Aplicación activa y `Name`/`Description`.
- [x] T008 [US1] [Developer] Implementar y aplicar en SQL DEV la tabla auxiliar `MARVIRTUAL.RoleRegistrationOperations` y SP `MARVIRTUAL.Chat_RoleRegistration` para el ciclo idempotente; el SP confirma `security.Roles` en una transacción y mapea la constraint `(ApplicationId, Name)`. Incluir rollback revisado; no modificar tablas/índices de negocio, permisos ni asignaciones. Autorización PO append-only en `handoffs/011-alta-rol-guiada/AUTHORIZATIONS.md`.
- [x] T009 [US1] [Developer] Definir DTOs y estado/revisión/idempotencia de la operación en `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Models/RagMarVirtual/RoleRegistrationContracts.cs`; tras respuesta incierta, recuperar la misma operación antes de permitir otro POST.
- [x] T010 [US1] [Developer] Añadir pruebas contract/unit en `D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/RoleRegistrationContractTests.cs` para longitudes, sesión/permiso, Aplicación activa, duplicidad por Aplicación, idempotencia y cero asignaciones.
- [x] T011 [Developer] Después de las regresiones API, publicar el candidato exacto solo en `mantarraya-dev` mediante el runbook aprobado; conservar hash idéntico Preparar/Enviar y smoke/evidencia en `handoffs/011-alta-rol-guiada/evidence/T011-api-candidate.md`.

## B4 — US1 cliente Angular

**Meta:** completar captura, revisión y cancelación sin conceder accesos.
**Prueba independiente:** pruebas de servicio/componente y build local; no equivalen a integración runtime.

- [x] T012 [US1] [Developer] Añadir modelos y servicio HTTP del Role en `MarVirtualWeb/src/app/features/access-admin/models/role-registration.models.ts` y `MarVirtualWeb/src/app/features/access-admin/services/role-registration-api.service.ts`; usar `ApplicationId` estructurado una sola vez.
- [x] T013 [US1] [Developer] Integrar el flujo de captura de Role en `MarVirtualWeb/src/app/features/access-admin/services/role-registration-flow.ts` y el punto de entrada `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts`; capturar Name/Description, mostrar resumen, permitir Cancelar y consultar estado correlacionado ante respuesta perdida.
- [x] T014 [US1] [Developer] Añadir pruebas de flujo/componente en `MarVirtualWeb/src/app/features/access-admin/services/role-registration-flow.spec.ts` y `MarVirtualWeb/src/app/features/access-admin/pages/role-registration-page.spec.ts`; ejecutar build local y registrar resultados en `handoffs/011-alta-rol-guiada/DEV_REPORT.md`.

## B5 — US1 integración, bordes y QA L3

- [x] T015 [US1] [Developer] Ejecutar primero AC-011-01 en DEV con el candidato y fixture T006: alta completa, un solo Role con `Id` identity, relación y valores esperados, cero cambios a tablas de asignación y cleanup exacto; evidencia en `handoffs/011-alta-rol-guiada/evidence/T015-e2e.md`.
- [x] T016 [US1] [Tester] Repetir independientemente AC-011-01 en el candidato identificado, con fixture propio y reset verificable; dejar dictamen por capa en `handoffs/011-alta-rol-guiada/TEST_REPORT.md`.
- [x] T017 [US1] [Developer] Verificar selector único/ambiguo/sin coincidencias, Aplicación estructurada y Cancelar en `MarVirtualWeb/src/app/features/access-admin/services/role-registration-flow.spec.ts`; no crear Role al cancelar.
- [x] T018 [US1] [Developer] Verificar Name/Description 0/1/50/51 y 0/200/201, mismo Name en igual/distinta Aplicación, carrera y doble envío en `D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/RoleRegistrationContractTests.cs`.
- [x] T019 [US1] [Developer] Verificar respuesta perdida mediante la misma OperationId y conteos antes/después de `security.RoleScreens`, `security.UserRoles` y `security.ApplicationUsers`; evidencia exacta en `handoffs/011-alta-rol-guiada/evidence/T019-invariants.md`. La respuesta perdida/status de la misma operación se acredita en T019; los conteos antes/después y doble confirm concurrente se acreditan en el subcaso T018 del mismo fixture/candidato.
- [x] T020a [Developer] Añadir capacidad opt-in al runner local de QA para un probe por cada alias negativo existente (`A-SIN-CHAT`, `A-MFRIOS`) con el bearer en memoria, limitada a `role-registration/v1/open` y cancelación exacta si responde 2xx; no exponer token ni modificar producto. Entregar helper probado localmente a Tester.
- [x] T020b [Developer] Conciliar localmente el 403 observado con `[Authorize]`/policy/contrato y revisar cobertura de Application inexistente/inactiva; no repetir probes ni SQL. `DEV_REPORT.md`.
- [x] T020c [Developer] Añadir y ejecutar prueba focal aislada en `API_dev` para 403 de policy sin resolver repositorio y asserts de contrato para guards/mapping de Application; solo proyecto de tests, sin producto/SQL/deploy. Resultado `PASS` y límites anotados en `DEV_REPORT.md`.
- [x] T020d [Developer] Extender el runner local opt-in para probar ApplicationId inexistente con A-CHAT: Open idempotente por CreationRequestId, captura APPLICATION y Cancel exacto; GUID/token solo en memoria. Tests focal 11/11 PASS; helper no ejecuta requests reales.
- [ ] T020 [US1] [Tester] Ejecutar bordes L3 de autorización, unicidad, cancelación y recuperación sin repetir subcasos PASS de Development; emitir resultado propio en `handoffs/011-alta-rol-guiada/TEST_REPORT.md`. Estado actual: `PARTIAL`; ambos alias recibieron 403 focal; GUID sintético inexistente obtuvo 404 `APPLICATION_NOT_ELIGIBLE` y Cancel exacto. Application inactiva runtime `NOT_RUN` por falta de fixture.
- [x] T021a [Developer] Corregir semántica accesible del error de captura de Role (`aria-invalid` y asociación al mensaje) sin cambio visual; prueba local inválido→corregido 6/6 y build PASS. Retest independiente dinámico `PASS_FOCAL_TESTER` documentado en TEST_REPORT.
- [ ] T021 [US1] [Tester] Comparar visualmente solo componentes modificados contra la referencia aprobada en 1440×900 y 390×844; documentar color/tipografía/estados en `handoffs/011-alta-rol-guiada/evidence/T021-visual.md`. Estado `PARTIAL`: error visible, foco y scroll móvil PASS focal; T021a corrigió localmente `aria-invalid`/`aria-describedby` (6/6 y build PASS), retest dinámico independiente `PASS_FOCAL_TESTER`; cotejo offline documentado: patrón general y estilos focales coinciden, pero no se demuestra equivalencia total de pliegue/scroll y nodos. El runtime comparativo falló dos veces antes del callback/login; cero Open o requests, causa de setup indeterminada. Submit-success visual T021 `NOT_RUN` (alta completa cubierta por T016); queda operación histórica sin correlación/cleanup verificable. Los Open de retests funcionales recientes se cancelaron exactamente.

## B6 — salida

- [x] T022 [Coordinator] Conciliar AC→casos→Tasks→reportes, riesgos y gates L3 en `handoffs/011-alta-rol-guiada/CURRENT_TASK.md`; T020 `PARTIAL`, T021 `PARTIAL`, QA L3 sin PASS y SPEC abierto.
- [ ] T023 [PO (Vladimir)] Emitir orden formal de cierre si decide cerrar SPEC011; conservar en `handoffs/011-alta-rol-guiada/AUTHORIZATIONS.md` excepciones y resultados reales.

## Dependencias y paralelismo

- Orden: aprobación PO → T002/T003/T004 → T005/T006 → T007–T010 (incluye el delta SQL autorizado T008) → T011 → T012–T014 → T015 → T016 → T017–T019 → T020a → T020b/T020c/T020d → T020 → T021a → T021 → T022 → T023. T001–T019 están completos en sus capas; no saltar los bordes ni QA L3.
- No hay tareas `[P]` en este borrador: las tareas iniciales comparten contrato, fixture o archivos fuente y no se acreditó un par que pueda ejecutarse en paralelo sin conflicto.
- T001–T019 están completadas en sus capas indicadas; T020a–d completadas; T020 queda `PARTIAL`: 403 focal con ambos alias, ApplicationId inexistente 404/CANCELLED exacto; rama runtime inactiva NOT_RUN por falta de fixture. T021 sigue PARTIAL con error/foco/scroll móvil y semántica ARIA PASS focal Tester (T021a local 6/6 + build PASS), comparación visual completa/submit-success NOT_RUN y operación histórica no correlacionada; no elevar QA global. Mantener QA L3 y cierre formal pendientes, sin adelantar ni marcar QA global PASS. La persistencia auxiliar T008 se aplicó solo en DEV con rollback documentado.

## Estrategia de entrega

MVP es US1 completa: primero proveedor y candidato, luego Angular, luego E2E funcional de Developer; Tester ejecuta su recorrido independiente L3. Los casos de borde siguen después de AC-011-01. La publicación DEV está autorizada por la aprobación vigente del paquete SDD y se completó para el candidato T011 identificado. No hay commit, push ni producción.







