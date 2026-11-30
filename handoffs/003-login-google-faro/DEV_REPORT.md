# Reporte Development — SPEC 003 Login Google Faro

- **SPEC / bloque / Tasks / ejecución:** SPEC 003 / B2 Auth / T006–T008 / EXE-003-007.
- **Nivel:** L3.
- **Autor, fecha y zona:** Development · 2026-11-29 · `America/Mexico_City`.
- **Autorización, alcance, destino y límites:** PO-003-REQ-001…007 y orden del PO de continuar; sólo checkout local `API/Mantarraya.Auth.Api/` y `MarVirtualDb_Dev`. Sin producción, RAG/MCP, administración de roles, credenciales/tokens en evidencia, commit ni push.
- **HMS:** `handoffs/003-login-google-faro/CURRENT_TASK.md`; contrato: `specs/003-login-google-faro/contracts/google-login.md`; código DEV local.
- **Archivos modificados:** Mantarraya Auth: `AuthController.cs`, `AuthRepository.cs`, `Program.cs`, `appsettings.Development.json`, `Run-Dev.ps1`, `Services/GoogleIdTokenValidator.cs`, `Models/Auth/GoogleLoginModels.cs`, `GoogleAuthContractTests.cs` y rama `--spec003-google-auth`. Angular: `app.config.ts`, `app.routes.ts`, `index.html`, `features/login/pages/login-page.{ts,html,scss}`, `features/access-admin/pages/access-admin-page.{ts,html}`, `angular.json` y `core/auth/`, `core/config/`, `core/guards/`.
- **Snapshot previo:** `handoffs/003-login-google-faro/snapshots/b2-api-blocked-20261129/DEV_REPORT-v006.md`.
- **Telemetría verificable:** `NO_DISPONIBLE`.

## Estado verificado

| Verificación | Resultado (PASS/FAIL/NA/BLOCKED) | Evidencia y productor |
|---|---|---|
| B1 SQL 001–005 | PASS | `DEV_REPORT-v005`: tablas/SP verificados, bootstrap `BOOTSTRAPPED`, smoke `PASS / VALID_LINK_AND_ONE_USE` en `MarVirtualDb_Dev`. |
| Inspección contrato legacy | PASS | Revisión estática de `/api/auth/login`, `/refresh`, `/logout` y `/my-screens`; SP existentes y elegibilidad legacy confirmados en `AuthController`, `AuthRepository` y scripts locales. |
| Implementación B2 | PARTIAL | Se agregó validador OIDC para issuer/firma RS256/exp/aud/nonce/sub; challenge persistido; POST de login Google vía SP; sesión interna; CORS de origen local; bloqueo de login con contraseña para `ELFARO`. Código sin compilar ni ejecutar. |
| Integración Angular DEV | PARTIAL | GIS popup con Client ID público local; challenge/login JSON; access token en memoria, refresh token en `sessionStorage`, renovación programada, logout; guard consulta `my-screens` y exige `ACCESOS_SISTEMAS` con su ruta. `http://localhost:4200` está registrado en el cliente OAuth local. No hay pantalla/campo de invitación y no se implementó por falta de aprobación de UI/canal. |
| Build Angular DEV | PARTIAL | Angular compiló TypeScript, templates y generó chunks; una corrida limpia terminó PASS tras retirar de `angular.json` la ruta inexistente `public/`. Las reconstrucciones posteriores vuelven a compilar, pero terminan exit code 1 con `EPERM: operation not permitted, mkdir .../browser/assets[/template]` al copiar assets. Requiere resolver/verificar la escritura de salida antes de declarar build final PASS. |
| Pruebas Angular | BLOCKED | `npm test` falla con `Cannot determine project or target for command`; `angular.json` no declara target `test` y el proyecto no incorpora un runner de pruebas. No se agregó librería nueva sin aprobación. |
| Configuración Client ID | PARTIAL | `Run-Dev.ps1` usa únicamente el valor público `web.client_id` como configuración de la API; no configura, registra ni utiliza `client_secret`. No se inició la API para confirmar la configuración en ejecución. |
| Build | BLOCKED | `dotnet build API/Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj --no-restore` termina con `NU1104`: falta `D:\Proyectos\MarVirtualPlatform\Shared\Hineba.AlphaInventory\Hineba.AlphaInventory.csproj`, referencia de proyecto del checkout. La ejecución no llegó a compilar el código modificado. |
| Unit tests Google | BLOCKED | Se agregaron pruebas sintéticas para issuer, audiencia, expiración, firma, Origin, aplicación, vínculo, sesión y elegibilidad; no ejecutadas porque el proyecto de pruebas no puede compilar por `NU1104`. |
| Regresión login tradicional | BLOCKED | La rama de pruebas incluye MultiApplicationAuthTests y AuthReadGateTests; no ejecutadas por el bloqueo de build. No afirmar regresión PASS. |
| Integration tests / HTTP real | BLOCKED | API local no responde en `http://localhost:5008`; sin smoke HTTP contra DEV. |
| Flujo GIS en navegador | BLOCKED | No se pudo probar contra Auth: falta compilar/iniciar Mantarraya y resolver el canal de invitación inicial. Cancelar el popup conserva la ruta pública; no hay sesión local emitida. |
| Contrato SQL B2 | PARTIAL | SP y tablas B1 confirmados y usados por el repositorio parametrizado; no fue posible compilar ni ejecutar llamadas Auth desde el API. |
| Smoke test B2 | BLOCKED | No ejecutado por el bloqueo de build. |
| Invitación end-to-end | BLOCKED | ACS local no está configurado y el SDD no define un mecanismo aprobado para emitir/recibir el código desde la pantalla actual. No se envió correo ni se añadió endpoint de invitaciones. |
| Producción / commit / push | NA | No se tocaron. |

