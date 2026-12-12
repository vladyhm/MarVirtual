# T014 — recuperación final: bloqueo del preflight Web

El permiso `require_escalated` fue aprobado y el preflight Web oficial se ejecutó una sola vez antes de cualquier SQL/API. Salida literal: `FORM_HTTP=NONE FORM_VISIBLE=false ERROR=net::ERR_CONNECTION_REFUSED` (exit 1). Se detuvo en la puerta indicada: SQL preflight, query dirigida, Cancel y postcheck no se ejecutaron. No hubo Open ni API de negocio.
