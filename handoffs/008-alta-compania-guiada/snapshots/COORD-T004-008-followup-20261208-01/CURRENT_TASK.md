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
- **Orden del PO:** T001–T003, T005–T011 y T015–T016 están completadas como decisiones, análisis, implementación local y verificaciones offline. T004 tiene PASS independiente Tester 3/3 de integridad de los tres historiales sintéticos en localhost:4200; no acredita el smoke T012 ni un digest de candidata/API.
- **Línea base API:** el recibo durable de SPEC007 `evidence/DEV-d005-candidate-20261208/send-completion.json` registra `Enviar` exitoso/Swagger para paquete SHA `F39BC2AD3B22E2C4D67FB9D258FA9F0F84AE4D0F2D344BDDCA57BEFFB3E3E9FE`, tag `mantarraya-dev:rel-f39bc2ad…`, manifest-list `sha256:f8318da2…`, plataforma `sha256:05820705…` y config `sha256:3f720183…`. Ese recibo prueba F39 en el momento del envío; no acredita pruebas históricas posteriores ni constituye evidencia SPEC008. El PO confirmó que DEV seguía en F39 antes del intento T012 actual.
- **PO-008-005:** el PO aceptó usar para el smoke T012 el servicio DEV desplegado aunque su manifest-list/attestation difieran de Preparar. La aceptación aplica solo a este smoke; no vuelve equivalentes los digests ni autoriza otro envío.
- **T012:** Developer verificó antes del envío que el paquete existente (SHA `81E8714D40CBEEC2E635D23C96724F87C115DAFEB97246F24E5546CCDF8570E8`), tag aprobado y destino coincidían con PO-008-004; el SP `BEGIN_CAPTURE` y tablas ya estaban presentes, por lo que no se reaplicaron. `Enviar` terminó con exit 0 y Swagger PASS. Plataforma/config coinciden con PO-008-004; manifest-list `sha256:cfa22820306e887dfa7010bc06ee83dac25381436450d0275ed73be5387d4466` y attestation `sha256:4f87ae006fe2dba2150849b9918e9013c1be6111dcddd2c1c3ed4dd955f043f6` difieren de los aprobados. El PO autorizó continuar el smoke sobre el servicio ya desplegado (PO-008-005). Developer preparó tres conversaciones sintéticas F1–F3; el smoke propio abrió F3 (`/view` 200), pero `/capture` del campo Nombre respondió HTTP 422. No se conservó body ni correlation; diagnóstico estático no determinó causa y no hubo reintento, Código, `/confirm`, cancelación/rechazo ni alta/vínculo. **T012 permanece PARTIAL/BLOCKED en el primer `/capture`**; no atribuir a esta ejecución QA de Tester ni PASS. Contexto propio terminó con context-clear 204/logout 200. Evidencia: `evidence/T004-T012-20261208/result.json` SHA-256 `56EBB504AAAB50F49C093D0C4916EE2767326674AB8002ACA58213286855339E`; `DEV_REPORT.md` SHA-256 `8DDDF2C1DC6FB1DEEFA235054596C9A764FBEFF76EFCA9B9B5AE86CBB1A5021F`.
- **QA/cierre:** no hay reporte funcional de Tester para SPEC008 y QA sigue NOT_RUN. T013 no prueba F39 ni la imagen cuyo manifest-list no coincide con la autorización. T014 espera QA o una eventual orden de cierre por excepción; el cierre formal requiere orden expresa del PO.
- **Selección activa Spec-Kit:** `.specify/feature.json` apunta a `specs/008-alta-compania-guiada`.

## Seguimiento

