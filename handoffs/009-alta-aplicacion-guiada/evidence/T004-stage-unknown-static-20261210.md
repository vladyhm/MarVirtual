# T004 — causa estática de `stage=unknown`

**Estado:** causa concreta localizada; no se cambió código ni se repitió sesión.  
**Fecha/zona:** 2026-12-10 · America/Mexico_City.  
**Alcance:** lectura local de importación, proyección y cleanup tras los tres intentos A-MFRIOS indeterminados.

## Ruta realmente importada

Los intentos se invocaron como script Node stdin con cwd `D:\Proyectos\MarVirtualPlatform` e import `./tools/faro-qa-runner/src/local-executor.mjs`. La resolución local verificada fue:

```
file:///D:/Proyectos/MarVirtualPlatform/tools/faro-qa-runner/src/local-executor.mjs
file:///D:/Proyectos/MarVirtualPlatform/tools/faro-qa-runner/src/login-dev.mjs
```

`local-executor.mjs:4` importa `openDevQaSession` desde `./login-dev.mjs`; no se observó alias, paquete o copia distinta.

## Causa exacta

1. El alias A-MFRIOS y el allowlist pasan las validaciones de `openDevQaSession` (`login-dev.mjs:364-366`). El recibo se inicializa en `browser-bootstrap` y la creación de Chromium/contexto/página se cubre por el try/catch de líneas 382-402.
2. Después del bootstrap, `login-dev.mjs:423` instala el route handler y `:434` define `close`. A continuación, `:465` construye incondicionalmente `createConversationStatusOnlyReader({ alias, ... })`.
3. La factoría de líneas 36-39 exige `alias === 'A-CHAT'`; con A-MFRIOS lanza `STATUS_ONLY_READER_PRECONDITION_FAILED`. La llamada está antes del try principal de login (`:482-483`) y no tiene un catch/finally exterior que adjunte el recibo o invoque `close`.
4. Por lo tanto, la excepción ocurre antes de `page.goto('/login')`, de leer SECRET, del POST login y de `probeNegativeAuthorization`. Los dos POST de T004 no llegaron a ejecutarse en estos intentos. No hubo llamada HTTP de negocio ni body.
5. `runLocalQaCase` (`local-executor.mjs:86-92`) atrapa el error de `openDevQaSession`, pero recibe `error.result` ausente y `projectSafeSessionResult(null)` devuelve `null`; el consumidor lo proyecta como `stage=unknown`, HTTP/probes null y cleanup falso por valor por defecto. El cleanup falso es “no verificado”, no evidencia de que el browser se cerró. Como la excepción ocurrió antes de que la función retornara la sesión, el `finally` de `runLocalQaCase` no puede cerrar el contexto.

Esta secuencia explica los tres resultados idénticos pese a los cambios en etapas de bootstrap y la rama `SESSION_NOT_AUTHENTICATED`: ninguno cubría la construcción incondicional de la factoría solo A-CHAT.

## Corrección candidata (no aplicada)

- No instanciar `createConversationStatusOnlyReader` para A-MFRIOS/A-SIN-CHAT; condicionar los lectores de conversación T012 a A-CHAT. Las probes T004 negativas no usan esos lectores.
- Cubrir desde `page.setDefaultTimeout`/event listeners/`page.route` hasta las factorías helper con un único setup `try/finally`; adjuntar solo el resultado allowlisted y cerrar context/browser ante fallo.

No se aplicó la corrección porque este despacho es análisis estático/local y la instrucción pide informar la causa y esperar un nuevo despacho. No hubo sesiones, HTTP, SQL, lectura de SECRET, cambios de permisos ni mutaciones.

## SHA-256

- `tools/faro-qa-runner/src/login-dev.mjs`: `1AF928F9D91792EDF3F8BC170215E09F26D1072D07B21737117F971CB2617353`.
- `tools/faro-qa-runner/src/local-executor.mjs`: `B8959888CC904F8F6441FCD3FFAE9A3213FD9FEB5651C78FD9D8DF5E08E199A3`.
- Esta evidencia SHA-256: se registra en DEV_REPORT.
