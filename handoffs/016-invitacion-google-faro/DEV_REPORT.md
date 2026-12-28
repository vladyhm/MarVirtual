# DEV_REPORT — SPEC016 Invitación Google automática para acceso Faro

**Responsable:** Developer.  
**Fecha:** 2026-12-16 · America/Mexico_City.  
**Estado:** implementación parcial; T001 completo, T002 parcial, cliente local listo.  
**Entorno:** API/SQL DEV Mac mini vía túnel; Angular local en `http://localhost:4200`.

## T001 — Preflight e inventario SQL

- Comando autenticado usando el lector autorizado `DB-DEV`; secreto pasado efímeramente por `SQLCMDPASSWORD`, nunca impreso.
- Resultado preflight: `DatabaseName=MarVirtualDb_Dev`, `DatabaseUser=marvirtual_dev`.
- Se consultaron solo `sys.objects`, `sys.columns`, `sys.indexes`, `OBJECT_DEFINITION` de cuatro SP Google y conteos agregados de email.
- Hallazgos: email `nvarchar(512)` con collation `SQL_Latin1_General_CP1_CI_AS` y constraint unique; 0 grupos duplicados observados. Invitación: hash único, 15 minutos, consumo de un uso; el SP bloquea duplicado vigente. Challenge: 5 minutos. Membership en `ApplicationUsers`; elegibilidad valida flags de usuario y membresía activa.
- `Auth_Google_CompleteLogin` consume challenge y retorna cero filas para causas diferentes; sin status de salida no se puede distinguir challenge inválido de usuario sin vínculo. No hay índice único que evite dos invitaciones vigentes concurrentes; se requiere transacción serializable más `sp_getapplock` con recurso por app/email.
- La definición de `Auth_Google_CreateInvitation` no inicia transacción propia, así puede participar en transacción exterior y revertirse al fallar ACS.
- Evidencia saneada de salida: `.scratch/spec016-readonly-preflight.out.txt` (sin filas personales ni secretos).

## T002 — Fuente activa y correo

- Snapshot activo obtenido conforme al runbook en `D:\Proyectos\API_dev\comparaciones\20261216-213401\referencia-mac`; SHA-256 `A416C995685CBA1895D80948690ABF9FB37FA9A629C1DCA5E95A7AD4AE47B589`.
- GET `http://127.0.0.1:15009/swagger/Auth/swagger.json`: HTTP 200, Auth `v1`, ruta Google existente presente. GET `http://localhost:4200/login`: HTTP 200.
- El snapshot actual valida firma/issuer/audience/expiración/`sub`/nonce, pero no lee `email` o `email_verified`. `EmailBackgroundQueue` es canal in-memory y solo confirma encolado; `AcsEmailService.SendHtmlAsync` espera resultado terminal de ACS, aunque no se verificó configuración ni inbox de prueba.
- Estado de `D:\Proyectos\API_dev`: árbol con cambios locales y no rastreados previos, incluidos componentes de invitación administrativos que no están en el snapshot activo. Se preservan; no se empaquetarán en la candidata SPEC016.
- Pendiente de T002: envío real a buzón QA sintético desde callback/candidata para verificar configuración y entrega.

## Cliente Angular T009–T010

- `AuthSessionService` distingue respuesta HTTP 202 de invitación del login autenticado; conserva respuesta de sesión de login actual.
- Se agregó mensaje exacto `Sin acceso a ELFARO`, separado de código inválido y error de correo; usa `alert-success`, `alert-warning` y `alert-danger` Default en las dos variantes de login.
- Pruebas unitarias Angular: **19 archivos, 206 tests PASS**.
- Build Angular: **PASS**. Advertencias preexistentes: imports SCSS no top-level y budgets de chunk/SCSS excedidos.

## Implementación, migración y publicación — 2026-12-16

### SQL y callback

