# T014 — recuperación de correladores y Cancel condicionado, intento 02

Fecha: 2026-12-11 (America/Mexico_City). Developer acusó e inició este intento conforme a la autorización del PO.

El helper separado conservó la consulta y filtros exactos aprobados; se comprobó que los archivos de resultado fijo y attempt-02 no existían antes de iniciar. El preflight SQL pasó (`MarVirtualDb_Dev`, usuario técnico QA, exit 0). Una sola lectura devolvió actor=1 y candidato=1; los cuatro fragmentos de correlación coincidieron, con estado `PENDING/APPLICATION` y `TargetApplicationId`, `Code` y `Route` nulos.

Se alimentó `CONTINUE` por stdin no interactivo. `runLocalQaCase` observó un intento único de Cancel, pero el endpoint no completó la solicitud: outcome `REQUEST_FAILED`. El postcheck exacto quedó `NOT_RUN`; el estado final del registro y el cleanup no están verificados. No se reintentó Cancel, no se ejecutó otra lectura y no hubo Open, Capture, Confirm/Guardar ni DML manual. Los GUID completos permanecieron en memoria y el recibo contiene solo fragmentos saneados.

Resultado: `CANCEL_NOT_VERIFIED`; T014/AC-010-01 continúa bloqueada, con posible temporal pendiente. Reanudar requiere una autorización nueva para determinar el estado/limpieza; este intento no acredita cancelación ni cleanup.

Helper: `recover-correlators-and-cancel-once-attempt-02.mjs`, SHA-256 `4C4056B81653ECAB85A0CCAB479EE9929C3476C7B07B36F27E296F568FC225D4`.
Recibo saneado: `recover-correlators-and-cancel-once-attempt-02-result.json`, SHA-256 EF200263CFDB4DF100C71B71346EE6465FF2A3B7655DAF629417608A2C9B2828.