## Cambios propuestos en el código local

- El servicio nuevo valida tokens contra metadatos OIDC públicos de Google y
  restringe issuer, audiencia única, RS256, vigencia sin tolerancia positiva,
  `sub` y nonce. Ante un `kid` desconocido solicita refrescar metadatos una vez.
- El endpoint challenge crea nonce aleatorio, guarda sólo su hash por el SP y
  responde con expiración. El endpoint Google requiere Origin local permitido,
  sólo acepta `ELFARO`, pasa `sub`/hashes al SP y emite tokens internos
  Mantarraya del usuario interno.
- El login tradicional conserva su contrato para las demás aplicaciones; se
  deniega cuando el catálogo resuelve la app como `ELFARO` para evitar un
  bypass de Google con contraseña.
- Refresh/logout y `my-screens` conservan las rutas y contratos existentes. No
  se cambió SQL ni se añadió dependencia tecnológica.
- Angular ya tiene el botón oficial GIS, carga challenge/login, control local
  de sesión, refresh programado, logout y guard de URL directa basado en la
  pantalla autorizada devuelta por `my-screens`. El login conserva la vista y
  textos aprobados; el único control de acceso es el widget oficial GIS.

## Bloqueos y límites

La referencia local `Shared/Hineba.AlphaInventory/Hineba.AlphaInventory.csproj`
no existe en el workspace. No se eliminará ni reemplazará esa dependencia para
forzar una compilación, pues forma parte del checkout de Mantarraya.

El flujo consume un `invitationCode` opcional por JSON body durante la primera
vinculación, pero no está definido cómo se entrega desde el correo aprobado a
la página sin agregar controles no aprobados ni usar parámetros de URL. También
falta configurar ACS exclusivamente DEV. No se inventó un endpoint de invitación
ni se envió correo.

**Estado Development:** `BLOCKED` antes de preflight/smoke B2. La compilación
Angular está PASS, pero Auth no se pudo compilar ni iniciar y el flujo de primera
invitación no tiene un canal/UI aprobado; por tanto, no afirmar login Google
funcional ni listo para QA. T006–T016 siguen pendientes de aceptación integral;
la implementación Angular parcial requiere conservar este reporte al actualizar
el HMS del Coordinator.

## Seguimiento: widget Google no visible

