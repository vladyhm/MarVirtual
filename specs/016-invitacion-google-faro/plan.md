# Plan — SPEC 016 Invitación Google automática para acceso Faro

**Fecha:** 2026-12-16 · America/Mexico_City.  
**Estado:** aprobado para DEV por PO A-016-01 (2026-12-16); B1 T001 completo, T002 parcial por falta de buzón/config runtime ACS.  
**Nivel:** L3.  
**Destino:** Angular local + API Mantarraya / SQL DEV por túnel; correo ACS solo DEV, cuya disponibilidad/configuración se verifica en T002; producción excluida.

## Resumen

Después del callback Google, permitir login normal a identidades ya vinculadas. Para una identidad nueva, la API valida por servidor token/challenge, resuelve únicamente un usuario interno elegible por email Google verificado y membership activa de `ELFARO`, genera/reutiliza invitación de un uso y envía el correo al email interno registrado. Sin membership/elegibilidad se muestra «Sin acceso a ELFARO». El vínculo de identidad continúa exigiendo el código capturado por el usuario; el email no auto-vincula ni concede acceso.

## Contexto técnico conocido y faltante

| Área | Hecho documentado / propuesta | Insumo pendiente |
|---|---|---|
| Frontend | `MarVirtualWeb/src/app/features/login/pages/login-page.ts` y `.production.ts` contienen el flujo GIS y campo condicional de invitación; `auth-session.service.ts` envía credential/código por JSON body. | Revisar candidato y mantener el diseño de SPEC002 sin cambio visual, salvo que PO apruebe explícitamente un elemento. |
| Auth API | Snapshot Mac activo `A416C995...D4AE47B589`; `/login/google` valida firma/issuer/audience/expiración/`sub`/nonce y consume challenge vía `Auth_Google_CompleteLogin`, pero no devuelve email/`email_verified`; resultado vacío confunde challenge inválido con identidad no vinculada. | T005 añade claims y un parámetro de salida opcional al SP existente; no se añade endpoint. |
| Invitación SQL | Preflight autenticado confirmó 4 SP Google; `Users.Email` `nvarchar(512)` CI_AS con `UQ_Users_Email` y 0 grupos duplicados; membresía ApplicationUsers; `Auth_Google_CreateInvitation` valida flags, vínculo existente y app activa; hash único, un uso, 15 min. No hay índice único de invitación vigente por usuario. | T005 integra distinción challenge/unlinked; T006 toma bloqueo de aplicación bajo transacción serializable antes de usar el SP existente. T008 aplica migración reversible al SP actual; no crea objetos. |
| Correo | El snapshot no invoca correo desde login. `EmailBackgroundQueue.QueueAsync` solo escribe en canal en memoria; el worker registra fallas sin notificar al caller. `AcsEmailService.SendHtmlAsync` espera `WaitUntil.Completed`. | Usar el servicio ACS directo dentro de la transacción externa y confirmar el envío antes del commit. ACS DEV y buzón QA aún no han sido comprobados. No leer/exponer secretos. |
| Datos | `ApplicationUsers.IsActive`; `Users.Email`, `IsActive`, `IsBlocked`, `IsDeleted`, `EmailActivated`, `SalesActivationStatus`; identidad ProviderSubject usa BIN2. Unique index de email resuelve un usuario bajo collation de la columna. | Verificaciones T001 completadas; no se asume DDL nuevo. |

## Diseño propuesto

1. GIS envía credencial Google a la ruta existente de login; challenge se genera/consume con las reglas de SPEC003.
2. La API verifica criptográficamente la credencial y `email_verified`; valida Origin/challenge antes de lookup o efecto lateral.
3. Si `(Google, sub)` ya está vinculado, corre el login vigente con elegibilidad y membership revalidadas; no envía correo.
4. El SP `Auth_Google_CompleteLogin` informa `AUTHENTICATED`, `UNLINKED`, `NOT_ELIGIBLE`, `INVITATION_INVALID` o `CHALLENGE_INVALID` mediante parámetro de salida opcional; callers actuales ignoran el parámetro. Solo `UNLINKED` puede iniciar búsqueda y envío.
5. Si `email_verified=true`, llamar al SP de invitación con email exacto; la API mantiene transacción serializable y `sp_getapplock` `FaroGoogleInvite:<applicationId>:<sha256(email normalizado)>`. El SP resuelve cuenta/membership, crea hash y devuelve al servidor el email interno y expiración; no devuelve el código en API.
6. ACS `SendHtmlAsync` espera resultado terminal dentro de la transacción exterior. Éxito seguido de commit produce HTTP 202 `INVITATION_SENT`; si existe invitación vigente, HTTP 202 `INVITATION_PENDING`, sin otro envío. Fallo revierte invitación y devuelve HTTP 503 `INVITATION_UNAVAILABLE`.
7. El usuario vuelve a pulsar Google con el código y el flujo de consumo existente vincula `sub` y crea sesión una sola vez. No incluir código en response, URL, logs, transcript, telemetría o evidencia. Si el commit falla después de aceptar ACS, puede llegar un código invalidado; el usuario reintenta y utiliza el último correo.

