# Tasks: Alta guiada de Aplicaciones en Faro

**Input**: [SPEC](spec.md), [Plan](plan.md), [Research](research.md), [Modelo de datos](data-model.md), [Contratos](contracts/)  
**Estado**: SPEC/Plan/Tasks aprobadas el 2026-12-09; ampliación de publicación DEV autorizada en PO-009-001 el 2026-12-09. Incluye únicamente `mantarraya-dev`; producción, commit y push excluidos.

## Phase 1: Setup — B0

**Purpose**: preparar referencias, destinos y prerequisitos comprobables.

- [ ] T001 [P] Confirmar las fuentes/variantes aprobadas en `design-references.md` antes de `READY_FOR_DEV`; completar captura Application ejecutable desktop/móvil y computed styles después de T032. La captura dependiente no bloquea la preparación/publicación del proveedor T031/T032; sin inventar referencia ni autorizar rediseño.
- [ ] T002 [P] Revalidar Git/rama/HEAD y estructura efectiva de `D:/Proyectos/API_dev/Mantarraya.Auth.Api`, sin modificarla; documentar en `handoffs/009-alta-aplicacion-guiada/CURRENT_TASK.md` destinos, estado observado y compatibilidad relevante.

## Phase 2: Foundational — B0/B1/B2

**Purpose**: cerrar los contratos de acceso y persistencia que bloquean las cuatro historias.

- [ ] T003 Ejecutar preflight SQL DEV independiente para la base, usuario y permisos mínimos requeridos antes de cualquier tarea de SQL; registrar evidencia sin secretos en `handoffs/009-alta-aplicacion-guiada/CURRENT_TASK.md` y bloquear solo tareas SQL si falla.
- [ ] T004 Verificar y alinear gate CHAT, identidad y `applicationId` por operación en `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualApplicationRegistration.cs` y `D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/002_RAGMarVirtual_ChatProcedures.sql`; autorizar a quien tenga CHAT y rechazar controles negativos sin depender de UI.
- [ ] T005 [P] Definir/confirmar marcador temporal, propietario, aplicación, flujo, `creationRequestId`, estado y expiración en `D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/SPEC009/001_GuidedConversationLifecycle.sql`, con rollback en `D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/SPEC009/002_GuidedConversationLifecycleRollback.sql` solo si no hay estructura existente con igual límite seguro.
- [ ] T006 Implementar `POST /api/RAG-MarVirtual/guided-conversation/v1/open` en `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/GuidedConversationController.cs` y `D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/002_RAGMarVirtual_ChatProcedures.sql`; crear en una transacción idempotente conversación, comando, primera pregunta, estado de flujo y marcador temporal para `creationRequestId`; probar reintento sin duplicados y no marcar chats ordinarios.

## Phase 3: User Story 1 — Capturar Aplicaciones (P1) — B1/B3

**Goal**: capturar Nombre→Código, revisar resumen y crear exactamente un registro solo tras Guardar.  
**Independent Test**: completar una alta sintética libre y confirmar una sola fila con valores capturados y defaults reales.

- [ ] T007 [P] [US1] Definir DTOs request/response, errores estables y versión en `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Models/RagMarVirtual/ApplicationRegistrationContracts.cs` conforme a `contracts/application-registration-v1.md`.
- [ ] T008 [US1] Implementar SP parametrizado de alta/idempotencia en `D:/Proyectos/API_dev/DataBase/security.Application_Create.StoredProcedure.sql`; en Guardar comprobar Code único de forma atómica dentro de la operación final, devolver conflicto Code para `409`, validar requeridos/máximos Name `nvarchar(100)` / Code `nvarchar(50)`, conservar defaults Id/IsActive/CreatedAt y resolver reintentos por `operationId`; no consultar duplicados durante Capture.
- [ ] T009 [US1] Implementar controlador versionado y autorización CHAT en `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualApplicationRegistration.cs`, sin ejecutar búsqueda al capturar y con consulta de estado antes de reintentar un resultado ambiguo.
- [ ] T010 [US1] Implementar acceso Dapper al SP y traducción de conflictos/resultado en `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Data/ApplicationRegistrationRepository.cs`; no registrar valores sensibles ni exponer errores SQL.
- [ ] T011 [P] [US1] Crear modelos tipados del flujo Application, etapa, revisión y propuesta en `MarVirtualWeb/src/app/features/access-admin/models/application-registration.models.ts`.
- [ ] T012 [US1] Crear cliente HTTP del contrato versionado y manejo de estados/error en `MarVirtualWeb/src/app/features/access-admin/services/application-registration-api.service.ts`.
- [ ] T013 [US1] Implementar transición Nombre→Código, consumo exclusivo de respuestas del paso activo, resumen, Guardar explícito y recuperación por `operationId` en `MarVirtualWeb/src/app/features/access-admin/services/application-registration-flow.ts`.
- [ ] T014 [US1] Integrar inicio por «+» de Aplicaciones, comando y preguntas/respuestas en el chat, y resumen/acciones en el panel lateral mediante `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts`, `.html` y `.scss`; conservar texto del composer si no está vacío.
- [ ] T015 [US1] Agregar pruebas para límites, resumen con Code ya existente sin lookup en Capture, `409` al Guardar con propuesta preservada, carrera por Code único, permiso CHAT, cero insert antes de Guardar y reintento/consulta de estado en `D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/ApplicationRegistrationTests.cs` y `MarVirtualWeb/src/app/features/access-admin/services/application-registration-flow.spec.ts`.

