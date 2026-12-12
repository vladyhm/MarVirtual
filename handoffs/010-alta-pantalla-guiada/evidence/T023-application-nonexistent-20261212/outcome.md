# T023 / AC-010-08 — Aplicación inexistente

Fecha observada: 2026-12-12 UTC. Subcaso focal de rechazo en DEV; sin atribución a imagen/candidata exacta.

Preflight SQL y baseline exacto PASS: A-CHAT único; el UUID sintético `e373af87-…-2cad1a88036c` no existe en `security.Applications`; no había colisión de CreationRequestId ni de Code/Route de fixture; cleanup correlacionado disponible. A-CHAT autenticó y obtuvo `HISTORY_ALLOWED`.

Open HTTP 200 generó una operación correlacionada en `PENDING/APPLICATION`. Una captura `APPLICATION` con ese UUID recibió HTTP 400 `INVALID_REQUEST`, «La solicitud contiene datos inválidos». La operación siguió `PENDING/APPLICATION`, `TargetApplicationId` permaneció nulo y la Aplicación sintética no se persistió. Se contabilizó una sola solicitud Capture y cero `/chat`.

Se envió Cancel una vez: HTTP 200, `CANCELLED`, OperationId coincidente y ResultScreenId nulo. Postcheck exacto `POSTCHECK|1|1|0|0|0|0|0|0`: operación CANCELLED única; el UUID de Aplicación continúa ausente; cero Screen, RoleScreens, conversación y mensajes del fixture. Resultado `PASS_FOCAL_NONEXISTENT_APPLICATION_REJECTED`; no hubo Confirm/Guardar. La respuesta genérica se registra tal como se observó; el criterio evaluado aquí es rechazo y ausencia de progreso/persistencia.

Hashes SHA-256:

- Helper: `A2EDEB16AC07EB1D3C7B8DD23E73092110740C70861D8F88DE753E4F54FC75CA`
- Resultado saneado: `C9F35AE738D7BF81DC8BC844C05BBBCC342B48F98CA5842B7670A194B92ED81F`

