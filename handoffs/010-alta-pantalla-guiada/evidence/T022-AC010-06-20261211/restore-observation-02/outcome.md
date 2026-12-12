# T022 / AC-010-06 — intento focal de restauración tras Cancel en REVIEW

Fecha: 2026-12-11 (America/Mexico_City).

El contrato Angular se corrigió localmente después de que la prueba focal reprodujera el rechazo de `revision: null` y `currentStep: null` en un snapshot terminal `CANCELLED`. La suite focal del servicio API compiló y pasó 1/1.

En esta observación nueva se ejecutó el preflight SQL estándar y pasó (`MarVirtualDb_Dev`, `marvirtual_dev`, exit 0). El baseline sintético también pasó: una Aplicación HINEBA activa y cero colisiones de Screen, RoleScreens y operación para el fixture de esta ejecución.

`runLocalQaCase` terminó durante su preparación con `QA_CASE_SETUP_FAILED`; el callback del escenario no inició (`browser=null`, estado `BASELINE`). No se hizo login confirmado, consulta de chat, Open, selección, Capture, Review, Cancel ni Confirm. No hubo captura de pantalla. El postcheck quedó `NOT_RUN`; no se atribuye una causa al error del setup ni un estado de operación, porque no se abrió una.

Resultado: `PARTIAL / BLOCKED_BEFORE_SESSION`. No se repitió la sesión.

Recibo saneado: `result.json`. Helper aislado: `../run-t022-review-restore-only-02.mjs`. El helper se limitó a un fixture propio y una sesión; no se modificó el runner compartido.
