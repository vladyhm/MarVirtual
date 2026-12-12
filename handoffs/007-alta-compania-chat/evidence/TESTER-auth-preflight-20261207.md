# T003 — preflight de autenticación QA

- **SPEC / tarea:** SPEC 007, T003 — autenticar cuentas QA y verificar permiso efectivo al CHAT.
- **Rol y fecha:** Tester TRIBU 07, 2026-12-07 America/Mexico_City.
- **Autorización:** PO-007-DEV-012. No se aceptó compañía, no se llamó al API de alta y no se modificaron datos.
- **Entorno:** Faro DEV local `http://localhost:4200/login`, abierto en `@Browser/iab` aislado.
- **Navegador:** @Browser/iab disponible en esta ejecución. El primer intento de abrirlo visible desde el subagente no fue admitido; se abrió en segundo plano, modalidad soportada.

## Resultado observado

1. La página de login de Faro DEV cargó y mostró la opción «Continuar con Google».
2. Se activó el control Google únicamente para comprobar el flujo normal. Google presentó una sesión de navegador personal ya autenticada. No se eligió ni utilizó esa identidad. No se conserva su identificador en esta evidencia.
3. La autenticación de A-CHAT y A-SIN-CHAT y sus permisos efectivos al CHAT **no se pudieron comprobar**. Aunque el PO autorizó localizar las entradas por sus encabezados exactos en SECRET, esta sesión no ofrece un mecanismo de entrega directa de secretos al formulario del navegador que los mantenga fuera de los parámetros/historial de interacción. No se leyó ni copió ningún valor secreto para intentar el acceso.
4. El login Google no se considera bloqueado por un error del proveedor: el impedimento es la disponibilidad de una sesión personal y la falta de un canal de autenticación seguro con las cuentas QA. Por tanto, **no se activó ni solicitó implementar el login temporal**.

## Estado de T003

**BLOCKED (verificación Tester incompleta).** No hay evidencia independiente de que ambas cuentas autentiquen ni de su permiso efectivo. La localización anterior de los dos encabezados, reportada por Development, no sustituye esta comprobación.

**Desbloqueo requerido:** habilitar un mecanismo aprobado para que @Browser/iab autentique las dos cuentas sintéticas desde SECRET sin exponer credenciales en el chat, entradas de herramientas, logs, capturas, código o handoffs; o proporcionar un flujo normal Google QA aislado que permita seleccionar esas identidades. Después, Tester repetirá T003. Si Google impide el acceso, reportará evidencia saneada al Coordinator antes de considerar el login temporal conforme a PO-007-DEV-012.

## Tabla de seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Desbloquear autenticación segura de cuentas QA en @Browser/iab | PO / custodio de SECRET y entorno DEV | BLOCKED; el navegador abre DEV, pero ofrece una sesión Google personal y no hay puente seguro de credenciales QA | Habilitar selección normal de A-CHAT/A-SIN-CHAT o un mecanismo de lectura/autenticación seguro sin exponer secretos; avisar al Coordinator y reasignar T003 a Tester |
| Continuar desarrollo independiente de T005/B003 | Developer asignado por Coordinator | En curso según HMS; no depende de esta verificación de autenticación | Entregar su siguiente tarea/evidencia autorizada y publicar tabla vigente |

