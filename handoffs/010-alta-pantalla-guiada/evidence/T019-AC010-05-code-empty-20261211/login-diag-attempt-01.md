# T019-LOGIN-DIAG — resultado de una navegación instrumentada

Fecha: 2026-12-11 (America/Mexico_City). Coordinator acusó e inició la tarea. Angular se inició con `npm --prefix MarVirtualWeb start`; compilación completa, watch mode y anuncio `Local: http://localhost:4200/`.

## Señal de navegación

Se hizo una sola navegación no autenticada de Chromium a `http://localhost:4200/login`, con service workers bloqueados y solicitudes limitadas a GET de mismo origen fuera de `/api/**`. La petición principal GET `/login` inició a 203 ms y falló a 1.219 s con `net::ERR_CONNECTION_TIMED_OUT`. Chromium no recibió cabeceras HTTP: status y Content-Type no disponibles; tampoco ocurrieron `DOMContentLoaded` o `load`. No llegó a la etapa de documento cargado seguido de espera de recursos/eventos. El stdout disponible de `ng serve`, correlacionado con esa corrida, no mostró una línea de request; esto no prueba por sí solo que el servidor no recibiera la solicitud.

La señal sitúa el fallo antes de que Chromium reciba una respuesta HTTP del documento. No permite determinar si el origen está en el bind/escucha de Angular o en la ruta local del navegador. No hubo login, contenido/body capturado, credenciales, sesión QA, fixture, API de negocio ni SQL. Angular se detuvo al terminar.

La primera preparación del launcher no llegó a navegar: el script fijó `PLAYWRIGHT_BROWSERS_PATH=0` después del import estático y el navegador no arrancó. Se corrigió el orden en memoria para igualar el import dinámico del executor existente antes de realizar la única navegación. No se modificó runner, aplicación, proxy, permisos ni configuración.

## Resultado y reanudación

T019 Code vacío permanece bloqueada antes de sesión. La alternativa restante para ubicar la causa sería una observación nueva, autorizada por separado, de bind/escucha del proceso y ruta del navegador durante una única navegación; no se hizo otra conexión ni diagnóstico de red en esta tarea.

## Huellas

- Resultado saneado: `login-diag-attempt-01-result.json` SHA-256 `DF3F76C717A4569DD6228C95308D05CB3D06B15ECE695C480DDDCBCD178BB937`.
- `MarVirtualWeb/package.json` SHA-256 `AD28580E0CA8C63E392FD7E33AE8232D070066AAABCD12F575D5B8EB6046F1C0`.
- `MarVirtualWeb/angular.json` SHA-256 `D980B7DCCFF7D550E96C1D380608EF7220A6DB411D9341B0913128F756CEDC1D`.
- `tools/faro-qa-runner/src/local-executor.mjs` SHA-256 `E76E24947321573A9D24E032381362B765967009EF8BB2DF9EE31B6AE4FBEA70`.