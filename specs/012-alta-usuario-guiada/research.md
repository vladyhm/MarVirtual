# Research — SPEC 012 Alta guiada de usuarios

**Fecha:** 2026-12-13 · America/Mexico_City  
**Método:** lectura estática de scripts y código local; sin conexión/consulta a SQL DEV, sin requests, sin mutaciones y sin despliegue.

## Hallazgos observados

1. El DDL local `D:/Proyectos/API_dev/DataBase/security.Users.Table.sql` define `UserName nvarchar(100) NOT NULL`, `Email nvarchar(256) NOT NULL`, `PasswordHash` y `PasswordSalt` obligatorios, `CompanyId int NULL`, y constraints únicos independientes para Email y UserName. `Id` tiene default `NEWID()`. El esquema local no demuestra los defaults efectivos de DEV.
2. El DDL local `security.ApplicationUsers.Table.sql` usa PK `(ApplicationId, UserId)`, `IsActive` y `JoinedAt`; el DDL local `security.UserRoles.Table.sql` usa PK `(ApplicationId, UserId, RoleId)` y FK compuesta Aplicación/Rol. Esto respalda idempotencia de relaciones, pero no una transacción conjunta de cuenta y permisos.
3. El DDL local `security.RoleScreens.Table.sql` vincula Roles y Screens. La implementación debe cotejar `RoleId`, `ScreenId`, `Role.ApplicationId`, `Screen.ApplicationId` y `Screen.IsActive`; el filtro solo por nombre o por rol no basta.
4. El endpoint local `AuthController.Register` acepta UserName, Email, Password, RoleName, ApplicationCode, Name, Phone y CompanyId; llama `CreateUserAsync` y luego `AssignRoleAsync` en operaciones distintas. Después arma token de confirmación, cola correo con asunto/plantilla «Activa tu cuenta en TPRefacciones» y dispara notificación `registro_usuario`. No es un contrato seguro/atómico para este flujo.
5. `security.User_Create` inserta Users y ApplicationUsers en un SP, exige hash/salt y acepta CompanyId. No inserta UserRoles en la misma transacción. La llamada `security.User_AssignRole` separada busca por UserName y agrega el Role si falta; no aporta una operación conjunta idempotente de creación de cuenta + membership + Rol.
6. `security.User_ActivateEmail` activa Email usando UserId y Email, pero no establece contraseña. Por decisión PO, el alta por chat establecerá `EmailActivated=1`, timestamp UTC y `SalesActivationStatus=1` para cuentas nuevas, sin envío de correo ni confirmación. `SalesActivationStatus=1` es una decisión funcional PO, no un default DEV comprobado.
7. `PasswordHasher` local implementa PBKDF2-HMAC-SHA256, salt aleatorio de 16 bytes, 100,000 iteraciones y hash de 32 bytes. `AuthController.ChangePassword` exige mínimo 8 caracteres; se reutilizará esa política mínima para el alta y no se inventa máximo. El login local además exige cuenta activa/no bloqueada/no eliminada, `SalesActivationStatus=true`, `EmailActivated=true` y hash coincidente.
8. El DDL local limita Name a 150 y Phone a 30; el endpoint validará los límites sin truncar. La recuperación de contraseña local genera códigos y envía correo con plantilla/asunto/BCC heredados de TPRefacciones; no se reutilizará tal cual en Faro.
9. La UI Angular tiene login de Google y campo opcional de código de invitación; SPEC003 define la invitación como vínculo de un solo uso a `UserId` interno preexistente. No crea cuentas por coincidencia de correo ni habilita Google para todas las Aplicaciones.
10. El PO decidió un endpoint nuevo y versionado de usuarios dentro de la API compartida. La revisión técnica futura fija convenciones sin reabrir esa decisión de diseño.

## Consecuencia de diseño

El Plan define una operación nueva y versionada en la API compartida, transaccional e idempotente, que captura Email/Name/Phone y Password transitorio sensible para cuenta nueva; deriva UserName del Email, calcula hash/salt con el hasher local, crea Users con `EmailActivated=1`, timestamp y `SalesActivationStatus=1`, y agrega/reutiliza ApplicationUsers y UserRoles sin reemplazar accesos; no envía correo desde el alta. El cotejo local identificó política mínima de 8 caracteres, hasher PBKDF2 y límites Name 150/Phone 30. C-012-01 y C-012-02 quedan resueltas para implementar; el comportamiento se confirmará contra el candidato DEV con el E2E. Se cotejan defaults, índices, collation, SP, permisos y configuración DEV tras preflight. No se propone cambiar REFA ni las columnas de seguridad.

## Límites de la evidencia

Esta lectura no consultó datos de negocio ni metadatos de SQL DEV y no confirma que los objetos, constraints, políticas o código local coincidan con el runtime del túnel o la candidata publicada. No se realizó login, activación, correo ni alta.
