# Dictamen QA independiente — SPEC 003 Login Google Faro

- **SPEC / bloque / ejecución QA:** SPEC 003 / B1–B3, cobertura L3 / `QA-003-001`.
- **Nivel:** L3 (identidad, autorización, sesión, datos y transacciones).
- **Responsable, fecha y zona:** Tester independiente · 2026-11-30 · `America/Mexico_City`.
- **Autorización y HMS:** instrucción expresa del PO en este chat para terminar las pruebas de SPEC 003; alcance y destino según PO-003-REQ-001…007. HMS disponible en `handoffs/003-login-google-faro/CURRENT_TASK.md`, aunque todavía describe B2 bloqueado y no refleja los avances recientes.
- **DEV_REPORT revisado:** `handoffs/003-login-google-faro/DEV_REPORT.md`. Es evidencia de Development, no se atribuye a QA. Esta ronda añade recorrido real en navegador contra Auth y SQL DEV.
- **Artefactos revisados:** `specs/003-login-google-faro/{spec.md,plan.md,tasks.md,contracts/google-login.md,tests/test-plan.md}`, migraciones 001–005, `API/Mantarraya.Auth.Api/{Controllers/AuthController.cs,Data/AuthRepository.cs,Models/Auth/GoogleLoginModels.cs}`, `API/Mantarraya.Auth.Api.Tests/GoogleAuthContractTests.cs`, `MultiApplicationAuthTests.cs`, `MarVirtualWeb/src/app/` y entorno de desarrollo.
- **Git / rama / HEAD:** `NO_DISPONIBLE`; no se inicializó Git.
- **Estado general QA:** **PARTIAL / BLOCKED**. El recorrido real de Google autorizado, sesión Faro, `my-screens`, reingreso, logout y revocación se verificó. La renovación automática real y el rechazo con una segunda cuenta Google real no pudieron repetirse en esta ejecución. No se recomienda `QA_PASSED` ni `READY_TO_CLOSE` normal.

## Comprobaciones independientes ejecutadas

1. **Contrato Auth, token sintético y regresión de autenticación:**
   `dotnet API/Mantarraya.Auth.Api.Tests/bin/Spec003QA/tests/Mantarraya.Auth.Api.Tests.dll --spec003-google-auth` → salida `PASS SPEC003 Google token/auth contract and traditional auth regression`, código 0. Incluye validador OIDC con tokens firmados de fixture (issuer, firma, expiración y audiencia), negativa de identidad no elegible, creación de sesión interna/Faro, Origin y tests HTTP en memoria de login, aislamiento de aplicación, refresh, logout y replay. El harness no conecta a Google ni usa SQL DEV.
2. **Build Angular:** `npm run build -- --output-path <carpeta-temporal>` → código 0; genera chunks `login-page` y `access-admin-page`. Advertencia: `access-admin-page.scss` pesa 7.42 kB frente a presupuesto 4.00 kB; no detiene build. Salida temporal fuera del árbol del proyecto.
3. **API local contra SQL DEV:** se inició temporalmente el DLL compilado desde `API/Mantarraya.Auth.Api/` con configuración resuelta en el proceso y verificada hacia `127.0.0.1,11433 / MarVirtualDb_Dev`; la instancia se detuvo al terminar.
   - `POST /api/auth/login/google/challenge`, `Origin: http://localhost:4200`, `applicationCode=ELFARO`: **200**, respuesta con nonce y expiración; recorrido de repositorio/SP/SQL confirmado.
   - Mismo endpoint desde Origin ajeno: **403**.
   - Challenge solicitado para `TURNNO`: **401**.
   - `POST /api/auth/login/google` con cuerpo vacío: **400**.
   - `GET /api/auth/my-screens` sin bearer: **401**.
   Las solicitudes con cuerpos incompletos o denegadas no emitieron sesión. Las dos llamadas de challenge aceptadas insertaron challenges efímeros en DEV; expiran en cinco minutos y se purgan por el SP después de un día. No se intentó borrar filas directamente.
