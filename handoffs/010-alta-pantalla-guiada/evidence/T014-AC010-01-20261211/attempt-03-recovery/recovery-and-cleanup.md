# T014-RECOVER-03 — recuperación del Open attempt-03

Fecha: 2026-12-11 · America/Mexico_City.

Preflight SQL estándar PASS (`MarVirtualDb_Dev`, `marvirtual_dev`, exit 0). Una sola lectura dentro de la ventana UTC exacta derivada de los artefactos del intento (`23:15:08.000` a antes de `23:15:09.000`), limitada a A-CHAT y una operación `PENDING/APPLICATION` con `TargetApplicationId`, `Code` y `Route` nulos, encontró actor=1 y candidato=1. Los correladores únicos coincidieron con los fragmentos observados en memoria; el recibo solo conserva fragmentos saneados.

Se envió un único Cancel por `runLocalQaCase`/A-CHAT al endpoint contractual. La llamada local terminó como `REQUEST_FAILED`, sin respuesta HTTP utilizable. No se reintentó. El postcheck exacto sí se completó: `POSTCHECK|1|1|0|0|0|0`, confirmando una operación `CANCELLED` con `ResultScreenId` NULL y cero Screen, RoleScreens, conversación o mensajes asociados. Resultado focal de cleanup: PASS. Esto no convierte el E2E AC-010-01 en PASS: el flujo original se detuvo tras Open sin Capture/Review/Confirm, y no se creó Screen. No hubo otro Open, nuevas operaciones, DML manual ni consulta distinta de la lectura y postcheck aprobados.

Helper: `recover-open-attempt-03.mjs`, SHA-256 `AA79888FEB9F90F4AC28906C2513F609573F75DED9C0B56CCC5BA5F0E4CBAB77`.
Recibo saneado: `result.json`, SHA-256 `642ADEE88425BD0F707EA2A85B34C94575549172F0784282779161F32E7B9D1D`.
