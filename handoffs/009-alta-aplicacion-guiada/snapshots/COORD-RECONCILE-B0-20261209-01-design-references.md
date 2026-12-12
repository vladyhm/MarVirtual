# Referencias visuales — SPEC 009

**Estado:** reutilización del flujo aprobado de Compañías; sin cambio visual solicitado. La implementación deberá conservar sus originales PreClinic y adjuntar capturas/evidencia antes de `READY_FOR_DEV`.

| Elemento | Referencia aprobada | Archivo/clase/variante a reutilizar | Uso en Aplicaciones |
|---|---|---|---|
| Entidad Aplicaciones y botón «+» | Captura «ENTIDADES Y SUS RELACIONES» adjunta por el PO en este chat el 2026-12-09; caja Aplicaciones señalada | Icono, dimensiones, borde, texto, color y estado existentes de la caja en `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html` y `.scss`; sin reemplazar ícono | Punto de inicio del mismo flujo guiado; no cambia el aspecto de la caja o franja de entidades. |
| Panel lateral/Timeline | [Mapa visual SPEC008](../../specs/008-alta-compania-guiada/design-references.md), original `Plantilla/angular/src/app/features/pages/pages/timeline/timeline.component.html` y `Plantilla/angular/src/assets/css/style.css` | `.d-flex.align-items-center`; `.border-start.ps-4.py-4.border-circle.position-relative`; pseudoelemento `.border-circle::before`; estado completado usa `var(--bs-success)` sin cambiar geometría | Dos pasos Nombre→Código y sus valores aceptados en el panel lateral; conservar composición, línea y círculos de SPEC008. |
| Alerta de estado | SPEC008, `Plantilla/html/html/ui-alerts.html` sección «Link Color» y Angular `Plantilla/angular/src/app/features/pages/ui-interface/base-ui/alerts/alerts.component.html` | `.alert.alert-info` / `.alert.alert-success`, `role="alert"`; `.alert-link` solo cuando hay enlace real | Misma alerta única del encabezado para estado normal/captura; no duplicar en panel lateral. |
| Texto de consulta normal | Interfaz Faro vigente: `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html`, elemento `<p class="text-muted">` | Texto exacto: «Escribe una consulta sobre usuarios, roles o pantallas de acceso.»; conservar clase `text-muted` | En estado normal se muestra esta microcopia existente; el indicador de alta comunica el estado de captura según la alerta aprobada. |
| Botón Guardar | SPEC008, `Plantilla/html/html/ui-buttons.html`, “Outline Buttons” | `btn btn-outline-success`; estados/foco/hover/deshabilitado originales | Acción de confirmación en el resumen de Aplicación. |
| Botón Cancelar | Misma referencia de SPEC008 “Outline Buttons” | `btn btn-outline-primary`; estados/foco/hover originales | Mismo lugar y comportamiento de cancelación del flujo Company. |
| Resumen | `MarVirtualWeb/src/app/features/access-admin/components/company-registration-summary/` y su captura de SPEC008 | Reusar estructura, tipografía, colores y espaciado actuales; adaptar solo etiquetas/valores Name y Code | Resumen previo a Guardar; no rediseñar ni presentar campos de Compañías. |

## Límites

- Preguntas y respuestas aparecen en el chat; el panel lateral muestra Timeline, valores aceptados, resumen y controles sin duplicar mensajes.
- No se modifica el diseño existente de la franja «Entidades y sus relaciones» ni la caja Compañías.
- La solicitud de paridad aplica comportamiento y presentación existente; cualquier pieza nueva sin variante original se presenta con alternativas PreClinic al PO antes de `READY_FOR_DEV`.
- Evidencia de Development y Tester debe comparar referencia e implementación en 1440×900 y 390×844, mismo navegador/estado, y documentar computed color/fondo/borde/fuente e íconos afectados.
