# AC-008-10 — UI focal con `confirm` simulado localmente

Caso Tester único en contexto QA propio A-CHAT: abrir Compañía con «+», capturar Name y Code sintéticos, verificar summary/Guardar, pulsar Guardar una vez con una respuesta 503 generada por route handler local de Playwright, observar recuperación `/status`, y Cancelar una vez por `/reject`. Sin segundo clic/confirm, sin compañía/vínculos, sin SQL ni limpieza de chats.

## Barrera de red

Después de autenticar y antes de abrir el alta, el runner registra un `page.route('**/api/**', handler)` de máxima prioridad. El handler deja pasar solo `/chat`, `/view`, `/capture`, `/status`, `/reject`, `/conversations/open` del hilo sintético y los endpoints de logout/context-clear al terminar. La ruta exacta `/api/RAG-MarVirtual/company-registration/v1/confirm` solo responde `route.fulfill(status=503, JSON sintético)`; no llama `route.continue()` en esa rama. Cualquier otro POST/API inesperado se aborta. El `confirm` queda fuera de la allowlist DEV de `runLocalQaCase`; el propio handler es la única ruta de salida para esa operación. Se marca status como `SIMULATED_LOCAL_BROWSER`, nunca como HTTP del API.

El cuerpo de error es sintético (`PERSISTENCE_UNAVAILABLE`) y solo se comprueba que el detalle de prueba no aparezca en pantalla. No se guardan cuerpos, credenciales, token ni valores capturados en el recibo; las comparaciones de valores devuelven booleanos. La propuesta se cierra con un único `/reject` DEV tras confirmar el estado retenido.

Ejecución estática previa: `node --check run-qa.mjs`. No ejecutar este archivo más de una vez; la claim y los recibos son exclusivos (`wx`). Si falla un checkpoint o estado queda ambiguo, detener y registrar. Evidencia: `result.json`, `checkpoint-ready-before-save.json`, `checkpoint-after-simulated-503.json`, checkpoints de respuestas y capturas saneadas `01`–`03`.
