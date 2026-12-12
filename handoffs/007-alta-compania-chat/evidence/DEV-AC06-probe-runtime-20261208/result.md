# AC06 — disponibilidad de reproducción sintética

**Fecha/zona:** 2026-12-08 10:43:03, America/Mexico_City.  
**Responsable:** Developer.  
**Alcance:** comprobar si este turno puede reproducir Probe → pegado nativo → lectura booleana en una sesión IAB aislada.

## Observación

- El inventario CUA identificó el IAB asociado al chat actual. Se abrió una pestaña nueva `http://localhost:4200/login` (tab 15); no se seleccionaron ni alteraron las pestañas existentes.
- La página mostró el formulario vacío y el botón «Iniciar sesión» deshabilitado. No se intentó login.
- No se reprodujo el pegado. La skill local `computer-use` prohíbe automatizar la interfaz de ChatGPT/Codex, que es la ventana necesaria para enviar `Control+V` nativo al IAB. El runbook `handoffs/QA_LOGIN_DEV.md` prohíbe reemplazar ese mecanismo con `tab.pressKey('Control+V')` (portapapeles virtual) y el encargo no autoriza sustituirlo por `fill()`.
- Por ese límite, no se ejecutó Probe en esta sesión, no se obtuvo una comparación booleana y no se determinó causa raíz. El autochequeo sintético previo del helper y la revisión de markup siguen siendo la evidencia existente; no prueban el tránsito nativo al DOM.

## Seguridad y resultado

No se leyó SECRET, no se cargaron credenciales, no se envió formulario, no se hizo llamada HTTP, y no hubo cambios de permisos, cuentas o datos. No se guardó HAR ni captura. AC06 continúa bloqueado antes de autenticación; esto no es PASS de Tester ni diagnóstico funcional resuelto.

**Requisito para desbloquear:** un procedimiento autorizado, compatible con la política de Computer Use vigente, que pueda realizar el pegado nativo en la ventana asociada al IAB y leer únicamente igualdad booleana, seguido de limpieza verificada. Hasta entonces no cargar credenciales.
