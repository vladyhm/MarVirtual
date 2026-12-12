# T014 — lectura de correladores por fragmento y Cancel condicionado

Preflight SQL fresco: `PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0`. Una sola consulta con el fragmento OperationId (`A7B22E66-…-E26E6D4E5CC1`), UserId derivado de A-CHAT, `Status=PENDING`, `CurrentStep=APPLICATION`, destino/Code/Route NULL y ventana UTC 2026-12-11 20:04–20:06 devolvió una coincidencia. Los cuatro GUID completos permanecieron solo en memoria; el resultado persistido contiene únicamente fragmentos.

La sesión `runLocalQaCase` no llegó a ejecutar el callback: `cancelRequestObserved=false`, `SESSION_BLOCKED_BEFORE_CANCEL`. No se envió Cancel; el postcheck queda `NOT_RUN` y no se confirma cleanup. No se reintentó sesión, consulta u Open. No hubo Confirm/Guardar ni escritura SQL.

Resultado saneado: `recovery-by-fragment-20261211-result.json`. Helper: `recovery-by-fragment-20261211.mjs`.
