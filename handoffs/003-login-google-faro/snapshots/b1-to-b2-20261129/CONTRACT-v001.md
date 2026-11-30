# Contrato propuesto — Google login de Faro

**Estado:** DRAFT, sujeto a confirmar API DEV, nonce/invitation y errores
vigentes. No altera `/api/auth/login` tradicional.

## Secuencia necesaria

### 1. Solicitar nonce/challenge de un uso

`POST /api/auth/login/google/challenge` — contrato nuevo propuesto, necesario
para vincular `nonce` GIS a una operación iniciada por la SPA y resistir CSRF /
replay. Se habilita sólo al confirmar la necesidad tras revisar equivalentes
en DEV.

Request propuesto:

```json
{
  "applicationCode": "<código verificado de Faro>",
  "invitationCode": "<opcional; sólo para primera vinculación>"
}
```

Response propuesto:

```json
{
  "nonce": "<valor aleatorio de alta entropía, con vencimiento corto>"
}
```

El servidor guarda hash de nonce ligado a ApplicationId y expiración. Si se
incluye invitación, el SP la valida sin consumirla y liga challenge a su
registro. No revelar si UserId, sub, email o invitación existen.

No se aceptan parámetros de negocio por path ni query string. El JSON body es
el único medio para los datos de estas operaciones; headers se reservan para
autenticación y transporte.

### 2. Probar identidad e iniciar sesión

`POST /api/auth/login/google` — nuevo endpoint solicitado.

Request propuesto:

```json
{
  "credential": "<Google ID token GIS; sólo por HTTPS>",
  "applicationCode": "<código verificado de Faro>"
}
```

El servidor valida firma Google, `iss`, `exp`, `aud` exacta y `sub`; extrae
`nonce` del token y consume el challenge ligado a Faro. No acepta el `sub`,
email, roles, UserId, Screen list o aplicación confiados desde Angular. Para un
sub no vinculado, el SP requiere invitación hash/expiración/usuario/app y crea
identidad + consume invitación/challenge en una sola transacción. Para un sub
vinculado, no se solicita invitación, pero el challenge sí es obligatorio.

Response propuesta compatible con el login actual:

```json
{
  "token": "<JWT interno Mantarraya>",
  "accessToken": "<mismo JWT interno>",
  "refreshToken": "<refresh interno opaco de Faro>"
}
```

La forma exacta de transporte/almacenamiento del refresh quedó aprobada en C-009;
el challenge de un uso también debe persistirse del lado servidor. No se
devolverá ni usará el Google ID token como bearer de API.

## Estado y errores propuestos

| Situación | HTTP esperado | Efecto |
|---|---:|---|
| JSON/formato requerido ausente | 400 | No crear sesión ni consumir invite. |
| Token Google inválido/vencido/audience/issuer incorrectos | 401 genérico | Sin operación de escritura. |
| Usuario interno/membership no elegible | 401/403 conforme convención DEV | Sin información de cuenta, sin sesión. |
| Invitación/challenge inválidos, vencidos o usados | 401 genérico | Sin vínculo ni consumo parcial. |
| DB temporalmente no disponible | 5xx genérico | Sin secretos ni claims en error. |
| Éxito | 200 | Sesión interna acotada a Faro. |

Los status/cuerpos definitivos se alinean con el middleware y convenciones del
checkout DEV, no se cambian aquí sin verificarlos.

## Seguridad de transporte

- Origen Angular exacto en allowlist; no CORS wildcard.
- `Origin` validado en el intercambio; métodos/headers mínimos para login,
  refresh/logout y `GET my-screens`.
- Challenge aleatorio de un solo uso, asociado a ApplicationId y a invite
  opcional; SP consume atomically para impedir replay incluso entre instancias.
- Reutilizar `POST /api/auth/refresh`, `POST /api/auth/logout` y
  `GET /api/auth/my-screens`; contratos actuales deben confirmarse en DEV.
- Ningún endpoint nuevo coloca códigos, IDs, credenciales, permisos ni otros
  datos funcionales en path/query. `GET /api/auth/my-screens` conserva su
  contrato sin query: usuario y aplicación derivan de la sesión interna
  autenticada. No se usa GET para enviar parámetros de negocio.
- No loggear credential, nonce, invitation code, refresh/access token, ni
  secretos del JSON de OAuth.
