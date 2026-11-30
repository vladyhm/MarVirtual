# SPEC 003 — Inicio de sesión Google para MarVirtual Faro

**Estado:** CLOSED por excepción expresa del PO · **Dictamen QA conservado:** PARTIAL / BLOCKED · **Nivel:** L3 (identidad, sesión, autorización y datos).
**Creada:** 2026-11-29 · **Zona:** `America/Mexico_City`.  
**Paquete anterior:** SPEC 002 permanece cerrada; referencia visual únicamente: `specs/002-faro-login-accesos/`.

## Cierre

El PO ordenó cerrar este SPEC aceptando expresamente que no se pueden completar
en este entorno la renovación automática por temporizador y la cancelación del
popup. Se conserva el dictamen QA `PARTIAL / BLOCKED`; el cierre no certifica
`QA_PASSED` ni cambia los resultados individuales. La cuenta Google real
designada para el caso negativo fue rechazada correctamente según confirmación
manual del PO, registrada como `PO_MANUAL` y no como ejecución independiente
del Tester. Véase `handoffs/003-login-google-faro/CLOSURE.md`.

## Objetivo

Permitir que un usuario interno previamente autorizado para Faro pruebe su
identidad con Google, reciba una sesión interna de Mantarraya vinculada a Faro,
consulte sus pantallas autorizadas y renueve/cierre esa sesión. La identidad
Google por sí sola no concede acceso. Los usuarios internos no se crean ni se
vinculan por coincidencia de correo.

## Decisiones confirmadas por el PO

- Alcance técnico indicado: Angular en `MarVirtualWeb/`, API existente
  Mantarraya Auth y destino de datos `MarVirtualDb_Dev`; nunca producción.
- Conservar intacto el contrato tradicional `POST /api/auth/login`.
- Usar Google Identity Services en ventana emergente con botón oficial como
  excepción visual; no pedir permisos de Gmail ni Drive ni usar Client Secret.
- Validar en servidor firma, emisor, vigencia y audiencia exacta del Client ID.
- La sesión emitida es interna de Mantarraya para una aplicación concreta;
  Google ID token nunca se usa para invocar otros endpoints.
- Vinculación de un `sub` verificado a un `UserId` ya autorizado mediante
  invitación controlada, ligada al usuario/Faro, de un solo uso y con
  vencimiento. Guardar el hash del código y consumir invitación/crear vínculo
  dentro de una transacción.
- No agregar columnas a `security.Users`; no guardar tokens, contraseñas ni
  secretos Google en `security.UserExternalIdentities`.
- Cada operación y renovación se autoriza en servidor; se reutiliza
  `my-screens`. No se incluyen MCP, RAG ni administración de roles.
- No asignar membresías/roles por defecto. El primer operador requiere
  aprovisionamiento controlado en DEV.
- Organizar la entrega en B1 (scripts de objetos/SP de DB en orden de ejecución),
  B2 (endpoints de Mantarraya Auth) y B3 (conexión de interfaces Angular).
- En endpoints nuevos está prohibido transportar parámetros funcionales o
  sensibles por path o query string. Solicitudes con datos usan JSON body;
  `my-screens` deriva usuario/aplicación de la sesión interna autenticada.
- Invitación inicial: el PO autorizó entregar el código de un solo uso al correo
  interno verificado designado mediante la cola existente de la API. No crear un
  buzón nuevo ni registrar el código en logs/evidencias.
- Bootstrap Faro: el PO aprobó aprovisionar explícitamente en DEV la membership,
  rol `FARO_ADMIN` y pantalla `ACCESOS_SISTEMAS` (`Accesos a sistemas`,
  `/administracion-accesos`) para el operador designado; será reversible y no
  constituye un grant por defecto.

## Clarifications

### Session 2026-11-29

- Q: ¿Cómo se ordenan las entregas técnicas? → A: B1 prepara los objetos/SP de
  DB necesarios y entrega scripts en orden de ejecución; B2 agrega endpoints en
  Auth; B3 conecta las interfaces.
- Q: ¿Cómo se transportan los parámetros de endpoints nuevos? → A: No se pasan
  parámetros por URL. Las solicitudes con datos usan body JSON; `my-screens`
  conserva su GET sin parámetros URL.

## Hallazgos del checkout local y preflight DEV

El PO designó el checkout local `API/Mantarraya.Auth.Api/` y la DB de desarrollo
local como destinos. El preflight sólo lectura confirmó `DB_NAME() =
MarVirtualDb_Dev` y metadatos de esquema. La raíz/API no tienen Git metadata;
por tanto, no se afirma que correspondan a una publicación remota.

