# Cobertura QA independiente — SPEC 003

**Ejecución:** `QA-003-001` · **Nivel:** L3 · **Fecha:** 2026-11-30 · `America/Mexico_City`.
**Entorno:** Angular local `localhost:4200`; instancia temporal de Mantarraya Auth HTTP `localhost:5008`, detenida al finalizar; SQL `MarVirtualDb_Dev` en `127.0.0.1,11433`. El navegador usa `https://localhost:7126`, sin listener durante el recorrido UI.

| Caso | Resultado | Fuente/ejecutor | Evidencia y límite |
|---|---|---|---|
| G-001 Google vinculado + operador elegible obtiene sesión Faro | BLOCKED | TESTER | No se ejecutó callback GIS/ID token real. Challenge HTTP 200 no equivale a login ni sesión. |
| G-002 Primera vinculación con invitación vigente | PARTIAL | TESTER + Development revisado | T005 previo de Development PASS; prueba QA del endpoint/callback no ejecutada. Repetición de T005 paró con 51423 porque operador ya tiene identidad; transacción revertida. |
| G-003 Reingreso vinculado sin nueva invitación | BLOCKED | TESTER | DB reporta identidad vinculada y elegibilidad activa, pero no se emitió sesión real de Google. |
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
| G-015 `my-screens` con sesión Faro devuelve menú autorizado | BLOCKED | TESTER | Con bearer ausente API devuelve 401. No hay token Faro real de QA para probar menú correcto. |
| G-016 URL directa sin sesión / llamada sin JWT | PASS | TESTER | Abrir ruta angular directamente redirige a `/login`; GET real de `my-screens` sin bearer devuelve 401. |
| G-017 refresh vigente rota sesión | PASS (harness) | TESTER | Caso de refresh en memoria rota token y rechaza replay del anterior; sin sesión persistida DEV. |
| G-018 retiro de membership bloquea refresh | PASS (harness) | TESTER | Caso sintético elimina membership antes de refresh y recibe 401; sin modificar membresía DEV. |
| G-019 logout revoca refresh y replay es denegado | PASS (harness) | TESTER | Caso sintético valida logout y reuso no válido; no se creó refresh real Faro. |
| G-020 cancelar popup/error Google no entra a ruta protegida | BLOCKED | TESTER | No se abrió el popup GIS en esta ronda; no hay runner de pruebas Angular. |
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
- `005-dev-smoke.sql` → bloqueado por precondición ya vinculada (51423); transacción revertida.

**Criterio de salida:** faltan G-001/G-003/G-015/G-020 y el tramo integrado de G-017–G-019 con token real; el conjunto mantiene estado `PARTIAL/BLOCKED`.
