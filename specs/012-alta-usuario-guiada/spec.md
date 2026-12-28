# SPEC 012 — Alta guiada de usuarios

**Estado:** aprobado para implementación por el PO el 2026-12-13; desarrollo en curso.  
**Nivel:** L3 — identidad, membresías, roles y acceso a pantallas.  
**Fecha:** 2026-12-13 · America/Mexico_City  
**Destino:** Angular local y API/SQL DEV por la ruta estándar; producción excluida.

## Clarify

Se conserva el alcance expresado por el PO y sus aclaraciones en [`clarify.md`](clarify.md). C-012-01 y C-012-02 están resueltas para implementar. Política/hash y límites se cotejaron estáticamente; falta verificar login en la integración DEV.

## Objetivo

Un administrador autorizado desde el chat de Faro crea una cuenta global o reutiliza una cuenta existente y le concede acceso a una Aplicación mediante un Rol de esa Aplicación. Para cuenta nueva captura UserName derivado del correo, Email, Password, RoleName y ApplicationCode derivados/seleccionados, Name y Phone. La contraseña se introduce en un control sensible temporal del chat, nunca como texto visible ni persistido en el historial.

## Flujo

1. «Da de alta un usuario» abre «Capturando usuarios» siguiendo el patrón vigente de Pantallas/Roles.
2. Capturar correo, validar sintaxis y consultar el catálogo protegido de usuarios. Para una cuenta existente, indicar que se reutilizará y no cambiar Name, Phone, contraseña ni otros datos/accesos; no pedir esos datos otra vez. Para cuenta nueva, capturar `Name`, `Phone` y `Password` en el control sensible temporal, y derivar `UserName` exactamente del correo; rechazar si excede el máximo o colisiona, sin truncar ni sobrescribir.
3. Elegir una Aplicación activa que el administrador esté autorizado a gestionar. Reutilizar una selección estructurada válida de la caja superior una sola vez. El `ApplicationCode` enviado al API se deriva de esa selección. No capturar ni mostrar Compañía.
4. Mostrar exclusivamente Roles de la Aplicación seleccionada que tengan al menos una Pantalla activa asignada a esa misma Aplicación. El actor solo puede elegir Roles que esté autorizado a conceder. El `RoleName` enviado se deriva del Rol seleccionado. Si no hay Roles elegibles, explicar el motivo y permitir cambiar Aplicación o cancelar.
5. Revisar correo, estado nueva/existente, Name y Phone solo para cuenta nueva, Aplicación, Rol y Pantallas activas que concede ese Rol. Nunca mostrar Password en el resumen. Si la cuenta tiene otros Roles, explicar que se conservan.
6. Guardar es la única operación que cambia datos. Revalidar autorización, elegibilidad y relaciones en servidor y persistir de forma atómica; cancelar antes de Guardar no crea cuenta ni concede acceso. Resolver respuesta incierta consultando la misma operación antes de permitir un reenvío.

## Alcance

- Crear una cuenta global únicamente cuando el correo no exista y luego agregar la membresía de Aplicación y el Rol elegido, como una operación atómica.
- Reutilizar una cuenta global existente por correo según la semántica efectiva de la BD, sin duplicarla ni actualizar `Name`, `UserName`, correo, `CompanyId`, contraseña, estado u otros Roles.
- Agregar como máximo una relación en `security.ApplicationUsers` y una en `security.UserRoles` para la misma cuenta, Aplicación y Rol. Repetir la misma solicitud es idempotente; conservar toda asignación anterior.
- Restringir búsqueda/listado de cuentas, Aplicaciones y Roles al alcance autorizado del administrador, aplicando autorización en servidor.
- Obtener Pantallas permitidas mediante `security.RoleScreens` y `security.Screens`, con coincidencia de `ApplicationId` en toda la relación y `Screens.IsActive=1`.
- Implementar el endpoint nuevo y versionado `user-registration/v1` en la API compartida existente. Angular no accede a SQL.
- Mantener datos de alta y transcripts fuera del buscador general del chat cuando se capture información sensible; aplicar el mecanismo temporal de Faro compatible y cleanup correlacionado.

## Fuera de alcance y límites

- No capturar ni mostrar Compañía; no cambiar ni eliminar `Users.CompanyId`, no usar `REFA.Companies` en la autorización o relación de este flujo. Cuenta nueva: `CompanyId = NULL`; existente: conservar valor.
- Solicitar Password para una cuenta nueva únicamente en el control sensible temporal del chat; enmascararlo y excluirlo del transcript/historial persistido, logs, telemetría, errores, capturas y evidencia. Nunca devolverlo al cliente. Hash y salt se generan en servidor con el mecanismo vigente y solo se persisten allí. Para usuario existente, no pedir ni cambiar Password.
- No crear Roles, Pantallas ni relaciones `RoleScreens`; no modificar datos previos del usuario ni retirar Roles/membresías existentes.
- No inventar una invitación Google para toda Aplicación. Google Faro puede reutilizarse solo para cuentas y casos que satisfagan su mecanismo vigente; la invitación Google no se considera creadora de cuenta.
- No reutilizar el `POST /api/auth/register` heredado tal cual: requiere contraseña y RoleName, realiza creación y asignación en llamadas separadas, puede producir estado parcial y emite notificaciones etiquetadas a TPRefacciones.
- Producción, cambios en otros productos/aplicaciones, modificación de políticas de seguridad no declaradas, y commit/push quedan fuera. Publicar a DEV si se requiere está autorizado después de implementación y gates aplicables.

## Requisitos de datos

