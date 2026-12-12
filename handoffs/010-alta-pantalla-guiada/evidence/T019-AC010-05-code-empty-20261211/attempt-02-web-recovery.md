### T019 continuidad — recuperación Web y Code vacío (bloqueado)

Se revisó `MarVirtualWeb/package.json`: el inicio vigente es `npm run start` (`ng serve`). No había listener visible en 4200. Se inició con ese comando; Angular completó el build y anunció `http://localhost:4200/`. El preflight Web oficial se ejecutó con permiso aprobado, pero devolvió `FORM_HTTP=NONE`, `FORM_VISIBLE=false`, `net::ERR_CONNECTION_TIMED_OUT`. Se detuvo el proceso de esta tentativa tras fallar el preflight. No se editó código ni configuración; no inició `runLocalQaCase`, login, sesión, Open ni fixture; cero solicitudes de negocio. Código vacío permanece NOT_RUN/BLOCKED_BEFORE_SESSION. No se probó host alterno ni se repitió el preflight.

Evidencia: `attempt-02-web-recovery.json`.
