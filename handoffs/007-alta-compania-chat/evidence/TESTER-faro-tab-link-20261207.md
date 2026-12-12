# T003 — intento de enlazar tab Faro compartido

- **Rol/fecha:** Tester TRIBU 07, 2026-12-07 America/Mexico_City.
- **Alcance:** inventario y enlace de solo lectura solicitados por PO/Coordinator; sin login, cambio de sesión, alta, API de escritura ni modificación de datos.
- **Interfaz:** CUA documentada (`getState`, `listBrowsers`, `listTabs`, `getTab`).
- **Inventario:** `getState()` presentó `browsers: []`; `listBrowsers()` y `listTabs()` devolvieron listas vacías. El inventario de apps no muestra navegador Chrome/Edge para este agente.
- **Intento URL:** `getTab({url:"http://localhost:4200/administracion-accesos"})` devolvió `getTab({ url }) requires an explicit browser.`
- **Intento iab explícito:** `getTab({url:"http://localhost:4200/administracion-accesos"},{browser:"iab"})` devolvió exactamente `Browser is not available: iab`.
- **Resultado:** no fue posible enlazar ni observar el tab de Faro. Estado de autenticación, alias QA y permiso CHAT: **NO OBSERVABLES**. No se consultó ni usó el perfil Chrome personal. La captura indicada por PO no queda accesible como tab inspeccionable en la API CUA de este agente.

## Tabla de seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Exponer el tab Faro en la interfaz CUA de Tester | PO / custodio del navegador | BLOCKED; CUA no enumera navegador/tab y `getTab` a iab falla con error exacto registrado | Compartir el tab mediante un @mention de tab accesible por CUA en este hilo, o realizar T003 desde el hilo que tenga el navegador activo |
| Verificar A-CHAT y A-SIN-CHAT por separado | Tester TRIBU 07 | Pendiente de tab accesible de solo lectura | Ver alias activo y acceso efectivo CHAT; reportar cada identidad sin datos personales; pedir cambio manual de sesión para la segunda si corresponde |