- **Fecha:** 2026-11-29 · `America/Mexico_City`.
- El `Client ID` público está configurado en el entorno Angular DEV y el origen
  `http://localhost:4200` está registrado en el cliente OAuth local.
- La pantalla solicita primero un challenge a
  `http://localhost:5008/api/auth/login/google/challenge`; la API local no
  respondió durante la comprobación. Sin challenge/nonce, GIS no se inicializa
  y la página muestra el mensaje de conexión en el espacio del botón.
- Se reintentó compilar Mantarraya con `BuildProjectReferences=false`; sigue
  fallando antes de compilar con `NU1104` por la ausencia de
  `Shared/Hineba.AlphaInventory/Hineba.AlphaInventory.csproj`. El ensamblado
  compartido en `API/.../bin` no sustituye el proyecto requerido por MSBuild.
- No se muestra un botón GIS sin nonce porque ese intento produciría una
  credencial que el servidor debe rechazar. El botón aparecerá cuando Mantarraya
  Auth DEV esté compilada y responda al challenge.

## Seguimiento: Angular DEV usa el puerto HTTPS de Visual Studio

- **Fecha:** 2026-11-29 · `America/Mexico_City`.
- La captura del PO muestra Mantarraya Auth y Swagger en
  `https://localhost:7126`. Angular DEV estaba configurado con
  `http://localhost:5008/api`; `UseHttpsRedirection` precede a CORS, por lo que
  un preflight del navegador puede fallar al seguir la redirección HTTP→HTTPS.
- Se cambió `MarVirtualWeb/src/app/core/config/environment.development.ts`
  para llamar directamente a `https://localhost:7126/api`. El build compiló
  TypeScript y templates, pero terminó con `EPERM` durante la copia de assets;
  queda pendiente un build limpio completo.
- Al momento de verificar, ni `localhost:5008` ni `localhost:7126` aceptaban
  conexiones desde el proceso de comprobación. No se inició otra instancia para
  dejar libre Visual Studio. Hace falta que el PO inicie el perfil HTTPS de
  Mantarraya en Visual Studio y recargue `/login` para solicitar un challenge.

## Seguimiento: configuración JWT del perfil Visual Studio

- **Fecha:** 2026-11-29 · `America/Mexico_City`.
- El error de `SymmetricSecurityKey` se debía a que `appsettings.json` conserva
  `Jwt:Key` vacío, el perfil HTTPS de Visual Studio sólo establecía
  `ASPNETCORE_ENVIRONMENT=Development` y el proyecto no tenía `UserSecretsId`.
- Se añadió `UserSecretsId` al proyecto y una validación de inicio que rechaza
  claves JWT vacías o menores de 32 bytes con un mensaje claro.
- Se preparó el almacén local .NET User Secrets con conexión exclusiva a
  `MarVirtualDb_Dev`, Client ID público del cliente Google y una clave JWT
  aleatoria local. Los valores no se imprimieron ni se guardaron en el repo.
- `dotnet build API/Mantarraya.Auth.Api/Mantarraya.Auth.Api.csproj --no-restore
  -p:BuildProjectReferences=false`: **PASS**, 0 errores y 54 advertencias
  (dependencias ImageSharp y nulabilidad; no bloquean compilación). No se
  inició la API para mantener libre Visual Studio.
- El POST `/api/auth/login/google` sigue ejecutándose sólo desde el callback
  del botón GIS: el usuario selecciona Google primero; Mantarraya valida la
  identidad y autorización Faro después del retorno. El challenge previo sólo
  reserva el nonce y no abre Google ni crea una sesión.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Restaurar la referencia `Shared/Hineba.AlphaInventory` en el checkout, o proporcionar el checkout local equivalente aprobado | Product Owner / responsable del workspace | BLOCKED; build no llega al código | Sí: corregir la estructura/dependencia local manteniendo la implementación existente |