4. **Recorrido real de Google en navegador contra Mantarraya Auth y SQL DEV:** el botón GIS oficial abrió el selector de cuentas; la cuenta Google ya vinculada y autorizada completó el callback, obtuvo sesión Faro y llegó a `/administracion-accesos`. La navegación cargó `Accesos a sistemas` y los textos visuales aprobados. Se cerró sesión desde Log Out; Angular volvió a `/login`. La apertura posterior directa de `/administracion-accesos` sin sesión volvió a redirigir a `/login`.
5. **Reingreso y revocación real en DEV:** se autenticó de nuevo con la identidad vinculada sin emitir otra invitación. Tras el logout, una consulta SQL de sólo estado confirmó el refresh más reciente revocado. No se imprimieron credenciales, códigos, tokens ni hashes.
6. **Estado DEV sanitizado del operador designado:** una lectura de sólo indicadores devolvió `OPERATOR=EXISTS; ELIGIBLE=YES; MEMBERSHIP=ACTIVE; GOOGLE_LINK=EXISTS; MENU_GRANT=YES`. No se imprimieron correo, `UserId`, Google `sub`, tokens ni códigos.
7. **Reintento QA del smoke SQL 005:** el procedimiento `Auth_Google_CreateInvitation` devolvió `51423` (“operador ya tiene una identidad vinculada”) porque el operador designado ya está vinculado. El script revirtió la transacción y no llegó a repetir vínculo/PK/FK. Es una precondición consumida del fixture, no evidencia de que la aplicación falle. El PASS anterior de T005 queda atribuido a Development, no a Tester.
8. **Intento de habilitar renovación automática real acelerada:** no se pudo iniciar una segunda instancia HTTPS con TTL reducido desde el entorno de QA. `dotnet run` no compiló por referencia preexistente a `D:\Proyectos\Hineba\Shared\Hineba.AlphaInventory`; iniciar el DLL directamente no encontró certificado HTTPS de desarrollo accesible. No se alteró configuración ni código para sortear esos límites. La rotación/replay/expiración siguen PASS sólo en el harness.
9. **Revisión del nuevo error visible en Faro:** desde `http://localhost:4200/login`, DevTools muestra `POST https://localhost:7126/api/auth/login/google/challenge` → **503**. La URL base Angular coincide con Swagger de Auth (`https://localhost:7126`) y el origen Angular `http://localhost:4200` está permitido en `appsettings.Development.json`; no es un error de ruta ni un rechazo CORS. `AuthController.CreateGoogleLoginChallenge` devuelve 503 cuando falta `Auth:Google:ClientId`, cuando falla el acceso/resultado SQL del challenge, o ante excepción. Los archivos inspeccionados no aportan configuración: `appsettings.json` no tiene Google Client ID ni ConnectionStrings; `appsettings.Development.json` tampoco tiene ConnectionStrings ni ClientId; perfil HTTPS de Visual Studio sólo define `ASPNETCORE_ENVIRONMENT`. `Run-Dev.ps1` es el que carga ambas variables desde `.secrets`, pero fija API en `http://localhost:5008`, que no coincide con la URL base actual de Angular. Sin inspeccionar las variables heredadas del proceso VS no se puede atribuir el 503 a cuál de las dos condiciones; el API activo está sirviendo Swagger pero el flujo de challenge está no disponible.

## Matriz de cobertura QA

Los detalles por caso, fuente y límites están en `handoffs/003-login-google-faro/QA_COVERAGE.md`.

