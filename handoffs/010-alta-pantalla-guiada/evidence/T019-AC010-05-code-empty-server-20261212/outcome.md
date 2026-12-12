# T019 / AC-010-05 — Code vacío, validación server-side

Fecha observada: 2026-12-12 UTC. Ejecución focal en DEV observada, sin atribuirla a una imagen/candidata específica.

Preflight SQL y baseline exacto PASS: A-CHAT único, HINEBA activa única, fixture sintético sin colisiones y permisos de cleanup exacto disponibles. `runLocalQaCase` autenticó A-CHAT (`HISTORY_ALLOWED`). Open, búsqueda de Aplicación, selección explícita de HINEBA y Cancel devolvieron HTTP 200.

Después de seleccionar HINEBA, se invocó una sola vez el método `capture` ya existente del servicio Angular con el campo CODE vacío. La solicitud llegó al servidor y fue rechazada con HTTP 400 `INVALID_REQUEST`. El mensaje real fue genérico: «La solicitud contiene datos inválidos o campos no admitidos»; confirma rechazo del valor, pero no explica específicamente cómo corregirlo. La selección de HINEBA permaneció visible, Código siguió Pendiente y el paso continuó en CODE. No hubo `/chat`, Confirm ni Guardar.

Se envió Cancel una vez: HTTP 200, estado `CANCELLED`, OperationId coincidente y ResultScreenId null. El postcheck SQL exacto fue `POSTCHECK|1|1|0|0|0|0|0`: operación cancelada única, sin Screen ni RoleScreens del fixture, sin conversación ni mensajes residuales. Resultado `PASS_FOCAL_SERVER_REJECTION` para rechazo y conservación; el requisito de mensaje correctivo queda parcial por la respuesta genérica.

Hashes SHA-256:

- Helper: `989858B44758D59854FA31531C6FC514B508FC2C8F588D4604262B25AA02ED0B`
- Resultado saneado: `9AB707D4AC25A29BA24443C7C3B0115365ED6D052A05D7CE6154EC50660EC3CF`

