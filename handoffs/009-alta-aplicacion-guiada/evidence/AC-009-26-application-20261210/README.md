# AC-009-26 — vencimiento Application (2026-12-10)

**Resultado:** `PASS_FOCAL` para el lado `APPLICATION_REGISTRATION`; el AC-009-26 conjunto queda `PARTIAL` porque Company no se ejecutó en este despacho.

## Preflight y método

- Preflight SQL oficial reutilizable: `node tools/faro-qa-runner/src/t016-http-fixture.mjs` — `PASS` con DB-DEV y gate/permisos del helper existente.
- Fixture/reloj/reset: SQL existente `T016-application-expiry-owned-20261209.sql`; único usuario de prueba A-CHAT; hora base inyectada por parámetros `@NowUtc`; IDs, nombre y código son `NEWID()` sintéticos propios.
- Ejecución por `run-existing-application-expiry-once.mjs`. Lee credencial DB-DEV e identidad A-CHAT mediante `secret-reader.mjs`, suministra solo `SQLCMDPASSWORD` al proceso hijo y pasa el nombre de QA dentro del script SQL por stdin, no como argumento. La salida se filtra a un marcador allowlisted y códigos `Msg`; no se guardaron IDs, nombre/código, stdout/stderr crudos ni secretos.
- No se consultó definición de SP, ni se cambió SP/schema, API, runner compartido o configuración. No se llamó API/HTTP ni se insertó una aplicación real.

## Resultados

- `ExpiresAtUtc−1s`: `STATUS=OPEN`.
- `ExpiresAtUtc`: `CAPTURE` rechazado y state `EXPIRED`.
- `ExpiresAtUtc+1s`: `CONFIRM` rechazado, state `EXPIRED`, sin fila en `security.Applications` para el código sintético.
- Propuesta Nombre/Código y cantidad de mensajes se conservaron mientras el flujo estaba `EXPIRED`.
- Cancel explícito del fixture propio: `CANCELLED_AND_DELETED`; conversación, mensajes, vista y operación ausentes; tombstones de lifecycle/cancelación conservados conforme al contrato. Runner: SQLCMD exit 0, `RESET=PASS`.

**Límite:** el runner Application existente prueba Capture exactamente al límite y Save a +1s; no prueba Save en el instante exacto. No hubo otro intento.

## Company

`NOT_RUN`. El runner Company disponible mezcla el caso de vencimiento con cancelaciones y la conversación preseleccionada de AC-009-27. No se ejecutó ni se editó para aislarlo. La evidencia histórica anterior de Company no se atribuye a esta ejecución ni valida el estado actual instalado.

## Archivos

- `preflight-result.json`: resultado saneado del preflight.
- `result.json`: marcador funcional y reset correlacionado.
- `run-existing-application-expiry-once.mjs`: wrapper de una sola ejecución del runner SQL ya existente.
