# SPEC 015 — Liga guiada de Usuario y Rol

**Estado:** `CLOSED` por orden expresa del PO Vladimir, 2026-12-16 · America/Mexico_City, aceptando los residuales QA documentados. QA L3 continúa `PARTIAL` según `TEST_REPORT.md`; cierre por excepción, no `QA_PASSED`.  
**Nivel:** L3 — cambia asignaciones de acceso de cuentas a Aplicaciones.  
**Fecha:** 2026-12-16 · America/Mexico_City.  
**Destino:** Angular local y Mantarraya/SQL DEV por túnel; producción excluida.

## Objetivo

Permitir que un administrador autorizado asigne un Rol existente a una cuenta existente desde el conector entre las tarjetas Roles y Usuarios, siguiendo el flujo ya usado por Compañías–Aplicaciones y Pantallas–Roles.

## Flujo

1. Al pulsar el conector Roles–Usuarios, Faro activa únicamente ese conector y abre el panel de captura a la izquierda, preservando el chat y la selección previa.
2. Faro reutiliza las selecciones estructuradas vigentes de Rol y Usuario. Si ambas están resueltas, consulta el estado del par y muestra el resumen; si falta una, pregunta solo por ese elemento. Sin selecciones, sigue el orden del diagrama: Rol y después Usuario.
3. El administrador elige coincidencias de los catálogos actuales. La búsqueda usa nombre/código de Rol y nombre/correo/nombre de usuario para identificar una cuenta; la identidad persistida siempre son IDs estructurados, nunca texto libre.
4. La Aplicación se deriva del Rol seleccionado y se muestra como contexto. No se captura Compañía ni se editan los datos de la cuenta.
5. El resumen muestra Usuario, Rol y Aplicación, e indica si la membresía de esa Aplicación ya existe o se agregará. El servidor consulta el estado; solo si falta la asignación se muestra Guardar. No hay guardado automático ni segunda confirmación.
6. Guardar valida de nuevo autorización, cuenta, Rol, Aplicación, pantallas activas del Rol y membresía. Agrega el Rol y, si no existe membresía, la crea junto con la asignación en una sola operación atómica. Si la membresía existe inactiva, detiene el flujo sin reactivarla.
7. Una asignación existente no se duplica. Si el estado revela un UserRole preexistente pero falta la membresía de ApplicationUsers, Faro informa inconsistencia y detiene la operación sin reparar ni conceder acceso implícitamente. Si el resultado de Guardar es incierto, consulta el estado de la misma pareja antes de habilitar otro intento.
8. Cancelar antes de Guardar abandona la propuesta y restaura el chat, historial y selección anterior sin escribir.

## Datos relacionados

| Dato capturado/visible | Regla |
|---|---|
| Usuario existente | Obligatorio; seleccionar una cuenta global existente y elegible. Presentar nombre y un identificador suficiente (correo/nombre de usuario). No cambiar el perfil. |
| Rol | Obligatorio; seleccionar un Rol existente de cualquier Aplicación activa que el administrador pueda gestionar; para conceder acceso debe tener al menos una Pantalla activa de esa Aplicación. |
| Aplicación | Solo contexto visible, derivado de `Roles.ApplicationId`; no se pide como tercer dato. |
| Membresía | Estado visible de `ApplicationUsers`: activa, faltante (se agregará con el Rol) o inactiva (se rechaza, sin reactivación implícita). |

## Reglas de negocio y seguridad

- Reutilizar la autorización administrativa Faro en servidor y revalidarla al buscar, consultar estado y guardar. La decisión funcional de SPEC012 —el administrador puede conceder Roles de todas las Aplicaciones— se reutiliza aquí; solo se ofrecen Aplicaciones activas.
- Solo seleccionar Usuarios existentes con `IsActive=1`, `IsBlocked=0`, `IsDeleted=0`, `EmailActivated=1` y `SalesActivationStatus=1`. Si la cuenta deja de cumplir la elegibilidad antes de Guardar, rechazar sin cambio.
- `Roles` no tiene estado propio en el esquema revisado: el Rol debe existir, pertenecer a una Aplicación activa y tener al menos una Pantalla activa asignada en esa Aplicación. Revalidar lo anterior al guardar.
- La Aplicación del Usuario/Rol debe coincidir en `ApplicationUsers` y `UserRoles`. Si falta la membresía, crearla activa junto con el Rol; si existe inactiva, no reactivarla ni continuar.
- Agregar como máximo una relación `UserRoles` para `(ApplicationId, UserId, RoleId)`. Una asignación previa se informa sin duplicar. Conservar los demás Roles y membresías.
- Si existe `UserRoles` pero falta `ApplicationUsers`, tratarlo como inconsistencia preexistente: no insertar, reactivar ni reparar relaciones automáticamente; informar que requiere revisión de datos.
- Los IDs se derivan de selecciones del catálogo. El cliente no envía nombres como identidad ni contexto de permiso confiado.
- Cancelar, selección inválida, falta de permiso, conflicto, repetición o fallo transaccional no modifica el perfil ni deja membresía/Rol a medias.
- Reutilizar el diagrama, conector activo amarillo/ámbar, panel, revisión, Guardar/Cancelar, estado, recuperación y Default Alerts de los dos ligues anteriores; no cambiar el estilo ni otros conectores.
- No crear tablas, columnas, bitácora de administración, API paralela ni acceso SQL desde Angular. La auditoría confirma que el SP `security.User_AssignRole` actual solo asigna por UserName/RoleName/ApplicationId, se invoca desde el alta heredada y no administra la membresía ni valida toda la elegibilidad. El contrato propuesto usa Mantarraya compartida y una operación versionada segura; debe reutilizar los objetos existentes y no agregar esquema.

