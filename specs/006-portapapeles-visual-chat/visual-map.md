# Mapa visual — SPEC 006

**Fecha/zona:** 2026-12-02 · America/Mexico_City. **Estado:** Badge nativo definido por Q-003; tipografía Inter de plantilla definida por Q-004. Comparación visual formal pendiente.

## Fuentes aprobadas

- [Pantalla Figma 1:40](https://www.figma.com/design/e78LnPVn8lwFAq4PdMtpiZ/MarVirtual?node-id=1-40).
- Sección `18:336`; Badge de referencia `25:1096` y las otras cinco instancias de las cajas.
- [Propiedades del Badge entregadas por PO](references/badge-propiedades-po.png).
- [Medidas/color entregados por PO](references/badge-medidas-color-po.png).
- Lectura Figma en sesión `0d443395-d6e4-4701-92a7-c62411da6462`; captura/contexto observados por Coordinator, sin modificar el archivo. No es cotejo de producto ni QA.

La referencia inicial fue **Badge / Flat / Small / Cyan**. Después el PO ordenó
**«usa lo que esta en la plantilla»**. Prevalece por Q-003 el Badge plano nativo
`badge bg-secondary`, sin Primary, gradiente, pill, soft ni outline. Recibe
comportamiento accesible de botón. Las capturas Figma se conservan como origen
y ubicación, sin forzar sus valores distintos sobre la variante autorizada.

## Mapa por elemento

| Elemento | Fuente/callsite actual | Referencia / valores esperados | Cambio permitido / estado |
|---|---|---|---|
| Seis cajas y conectores | `MarVirtualWeb/src/app/features/access-admin/components/entity-relationships/entity-relationships.component.html/.scss` | Figma 18:336; conservar encabezados, iconos, relación superior, orden y autoajuste aprobado. | Añadir una posición de selección por caja; no rediseñar contenedores. |
| Título de entidad | `.entity-copy h3` | Inter (familia base de plantilla), 15 px, 600, 22 px; `#1A1B22`. | Q-004 autoriza sólo el cambio de familia; preservar los demás valores. |
| Subtítulo / encabezado de sección y relación | `.entity-copy p`, `.section-title`, `.relation-chip` | Inter (familia base de plantilla), 12 px, 500, 16 px; `#4B5563`. | Q-004 autoriza sólo el cambio de familia; copy estático no es selección ni dato real. |
| Selección ocupada | `Plantilla/angular/src/app/features/pages/ui-interface/base-ui/badges/badges.component.html:32`, `span.badge.bg-secondary`; `Plantilla/angular/src/assets/scss/components/_badge.scss`, `_variables.scss` y CSS compilado | Cyan/Secondary `#00D3C7`, texto blanco nativo, Inter; `.badge`: tamaño `0.75em`, peso 700, padding `0.25rem 0.45rem`, radio `.3rem`, alineación middle y línea nativa. Ancho/alto derivados de clase/contexto, no fijados a Figma. T002 registra computed exactos del contexto de referencia. | **Q-003 autoriza esta pieza nativa**. Adaptar semántica de acción sin sobrescribir sus valores ni tokens globales. GAP-VIS-001 RESUELTA. |
| Resultado seleccionable | `access-admin-page.html`, burbuja `bg-light rounded-3 p-3 ai-msg ai-assistant-message` | Conservar texto completo y valores efectivos vigentes de `.ai-assistant-message`: `#6C7688`, 14 px; familia/peso del original aprobados y capturados antes del cambio. | Dar acción semántica a fragmentos tipados sin recolorear, añadir marco ni cambiar tamaños. T002 debe fijar la pieza exacta reutilizable para foco/acción antes de despachar este elemento. |
| Composer | `form.input-group`, `input.form-control`, envío `btn btn-primary` + `ti ti-send` | Componentes ya aprobados en `Plantilla/angular/src/app/features/pages/ai-automation/ai-assistant/ai-assistant.component.html`; placeholder y valores actuales. | Sólo manejo de cursor/inserción. No sustituir el botón de Enviar por Cyan ni añadir controles. |
| Historial y shell | Página vigente y plantilla AI Assistant | Comportamiento/estilos actuales; Q-001. | Sin cambio visual ni funcional; no se elimina historial por esta SPEC. |

## Brechas de preparación

**GAP-VIS-001 — resuelta por Q-003.** La plantilla Angular y HTML revisadas
definen `--cyan: #00D3C7`; `_badge.scss` usa peso bold y padding
0.25rem×0.45rem. Esto no coincide con la variante PO. `#06aed4b3` en login es
un borde. El PO resolvió la diferencia ordenando usar la plantilla. Se encontró
la pieza plana nativa `badge bg-secondary` en su catálogo Angular. T002 conserva
código/reglas y registra computed; no se modifican tokens globales. No queda
decisión pendiente sobre el color de esta pieza.

La altura 20 px y los otros valores de instancia Figma son antecedentes de la
consulta, no límites que imponer al Badge nativo tras Q-003. Su geometría y
tipografía se toman de la plantilla, con captura/computed de origen.

**GAP-FONT-001 — cerrada como decisión de diseño por Q-004.** El componente usa
la familia base Inter de la plantilla. La app y plantilla declaran Inter mediante
importación remota Google; el runner bloquea Google para demostrar que el flujo no
depende de ese servicio. Esto no certifica carga de Inter offline ni sustituye la
comparación de apariencia. Tester registrará familia CSS computada y
render/captura; una fuente fallback observada no será PASS visual.

La medición/carga real y las capturas formales siguen pendientes, pero no hay bloqueo de decisión tipográfica. La preparación faltante bloquea únicamente las piezas/casos dependientes; el paquete no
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

## Evidencia de implementación Development — 2026-12-02

Figma 1:40 y 18:350 se compararon con la tarjeta Angular en viewports de
1440×900 y 390×844. La composición conserva icono/texto en fila y coloca el
Badge nativo `badge bg-secondary` centrado debajo; tarjeta de 74 px. Edge
computed: fondo cian `rgb(0, 211, 199)`, texto blanco, 10.5 px/700, radio
4.8 px, padding 3.675×6.825 px; familia CSS declarada `Inter, Arial, Helvetica,
sans-serif`. CDP informa Arial como fuente renderizada porque el test bloquea
Google Fonts. Capturas y computed:
`handoffs/006-portapapeles-visual-chat/evidence/suite-All-20261202-182207/visuals/`.
Por esa limitación de carga, la conformidad tipográfica renderizada permanece
PARTIAL; no se descargó una fuente ni se alteraron colores/tokens aprobados.
