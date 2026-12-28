# Auditoría de patrones y fuentes — SPEC 015

**Fecha:** 2026-12-16 · America/Mexico_City  
**Estado:** lectura documental/código; no hubo llamadas API ni escritura SQL.

## Conclusión ejecutiva

El conector Usuario–Rol debe reutilizar el patrón operativo de los conectores Compañía–Aplicación (SPEC013) y Pantalla–Rol (SPEC014): selección estructurada desde las tarjetas, activación visual del conector, panel guiado izquierdo, pregunta solo por el extremo faltante, revisión, Guardar explícito, estado consultable y Cancelar que restaura el contexto. No hace falta crear una tabla de captura ni un mecanismo visual nuevo.

Sí cambia la persistencia de dominio: el vínculo Usuario–Rol usa `security.UserRoles`, y el acceso a una Aplicación requiere la membresía `security.ApplicationUsers`. Si esta membresía falta, SPEC012 aprobó crearla al asignar; debe ser atómica con `UserRoles`. Una membresía inactiva se rechaza y no se reactiva implícitamente.

## Comparación de conectores existentes

| Comportamiento | Compañía–Aplicación (013) | Pantalla–Rol (014) | Regla reutilizable en 015 |
|---|---|---|---|
| Inicio | Conector cambia a estado activo y abre panel | Igual | Activar solo Roles–Usuarios; conservar chat |
| Precarga | IDs estructurados de tarjetas | IDs estructurados de tarjetas | Reutilizar ambos IDs válidos; preguntar solo faltante |
| Selección | Coincidencia explícita de catálogo; nombre libre no es identidad | Igual | Usuario y Rol se resuelven a sus IDs |
| Confirmación | Resumen/estado, Guardar explícito | Igual | Mostrar usuario, rol, aplicación derivada y membresía |
| Escritura | Una relación por operación | Una relación por operación | Una asignación de rol por operación; membresía faltante en la misma transacción |
| Reintento | Estado evita duplicar y permite consultar resultado incierto | Igual | Estado por usuario/aplicación/rol; no duplicar `UserRoles` |
| Cancelación | No escribe y restaura contexto | Igual | No deja cambios antes de Guardar |
| Feedback | Default Alerts y errores saneados | Igual | Reusar variantes y estilos; sin cambio ajeno |

### Diferencias de modelo que no se deben ocultar

- SPEC013 persiste `CompanyApplications`, clave `(GeneralCompanyId, ApplicationId)`, con `IsActive`; no se reactiva un vínculo inactivo.
- SPEC014 persiste `RoleScreens`, clave `(RoleId, ScreenId)`; la elegibilidad deriva de Rol/Pantalla y su Aplicación. Su estado es `MISSING`/`LINKED`.
- SPEC015 escribe `UserRoles`, clave `(ApplicationId, UserId, RoleId)`, y puede necesitar crear `ApplicationUsers`, clave `(ApplicationId, UserId)`. No se debe copiar literalmente el SP de SPEC014 ni usar una tabla auxiliar para capturar el flujo.

## Fuentes cotejadas

- `specs/013-ligue-compania-aplicacion/spec.md`, `plan.md`, `contracts/company-application-link-v1.md`, `tasks.md` y handoff: patrón del flujo y límites. Cierre excepcional por el PO; el histórico conserva TP-013-17 `PARTIAL`, no se interpreta como QA global completo.
- `specs/014-ligue-rol-pantalla/spec.md`, `plan.md`, `tasks.md`, `contracts/role-screen-link-v1.md`, `tests/test-plan.md`, `design-reference.md`, reportes y `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts`: patrón implementado del conector; SPEC014 fue cerrado por orden PO con QA L3 `PARTIAL` y TP-014-09 `NOT_RUN` aceptado. No se presenta como cierre técnico perfecto.
- `specs/012-alta-usuario-guiada/data-model.md` y sus decisiones aprobadas: administrador autorizado puede conceder Roles de todas las Aplicaciones; al conceder rol a un usuario existente, reutilizar membresía activa, crearla si falta, rechazarla si está inactiva; no modificar perfil ni accesos previos.
- DDL y SP de fuente API oficial bajo `../API_dev/DataBase/...`: `security.Users`, `ApplicationUsers`, `Roles`, `UserRoles`, `Screens`, `RoleScreens`, `Applications` y `security.User_AssignRole`. La inspección fue de lectura.

## Hallazgo de proveedor

El SP legado `security.User_AssignRole` localiza extremos por `UserName`, `RoleName` y `ApplicationId`, e inserta `UserRoles` si no existe. En la definición inspeccionada no valida la elegibilidad completa de cuenta, rol/pantallas y Aplicación activa, no crea/reutiliza `ApplicationUsers`, y no demuestra una transacción conjunta para membresía+asignación. Por tanto, no basta para el contrato de este flujo tal como está.

La especificación prescribe una operación versionada en la API compartida Mantarraya, sin API paralela ni nueva tabla/esquema. T001 deberá cotejar rutas/proveedor exactos y decidir cómo adaptar/reusar la operación/SP existente con validación y atomicidad. Si el proveedor actual no puede cumplirlo sin alterar objetos existentes, debe detenerse ese diseño para decisión de alcance; esta especificación no autoriza crear esquema.

## Límites de esta auditoría

No se realizó preflight SQL autenticado, lectura de datos de negocio, ejecución del SP, llamada a DEV, prueba de UI ni cambio de producto. El conteo de tablas evitadas es uno: no se propone tabla de captura; se reutilizan dos tablas de relaciones existentes.
