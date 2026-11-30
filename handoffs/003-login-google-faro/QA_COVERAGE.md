# Cobertura QA independiente — SPEC 003

**Ejecución:** `QA-003-001` · **Nivel:** L3 · **Fecha:** 2026-11-30 · `America/Mexico_City`.
**Entorno:** Angular local `localhost:4200`; Mantarraya Auth local HTTPS `localhost:7126` con `MarVirtualDb_Dev` en `127.0.0.1,11433` durante el recorrido Google real. También se ejecutó smoke HTTP separado en `localhost:5008`. Las instancias temporales quedaron detenidas.

| Caso | Resultado | Fuente/ejecutor | Evidencia y límite |
|---|---|---|---|
| G-001 Google vinculado + operador elegible obtiene sesión Faro | PASS | TESTER | GIS abrió el selector, el operador vinculado completó callback y Angular llegó a la ruta protegida con sesión Faro. Sin tokens ni códigos en evidencia. |
| G-002 Primera vinculación con invitación vigente | PARTIAL | TESTER + Development revisado | T005 previo de Development PASS; prueba QA del endpoint/callback no ejecutada. Repetición de T005 paró con 51423 porque operador ya tiene identidad; transacción revertida. |
| G-003 Reingreso vinculado sin nueva invitación | PASS | TESTER | Después del primer logout, el mismo operador volvió a completar GIS y entró sin nueva invitación. |
| G-004 Google válido sin membership/identidad Faro queda fuera | PASS (contrato) | TESTER | Harness sintético proporciona identidad verificada y repository no elegible; API no entrega refresh. Sin segunda cuenta Google real. |
| G-005 usuario interno inactivo/bloqueado/eliminado/email no activado/Sales no aprobado | PARTIAL | TESTER | Harness de login tradicional cubre estados genéricos; rechazo Faro deriva de resultado vacío del SP. No muté un operador DEV ni ejecuté cada estado en SQL. |
| G-006 issuer/firma incorrectos | PASS (fixture) | TESTER | Token de issuer ajeno y token con otra llave RSA se rechazan en `GoogleIdTokenValidatorTests`; no token emitido por Google real. |
| G-007 ID token vencido | PASS (fixture) | TESTER | Token sintético expirado se rechaza sin gracia positiva. |
| G-008 audiencia de otro Client ID | PASS (fixture) | TESTER | Token sintético con `aud` diferente se rechaza. |
| G-009 challenge inexistente/vencido/otra app/replay | PARTIAL | TESTER + Development revisado | HTTP otra app 401; challenge válido se guarda por SP y devuelve expiración. Replay/vencimiento SQL sólo está en evidencia DEV T005 anterior, no en repetición QA. |
| G-010 Origin no permitido | PASS | TESTER | HTTP real con `Origin=https://evil.invalid` responde 403. No se hizo preflight `OPTIONS` desde navegador. |
| G-011 invitación vencida/usada/otra app/otro UserId | PARTIAL | Development revisado / TESTER | DEV T005 previo reporta estos escenarios; repetición QA no llegó a invitación por el operador ya vinculado. No se consumió ni generó código real en esta ejecución. |
| G-012 PK Provider+ProviderSubject rechaza duplicado | PARTIAL | Development revisado / TESTER | T005 previo PASS de Development; la prueba independiente no alcanzó PK. |
| G-013 FK UserId inexistente rechaza vínculo | PARTIAL | Development revisado / TESTER | T005 previo PASS de Development; la prueba independiente no alcanzó FK. |
| G-014 vínculo válido en transacción/rollback | PARTIAL | Development revisado / TESTER | T005 previo PASS de Development; ninguna nueva identidad de QA se insertó. |
| G-015 `my-screens` con sesión Faro devuelve menú autorizado | PASS | TESTER | La UI autenticada cargó el menú `Accesos a sistemas`, consistente con el grant DEV. La llamada sin bearer en smoke independiente respondió 401. |
| G-016 URL directa sin sesión / llamada sin JWT | PASS | TESTER | Abrir ruta angular directamente redirige a `/login`; GET real de `my-screens` sin bearer devuelve 401. |
| G-017 refresh vigente rota sesión | PARTIAL | TESTER | Rotación/replay pasan en harness. Renovación real bloqueada: la llamada actual del login a `https://localhost:7126/api/auth/login/google/challenge` responde 503. Angular apunta a 7126, pero el perfil HTTPS de VS no configura Client ID/ConnectionString; `Run-Dev.ps1` inyecta ambos pero fija API en HTTP 5008. El error debe resolverse antes de autenticar y observar renovación. |
| G-018 retiro de membership bloquea refresh | PASS (harness) | TESTER | Caso sintético elimina membership antes de refresh y recibe 401; no se modificó membership DEV. |
| G-019 logout revoca refresh y replay es denegado | PASS | TESTER | Logout real desde el menú volvió a `/login`; lectura SQL sanitizada confirmó refresh más reciente revocado. El harness también rechaza replay. |
| G-020 cancelar popup/error Google no entra a ruta protegida | PARTIAL | TESTER | Ruta protegida y guard se verificaron sin sesión. GIS real abrió selector exitosamente; cancelación/error explícitos no se forzaron. |
| G-021 regresión login tradicional | PARTIAL | TESTER | Harness HTTP en memoria PASS para varias apps/claims, estados, refresh/logout y errors; revisión estática confirma que Login no contiene rechazo especial por `ELFARO`. No se probó una contraseña válida en DB DEV para Faro. |
| G-022 parámetros sensibles/funcionales sólo en JSON body; my-screens desde sesión | PASS (contrato/revisión) | TESTER | Revisión de rutas de controller/modelos confirma challenge/login/refresh/logout sin parámetros de negocio URL; login incompleto devuelve 400 y my-screens sin token 401. No es fuzzing de rutas/query. |
| G-023 refresh interno expirado | PASS (harness) | TESTER | Harness sintético expira refresh y recibe 401; no se creó token DEV para dejar expirar. |