| Definir recepción del código inicial sin parámetros de URL ni controles no aprobados; preparar ACS sólo DEV | Coordinator / PO | BLOCKED para onboarding y E2E | Sí: decisión de producto y configuración segura fuera de producción |
| Reintentar build/tests focalizados, revisar compatibilidad y smoke HTTP/Auth→SP→DEV | Development | Después de resolver el build | No |
| Ejecutar build de Angular, GIS real, guard/my-screens, refresh/logout y matriz multi-aplicación contra API/DEV | Development | Después de iniciar la API con el checkout completo | No |

## Seguimiento: HTTP 500 al preparar el acceso Google

- **Fecha:** 2026-11-29 · `America/Mexico_City`.
- Confirmada conectividad de `https://localhost:7126/swagger/Auth/swagger.json` (**200**) y TCP a SQL DEV `127.0.0.1:11433` (**conectado**).
- El `POST /api/auth/login/google/challenge` en la instancia activa devolvía **500 antes de ejecutar el controlador**: ASP.NET Core rechazaba metadata `[property: ...]` en parámetros de `record` de `GoogleLoginChallengeRequest`. El mismo defecto podía afectar el binding de `GoogleLoginRequest`.
- Se movieron los atributos DataAnnotations a los parámetros (`[param: ...]`) en `API/Mantarraya.Auth.Api/Models/Auth/GoogleLoginModels.cs`.
- Build aislado de Auth: **0 errores** (54 advertencias preexistentes/locales). Smoke con la versión corregida en instancia temporal de DEV: challenge **200**, nonce presente (valor no registrado); `/login/google` con cuerpo vacío **400**, sin validar ni usar credenciales.
- La instancia de Visual Studio en `7126` conservó cargado el ensamblado anterior; no se detuvo. Su build normal no pudo copiar `Mantarraya.Auth.Api.dll` porque está bloqueado por ese proceso. Se requiere detener/recompilar/iniciar Auth desde Visual Studio y repetir el challenge contra `7126` para confirmar el runtime utilizado por Angular.
- La automatización de ventanas falló al inicializar (“failed to write kernel assets”); no se inspeccionaron visualmente Chrome ni SSMS. La conectividad a SQL se verificó por TCP y mediante el SP del challenge en el smoke temporal.

## Revalidación tras detener depuración en Visual Studio

- **Fecha:** 2026-11-29 · `America/Mexico_City`.
- El PO detuvo la depuración y se recompiló la salida normal de `Mantarraya.Auth.Api`: **Compilación correcta, 0 errores, 6 advertencias**.
- Se ejecutó temporalmente el DLL recompilado con HTTPS en `localhost:7126` y HTTP en `localhost:5008`, con conexión exclusiva a DEV. `POST /api/auth/login/google/challenge` con Origin `http://localhost:4200`: **200**, nonce presente (no registrado). `POST /api/auth/login/google` con cuerpo vacío: **400** por validación de solicitud, sin credenciales.
- No se autenticó ninguna cuenta Google. El proceso temporal se detuvo al terminar, dejando libres los puertos para Visual Studio. Angular debe recargar `/login` cuando el PO vuelva a iniciar el perfil HTTPS actualizado.

## Corrección: conservar login tradicional para ELFARO

- **Fecha:** 2026-11-30 · `America/Mexico_City`.
- Por instrucción del PO y conforme a SPEC 003/T008, se retiró de `AuthController.Login` el rechazo especial del código `ELFARO`. El endpoint tradicional conserva su flujo genérico de aplicación, pertenencia, estado y contraseña; las restricciones `ELFARO` siguen únicamente en los endpoints Google.
- No se modificó Hineba, SQL, contratos, producción ni otros endpoints.
- **Verificación:** revisión estática confirma que `Login` ya no compara `applicationCode` con `FaroApplicationCode`. El build con `--no-restore` quedó **BLOCKED**: la referencia de proyecto de AlphaInventory apunta a `D:\Proyectos\MarVirtualPlatform\Shared\Hineba.AlphaInventory\Hineba.AlphaInventory.csproj`, ruta/archivos fuente faltantes. No se ejecutaron pruebas ni se declara compilación o login runtime PASS.

## Seguimiento: campo y entrega de invitación inicial

