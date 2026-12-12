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
- **Línea base API:** el PO confirma que el API DEV no ha cambiado y permanece en F39. El recibo durable de SPEC007 `evidence/DEV-d005-candidate-20261208/send-completion.json` registra `Enviar` exitoso/Swagger para paquete SHA `F39BC2AD3B22E2C4D67FB9D258FA9F0F84AE4D0F2D344BDDCA57BEFFB3E3E9FE`, tag `mantarraya-dev:rel-f39bc2ad…`, manifest-list `sha256:f8318da2…`, plataforma `sha256:05820705…` y config `sha256:3f720183…`. Ese recibo prueba F39 en el momento del envío; no atribuye pruebas previas posteriores ni constituye evidencia SPEC008.
- **T012:** PO-008-004 autorizó el DEV existente y la candidata exacta registrada en AUTHORIZATIONS.md. La revisión de Developer encontró que el manifiesto de SPEC008 conserva `activeServiceChanged:false`/`qaStatus:NOT_RUN`; `prepare-receipt.txt` declara “API sin cambios” y no hubo `Enviar`; `send-receipt.txt` contiene solo la IP del túnel. La salida conversacional previa que mencionó Enviar no está respaldada por recibo durable. El wrapper `Estado` confirmó Swagger pero no expone identidad/tag/digest; la identidad de SPEC008 queda NO_VERIFICABLE. Según el PO, el API sigue F39. No se repetirá la inspección ni se volverá a desplegar solo para generar recibo. T012 permanece PARTIAL; smoke funcional no ejecutado.
- **QA/cierre:** no hay reporte funcional de Tester para SPEC008 y QA sigue NOT_RUN. T013 no se inicia sobre F39 como si fuera la candidata SPEC008. T014 espera dictamen QA; el cierre formal requiere orden expresa del PO.
- **Selección activa Spec-Kit:** `.specify/feature.json` apunta a `specs/008-alta-compania-guiada`.

## Seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Referencia | Siguiente acción | Responsable | Estado del trabajo | Dependencia y condición de salida | Evidencia y siguiente responsable | Acción manual del Product Owner |
|---|---|---|---|---|---|---|
| T004 · Tasks | Medir tres historiales QA sintéticos antes/después del flujo | Tester | PARTIAL; sin baseline en sesión candidata | Identidad candidata/runtime resueltos; comparación exacta lista | Método en DEV_REPORT; entrega a Coordinator | No por ahora |
| T012 · PO-008-004 | Conservar T012 PARTIAL y no atribuir F39 a SPEC008; reabrir solo si aparece evidencia ya existente de la candidata o se aprueba un destino/recibo válido | Coordinator | PARTIAL; API según PO sin cambio desde F39; SPEC008 sin evidencia durable de activación y sin smoke | No repetir inspección, SP, deploy ni smoke solo para generar recibos; no ejecutar QA sobre F39 como SPEC008 | F39 send-completion; SPEC008 candidate-manifest/prepare/send receipts y DEV_REPORT; entregar estado a Tester solo con candidata acreditada | No pedir repetir la inspección; si se requiere habilitar un recibo read-only del custodio, escalar esa capacidad concreta al PO |
| T013 · AC-008-01..15 | QA independiente Angular, visual PreClinic y regresión focal SPEC006 | Tester | BLOCKED; QA NOT_RUN | Depende de candidata SPEC008 identificada y T004 preparado | Matriz test-plan; Tester entrega dictamen por caso a Coordinator | No por ahora |
| T014 · cierre | Conciliar resultados y emitir recomendación, preservando dictámenes | Coordinator | PENDIENTE | Depende de T013; cierre formal solo con orden del PO | CURRENT_TASK + reportes; recomendación al PO | Sí: orden formal de cierre cuando corresponda |

Se mantienen los límites de PO-008-004: DEV existente y solo candidata aprobada; no producción, no nuevo digest, no despliegue adicional, no más cambios al SP, no permisos, guardado SPEC007 ni búsquedas. Snapshot previo: `snapshots/COORD-T012-F39-baseline-20261208-02/CURRENT_TASK.md` (SHA-256 `5F7FBF28BD9DFA690312D834FA81BCA3469E776A47EFAADDF1091A435FE20027`).
