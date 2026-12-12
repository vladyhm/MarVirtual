# T016 HTTP — fixture seguro y retest focal

**Fecha/zona:** 2026-12-10 · America/Mexico_City  
**Estado:** `BLOCKED_AT_FIXTURE_SETUP`; sin requests HTTP de View/Capture/Confirm. La limpieza del residuo de la ventana objetivo quedó verificada después mediante agregación read-only.

## Inspección previa del fixture

- `T016-HTTP-fixture-setup-20261210.sql` crea el flujo sintético `APPLICATION_REGISTRATION` mediante los SP autorizados `Chat_GuidedConversationLifecycle` y `Chat_ApplicationRegistration`. Nombre y código se generan con GUID y prefijos exclusivos T016; la fecha sintética prueba la expiración a 24 h. El script consulta que el código no exista en `security.Applications`; no inserta ni borra filas de ese catálogo.
- El setup exigía inicialmente `DELETE` sobre `security.Applications`, aunque no realiza esa operación. Se eliminó ese permiso innecesario de la puerta. Permanecen las guardas de contexto, permisos de lifecycle/registration y actor A-CHAT/ELFARO.
- `T016-HTTP-fixture-reset-20261210.sql` exige la tupla propia de conversación, owner, aplicación, `APPLICATION_REGISTRATION` y estado `EXPIRED`; exige propuesta/historial y que el código siga ausente. Después llama el SP `CANCEL` y verifica conversación, mensajes, vista y operación ausentes, tombstone `CANCELLED` y cancelación propia `CANCELLED_AND_DELETED`. No contiene `DELETE`, `TRUNCATE` ni otra mutación de `security.Applications`; verifica ausencia del código antes y después. El marcador de éxito ahora informa `APP_ROWS_DELETED=0` para dejar explícito que no se borra catálogo.
- La inspección detectó que el wrapper anterior `T016-HTTP-sql-phase-20261210.ps1` leía `.secrets/Credenciales.env` con `Get-Content`. No se ejecutó. Se retiró su funcionalidad y ahora falla cerrado con `USE_T016_NODE_RUNNER`.
- La preparación/consulta/reset quedó en `tools/faro-qa-runner/src/t016-http-fixture.mjs`: usa `readDatabaseCredential(..., 'DB-DEV')`, exige el principal fijo y suministra `SQLCMDPASSWORD` solo en el entorno del proceso hijo `sqlcmd.exe`; el helper limpia su copia al salir. La identidad A-CHAT se lee con el lector oficial. El runner de la sesión invoca preflight antes de intentar cualquier setup.

## Verificación ejecutada

| Paso | Resultado observado |
|---|---|
| `node --check` del helper y runner focal | PASS |
| Pruebas unitarias de clasificación segura T016 | PASS, 4/4 |
| `npm test` de `tools/faro-qa-runner` | PASS, 50/50 |
| Preflight SQL autenticada por túnel existente, retest vigente | PASS; marcador saneado confirma contexto y permisos requeridos en el destino esperado |
| Única nueva sesión focal A-CHAT | Llegó a la etapa de setup del fixture; no emitió llamadas View, Capture ni Confirm |
| Setup con diagnóstico saneado | `BLOCKED`, `SQLCMD_NONZERO`, `execFileCode=null`, `exitCode=1`, `sqlErrorNumber=null`; no se repitió |
| Lookup SQL exacto del prefijo T016 | PASS, `candidateCount=0` |
| Consulta agregada read-only de ventana T016 | PASS, lifecycle 0, conversations 0, messages 0, views 0, operations 0, applications por prefijo 0; incluye cualquier estado lifecycle |
| Reset | `NOT_RUN`; la consulta agregó cero filas, por lo que no había fixture que resetear |
| Limpieza del residuo de la ventana | PASS por conteos agregados en cero; no se le atribuye el marcador `RESET=CLEAN` del script de setup |
| Company/guardar/alta | `NOT_RUN`; no se creó entidad de negocio ni se intentó Guardar |

El código cliente solo ejecuta las solicitudes HTTP después de recibir `READY` del setup. Como este devolvió `SQLCMD_NONZERO`, el flujo salió antes de View/Capture/Confirm. No se hizo otro setup, sesión o llamada. No se reconoció una forma `Msg nnnnn` en la salida efímera del error; el proceso no guardó ni mostró texto crudo. La consulta agregada descrita abajo confirmó cero residuos en la ventana objetivo.


