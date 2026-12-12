# AC-009-23-NEG — flowKind no registrado

Fecha: 2026-12-10 America/Mexico_City. Método oficial `runLocalQaCase` con A-CHAT; autenticación `AUTHENTICATED`, historial `HISTORY_ALLOWED`. Se ejecutó una sola solicitud de negocio: `POST /api/RAG-MarVirtual/guided-conversation/v1/open`, con `flowKind=SPEC009_UNREGISTERED_FLOW_NEGATIVE` y creationRequestId sintético propio. La ruta interceptó el `APPLICATION_REGISTRATION` que originó el click UI y envió al servicio únicamente el flowKind no registrado; no hubo otro Open.

Resultado: HTTP 400, código allowlisted `INVALID_REQUEST`, sin conversationId en la respuesta. El historial visible antes/después quedó 3→3; `unexpectedApiRequests=0`. No se llamó Capture, Confirm, Cancel ni SQL. Esto es evidencia de rechazo temprano en la respuesta y de historial visual sin cambios, no una lectura completa de persistencia.

**Diferencia contractual:** el contrato temporal requiere HTTP 422 `UNSUPPORTED_FLOW`. El resultado 400 `INVALID_REQUEST` contradice el status/código contractual aunque rechaza la solicitud y no devuelve ID. El source exacto del paquete T032, documentado en el manifiesto y cotejado estáticamente, valida la whitelist antes del repository y mapea a 400 `INVALID_REQUEST`; por tanto el comportamiento observado es consistente con esa versión. No se atribuye el runtime al tag T032 por ausencia de lineage en este request.

Se conserva `run-01` como intento local no enviado: `OPEN_COUNT=0`, sin HTTP/business request. `run-02` es la única ejecución efectiva. No se repitió el caso, no hubo borrado ni otro cleanup.
