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
- [Autorizaciones PO-008-001–010](AUTHORIZATIONS.md)

## Estado de decisiones y gates

- **Q-001 resuelta:** la propuesta técnica temporal puede persistir; no se crea compañía ni vínculo antes de Guardar. Cancelar descarta la propuesta. Véase Clarify.
- **Captura técnica:** T002 encontró que `/chat` evita query/Foundry pero añade turnos. PO-008-003 autorizó `BEGIN_CAPTURE` aditivo solo en DEV; T016 y la conexión Angular local T006 pasan verificaciones offline. Un SELECT read-only posterior observó `BEGIN_CAPTURE=1` en el SP vigente y las dos tablas operativas presentes; el recibo durable de aplicación del SP no está disponible.
- **Visual:** baseline fuente/Angular recapturado 4/4 a 1440×900 y 390×844. T017 ya coloca pregunta/respuesta en el chat y panel de progreso a la izquierda; build y test focal 31/31 reportados por Developer. El PO-008-009 señaló que falta la línea vertical original y fijó círculos blancos pendientes/verdes al aceptar; Developer debe corregir/cotejar esa pieza y actualizar capturas desktop/móvil antes de cerrar T017. QA visual Tester en candidata aún no ejecutado.
- **Orden del PO:** T001–T003, T005–T011 y T015–T016 están completadas como decisiones, análisis, implementación local y verificaciones offline. T004 tiene PASS independiente Tester 3/3 de integridad de los tres historiales sintéticos en localhost:4200; no acredita el smoke T012 ni un digest de candidata/API.
- **Línea base API:** el recibo durable de SPEC007 `evidence/DEV-d005-candidate-20261208/send-completion.json` registra `Enviar` exitoso/Swagger para paquete SHA `F39BC2AD3B22E2C4D67FB9D258FA9F0F84AE4D0F2D344BDDCA57BEFFB3E3E9FE`, tag `mantarraya-dev:rel-f39bc2ad…`, manifest-list `sha256:f8318da2…`, plataforma `sha256:05820705…` y config `sha256:3f720183…`. Ese recibo prueba F39 en el momento del envío; no acredita pruebas históricas posteriores ni constituye evidencia SPEC008. El PO confirmó que DEV seguía en F39 antes del intento T012 actual.
- **PO-008-005:** el PO aceptó usar para el smoke T012 el servicio DEV desplegado aunque su manifest-list/attestation difieran de Preparar. La aceptación aplica solo a este smoke; no vuelve equivalentes los digests ni autoriza otro envío.
- **T012:** Developer verificó antes del envío que el paquete existente (SHA `81E8714D40CBEEC2E635D23C96724F87C115DAFEB97246F24E5546CCDF8570E8`), tag aprobado y destino coincidían con PO-008-004; el SP `BEGIN_CAPTURE` y tablas ya estaban presentes, por lo que no se reaplicaron. `Enviar` terminó con exit 0 y Swagger PASS. Plataforma/config coinciden con PO-008-004; manifest-list `sha256:cfa22820306e887dfa7010bc06ee83dac25381436450d0275ed73be5387d4466` y attestation `sha256:4f87ae006fe2dba2150849b9918e9013c1be6111dcddd2c1c3ed4dd955f043f6` difieren de los aprobados. El PO autorizó continuar el smoke sobre el servicio ya desplegado (PO-008-005). Developer preparó tres conversaciones sintéticas F1–F3; el smoke propio abrió F3 (`/view` 200), pero `/capture` del campo Nombre respondió HTTP 422. No se conservó body ni correlation; diagnóstico estático no determinó causa y no hubo reintento, Código, `/confirm`, cancelación/rechazo ni alta/vínculo. **T012 permanece PARTIAL/BLOCKED en el primer `/capture`**; no atribuir a esta ejecución QA de Tester ni PASS. Contexto propio terminó con context-clear 204/logout 200. Evidencia: `evidence/T004-T012-20261208/result.json` SHA-256 `56EBB504AAAB50F49C093D0C4916EE2767326674AB8002ACA58213286855339E`; `DEV_REPORT.md` SHA-256 `8DDDF2C1DC6FB1DEEFA235054596C9A764FBEFF76EFCA9B9B5AE86CBB1A5021F`.
- **QA/cierre:** existe reporte de Tester para T004 solamente; matriz integral T013 sigue NOT_RUN. T013 no prueba F39 ni la imagen cuyo manifest-list no coincide con la autorización. T014 espera QA o una eventual orden de cierre por excepción; el cierre formal requiere orden expresa del PO.
- **Selección activa Spec-Kit:** `.specify/feature.json` apunta a `specs/008-alta-compania-guiada`.

## Seguimiento