| Área | Resultado QA |
|---|---|
| Build Angular, contratos Auth y reglas OIDC con fixtures | PASS (con límites de harness) |
| Origin, aplicación solicitada, cuerpo inválido y `my-screens` sin token | PASS HTTP real contra DEV |
| Ruta directa sin sesión | PASS navegador local; termina en `/login` |
| SQL B1 (vínculo, invitación/challenge de un uso, PK/FK) | PARTIAL; PASS previo de Development revisado; repetición QA bloqueada por identidad ya vinculada |
| Google real: cuenta vinculada entra y reingresa | PASS en navegador contra Auth y SQL DEV |
| Usuario Google válido sin autorización | PARTIAL; negativa con identidad sintética en harness, no segunda cuenta real |
| Sesión Faro real y `my-screens` | PASS: el menú autorizado apareció después del callback real |
| URL directa sin sesión y cierre de sesión | PASS navegador; la ruta vuelve a `/login`, y SQL confirma revocación del refresh |
| Renovación automática integrada, sesión expirada y revalidación después de retirar membership | PARTIAL/BLOCKED: refresh/replay/expiración y retiro de membership pasan en harness; no se obtuvo nueva evidencia de rotación automática real en SQL |
| Google válido sin autorización con una segunda cuenta real | PARTIAL: identidad no elegible rechazada por harness; la segunda cuenta autorizada como negativa no se probó en navegador |
| Cancelación/error del popup | BLOCKED: no se forzó cancelación/error del selector GIS durante esta ejecución |

## Hallazgos y bloqueos

- **Hallazgo no reproducido (ver `DEFECTS.md`):** el PO reportó un rechazo previo de la cuenta autorizada. En esta ejecución el flujo completó Google→sesión→menú con Auth correctamente iniciado contra DEV; la causa histórica exacta del error previo no se pudo atribuir.
- `DEV_REPORT.md`, `CURRENT_TASK.md`, `tasks.md` y `tests/test-plan.md` conservan estados y dependencias anteriores a la implementación/QA recién ejecutada. La evidencia de este reporte no actualiza los reportes propiedad de Development ni los artefactos de decisión del Coordinator.
- `npm test` no forma parte de los checks propios de esta ronda; el DEV_REPORT anterior documenta que Angular no tiene target/runner de pruebas. No se añadió dependencia.
- El login tradicional no muestra una rama especial que rechace `ELFARO` en la revisión estática de `AuthController.Login`. El harness ejecuta regresión sintética multiaplicación. Su test llamado `LegacyPasswordLoginCannotCreateFaroSession` usa credenciales sintéticas inválidas y no demuestra que una contraseña válida de Faro se acepte o rechace; no se toma como prueba de esa regla.

## Dictamen y paso requerido para cierre

Se completaron las pruebas ejecutables sin cambiar código: build Angular, harness, HTTP, SQL de sólo lectura y el recorrido real de Google autorizado con reingreso, menú, logout y revocación del refresh. Las llamadas previas al challenge escribieron filas efímeras de desafío en DEV según el flujo; no se alteró esquema/SP ni se hicieron cambios SQL manuales. Siguen sin verificarse en vivo la renovación automática y la segunda cuenta Google válida pero no autorizada; ambas conservan evidencia de contrato/harness, no evidencia integrada. El nuevo recorrido quedó bloqueado por respuesta 503 del challenge; se identificó una discrepancia entre el perfil que abre Swagger y el script que inyecta configuración DEV. El estado es **PARTIAL / BLOCKED**, así que no hay base para `QA_PASSED` ni para declarar la SPEC verificada. El proceso Auth iniciado por el usuario en Visual Studio permanece activo; Tester no lo detuvo. La SPEC sólo puede cerrarse por orden expresa del PO, conservando esos casos como pendientes/bloqueados, nunca como PASS. No hubo cambios a producción, Hineba, código ni configuración persistida; no se hizo commit ni push.

## Retest focalizado: cuenta MarVirtual y configuración GIS

- **Fecha:** 2026-11-30 · `America/Mexico_City`.
- En Chrome, el botón GIS abrió el popup de Google y mostró
  `marvirtualsoftware@gmail.com` en la página de autenticación. Esto confirma
  que la cuenta se pudo cambiar desde la cuenta personal hasta el desafío de
  autenticación de la cuenta MarVirtual. No se envió ni inspeccionó contraseña y
  no se pulsó «Siguiente»; por tanto, no se observó todavía el callback a Faro
  ni la decisión de autorización de esta identidad.
