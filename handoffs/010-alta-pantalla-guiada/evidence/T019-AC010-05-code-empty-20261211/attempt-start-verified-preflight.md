# T019 — inicio estándar con preflight único

El comando existente `npm --prefix MarVirtualWeb start` inició `ng serve`; build completo, watch mode activo y mensaje `Local: http://localhost:4200/`. El único preflight Web oficial se ejecutó con `require_escalated` aprobado y devolvió literalmente `FORM_HTTP=NONE FORM_VISIBLE=false ERROR=net::ERR_CONNECTION_TIMED_OUT` (exit 1).

El servidor iniciado se detuvo al fallar el preflight. No hubo login, sesión QA, fixture ni requests de negocio; sin retry ni cambios en app/runner/configuración. T019 Code vacío sigue bloqueada antes de sesión.
