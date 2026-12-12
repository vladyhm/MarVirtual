# Diagnóstico local del preflight Web — T019 Code vacío

**Resultado:** causa raíz no determinada. Inspección local acotada completada; sin preflight nuevo, navegador, sesión, API, SQL o solicitud de negocio.

- `MarVirtualWeb/package.json` define `start` como `ng serve`; `angular.json` usa el builder Angular dev-server y configuración development por defecto, con proxy existente `proxy.mantarraya-dev.json` para `/api/**` → `127.0.0.1:15009`.
- El log de la ejecución ya observada informa build completo y anuncia `http://localhost:4200/`. No hay un log persistido de socket/host, por lo que esa línea no permite verificar la ruta de red desde el proceso del navegador del runner.
- `tools/faro-qa-runner/src/local-executor.mjs` ejecuta Chromium headless para `preflight`; `login-dev.mjs` navega a `http://localhost:4200/login`. El preflight pasado tras iniciar Angular fue `FORM_HTTP=NONE FORM_VISIBLE=false ERROR=net::ERR_CONNECTION_TIMED_OUT`.
- La proxy configura el destino API, pero no interviene en la navegación GET `/login`; no explica por sí sola el timeout.
- No se cambió runner, aplicación, configuración, proxy ni método. No se probaron hosts/puertos alternos ni se repitió el preflight.

**Requisito externo para reanudar:** restablecer la disponibilidad de `localhost:4200` para el Chromium del ejecutor QA oficial de modo que su siguiente preflight Web aprobado reciba HTTP 200 y muestre el formulario de login. Hasta que eso se observe, no iniciar `runLocalQaCase`/Code vacío.

## Huellas de archivos inspeccionados

- `tools/faro-qa-runner/src/local-executor.mjs`: `E76E24947321573A9D24E032381362B765967009EF8BB2DF9EE31B6AE4FBEA70`
- `tools/faro-qa-runner/src/login-dev.mjs`: `19F63F9F4C52F5A2C16324FD7FA5DAF87D3FE5C0036F2358A23563B33493D81B`
- `MarVirtualWeb/angular.json`: `D980B7DCCFF7D550E96C1D380608EF7220A6DB411D9341B0913128F756CEDC1D`
- `MarVirtualWeb/package.json`: `AD28580E0CA8C63E392FD7E33AE8232D070066AAABCD12F575D5B8EB6046F1C0`
- `MarVirtualWeb/proxy.mantarraya-dev.json`: `53597109E9F5573446AA3F4A344EB817488D0C8D76A894D15C36BB7209FB4F39`
