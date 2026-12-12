# T022 / AC-010-06 — restauración tras Cancel desde REVIEW

Fecha: 2026-12-11 (America/Mexico_City). Ejecución focal única con `runLocalQaCase`/A-CHAT, viewport 1440×900.

Preflight SQL PASS y baseline sintético PASS: HINEBA activa única y cero colisiones Screen/RoleScreens/operación para el fixture. La sesión QA se preparó y el callback comenzó. Chat previo: HTTP 200, dos mensajes con un marcador sintético único. Open HTTP 200; selector y selección de HINEBA HTTP 200; cuatro capturas HTTP 200; resumen REVIEW visible. No se envió Confirm/Guardar.

Cancel desde REVIEW respondió HTTP 200 `CANCELLED`, con OperationId coincidente. La restauración visual falló focalmente: el panel y su botón Cancel siguieron visibles, el marcador previo no apareció después (`0`), y el transcript no coincidió. Composer visible y habilitado. Capturas antes/después adjuntas.

El postcheck SQL exacto quedó `NOT_RUN` con `POSTCHECK_FAILED`; el helper no conservó la etapa/error interno. Por tanto no se acredita cleanup persistido ni ausencia de filas relacionadas. No se hizo otra consulta ni se repitió la operación.

Resultado `PARTIAL`: Cancel HTTP observado, restauración no lograda y cleanup SQL no verificado. Esto no demuestra por sí solo qué rama Angular impidió restaurar la vista, ni atribuye el resultado a una imagen API identificada.
