# T014 / AC-010-01 — recuperación de correladores detenida

Fecha: 2026-12-11 (America/Mexico_City). Preflight SQL estándar PASS: `SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0`. Se realizó la única lectura autorizada con el filtro de A-CHAT, `PENDING/APPLICATION`, destino/Code/Route NULL, ventana UTC 2026-12-11 20:04–20:06 y fragmentos documentados del OperationId. Resultado observado en la salida efímera: actor=1, candidate=1; coincidieron los fragmentos de OperationId, CreationRequestId, ConversationId y ViewId; la fila estaba `PENDING/APPLICATION` con campos destino/Code/Route NULL.

Los GUID completos permanecieron solo en memoria y no se escribieron ni imprimieron. El script esperó una señal de continuación mediante `readline`, pero la entrada del proceso exec estaba cerrada; Node terminó exit 1 con `Warning: Detected unsettled top-level await` en `rl.question(...)`, antes de hacer Cancel o postcheck y antes de guardar un recibo del resultado. Al terminar el proceso ya no se conservaron los GUID en memoria. No se envió Cancel y no se ejecutó el postcheck. La lectura autorizada está consumida: no se repitió ni se intentó Cancel sin IDs.

Resultado real: candidato único confirmado, pero cleanup no verificado; T014 sigue parcial/bloqueado. Para volver a ejecutar Cancel exacto hace falta que Coordinator/PO autorice una recuperación limitada nueva de los correladores completos o los entregue por una fuente ya autorizada; no usar esta nota como prueba de cleanup.

## Huellas

- Helper exacto ejecutado `recover-correlators-and-cancel-once.mjs` SHA-256 `5A448E091F45B61333503BFB4CAC89564B91167BD5E75A539D04B225747D03AD`.
- Resultado saneado `recover-correlators-read-01-result.json` SHA-256 `E121639F01F55DB7386D1D567DEF2FAC355DE0756A1D925E063ACC48E5331DF9`.