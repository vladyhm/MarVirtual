# T022 / AC-010-06 — observación focal de restauración después de Cancel

Fecha: 2026-12-11 · America/Mexico_City. Sesión única `runLocalQaCase`/A-CHAT, Chromium 159.0.8154.6, escritorio 1440×900. Preflight SQL PASS y baseline de solo lectura PASS: Aplicación HINEBA activa única; cero Screen, RoleScreens y operación para los valores sintéticos propios. Se generó una consulta sintética previa para comprobar la restauración del transcript.

Open, selección HINEBA y cuatro capturas hasta REVIEW respondieron HTTP 200; el resumen coincidió. No se ejecutó Confirm/Guardar. Cancel respondió HTTP 200 `CANCELLED` y el OperationId de la respuesta coincidió con la operación abierta.

La captura posterior muestra que la tarjeta «Capturando pantallas» sigue abierta y el botón Cancelar permanece visible. El composer muestra el mensaje del resumen; no aparece el mensaje sintético previo en el chat (`markerAfter=0`) y la secuencia visible no coincide con la anterior. La interfaz no regresó al chat en esta observación.

El postcheck SQL exacto fue intentado una vez, pero falló como `POSTCHECK_FAILED`; queda `NOT_RUN`. No se repitió ni se afirma que la operación temporal no tenga filas asociadas. El Cancel HTTP sí fue observado, pero su estado de persistencia no se verificó en SQL. Cleanup del contexto de QA lo realiza el `finally` de `runLocalQaCase`; no elimina la consulta ordinaria creada como precondición. No se hizo otra operación ni consulta.

Resultado: `PARTIAL`, restauración visual no observada y postcheck pendiente. Identidad del runtime API no observada; no se atribuye a un candidato. Evidencia saneada en `result.json`, `before-cancel-review-1440x900.png` y `after-cancel-chat-1440x900.png`; helper `../run-t022-review-restore-only.mjs`.

SHA-256: recibo `437F99C93283289505A2A28624CAF0A5511AA3AAF4ADF5202A41C597443AA53C`; captura antes `449B77767ECEF2796B0E983167A8DCA2FD0CE977C42BD14BDCACF7BF72100EB2`; captura después `101723E808D87A644CE762AD39FB7E187A0781968BA67B009B9046F56B0483BC`; helper `8143045EB91B4905E231DD191784ECDA0AD96DCF9901FE73B069B5633D9E7AF2`.
