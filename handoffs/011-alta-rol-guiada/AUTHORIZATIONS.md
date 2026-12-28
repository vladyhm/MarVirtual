# AUTHORIZATIONS — SPEC 011 Alta guiada de Roles

| ID | Fecha/zona | Autoridad | Alcance | Estado |
|---|---|---|---|---|
| Preparación de análisis SPEC011 | PO en este chat, 2026-12-12 · America/Mexico_City | PO | Auditar repeticiones/autorizaciones de SPEC010 y preparar análisis de alta guiada de Roles con los datos y límites proporcionados. | Documentación autorizada; no aprueba implementación, consulta SQL DEV, migración, escritura de negocio, API runtime ni despliegue. |
| Permiso/alcance SPEC011 | PO en este chat, 2026-12-12 · America/Mexico_City | PO | «SI»: `FARO_ADMIN` en `ELFARO` puede dar de alta Roles para todas las Aplicaciones activas. El servidor debe validar sesión, rol y Aplicación activa. No se asignan Pantallas, Usuarios ni permisos al crear el Rol. | Decisión incorporada a Clarify/SPEC/Plan. No equivale a aprobación de implementación ni autoriza destinos fuera de DEV. |
| Aprobación de SPEC/Plan/Tasks/test-plan e inicio DEV | PO en este chat, 2026-12-12 · America/Mexico_City | PO | «Adelante con el desarrollo entonces»: aprueba el paquete SPEC011 vigente y autoriza iniciar su secuencia en DEV según gates, incluido nuevo endpoint en API compartida y publicación solo a mantarraya-dev cuando T011 lo habilite. Producción, cambios de permisos y schema quedan fuera. | Aprobación de implementación registrada; usar misma secuencia y límites del paquete. |

| Persistencia idempotente mínima SPEC011 | PO en este chat, 2026-12-12 · America/Mexico_City | PO | Ante la solicitud concreta de autorizar el soporte SQL mínimo y la respuesta «Ya vas a empezar con tus autorizaciones?, resuélvelo», se autoriza completar la función principal en DEV con una tabla aislada de operaciones Role y un SP `MARVIRTUAL.Chat_RoleRegistration` para open/capture/view/status/cancel/confirm. Confirm crea el Role por transacción en `security.Roles`; no cambia tablas/índices de negocio, permisos, `RoleScreens`, `UserRoles` ni `ApplicationUsers`. Incluir rollback exacto. | Cambio acotado de implementación autorizado por instrucción directa del PO; usar preflight, script revisado y DEV únicamente. |

Las rutas QA rutinarias y reglas generales de `handoffs/WORKFLOW.md` siguen disponibles; no se pedirá autorización por cada test o retest rutinario incluido en el alcance aprobado.

