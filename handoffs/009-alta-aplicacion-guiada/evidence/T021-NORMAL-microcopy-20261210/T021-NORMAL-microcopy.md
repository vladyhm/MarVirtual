# T021-NORMAL — microcopy del composer y texto text-muted

Fecha: 2026-12-10 America/Mexico_City. Método oficial `runLocalQaCase`, A-CHAT. Preflight Web: formulario HTTP 200 y visible. Ruta observada `/administracion-accesos`; estado normal, sin conversación seleccionada ni alta. No se pulsó «+». No hubo endpoints de negocio; únicamente auth refresh, my-screens, conversations/list y limpieza de sesión.

## Resultado por viewport

En 1440×900 y 390×844, el DOM presenta el placeholder `Escribe tu consulta sobre accesos…`, `aria-label="Consulta para el asistente"`, input vacío, y el mensaje `.ai-chat > p.text-muted`: `Escribe una consulta sobre usuarios, roles o pantallas de acceso.`. Ambos mensajes son visibles. El texto `.text-muted` envuelve a dos líneas en móvil.

Estilos computados en ambos tamaños: input/placeholder `rgb(108, 118, 136)`, placeholder opacity `1`, fondo `rgb(255, 255, 255)`, borde `rgb(231, 232, 235)`, fuente `14px`, line-height `21px`. El helper `.text-muted` conserva la clase, color `rgb(108, 118, 136)`, fuente `14px`, line-height `21px`.

La captura del composer móvil muestra el placeholder visualmente recortado por el ancho disponible; el atributo DOM conserva el microcopy completo y el nombre accesible está presente. Esto es una observación de layout, no un dictamen WCAG. No se hicieron pruebas de contraste normativa, teclado, foco ni lector de pantalla.

## Evidencia

- Script: `T021-NORMAL-microcopy-20261210/capture-normal-composer.mjs`.
- Recibo: `T021-NORMAL-microcopy-20261210/run-01/result.json`.
- Capturas saneadas del composer: `run-01/desktop-1440x900-composer.png`, `run-01/mobile-390x844-composer.png`.
- Capturas saneadas del texto vacío `.text-muted`: `run-01/desktop-1440x900-text-muted.png`, `run-01/mobile-390x844-text-muted.png`.

La prueba se limitó a vista normal y microcopy; no repitió Tab/Shift+Tab ni abrió alta.