| Área | Evidencia local encontrada | Límite |
|---|---|---|
| Login tradicional | `POST /api/auth/login`; cuerpo `UserName`, `Password`, `ApplicationCode`; emite JWT interno y refresh token. | No cambiar contrato ni comportamiento de otras aplicaciones. |
| Renovación | `POST /api/auth/refresh`; cuerpo `RefreshToken`, `ApplicationCode`; revoca el refresh usado, rota refresh y reemite JWT. | Confirmar el comportamiento efectivo de elegibilidad en API y SP antes de integrarlo a Faro. |
| Cierre | `POST /api/auth/logout`; mismo cuerpo; revoca refresh por hash/app. | Cierre interno; no cierra cuenta Google. |
| Pantallas | `GET /api/auth/my-screens`, `[Authorize]`; obtiene `sub` y `applicationId` del JWT y consulta SP. | Debe mantenerse el DTO real, no inventar campos. |
| Membresía y roles | `security.ApplicationUsers`, `security.UserRoles`, `security.Roles`, `security.RoleScreens`, `security.Screens`; `Auth_GetUserWithRoles` une usuario/membresía/roles. | Metadata DEV confirma tablas, claves y FK por aplicación; revisar contenido efectivo de SP antes de integrar. |
| Elegibilidad actual | Código local comprueba `EmailActivated`, `SalesActivationStatus`, `IsActive`, `!IsDeleted`, `!IsBlocked` y membership activa; las columnas existen en DEV. | Cotejar la lógica efectiva de SP contra el código; Google Faro no debe alterar las reglas de otras apps. |
| SP relacionados | `Auth_GetApplicationIdByCode`, `Auth_GetUserWithRoles`, `Auth_GetUserScreens`, `Auth_SaveRefreshToken`, `Auth_GetRefreshToken`, `Auth_RevokeRefreshToken`, `Auth_LogLogin`, `Auth_GetUserById`. | Inventario DEV confirma existencia y parámetros; comprobar reglas y resultados efectivos en API/SP. |
| Identidad externa/invitaciones | Inventario de metadatos DEV completo. | No hay tabla equivalente de identidad ni SP de invitación/challenge identificado; los objetos nuevos requieren diseño confirmado. |
| Código de app Faro | Catálogo `security.Applications` DEV. | El GUID provisto por PO ya existe como `Id`; su fila activa tiene `Code=ELFARO`, `Name=ELFARO`. No crear una fila duplicada. |
| CORS | `Cors:AllowedOrigins` está vacío en `appsettings.Development.json`; la política local sólo declara `POST/OPTIONS` y `Content-Type`. | Ajustar al origen local confirmado por PO; incluir GET y Authorization sólo para el contrato necesario. |
| Angular | `MarVirtualWeb` sólo tiene rutas visuales; README indica `http://localhost:4200`. La configuración Google disponible incluye ese origen local. | Origen local confirmado por el PO; no se usa host desplegado. |
| Client ID | Client ID público designado está disponible en `.secrets`; no se transcribe ni se copia aquí. | Se usa según designación PO; Client Secret no se lee ni se usa. |

## Alcance funcional

### Historia 1 — Vincular por invitación y entrar con Google (P1)

Como usuario interno existente y previamente autorizado para Faro, quiero
completar una invitación de un solo uso y autenticarme con Google para recibir
una sesión interna asociada a mi cuenta.

**Aceptación:** el servidor verifica el ID token de Google (firma, `iss`, `exp`,
`aud`, `sub` y nonce/desafío de un solo uso), verifica invitación y usuario en
SP, y en una transacción consume la invitación y crea el vínculo. Una cuenta
Google válida pero no autorizada no obtiene sesión. No hay alta por email.

### Historia 2 — Reingresar sin invitación y consultar pantallas (P1)

Como usuario con vínculo Google ya creado, quiero volver a autenticarme sin
otra invitación y recibir sólo las pantallas de Faro que el servidor devuelve
para mi sesión.

**Aceptación:** nueva credencial Google fresca y vínculo existente permiten
reingreso si usuario/membresía continúan elegibles. El menú se obtiene de
`my-screens`; una URL directa o llamada no autorizada no permite datos.

### Historia 3 — Renovar y cerrar (P1)

Como operador, quiero renovar la sesión interna mientras siga siendo elegible
y cerrar la sesión para revocar el refresh correspondiente.

**Aceptación:** renovación aplica los mismos estados/membresía de login; token
inválido, vencido, revocado o membresía retirada se rechaza. Logout revoca el
refresh Faro y limpia el estado local.

## Requisitos funcionales

- **FR-001:** Angular renderiza el botón oficial GIS tipo popup con el Client ID
  público designado por el PO para `ElFaroWeb` en `ElFaroMV`; se valida su
  audiencia y los orígenes permitidos en la configuración DEV, sin scopes
  Gmail/Drive. La propiedad/configuración desplegada aún no está verificada.
- **FR-002:** cancelación Google, error de popup/token y denegación mantienen al
  usuario en `/login`, con mensaje de plantilla aprobado y sin navegar a ruta
  protegida.
