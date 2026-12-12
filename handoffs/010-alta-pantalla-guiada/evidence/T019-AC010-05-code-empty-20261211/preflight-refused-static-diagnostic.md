# Diagnóstico local del rechazo de preflight — T019

El Coordinator informó que el preflight elevado más reciente (una sola ejecución después de detener el servidor Angular) devolvió literalmente `FORM_HTTP=NONE FORM_VISIBLE=false ERROR=net::ERR_CONNECTION_REFUSED`, exit 1. En esta inspección local read-only, `netstat` no muestra un listener en `:4200` y no hay proceso `node` activo. Esto es consistente con que el proceso `ng serve` ya se había detenido cuando ocurrió el rechazo; no se repitió preflight ni se inició servicio.

Configuración inspeccionada: `MarVirtualWeb/package.json` define `start` como `ng serve`; `MarVirtualWeb/angular.json` usa el dev-server sin sobrescribir host/puerto y el log previo anunció `http://localhost:4200/`. El runner fija `DEV_LOGIN_URL=http://localhost:4200/login`; `localPreflight` inicia Chromium, navega a esa URL y bloquea rutas salvo GET estático del mismo origen. No hay proxy requerido para GET `/login`; proxy `/api/**` va a `127.0.0.1:15009`.

**Causa comprobada:** el rechazo más reciente ocurrió después de detener el proceso y ahora no existe listener en 4200. **Límite:** esto no explica el `ERR_CONNECTION_TIMED_OUT` que se observó en un preflight anterior mientras el log de `ng serve` anunciaba ready; no existe snapshot de socket ni log persistido de ese instante, por lo que esa causa permanece indeterminada. No se alteró código/config/runner, ni se inició proceso, sesión, SQL o llamada API.

## Huellas locales

- `MarVirtualWeb/package.json`: `AD28580E0CA8C63E392FD7E33AE8232D070066AAABCD12F575D5B8EB6046F1C0`
- `MarVirtualWeb/angular.json`: `D980B7DCCFF7D550E96C1D380608EF7220A6DB411D9341B0913128F756CEDC1D`
- `tools/faro-qa-runner/src/local-executor.mjs`: `E76E24947321573A9D24E032381362B765967009EF8BB2DF9EE31B6AE4FBEA70`
- `tools/faro-qa-runner/src/login-dev.mjs`: `19F63F9F4C52F5A2C16324FD7FA5DAF87D3FE5C0036F2358A23563B33493D81B`
