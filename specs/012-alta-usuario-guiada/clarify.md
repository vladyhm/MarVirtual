# Clarify — SPEC 012 Alta guiada de usuarios

**Fecha:** 2026-12-13 · America/Mexico_City  
**Estado:** decisiones funcionales resueltas; política local de credencial cotejada estáticamente. Runtime DEV/preflight y aprobación del paquete registrados en CURRENT_TASK.

## Decisiones ya fijadas por el PO

- Alcance: crear cuenta global o reutilizar cuenta por correo y conceder acceso a una Aplicación mediante un Rol.
- Datos de alta: revisar `security.Users`, `security.ApplicationUsers`, `security.UserRoles`, `security.RoleScreens` y el flujo de autenticación.
- Para cuenta nueva, solicitar en el chat `email`, `password`, `name`, `phone`, Aplicación y Rol; derivar `userName` del email y `applicationCode`/`roleName` de las selecciones estructuradas. Capturar la contraseña en control sensible temporal, enmascarada y excluida del historial/logs/evidencia. Para cuenta existente, reutilizarla sin pedir ni cambiar contraseña, Name o Phone. `CompanyId=NULL` para nueva y preservado para existente; no usar REFA.Companies.
- Roles limitados a la Aplicación elegida que tengan al menos una Pantalla activa de esa Aplicación; nunca crear `RoleScreens` desde este flujo.
- La cuenta existente conserva sus datos y accesos; una asignación nueva se agrega, no reemplaza los Roles anteriores.
- Prueba principal primero en DEV y después bordes; correcciones/reintentos dentro del SDD aprobado no requieren nueva autorización rutinaria.
- El PO aprobó iniciar la implementación del nuevo SPEC el 2026-12-13. El endpoint será nuevo y versionado en la API compartida.
- El administrador autorizado puede conceder todos los Roles de todas las Aplicaciones. El servidor debe validar que la solicitud procede de un administrador autorizado; la UI no es control de seguridad.
- Una cuenta nueva creada desde el chat tendrá `EmailActivated=true` y fecha UTC desde el servidor. No se enviará correo desde este flujo ni se esperará confirmación por email.
- Una cuenta nueva creada desde el chat tendrá también `SalesActivationStatus=1` por defecto, asignado por el servidor; las cuentas existentes conservan el valor actual.
- Email de entrada: recortar solo espacios externos, validar mediante el validador estándar del API y limitar a 256 caracteres. Si el correo no cabe en `UserName` (100) o colisiona con otra cuenta, detener sin truncar/sobrescribir y permitir corregir el correo o cancelar.
- El PO autorizó publicación en DEV si se requiere para el endpoint nuevo, después de aprobar el paquete y satisfacer sus gates. Producción queda excluida.

## Preguntas materiales pendientes

### C-012-01 — Credencial inicial y elegibilidad para iniciar sesión — RESUELTA PARA IMPLEMENTAR

**Resuelto por PO:** el alta por chat marca `EmailActivated=true`, `EmailActivatedAt` UTC y `SalesActivationStatus=1` en el servidor para una cuenta nueva. No envía correo de confirmación ni requiere que el usuario confirme email. En cuentas existentes no cambia estos valores.

**Resuelto por PO:** el chat solicitará Password al crear una cuenta nueva junto con Name y Phone. Derivará UserName de Email y RoleName/ApplicationCode de las selecciones. Password será entrada sensible temporal enmascarada; no aparecerá en mensajes persistidos, historial, resumen, logs ni evidencias. La API la recibirá por HTTPS, aplicará la política de contraseña vigente y generará hash/salt del lado del servidor. Para una cuenta existente se reutiliza la cuenta sin pedir ni cambiar esos campos.

**Cotejo estático local:** `PasswordHasher` usa PBKDF2-HMAC-SHA256 con salt de 16 bytes, 100,000 iteraciones y hash de 32 bytes; la política existente de cambio de contraseña exige al menos 8 caracteres. `security.Users` permite `Name` hasta 150 y `Phone` hasta 30; `UserName` hasta 100. El login local exige cuenta activa, no eliminada, no bloqueada, `SalesActivationStatus=true`, `EmailActivated=true` y contraseña válida. La implementación del endpoint reutilizará el hasher y aplicará la longitud mínima de 8; no fijará máximo de contraseña no definido por el sistema.

**Verificación pendiente de integración:** confirmar los mismos requisitos en el candidato DEV y probar el inicio de sesión completo con la cuenta sintética del E2E. No es una decisión de producto pendiente.

**Riesgo:** exponer o persistir Password en transcript, logs, telemetría o evidencia comprometería credenciales. El endpoint heredado y su recuperación de contraseña están ligados a notificaciones de TPRefacciones; no se deben reutilizar tal cual.

### C-012-02 — Alcance de autorización para conceder Roles — RESUELTA

**Decisión PO:** el administrador autorizado puede conceder todos los Roles de todas las Aplicaciones. El servidor revalida la autorización administrativa y que Aplicación/Rol/Screens cumplan las reglas vigentes al confirmar. Esta decisión no concede permiso a un usuario no administrador ni permite confiar en la UI.

**Riesgo aceptado en diseño:** el permiso es amplio y permite concesión de Roles privilegiados por un administrador autorizado. Se debe evitar escalamiento por usuarios no autorizados con control server-side y probar denegación antes de escritura.

## Preguntas técnicas que no requieren decisión adicional del PO

- Verificar en preflight de DEV collation/normalización de Email/UserName, constraints, defaults, transacciones, comportamiento de cuentas eliminadas y definición/estado real de SP.
- Confirmar convenciones, autorización y compatibilidad del proveedor para el endpoint nuevo. El alta por chat no envía correo; cualquier mecanismo separado de credenciales/activación debe respetar el flujo de autenticación vigente. No afirmar que un script local o Swagger sea runtime DEV.
- Cuenta coincidente pero inactiva, bloqueada o eliminada: criterio seguro por defecto es no reactivarla ni modificarla; rechazar el otorgamiento y dar orientación sin revelar datos innecesarios.
- Membership existente inactiva: no reactivarla por inferencia; tratar como no elegible hasta que se determine la regla autorizada existente.
- Email que cabe en `Email` pero supera `UserName` (100), o colisión de UserName: detener y resolver con el usuario antes del resumen final; no truncar ni inventar un nombre alterno.

## Salida de Clarify

El alcance funcional y C-012-01/C-012-02 están resueltos para implementar. La evidencia de política/hash/login es estática local; el E2E verificará el runtime DEV. El PO autorizó publicación solo en DEV si se requiere, después de superar los gates aplicables; producción excluida.
