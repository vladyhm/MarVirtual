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
- **T012:** Developer verificó antes del envío que el paquete existente (SHA `81E8714D40CBEEC2E635D23C96724F87C115DAFEB97246F24E5546CCDF8570E8`), tag aprobado y destino coincidían con PO-008-004; el SP `BEGIN_CAPTURE` y tablas ya estaban presentes, por lo que no se reaplicaron. `Enviar` terminó con exit 0 y Swagger PASS. La plataforma (`sha256:304cbfa60e8f8fa82d1f7b1c9386dc3c9cc01f1914e5db2ab1d862e020edb97d`) y config (`sha256:99d649617138d780239b1926c3a681d73a6549d70cb4f30c8add76d17a205c56`) coinciden con PO-008-004, pero el manifest-list resultante (`sha256:cfa22820306e887dfa7010bc06ee83dac25381436450d0275ed73be5387d4466`) difiere del aprobado (`sha256:0307f34fc228791395f4424fe847d18197125e14708d9c12acd1712510147f5d`) y la attestation resultante (`sha256:4f87ae006fe2dba2150849b9918e9013c1be6111dcddd2c1c3ed4dd955f043f6`) difiere del recibo Preparar (`01f75a…`). El servicio fue recreado/iniciado; hubo `curl: (52) Empty reply from server` transitorio y después Swagger respondió. Developer detuvo T012 antes del smoke por el mismatch, conforme a la instrucción del PO. No hay recibo de Enviar fabricado. Evidencia y límites: `DEV_REPORT.md`, addendum T012, SHA-256 `F4F77942D5747DC262C00A237307872495F400C6712B5B09CB74DFA86B3B004C`.
- **QA/cierre:** no hay reporte funcional de Tester para SPEC008 y QA sigue NOT_RUN. T013 no prueba F39 ni la imagen cuyo manifest-list no coincide con la autorización. T014 espera QA o una eventual orden de cierre por excepción; el cierre formal requiere orden expresa del PO.
- **Selección activa Spec-Kit:** `.specify/feature.json` apunta a `specs/008-alta-compania-guiada`.

## Seguimiento

| Referencia | Siguiente acción | Responsable | Estado del trabajo | Dependencia y condición de salida | Evidencia y siguiente responsable | Acción manual del Product Owner |
|---|---|---|---|---|---|---|
| T004 · Tasks | Medir tres historiales QA sintéticos antes/después del flujo | Tester | PARTIAL/BLOCKED; no medido en la imagen recién desplegada | Requiere decisión PO sobre discrepancia de manifest-list/attestation y smoke aceptado | Método en DEV_REPORT; entregar comparación al Coordinator | Pendiente la misma decisión de identidad de candidata |
| T012 · PO-008-004 | Resolver discrepancia entre identidad aprobada y manifest-list/attestation generados por Enviar; completar smoke solo tras decisión PO | PO (Vladimir) | PARTIAL/BLOQUEADO; Enviar exit 0/Swagger PASS, plataforma y config coinciden; manifest-list y attestation difieren; smoke detenido | Decidir si se acepta la imagen activa para smoke pese a los digests divergentes, o indicar el curso autorizado; no desplegar solo para generar recibo | DEV_REPORT addendum T012 SHA `F4F77942…`; no repetir inspección, Enviar, SQL ni smoke hasta decidir | Sí: decisión sobre aceptación de la identidad activa divergente para smoke o instrucción alternativa |
| T013 · AC-008-01..15 | QA independiente Angular, visual PreClinic y regresión focal SPEC006 | Tester | BLOCKED; QA NOT_RUN | Depende de resolución de T012 y T004; no usar F39 ni asumir que la imagen actual es la candidata aprobada | Matriz test-plan; Tester entrega dictamen por caso a Coordinator | No por ahora |
| T014 · cierre | Conciliar resultados y emitir recomendación, preservando dictámenes | Coordinator | PENDIENTE | Depende de T013; cierre formal solo con orden del PO | CURRENT_TASK + reportes; recomendación al PO | Sí: orden formal de cierre cuando corresponda |

Se mantienen los límites de PO-008-004: DEV existente; no producción, no permisos, guardado SPEC007 ni búsquedas. No ejecutar smoke/QA ni otro envío hasta resolver la discrepancia de identidad. No repetir inspecciones concluidas ni desplegar solo para fabricar recibos. Snapshot de esta actualización: `snapshots/COORD-T012-send-mismatch-20261208-01/CURRENT_TASK.md` (SHA-256 preedición `50A1BDC76D35507E291921275E683634769176FCB0FACAA0B471F1E90CCA9774`); snapshot de Tasks: `snapshots/COORD-T012-send-mismatch-20261208-01/tasks.md` (SHA-256 preedición `DB6D0C5FC9A13C903F2B4E3221BF5E5776925C75AB735F1FB0E720850D3DFAB0`).