- Tras explicitar `ux_mode='popup'`, `use_fedcm_for_button=false` y
  `button_auto_select=false`, `npm run build -- --output-path <TEMP>` terminó
  con código 0. Advertencia no bloqueante: SCSS de `access-admin-page` excede el
  presupuesto configurado en 3.42 kB.
- El harness precompilado
  `dotnet .../Mantarraya.Auth.Api.Tests.dll --spec003-google-auth` terminó con
  **PASS** al ejecutarse con acceso de loopback. Incluye validación OIDC,
  denegación sintética por falta de elegibilidad y regresión tradicional
  multiaplicación. El primer intento bajo sandbox falló al abrir el puerto
  efímero; el reintento con permiso de loopback pasó. No conecta a Google ni a
  SQL DEV.
- **Estado:** selección/cambio de cuenta `PASS` hasta autenticación de Google;
  callback y denegación Faro real para esa segunda cuenta `PARTIAL` pendiente de
  que el Product Owner complete la autenticación en el popup. El criterio
  independiente de cierre sigue `PARTIAL / BLOCKED` por renovación automática
  real y cancelación/error de popup aún no comprobados.

## Retest tras autenticación manual del Product Owner

- **Fecha:** 2026-11-30 · `America/Mexico_City`.
- Chrome regresó desde Google a Faro y la cuenta seleccionada llegó a
  `/administracion-accesos`. Esto prueba que `marvirtualsoftware@gmail.com` sí
  está autorizada para Faro en DEV; por tanto, no es una cuenta negativa válida
  para G-004.
- Se recargó la ruta protegida. Angular restauró la pantalla y el menú
  autorizado permaneció visible, compatible con renovación por `/refresh` desde
  `sessionStorage`. No se expusieron tokens ni se capturó el cuerpo de la
  respuesta.
- Se ejecutó `Log Out`; Faro volvió a `/login`. Después se abrió directamente
  `http://localhost:4200/administracion-accesos` y la aplicación terminó en
  `/login`.
- `npm run build -- --output-path <TEMP>` terminó con código 0. El harness
  `--spec003-google-auth` también terminó `PASS` con acceso de loopback,
  incluyendo tokens OIDC sintéticos, denegación por falta de elegibilidad y
  regresión tradicional multiaplicación.
- **Cobertura resultante:** G-001, restauración con refresh, G-015, G-016 y
  logout quedan verificadas en navegador. La cuenta Google real sin autorización
  continúa pendiente (G-004); renovación programada antes de expirar continúa
  parcial (el refresh por recarga sí quedó comprobado); cancelación explícita
  del popup no se automatizó. G-002/fixtures SQL no se repitieron porque la
  identidad designada ya está vinculada.
- **Dictamen L3:** se mantiene `PARTIAL / BLOCKED`; no declarar `QA_PASSED` ni
  cerrar como totalmente verificado.

## Addendum de cierre — corrección de atribución y orden PO

- **Fecha:** 2026-11-30 · `America/Mexico_City`.
- El PO aclaró que la cuenta Google designada para el caso negativo fue
  **rechazada correctamente**. La observación de `/administracion-accesos` no
  identificaba por sí sola la cuenta autenticada; se retira la inferencia de
  que la cuenta negativa obtuvo acceso. El resultado aportado por el PO queda
  como `PO_MANUAL`; no se presenta como comprobación independiente de Tester ni
  se conserva el correo en este reporte.
- **G-004:** denegación real confirmada manualmente por el PO; evidencia de
  Tester independiente continúa `PARTIAL`. La negativa sintética del harness
  permanece `PASS` en su alcance de contrato.
- El PO ordenó cerrar el SPEC aceptando los pendientes: renovación automática
  por temporizador y cancelación/error explícitos del popup. Esos casos siguen
  `PARTIAL`; el dictamen L3 sigue `PARTIAL / BLOCKED`. No se emite
  `QA_PASSED` ni se altera retrospectivamente el historial de ejecuciones.
