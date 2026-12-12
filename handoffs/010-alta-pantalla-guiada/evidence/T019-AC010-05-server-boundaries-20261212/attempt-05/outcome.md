# T019 / AC-010-05 — límites restantes (attempt-05)

Fecha: 2026-12-11 · America/Mexico_City

- Preflight SQL y baseline exactos: PASS; HINEBA activa única, sin fixture previo y con permisos exactos de cleanup.
- A-CHAT autenticado, `HISTORY_ALLOWED`, ruta `/administracion-accesos`; Open, búsqueda y selección HTTP 200.
- Code80 fue aceptado por HTTP 200. La secuencia se detuvo antes de obtener un resultado HTTP de Route inválida; el helper solo registró `UNCLASSIFIED_FAILURE`, por lo que no se infiere causa ni resultado para Route/Title/SortOrder.
- No se ejecutó Confirm. Cancel dentro del callback respondió HTTP 200/CANCELLED, OperationId coincidente y ResultScreenId null.
- El postcheck correlacionado emitió `POSTCHECK|0|0|0|0|0|0`, que no acredita la fila de operación esperada. En consecuencia, el cleanup SQL queda sin verificación concluyente; no se hizo otra lectura ni flujo.
- La identidad de imagen activa no se observó. El resultado no es PASS de runtime candidato.

Recibo `result.json` SHA-256 `E950704BF4B12406B0243998D0C833CE45550327070D4072DD7F59F311E0FEDE`; helper `run-remaining-boundaries.mjs` SHA-256 `A75AE7B895D873D298D771BF212305CC395823B0AD310E5D43397F986BBB5746`.

### Diagnóstico local del postcheck (sin nuevas operaciones)

El postcheck no demuestra ausencia total ni confirma la fila temporal: su primer conteo exige simultáneamente `Code=code80` y `Route=route200`, aunque el intento no obtuvo todavía la captura válida de Route y fue cancelado después de Code80. Esa condición no podía identificar el registro en el estado alcanzado. Los ceros restantes muestran que no hubo coincidencias de Screen por Code80/Route200 ni RoleScreen asociado, y que no se encontraron conversación/mensajes por ConversationId; por sí solos no acreditan el estado de la operación. El postcheck T022 y el rescate T019 attempt-04 usan correlación por GUIDs + ApplicationId, sin exigir Route no capturada.

El recibo tiene `validation=[]`, no registra un endpoint de captura de Route y solo guarda `failure=UNCLASSIFIED_FAILURE`; el helper no conserva el error ni un log de requests de captura. Por eso la causa de que la acción no llegara a registrar Route es indeterminada. No hubo lectura SQL, API, Cancel u Open adicional.

### Postcheck exacto corregido del mismo attempt-05

Preflight SQL PASS. Se ejecutó una sola lectura posterior por los correladores completos privados del intento, usuario A-CHAT y ApplicationId HINEBA, sin predicado Code/Route. Resultado saneado: operación=1, status=CANCELLED, ResultScreenId null=1, Screen=0, RoleScreen=0, conversación=0, mensajes=0. El cleanup exacto queda PASS. No se repitió Cancel ni hubo otra operación.

Recibo `postcheck-result.json`; la causa del fallo previo del postcheck fue su exigencia de Route200 antes de que Route se capturara. El resultado anterior de captura Route sigue sin determinarse y no se reintentó.
