# T025 — carrera Confirm/Cancel bloqueada

**Fecha/zona:** 2026-12-09 · America/Mexico_City  
**Estado del subcaso:** `BLOCKED/NOT_RUN`  
**Estado T025:** `PARTIAL`; la cobertura serial de cancelación conserva su resultado independiente de 7/7 PASS.

## Resultado

- El preflight autenticado anterior pasó para `MarVirtualDb_Dev`/`marvirtual_dev`, con los permisos requeridos. La compilación sintáctica `NOEXEC` del harness de carrera también pasó. Esos resultados no acreditan el setup ni la carrera.
- El único intento de setup sintético terminó en `Synthetic race setup failed`. El orquestador no conservó el diagnóstico SQL ni los IDs aleatorios de esa ejecución; por ello no se atribuye causa concreta al fallo.
- No se alcanzó la fase del barrier ni se lanzaron las sesiones concurrentes Confirm/Cancel.
- La verificación de residuos, limitada al actor/aplicación propios y prefijos de la prueba, quedó `NOT_RUN`: el `sqlcmd` de solo lectura expiró al conectar (`TCP Provider: wait operation timed out`; `Login timeout expired`; exit 1). No se afirma que el fixture esté limpio. Su limpieza permanece `NO VERIFICABLE`.
- No se repitieron setup, llamadas de negocio ni workers tras el timeout.

## Evidencia y límites

- Harness: `T025-confirm-cancel-race-run.ps1`; setup: `T025-confirm-cancel-setup.sql`; compilación sin ejecución: `T025-confirm-cancel-race-compile.sql`.
- La carrera no generó resultado de ganador ni evidencia de limpieza. Para reanudar se requiere recuperar conectividad y primero verificar/reconciliar únicamente el posible fixture sintético de ese intento; después corregir la captura diagnóstica del setup antes de considerar una nueva ejecución.
- No se leyeron datos de otras personas ni se tocaron datos, servicios o configuraciones. No se ejecutaron smoke ni QA, ni deployment, commit o push.

## Inspección estática posterior

- La causa del fallo previo no puede inferirse de los artefactos: `Invoke-Sql` combinó stdout/stderr en memoria, pero la rama `if ($setup.ExitCode -ne 0)` descartó esas líneas y lanzó únicamente `Synthetic race setup failed`. No existe archivo de salida del setup. El único output T025 de esta carrera es el log `NOEXEC` de compilación; no demuestra ejecución de setup.
- Se ajustó localmente el harness para que un intento futuro guarde solo etapa, exit code, números de error SQL, tokens `T025_*` conocidos y categoría de timeout; no persiste stdout/stderr crudos ni valores de la tupla. El cambio no ejecuta SQL ni inicia la carrera.
- Validación estática: parser PowerShell `PASS`, 0 errores. SHA-256 del harness actualizado: `E784C97D33B9DEBD45A595B7571CF63D36978C2DF6DB1BB8E5B05B6D8A45C2B0`.
- El cambio no altera el resultado del intento anterior ni confirma limpieza. La carrera sigue bloqueada hasta un preflight actual y lookup de residuos exitosos; no repetir setup antes de ello.

## Reanudación: preflight actual fallido

- Se intentó únicamente el preflight autenticado por el túnel existente `127.0.0.1,11433` hacia `MarVirtualDb_Dev`, login solicitado `marvirtual_dev`; `sqlcmd` terminó con exit 1.
- Error observado: ODBC Driver 17 `TCP Provider: Tiempo de espera de la operación de espera agotado` y `Login timeout expired`. No se acreditó la identidad efectiva ni permisos en esta ejecución.
- Conforme al gate, no se ejecutó lookup de residuos, consulta de negocio, reset, setup, barrier ni worker. No se afirma ausencia de residuos; limpieza permanece `NO VERIFICABLE` y carrera `BLOCKED/NOT_RUN`.

## Reanudación autorizada: setup y barrier sin carrera

- Un preflight elevado posterior pasó en el destino/principal esperados y con permisos requeridos. El lookup read-only completo pasó `Chat_AssertFaroAdmin` y devolvió cero markers del timestamp objetivo, conversations, messages, views, operations del prefijo sintético y Applications del prefijo sintético.
- Un primer lanzamiento del harness no llegó a setup: `sqlcmd` rechazó el argumento `AppName` por contener espacios. Se corrigió el nombre sintético a `SPEC009_T025_concurrent_<sufijo>` y se verificó por parser PowerShell y revisión estática que el argumento queda sin espacios y la salida cruda no se emite.
- En el único setup válido se alcanzó READY, pero el barrier no pasó al estado de workers. La salida del proceso ubicó `BARRIER_READY` y `T025_RACE_BARRIER_READY_TIMEOUT` en stderr, mientras el orquestador solo buscaba `BARRIER_READY` en stdout; además el polling local era de 20 segundos y el SQL espera hasta 30 segundos. No se lanzaron workers Confirm/Cancel y no hay resultado de ganador.
- El `catch` ejecutó el reset exacto del fixture propio; respuesta `INCONSISTENT|RESET_OK|0|0` significa que el setup fue retirado y las verificaciones de cero rows pasaron (incluyendo lifecycle/cancellation rows). Cleanup `PASS`; no queda residuo acreditado.
- Estado del subcaso: `BLOCKED/NOT_RUN` porque la carrera no ocurrió. No se repitió bajo la autorización de una sola ejecución. Reanudación requiere corregir localmente la detección de salida stderr y el tiempo de espera del barrier, y nuevo despacho para un intento.
- Evidencia de ejecución: `T025-confirm-cancel-barrier-error.txt` y `T025-confirm-cancel-reset-output.txt`. No hubo solicitudes API, smoke, QA, deploy, commit ni push.

## Reanudación final autorizada: workers sin barrier disponible

- Se corrigió localmente el polling para leer stdout y stderr y ampliar la espera a 35 segundos; parser PowerShell `PASS`.
- Preflight elevado renovado `PASS`; lookup read-only completo `PASS` con cero markers, conversations, messages, views, operations y Applications del alcance sintético.
- En el único intento posterior, el coordinator volvió a acabar con `T025_RACE_BARRIER_READY_TIMEOUT` y eliminó la tabla global. Ambos procesos worker se lanzaron después de que el polling observó el archivo de error y fallaron antes de Confirm/Cancel con SQL Msg 208 (`Invalid object name` de la tabla temporal global). Por ello no hubo carrera ni ganador.
- El catch ejecutó el reset exacto y devolvió `INCONSISTENT|RESET_OK|0|0`; guardas y verificación confirmaron cero residuos del fixture. Cleanup `PASS`.
- No se harán más retries bajo este despacho. T025 carrera permanece `BLOCKED/NOT_RUN`; se requiere corregir el protocolo de readiness del barrier para que las dos sesiones entren mientras la tabla esté viva y recibir un nuevo despacho antes de volver a crear fixtures.
- Evidencia observada: `T025-confirm-cancel-barrier-error.txt`, `T025-confirm-cancel-confirm-error.txt`, `T025-confirm-cancel-cancel-error.txt`, `T025-confirm-cancel-reset-output.txt`. Ningún endpoint, smoke, QA, deployment, commit ni push.
