# Data model — SPEC 005 Explorador de accesos

**Estado:** modelo base verificado por metadata read-only de
`MarVirtualDb_Dev` el 2026-12-01. La adenda de contacto usa las columnas
existentes y sólo altera el SP de consulta mediante la migración 008.

## Modelo E-R funcional del PO

Compañías ↔ Aplicaciones ↔ Pantallas ↔ Roles ↔ Usuarios ↔ Dispositivos, con la
relación adicional Aplicaciones ↔ Usuarios. Se usa la imagen del PO como
referencia conceptual y las PK/FK existentes para materializar relaciones; no
se infiere vínculo por coincidencia de nombre.

## Entidades y llaves físicas

| Entidad conceptual | Objeto físico | Llave/estado relevante | Proyección propuesta para revisión |
|---|---|---|---|
| Compañía | `security.GeneralCompanies` | `Id` GUID PK, `Code` único, `Name`, `IsActive` | code, nombre, estado |
| Habilitación compañía-app | `security.CompanyApplications` | PK `(GeneralCompanyId, ApplicationId)`, `IsActive` | estado y par compañía/app |
| Aplicación | `security.Applications` | `Id` GUID PK, `Code` único, `Name`, `IsActive` | code, nombre, estado |
| Pantalla | `security.Screens` | `Id` int PK, FK `ApplicationId`, code único por app, `IsActive` | code, title, route y estado aprobados |
| Rol | `security.Roles` | `Id` int PK, FK `ApplicationId`, nombre único por app; no hay estado | nombre y descripción; app obligatoria |
| Concesión rol-pantalla | `security.RoleScreens` | PK `(RoleId, ScreenId)` y FKs | par de relación; no crear concesiones |
| Asignación usuario-rol | `security.UserRoles` | PK `(ApplicationId, UserId, RoleId)`; FKs compuestas | rol agrupado por aplicación |
| Membresía usuario-app | `security.ApplicationUsers` | PK `(ApplicationId, UserId)`; `IsActive` | habilitación por app separada de estado usuario |
| Usuario | `security.Users` | `Id` GUID PK; `UserName`/`Email` únicos; `Phone` nullable; estados `IsActive`, `IsBlocked`, `IsDeleted`, `EmailActivated`, `SalesActivationStatus` | correo y teléfono sólo como detalle explícitamente pedido para un usuario identificado; teléfono nulo se presenta no registrado. No se agregan columnas. |
| Registro de dispositivo | `security.DeviceRegistrations` | `Id` int PK; FK `UserId`; no `ApplicationId`; `IsActive` bit; `AppVersion` nvarchar(20); `LastSeen` datetime2 | Q-005 validada en DEV mediante metadata y definición de SP: mostrar estado y versión sólo para registros activos; `LastSeen` es la última alta/actualización del registro de notificaciones, escrito con `SYSDATETIME()` (hora local SQL). Excluir token e identificador de instalación. |
| Contexto del chat | `MARVIRTUAL.ChatConversationContext` (nuevo, autorizado por Q-003) | PK/FK `ConversationId`; propietario y aplicación; selección tipada por entidad; relación pendiente/candidatos; `ExpiresAtUtc`, `UpdatedAtUtc` | Almacenar sólo contexto interno para continuaciones; IDs no salen al cliente ni se envían a Foundry. El SP comprueba propietario y permiso Faro. Expira con `exp` del Bearer y se limpia en logout. Requiere script de creación/reversión y SP de lectura, upsert y limpieza antes de despliegue. |

## Significado de acceso efectivo

La membresía de `ApplicationUsers` indica relación/habilitación en la
aplicación; no es equivalente a rol. `UserRoles` asigna roles dentro de una
aplicación; `RoleScreens` concede pantallas; `Screens.IsActive` marca estado de
pantalla. La pantalla visible se calcula con la regla de elegibilidad de
`MARVIRTUAL.Chat_QueryUserAccess` actual (cuenta activa/no bloqueada/no
eliminada, activaciones requeridas, membresía activa, pantalla activa y al menos
una concesión). Se consolidará una vez en SP con resultado único por `ScreenId`.
Los criterios de activación exactos se preservan y se cotejan al refactorizar;
no los redefine la UI ni Luna.

`security.Auth_GetUserScreens` no basta como sustituto directo: no contiene toda
la regla de estado de cuenta usada por el chat. La comparación y pruebas de
paridad son obligatorias antes de declarar un único cálculo canónico.

## Límites del modelo / preguntas

- `security.Users.CompanyId` (`int`) referencia `REFA.Companies(id)`, no
  `security.GeneralCompanies(Id)` (`uniqueidentifier`). No existe FK entre
  `Users` y `GeneralCompanies`.
- `security.ApplicationUsers` y `security.UserRoles` no tienen columna
  `GeneralCompanyId`; el app-user no es por sí mismo user-company.
- `DeviceRegistrations` tampoco tiene `ApplicationId`, y sus SP conocidos pueden
  devolver token. No describir registros como sesiones activas. Q-005 se
  validó por metadata y definición de `security.DeviceRegistration_Upsert`, sin
  leer filas personales: `IsActive`, `AppVersion`, `LastSeen`; el SP escribe
  `LastSeen = SYSDATETIME()` al insertar/actualizar. No usar SP que expongan
  tokens para esta consulta.
- El PO confirmó listar sólo datos activos. Excluir registros inactivos con
  columnas reales; para `Roles`, que no tiene columna de estado, no inventar ni
  mostrar un estado de actividad.
- `ChatConversations`/`ChatMessages` existentes no guardan selección
  estructurada ni expiración del contexto. Q-003 autoriza una tabla nueva bajo
  `MARVIRTUAL`; la migración y reversión se documentan y validan antes del
  despliegue DEV.
