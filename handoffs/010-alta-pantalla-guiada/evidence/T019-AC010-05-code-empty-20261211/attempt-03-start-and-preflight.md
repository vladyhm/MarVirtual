# T019 — reinicio estándar y preflight Web único

Se ejecutó el comando existente `npm --prefix MarVirtualWeb start`. `ng serve` completó el build, habilitó watch mode y anunció `Local: http://localhost:4200/`. A continuación se ejecutó una sola vez el preflight Web oficial con aprobación de red acotada. Salida exacta: `FORM_HTTP=NONE FORM_VISIBLE=false ERROR=net::ERR_CONNECTION_TIMED_OUT` (exit 1).

El flujo T019 no se inició. No hubo login, sesión QA, fixture ni solicitud de negocio. Se detuvo el proceso Angular iniciado después del fallo; no hubo segundo preflight. Sin cambios a código/configuración/runner.
