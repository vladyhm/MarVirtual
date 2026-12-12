# T016-HTTP — puerta de capability antes de fixture

**Estado:** `BLOCKED`; fixture, API Application y SQL de esta continuación `NOT_RUN`. **Fecha/zona:** 2026-12-10 · America/Mexico_City.

## Ejecución única de capacidad

Se usó `runLocalQaCase`/A-CHAT con allowlist exacta de cuatro rutas: historial (`POST /api/RAG-MarVirtual/conversations/list`) y Application `view`, `capture`, `confirm`. El callback solo inspeccionaría la ruta y disponibilidad Angular; no emitió requests.

Resultado saneado: `CAPABILITY_UNAVAILABLE`, etapa `open-form`, `loginStatus=null`, auth `NOT_VERIFIED`, authorization `NOT_OBSERVED`; cleanup informa `browserClosed=true`. El helper no llegó a `read-identity` ni a submit. La etapa delimita el fallo a navegación/carga/espera del formulario de login; el mensaje concreto no está disponible en el resultado allowlisted. Esta sesión no llegó a Access Admin, no autenticó y no alcanzó el bootstrap de historial ni ruta de negocio.

## Preflight oficial sin autenticación

Después, a petición del Coordinator, se ejecutó una vez `node tools/faro-qa-runner/src/local-executor.mjs preflight`. Este preflight solo permite GET local no-API y no autentica ni llama APIs. Resultado separado: `FORM_HTTP=NONE`, `FORM_VISIBLE=false`, `ERROR=net::ERR_CONNECTION_TIMED_OUT`, exit `1`. Confirma que en ese momento el host local no respondió a la navegación del formulario; no hubo login, probes ni solicitudes de negocio. No se reintentó.

Conforme a la puerta asignada, no se preparó fixture, no se ejecutó preflight/SQL ni se llamaron View/Capture/Confirm. No se reintentó.

## Allowlist y limitaciones

Se conservó el mínimo de T016-S2: historial incorporado + Application `view`, `capture`, `confirm`. Sin `guided-conversation/open` o `cancel`. La evidencia no prueba si esas rutas responderían una vez alcanzada Access Admin. T016 SQL/SP PASS histórico no se repitió y permanece separado de esta continuación HTTP.

## Referencias y hashes

- `tools/faro-qa-runner/src/local-executor.mjs`: SHA-256 `AC65C3663E4457646B8D34700350CCB0AA3EE31BF987D04D472585ED15AB610F`.
- `tools/faro-qa-runner/src/login-dev.mjs`: SHA-256 `3813419924F39BC6EDDC050360FDEECFD635B38F7B4CD159574C747D2C1AF521`.
- El hash de esta evidencia y del reporte se registra en `DEV_REPORT.md`.

Sin API/SQL de negocio, fixture, Cancel/Open, Guardar, T025/T033, smoke, QA Tester, despliegue, commit ni push.
