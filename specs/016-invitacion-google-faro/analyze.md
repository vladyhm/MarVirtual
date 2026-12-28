# Analyze — SPEC016 Invitación Google automática para acceso Faro

**Fecha:** 2026-12-16 · America/Mexico_City.  
**Estado:** Analyze actualizado durante implementación aprobada A-016-01; T001 completo, T002 parcial por entrega ACS DEV no verificada.  
**Nivel:** L3.  
**Fuente activa API:** snapshot de Mac extraído en `D:\Proyectos\API_dev\comparaciones\20261216-213401\referencia-mac`; SHA-256 `A416C995685CBA1895D80948690ABF9FB37FA9A629C1DCA5E95A7AD4AE47B589`.

## Evidencia T001 — SQL DEV autenticado

El preflight autenticado confirmó `DatabaseName=MarVirtualDb_Dev` y `DatabaseUser=marvirtual_dev`. La consulta fue de solo lectura; consultó metadatos, índices, definiciones de cuatro SP y conteos agregados, sin leer filas personales.

- Existen `security.Auth_Google_StoreChallenge`, `Auth_Google_CreateInvitation`, `Auth_Google_GetEligibleSessionUser` y `Auth_Google_CompleteLogin`.
- `security.Users.Email` es `nvarchar(512)`, collation `SQL_Latin1_General_CP1_CI_AS`, con índice único `UQ_Users_Email`; la comprobación agregada observó 0 grupos duplicados. `ApplicationUsers` tiene PK `(ApplicationId, UserId)`.
- Las condiciones en `Auth_Google_CreateInvitation` son app activa, usuario activo/no bloqueado/no eliminado, `EmailActivated=1`, `SalesActivationStatus=1`, membership activa; la identidad Google existente y una invitación vigente generan los errores 51423/51424. El hash de invitación tiene índice único; vencimiento 15 minutos y consumo una sola vez.
- `Auth_Google_CompleteLogin` consume el challenge válido de 5 minutos y vincula identidad/código bajo transacción. Sin filas de sesión no distingue challenge inválido, cuenta no vinculada, código incorrecto o usuario no elegible.
- No existe índice único para invitación vigente por usuario/aplicación; la escritura concurrente necesita transacción serializable y `sp_getapplock` por aplicación/email.
- El SP de creación no abre/commitea transacción propia y puede participar en una transacción exterior; eso permite revertir la invitación si el envío de ACS falla.

## Evidencia T002 — API activa y correo

- El snapshot activo valida firma, issuer, audience, expiración, `sub` y nonce; `GoogleVerifiedIdentity` no contiene `email` ni `email_verified`. Es requisito agregar y probar ambos claims antes de usar un email para lookup.
- La ruta existente es `POST /api/auth/login/google`; consume el challenge y luego llama `Auth_Google_CompleteLogin`. La respuesta vacía del SP se traduce a 401, por lo que no se puede disparar invitación con seguridad hasta distinguir `UNLINKED` de `CHALLENGE_INVALID`.
- `EmailBackgroundQueue.QueueAsync` solo escribe en un `Channel` en memoria; no espera ACS ni informa fallos al caller. `AcsEmailService.SendHtmlAsync` usa `WaitUntil.Completed` y da resultado terminal; el callback actual no lo invoca.
- Preflight posterior confirmó que el túnel SQL y `MarVirtualDb_Dev` están activos. Swagger DEV respondió HTTP 200 y Angular `/login` HTTP 200. La configuración/runtime ACS y entrega a buzón sintético aún no se verifican. No se leyeron/registraron valores secretos.
- `API_dev` tiene archivos/cambios locales ajenos a la fuente activa, incluidos componentes de invitación de un endpoint administrativo. No se deben empaquetar ni exponer como parte de SPEC016; el cambio de SPEC016 se limita a callback existente y procedimientos existentes.

## Hallazgos y decisión técnica

1. No crear API, tabla, columna, SP o permiso nuevo. Extender `Auth_Google_CompleteLogin` con parámetro `@ResultCode OUTPUT` opcional; preservar su output actual de filas de sesión y compatibilidad con callers que omiten el output. Estados internos: `AUTHENTICATED`, `UNLINKED`, `NOT_ELIGIBLE`, `INVITATION_INVALID`, `CHALLENGE_INVALID`.
2. En callback, solo `UNLINKED` puede continuar a invitación. Confirmar `email_verified=true`; el SP existente decide email interno exacto/membership/elegibilidad. `ALREADY_LINKED` sigue el login normal por `sub`; no se auto-vincula por email.
3. Crear invitación bajo transacción SQL serializable y bloqueo de aplicación por email/aplicación; usar el SP existente. Mandar a `Users.Email` mediante `AcsEmailService` síncrono y confirmar antes de commit. ACS fallido causa rollback; invitación vigente da `INVITATION_PENDING` sin otra clave/correo.
4. Riesgo residual: ACS puede aceptar el mensaje y SQL fallar al hacer commit; en ese caso el código enviado no queda vigente. El servidor devuelve error genérico y el retry produce un correo nuevo; el usuario deberá usar el último. No se puede garantizar atomicidad perfecta entre ACS y SQL sin outbox duradero, pero el diseño evita confirmar invitación activa si ACS falla y no añade esquema.
5. Respuestas HTTP del callback se fijan en el contrato: sesión 200; invitación confirmada 202; invitación vigente 202 pending; acceso denegado 403; entrega/servicio no disponible 503; token/challenge/código inválido 401 genérico. Nunca incluir código o datos internos.

## Consistencia del paquete

| Área | Estado | Acción |
|---|---|---|
| Google/OIDC y challenge | `IMPLEMENTADO EN DEV` | T005 agregó email verificado y distinción del status del SP actual; postflight y probe negativo documentados en DEV_REPORT. |
| Lookup y membership | `CONFIRMADO en T001` | Reutilizar collation/índice único/eligibilidad del SP actual; no crear cuenta ni permisos. |
| Invitación/replay | `CONFIRMADO en T001` | Hash único, 15 minutos, un uso; serializable + `sp_getapplock` por ausencia de índice de vigencia. |
| ACS | `PARCIAL en T002` | Código disponible; runtime/config y llegada al buzón sintético permanecen para T008/T011–T015. |
| Cliente | `IMPLEMENTADO LOCAL` | Acepta respuesta 202, muestra mensajes tipados y Default Alerts; 206/206 tests y build PASS local. |
| Privacidad | `REQUISITO` | Nunca exponer o reportar invitación, token, nonce, email no saneado o secreto. |

## Resultado

La implementación usa callback existente, una modificación reversible de un SP existente y ACS existente, sin objetos/endpoints/tablas nuevos. API y SQL ya se publicaron a DEV bajo A-016-01; candidata y Swagger están acreditados. No hubo envío de correo ni prueba E2E, así que T002/T007/T008 siguen parciales y QA L3 no inicia hasta contar con identidad/buzón sintético y preflight Tester.
