# Contrato — invitación Google al callback Faro

**Estado:** contrato de implementación aprobado para DEV; respuesta versionada `google-login-v1`; aún no implementado ni desplegado.  
**Superficie:** extender `POST /api/auth/login/google`; no agregar endpoint público.

## Entrada lógica

La entrada conserva el callback actual: credencial ID Google, `applicationCode=ELFARO`, challenge vigente y opcionalmente `invitationCode` cuando el usuario completa la vinculación. Todos los parámetros sensibles viajan en JSON body. No se acepta un `UserId`, email destino, membresía o permiso confiado desde Angular.

## Decisión en callback

| Condición server-side | Resultado lógico | Efectos |
|---|---|---|
| Credencial/challenge inválido o no autorizado | Denegación genérica | Cero lookup lateral con efecto, invite, correo, vínculo o sesión. |
| Identidad `sub` ya vinculada y usuario/membership elegibles | `AUTHENTICATED` | Login vigente; ningún correo nuevo. |
| `sub` ya vinculado, cuenta y membership elegibles | HTTP 200 sesión existente | Login actual; ningún correo nuevo. |
| Challenge válido, `sub` no vinculado, `email_verified=true`; cuenta exacta/elegible y membership ELFARO activa | HTTP 202 `{status: "INVITATION_SENT"}` | Crear hash/invitación bajo transacción y lock por aplicación/email; ACS confirma antes de commit. No devolver clave/email/ids; UI muestra éxito y campo de invitación. |
| Existe invitación vigente no consumida | HTTP 202 `{status: "INVITATION_PENDING"}` | No generar clave ni mandar otro correo; UI indica revisar la invitación vigente y su expiración. |
| Email no verificado, no coincide, ambiguo, cuenta inexistente/inelegible o membership ausente/inactiva | HTTP 403 `{error: "NO_ELFARO_ACCESS"}` | La UI muestra literalmente «Sin acceso a ELFARO»; no revela causa; no queda invitación/correo/sesión. |
| ACS falla o el resultado no se confirma | HTTP 503 `{error: "INVITATION_UNAVAILABLE"}` | Rollback de la creación; no decir enviado ni crear sesión/vínculo. Retry con nuevo challenge crea como máximo una invitación vigente. |
| Token/challenge/código inválido o replay | HTTP 401 `{error: "GOOGLE_LOGIN_DENIED"}` | Respuesta genérica; no invitación, correo ni sesión. |

## Requisitos de transporte/seguridad

- Toda validación OAuth debe concluir antes de lookup y correo: firma OIDC actual, issuer, audience única, expiración, `sub`, nonce/challenge, Origin y `email_verified`. El SP de login actual no distingue challenge inválido de usuario no vinculado; se añadirá `@ResultCode OUTPUT` opcional a `Auth_Google_CompleteLogin` para devolver `AUTHENTICATED`, `UNLINKED`, `NOT_ELIGIBLE`, `INVITATION_INVALID` o `CHALLENGE_INVALID`.
- Email verified solo localiza cuenta/recipient. El primer vínculo sigue condicionado a presentación de clave; no hay auto-link por email.
- `INVITATION_SENT` solo se emite después del resultado terminal satisfactorio de `AcsEmailService.SendHtmlAsync` y del commit SQL; llegada a Inbox se confirma aparte en E2E. `EmailBackgroundQueue` no se usa porque solo confirma el buffer en memoria.
- No incluir código, email/estado interno, `sub`, credential, token, nonce, stack, SQL o nombres de flags en el response. Texto de UI no expone usuario existente cuando se rechaza.
- No enviar código claro por API/Angular o por URL; solo al email interno registrado. El almacenamiento mantiene únicamente hash y el estado/TTL actuales.
- `Auth_Google_CreateInvitation` usa `Email` único por collation `SQL_Latin1_General_CP1_CI_AS`, vigencia 15 minutos, hash único y un uso. Como no hay índice único para invitación vigente por usuario, se requiere la transacción serializable y `sp_getapplock` por `ApplicationId + email normalizado` en todos los callbacks.
- ACS se espera dentro de la transacción antes del commit. Si el proveedor aceptó el mensaje pero SQL falla al confirmar, el correo puede contener un código inválido; el retry genera otro código y el último correo resulta válido. No afirmar entrega en esa respuesta fallida.
