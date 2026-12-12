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
- [Autorizaciones PO-008-001/002](AUTHORIZATIONS.md)

## Estado de decisiones y gates

- **Q-001 resuelta:** la propuesta técnica temporal puede persistir; no se crea compañía ni vínculo antes de Guardar. Cancelar descarta la propuesta. Véase Clarify.
- **Captura técnica:** T002 encontró que `/chat` evita query/Foundry pero añade turnos. PO-008-003 autorizó `BEGIN_CAPTURE` aditivo solo en DEV; T016 y la conexión Angular local T006 ya están implementadas y pasan pruebas offline. Runtime/SQL y candidata aún no verificados.
- **Visual:** baseline fuente/Angular recapturado 4/4 a 1440×900 y 390×844; métricas de Alertas, botones y círculo coinciden visiblemente. Solo hay delta calculado de `outline-width` sin anillo (`outline-style:none` en ambos). No hay aún QA visual Tester en candidata.
- **Orden del PO:** paquete aprobado y desarrollo iniciado. T002/T003/T005–T011/T015/T016 están completadas como análisis, implementación local y verificaciones offline; T004 conserva su método pero falta baseline en sesión QA sintética. PO-008-004 autoriza el DEV existente para aplicar SP y desplegar exactamente la candidata preparada para T012/T013.
- **Gate API:** T015 precedió al cambio de fuente. `Preparar` generó la candidata en release privado; no se había ejecutado `Enviar` ni aplicado el SP antes de PO-008-004. A partir de esta autorización se puede hacer el smoke únicamente con el paquete/tag y digests fijados en AUTHORIZATIONS.md.
- **Selección activa Spec-Kit:** `.specify/feature.json` apunta a `specs/008-alta-compania-guiada`.

## Seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Completar smoke DEV (T012) | Developer / custodio DEV | PO-008-004 autoriza DEV existente; candidata/tag/digests fijados; todavía sin runtime ni SP aplicado | Aplicar SP aditivo, enviar únicamente el paquete aprobado y verificar digest/Swagger, versión y smoke, incluida ruta `/capture`; sin producir.
| Validar baseline visual e invariantes (T003/T004/T008–T010) | Tester | Developer terminó baseline visual 4/4 y método no destructivo; no hay runtime, candidata ni baseline de tres conversaciones sintéticas | Tras T012, cotejar PreClinic en su sesión y medir cancelación exacta/éxito con historial preservado; registrar PASS/PARTIAL real. |
| QA independiente (T013) | Tester | Bloqueada hasta candidata/smoke T012; no hay dictamen QA funcional | Ejecutar AC-008-01..15 y regresión focal en Angular con dictamen propio cuando T012 esté listo. |

La aprobación del paquete no autoriza producción, despliegue de la API activa, commit/push, cambios de permisos, modificación del guardado SPEC007 ni cambios en las búsquedas.