La inspección estática no permitía inferir rollback total del setup: las líneas 34–61 del SQL rodean las llamadas con `TRY/CATCH`, pero no abren una transacción exterior. Si el error es capturado allí, el script intenta cancelar por el SP el ConversationId ya asignado y verifica ausencia; si la sesión/compilación falla fuera de esa ruta o la conexión termina, el marcador `RESET=CLEAN` no queda acreditado. Para resolver el estado sin mutar, se ejecutó una sola consulta agregada read-only en la ventana ±6 h alrededor de `SYSUTCDATETIME()-3 días`, limitada al actor/aplicación A-CHAT/ELFARO y flow `APPLICATION_REGISTRATION` en cualquier estado, más el prefijo sintético T016 en Applications. Resultado: seis conteos cero; esto confirma ausencia de filas residuales correlacionables en la ventana, sin mostrar IDs ni contenido.

La primera ejecución produjo JSON `AGGREGATE_COMPLETE` con todos los conteos en cero, pero el proceso devolvió exit 1 porque la lista CLI no contemplaba ese estado. Se corrigió únicamente el código de salida local para reconocerlo; no se repitió esa consulta. La verificación read-only de cleanup posterior al segundo setup se ejecutó una vez y devolvió exit 0 con los mismos seis conteos cero.

## Diagnóstico estático de `SQLCMD_FAILED`

- Se instrumentó `safeSqlError` para conservar solamente el `error.code` si pertenece a una allowlist, el exit code numérico y un único número `Msg nnnnn` reconocido; prueba de canarios confirma que no salen mensaje, stdout ni stderr crudos.
- El nuevo resultado concreto es `SQLCMD_NONZERO`, `execFileCode=null`, `exitCode=1`, `sqlErrorNumber=null`. Esto demuestra terminación no cero de `sqlcmd.exe`, pero no distingue parser/T-SQL, error del servidor sin forma `Msg`, ni interrupción posterior de proceso/conexión. La preflight inmediatamente anterior pasó; no prueba la causa del proceso siguiente.
- El batch setup no abre transacción exterior (`BEGIN TRAN`/`COMMIT`/`ROLLBACK` ausentes). Su `CATCH` busca cancelar por SP y emitir `RESET=CLEAN` si se ejecuta. Como no hubo marker READY ni error SQL identificable, no se aplicó reset. La única consulta agregada posterior confirmó seis conteos cero en la ventana de este intento, así que la limpieza correlacionable sí queda PASS aunque la causa de setup continúa no localizada.
- No se encontró un error local concreto para corregir. El límite de este despacho está cumplido; no se repitió SQL/setup. Cualquier nuevo intento necesita despacho separado con diagnóstico de proceso más específico.

## Comandos y hashes

- `node tools/faro-qa-runner/src/t016-http-fixture.mjs` — preflight autenticada, PASS.
- `node handoffs/009-alta-aplicacion-guiada/evidence/T016-HTTP-application-run-20261210.mjs` — sesión focal única, detenida en setup.
- `node tools/faro-qa-runner/src/t016-http-fixture.mjs --lookup` — lookup exacto read-only, cero candidatas.
- `node tools/faro-qa-runner/src/t016-http-fixture.mjs --aggregate-window` — una consulta agregada read-only, seis conteos cero; no contiene selección de IDs ni cuerpos.
- `npm test` desde `tools/faro-qa-runner` — 46/46 PASS.
- `npm test` actualizado después de añadir la clasificación segura — 50/50 PASS; `node --check` de helper, runner y prueba focal — PASS.
- Helper `t016-http-fixture.mjs`: `54638DF2B098935C7B200362FB2BD3A8864B42AE0191A220B2FFD55BF54C4661`.
- Pruebas `t016-http-fixture-errors.test.mjs`: `BBAE6600E338B1F7FF4B80D39EA0324754B66541696B468C910717064953849A`.
- Runner HTTP focal: `72D7EA5C1A566FBE96B2B5EAED69BBA4DC2B94F4C98A1A400D1368A65269F32F`.
- `secret-reader.mjs` (sin cambio en este encargo): `0139F771716728F22116285548CD4BC0209B00D05FF6F58ABB978709C4AC9FB3`.
- Setup SQL: `69991EB12CCB9550FA4DE3789704B10CEB1E03EEF8769B12943BCE317BFF9260`.
- Reset SQL: `70593CF38DC6DAF308BD840F0C14E47C9E63A5FB29ED3FDBDE5CF38AD66D1057`.
- Wrapper PowerShell retirado: `C6E1AE3B3791B85EE4A07B7971665BCCDE8B518BEF16CB17B1C63AC541E46F70`.

Sin despliegue, smoke, QA Tester, commit ni push; sin consulta de secretos por texto, sin aplicación real ni mutación del catálogo `security.Applications`.
