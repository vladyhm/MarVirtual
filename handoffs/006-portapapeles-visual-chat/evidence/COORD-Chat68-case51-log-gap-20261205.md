# Chat68 caso51: evidencia de logs pendiente

**Fecha/zona:** 2026-12-05 · America/Mexico_City  
**Responsable:** Coordinator  
**Dictamen de causa:** no confirmado; no aplicar parche hasta recibir el error del servidor.

La evidencia del retest Tester TESTER-Chat68-device-followups-fix12-retest2-20261205.json corresponde a fix12 SHA A6008831BC186C3974E3AC57A00649128FA5F70364B85FA895F4106C59D2E0CF. Caso51 devolvió HTTP 503, Foundry=0 y no contiene requestId, excepción ni código SQL. Su intervalo es 2026-12-05T01:46:04.144Z–2026-12-05T01:46:26.803Z. Es una salida de Angular/API, no logs del servidor.

El handler vigente captura SqlException y registra RAG-MarVirtual SQL operation failed. SQL error number {SqlErrorNumber}. El número SQL permitirá a Development identificar la operación causal.

## Única acción pendiente del PO

En Terminal de la Mac ejecutar:

    docker logs --since 2026-12-05T01:46:04Z --until 2026-12-05T01:46:27Z --timestamps mantarraya-dev 2>&1 | grep -F 'RAG-MarVirtual SQL operation failed.'

Devolver únicamente las líneas filtradas. No enviar otros logs, secretos ni datos personales. Si no imprime coincidencias, responder SIN_COINCIDENCIAS. Entonces Development sigue sin causa confirmada y no modifica el código.

Caso52 permanece BLOCKED hasta que caso51 entregue un DEVICE sintético seleccionable. Su resultado esperado es el mensaje de límite local con SP=0 y Foundry=0.
