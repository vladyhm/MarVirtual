# T019 — diagnóstico local con bind explícito

- Fecha/hora: 2026-12-11 15:15–15:16 America/Mexico_City.
- Autorización: PO autorizó un diagnóstico local único con bind explícito, lectura del listener y un preflight oficial.
- Arranque: `npm --prefix MarVirtualWeb start -- --host 127.0.0.1`; build completado, watch mode listo. La consola anunció `http://127.0.0.1:4200/`.
- Listener: `Get-NetTCPConnection -LocalPort 4200 -State Listen` con lectura elevada devolvió `127.0.0.1 | 4200 | Listen | PID 7092`. La primera lectura bajo sandbox falló por acceso CIM y no se usó como resultado.
- Preflight oficial: salida literal `FORM_HTTP=NONE FORM_VISIBLE=false ERROR=net::ERR_CONNECTION_TIMED_OUT`; exit 1. Permiso elevado aprobado.
- Limpieza: se detuvo el proceso Angular.
- No hubo login, sesión QA, fixture, Open, Cancel, postcheck, solicitud de negocio ni SQL.
- Conclusión: el proceso escuchaba en loopback con el host explícito, pero Chromium del ejecutor siguió expirando. La falta de listener no explica este intento; no se puede determinar con la evidencia disponible si el bloqueo restante está en el navegador, la ruta del proceso o la navegación. No se cambió `package.json`, `angular.json`, runner ni producto.
