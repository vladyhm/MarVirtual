# Mapa visual — SPEC 006

**Fecha/zona:** 2026-12-02 · America/Mexico_City. **Estado:** referencia de diseño resuelta; correspondencia de recursos pendientes de preparación. Sin implementación ni comparación ejecutada.

## Fuentes aprobadas

- [Pantalla Figma 1:40](https://www.figma.com/design/e78LnPVn8lwFAq4PdMtpiZ/MarVirtual?node-id=1-40).
- Sección `18:336`; Badge de referencia `25:1096` y las otras cinco instancias de las cajas.
- [Propiedades del Badge entregadas por PO](references/badge-propiedades-po.png).
- [Medidas/color entregados por PO](references/badge-medidas-color-po.png).
- Lectura Figma en sesión `0d443395-d6e4-4701-92a7-c62411da6462`; captura/contexto observados por Coordinator, sin modificar el archivo. No es cotejo de producto ni QA.

La referencia específica posterior del PO es **Badge / Flat / Small / Cyan**.
El término «botón azul» no autoriza Primary, gradiente, pill u otro Badge. La
pieza conserva apariencia de Badge y recibe comportamiento accesible de botón.

## Mapa por elemento

| Elemento | Fuente/callsite actual | Referencia / valores esperados | Cambio permitido / estado |
|---|---|---|---|
| Seis cajas y conectores | `MarVirtualWeb/src/app/features/access-admin/components/entity-relationships/entity-relationships.component.html/.scss` | Figma 18:336; conservar encabezados, iconos, relación superior, orden y autoajuste aprobado. | Añadir una posición de selección por caja; no rediseñar contenedores. |
| Título de entidad | `.entity-copy h3` | Wix Madefor Display 15 px, 600, 22 px; `#1A1B22`. | Sin cambio. |
| Subtítulo / encabezado de sección | `.entity-copy p`, `.section-title` | Instrument Sans 12 px, 500, 16 px; `#4B5563`. | Sin cambio; copy estático no es selección ni dato real. |
| Selección ocupada | Figma `25:1096`, componente Badge; fuente de plantilla buscada en `Plantilla/angular/src/app/features/pages/ui-interface/base-ui/badges/badges.component.html` y `Plantilla/angular/src/assets/scss/components/_badge.scss` | `System Color/Cyan #06AED4`, blanco `#FFFFFF`, Inter 12 px, 500, line-height 18 px, letter-spacing 0; padding arriba/abajo 2 px e izquierda/derecha 8 px; radio Border md 6 px; instancia PO alto 20 px, ancho hug según etiqueta. | Exactamente la pieza solicitada. **GAP-VIS-001**: código local no acredita equivalencia; no se inventa otra variante. |
| Resultado seleccionable | `access-admin-page.html`, burbuja `bg-light rounded-3 p-3 ai-msg ai-assistant-message` | Conservar texto completo y valores efectivos vigentes de `.ai-assistant-message`: `#6C7688`, 14 px; familia/peso del original aprobados y capturados antes del cambio. | Dar acción semántica a fragmentos tipados sin recolorear, añadir marco ni cambiar tamaños. T002 debe fijar la pieza exacta reutilizable para foco/acción antes de despachar este elemento. |
| Composer | `form.input-group`, `input.form-control`, envío `btn btn-primary` + `ti ti-send` | Componentes ya aprobados en `Plantilla/angular/src/app/features/pages/ai-automation/ai-assistant/ai-assistant.component.html`; placeholder y valores actuales. | Sólo manejo de cursor/inserción. No sustituir el botón de Enviar por Cyan ni añadir controles. |
| Historial y shell | Página vigente y plantilla AI Assistant | Comportamiento/estilos actuales; Q-001. | Sin cambio visual ni funcional; no se elimina historial por esta SPEC. |

## Brechas de preparación

**GAP-VIS-001 — equivalencia de Badge.** La plantilla Angular y HTML revisadas
definen `--cyan: #00D3C7`; `_badge.scss` usa peso bold y padding
0.25rem×0.45rem. Esto no coincide con la variante PO. `#06aed4b3` en login es
un borde y no resuelve la pieza. T002/Development localizará el recurso original
exacto del kit; si no existe, Coordinator presenta sólo esta pieza al PO con
la diferencia concreta y obtiene decisión sobre su adaptación fiel. No se
modifican tokens globales ni se aproxima el color por el nombre Cyan.

La altura 20 px de instancia y el contexto 18 px de línea + padding vertical
deben cotejarse en el original para conservar geometría real; no se resuelve
cambiando fuente, altura ni padding unilateralmente. La captura PO es la base.

**GAP-FONT-001 — fuentes de QA sin Google.** Los CSS actuales importan fuentes
remotas; T002 debe localizar/copiar los archivos originales de las tres familias
aprobadas al candidato aislado y documentar hash/versión. Si no están disponibles,
queda bloqueado el cotejo visual correspondiente, sin usar fallback como PASS.

Estas brechas bloquean únicamente las piezas/casos dependientes; el paquete no
está READY_FOR_DEV por el hecho de haber fijado la referencia de Figma.

## Comprobación futura obligatoria

Development y después Tester comparan referencia/candidato en Chromium con
perfil aislado, 1440×900 y 390×844, escala 100 %, mismo estado vacío y ocupado,
incluidos homónimos y foco. Registran recortes y valores esperados/observados de
color efectivo de texto, fondo, fuente, peso, tamaño, línea, radio, dimensiones
y padding; también `::placeholder`, iconos y variantes afectadas. La fila se
puede recorrer como permite la composición aprobada en ventana estrecha, sin
desbordar la página. No hace falta un frame móvil nuevo.

Diferencia no autorizada = FAIL; comparación ausente/incompleta = BLOCKED o
PARTIAL. No reemplazar capturas base ni presentar estas lecturas como QA.