| Referencia | Siguiente acción | Responsable | Estado del trabajo | Dependencia y condición de salida | Evidencia y siguiente responsable | Acción manual del Product Owner |
|---|---|---|---|---|---|---|
| T004 · PO-008-006 | Conservar dictamen independiente sobre integridad de los tres historiales sintéticos | Tester | PASS 3/3; cerrado | Tres `open` HTTP 200, dos mensajes cada uno, hashes iguales al baseline; cero endpoints de negocio | `evidence/TEST-T004-20261208/result.json` SHA `C4DA2AE5…`; `TEST_REPORT.md` SHA `07A1667D…` | No; autorizado por PO-008-006 |
| T012 · PO-008-004/005 | Diagnosticar el HTTP 422 sin repetir la captura; completar solo cuando el contexto de operación sea seguro | Developer | PARTIAL/BLOCKED; A-CHAT y `/view` 200, Nombre `/capture` 422; respuesta/correlation y claves replay no se conservaron | PO-008-004/005 cubren smoke en el DEV existente, pero no hay evidencia para hacer otra captura sobre la misma vista/operación sin duplicar `/view`: faltan `viewId`, `operationId`, `clientRequestId` y error/correlation del intento original. No repetir ni crear operación nueva bajo la restricción actual | `DEV_REPORT.md` y `evidence/T004-T012-20261208/result.json` SHA `56EBB504…`; dato faltante: metadatos saneados del mismo request en telemetry existente, si aún están disponibles | No por el momento; si no existe telemetría recuperable, PO decide si autoriza un retest nuevo que incluya `/view` |
| T013 · AC-008-01..17 | QA independiente Angular, visual PreClinic y regresión focal SPEC006 | Tester | BLOCKED; matriz integral no iniciada | T004 PASS; T012 sigue bloqueada por HTTP 422; T017 local en curso. Usar solo conversaciones F1–F3 y candidato exacto acreditado | Matriz `tests/test-plan.md`; dictamen Tester pendiente | No por ahora |
| T017 · PO-008-007/008/009/010 | Panel de avance izq.; conversación en chat; entidades superiores visibles; Timeline fiel a plantilla | Developer | EN CURSO; layout conversacional local implementado, build y 31/31 tests focales reportados PASS; PO observó línea ausente y entidades superiores ocultas | Mantener visible la franja/cajas de entidades; corregir línea del Timeline y círculos blancos pendientes/verdes aceptados; capturas/computed desktop+móvil y hash; no cambiar API/guardado | Diff + evidencia visual Developer; luego Tester coteja AC-008-14/16/17 | No; ajustes visuales aprobados expresamente |
| T014 · cierre | Conciliar resultados y emitir recomendación, preservando dictámenes | Coordinator | PENDIENTE | Depende de T013; cierre formal solo con orden del PO | CURRENT_TASK + reportes; recomendación al PO | Sí: orden formal de cierre cuando corresponda |

**T004/T012 (2026-12-08):** PO-008-006 autorizó y Developer creó F1 `3a7d433e-f36b-1410-89c5-007abd9c3a9b`, F2 `3e7d433e-f36b-1410-89c5-007abd9c3a9b` y F3 `457d433e-f36b-1410-89c5-007abd9c3a9b`, dos mensajes por chat. Tester comparó independientemente F1–F3: los tres conteos/hash coinciden y cada open es HTTP200; T004 PASS 3/3, sin llamadas de chat/alta ni contenido guardado. Reporte/evidencia: `TEST_REPORT.md` y `evidence/TEST-T004-20261208/result.json` SHA `C4DA2AE5…`. T012 smoke: `/view` 200, captura Nombre 422; no Código, `/confirm` ni cancelación, sin alta/vínculo. Causa exacta no determinada porque body/correlation no se conservaron; no hubo reintento. `DEV_REPORT.md` y `evidence/T004-T012-20261208/result.json` SHA `56EBB504…` preservan el resultado.

**PO-008-007/008/009/010/T017:** solo se sustituye la lista de historial izquierda por el panel de avance; las entidades superiores permanecen visibles. Preguntas y respuestas están solo en el chat. El Timeline debe mostrar su línea vertical original, círculos blancos pendientes y verdes tras aceptar el dato. T017 continúa activa hasta corregir/cotejar y entregar evidencia desktop/móvil; AC-008-14/16/17 cubren visual, layout y experiencia conversacional.

**T004 independiente (2026-12-08):** Tester confirmó F1–F3 con HTTP 200, 2 mensajes cada una y hash coincidente con baseline; T004 PASS 3/3. Cero llamadas de negocio y contenido no almacenado. Evidencia `evidence/TEST-T004-20261208/result.json` SHA `C4DA2AE5A64435038BB8AB7A25A6718A12A18B710A16AAD4868D42623341119F`; reporte propio `TEST_REPORT.md` SHA `07A1667D246F3F18691AE323F3CC4A7656DD30E924109CD4EDDAF2965C3FCA69`. No atribuye resultado a digest de candidata/API.

**Decisión de alcance T012 (2026-12-08):** PO-008-004/005 autorizan el smoke en DEV, pero la ejecución documentada cerró el contexto y solo retuvo `viewStatus=200`, `nameCaptureStatus=422` y `NOT_CAPTURED`; no conserva respuesta/correlation ni `viewId`/`operationId`/`clientRequestId`. Por ello, una captura adicional no puede hacerse como replay acotado sin abrir un contexto/vista nuevo, lo cual contraviene «sin repetir `/view`». Primero buscar únicamente metadatos saneados del intento original en telemetría existente; no reenviar `/capture`. Si esos metadatos no existen, el PO debe decidir si autoriza un retest nuevo que incluya `/view`. Ninguna llamada se ejecutó en esta aclaración.

Se mantienen los límites PO-008-004/005/006/007/008/009/010: DEV existente; no producción, permisos, guardado SPEC007 ni cambios a búsqueda/API. No repetir inspecciones concluidas, Enviar ni SQL. No abrir ni modificar chats reales. T017 es cambio Angular local aprobado; QA independiente pendiente. Snapshot previo a PO-008-010: `snapshots/COORD-PO008010-keep-entities-20261208-01`; T004/T012 y T017 se registran en los reportes dueños.
