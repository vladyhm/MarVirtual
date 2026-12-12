# Coordinator — Chat68 caso51: intento inválido por conversación perdida

Fecha reportada: 2026-12-06 19:10:01.502 UTC.

El PO reportó `POST /api/RAG-MarVirtual/chat` → HTTP 404 `CONVERSATION_NOT_FOUND`. La búsqueda previa no devolvió una referencia USER sintética seleccionable. Este intento no valida el caso51 ni reproduce el HTTP 503 histórico; no se infiere defecto del endpoint o de SQL.

Precondición antes de otro retest: confirmar continuidad de la misma conversación y que el usuario sintético esté seleccionado antes del envío de «dispositivos registrados». Sin esa precondición no enviar otra consulta del caso. Si se reanuda, conservar solo status y tipo/código de error saneado; no guardar cuerpo, correo, ID ni datos personales.

Estado: caso51 permanece no adjudicado; caso52/caso60 continúan bloqueados por ausencia de referencia DEVICE sintética seleccionable. Este registro deriva del reporte del PO, no es una ejecución independiente de Tester.
