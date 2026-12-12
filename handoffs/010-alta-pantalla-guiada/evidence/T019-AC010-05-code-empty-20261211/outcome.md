# T019 / AC-010-05 — Código vacío

**Resultado:** BLOCKED_BEFORE_SESSION. El preflight SQL autenticado pasó (`MarVirtualDb_Dev`, `marvirtual_dev`, exit 0). El preflight Web oficial contra `localhost:4200` devolvió `FORM_HTTP=NONE`, `FORM_VISIBLE=false`, `net::ERR_CONNECTION_REFUSED`, incluso tras ejecución con permiso aprobado.

`runLocalQaCase` no inició; no hubo autenticación, Open, selector, Capture, Cancel ni solicitudes de negocio. No se creó fixture. La prueba no acredita ni falla la validación de Código vacío; queda pendiente hasta recuperar el servicio Web y reanudar una única ejecución correlacionada.

Evidencia saneada en `outcome.json`.
