# T021 — bloqueo de comparación runtime de REVIEW

Fecha: 2026-12-12 · America/Mexico_City. Asignación para una comparación de REVIEW de Pantallas y Roles en A-CHAT, 1440×900 y 390×844, con datos sintéticos y Cancel exacto. No se ejecutó Open, Capture, Confirm, API de negocio ni SQL.

## Resultado observado

Se intentó inicializar el runner oficial dos veces para esta única comparación. En ambas, `runLocalQaCase` terminó antes de invocar el callback del escenario: `loginStatus` quedó nulo, `authentication=NOT_VERIFIED`, `flows=[]`, `confirmRequests=0`; no se escribió recibo PRE_REQUEST porque no se alcanzó el punto previo a Open. No hubo Open y no había operación que cancelar. La comprobación estática posterior confirmó que el alias A-CHAT existe y que las siete rutas declaradas cumplen la validación de scope del runner; no explica el fallo. El helper devolvió un error de setup sin detalle de etapa en el recibo del escenario, así que la causa concreta y el estado de cleanup de cualquier navegador interno no se pueden determinar desde esta evidencia. No se inició una tercera sesión.

## Artefactos saneados

- `T021-shared-review-compare-20261212.json`: registro del primer setup fallido; sin llamadas de negocio.
- `T021-shared-review-compare-20261212-attempt02.json`: segunda inicialización fallida antes del escenario; no se observó login ni Open.
- El script diseñado para el cotejo es `T021-shared-review-compare-20261212.mjs`; no alteró el producto. `node --check` pasó antes de la segunda inicialización.

El cotejo offline de capturas y estilos permanece en `T021-visual.md`; no se eleva su alcance por este bloqueo. T021 permanece `PARTIAL`. T016 acredita submit-success de forma independiente, pero T021 no tiene comparación visual del estado posterior a Guardar. La operación histórica no correlacionada continúa como limitación separada.
