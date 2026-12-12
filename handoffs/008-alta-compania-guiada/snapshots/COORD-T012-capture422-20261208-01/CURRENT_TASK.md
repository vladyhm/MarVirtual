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
| T004 · PO-008-006 | Verificar independientemente los tres historiales antes/después y entregar dictamen | Tester | EN CURSO; Tester activo, esperando que Developer termine el smoke sobre F3 | Fixtures listos; comparar secuencias/hash/counters con baseline sin guardar mensajes | F1 `3a7d433e-f36b-1410-89c5-007abd9c3a9b`, F2 `3e7d433e-f36b-1410-89c5-007abd9c3a9b`, F3 `457d433e-f36b-1410-89c5-007abd9c3a9b`; reporte Tester | No; autorizado por PO-008-006 |
| T012 · PO-008-004/005 | Completar smoke desde `/view` y verificar `/capture` sin guardar compañía | Developer | EN CURSO; fixtures listos; primer intento paró con `PLUS_NOT_PREPARED` antes de `/view`, sin llamadas de alta | Reintentar solo F3 con espera de estado observable; servicio ya desplegado, sin nuevo Enviar/SQL ni F39 | Developer reportará endpoints, historial y cero altas/vínculos; Tester no toca F3 hasta aviso | No; smoke aceptado por PO-008-005 |
| T013 · AC-008-01..15 | QA independiente Angular, visual PreClinic y regresión focal SPEC006 | Tester | BLOCKED; matriz completa no iniciada | Depende de T012 smoke funcional y comparación T004; no usar F39 ni conversaciones reales | Matriz test-plan; dictamen independiente a Coordinator | No por ahora |
| T014 · cierre | Conciliar resultados y emitir recomendación, preservando dictámenes | Coordinator | PENDIENTE | Depende de T013; cierre formal solo con orden del PO | CURRENT_TASK + reportes; recomendación al PO | Sí: orden formal de cierre cuando corresponda |

**Revisión y resolución de fixture T004 (2026-12-08):** `plan.md` §Preparación verificable y `test-plan.md` requieren fixtures/historias sintéticos y tres historiales seleccionados, sin método previo de creación. `POST /api/RAG-MarVirtual/conversations/open` requiere ID existente y no crea fixtures. PO-008-006 autorizó exactamente tres conversaciones nuevas sintéticas en DEV con A-CHAT. Developer informa que creó F1 `3a7d433e-f36b-1410-89c5-007abd9c3a9b`, F2 `3e7d433e-f36b-1410-89c5-007abd9c3a9b` y F3 `457d433e-f36b-1410-89c5-007abd9c3a9b`, dos mensajes por conversación, HTTP200 y AgentCalls=1 durante cada preparación. Tester ya recibió las referencias y está en curso, sin tocar F3 hasta que Developer cierre el smoke. El primer intento smoke se detuvo en `PLUS_NOT_PREPARED` antes de `/view`; no hubo llamadas de alta ni cambios de historial. Developer reintenta solo sobre F3. Mantener evidencia con IDs/refs y hashes/contadores, sin contenido ni chats reales. PO-008-005 mantiene autorizado el smoke sobre el servicio desplegado pese a la diferencia de manifest-list/attestation.

Se mantienen los límites de PO-008-004/005/006: DEV existente; no producción, no permisos, guardado SPEC007 ni búsquedas durante el alta. No repetir inspecciones concluidas, Enviar ni SQL. No abrir ni modificar chats reales. Snapshot anterior al avance de fixtures: `snapshots/COORD-PO008006-fixtures-created-20261208-01/CURRENT_TASK.md` (SHA-256 preedición `7E53852750D2C474E8D40416D0AC205260E5CB21A322A87A23B3C92000E55D7A`); Tasks (SHA-256 preedición `0290835FDF98C3AD0E758E0BB7BCF07F0FA449E9582C47A4D0010351353E204F`).
