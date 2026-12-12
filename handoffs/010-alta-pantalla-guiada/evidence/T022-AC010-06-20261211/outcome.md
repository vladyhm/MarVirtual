# T022 / AC-010-06 — cancelación después de capturar Código

Fecha: 2026-12-11 (America/Mexico_City). Se ejecutó una sola sesión focal desktop 1440×900 con `runLocalQaCase`/A-CHAT. Preflight SQL fresco PASS (`MarVirtualDb_Dev`, `marvirtual_dev`, exit 0). Consulta sintética e historial asentado: `/chat` y `/conversations/list` HTTP 200; una coincidencia de conversación/marcador. Open, selector HINEBA y capturas de selección/Código respondieron 200; se alcanzó `ROUTE_AFTER_CODE` sin Confirm/Guardar.

Cancel respondió HTTP 200 `CANCELLED`; el OperationId coincidió. El postcheck SQL exacto PASS_FOCAL confirmó una operación terminal, `ResultScreenId` NULL y cero Screen, conversación y mensajes temporales. No se borró la consulta previa.

La restauración del historial previo no quedó verificada: el marcador estaba ausente del chat en el instante anterior a Cancel (`priorMarkerBeforeCancel=0`), el escenario no ejecutó su comparación después de Cancel (`checkRestored=NOT_RUN`) y `transcriptRestored` quedó null. Por la guarda de seguridad, el segundo estado planeado (REVIEW) no se inició. Por tanto este resultado acredita Cancel/postcheck tras Código, pero no preservación/restauración del chat. T022/AC-010-06 permanece PARTIAL; REVIEW continúa pendiente. No se repite esta sesión ni se infiere que el historial se haya eliminado.

Artefactos: `result.json` contiene conteos/estados saneados; el script `run-t022-cancel-after-code-and-review.mjs` no escribe GUIDs en el recibo. SHA-256 de `result.json`: `D4DF487A7518FAD27F43034C7599A8421D68B97F7A70AFAE5C8F8069BA02E087`; script: `830D268AE647329BC05E7A32C31DCB316838C59450C72F76A9CDD445969854AE`.

