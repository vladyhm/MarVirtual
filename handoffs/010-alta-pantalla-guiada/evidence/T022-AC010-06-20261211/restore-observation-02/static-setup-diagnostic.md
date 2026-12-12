# T022 — diagnóstico estático del `QA_CASE_SETUP_FAILED`

Fecha: 2026-12-11 (America/Mexico_City). Revisión local de helper, recibo y ejecutor; sin navegador, preflight, HTTP, API ni SQL.

El recibo `restore-observation-02/result.json` registra preflight SQL y baseline PASS, `stage=BASELINE`, `browser=null`, `historyBefore=null` y `QA_CASE_SETUP_FAILED`. En el helper, la llamada está en `run-t022-review-restore-only-02.mjs:98`; el callback debería guardar `session.browserVersion` y cambiar la etapa antes de interactuar. Al no ocurrir, no comenzó la sesión autenticada ni el escenario y no hubo Open.

`local-executor.mjs:98-108` lanza `QA_CASE_SETUP_FAILED` cuando `openDevQaSession(options)` falla y preserva solo una proyección saneada en `error.result`. El helper externo registra `error.message` como `errorCode`, pero no copia esa proyección al recibo. Por ello el resultado no identifica la etapa interna (por ejemplo, lanzamiento del navegador, apertura de login, lectura de identidad o envío de login) ni el error concreto.

No se encontró un desajuste de parámetros: el helper usa `{ alias: 'A-CHAT', headless: true, allowedEndpoints }`, la firma de `openDevQaSession` acepta esos campos y las rutas permitidas respetan el patrón declarado. Helpers T022 anteriores y el resultado T014 attempt-04 usan la misma forma y reportan sesión iniciada; esto no determina por qué falló esta ejecución.

Conclusión: causa no recuperable mediante inspección local del recibo existente. No se propone cambiar runner ni repetir la prueba en este diagnóstico. Solo una autorización nueva para una ejecución con captura allowlisted del `error.result` de setup distinguiría la etapa; no se realizó.
