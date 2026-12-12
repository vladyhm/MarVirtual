# T022-PROBE-05 — observación detenida antes del flujo

Fecha: 2026-12-11 (America/Mexico_City). Una sola preparación con helper aislado `runLocalQaCase`/A-CHAT. El hook temporal dev-only para emitir únicamente `pageActive` y el enum de Cancel se revirtió al terminar; no se modificó el runner/API ni la lógica funcional.

Preflight SQL PASS y baseline PASS: HINEBA activa única, cero colisiones Screen/RoleScreens/operación para el fixture sintético generado. El helper tiene correlación exacta desde Open en memoria y postcheck por OperationId/CreationRequestId/ConversationId/ViewId; no se generó ID de operación porque no se alcanzó Open.

`runLocalQaCase` falló antes de invocar el callback: `QA_CASE_SETUP_FAILED`, etapa saneada `submit-login`, formulario HTTP 200, `loginStatus=null`, `failureCode=NONE`; navegador cerrado (`browserClosed=true`). No se acreditó autenticación. No hubo solicitud de chat/negocio, Open, Capture, REVIEW, Cancel, Confirm, fixture persistido ni postcheck. `pageActive`/enum Cancel quedan `NOT_RUN`.

Resultado `PARTIAL / BLOCKED_BEFORE_SESSION`. Sin retry. No hay capturas porque no se abrió la página autenticada. El hook temporal fue quitado inmediatamente; esta ejecución no permite concluir la causa del fallo de restauración anterior.
