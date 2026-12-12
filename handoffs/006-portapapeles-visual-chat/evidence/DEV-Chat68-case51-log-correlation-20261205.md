# Chat68 caso 51 — diagnóstico del hueco de correlación

**Fecha:** 2026-12-05 · America/Mexico_City  
**Candidata del retest:** fix12, paquete SHA-256 `A6008831BC186C3974E3AC57A00649128FA5F70364B85FA895F4106C59D2E0CF`  
**Dictamen:** causa no demostrada; no se aplica parche.

## Evidencia revisada

- `TESTER-Chat68-device-followups-fix12-retest2-20261205.json` ubica caso51 entre `2026-12-05T01:46:04.144Z` y `2026-12-05T01:46:26.803Z`, con HTTP 503, Foundry=0, `requestId=null` y `apiError=null`. No conserva cuerpo HTTP ni excepción.
- El PO ejecutó el filtro del marcador `RAG-MarVirtual SQL operation failed.` tanto en el intervalo como en la consulta acotada; ambos intentos devolvieron `SIN_COINCIDENCIAS`.
- En `RagMarVirtualController.Chat`, el único catch SQL que emite `ACCESS_DATA_UNAVAILABLE` registra el marcador anterior y el número SQL. Otros 503 del método son respuestas de errores Foundry/configuración y utilizan otros códigos/logs. Sin cuerpo HTTP no se puede distinguir una respuesta de ese método de un 503 generado por proxy/host.
- La configuración `Logging:LogLevel:Microsoft.AspNetCore` está en `Warning`; por ello no se puede depender de logs informativos estándar de request start/finish como alternativa para correlacionar la solicitud.
- `ErrorLogsRepository` es un repositorio separado y no está conectado al catch de chat; no proporciona una vía existente para recuperar esta excepción.

## Conclusión y acción única

Los filtros sin coincidencias no demuestran la causa ni permiten decidir que falló SQL. Tampoco existe en el código/configuración inspeccionados una ruta alternativa de diagnóstico persistido para este chat. Falta una captura del evento de servidor en una reproducción correlacionada.

**Acción PO:** coordinar una sola reproducción de la consulta sintética de caso51 en Angular DEV mientras, en Terminal de la Mac, mantiene una captura de `docker logs --timestamps --follow mantarraya-dev` filtrada localmente por la ventana corta de la reproducción y devuelve únicamente líneas saneadas que incluyan `RAG-MarVirtual SQL operation failed.` o el error/código correspondiente. No devolver logs completos, cuerpos, tokens, nombres ni correos. Si no aparece una excepción de aplicación, devolver sólo `SIN_EVENTO_DE_APLICACION` junto con el status HTTP observado.

Hasta obtener esa observación, caso51 permanece BLOCKED y no se modifica código. Caso52 sigue condicionado a una referencia DEVICE sintética seleccionable producida por caso51.