- **FR-003:** la API incorpora `POST /api/auth/login/google` junto al login
  tradicional, sin alterar este último. El intercambio valida token Google en
  servidor y origina sesión interna Mantarraya restringida a Faro.
- **FR-004:** la petición se protege contra origen cruzado y replay; se propone
  desafío aleatorio de un solo uso asociado a Faro y nonce en el ID token.
  Contrato/objeto persistente se fija tras comprobar el esquema DEV.
- **FR-005:** la invitación se liga a `UserId` interno y `ApplicationId` Faro,
  usa código aleatorio con hash persistido, vence y se consume una sola vez.
  Sólo se entrega al destinatario después de verificarlo por canal confiable.
- **FR-006:** crear vínculo y consumir invitación/challenge requerido ocurren
  en la misma transacción SQL. El SP valida elegibilidad, estado y membresía.
- **FR-007:** si no existe tabla equivalente en DEV, crear
  `security.UserExternalIdentities` con `UserId` FK a `security.Users(Id)`,
  `Provider`, `ProviderSubject` textual, `CreatedAt` UTC, campos obligatorios y
  PK compuesta `(Provider, ProviderSubject)`. Sin otros datos sensibles y sin
  columnas nuevas en `security.Users`.
- **FR-008:** reutilizar JWT/refresh interno, logout, `my-screens` y el modelo
  de membresía/roles/pantallas de la app, después de confirmar sus contratos en
  la rama y DB DEV.
- **FR-009:** cambios de membership/roles por aplicación no se heredan a Faro
  ni a otra app. Toda operación se valida del lado servidor.
- **FR-010:** regresión del login tradicional confirma contrato y reglas sin
  cambios para otras aplicaciones.

## Criterios verificables

| ID | Caso | Resultado esperado |
|---|---|---|
| CA-001 | Invitación vigente + Google verificado + usuario/membresía elegibles | Se consume invitación, se crea vínculo una vez y se emite sesión interna Faro. |
| CA-002 | Mismo usuario vuelve con nueva credencial Google | Entra sin invitación adicional; token Google previamente consumido se rechaza. |
| CA-003 | Google válido sin vínculo/invitación o sin acceso Faro | Denegado; no crea usuario ni vínculo; no revela membresías/pantallas. |
| CA-004 | Token firma incorrecta, emisor inválido, vencido, audiencia de otro cliente o nonce inexistente/reusado | Denegado; sin sesión/consumo parcial. |
| CA-005 | Invitación vencida/reutilizada o ligada a otro UserId/app | Denegada; no inserta vínculo ni altera otra fila. |
| CA-006 | Usuario inactivo, bloqueado, eliminado, EmailActivated falso, SalesActivationStatus no true o membership inactiva | Login/refresh denegados según regla actual, sin cambiar reglas de otras apps. |
| CA-007 | Insert SQL con vínculo válido / repetido / UserId inexistente | Inserción válida; PK rechaza repetido; FK rechaza UserId inexistente. |
| CA-008 | GET `my-screens`, ruta directa, URL/código de otra aplicación | Sólo pantallas de la app autorizada; llamadas no autorizadas denegadas en server. |
| CA-009 | Logout y refresh | Refresh expirado/revocado deja de funcionar; refresh rotado se invalida; logout revoca sesión; membresía retirada impide renovación. |
| CA-010 | Login tradicional | Regresión conserva contrato y resultado previo en DEV. |
| CA-011 | Cancelación/error de GIS | Se conserva `/login`; no hay sesión ni navegación protegida. |

## Fuera de alcance

Producción, RAG/MCP, CRUD de usuarios/aplicaciones, administración de roles,
autoregistro, altas por coincidencia de email, uso del token Google para otras
APIs, scopes Gmail/Drive, Client Secret en Angular, cambios de reglas para
otras aplicaciones, bitácora de administración y cualquier columna en
`security.Users`.

## Estado de preparación

El PO autorizó explícitamente la implementación descrita sólo en DEV. Las
migraciones y SP 001–003 fueron aplicados por el PO; 004 aprovisionó el acceso
aprobado y 005 pasó el smoke transaccional en `MarVirtualDb_Dev`. Véase
`handoffs/003-login-google-faro/DEV_REPORT.md`. El bloqueo inicial DDL quedó
resuelto. B2 Auth tiene cambios locales parciales, pero el build no llega al
código porque falta el proyecto referenciado
`Shared/Hineba.AlphaInventory/Hineba.AlphaInventory.csproj` (`NU1104`). No se
ejecutaron pruebas B2. B3 Angular sigue pendiente. ACS está vacío y aún no se
define la recepción de la invitación inicial desde la UI; no se utilizará
configuración de producción ni se añadirá un endpoint/pantalla por inferencia.

## Referencias oficiales

- [Google Identity Services — JavaScript reference](https://developers.google.com/identity/gsi/web/reference/js-reference#callback)
- [Verify the Google ID token on your server](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token)
