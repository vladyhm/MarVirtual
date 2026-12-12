# T019 — preflight oficial elevado del Coordinator

- Fecha/hora local: 2026-12-11 15:02 America/Mexico_City.
- Comando oficial: `node D:\Proyectos\MarVirtualPlatform\tools\faro-qa-runner\src\local-executor.mjs preflight`.
- Permiso: elevación acotada `require_escalated` aprobada.
- Resultado literal: `FORM_HTTP=NONE FORM_VISIBLE=false ERROR=net::ERR_CONNECTION_REFUSED`; exit 1.
- Alcance: no login, sesión, fixture, Open, SQL ni solicitud API de negocio.
- Interpretación posterior de Development: al ejecutar este comando Angular estaba detenido y no había listener en :4200; esto explica este rechazo. No explica el timeout del intento siguiente cuando `ng serve` había anunciado ready.