## Bloques y dependencias

| Bloque | Resultado | Dependencias | Salida |
|---|---|---|---|
| B1 — Cotejo y contrato | Confirmar callback, SP de invitación/consumo, destinatario Google verificado, acuse terminal y fallos | Aprobación PO A-016-01 y preflight SQL DEV | T001 completo; T002 fuente completa/runtime ACS pendiente. Contrato cierra códigos, no auto-link, lock y rollback. |
| B2 — SQL/API | Ampliar output del SP actual; claims Google verificados; repositorio/app lock/transacción + ACS síncrono | B1, config ACS DEV, API fuente aislada de cambios ajenos | Unitarias/contrato, migración reversible sin objetos nuevos, Preparar/Enviar autorizados y smoke. |
| B3 — Angular | Mapear resultado de correo enviado/denegado/error al campo existente y alertas Default | B2 publicado y respuestas cerradas | Build, unitarias y flujo sin credenciales/códigos expuestos; diseño sin cambios no aprobados. |
| B4 — E2E DEV | Google callback → lookup → correo → clave → vinculación/sesión | Proveedor y cliente accesibles; buzón sintético controlado y fixtures propios | Receipts saneados, postchecks y cleanup exactos; positivo, negativos, replay y fallo de correo. |
| B5 — QA L3 | Repetición independiente y cierre | Candidato DEV inmutable, preflight y smoke sin bloqueos críticos | QA_REPORT/TEST_REPORT por matriz; no PASS sin llegada del correo y uso real de la clave. |

**Grafo proveedor→consumidor:** B1 → B2 → B3 → B4 → B5. SQL/mutaciones serializadas y con preflight autenticado ya confirmado. Publicación API a DEV dentro de A-016-01, tras pruebas, candidata y smoke; producción excluida.

## Riesgos y controles

- **Enumeración de cuentas/permisos:** respuesta genérica de denegación, sin indicar existencia o estado interno; limitación/rate policy vigente.
- **Auto-vínculo por correo:** email solo identifica cuenta candidata; la identidad se vincula únicamente con código de un uso y Google `sub` validado.
- **Clave expuesta o repetida:** hash en DB; nunca response/log/UI; invitación vigente reusada en vez de crear clones; consumo atómico.
- **Correo fallido:** el invite se crea dentro de la transacción exterior y se revierte si ACS falla; no decir enviado ni crear sesión. Riesgo residual: ACS acepta y el commit falla, el código enviado puede quedar inválido y el usuario deberá usar el siguiente correo.
- **Autorización/race:** validar membership al enviar y volver a validar al completar login/vínculo.
- **Configuración de correo y tokens:** solo secretos desde mecanismo vigente en ejecución, sin capturas ni evidencia; producción excluida.

## Preflight, pruebas y release

- Consultas/operaciones SQL DEV solo tras preflight autenticado de `handoffs/WORKFLOW.md`.
- Fixtures sintéticos propios: uno ya vinculado, uno elegible sin vínculo, sin membership, membership inactiva, cuenta inelegible, email Google no verificado/no coincidente, invitación expirada/usada, replay y fallo ACS/SQL.
- Cada fixture: baseline, estado post, correlation ID saneado, cleanup exacto y comprobación sin residuo. No usar cuentas reales o reenviar claves reales para QA.
- Prueba positiva primero: validar token, mensaje de correo en buzón QA, capturar clave y completar vínculo real y login; verificar que el código no aparece fuera del correo/control enmascarado.
- Pruebas de fallo de correo e idempotencia deben probar ausencia de sesión/vínculo e invite inaccesible; inyección solo con mecanismo seguro preexistente y DEV aislado.
- API change flow: test/compilación → publicación DEV autorizada → OpenAPI y configuración cotejados → smoke API → integración Angular → QA L3 independiente.

## Estado de salida

El paquete está aprobado e `IN_DEVELOPMENT`. T001 confirmó base/procedimientos; T002 confirmó por fuente que la cola no ofrece acuse y ACS espera confirmación terminal. El callback y la migración se desplegaron a DEV y Swagger respondió HTTP 200 con 202 documentado. Falta validar la configuración/entrega ACS con un buzón sintético antes de E2E. No se cambian tablas, columnas, endpoints públicos, permisos, producción ni configuración de Google Cloud/ACS fuera de DEV.
