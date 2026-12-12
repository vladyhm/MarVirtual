# T021 / AC-010-07 — repetición exacta de confirmación (2026-12-12 UTC)

Preflight SQL DEV y baseline exacto PASS. `runLocalQaCase` autenticó A-CHAT; Open, selector, selección de HINEBA, cuatro Capture y preconfirm gate respondieron HTTP 200/PASS. La primera confirmación respondió HTTP 200 `COMMITTED`; el OperationId coincidió. Una lectura correlacionada verificó exactamente una operación COMMITTED, una Screen con los campos sintéticos esperados y cero `RoleScreens` (`POSTCHECK|1|1|1|1|1|0`).

El helper reenvió el cuerpo exacto de la primera confirmación (mismo snapshot/OperationId) con una segunda solicitud, que obtuvo HTTP 401. El 401 no aporta respuesta de negocio sobre replay/idempotencia: esa llamada usó `fetch` y no pasó por el interceptor Angular que agrega `Authorization: Bearer ...` (`MarVirtualWeb/src/app/core/auth/auth-token.interceptor.ts:5-16`). Por tanto AC-010-07 queda **NOT_VERIFIED_REPLAY_AUTH**, no PASS ni fallo funcional de idempotencia. No se simuló pérdida de respuesta y no se hizo un nuevo replay.

El fixture de este intento se limpió de forma transaccional y exacta: una operación y una Screen (`CLEANUP|1|1`). Postcheck final `ABSENT|0|0|0|0|0|0|0` confirma ausencia del fixture y de filas de conversación/mensajes correlacionadas. No se tocó el intento 01, cuya operación temporal sigue con estado/cleanup desconocidos según su nota separada.

**Evidencia:** recibo `result.json` conserva estados HTTP, proyecciones saneadas y conteos; no guarda GUID completos ni token. El resultado funcional no se atribuye a imagen API identificada.
