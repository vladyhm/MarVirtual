# Referencias visuales — SPEC 008

**Estado:** especificación visual derivada de la instrucción del PO y fuentes originales; no es comparación QA.

| Pieza | Fuente HTML | Equivalente Angular original | Clases / estructura | Uso en Faro |
|---|---|---|---|---|
| Timeline | `Plantilla/html/html/timeline.html` | `Plantilla/angular/src/app/features/pages/pages/timeline/timeline.component.html` | `.d-flex.align-items-center`; `.border-start.ps-4.py-4.border-circle.position-relative`; texto a la derecha; `timeline-date` solo si se requiere una columna previa | Bloque completo de dos filas Nombre→Código centrado horizontalmente dentro del panel izquierdo. Línea vertical original visible, sobre los centros de ambos círculos; valores a la derecha. No cambiar geometría ni estructura original. |
| Círculo | CSS original `Plantilla/angular/src/assets/css/style.css`, selector `.border-circle::before` | Mismo selector aplicado por el Timeline Angular | Punto 8 px, círculo 24 px, relleno blanco pendiente, borde/radio y posición originales | Pendiente/inválido mantiene el círculo blanco; solo dato aceptado aplica token Success `var(--bs-success)` para el relleno. No cambiar geometría ni recrear el pseudoelemento. |
| Alerta de estado única | `Plantilla/html/html/ui-alerts.html`, sección «Link Color» | `Plantilla/angular/src/app/features/pages/ui-interface/base-ui/alerts/alerts.component.html`, sección «Link Color» | Mismo elemento en el encabezado del chat; alterna `alert alert-info` y `alert alert-success`, ambos con `role="alert"`; `.alert-link` solo para enlaces reales | Info azul y texto normal en consulta; al abrir registro cambia en el mismo lugar a Success verde y texto de alta; al salir vuelve a Info. No duplicar alerta verde en el panel izquierdo ni agregar enlace ficticio. |
| Botón Guardar | `Plantilla/html/html/ui-buttons.html`, «Outline Buttons» | Clases Bootstrap de PreClinic | `btn btn-outline-success` | Acción positiva en el resumen. Reutilizar focus/hover/disabled originales. |
| Botón Cancelar | misma fuente | Clases Bootstrap de PreClinic | `btn btn-outline-primary` | En encabezado, alineado a la derecha de «Capturando compañías». Reutilizar estados originales. |

## Límites visuales

- No crear un widget Timeline nuevo ni rehacer desde cero su línea/círculo. Adaptar el markup Angular original al contenedor de conversación de Faro.
- La plantilla no tiene una variante de círculo verde completado. La solicitud específica del PO en SPEC008 pide ese estado; solo se añade clase de estado sobre el círculo original utilizando el token Success vigente, manteniendo las dimensiones y el glyph.
- La alerta no lleva cierre manual: su ciclo depende del estado real. Alerta verde significa captura abierta, no confirmación de guardado.
- Por decisión PO-008-007/010, solo la lista histórica de chats del panel izquierdo se oculta durante captura y se reemplaza por el panel de alta/seguimiento, con encabezado, Cancelar, alerta, Timeline, valores, resumen y Guardar. La franja «Entidades y sus relaciones» y sus cajas siempre permanecen visibles e intactas. Por PO-008-008, preguntas y respuestas permanecen en secuencia como mensajes del chat; la columna izquierda solo registra avance y controles, sin duplicar mensajes. Las respuestas se enrutan únicamente al paso activo. La lista histórica se restaura sin limpiar/reconsultar al salir.
- Mantener la altura/scroll accesible del chat y paneles en escritorio y móvil; no desplazar mensajes/composer a la columna del Timeline.
- Registrar en DEV/QA la captura PreClinic, captura Angular aprobada, resolución 1440×900 y 390×844, computed color/fondo/borde/fuente, teclado/foco y estados.
