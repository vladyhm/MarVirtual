# T019 Code vacío — revisión estática del timeout

Fecha: 2026-12-11 (America/Mexico_City).

## Resultado

La causa del `ERR_CONNECTION_TIMED_OUT` no se puede determinar con la evidencia persistida. En dos intentos, el inicio estándar `npm --prefix MarVirtualWeb start` completó el build, habilitó watch mode y anunció `Local: http://localhost:4200/`; el preflight oficial posterior, ejecutado con permiso de red aprobado, terminó con timeout y sin código HTTP ni formulario visible. Los procesos iniciados se detuvieron tras el fallo. Los artefactos no incluyen un log de socket/bind ni una traza del proceso Chromium que permita localizar el tramo que agotó el tiempo.

El runner usa Chromium headless y `page.goto(http://localhost:4200/login, waitUntil: domcontentloaded, timeout: 12000)`. `angular.json` no fija explícitamente host ni puerto; selecciona el builder `@angular/build:dev-server` y la proxy existente. La proxy solo envía `/api/**` a `127.0.0.1:15009`, por lo que no media el GET de `/login`. Estos hechos descartan la proxy API como explicación directa, pero no distinguen entre disponibilidad/bind del servidor durante la navegación, resolución local de `localhost` o el transporte del navegador.

No se iniciaron servicios, no se probó conexión/preflight, no se usaron hosts o puertos alternos, y no hubo login, sesión, fixture, SQL ni solicitud de negocio durante esta revisión.

## Evidencia revisada

- `evidence/T019-AC010-05-code-empty-20261211/attempt-start-verified-preflight.md` SHA-256 `D7DB944CED12182F42A55EAB8DF65F0FD768DFD91235F7D50A95A6DEC7C3C6DF`; JSON SHA-256 `03880EF9E815F4A3BEB02207A8E8E1FD846335C0167F8E154D544DE1025E2387`.
- `evidence/T019-AC010-05-code-empty-20261211/attempt-03-start-and-preflight.md` SHA-256 `42C14AF6157D3FDAAE2CD3DAEF6402BBE66BA8E6CFCD26F69087059A1380AD3E`; JSON SHA-256 `63558AE44167129B1759E004AA7C71D8C14F9C16F79F7521961212B913CA25B3`.
- `MarVirtualWeb/package.json` SHA-256 `AD28580E0CA8C63E392FD7E33AE8232D070066AAABCD12F575D5B8EB6046F1C0`.
- `MarVirtualWeb/angular.json` SHA-256 `D980B7DCCFF7D550E96C1D380608EF7220A6DB411D9341B0913128F756CEDC1D`.
- `MarVirtualWeb/proxy.mantarraya-dev.json` SHA-256 `53597109E9F5573446AA3F4A344EB817488D0C8D76A894D15C36BB7209FB4F39`.
- `tools/faro-qa-runner/src/local-executor.mjs` SHA-256 `E76E24947321573A9D24E032381362B765967009EF8BB2DF9EE31B6AE4FBEA70`.
- `tools/faro-qa-runner/src/login-dev.mjs` SHA-256 `19F63F9F4C52F5A2C16324FD7FA5DAF87D3FE5C0036F2358A23563B33493D81B`.

## Límite y reanudación

No hay hipótesis de causa raíz que esta evidencia permita preferir. T019 Code vacío sigue bloqueada antes de sesión; reanudarla requiere que el preflight oficial alcance el formulario de login en `localhost:4200` dentro de una ejecución autorizada, sin inferir disponibilidad del solo mensaje `Local` de `ng serve`.