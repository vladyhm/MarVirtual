# AC-008-10 — UI focal con `confirm` simulado localmente

Caso Tester único en contexto QA propio A-CHAT: abrir Compañía con «+», capturar Name y Code sintéticos, verificar summary/Guardar, pulsar Guardar una vez con una respuesta 503 generada por route handler local de Playwright, observar recuperación `/status`, y Cancelar una vez por `/reject`. Sin segundo clic/confirm, sin compañía/vínculos, sin SQL ni limpieza de chats.

## Barrera de red

Después de autenticar y antes de abrir el alta, el runner registra un `page.route('**/api/**', handler)` de máxima prioridad. El handler deja pasar solo `/chat`, `/view`, `/capture`, `/status`, `/reject`, `/conversations/open` del hilo sintético y los endpoints de logout/context-clear al terminar. La ruta exacta `/api/RAG-MarVirtual/company-registration/v1/confirm` solo responde `route.fulfill(status=503, JSON sintético)`; no llama `route.continue()` en esa rama. Cualquier otro POST/API inesperado se aborta. El `confirm` queda fuera de la allowlist DEV de `runLocalQaCase`; el propio handler es la única ruta de salida para esa operación. Se marca status como `SIMULATED_LOCAL_BROWSER`, nunca como HTTP del API.

El cuerpo de error es sintético (`PERSISTENCE_UNAVAILABLE`) y solo se comprueba que el detalle de prueba no aparezca en pantalla. No se guardan cuerpos, credenciales, token ni valores capturados en el recibo; las comparaciones de valores devuelven booleanos. La propuesta se cierra con un único `/reject` DEV tras confirmar el estado retenido.

Ejecución estática previa: `node --check run-qa.mjs`. No ejecutar este archivo más de una vez; la claim y los recibos son exclusivos (`wx`). Si falla un checkpoint o estado queda ambiguo, detener y registrar. Evidencia: `result.json`, `checkpoint-ready-before-save.json`, `checkpoint-after-simulated-503.json`, checkpoints de respuestas y capturas saneadas `01`–`03`.
# AC-008-10 — runner r2, endurecimiento estático de observadores

Esta versión conserva intacto `r1`. Corrige únicamente el harness: cada waiter de respuesta devuelve desde su creación una promesa que siempre se resuelve con respuesta o código de fallo saneado (`WAIT_TIMEOUT`/`WAIT_FAILED`). Así, si `/view` vence mientras el runner espera `/chat`, Node no recibe un rechazo huérfano y el resultado puede guardar los estados observados y `stoppedAt`.

Los waiters se crean antes del único clic «+». El runner registra el resultado por endpoint y termina al no observar el esperado; no repite clic, login ni operación. Un `runLocalQaCase` que falle fuera del callback también se captura y genera resultado saneado, en vez de salir con rechazo no manejado. El harness no se ejecutó contra navegador ni DEV en esta entrega.

Validación sintética offline: `node --check` para `run-qa.mjs` y `safe-response-wait.mjs`; `node --test safe-response-wait.test.mjs` — 3/3 PASS. Las pruebas verifican manejo inmediato del rechazo concurrente, matcher POST/ruta exacta y clasificación de error sin revelar su texto.

Para el retest, Tester debe usar esta versión nueva y conservar `r1` como evidencia histórica. No se autoriza ni realiza aquí un nuevo login, clic o request funcional.
