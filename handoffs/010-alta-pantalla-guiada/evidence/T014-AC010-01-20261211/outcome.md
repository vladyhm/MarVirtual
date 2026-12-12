# T014 / AC-010-01 — intento focal detenido en Open

Fecha: 2026-12-11 · America/Mexico_City

Preflight SQL DEV fresco PASS: `MarVirtualDb_Dev`, `marvirtual_dev`, exit 0. Baseline de solo lectura PASS para la Aplicación activa elegida explícitamente, HINEBA: una coincidencia activa, ID saneado `1F617ABD-…-000D3AFBE155`; cero Screen, cero RoleScreens asociados a Code/Route y cero operación coincidente. Fixture sintético propio: Code `QA010_BDACFC9B03D64A38BEB35E36D1B2FCCE`, Route `/__qa/spec010/t014/bdacfc9b03d64a38beb35e36d1b2fcce`, Title `Pantalla Ñandú T014`, SortOrder `73`. Code mide 38 y Route 51 caracteres.

La sesión `runLocalQaCase` de A-CHAT autenticó correctamente (HTTP 200, `HISTORY_ALLOWED`) en Chromium 159.0.8154.6, viewport 1440×900. El botón de alta inició Open y se observó HTTP 200. El listener local no conservó el request asociado (`OPEN_UNVERIFIABLE_200`), así que no se pudieron comprobar `CreationRequestId`, `OperationId`, `ConversationId` ni `ViewId`. La corrida se detuvo antes de selector, Capture, gate preconfirm y Confirm; no hubo Cancel ni postcheck. Puede existir una operación `PENDING` durable sin correlación. No se hizo una consulta de recuperación, búsqueda amplia, segundo Open ni acción SQL/API posterior. `runLocalQaCase` salió por `finally` y cerró el contexto/navegador propio; el escenario no conservó los status de `context/clear` y logout, así que sus respuestas quedan sin verificar. No hay sesión de navegador abierta conocida.

Resultado: T014 / AC-010-01 `PARTIAL / BLOCKED_OPEN_CORRELATION`; no se insertó una Screen por acción de Confirm de esta corrida y no se acredita el E2E. La decisión PO-010-004 de retener una Screen COMMITTED no se ejerció. La sesión QA propia cerró su contexto al terminar.

Evidencia: `result.json` SHA-256 `7CB4140201F8B2B8C69E304EBE54EC441EF6EA825CC1A862D94E58E6C91FB5C4`; script `run-t014-e2e.mjs` SHA-256 `FCCAC5B9A65D940AE5DEF9B953CDA4BE6F50C4555D6FB70D0B176D6CA1560D77`; baseline `baseline-before-open.mjs` SHA-256 `65F5DA031CA4DE4FE29239D4C10ED77A44DFD58DF600B62ECF4B2A2EFB3DC7F8`; captura pre-Open SHA-256 `251857A6A9F7F02700F7FDFE24DA52F7484E8B1375877EF34DCC3264F384C602`.
