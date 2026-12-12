# T016 — discrepancia preflight visible / A-CHAT stage open-form

**Tipo:** análisis estático; sin navegador, login, requests, SQL o fixture. **Fecha/zona:** 2026-12-10 · America/Mexico_City.

## Comparación de implementación

- URL común: `DEV_LOGIN_URL` es `http://localhost:4200/login` (`login-dev.mjs:10`). Tanto `localPreflight` como `openDevQaSession` navegan esa URL con Chromium headless y `serviceWorkers: 'block'` (`local-executor.mjs:60-72`, `login-dev.mjs:483`). No hay diferencia de host/ruta.
- Selectores: el preflight espera `#login-user` visible y luego consulta visibilidad de `#login-password`; la sesión espera visibilidad de ambos. El HTML contiene ambos IDs. La diferencia de `waitUntil`/timeout es 12 s para preflight y 20 s para sesión; el tiempo de espera de username es 10 s explícito en preflight y 15 s por defecto en sesión.
- Routing: preflight permite solo GET del mismo origen fuera de `/api`; `openDevQaSession` permite esos mismos recursos estáticos y además sus endpoints comunes/allowlist. Por tanto la regla de Playwright no bloquea el GET de `/login` ni sus assets. Ambos bloquean service workers.
- Validación adicional de sesión: después de la navegación y los dos locators, `openDevQaSession` exige `form.status()===200` y `#login-password.getAttribute('type')==='password'` (`login-dev.mjs:483-487`). `localPreflight` devuelve HTTP status y visibilidad, pero no inspecciona el atributo `type` (`local-executor.mjs:70-73`). El markup enlaza el tipo al signal `passwordVisible()` y la señal inicial es `false` (`login-page.ts:25`, `login-page.html:54`), por lo que el tipo esperado inicialmente es `password`; no hay evidencia runtime del valor que tuvo el intento fallido.
- El argumento Playwright adicional `--disable-sync` aparece en `openDevQaSession` y no en preflight. No hay código leído que pruebe que explique la diferencia.

## Stage y dato no observable

`openDevQaSession` asigna `stage='open-form'` después de `newPage()` y no lo cambia a `read-identity` hasta que terminaron route setup, listeners, navegación, waits de locators, HTTP/type check y fingerprint (`login-dev.mjs:391-492`). El fingerprint captura sus propios errores. Por tanto `open-form` delimita que no llegó a leer identidad, pero no identifica qué operación dentro de ese intervalo falló.

El helper sustituye cualquier excepción por `SANITIZED_ERROR_AT_RECORDED_STAGE`; `runLocalQaCase` conserva solo etapa, login/auth, probes y cleanup. No conserva el error original, `formHttpStatus`, URL final, flags de visibilidad ni valor booleano del tipo. El capability script anterior convierte cualquier excepción de apertura o evaluación a `T016_ANGULAR_SERVICE_READY=unavailable` (`T016-http-angular-capability-20261209.mjs:22-24`). El preflight PASS comunicado por Coordinator acredita únicamente su propia navegación/visibilidad y no prueba las condiciones adicionales de esa sesión.

## Conclusión

No se encontró causa reproducible por código. El check adicional de `type=password` es una diferencia concreta que el preflight no mide, pero el source muestra `passwordVisible=false` inicialmente y no existe observación del DOM de la ejecución fallida para probar un mismatch. El dato técnico faltante para separar las causas es una salida pre-login allowlisted de `formHttpStatus`, `#login-user`/`#login-password` visibles, `passwordTypeIsPassword`, URL final y clase de error de navegación/selector/form. No se ejecutó instrumentación porque esta revisión no autoriza nuevas sesiones.

## Archivos y hashes

- `tools/faro-qa-runner/src/local-executor.mjs`: SHA-256 `B8959888CC904F8F6441FCD3FFAE9A3213FD9FEB5651C78FD9D8DF5E08E199A3`.
- `tools/faro-qa-runner/src/login-dev.mjs`: SHA-256 `04D9BD55398CC68A50FB5507C6710780EAA6EA519BC131C3C4F3366554D8DAFB`.
- `handoffs/009-alta-aplicacion-guiada/evidence/T016-http-angular-capability-20261209.mjs`: SHA-256 `7722882AA19DDF0696CB9A31774EE989A01877611F5BD1B1C0D247539BC83057`.
- `MarVirtualWeb/src/app/features/login/pages/login-page.ts`: SHA-256 `D51A95946F7CE0C3F8E8344AF936B7979C122F6828D31CF27C0B9C09FBA1785A`.
- `MarVirtualWeb/src/app/features/login/pages/login-page.html`: SHA-256 `365DAFCF2FDE0429816415154E5D9518FDD898031A8EE1F71C57FC2CE2FDBCAB`.
- Angular builder `options.js`: SHA-256 `B1093A533DF34757D12F609136F84B34FEDEEA356D0596CCB1AA683FA03F3C5C`.
