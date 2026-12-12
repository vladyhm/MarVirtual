# T022-PROBE-07 — setup detenido con categoría de error saneada

Fecha: 2026-12-11 (America/Mexico_City). Validación `node --check` PASS para `local-executor.mjs`, `login-dev.mjs` y el helper aislado. Se ejecutó una sola vez el helper, con preflight SQL PASS y baseline PASS (HINEBA activa única; cero colisiones de Screen/RoleScreens/operación).

`runLocalQaCase` falló antes de entrar al callback con etapa `submit-login` y categoría allowlisted `TIMEOUT`. El formulario devolvió HTTP 200; el error de campo fue `NONE`; el navegador se cerró. No hubo Open, Capture, Cancel ni Confirm, correladores de operación, fixture persistido, captura ni postcheck. Resultado `PARTIAL / BLOCKED_BEFORE_SESSION`; no hubo retry.

La instrumentación temporal de ejecutor/login registró únicamente etapa y categoría fija derivada del tipo de excepción, sin mensaje/stack/cuerpo/credenciales. El hook dev-only `pageActive`/enum de Cancel no se alcanzó. Ambas instrumentaciones fueron revertidas inmediatamente: los hashes de `local-executor.mjs`, `login-dev.mjs` y `access-admin-page.ts` coinciden con los valores previos a este intento. No se modificó lógica funcional ni quedó cambio del runner.
