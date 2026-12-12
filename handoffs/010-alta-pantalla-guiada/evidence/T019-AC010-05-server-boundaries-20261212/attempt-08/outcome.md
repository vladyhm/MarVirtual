# T019 / AC-010-05 — Route200 focal (attempt-08)

Fecha: 2026-12-11 · America/Mexico_City

- Preflight SQL y baseline exactos: PASS. A-CHAT autenticado/HISTORY_ALLOWED; ruta protegida alcanzada.
- Open, selector HINEBA y selección: HTTP200. Code80 se envió como única precondición de la etapa ROUTE y fue aceptado HTTP200.
- Route200: HTTP400 `INVALID_REQUEST`, `field=null`, mensaje genérico «La solicitud contiene datos inválidos o campos no admitidos.»; STATUS HTTP200 confirmó PENDING/revision3/currentStep ROUTE y Code80 conservado. El helper no atribuye una causa al servidor.
- Cancel único HTTP200/CANCELLED, OperationId coincidente, ResultScreenId null. Postcheck exacto `POSTCHECK|1|1|0|0|0|0`: una operación terminal y cero Screen/RoleScreens/conversación/mensajes. Cleanup PASS; no hubo Confirm.
- El resultado `routeUnchanged=false` en el recibo compara la ruta observada con Route200 esperado en la respuesta rechazada; no es prueba de mutación. El estado y postcheck no indican inserción.

## Cotejo local del contrato

La fuente API `ScreenRegistrationCaptureRequest.HasValidShape()` admite Route no vacío con `Value.Trim().Length <= 200`; el controlador devuelve FIELD_TOO_LONG solo sobre 200 y rechaza >200. La suite contractual existente tiene `capture-route-limit-200` y la prueba se había incluido en la suite focal ejecutada. Los hashes de `ScreenRegistrationContracts.cs` local y del staging publicado coinciden (`C82B4B38D9764955EC38FF89063B7CBD68C591CF782C1CD4CD1377C5A90042CB`). No se encontró una regla fuente que impida este valor. La respuesta runtime genérica no permite atribuir el rechazo a la imagen/tag/digest activo; Preparar/Enviar manifests difieren y Estado solo confirma Swagger.

El intento previo (attempt-07) identificó y corrigió un error del helper: faltaba inicializar `result.accepted`, que abortaba tras Code80 y antes de cualquier request Route. Route201 fue rechazado correctamente en attempt-07; no se repitió en attempt-08.

Recibo `result.json` SHA-256 `2FEE7AB786BFEE65FB5FE711B3869DE8F891D344DD8510F9978745784962A543`; helper `run-route200-and-later.mjs` SHA-256 `4B0F51C4923EADB1E2DCF11BEE87855612AB6A66562B3E4DDA839024E07A4815`. Runtime image identity: `NOT_OBSERVED`.
