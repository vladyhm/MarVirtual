# T003 — reintento de acceso QA

- **SPEC / tarea:** SPEC 007, T003 — autenticación de A-CHAT/A-SIN-CHAT y permiso efectivo al CHAT.
- **Rol y fecha:** Tester TRIBU 07, 2026-12-07 America/Mexico_City.
- **Autorización:** PO-007-DEV-012. No se intentó alta, no se llamó al API de escritura y no se modificaron datos.
- **Intento:** consultar el inventario de navegadores de esta sesión y abrir Faro DEV mediante @Browser/iab, conforme a la instrucción del PO.
- **Resultado observado:** el inventario contiene solo Chrome extensión del perfil personal, sin navegador iab. `createBrowserTab("iab", "http://localhost:4200", {visible:false})` respondió `Browser is not available: iab`. No usé ni consulté la sesión del perfil personal.
- **Resultado T003:** BLOCKED. No pude determinar si hay una sesión QA activa ni cuál identidad está autenticada; por tanto, no se verificaron autenticación ni permisos de A-CHAT/A-SIN-CHAT. No se cambió de cuenta, no se introdujeron credenciales y no se habilitó fallback.

## Desbloqueo requerido

PO/custodio: habilitar y adjuntar @Browser/iab a este hilo/subagente, o realizar allí el cambio manual entre A-CHAT y A-SIN-CHAT y avisar cuando cada sesión QA esté activa y visible en el navegador aislado. Tester reanudará la verificación únicamente en @Browser/iab. No basta la sesión del Chrome personal.

## Tabla de seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Habilitar/adjuntar @Browser/iab y preparar una sesión QA identificable | PO / custodio del navegador | BLOCKED; iab no figura en este hilo; Chrome personal excluido | Adjuntar iab a este hilo y dejar A-CHAT activo; avisar al Tester. Después, repetir con A-SIN-CHAT mediante cambio de sesión en el mismo navegador aislado |
| Verificar autenticación y permiso efectivo al CHAT para ambas identidades | Tester TRIBU 07 | Pendiente de navegador iab accesible y sesión QA activa | Revisar identidad QA en UI, permiso CHAT efectivo y respuesta de ruta/API en DEV; registrar evidencia saneada por cuenta |

