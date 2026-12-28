# Referencia visual — SPEC 017

Referencia aprobable del PO: diagrama superior de las capturas de la conversación. Reutilizar los elementos existentes de `MarVirtualWeb/src/app/features/access-admin/components/entity-relationships/entity-relationships.component.html`, `.scss` y `.ts`, y panel de captura de `pages/access-admin-page.html` y `.ts`.

| Elemento | Variante |
|---|---|
| Conector superior | Línea sobre tarjetas Compañías, Aplicaciones y Usuarios; botón nativo con estilo Outline Warning de conectores existentes, foco visible y aria-pressed |
| Activo | Fondo Warning del mismo conector; solo uno activo |
| Panel | Mismos pasos, coincidencias, Editar, Guardar y Cancelar de los ligues existentes |
| Alertas | alert-info para instrucciones, alert-warning para existente/inactivo o selección pendiente, alert-danger para error, alert-success solo tras confirmación |

Mantener tipografía, bordes, espaciado, iconos y comportamiento adaptable de la plantilla. Cotejar clases y variantes exactas contra la referencia existente antes de implementar. No rediseñar otras tarjetas ni conectores.

