# T014/T019 — Angular y preflight Web condicionado

Se inició Angular con el comando ya existente `npm --prefix MarVirtualWeb start`; `ng serve` completó el build, activó watch mode y anunció `http://localhost:4200/`. El preflight Web oficial único, ejecutado con `require_escalated` aprobado, devolvió literalmente `FORM_HTTP=NONE FORM_VISIBLE=false ERROR=net::ERR_CONNECTION_TIMED_OUT` (exit 1).

Se detuvo el proceso y la condición de la orden exigía detenerse aquí: SQL preflight, query limitada T014, Cancel y postcheck no se ejecutaron. No hubo login ni solicitudes de negocio, ni cambios a app/configuración/runner.