## Phase 4: User Story 2 — Cancelar o recuperarse del error (P1) — B1/B2/B3

**Goal**: mantener datos aceptados ante rechazo y volver al contexto previo sin crear Aplicación.

- [ ] T016 [US2] Implementar estados de rechazo, cancelación y expiración, preservando la propuesta recuperable y evitando éxito prematuro en `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualApplicationRegistration.cs` y su persistencia asociada.
- [ ] T017 [US2] Integrar recuperación de error/timeout y preservación de valores aceptados en `MarVirtualWeb/src/app/features/access-admin/services/application-registration-flow.ts` y `application-registration-api.service.ts`.
- [ ] T018 [US2] Integrar la operación única `POST /api/RAG-MarVirtual/guided-conversation/v1/cancel` para descartar propuesta y conservar mensajes de conversación previamente seleccionada en `MarVirtualWeb/src/app/features/access-admin/services/application-registration-flow.ts` y `MarVirtualWeb/src/app/features/access-admin/services/company-registration-flow.ts`.
- [ ] T019 [US2] Verificar error de validación, Code duplicado, timeout/resultado ambiguo y carrera Guardar/Cancelar en `D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/ApplicationRegistrationRecoveryTests.cs` y `MarVirtualWeb/src/app/features/access-admin/services/application-registration-flow.spec.ts`; comparar persistencia sintética antes/después.

## Phase 5: User Story 3 — Ver el avance y estado (P2) — B3

**Goal**: mostrar etapa, datos aceptados y modo de chat en el panel lateral, sin duplicar mensajes.

- [ ] T020 [P] [US3] Implementar el estado normal/en alta, datos aceptados, etapas Nombre→Código→Resumen y acciones de flujo en el panel lateral de `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html` y `.ts`.
- [ ] T021 [US3] Verificar responsive escritorio 1440×900 y móvil 390×844, accesibilidad/estados y fidelidad con referencia PreClinic en `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.scss` y componente de resumen reutilizado; no rediseñar elementos.
- [ ] T022 [US3] Verificar preguntas/respuestas solo en el chat, sin doble presentación en el panel y sin llamadas de búsqueda durante la captura con pruebas focales de `MarVirtualWeb/src/app/features/access-admin/`.

## Phase 6: User Story 4 — Paridad de cancelación Compañías/Aplicaciones (P2) — B2/B3

**Goal**: «+» sin selección seguida de Cancelar elimina el chat temporal y su comando únicamente para ambos flujos.

- [ ] T023 [US4] Implementar el coordinador reusable y su registro de handlers para la única apertura/cancelación pública, verificando CHAT, propietario, aplicación, flowKind registrado y marcador en `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/GuidedConversationController.cs`, `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Data/GuidedConversationRepository.cs`, `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Services/GuidedConversationLifecycleService.cs` y `D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/SPEC009/003_GuidedConversation_CancelTemporary.StoredProcedure.sql`; descartar propuesta y borrar solo el chat temporal con transacción/idempotencia.
- [ ] T024 [US4] Invocar la operación única de cancelación desde Application y Company solo cuando aplique; eliminar conversación temporal de «+» sin selección y conservar conversación ya seleccionada en `MarVirtualWeb/src/app/features/access-admin/services/application-registration-flow.ts`, `MarVirtualWeb/src/app/features/access-admin/services/company-registration-flow.ts` y `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts`.
- [ ] T025 [US4] Probar cancelación repetida, dueño/app/flujo distintos, flowKind no registrado, marcador ausente, chat ordinario, conversación previa y confirmación concurrente en `D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/GuidedConversationCancellationTests.cs`; verificar que no se borre ningún historial fuera del temporal.
- [ ] T026 [US4] Verificar ambos «+» con composer vacío y con borrador, cancelación y restauración exacta de IDs/selección/mensajes previos en pruebas Angular/API de `MarVirtualWeb/src/app/features/access-admin/`.