## Revisión SQL DEV

El smoke 005 está diseñado para un operador elegible **sin identidad Google previa**. En esta ejecución el procedimiento `Auth_Google_CreateInvitation` rechazó la precondición con 51423, que corresponde a un operador ya vinculado. `TRY/CATCH` del script revirtió la transacción antes de completar casos de invitación, PK y FK. Una lectura posterior de sólo indicadores mostró operador existente/elegible, membership activa, vínculo Google existente y grant de menú presente. El PASS de smoke anterior permanece como evidencia de Development; no se declara repetición QA PASS.

## Comandos/resultados propios

- `dotnet API/Mantarraya.Auth.Api.Tests/bin/Spec003QA/tests/Mantarraya.Auth.Api.Tests.dll --spec003-google-auth` → código 0, `PASS SPEC003 Google token/auth contract and traditional auth regression`.
- `npm run build -- --output-path <TEMP>` → código 0; advertencia de presupuesto SCSS 7.42 kB / 4.00 kB.
- API temporal + SQL DEV: challenge permitido 200; Origin prohibido 403; aplicación distinta 401; login vacío 400; `my-screens` sin token 401. PID temporal detenido.
- Browser local: navegación a `/administracion-accesos` sin sesión terminó en `/login`; mensaje actual: Mantarraya Auth no conectado.
- Browser de usuario, inspección de consola: el challenge de Faro responde HTTP 503 desde la URL configurada; no es URL/ruta incorrecta. `appsettings.Development.json` permite el Origin `http://localhost:4200`.
- `005-dev-smoke.sql` → bloqueado por precondición ya vinculada (51423); transacción revertida.

**Criterio de salida:** G-001, G-003, G-015, G-016 y G-019 se comprobaron en navegador/DEV. El conjunto mantiene `PARTIAL/BLOCKED` por renovación automática integrada no observada, cancelación/error de GIS no forzados, una cuenta no autorizada real no probada y límites ya indicados para repetir el fixture de primera vinculación.

## Retest 2026-11-30 — selector GIS

El botón abrió el popup oficial de Google y la página de autenticación mostró la
cuenta `marvirtualsoftware@gmail.com`; la selección/cambio de cuenta queda PASS
hasta ese punto. No se ingresó ni envió contraseña. El callback posterior y la
respuesta de autorización de Faro siguen PARTIAL hasta que el Product Owner
complete la autenticación directamente en Google. La build Angular en salida
temporal y el harness `--spec003-google-auth` pasaron en este retest; la primera
ejecución del harness bajo sandbox no pudo abrir el puerto efímero y el reintento
con loopback pasó. Este retest no cambia el dictamen L3 global.

## Retest tras autenticación manual — 2026-11-30

