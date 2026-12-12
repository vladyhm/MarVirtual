# T021-Focus — composer en vista normal

Fecha: 2026-12-10 (America/Mexico_City). Estado: **PARTIAL**.

## Cambio

Se acotó el estado `:focus` al input `name="question"` dentro de `.ai-main-card .card-footer`. El borde queda `#86b7fe` y la sombra `0 0 0 .25rem rgba(13, 110, 253, .25)`. El selector no incluye la búsqueda ni otros campos.

Snapshot previo de `styles.scss`: `styles.scss.before`.

## Ejecución

- Preflight oficial: `FORM_HTTP=200 FORM_VISIBLE=true`.
- Método: `runLocalQaCase`, A-CHAT, Chromium empaquetado 159.0.8154.6, `http://localhost:4200/administracion-accesos`, viewport 1440×900.
- Tab alcanzó el composer sin activar controles; Shift+Tab movió el foco al elemento anterior y Tab regresó al composer. No se seleccionó conversación ni se abrió el alta.
- Login/my-screens/history: 200; limpieza: context-clear 204, logout 200, navegador cerrado.
- No hubo requests de negocio. La carga normal del historial fue parte del método autorizado.

## Resultado de foco y límite

La primera lectura al llegar al composer reportó border `rgb(231, 232, 235)` y box-shadow transparente. Después de Shift+Tab y Tab de regreso, la lectura reportó `:focus-visible=true`, border `rgb(134, 183, 254)` y `rgba(13, 110, 253, 0.25) ... 4px`; la captura muestra el borde azul. El script terminó PARTIAL porque su primera aserción observó el valor previo antes de la lectura final correcta. Una actualización HMR durante la sesión es una hipótesis, no una causa demostrada. No se repitió la sesión.

Outline permanece `none 0px`; la señal visible observada es borde y box-shadow. No se midió en otros viewports ni en lectores de pantalla.

## Archivos

- `styles.scss.before`: snapshot previo.
- `run-focus-normal.mjs`: escenario específico, sin tocar el runner común.
- `result.json`: proyección saneada del único recorrido.
- `composer-focused.png`: recorte del input con foco.