## Phase 7: Polish, integración y puertas L3 — B4

- [ ] T027 Ejecutar build, pruebas técnicas y regresiones relevantes de Faro/HINEBA para la candidata API exacta en `D:/Proyectos/API_dev/`; preparar paquete/entrega solo con autorización y registrar resultado en `handoffs/009-alta-aplicacion-guiada/DEV_REPORT.md`.
- [ ] T028 Completar smoke Web desde `http://localhost:4200` por la ruta API/DEV vigente; atribuir evidencia a candidata solo si identificada y registrar visual desktop/móvil, preflight SQL, fixtures/reset y limitaciones en el handoff DEV.
- [ ] T029 Verificar todos los casos de `tests/test-plan.md`, preparar acceso y fixtures reiniciables y dejar entrega HMS de Coordinator a Tester L3; Tester registra ejecución y dictamen propios en `handoffs/009-alta-aplicacion-guiada/TEST_REPORT.md`.
- [ ] T030 Corregir defectos dentro de alcance y ejecutar retests focalizados/regresiones vinculadas preservando resultados anteriores y snapshots en `handoffs/009-alta-aplicacion-guiada/`.
- [x] T031 [B4/API] Preparar la entrega del API aprobado: Traer referencia activa a carpeta aparte, comparar, ejecutar pruebas API/regresiones relevantes, validar staging de `Mantarraya.Auth.Api`/`Utilerias`/`Hineba.AlphaInventory`, registrar manifiesto, SHA256 del paquete congelado, precondiciones SQL y plan de rollback. No editar la referencia descargada ni reconstruir o sustituir el paquete identificado. No ejecutar Preparar/Enviar en T031.
- [ ] T032 [B4/API] Cotejar por GET el OpenAPI activo: si ya acredita una entrega compatible, no redesplegar. De lo contrario, recalcular SHA256 y confirmar identidad con el paquete congelado de T031; ejecutar `Preparar`, y si pasa, `Enviar` una sola vez el mismo paquete a `mantarraya-dev`. Verificar health/Swagger y los seis métodos/rutas de `guided-conversation` y `application-registration`. Si falla un gate antes de Enviar, no publicar; si falla el arranque/health/contrato posterior, revertir según runbook y dejar T032 BLOCKED/PARTIAL. No producción, `.env.dev`, Azure, roles, commit ni push.
- [ ] T033 [B4/DEV] Preparar fixtures sintéticos y reset/reinicio; retomar T001 para capturar el flujo ejecutable, completar pruebas DEV dependientes T015/T019/T021 y ejecutar smoke T028 sobre la versión y paquete identificados. Registrar cada caso y handoff; Tester inicia T029 solo tras candidata, smoke y preparación L3 completos.

## Dependencias de fase

- B0 (`T001`–`T003`) precede a cualquier cambio; SQL dependiente no inicia sin su preflight autenticado.
- B1/B2 (`T004`–`T006`) bloquean las historias que crean o eliminan datos.
- US1 requiere contratos, SP y API (`T007`–`T010`) antes de integración Angular (`T011`–`T015`).
- US2 depende de estados y soporte API de US1; no elimina una aplicación ni conversación ya confirmada.
- US3 puede avanzar en paralelo con capa visual de US1 tras recibir el modelo de estado acordado; cambio visual depende del mapa/referencia aprobados.
- US4 depende de marcador y operación segura (B2), luego de adaptación de ambos flujos; no modifica otras reglas de Company.
- B4 requiere integración de B1/B2/B3; QA Tester requiere `READY_FOR_QA`, candidata exacta, smoke Developer, fixtures/reset y acuse independiente.

## Oportunidades paralelas

- `T001` y `T002`; los DTO/modelos `T007` y `T011` una vez cerrado el contrato.
- La capa API de alta y componentes UI pueden desarrollarse en paralelo solo tras aprobar contratos y completar sus prerequisitos; integran antes de `T015`.
- No paralelizar inserción/cancelación SQL mientras esté pendiente el preflight, ni compartir un mismo archivo Angular entre tareas concurrentes.

## Estrategia incremental

La primera entrega funcional comprende US1 y el mínimo soporte de estado/API necesario para guardar de forma segura. US2 es condición de seguridad/recuperación del flujo antes de promoción; US3 y US4 completan experiencia y paridad. No se declara usable una historia cuyo contrato proveedor esté incompleto. Todas las fases permanecen propuestas hasta aprobación expresa de SPEC, Plan y Tasks.
