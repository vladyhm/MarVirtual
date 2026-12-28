# Propuesta de contrato — `user-registration/v1`

**Estado:** endpoint nuevo aprobado por PO para implementación SPEC012; contrato de implementación.  
**Proveedor propuesto:** API unificada Mantarraya existente.  
**Consumidor:** Faro Angular. Angular no conecta a SQL.

## Propósito

Capturar, revisar y confirmar una concesión de acceso a una Aplicación mediante un Rol elegible. El servidor obtiene la identidad del actor de la sesión y aplica autorización en cada operación. No aceptar ActorId, CompanyId, PasswordHash, PasswordSalt, token/código de activación ni permisos enviados por cliente. `Password` se acepta solo para una cuenta nueva por el canal HTTPS sensible descrito abajo; nunca se devuelve.

## Rutas propuestas

Base propuesta: `/api/RAG-MarVirtual/user-registration/v1/`. Se agregará como endpoint nuevo al proveedor compartido Mantarraya; no se condiciona a reutilizar una ruta de registro preexistente.

| Operación | Entrada lógica | Efecto |
|---|---|---|
| `POST /open` | `CreationRequestId` | Crear o recuperar operación temporal; no consultar ni modificar registro salvo lookup protegido inicial si el contrato autorizado lo permite. |
| `POST /view` | correladores de operación | Recuperar snapshot propio, sin mutación de negocio. |
| `POST /lookup-email` | correo capturado | Resolver coincidencia bajo permiso y respuesta que no filtre datos; no guardar cuenta. La conveniencia/riesgo de una ruta separada frente a `capture` se cierra en Plan. |
| `POST /applications` | operación/sesión | Devolver solo Aplicaciones activas que el actor puede gestionar. |
| `POST /roles` | ApplicationId estructurado | Devolver Roles elegibles y sus Screens activas, todas de la misma Aplicación y concedibles por el actor. |
| `POST /capture` | correladores, revisión, campo y valor; datos no sensibles | Aceptar paso actual o corregir; no escribe Users, memberships o grants. Password no se captura por el canal general ni se guarda en el estado temporal. |
| `POST /confirm` | correladores, revisión actual y Password solo en rama de cuenta nueva | Revalidar todo, generar hash/salt del lado servidor y ejecutar transacción atómica/idempotente. Es el único paso de persistencia; no retener Password en logs, estado temporal ni respuesta. |
| `POST /status` | OperationId | Resolver la misma operación tras respuesta incierta; no inicia otra alta. |
| `POST /cancel` | correladores | Cerrar operación temporal propia sin efecto de negocio antes de confirmación. |

La secuencia y número de rutas pueden simplificarse durante T003 si se mantiene autorización, privacidad, secuencia guiada, revisión y recuperación. No transportar datos funcionales por query/path.

## Snapshot y estados

Snapshot propuesto: estado, paso, revisión, correo sanitizado/mascarado, `ExistingUser` boolean, ApplicationId y nombre/código visibles autorizados, RoleId y nombre, lista de pantallas activas, expiración y mensajes de validación. No devolver hashes, CompanyId, contraseñas, tokens, invitaciones ni información adicional de cuentas existentes. Estados mínimos: `PENDING`, `REVIEW`, `COMMITTED`, `CANCELLED`, `EXPIRED`; errores de transporte no se interpretan como resultado terminal.

Para cuenta nueva se solicita `email`, `password`, `name`, `phone`, Aplicación y Rol. `userName` se deriva del correo; `applicationCode` y `roleName` se derivan de las selecciones estructuradas. Para cuenta existente no se piden `password`, `name` ni `phone` y se conservan los datos previos. Password se captura en control sensible enmascarado dentro del flujo, se conserva solo en memoria del cliente hasta recibir el resultado de Confirm/Status y viaja exclusivamente por HTTPS; se excluye de transcript persistido, snapshot, logs, telemetría, mensajes de error, capturas y evidencia. El servidor valida conforme a la política vigente, calcula hash/salt con el mecanismo existente y descarta el texto claro inmediatamente.

## Confirmación y transacción

La petición no contiene ID de usuario confiable ni datos de autorización. `/confirm` deriva actor de la sesión y valida en servidor que sea administrador autorizado. Por decisión PO, ese administrador puede conceder todos los Roles de todas las Aplicaciones; la autorización no se deriva del cliente. El servidor resuelve el correo bajo ese permiso; si no existe, crea cuenta y vínculos en una transacción. Si ya existe una cuenta elegible, la conserva y agrega únicamente relaciones faltantes. La unicidad concurrente de email/username y de las relaciones se resuelve atómicamente; `STATUS` y replay del mismo OperationId devuelven el mismo resultado.

Para una cuenta nueva, el endpoint escribirá `Name`, `Phone`, UserName derivado, Email, hash/salt generados en servidor, `EmailActivated=true`, su marca de tiempo UTC y `SalesActivationStatus=1` en la misma transacción junto con membership y Role. No enviará email ni requerirá confirmación. Para una cuenta existente, preservar Name, Phone, credenciales, `EmailActivated`, `EmailActivatedAt` y `SalesActivationStatus`; solo agregar relaciones faltantes solicitadas. No reutilizar notificaciones ni recuperación de contraseña de TPRefacciones tal cual.

## Códigos de resultado propuestos

`400 INVALID_EMAIL`, `400 USERNAME_TOO_LONG`, `409 USERNAME_CONFLICT`, `409 EMAIL_CONFLICT`, `404 APPLICATION_NOT_ELIGIBLE`, `404 ROLE_NOT_ELIGIBLE`, `403 ROLE_GRANT_NOT_ALLOWED`, `409 REVISION_CONFLICT`, `409 OPERATION_CONFLICT`, `401 UNAUTHENTICATED`, `503 SERVICE_UNAVAILABLE`. Los mensajes no revelan existencia/estado de cuentas fuera del alcance del actor. Afinar códigos tras inventario y contrato estándar del API.

## Seguridad y observabilidad

Usar policy Faro existente validada en servidor; validar alcance y Role grant permiso en API, no solo en Angular. Aplicar política de Password vigente y hashear en API usando el mecanismo aprobado. Prohibido persistir el valor en claro o incluirlo en transcript, historial, logs, telemetría, error, respuesta, captura o evidencia. Guardar evidencia saneada solo con etapas, status, duración y correlación restringida.