- **Fecha:** 2026-11-30 · `America/Mexico_City`.
- Por instrucción del PO, se agregó en `/login` un campo condicional de código de invitación que aparece tras una denegación inicial; el valor se manda como `invitationCode` en JSON body al reintentar con Google. El estado queda sólo en memoria; no se añade al URL ni al almacenamiento persistente. No se agregó endpoint de emisión/correo.
- Development creó una invitación de un solo uso en `MarVirtualDb_Dev` invocando `security.Auth_Google_CreateInvitation` con hash aleatorio y se envió el código al Gmail designado por el PO. El código no se registra en este reporte; vence en 15 minutos.
- `ng serve` compiló los bundles de MarVirtualWeb y quedó escuchando sólo en `127.0.0.1:4200`. `npm run build` también generó los bundles, pero terminó con `EPERM` al copiar recursos a `dist/.../browser/assets/template`; no se declara build final PASS.
- El login Google end-to-end con el código no se ha ejecutado. No se ejecutaron pruebas; no se alteraron SQL scripts, API de Hineba ni producción.

## Seguimiento: selección de cuenta e invitación por correo

- **Fecha:** 2026-11-30 · `America/Mexico_City`.
- La inspección de Chrome en `/login` mostró el botón oficial GIS personalizado
  con la sesión Google activa `vladyhm@gmail.com` y el campo de invitación visible.
  El código ya usaba `auto_select: false`; se hicieron explícitos también
  `ux_mode: 'popup'`, `use_fedcm_for_button: false` y
  `button_auto_select: false` para conservar el selector de cuenta en el botón
  oficial. No se automatizó el diálogo de autenticación ni se ingresaron
  credenciales.
- Google indica que la personalización del botón no selecciona por sí sola esa
  cuenta y que el flujo sin FedCM abre el selector, donde «Usar otra cuenta»
  permite agregar otra sesión. La cuenta de MarVirtual debe elegirse/agregarse
  en ese selector; Faro no debe escogerla por el usuario.
- `npm run build` compiló TypeScript, templates y generó los bundles, pero
  terminó con exit code 1 al copiar assets: `EPERM` creando
  `dist/marvirtual-faro/browser/assets/template`. No se declara build limpio
  PASS; falta recargar Angular DEV y observar el selector después del cambio.
- La inspección de `AuthController.LoginWithGoogle` confirma que el endpoint
  sólo recibe `invitationCode` opcional y lo pasa al SP; no crea una invitación
  ni encola un correo. `EmailBackgroundQueue` / `AcsEmailService` existen para
  otros flujos, pero no se invocan en el login Google. Probar una segunda cuenta
  Gmail no genera ni envía automáticamente una clave a esa cuenta. La invitación
  debe ser emitida por el proceso aprobado y dirigida al correo interno verificado
  del operador; la automatización de emisión/envío no está implementada en este
  checkout.
- **Estado de esta comprobación:** selector de cuenta `PARTIAL` hasta que se
  compruebe manualmente el popup de Google con «Usar otra cuenta»; correo de
  invitación automático `BLOCKED / no implementado`; ningún código o secreto
  se incluyó en la evidencia.

## Revisión en Chrome: cambio a cuenta MarVirtual

- **Fecha:** 2026-11-30 · `America/Mexico_City`.
- Chrome muestra el popup de Google con la cuenta elegida
  `marvirtualsoftware@gmail.com` y la página de autenticación de Google. Esto
  confirma que el selector sí cambió de la sesión personal a la cuenta de
  MarVirtual; el popup aún no ha devuelto una credencial a Faro.
- No se interactuó con la autenticación ni se introdujo/leyó contraseña. El
  Product Owner debe completar la autenticación directamente en Google. Después,
  Faro validará la identidad y su autorización interna; si esa cuenta no tiene
  vínculo/membership autorizada, la API debe denegarla. No debe generarse un
  correo de invitación para la cuenta de prueba.
- **Estado:** cambio de cuenta hasta pantalla de autenticación `PASS`; callback
  Google → validación de Faro para esa cuenta `PENDIENTE` de que el PO complete
  el paso de autenticación. La invitación automática sigue sin implementarse.
