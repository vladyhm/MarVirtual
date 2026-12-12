# T003 — alcance del navegador compartido

- **Tarea:** verificación de disponibilidad para T003, sin iniciar/cambiar sesión ni hacer pruebas del producto.
- **Rol/fecha:** Tester TRIBU 07, 2026-12-07 America/Mexico_City.
- **Interfaz documentada consultada:** `mcp__cua_repl` `cua.getState()`.
- **Inventario:** `browsers: []`; ninguna pestaña listada. El inventario de apps tampoco muestra Chrome o Edge. No se utilizó el perfil personal.
- **Intento de enlace:** `cua.createBrowserTab("iab", "http://localhost:4200", {visible:false})`.
- **Error exacto:** `Browser is not available: iab`.
- **Alcance:** no pude enlazar el tab Faro abierto por el PO ni observar qué identidad QA está activa, autenticación o permiso CHAT. No se inició sesión, no se introdujeron credenciales, no hubo llamada API ni escritura.
- **Resultado:** T003 permanece sin verificación Tester en este entorno. El plugin/tag `[@Navegador](plugin://browser@openai-bundled)` no produjo una superficie de navegador visible a este subagente por CUA; tampoco hay conector de navegador independiente expuesto en su inventario de herramientas.

## Tabla de seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Exponer el tab compartido de Faro o @Browser/iab al entorno de Tester | PO / custodio del navegador | BLOCKED; `browsers: []`; error `Browser is not available: iab` | Adjuntar el tab compartido a este agente/hilo de modo accesible por una interfaz de navegador documentada, o ejecutar T003 desde el hilo que sí tenga el navegador. No reutilizar el perfil personal |
| Verificar identidad QA y permiso efectivo CHAT, primero A-CHAT y luego A-SIN-CHAT | Tester TRIBU 07 | Pendiente de acceso de solo lectura al tab DEV autenticado | Registrar resultado por alias; solicitar al PO cambio manual de sesión si solo una identidad está disponible |

