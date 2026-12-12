# AC-009-25-RETEST — resultado y límite de cleanup

Fecha: 2026-12-10 America/Mexico_City. Se ejecutó una sola sesión por `runLocalQaCase` con A-CHAT, tras preflights Web y SQL PASS. No se ejecutó Confirm/Guardar.

## Resultado observado

- Autenticación e historial A-CHAT: 200 / permitidos.
- El único `POST /guided-conversation/v1/open` observado respondió HTTP 200.
- La proyección saneada del cuerpo contiene `conversationId`, `flowKind=APPLICATION_REGISTRATION` y `state=OPEN`; `guidedFlowId`, `activeStep`, `revision`, command, firstQuestion y panel llegaron ausentes/null. No se alcanzó captura ni replay. El panel no llegó a mostrarse; el escenario terminó por timeout y el runner cerró su sesión/contexto en `finally`.
- No se observó llamada `cancel`; el SQL de cleanup no se ejecutó. No se afirma que la temporal haya sido eliminada. Estado AC-009-25-RETEST: `PARTIAL`; cleanup `NOT_VERIFIABLE`.

## Correlación para intervención acotada

El recibo previo a Open y `correlation.json` conservan solo identificadores de esta prueba: `creationRequestId=514b2f9f-9dd1-4656-a986-9433469b40a9`, `cancelRequestId=182d486e-46bc-4cc1-8b1a-b65310e76974`, `conversationId=6f7e433e-f36b-1410-89c5-007abd9c3a9b`. El nombre sintético registrado en el recibo también pertenece a este caso. La sesión ya cerró y el token quedó en memoria únicamente; no hay contexto UI activo para pulsar Cancelar. No se hizo una segunda sesión, petición, consulta SQL de filas, búsqueda amplia ni DELETE. La acción de recuperación requiere un nuevo despacho acotado que autorice recuperar/cancelar esta tupla exacta; hasta entonces debe tratarse como posible temporal retenida.

## Evidencia

- `preflight.txt`: Web `FORM_HTTP=200 FORM_VISIBLE=true`; SQL `MarVirtualDb_Dev` / `marvirtual_dev`, PASS.
- `run-01/attempt-receipt.json`, `run-01/correlation.json`, `run-01/result.json`: recibos saneados de la única sesión.
- Escenario de caso: `run-ac25-retest.mjs`; método `runLocalQaCase`, no modifica runner compartido.
