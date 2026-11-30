# Contrato — Google login Faro (B2)

**Estado:** CONTRATO DE LOGIN/CHALLENGE DEFINIDO · **Onboarding inicial:** bloqueado por recepción/emisión del invite sin flujo aprobado · **Destino:** API Mantarraya local / DEV.
No cambia el contrato del login tradicional para las demás aplicaciones.

## Reglas compartidas

- Sólo acepta la aplicación cuyo código real es `ELFARO`; la API resuelve su
  `ApplicationId` desde el catálogo mediante el repositorio existente.
- Los dos endpoints son POST y reciben JSON body. No admiten parámetros de
  negocio en path, query string ni headers.
- Exigen el header `Origin` exacto incluido en `Cors:AllowedOrigins`. En DEV se
  permite `http://localhost:4200`. No hay wildcard.
- `applicationCode` es una selección solicitada, no un permiso: el servidor
  resuelve el catálogo y comprueba que el código devuelto siga siendo ELFARO.
- Sólo `credential` se valida como Google ID token. Google autentica; el SP
  autoriza el usuario/membership Faro y devuelve la identidad interna.
- La API no confía en `sub`, email, roles, UserId ni pantallas aportados en el
  cuerpo. Sólo usa `sub` y `nonce` del token Google verificado.
- El ID token Google nunca se devuelve ni se acepta como bearer de Mantarraya.
- El `Client ID` se lee de `Auth:Google:ClientId`, proporcionado localmente por
  `Run-Dev.ps1` desde el campo público `web.client_id` de `.secrets`; el
  `client_secret` no se carga en configuración ni se utiliza.

## Crear challenge de un uso

`POST /api/auth/login/google/challenge`

Request:

```json
{
  "applicationCode": "ELFARO"
}
```

Response `200`:

```json
{
  "nonce": "<aleatorio criptográfico codificado en Base64Url>",
  "expiresAt": "<UTC ISO-8601; vencimiento emitido por el SP>"
}
```

La API genera 256 bits aleatorios, calcula SHA-256 del nonce y llama mediante
Dapper al `security.Auth_Google_StoreChallenge` parametrizado. El SP conserva
sólo el hash asociado a la aplicación Faro y devuelve el vencimiento a cinco
minutos. La interfaz debe pasar el nonce a GIS en `google.accounts.id.initialize`
y conservarlo sólo en memoria hasta completar el login.

Errores: `400 INVALID_REQUEST`, `401 GOOGLE_LOGIN_DENIED`,
`403 ORIGIN_NOT_ALLOWED` y `503 GOOGLE_LOGIN_UNAVAILABLE`. Un fallo interno no
expone excepciones SQL ni configuración.

## Completar login Google

`POST /api/auth/login/google`

Request:

```json
{
  "credential": "<Google ID token de GIS>",
  "applicationCode": "ELFARO",
  "invitationCode": "<opcional; requerido sólo para la primera vinculación>"
}
```

`invitationCode` es opcional para una identidad ya vinculada. Cuando el usuario
interno todavía no tiene identidad Google, el SP requiere el código vigente,
lo asocia al `UserId`/`ApplicationId` y consume invitación, challenge y crea el
vínculo en una sola transacción. El código se hashea con SHA-256 antes de pasar
al SP. No se busca ni se vincula cuenta por coincidencia de correo.

La API valida la firma con las llaves públicas rotativas publicadas en los
metadatos OIDC oficiales de Google, `alg=RS256`, emisor `accounts.google.com` o
`https://accounts.google.com`, expiración sin tolerancia positiva, audiencia
única igual al Client ID configurado, `sub` y `nonce`. Aceptar audiencia,
emisor, firma, vigencia y nonce es condición previa para invocar el SP.

El SP `security.Auth_Google_CompleteLogin` consume el challenge ligado a ELFARO,
revisa identidad existente o invitación y revalida elegibilidad/membership. La
elegibilidad usa usuario activo/no eliminado/no bloqueado, `EmailActivated=1`,
`SalesActivationStatus=1`, membership Faro activa y catálogo Faro activo.
Después la API crea la sesión interna existente: JWT Mantarraya con aplicación
ELFARO, roles de esa app y refresh opaco guardado como hash por el SP actual.

Response `200` compatible con la forma del login actual:

```json
{
  "token": "<JWT interno Mantarraya>",
  "accessToken": "<mismo JWT interno>",
  "refreshToken": "<refresh opaco Faro>",
  "user": { "id": "<UserId interno>", "userName": "<interno>", "email": "<interno>" },
  "applicationCode": "ELFARO",
  "roles": ["<roles Faro>"]
}
```

Errores: `400 INVALID_REQUEST`, `401 GOOGLE_LOGIN_DENIED`,
`403 ORIGIN_NOT_ALLOWED` y `503 GOOGLE_LOGIN_UNAVAILABLE`. Token Google inválido,
vencido, audiencia/emisor/nonce incorrectos, cuenta sin autorización,
membership no elegible, invite vencido/usado o challenge vencido/reutilizado
resultan en una denegación genérica. Nunca se incluye credential, invite,
nonce, token, email/roles de Google ni detalles de DB en errores.

## Contratos existentes que se reutilizan

- `POST /api/auth/refresh` y `POST /api/auth/logout`, JSON body
  `{ "refreshToken": "...", "applicationCode": "ELFARO" }`.
- `GET /api/auth/my-screens`, Bearer del JWT interno; no recibe IDs ni
  parámetros de permiso. La respuesta actual deriva user/application de los
  claims internos y lee `security.Auth_GetUserScreens` parametrizado.
- El login tradicional conserva request/response existente para las demás
  apps; su ruta no concede sesiones ELFARO.

## Flujo de recepción de la primera invitación

El PO confirmó la entrega puntual del código al correo Gmail interno verificado
designado. Tras una denegación genérica del primer intento, Angular muestra
condicionalmente el campo «Código de invitación» debajo del botón Google. El
usuario pega el código y vuelve a iniciar Google; la UI solicita un challenge
nuevo y manda `invitationCode` con la credencial en el JSON body. El campo no
se muestra antes de necesitarlo y el valor se mantiene sólo en memoria. No se
usa URL, `localStorage`, `sessionStorage` ni se registra el código.

No existe un endpoint general aprobado para emitir/enviar invitaciones. El
bootstrap puntual se realiza con el SP controlado y el envío solicitado por el
PO; la integración permanente de emisión con correo/cola ACS requiere alcance
y configuración DEV propios y no se incorpora por inferencia.
