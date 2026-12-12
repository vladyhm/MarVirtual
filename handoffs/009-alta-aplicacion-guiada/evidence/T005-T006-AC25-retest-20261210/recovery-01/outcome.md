# Recuperación AC-009-25 — resultado

La recuperación usó una sesión A-CHAT tras preflights Web y SQL PASS. Historial propio devolvió HTTP 200; el conversationId de la correlación exacta apareció en la lista de conversaciones recientes y su detalle se abrió HTTP 200. El panel lateral Application no apareció al seleccionar el historial, por lo que no hubo control UI Cancel visible. No se llamó a `/open`, `/capture`, `/confirm`, `/save` ni a `/cancel` a ciegas.

El query SQL solo lectura, parametrizado por los tres IDs sintéticos de `run-01/correlation.json`, confirma que la conversación continúa presente: lifecycle=1, Cancelled=0, tombstone=0, conversations=1, messages=2, views=1, operations=0. Por tanto el cleanup no se completó; la temporal queda retenida y `CLEANUP_NOT_VERIFIABLE/RESIDUAL_PRESENT`. No se ejecutó DELETE ni búsqueda amplia.

El punto de bloqueo es que abrir el detalle del historial no reactiva el panel Application: la vista Angular deja `applicationPanelVisible=false`, `cancelClicked=false`. La correlación exacta sigue en `../run-01/correlation.json`: creationRequestId, cancelRequestId y conversationId de esta misma temporal. Se requiere una vía de recuperación UI autorizada que exponga Cancel para esa conversación o instrucción específica para limpieza controlada; no se hizo otra sesión ni otra llamada.

Recibos saneados: `run-01/result.json`, `run-01/target-correlation.json`. Script de recuperación: `recover-ac25-ui.mjs`.
