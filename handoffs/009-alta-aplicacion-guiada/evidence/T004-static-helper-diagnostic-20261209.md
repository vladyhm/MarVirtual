# T004 — diagnóstico estático del resultado A-SIN-CHAT

**Resultado:** causa del resultado indeterminado identificada en el transporte de errores del helper; no hay recuperación histórica segura del intento ya ejecutado. **Fecha:** 2026-12-09 · America/Mexico_City. **Método:** lectura estática de helper, wrapper y receipt existente. Sin ejecutar runner, navegador, endpoint o SQL; sin modificar código.

## Hallazgo comprobado

1. `openDevQaSession()` guarda el resumen en `result`; antes de lanzar un error crea `LOGIN_DEV_FAILED`, adjunta `error.result = result` y ejecuta cleanup (`login-dev.mjs:521-526`). Es decir, el helper prepara un objeto acotado que puede contener `stage`, estado de autenticación, `protectedApiProbes` y cleanup.
2. La secuencia de autorización negativa marca la etapa `negative-authorization-probes`, invoca ambos probes y asigna sus statuses a `result.protectedApiProbes` (`login-dev.mjs:503-506`). `probeNegativeAuthorization()` captura fallos individuales como `status:null`, cancela cada response body y devuelve solo status/duración (`login-dev.mjs:245-273`). La evidencia no requiere leer los cuerpos para conocer status.
3. `runLocalQaCase()` espera `openDevQaSession()` antes del `try` de la callback (`local-executor.mjs:51-59`). Si el helper falla durante apertura, no se entra a la callback y el wrapper no obtiene `session.result`.
4. El helper adjunta `error.result`, pero `runLocalQaCase()` no lo devuelve ni lo registra. El wrapper de T004 observó solo `RUNNER_FAILED_SANITIZED`; la forma exacta de la sanitización de aquella llamada no está en los archivos persistidos. La CLI integrada de `login-dev.mjs` sí tiene manejo que escribe `error.result` a un `result.json` cuando se invoca directamente con ruta/spec (`login-dev.mjs:544-553`), pero ese almacenamiento no forma parte de `runLocalQaCase`.
5. El listener Playwright (`page.on('response')`) solo observa las solicitudes emitidas por `page`. Los probes negativos usan `fetchImpl` del proceso Node (`login-dev.mjs:245-273`), así que el listener no aporta una copia lateral de sus statuses.

## Recuperabilidad del intento histórico

No hay receipt estructurado disponible en T004: el JSON actual declara statuses `null` y la nota confirma que el wrapper no recibió el objeto. No existe un log alterno/artefacto que permita obtener ahora `error.result`. El error local con resultado probablemente dejó de existir al finalizar el proceso; por tanto, no es recuperable sin volver a ejecutar el escenario. No se repitió ningún probe y no se infieren status, code ni mutación.

## Cambio mínimo para una futura autorización

Sin alterar requests ni leer bodies: en el consumidor que llama `runLocalQaCase` (o en el propio wrapper), capturar `error.result` y persistir un recibo allowlisted con `stage`, `loginStatus`, `authentication`, `authorizationProbe`, los pares `protectedApiProbes.{history,company-confirm}.{status,durationMs}` y estados de cleanup; luego propagar un error genérico saneado. Mantener fuera tokens, cuerpos, credenciales y conversación IDs. La ruta directa CLI ya guarda el resultado de error, pero no conviene invocarla como recuperación porque volvería a hacer login/probes; solo evidencia de una ejecución futura, si se autoriza.

## Referencias y hashes

- `tools/faro-qa-runner/src/login-dev.mjs` SHA-256 `3813419924F39BC6EDDC050360FDEECFD635B38F7B4CD159574C747D2C1AF521`.
- `tools/faro-qa-runner/src/local-executor.mjs` SHA-256 `CAC8E9412986A650AEBE301174034A4DAE77CC52AB7269B88D33FDD4604C0C3E`.
- Receipt T004 existente `evidence/T004-runtime-negative-chat-20261210.json` SHA-256 `CC02E1BF9FB9F36E6AABE90EEE70AB705EAF4786219D44EFC0D5E29D60335E10`.
- Nota runtime existente `evidence/T004-A-SIN-CHAT-helper-result-20261210.md` SHA-256 `4A6C1564130618A2262FB45E1990C575967C2BB4131BC7F6A8CFE54979679DF3`.

**Límites:** esta revisión no cambia el dictamen runtime anterior: T004 A-SIN-CHAT permanece `BLOCKED_UNKNOWN_HELPER_RESULT`; no se acreditan dos 403 ni ausencia de mutación. No requests, SQL, fixtures, pruebas, smoke, QA Tester, despliegue, commit o push.
