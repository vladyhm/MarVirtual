# T016-S — diagnóstico estático de `PRECHECK_UNAVAILABLE`

**Resultado:** se encontró un defecto comprobable en la construcción local de la consulta; no se puede confirmar en qué instrucción concreta abortó el intento porque el wrapper descartó la excepción. No se repitió SQL ni se llamó API.

## Hallazgo

- El comando T016 construyó el SQL en una cadena PowerShell con comillas dobles y el token de sqlcmd `$(QaUserName)` sin escape. En una cadena interpolada PowerShell trata `$()` como subexpresión, por lo que el placeholder no queda preservado textualmente para `sqlcmd`; la consulta puede fallar antes de invocar sqlcmd o llegar con un nombre incorrecto. El comando estaba dentro de `catch { $summary='PRECHECK_UNAVAILABLE' }`, que ocultó causa, etapa y exit code. No hay stdout/stderr/receipt de ese diagnóstico que permita distinguir esas rutas; no atribuyo el fallo a SQL DEV, permisos o actor.
- El script aprobado `T025-confirm-cancel-race-run.ps1` conserva literalmente el placeholder mediante escape PowerShell: `N'`$(QaUserName)'` en `lookupQuery` (línea 70). Su `Invoke-Sql` devuelve `Lines` y `ExitCode` (líneas 16–21); el flujo hace lookup del actor y `Chat_AssertFaroAdmin` en una segunda llamada read-only (líneas 70–72). El script demuestra cómo evitar la expansión accidental, pero no se ejecutó en T016 ni se repitió la consulta.
- El intento que falló no dejó flags de permisos ni resultado de `Chat_AssertFaroAdmin`. Esos valores siguen `NOT_OBTAINED`; el gate T016 no pasa a fixture. El SELECT previo de identidad SQL permanece PASS.

## Vía saneada ya disponible en el mismo procedimiento

La ruta del runner aprobado retiene status/lines en memoria y permite comprobar valores esperados o resultado no cero. Para una futura consulta autorizada, la salida de proceso debe reducirse a bits `0/1` por permiso y `actor gate=PASS/FAIL`, sin imprimir línea raw, identificadores, login ni excepción; el macro debe conservarse escapado como en línea 70. Esta nota no reintenta la consulta.

## Evidencia, huellas y límites

- Script aprobado de procedimiento: `evidence/T025-confirm-cancel-race-run.ps1`, SHA-256 `FAFBA473110A0A855A61CF22C5ADF1E4F3C27203BBC92920FA7729AAFBBDE3C9`.
- Regla de preflight: `handoffs/WORKFLOW.md`, SHA-256 `AE5B8A6F8DBF3EC354DDB048F6D295021367AE0BE37871B341A9B92AEC7DC2F0`.
- Evidencia T016 previa: `evidence/T016-DEV-preflight-blocked-20261209.md`, SHA-256 al iniciar esta revisión `C3B2AA9590B6FBF28D7C962A15ECD9BC90156FBE2A77905FBB9B9797C4B96F8C`.

Estado funcional permanece `BLOCKED/NOT_RUN`; no se emitió consulta SQL nueva, API, SP de negocio, fixture ni mutación. No repetición T033/T025, sin smoke, QA Tester, deploy, commit o push.