- Se añadió `@ResultCode NVARCHAR(32)=NULL OUTPUT` a `security.Auth_Google_CompleteLogin`, conservando parámetros anteriores y sin crear objetos. Estados internos: `AUTHENTICATED`, `UNLINKED`, `NOT_ELIGIBLE`, `INVITATION_INVALID` y `CHALLENGE_INVALID`.
- Preimagen SQL: `MarVirtualDb_Dev / marvirtual_dev`, permiso ALTER=1, SHA-256 `E5ABCB3481492B0B41DEFE602EE543352190F60A01DA4A94F326DDFE2E9A8B7E`. Apply protegido por base, usuario, permiso y hash de preimagen; rollback protegido por hash posterior.
- Migración aplicada con `sqlcmd`, exit 0. Postflight: DB/login correctos, permiso ALTER=1, parámetro output presente; definición activa SHA-256 `2F02A3D9832B80A4652793B8C105F3852AACE0DDC58ADA1B04DC5FC1B55F12BD`. Probe con subject/challenge no existentes regresó `CHALLENGE_INVALID`; el update no encontró filas. Rollback SHA-256 `BF5F28310375FB621A0EBD8CFF07DD88BCD282F25D4F3AECD3399615F4EC79F5`.
- Scripts fuente y copias en API_dev coinciden: apply `531FB12E6BDBB25D2C3B50949C3165A2EF3E3A994346D5D7BA800B52272328C8`; rollback arriba. No se añadieron tablas, columnas, índices, procedimientos ni endpoints.
- El validador Google ahora obtiene `email` y `email_verified`; la identidad vinculada conserva login normal y no genera otro correo. Una identidad válida sin vínculo y con correo verificado llama el servicio interno; cuenta inexistente/inelegible produce el error genérico `NO_ELFARO_ACCESS`. Email no verificado y reto/código inválido no generan invitación.
- Para usuario elegible, el servicio genera código aleatorio, guarda solo su hash usando `Auth_Google_CreateInvitation`, serializa por aplicación/correo con `sp_getapplock` y ejecuta ACS con espera terminal antes del commit. ACS fallido revierte el invite; invite vigente devuelve `INVITATION_PENDING` sin duplicar envío. Ningún código, token o correo se devuelve al cliente o se registra.

### Build, pruebas y candidata

- `dotnet run --project Mantarraya.Auth.Api.Tests.csproj --no-restore -- --spec003-google-auth`: **PASS**, incluye token/email verificado, login vinculado sin correo adicional, invitación para unlinked verificado, pendiente existente y denegación no elegible/no verificada. Se ejecutó contra el árbol local `API_dev`.
- Suite API completa ejecutada en el árbol local `API_dev`: **350 tests PASS**. La regresión focal se repitió tras ampliar los casos y volvió a pasar. Quedan advertencias de nulabilidad/obsolescencia; el build de la candidata del snapshot reportó NU1900 por no alcanzar el índice de auditoría NuGet y advertencias ImageSharp del baseline Mac.
- Angular local: 19 archivos/206 tests PASS y `ng build` PASS (DEV_REPORT registra warnings de budgets/SCSS preexistentes).
- Candidata derivada del snapshot Mac `20261216-213401`; diferencias cotejadas frente al snapshot: cinco archivos modificados (`Program.cs`, `AuthController.cs`, `AuthRepository.cs`, `GoogleLoginModels.cs`, `GoogleIdTokenValidator.cs`) y un archivo nuevo (`FaroGoogleCallbackInvitationService.cs`). `Utilerias` y `Hineba.AlphaInventory` provienen del staging validado; no se empaquetó el árbol API_dev sucio.
- Build snapshot candidate: 0 errores; 52 advertencias. Paquete SHA-256 `C62D3A89EC0531CFC55BA12FD6F5FF422A3897358C08F28EAAD0B5876F49807C`; imagen `rel-c62d3a89ec0531cfc55ba12fd6f5ff422a3897358c08f28eaad0b5876f49807c`.
- `Preparar` PASS y `Enviar` a `mantarraya-dev` PASS con el mismo SHA; después del reinicio, runbook `Estado` confirmó Swagger. GET `/swagger/Auth/swagger.json`: HTTP 200, `/api/Auth/login/google` presente con respuestas 200/202/400/401/403/503. Un `curl` durante el reinicio recibió respuesta vacía; el script completó validación después y GETs posteriores confirmaron servicio arriba.

### Pendientes y límites de evidencia

- No se envió correo ni se usó la sesión Google real del PO. El inventario de secciones de `secrets/Credenciales.env` no contiene alias de mailbox QA; no se probará con destinatarios reales.
- Aún no se ha comprobado en runtime que `Faro:GoogleInvitations:Enabled`, `Faro:GoogleInvitations:LoginUrl` HTTPS y ACS estén disponibles ni se recibió un correo. T002 queda `PARTIAL`.
- T007 queda `PARTIAL`: falta expiración/replay/rate limit, fault injection ACS/SQL y postchecks integrados. T008 queda `PARTIAL`: despliegue/Swagger están hechos; falta smoke funcional con mailbox sintético.
- T011–T013 siguen `BLOCKED / NO_INICIADAS` por falta de identidad Google y buzón sintético controlados. T014–T015 no iniciadas; Tester aún no acusó/ejecutó QA L3. No se declara PASS funcional/global.
- Riesgo de entrega: ACS puede aceptar el correo y fallar el commit posterior; ese código podría quedar invalidado, y el usuario requeriría un nuevo correo/código. Se conserva como riesgo residual del contrato.
