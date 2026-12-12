# Research — SPEC 008

**Fecha:** 2026-12-08 · America/Mexico_City. **Estado:** revisión documental, no implementación.

## R-001 — Timeline PreClinic

- **Hallazgo:** `Plantilla/html/html/timeline.html` contiene el Timeline HTML citado por el PO. El patrón es `d-flex align-items-center` con contenido separado por `.border-start.ps-4.py-4.border-circle.position-relative`; `.border-circle::before` dibuja la línea y círculo, y el contenido va a la derecha. El CSS define punto Font Awesome sólido de 8 px, círculo de 24 px y borde del tema.
- **Angular equivalente:** `Plantilla/angular/src/app/features/pages/pages/timeline/timeline.component.html`; su CSS compilado está en `Plantilla/angular/src/assets/css/style.css`. No hay un componente Timeline equivalente existente dentro de `MarVirtualWeb`.
- **Estado verde:** plantilla define el círculo neutro únicamente. No se localizó variante de completado verde. Requisito explícito del PO autoriza una clase de estado para el círculo existente con token `--bs-success`; preserve shape, size, line and spacing from component.
- **Decisión:** reutilizar markup y estilos originales del Timeline Angular y adaptar al contenido Nombre/Código. No copiar la página demo entera ni crear componente de timeline desde cero.

## R-002 — Alerts with Border

- **HTML:** `Plantilla/html/html/ui-alerts.html`, tarjeta «Alerts with Border».
- **Angular:** `Plantilla/angular/src/app/features/pages/ui-interface/base-ui/alerts/alerts.component.html`, mismo patrón. Info: `alert alert-info alert-dismissible border border-info`; Success: `alert alert-success alert-dismissible border border-success`.
- **Decisión histórica:** originalmente se propuso usar `alert alert-info border border-info` y `alert alert-success border border-success`, sin cierre manual. Esta apariencia fue sustituida por decisión posterior PO-008-016; se conserva aquí como historial de análisis.

## R-005 — Variante Link Color de alertas (PO-008-016)

- **HTML original:** `Plantilla/html/html/ui-alerts.html`, sección «Link Color»: `.alert.alert-primary`, `.alert.alert-success`, `.alert.alert-info` con `role="alert"`; los anchors que existan usan `.alert-link`.
- **Equivalente Angular:** `Plantilla/angular/src/app/features/pages/ui-interface/base-ui/alerts/alerts.component.html`, sección «Link Color», con las mismas clases contextuales y estructura.
- **Decisión vigente:** usar `.alert.alert-info` y `.alert.alert-success` para el único aviso del encabezado; los textos actuales no tienen enlaces, por lo que no se agrega un anchor artificial. PO-008-016 sustituye únicamente la apariencia con borde propuesta en R-002/PO-008-011; permanecen su ubicación, texto, transición y semántica de estado.

## R-003 — Guardado y captura actuales

- **Cliente vigente:** `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts` usa `sendMessage` y adjunta metadata opcional de alta para el comando/respuestas. `CompanyRegistrationFlow` administra vista, propuesta, revisión vigente, confirmación/rechazo y resultado; su `confirm()` llama a la API de confirmación.
- **Contrato SPEC007:** `specs/007-alta-compania-chat/contracts/company-registration-v1.md` mantiene `/view`, `/status`, `/confirm`, `/reject`; la captura libre se enviaba a través de la integración de chat con metadata y la capa funcional correspondiente. La confirmación final es tipada/idempotente.
- **Hallazgo:** para que una respuesta de paso nunca llegue al buscador/agente, se debe observar que el backend identifica la operación antes de la ruta de consulta. Si no existe acción de captura aislada, proponer un comando de captura acotado dentro del recurso de alta existente; mantener `/confirm` inalterado. Esto se valida por fuente/contrato antes de implementación.
- **Decisión:** no permitir llamadas de búsqueda mientras alta está abierta; no modificar consultas normales fuera de ese modo.

## R-004 — Botones originales

- `Plantilla/html/html/ui-buttons.html` → «Outline Buttons»: `btn btn-outline-success` y `btn btn-outline-primary`.
- La selección de Guardar=Success y Cancelar=Primary es propuesta visual conforme a acción destructiva/no destructiva y debe cotejarse con capture/computed antes de READY_FOR_DEV. El flujo reutiliza la pieza Bootstrap original; no crea botón o CSS para sustituir variantes.

## Sin cambios fuera de alcance

No consultar ni modificar permisos/reglas de guardado, SPEC007, búsquedas, datos, API DEV ni producción durante esta fase documental.
