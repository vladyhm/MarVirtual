# Dictamen QA independiente — SPEC 003 Login Google Faro

- **SPEC / bloque / ejecución QA:** SPEC 003 / B1–B3, cobertura L3 / `QA-003-001`.
- **Nivel:** L3 (identidad, autorización, sesión, datos y transacciones).
- **Responsable, fecha y zona:** Tester independiente · 2026-11-30 · `America/Mexico_City`.
- **Autorización y HMS:** instrucción expresa del PO en este chat para terminar las pruebas de SPEC 003; alcance y destino según PO-003-REQ-001…007. HMS disponible en `handoffs/003-login-google-faro/CURRENT_TASK.md`, aunque todavía describe B2 bloqueado y no refleja los avances recientes.
- **DEV_REPORT revisado:** `handoffs/003-login-google-faro/DEV_REPORT.md`. Es evidencia de Development, no se atribuye a QA. Sus entradas previas señalan build, smoke SQL B1 y configuración local; el reporte no contiene esta última ronda de build/pruebas.
- **Artefactos revisados:** `specs/003-login-google-faro/{spec.md,plan.md,tasks.md,contracts/google-login.md,tests/test-plan.md}`, migraciones 001–005, `API/Mantarraya.Auth.Api/{Controllers/AuthController.cs,Data/AuthRepository.cs,Models/Auth/GoogleLoginModels.cs}`, `API/Mantarraya.Auth.Api.Tests/GoogleAuthContractTests.cs`, `MultiApplicationAuthTests.cs`, `MarVirtualWeb/src/app/` y entorno de desarrollo.
- **Git / rama / HEAD:** `NO_DISPONIBLE`; no se inicializó Git.
- **Estado general QA:** **PARTIAL / BLOCKED**. Hay pruebas automatizadas, compilación y comprobaciones HTTP reales PASS; falta cerrar el recorrido autenticado Google→sesión→pantallas→refresh→logout en el navegador. No se recomienda `QA_PASSED` ni `READY_TO_CLOSE` normal.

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
4. **Ruta Angular directa sin sesión:** desde un tab limpio se abrió `http://localhost:4200/administracion-accesos`; Angular redirigió a `/login`. En `/login` el control Google permaneció deshabilitado y el texto indicó que Mantarraya Auth no estaba conectado. El tab reflejó API configurada en `https://localhost:7126`, puerto que no tenía un listener durante QA.
5. **Estado DEV sanitizado del operador designado:** una lectura de sólo indicadores devolvió `OPERATOR=EXISTS; ELIGIBLE=YES; MEMBERSHIP=ACTIVE; GOOGLE_LINK=EXISTS; MENU_GRANT=YES`. No se imprimieron correo, `UserId`, Google `sub`, tokens ni códigos.
6. **Reintento QA del smoke SQL 005:** el procedimiento `Auth_Google_CreateInvitation` devolvió `51423` (“operador ya tiene una identidad vinculada”) porque el operador designado ya está vinculado. El script revirtió la transacción y no llegó a repetir vínculo/PK/FK. Es una precondición consumida del fixture, no evidencia de que la aplicación falle. El PASS anterior de T005 queda atribuido a Development, no a Tester.

## Matriz de cobertura QA

Los detalles por caso, fuente y límites están en `handoffs/003-login-google-faro/QA_COVERAGE.md`.

| Área | Resultado QA |
|---|---|
| Build Angular, contratos Auth y reglas OIDC con fixtures | PASS (con límites de harness) |
| Origin, aplicación solicitada, cuerpo inválido y `my-screens` sin token | PASS HTTP real contra DEV |
| Ruta directa sin sesión | PASS navegador local; termina en `/login` |
| SQL B1 (vínculo, invitación/challenge de un uso, PK/FK) | PARTIAL; PASS previo de Development revisado; repetición QA bloqueada por identidad ya vinculada |
| Google real: cuenta vinculada entra y reingresa | BLOCKED; botón no se habilitó porque no había Auth en `7126` y no se completó callback GIS |
| Usuario Google válido sin autorización | PARTIAL; negativa con identidad sintética en harness, no segunda cuenta real |
| Sesión Faro real, `my-screens` con bearer, aislamiento/URL con sesión, renovación y cierre | BLOCKED como recorrido integrado; refresh/logout sí pasan en harness de memoria |
| Cancelación/error del popup y estado UI tras logout/expiración | BLOCKED; no hay runner UI y el callback GIS real no se ejecutó |

## Hallazgos y bloqueos

- **Hallazgo no reproducido (ver `DEFECTS.md`):** el PO reportó que `vladyhm@gmail.com` recibía “sin acceso” tras Google. La fila interna consultada cumple elegibilidad, membership, vínculo Google y grant de pantalla; no se obtuvo el ID token de esa cuenta ni se ejecutó el callback para atribuir causa. En la vista actual de QA, Angular tampoco puede alcanzar `https://localhost:7126`. Por ello no se concluye si el rechazo anterior fue token/cliente, sesión/ruta o conexión del proceso.
- `DEV_REPORT.md`, `CURRENT_TASK.md`, `tasks.md` y `tests/test-plan.md` conservan estados y dependencias anteriores a la implementación/QA recién ejecutada. La evidencia de este reporte no actualiza los reportes propiedad de Development ni los artefactos de decisión del Coordinator.
- `npm test` no forma parte de los checks propios de esta ronda; el DEV_REPORT anterior documenta que Angular no tiene target/runner de pruebas. No se añadió dependencia.
- El login tradicional no muestra una rama especial que rechace `ELFARO` en la revisión estática de `AuthController.Login`. El harness ejecuta regresión sintética multiaplicación. Su test llamado `LegacyPasswordLoginCannotCreateFaroSession` usa credenciales sintéticas inválidas y no demuestra que una contraseña válida de Faro se acepte o rechace; no se toma como prueba de esa regla.

## Dictamen y paso requerido para cierre

La cobertura automática y HTTP disponible quedó ejecutada, pero quedan criterios L3 de autenticación real, sesión interna y ciclo de vida sin evidencia. Como el proceso Auth no está iniciado en el origen HTTPS configurado y completar Google requiere interacción autenticada del operador, **no hay base para marcar `QA_PASSED` ni cerrar la SPEC como verificada**. Una excepción de cierre requeriría orden expresa del PO y registraría estos criterios como `BLOCKED`, sin convertirlos en PASS. No se hicieron cambios en producción, Hineba, commits ni pushes.