| Referencia | Siguiente acción | Responsable | Estado del trabajo | Dependencia y condición de salida | Evidencia y siguiente responsable | Acción manual del Product Owner |
|---|---|---|---|---|---|---|
| T004 · PO-008-006 | Conservar dictamen independiente sobre integridad de los tres historiales sintéticos | Tester | PASS 3/3; T004 cerrado | Tres `open` HTTP 200, dos mensajes cada uno, hashes iguales al baseline; cero endpoints de negocio | `evidence/TEST-T004-20261208/result.json` SHA `C4DA2AE5…`; `TEST_REPORT.md` SHA `07A1667D…` | No; autorizado por PO-008-006 |
| T012 · PO-008-004/005 | Resolver el HTTP 422 de `/capture` y completar smoke sin guardar compañía | Developer | PARTIAL/BLOCKED; A-CHAT y `/view` 200, Nombre `/capture` 422; diagnóstico estático no determinó causa | No hubo reintento/cancelación; requiere evidencia saneada suficiente antes de continuar; ningún cambio API/candidato/despliegue sin aprobación correspondiente | DEV_REPORT + `evidence/T004-T012-20261208/result.json` SHA `56EBB504…`; cero alta/vínculos | No; smoke aceptado por PO-008-005, fallo técnico pendiente |
| T013 · AC-008-01..16 | QA independiente Angular, visual PreClinic y regresión focal SPEC006 | Tester | BLOCKED; matriz integral no iniciada | T004 PASS; T012 continúa bloqueada por HTTP 422 y T017 continúa en desarrollo. Usar solo F1–F3 sintéticos | Matriz `tests/test-plan.md`; dictamen Tester pendiente | No por ahora |
| T017 · PO-008-007 | Reemplazar el historial izquierdo por panel de alta/seguimiento; mantener mensajes/composer en chat | Developer | EN CURSO; encargo activo despachado tras fallo inicial de arranque | Reutilizar Timeline Angular original; no cambiar flujo/API; restaurar historial al salir | Diff/evidencia local desktop y móvil; Tester valida AC-008-16 | No; diseño explícitamente autorizado |
| T014 · cierre | Conciliar resultados y emitir recomendación, preservando dictámenes | Coordinator | PENDIENTE | Depende de T013; cierre formal solo con orden del PO | CURRENT_TASK + reportes; recomendación al PO | Sí: orden formal de cierre cuando corresponda |

**T004/T012 (2026-12-08):** PO-008-006 autorizó y Developer creó F1 `3a7d433e-f36b-1410-89c5-007abd9c3a9b`, F2 `3e7d433e-f36b-1410-89c5-007abd9c3a9b` y F3 `457d433e-f36b-1410-89c5-007abd9c3a9b`, dos mensajes por chat. Tester comparó independientemente F1–F3: los tres conteos/hash coinciden y cada open es HTTP200; T004 PASS 3/3, sin llamadas de chat/alta ni contenido guardado. Reporte/evidencia: `TEST_REPORT.md` y `evidence/TEST-T004-20261208/result.json` SHA `C4DA2AE5…`. T012 smoke: `/view` 200, captura Nombre 422; no Código, `/confirm` ni cancelación, sin alta/vínculo. Causa exacta no determinada porque body/correlation no se conservaron; no hubo reintento. `DEV_REPORT.md` y `evidence/T004-T012-20261208/result.json` SHA `56EBB504…` preservan el resultado.

**PO-008-007/T017:** el PO aprobó mover el panel completo de alta/seguimiento a la columna izquierda, ocultando el historial mientras dura la captura; mensajes y composer permanecen en el chat. T017 fue despachada a Developer después de cerrar el diagnóstico estático de T012; se limita a Angular y reusa el Timeline original. AC-008-16 añadida para desktop/móvil y restauración del historial.

Se mantienen los límites PO-008-004/005/006/007: DEV existente; no producción, permisos, guardado SPEC007 ni cambios a búsqueda/API. No repetir inspecciones concluidas, Enviar ni SQL. No abrir ni modificar chats reales. T017 es cambio Angular local aprobado; QA independiente pendiente. Snapshot anterior al ajuste visual: `snapshots/COORD-PO008007-left-panel-20261208-01`; T004/T012 y T017 se registran en los reportes dueños.
