# T022 / AC-010-06 — Cancel en REVIEW

Corrida desktop 1440×900 con `runLocalQaCase`/A-CHAT y Chromium 159.0.8154.6. Preflight fresco PASS (`MarVirtualDb_Dev`, `marvirtual_dev`). Consulta sintética e historial asentado: conversación y marcador presentes una vez antes de Open. Se alcanzó REVIEW tras seleccionar HINEBA y capturar Código, Ruta y Título; las respuestas Open/selector/capturas fueron 200 y el resumen coincidió. Sin Guardar/Confirm.

Cancel HTTP 200 `CANCELLED`, OperationId coincidente; postcheck exacto PASS_FOCAL: operación única, ResultScreenId NULL, cero Screen/conversación/mensajes temporales. El marcador no se detectó en el chat después de Cancel dentro del waiter; markerAfter y transcriptRestored quedan NOT_RUN. No se declara restauración/preservación. Este subcaso queda PARTIAL.

Nota de continuidad: antes de esta sesión, un fallo al preparar el script causó una repetición accidental de AFTER_CODE; consta separada en `review-continuation-deviation.md`. La corrida presente fue solo REVIEW.