| Entidad | Regla para este flujo |
|---|---|
| `security.Users` | `Id` generado por SQL; `Email` obligatorio hasta 256; `UserName` obligatorio hasta 100; correo único y nombre de usuario único. Para cuenta nueva, usar el correo completo como `UserName` solo si cabe y no colisiona; capturar `Name`, `Phone` y Password según reglas vigentes. `CompanyId=NULL`. Una cuenta creada desde el chat se inserta con hash/salt generados en servidor, `EmailActivated=true`, `EmailActivatedAt` UTC y `SalesActivationStatus=1`; el flujo no envía correo. Conservar esos campos y credenciales sin cambios para cuenta existente. Los límites de `Name`/`Phone` se cotejarán en T001/T002 y no se truncarán. |
| `security.ApplicationUsers` | Membership por `(ApplicationId, UserId)`; única para cada par. Agregar o reutilizar idempotentemente sin reactivar una membership inactiva por inferencia. |
| `security.UserRoles` | Vínculo por `(ApplicationId, UserId, RoleId)`; conservar los demás Roles y evitar duplicados. El Rol debe pertenecer a la misma Aplicación. |
| `security.RoleScreens` / `security.Screens` | Para listar y confirmar el Rol, al menos una Pantalla activa debe estar asignada al Rol y pertenecer a la misma Aplicación. La UI presenta únicamente esas Pantallas. |

La especificación de columnas/FK/índices está en [`data-model.md`](data-model.md). El cotejo es de scripts locales; preflight SQL y cotejo de DEV son gates futuros, no se ejecutaron en esta preparación.

## Historia US1 — crear o reutilizar cuenta y conceder acceso

Como administrador autorizado, quiero dar acceso a un usuario en una Aplicación mediante un Rol válido para que entre únicamente a las pantallas asignadas a ese Rol.

### Criterios de aceptación

- **AC-012-01 Recorrido principal DEV:** primera prueba funcional. Desde Faro, capturar Email, Password (solo en control sensible), Name y Phone para una cuenta nueva, seleccionar Aplicación activa autorizada y Rol válido; revisar, guardar y comprobar exactamente una cuenta, una membership y una asignación correctas. Iniciar sesión con la credencial creada y comprobar acceso a sus Pantallas activas y denegación de una Pantalla ajena. No se acepta build/HTTP aislado como sustituto.
- **AC-012-02 Cuenta existente:** identificar por correo sin duplicar ni modificar cuenta, memberships o Roles previos; añadir únicamente la nueva asignación solicitada si hace falta; el resumen no afirma que reemplace Roles. Repetir Guardar idempotentemente.
- **AC-012-03 Entrada:** recortar solo espacios externos del correo; validar con el validador estándar del API y máximo de 256 caracteres. Rechazar vacío, whitespace interno o sintaxis inválida antes de buscar. Si `UserName` derivado >100 o ya existe con otro correo, informar que el alta no puede continuar y permitir corregir el correo o cancelar; no truncar, cambiar el UserName ni sobrescribir. No revelar información de otra cuenta a un actor no autorizado.
- **AC-012-04 Selección de Aplicación:** solo Aplicaciones activas y autorizadas; usar identidad de selección, nunca texto como ID; selección estructurada vigente no requiere confirmación redundante.
- **AC-012-05 Elegibilidad del Rol:** solo Roles de la Aplicación que tengan una o más Pantallas activas de la misma Aplicación y que el actor pueda conceder. Rol ajeno, sin pantallas, desactivado/no elegible o fuera del permiso del actor no aparece/queda rechazado en servidor.
- **AC-012-06 Revalidación:** antes de Guardar, revalidar cuenta, permiso, estado/aplicación, pertenencia del Rol y conjunto de Pantallas. Si cambió el estado o ya no queda Pantalla activa, no conceder acceso y conservar el borrador corregible.
- **AC-012-07 Privilegios existentes:** cuentas existentes conservan perfil, `CompanyId`, estado, datos, memberships y Roles. El nuevo Rol se agrega sin quitar otros. No crear o alterar `RoleScreens`.
- **AC-012-08 Atomicidad:** para cuenta nueva, Users + ApplicationUsers + UserRoles se escriben en una sola transacción. Fallo antes/durante commit no deja entidades o vínculos parciales. Para existente, la operación no duplica ni altera campos fuera de las nuevas relaciones expresamente solicitadas.
- **AC-012-09 Idempotencia y respuesta perdida:** repetir confirmación de la misma operación o consultar Status recupera el mismo resultado; no duplica cuenta, membership ni asignación. Nunca reintentar escritura a ciegas.
- **AC-012-10 Cancelar:** antes de confirmar no crea cuenta ni agrega membresía/Rol; conserva mensajes previos y restaura la vista del chat.
- **AC-012-11 Activación/autenticación:** para cuenta nueva, solicitar Password en control sensible temporal del chat, aplicar la política vigente, enviarla solo por HTTPS al endpoint y generar hash/salt en servidor; no conservar ni exponer el valor en historial, transcripts, logs, error, resumen o evidencia. La cuenta nueva persiste `EmailActivated=true`, `EmailActivatedAt` UTC y `SalesActivationStatus=1`; no se envía correo. Para cuenta existente, no solicitar ni alterar contraseña ni estados. Verificar compatibilidad con login y la política real en T001. |
- **AC-012-12 Resumen/UI:** resume correo y condición nueva/existente, Aplicación, Rol y Pantallas activas concedidas; mensaje claro si no hay Roles elegibles. Texto en español, accesible y coherente con la referencia aprobada, sin cambio visual por defecto.

## Clasificación

L3 por creación/reutilización de identidad, concesión de acceso y uso de credenciales/sesión. Requiere verificación del proveedor, transacción SQL, candidato DEV identificado y Tester independiente antes de recomendar cierre.
