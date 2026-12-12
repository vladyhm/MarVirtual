# T015 — smoke DEV de selector de Aplicaciones, solo lectura

Fecha local: 2026-12-11 · America/Mexico_City. Preflight SQL fresco: `PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0`.

`runLocalQaCase` autenticó A-CHAT (`login 200`, `HISTORY_ALLOWED`, ruta `/administracion-accesos`) y cerró su contexto QA mediante el cleanup normal del runner. Desde ese contexto se invocó una sola vez el método Angular `ScreenRegistrationApiService.searchApplications('HINEBA')`, que envía `POST /api/RAG-MarVirtual/application-selector/v1/search`; `allowedEndpoints` contenía únicamente esa ruta. No se abrió el alta de Pantallas, no hubo `/open`, `/chat`, ni SQL de negocio.

Respuesta: HTTP 200, dos opciones saneadas: `HINEBA (HINEBA)` y `HINEBAAPP (HINEBAAPP)`. HINEBA aparece en la lista del selector de Aplicaciones activas. Requests `/chat` durante la sonda: 0; requests `/screen-registration/v1/open`: 0. Resultado `PASS_FOCAL_READ_ONLY_SELECTOR`. No se observó identidad de imagen runtime; el resultado corresponde al servicio DEV observado y no a una candidata exacta.

La llamada se hizo por el servicio Angular autenticado con la cuenta A-CHAT, sin iniciar el flujo ni obtener/escribir datos de negocio. El recibo conserva solo estado/código HTTP, conteo y pares nombre/código; no conserva IDs, token ni cuerpo completo.

## Evidencia

- Proyección saneada `result.json`, SHA-256 `7C738D654DD7A979DCCCC6D2A5DC77550DAC9CDC185A2D2978682D8F6886E85F`.
- Helper `run-t015-selector-readonly.mjs`, SHA-256 `690B41404B955610DEC7AE6DE3F04E6583E8D755C5DBC8C890A8E1DB6DE861FE`.