El Product Owner completó Google. Faro aceptó la cuenta y mostró
`/administracion-accesos`; la cuenta `marvirtualsoftware@gmail.com` queda
confirmada como autorizada en DEV y no puede representar el caso de cuenta
negativa. Tras recargar la ruta protegida, Angular restauró la sesión mediante
el flujo de refresh; después `Log Out` volvió a `/login`, y la navegación directa
a `/administracion-accesos` sin sesión también terminó en `/login`.

| Caso actualizado | Resultado | Alcance de la evidencia |
|---|---|---|
| G-001 cuenta Google autorizada obtiene sesión Faro | PASS | Login real en navegador y acceso al menú autorizado. |
| G-004 cuenta Google real sin acceso Faro | PARTIAL | El harness niega identidad no elegible; `marvirtualsoftware@gmail.com` sí tiene acceso. Falta probar la cuenta negativa designada. |
| G-015 `my-screens` / menú | PASS | Menú Faro quedó visible tras callback real. |
| G-016 URL directa sin sesión | PASS | Tras logout, URL directa volvió a `/login`. |
| G-017 refresh vigente | PASS para restauración; PARTIAL para timer | Recarga restauró ruta protegida vía refresh; no se esperó al vencimiento para observar el temporizador automático. |
| G-019 logout | PASS | El control Log Out volvió a `/login`; replay SQL ya está cubierto por QA/harness anterior. |
| G-020 cancelación/error GIS | PARTIAL | No se automatizó una ventana de autenticación de Google para cancelar el popup. |

Build Angular en salida temporal y harness de Auth terminan PASS. El estado
global permanece `PARTIAL / BLOCKED` mientras sigan pendientes la prueba real
de cuenta denegada, la renovación por temporizador y la cancelación/error GIS;
la invitación inicial no puede repetirse con el operador ya vinculado.

## Addendum PO — estado al cierre por excepción

- **Fecha:** 2026-11-30 · `America/Mexico_City`.
- Corrección del PO: la cuenta Google elegida para el caso negativo fue
  rechazada correctamente. Esto queda registrado como evidencia `PO_MANUAL`;
  la pantalla observada durante el recorrido no atribuía la sesión a esa cuenta.
  Se elimina la inferencia previa de que la cuenta negativa estaba autorizada.
- **G-004:** confirmación manual PO de denegación; la verificación independiente
  real de Tester permanece `PARTIAL`.
- **G-017:** restauración por refresh tras recarga `PASS`; renovación
  automática por temporizador `PARTIAL` / no observada.
- **G-020:** cancelación explícita del popup `PARTIAL` / no observada.
- Orden PO: `CLOSED` por excepción aceptando los pendientes anteriores. El
  cierre no modifica estos estados ni el dictamen L3 global `PARTIAL / BLOCKED`.

## Retest tras autenticación manual — 2026-11-30

El Product Owner completó Google. Faro aceptó la cuenta y mostró
`/administracion-accesos`; la cuenta `marvirtualsoftware@gmail.com` queda
confirmada como autorizada en DEV y no puede representar el caso de cuenta
negativa. Tras recargar la ruta protegida, Angular restauró la sesión mediante
el flujo de refresh; después `Log Out` volvió a `/login`, y la navegación directa
a `/administracion-accesos` sin sesión también terminó en `/login`.

| Caso actualizado | Resultado | Alcance de la evidencia |
|---|---|---|
| G-001 cuenta Google autorizada obtiene sesión Faro | PASS | Login real en navegador y acceso al menú autorizado. |
| G-004 cuenta Google real sin acceso Faro | PARTIAL | El harness niega identidad no elegible; `marvirtualsoftware@gmail.com` sí tiene acceso. Falta probar la cuenta negativa designada. |
| G-015 `my-screens` / menú | PASS | Menú Faro quedó visible tras callback real. |
| G-016 URL directa sin sesión | PASS | Tras logout, URL directa volvió a `/login`. |
| G-017 refresh vigente | PASS para restauración; PARTIAL para timer | Recarga restauró ruta protegida vía refresh; no se esperó al vencimiento para observar el temporizador automático. |
| G-019 logout | PASS | El control Log Out volvió a `/login`; replay SQL ya está cubierto por QA/harness anterior. |
| G-020 cancelación/error GIS | PARTIAL | No se automatizó una ventana de autenticación de Google para cancelar el popup. |

Build Angular en salida temporal y harness de Auth terminan PASS. El estado
global permanece `PARTIAL / BLOCKED` mientras sigan pendientes la prueba real
de cuenta denegada, la renovación por temporizador y la cancelación/error GIS;
la invitación inicial no puede repetirse con el operador ya vinculado.
