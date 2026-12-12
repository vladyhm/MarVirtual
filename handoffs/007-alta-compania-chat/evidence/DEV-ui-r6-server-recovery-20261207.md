# SPEC007 — recuperación del servidor r6

Fecha: 2026-12-07 23:30 America/Mexico_City. Responsable: Developer frontend.

Coordinator/Tester informó que `http://127.0.0.1:4218` respondía `net::ERR_CONNECTION_REFUSED`, sin listener, PID anterior 9196 ausente y sesión 91425 no disponible. Su IAB sí podía controlar DOM; el error separado de Native apps no se clasificó como bloqueo del navegador ni de Google.

Se restableció la misma candidata desde los activos existentes, sin compilar, repetir tests ni cambiar fuentes del producto. El launcher de recuperación verifica todos los SHA del `build-manifest.json` y reutiliza literalmente el bloque del servidor estático y sus helpers de `MarVirtualWeb/scripts/spec007-company-registration.mjs`, omitiendo exclusivamente su preparación/build previo. Las observaciones de esta ejecución se guardan en una subcarpeta nueva para conservar los manifiestos y resultados anteriores.

- URL: `http://127.0.0.1:4218/__spec007/runner`.
- Listener observado: `127.0.0.1:4218`, PID 1676; sesión de ejecución 79964.
- Ambas rutas `/administracion-accesos?scenario=ready&candidate=r6` y `/preclinic-original?candidate=r6` respondieron HTTP 200.
- SHA de `main.js` servido: `A1AA3C67A45F3DA2ED8A88B03789ADC4E8E7694D6AE0C73326AAA2655F7CCE12`, idéntico al manifiesto r6.
- SHA del manifiesto r6 preservado: `D7B314F25BB18E46209D3AF5BDEA374F71BDFFEB9C38B72166B36DAF1B8DE3E1`.
- CSP original conservada: `default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-src 'self'; frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'`.

Evidencia: `DEV-ui/T014-flow-20261207-r6-final/recovery-20261207-2330/recovery-evidence.json`, `server.json`, `restore-existing-r6.mjs` y `static-server-original-fragment.mjs`. No se abrió navegador, leyó SECRET ni ejecutó negocio desde Developer. El dictamen visual sigue correspondiendo a Tester.

El agente mantiene su turno abierto mientras Tester coteja. No debe finalizarlo antes del acuse/orden de limpieza de Coordinator, pues la terminación anterior coincidió con la pérdida del proceso local.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Retomar cotejo r6 | Tester en hilo principal | Listener restaurado y activos acreditados | Observar Inter y botones desde el mismo IAB |
| Mantener servidor disponible | Developer frontend | Turno abierto; sin cambios de candidata | Conservar sesión 79964 hasta acuse de limpieza |
| Terminar servidor local | Coordinator → Developer frontend | Pendiente de concluir observaciones | Ordenar cierre y registrar terminación sin borrar evidencia |
