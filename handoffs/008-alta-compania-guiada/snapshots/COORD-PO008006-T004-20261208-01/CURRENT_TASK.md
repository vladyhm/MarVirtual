# HMS — SPEC 008 Alta de compañía guiada en Faro

**Fecha/zona:** 2026-12-08 · America/Mexico_City.  
**Estado:** `IN_DEVELOPMENT`. PO aprobó SPEC/Plan/Tasks y resolvió Q-001 el 2026-12-08 mediante PO-008-002. **Nivel:** L3.  
**Origen:** instrucción del PO en este chat. **Destino previsto:** `MarVirtualWeb/` y, solo si se acredita que hace falta una captura tipada, API DEV existente de Mantarraya.  
**Referencia SDD anterior:** SPEC007 está `CLOSED`; no se reabre ni se modifica.

**Ruta Codex verificada:** SPEC 008 · proyecto MarVirtualPlatform (D:\Proyectos\MarVirtualPlatform) · chat principal Tribu 07 ([abrir en Codex](codex://threads/01a25249-295f-7cc3-8473-e3e90aa78c77)).

## Alcance preparado

Alta guiada de una Compañía con captura separada Nombre→Código, Timeline y Alerts with Border originales PreClinic, preservación/restauración de los tres historiales, cancelación y reutilización del guardado/confirmación aprobado en SPEC007. No incluye otras altas, edición/baja, cambios de autorización, búsquedas, roles o asignaciones, login Google ni producción.

## Paquete

- [SPEC](../../specs/008-alta-compania-guiada/spec.md)
- [Clarify](../../specs/008-alta-compania-guiada/clarify.md)
- [Plan](../../specs/008-alta-compania-guiada/plan.md)
- [Tasks](../../specs/008-alta-compania-guiada/tasks.md)
- [Matriz de aceptación/test-plan](../../specs/008-alta-compania-guiada/tests/test-plan.md)
- [Referencias visuales](../../specs/008-alta-compania-guiada/design-references.md)
- [Contrato de captura propuesto](../../specs/008-alta-compania-guiada/contracts/company-registration-capture-v1.md)
- [Checklist de requisitos](../../specs/008-alta-compania-guiada/checklists/requirements.md)
- [Autorizaciones PO-008-001–004](AUTHORIZATIONS.md)

## Estado de decisiones y gates

- **Q-001 resuelta:** la propuesta técnica temporal puede persistir; no se crea compañía ni vínculo antes de Guardar. Cancelar descarta la propuesta. Véase Clarify.
- **Captura técnica:** T002 encontró que `/chat` evita query/Foundry pero añade turnos. PO-008-003 autorizó `BEGIN_CAPTURE` aditivo solo en DEV; T016 y la conexión Angular local T006 pasan verificaciones offline. Un SELECT read-only posterior observó `BEGIN_CAPTURE=1` en el SP vigente y las dos tablas operativas presentes; el recibo durable de aplicación del SP no está disponible.
- **Visual:** baseline fuente/Angular recapturado 4/4 a 1440×900 y 390×844; métricas de Alertas, botones y círculo coinciden visiblemente. Solo hay delta calculado de `outline-width` sin anillo (`outline-style:none` en ambos). No hay aún QA visual Tester en candidata.
- **Orden del PO:** T001–T003, T005–T011 y T015–T016 están completadas como decisiones, análisis, implementación local y verificaciones offline. T004 conserva su método, pero falta medir los tres historiales sintéticos en una sesión de candidata.
- **Línea base API:** el recibo durable de SPEC007 `evidence/DEV-d005-candidate-20261208/send-completion.json` registra `Enviar` exitoso/Swagger para paquete SHA `F39BC2AD3B22E2C4D67FB9D258FA9F0F84AE4D0F2D344BDDCA57BEFFB3E3E9FE`, tag `mantarraya-dev:rel-f39bc2ad…`, manifest-list `sha256:f8318da2…`, plataforma `sha256:05820705…` y config `sha256:3f720183…`. Ese recibo prueba F39 en el momento del envío; no acredita pruebas históricas posteriores ni constituye evidencia SPEC008. El PO confirmó que DEV seguía en F39 antes del intento T012 actual.
- **PO-008-005:** el PO aceptó usar para el smoke T012 el servicio DEV desplegado aunque su manifest-list/attestation difieran de Preparar. La aceptación aplica solo a este smoke; no vuelve equivalentes los digests ni autoriza otro envío.
- **T012:** Developer verificó antes del envío que el paquete existente (SHA `81E8714D40CBEEC2E635D23C96724F87C115DAFEB97246F24E5546CCDF8570E8`), tag aprobado y destino coincidían con PO-008-004; el SP `BEGIN_CAPTURE` y tablas ya estaban presentes, por lo que no se reaplicaron. `Enviar` terminó con exit 0 y Swagger PASS. Plataforma/config coinciden con PO-008-004; manifest-list `sha256:cfa22820306e887dfa7010bc06ee83dac25381436450d0275ed73be5387d4466` y attestation `sha256:4f87ae006fe2dba2150849b9918e9013c1be6111dcddd2c1c3ed4dd955f043f6` difieren de los aprobados. El PO autorizó continuar el smoke sobre el servicio ya desplegado (PO-008-005). Developer ejecutó preflight propio: A-CHAT login 200, my-screens 200, historial 200; no encontró conversación identificable como sintética (0 candidatos), no abrió conversaciones ni llamó `/view`, `/capture`, `/chat`, `/confirm` ni cancelación/rechazo. No hubo escritura de negocio ni propuesta creada; contexto propio terminó con context-clear 204/logout 200. **T012 smoke permanece PARTIAL/BLOCKED antes de `/view`** hasta identificar o preparar una conversación sintética válida dentro del alcance. Evidencia: `evidence/T012-smoke-20261208/result.json` SHA-256 `7A664B579AFCAC3F8F4B60A71EE5A573F8E3E2A638BC1311C6A08BB626A46600`; `DEV_REPORT.md` addendum SHA-256 `003A79415C42B7CC1AB84ECCAA494467D112EB36A54D8EF85C764C94F80A5C4B`.
- **QA/cierre:** no hay reporte funcional de Tester para SPEC008 y QA sigue NOT_RUN. T013 no prueba F39 ni la imagen cuyo manifest-list no coincide con la autorización. T014 espera QA o una eventual orden de cierre por excepción; el cierre formal requiere orden expresa del PO.
- **Selección activa Spec-Kit:** `.specify/feature.json` apunta a `specs/008-alta-compania-guiada`.

## Seguimiento

| Referencia | Siguiente acción | Responsable | Estado del trabajo | Dependencia y condición de salida | Evidencia y siguiente responsable | Acción manual del Product Owner |
|---|---|---|---|---|---|---|
| T004 · Tasks | Resolver preparación y medir tres historiales QA sintéticos antes/después | PO (Vladimir) | PARTIAL/BLOCKED; A-CHAT autenticó pero el preflight encontró 0 conversaciones identificables como sintéticas | Plan/test-plan requieren historiales sintéticos, pero no definen cómo crear una conversación; `/conversations/open` exige un ID existente | Resultado `evidence/T012-smoke-20261208/result.json`; revisión documentada en esta entrada | Sí: identificar una conversación sintética existente o autorizar un mecanismo concreto de preparación |
| T012 · PO-008-004/005 | Reanudar smoke desde `/view` y verificar `/capture` sin guardar compañía | PO (Vladimir) | PARTIAL/BLOQUEADO antes de `/view`; identidad divergente aceptada para smoke, fixture faltante | Requiere identificar/proveer una conversación sintética A-CHAT o autorizar su preparación mediante el flujo y efecto descritos; no abrir chats reales ni llamar `/chat` sin autorización | DEV_REPORT y `evidence/T012-smoke-20261208/result.json`; después continúa Developer | Sí: indicar fixture existente o autorizar preparación sintética acotada |
| T013 · AC-008-01..15 | QA independiente Angular, visual PreClinic y regresión focal SPEC006 | Tester | BLOCKED; QA no iniciada | Depende de T012 smoke funcional y preparación T004; no usar F39 ni probar conversaciones reales | Matriz test-plan; Tester entrega dictamen independiente a Coordinator | No por ahora |
| T014 · cierre | Conciliar resultados y emitir recomendación, preservando dictámenes | Coordinator | PENDIENTE | Depende de T013; cierre formal solo con orden del PO | CURRENT_TASK + reportes; recomendación al PO | Sí: orden formal de cierre cuando corresponda |

**Revisión de fixture T004 (2026-12-08):** `plan.md` §Preparación verificable y `test-plan.md` requieren fixtures/historias sintéticos y tres historiales seleccionados, pero no documentan un método para crear una conversación. La API `POST /api/RAG-MarVirtual/conversations/open` exige `ConversationId` no vacío y consulta una conversación existente; no crea fixtures. La preparación observada halló cero candidatos. Las autorizaciones PO-008-004/005 cubren despliegue/smoke y aceptación de identidad para smoke, pero no registran expresamente crear conversaciones de prueba. La vía normal `/chat` puede persistir mensajes y ejecutar búsqueda/Foundry; no se usará para semillar datos sin decisión del PO. No se crearon fixtures ni se ejecutó prueba en esta revisión. Para desbloquear, el PO puede identificar una conversación sintética existente de A-CHAT o autorizar explícitamente una preparación acotada por `/chat`, aceptando que agrega historial y puede invocar búsqueda/Foundry; alternativamente, debe indicar un mecanismo autorizado y su responsable.

Se mantienen los límites de PO-008-004/005: DEV existente; no producción, no permisos, guardado SPEC007 ni búsquedas durante el flujo de alta. No repetir inspecciones concluidas, Enviar ni SQL. No abrir ni leer chats reales. Snapshot anterior a esta aclaración: `snapshots/COORD-T004-fixture-gate-20261208-01/CURRENT_TASK.md` (SHA-256 preedición `5194CCD80716168DFF1118C8CB08CB2BB88D77CBA3EF2914FE97ADEC1B6BD405`); snapshot de smoke: `snapshots/COORD-T012-smoke-block-20261208-01/CURRENT_TASK.md` (SHA-256 `91CA1F0527B439D1E15DE49AD635C44BDB6EFD81C2F1B75DA28535C3F9FD2E3F`).
