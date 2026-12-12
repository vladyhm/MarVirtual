# Evidencia Coordinator — logs DEV caso55 / fix08

**Fecha/zona de recepción:** 2026-12-04 · America/Mexico_City. **Fuente:** texto pegado por el PO desde `docker logs` de `mantarraya-dev`; lectura reproducida desde el adjunto local `Texto pegado.txt`. Este extracto conserva solo timestamps, ruta, estado HTTP y número SQL; no contiene credenciales ni contenido de respuesta.

Ventana UTC `2026-12-04T22:26:57Z`–`2026-12-04T22:29:01Z`:

```text
2026-12-04T22:27:00.341751378Z fail: Mantarraya.Auth.Api.Controllers.Rag.RagMarVirtualController[0]
2026-12-04T22:27:00.341757753Z RAG-MarVirtual SQL operation failed. SQL error number 51605.
2026-12-04T22:27:00.342415045Z Request finished POST /api/RAG-MarVirtual/chat - 503
2026-12-04T22:27:41.299141509Z fail: Mantarraya.Auth.Api.Controllers.Rag.RagMarVirtualController[0]
2026-12-04T22:27:41.299146009Z RAG-MarVirtual SQL operation failed. SQL error number 51605.
2026-12-04T22:27:41.299362675Z Request finished POST /api/RAG-MarVirtual/chat - 503
2026-12-04T22:28:51.653259347Z fail: Mantarraya.Auth.Api.Controllers.Rag.RagMarVirtualController[0]
2026-12-04T22:28:51.653297097Z RAG-MarVirtual SQL operation failed. SQL error number 51605.
2026-12-04T22:28:51.654167514Z Request finished POST /api/RAG-MarVirtual/chat - 503
```

También constan peticiones de autenticación y lista de conversaciones con HTTP 200 antes de cada fallo; las solicitudes de chat no quedan sin completar. No se usa esta evidencia para inferir la causa de código: Developer debe trazar 51605 en el SP y en la ruta que llama el API, reproducir y reportar el parámetro/condición concreta.

El encabezado/prefijo del comando pegado termina en `zsh: command not found: ©`; las líneas posteriores contienen la salida de logs y se pueden cotejar con TEST-006-047. Esta falla de zsh es ajena a la API.

**Dictamen Coordinator:** confirma 3 fallos SQL 51605 correlacionados temporalmente con tres HTTP 503 de chat; el caso55 permanece FAIL. No se ejecutaron consultas, migraciones ni cambios de producto durante este cotejo.
