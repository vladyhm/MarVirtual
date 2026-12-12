# T021-Focus — comprobación final del composer

Fecha: 2026-12-10 (America/Mexico_City). Estado: **PARTIAL**.

Se reutilizó el escenario oficial `runLocalQaCase`, sin reiniciar Angular ni cambiar el runner. Preflight PASS (`FORM_HTTP=200 FORM_VISIBLE=true`); A-CHAT; Chromium 159.0.8154.6; vista `/administracion-accesos` en 1440×900. La página llegó a `networkidle`; `Tab` alcanzó el composer, `Shift+Tab` pasó al control anterior y `Tab` volvió al composer. No se activaron controles, no se seleccionó conversación ni se abrió el alta.

En una sola lectura con el composer activo y `:focus-visible=true`, `getComputedStyle` informó borde `rgb(231, 232, 235)` y sombra transparente, no los valores esperados Bootstrap. La captura de esa misma sesión muestra borde azul. La lectura y la captura discrepan; causa no determinada. Esto no confirma el foco Bootstrap y T021-Focus queda PARTIAL. No habrá más intentos.

Login, my-screens e historial: 200. Cleanup: context-clear 204, logout 200, Chromium cerrado. Sin requests de negocio; el historial fue la carga normal autorizada. Sin alta ni conversación seleccionada.

Archivos: `styles.scss.snapshot` conserva la fuente local de referencia; `run-focus-final.mjs` es el escenario aislado; `result.json` conserva solo estados y estilos saneados; `composer-focused.png` es la captura del composer.

## Diagnóstico de la discrepancia (una ejecución focal)

Se inspeccionó el escenario antes de ejecutarlo: el muestreo de estilos era una evaluación y la captura venía después como una llamada aparte. La ejecución diagnóstica tomó en una sola evaluación el elemento activo, `:focus-visible`, outline, border, box-shadow y rectángulo; capturó inmediatamente después el mismo input.

Resultado: el input `name=question` estaba activo y `:focus-visible=true`; rect `x=485.5, y=849, width=841.5, height=38`. La lectura inmediata dio border `rgb(229, 231, 235)` y shadow `rgba(13, 110, 253, 0.008) 0px 0px 0px 0.0974271px`. La captura del mismo input muestra borde azul. La fuente Bootstrap define una transición de `border-color` y `box-shadow` de `.15s ease-in-out`, y la regla base de foco fija `#86b7fe` y `0 0 0 .25rem rgba(13,110,253,.25)`. Los valores fraccionarios medidos son evidencia de la transición todavía en curso al muestrear; la captura ocurrió después mientras terminaba. Esto explica la discrepancia de timing, sin demostrar un valor final computed en una segunda lectura.

La sesión cerró con context-clear 204/logout 200 y Chromium cerrado; sin requests de negocio, apertura de alta, selección de conversación ni controles activados. El comando de lanzamiento emitió un error de binding en el guard PowerShell `Test-Path`; el escenario sí se ejecutó exactamente una vez y su código salió 2 por la aserción sobre valor interpolado. No hubo reintento. Estado conservado: **PARTIAL**, sin afirmar confirmación final del computed style después de la transición.


## Medición final tras transición asentada

Se realizó la última sesión autorizada con `runLocalQaCase`, A-CHAT, Chromium empaquetado, vista normal 1440×900. La lectura quedó armada sobre `transitionend` del mismo composer; como solo se observó el evento `box-shadow`, el mecanismo esperó el límite derivado de la duración CSS `.15s` más margen de cierre (250 ms), sin espera extensa.

En la lectura conjunta final, `input[name="question"]` era `document.activeElement`, `:focus-visible=true`, outline `none 0px`, border `rgb(134, 183, 254)` y box-shadow `rgba(13, 110, 253, 0.25) 0px 0px 0px 4px`; rect `x=485.5, y=849, width=841.5, height=38`. La captura inmediata del mismo elemento muestra el borde azul. Esto coincide con el estilo Bootstrap asentado. Resultado del criterio indicador del composer: **PASS focal**.

El proceso del escenario conservó `NODE_EXIT=2` porque su condición exige eventos `transitionend` para ambas propiedades y este navegador solo emitió `box-shadow`; la espera de duración sí terminó y los valores computados son los destinos esperados. Se conserva el recibo tal cual y se reporta esta limitación del assert automatizado; no se hizo retry.

Cleanup: login/my-screens/history 200, context-clear 204, logout 200, Chromium cerrado. Sin request de negocio, sin abrir alta ni seleccionar conversación. Esta evidencia no cambia otros pendientes de T021.
