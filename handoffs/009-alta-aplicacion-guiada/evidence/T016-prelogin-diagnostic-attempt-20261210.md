# T016 — diagnóstico allowlisted de navegación A-CHAT

**Estado:** `BLOCKED_BEFORE_AUTH`; SQL/fixture/rutas Application `NOT_RUN`. **Fecha/zona:** 2026-12-10 · America/Mexico_City.

## Única sesión posterior a la proyección

Se ejecutó una sola `runLocalQaCase` oficial A-CHAT, con el allowlist previsto de historial y Application `view/capture/confirm`. El PO había comunicado un preflight previo `FORM_HTTP=200 FORM_VISIBLE=true`; se conserva como observación separada.

Salida allowlisted de la sesión: `stage=open-form`; `formHttpStatus=null`; `localPath=null`; `usernameVisible=null`; `passwordVisible=null`; `passwordTypeIsPassword=null`; `failureCode=NAVIGATION_FAILED`; `loginStatus=null`; `authentication=NOT_VERIFIED`; `browserClosed=true`.

Esto localiza el fallo en la navegación `page.goto` antes de una respuesta Playwright: el helper no alcanzó a asignar status/path ni a evaluar los selectores. No fue un fallo observado del selector o del tipo. El marcador indica navegación fallida; el detalle de transporte/causa no se conserva. No llegó a `read-identity`, submit ni callback, así que no se ejecutó SQL/fixture ni endpoints de negocio. Sin reintento.

## Cambios locales y validación

Se extendió solo la proyección del login runner con status, pathname local sin query, booleans de visibilidad/tipo y categoría fija de fallo. No se conserva excepción cruda. `node --check` pasó en login helper, wrapper y runner focal antes del único intento. El wrapper SQL y los SQL setup/reset preparados no se ejecutaron.

## Hashes

- `tools/faro-qa-runner/src/local-executor.mjs`: SHA-256 `E76E24947321573A9D24E032381362B765967009EF8BB2DF9EE31B6AE4FBEA70`.
- `tools/faro-qa-runner/src/login-dev.mjs`: SHA-256 `19F63F9F4C52F5A2C16324FD7FA5DAF87D3FE5C0036F2358A23563B33493D81B`.
- Runner focal `T016-HTTP-application-run-20261210.mjs`: SHA-256 `00E811D0FE83C8D17555C7506B30FF7EEA97A5D88B918A208926A7D24C2D57EA`.
- Wrapper SQL `T016-HTTP-sql-phase-20261210.ps1`: SHA-256 `4B02815394ECFF535D15ABA2D8AC9EEDFB93BA9D072CAF8E07FDD31E95641568`.
- SQL setup/reset: `CE4F343A3BB573E93B51B2F4DBAC97F3928E0DB1D0708FE94CEE95A1F3A7FC37` / `1A31712B3803B1144672CA3532140A12A06F616D0F3F0EEE7C1194E949D40F02`.

Sin SQL, fixture, API de negocio, Open/Cancel/Guardar, smoke, QA Tester, deploy, commit o push.