## Criterios de aceptación

- **AC-015-01 Inicio y selección estructurada:** el conector abre el panel izquierdo y resalta solo la relación activa; los IDs estructurados vigentes se precargan y solo se pregunta por lo faltante.
- **AC-015-02 Búsqueda:** se pueden localizar Usuarios y Roles desde el catálogo actual; si hay más de una coincidencia, el administrador selecciona explícitamente. Cada opción muestra contexto suficiente, incluida la Aplicación del Rol.
- **AC-015-03 Revisión:** el resumen identifica Usuario, Rol, Aplicación y estado de membresía antes de Guardar; no presenta otros Roles del Usuario como reemplazados.
- **AC-015-04 Asignación nueva:** Guardar agrega exactamente una fila de `UserRoles`; crea `ApplicationUsers` activa solo si falta; ambos cambios se confirman o revierten juntos.
- **AC-015-05 Asignación existente/idempotencia:** el par ya asignado se informa sin duplicar; doble clic, reintento o concurrencia conserva una sola relación.
- **AC-015-12 Inconsistencia preexistente:** un UserRole existente sin membresía activa no dispara una reparación implícita; estado y Guardar la bloquean sin escrituras.
- **AC-015-06 Elegibilidad:** servidor rechaza cuenta no elegible, Rol inexistente, Aplicación inactiva, Rol sin Pantallas activas de la misma Aplicación o membresía existente inactiva; no escribe.
- **AC-015-07 Autorización:** búsqueda, estado y Guardar exigen sesión y permiso Faro vigente; un actor no autorizado no enumera ni asigna.
- **AC-015-08 No modificación de cuenta:** `Users` y campos existentes no cambian; CompanyId, perfil, credenciales y Roles anteriores se preservan.
- **AC-015-09 Cancelación y fallos:** Cancelar no escribe; los errores de persistencia no dejan `ApplicationUsers` o `UserRoles` parciales.
- **AC-015-10 Respuesta incierta:** se consulta la misma pareja antes de permitir reintento y nunca se anuncia éxito antes de confirmación.
- **AC-015-11 Presentación y accesibilidad:** usa los estados y alertas Default existentes, con teclado, resumen legible y sin cambios visuales ajenos al conector activo.

## Historias de usuario

### US1 — Asignar un Rol a una cuenta existente (P1)

Como administrador autorizado, quiero elegir un Usuario existente y un Rol de una Aplicación y guardarlos para conceder ese acceso sin alterar su perfil ni sus otros Roles.

**Prueba independiente:** preparar un Usuario sintético activo, un Rol elegible y su estado de membresía; seleccionar, revisar, guardar, comprobar las relaciones exactas y limpiar solo el fixture propio.

1. **Given** que Usuario y Rol están seleccionados, **When** inicio el ligue, **Then** Faro precarga ambas selecciones y consulta el estado sin guardar automáticamente.
2. **Given** que falta la membresía de la Aplicación, **When** confirmo una asignación elegible, **Then** se crea una membresía y un UserRole atómicamente.
3. **Given** que la pareja ya está asignada, **When** consulto el estado, **Then** no aparece Guardar y no se duplica.

### US2 — Evitar asignaciones no elegibles o fuera de permiso (P1)

Como plataforma, quiero rechazar cuentas, Roles, Aplicaciones o membresías no elegibles para no conceder acceso inválido.

**Prueba independiente:** probar cada condición de rechazo por API/UI y comprobar cero relaciones nuevas.

### US3 — Cancelar y recuperarse sin efectos parciales (P2)

Como administrador, quiero cancelar antes de guardar y recuperarme de respuestas inciertas sin perder el contexto ni duplicar accesos.

**Prueba independiente:** cancelar en estado MISSING y simular/revisar recuperación de respuesta incierta con postchecks exactos.

## Casos límite

- Usuario o Rol superior obsoleto, eliminado o ambiguo.
- Cuenta global no elegible, sin membresía, con membresía inactiva o con la asignación ya existente.
- Rol sin Pantallas activas, Aplicación inactiva o Pantalla que se desactiva entre revisión y Guardar.
- El actor pierde sesión o permiso, dos administradores guardan al mismo tiempo o el servidor confirma el commit pero se pierde la respuesta.
- Falla al crear membresía o asignación; se requiere rollback conjunto.
- Cancelar o cambiar una selección mientras hay una consulta pendiente.

## Fuera de alcance

Crear Usuarios, Roles, Aplicaciones, Pantallas o `RoleScreens`; modificar perfiles o credenciales; quitar/revocar otros Roles; reactivar membresías; asignar Compañías; cambiar permisos globales, autenticación o esquema; producción, API paralela, bitácora administrativa o cambios a otros conectores.

## Supuestos

- La base dispone de las tablas y claves existentes descritas en `data-model.md`; no se propone migración de esquema.
- El alta de membresía faltante para una cuenta ya existente sigue la regla aprobada en SPEC012: insertar si falta, reutilizar si está activa y detenerse si está inactiva.
- La ruta segura se implementará en la API compartida Mantarraya. La operación `User_AssignRole` existente no se considera suficiente sin envoltura/validación server-side y atomicidad de membresía.
- L3 por concesión de permisos y posible creación de dos relaciones de acceso; DEV no implica autorización de producción.
