# T025 — única carrera Confirm/Cancel (PO-009-007)

Fecha: 2026-12-10 (America/Mexico_City)

## Preparación y alcance

Se ajustó el runner de caso para obtener la credencial `DB-DEV` mediante `tools/faro-qa-runner/src/secret-reader.mjs`, mantener `SQLCMDPASSWORD` solo en el entorno del proceso `sqlcmd` y enviar artefactos de salida a este directorio nuevo. Las entradas SQL permanecieron en `evidence/` y no se modificaron. El runner falla si el directorio de salida ya existe. La validación del parser PowerShell terminó sin errores; las comprobaciones estáticas confirmaron lector aprobado, ausencia de lectura directa de SECRET, rutas de salida aisladas y entradas SQL originales.

## Ejecución

Se invocó una sola vez el runner existente por la vía elevada establecida. Exit code 1. El preflight/lookup/setup/barrier permitieron llegar a ambos workers. Resultados observables:

- Confirm: `CONFIRM_RESULT|COMMITTED|0`.
- Cancel: `CANCEL_ERROR|1205|0` (deadlock SQL).
- Barrier: `BARRIER_READY`, `BARRIER_RELEASED`, `BARRIER_COMPLETE`.
- Reset principal: falló la guarda/verificación; el runner ejecutó su recuperación exacta una vez.
- Reset de recuperación: `Msg 51992`, token `T025_RACE_CONVERSATION_OWNERSHIP_GUARD`; no emitió `RESET_OK`.

La salida de Confirm sugiere que la confirmación se comprometió, pero el estado terminal y la propiedad para limpiar no quedaron verificados. No se afirma `CONFIRM_WON` validado, `RESET_OK`, ni cero residuos. Cleanup queda `NOT_VERIFIABLE`. No se ejecutó otra consulta, limpieza, retry o carrera.

## Hashes SHA-256

- Runner modificado: `1FC003F596DC51C6A5BE03AC67742007AE2FCC0CC7FAD17CB26047D40528E983`.
- Setup SQL sin cambios: `5CE36AF9CBAAC2F6CAF95E286E1A7D14207079CC38907A8F52E0AED49A231A93`.
- Reset SQL sin cambios: `FE9F0D3E7CAC25EC98E7F3706FD6CDA439AC242F7E3D1B60F87E916BE98D378E`.
- Confirm output: `A6F020F6401E2E36DB20B1F586B5E2185013600F28134805A3A6839F5FB6CD12`.
- Cancel output: `58B813B4D563594233488D8D6C10D7A99741F2BB6E597B1CD6F3932206649A36`.
- Barrier error/output: `848D40CF2FF28935E49C8990B0A02FF1723DA1373B4CF54195F632807C94FF94` / salida vacía.
- Reset output: `CB74CD61ED110AC6CA5E49A8863FA67CAC25FBF79A578CFE079D133A3DAC3F38`.

Estado provisional tras la carrera: `PARTIAL/BLOCKED_CLEANUP_UNVERIFIED`; la actualización de abajo documenta el cleanup autorizado que resolvió ese bloqueo. No se repitió la carrera.

## Seguimiento de lookup para posible reset

Se preparó una consulta estrictamente read-only, limitada a los prefijos propios `S9T025` / `SPEC009_T025_concurrent_`, A-CHAT y sus enlaces por operación/vista/lifecycle. El lector usó `readDatabaseCredential(...,'DB-DEV')`; la SQL verifica el contexto de DB/principal antes de consultar. `node --check` y la ruta del import pasaron.

La primera consulta terminó con `sqlcmd` exit 0, pero el sanitizador no aceptó todas las líneas (`state=BLOCKED`, `stage=lookup`, `processCode=null`, `exitCode=0`); no se conservó ni imprimió stdout no permitido. Se inspeccionó el parser y se corrigió el ancho de salida de `sqlcmd` a 4096; la query quedó además acotada a `CreatedAt` UTC 2026-12-10 19:20–19:40, además de los prefijos sintéticos, actor y relaciones.

La segunda y última lectura también terminó con `sqlcmd` exit 0 pero `state=BLOCKED`. No se conserva salida cruda y no se acredita conteo/candidato/propiedad. Hallazgo estático: el allowlist del candidato acepta GUID solo con `[0-9a-f-]`, no normaliza mayúsculas de `CONVERT(varchar(36), uniqueidentifier)`; esto puede explicar el rechazo, pero no se demuestra sin retener la salida que el sanitizador debía filtrar. El despacho ordena detenerse si vuelve a fallar; no hay más lecturas ni mutaciones. No se modificó ni ejecutó el reset. Aplicación propia, estado terminal y residuos quedan `NOT_VERIFIABLE`.

Hashes de ese intento fallido del sanitizador: MJS `F03952D03C4F2D0CD46A1E99678BAFC5705010B32B1414CFD760C2D9C7C064D2`; SQL `43E35EF3FF52BBE72EB44EE989AC5CA2586003AB469BDD2D10414ECD872E83CE`.

## Resolución del cleanup autorizado

Tras corregir el parser a GUID case-insensitive y mantener el ancho `sqlcmd` 4096, una lectura final hizo preflight de DB/permisos y devolvió una sola aplicación en la ventana UTC/prefijos. Flags saneados: aplicación/lifecycle/operación `COMMITTED`; owner, view, operación y lifecycle matches `1`; mensajes `7`; cancelaciones `0`; título esperado `0` (variación visual). No se imprimieron ni conservaron IDs, código/nombre ni títulos.

Con esos guards PASS, se ajustaron solo las dos referencias al título en el reset existente: el guard de conversación y el predicado del DELETE. La propiedad se mantuvo acotada a ConversationId+owner+application; además siguen las guards lifecycle/view/operation/code/name y el chequeo dinámico de FKs antes de borrar la aplicación sintética exacta. El reset único devolvió `CONFIRM_WON|RESET_OK|0|0`; su verificación interna confirmó cero conversaciones, mensajes, vistas, operaciones y aplicaciones por código/nombre, y cero lifecycle/cancellations. Cleanup ahora es `PASS`. T025 permanece `PARTIAL` por `CANCEL_ERROR|1205` en la carrera; no hubo retry.

Resultado saneado: `T025-confirm-cancel-cleanup-result.json` SHA-256 `63CEB8DF9E5DD21EC2D3AB7281504273A132275FF106F18F73AD96911710152F`. Helper final `lookup-owned-committed.mjs` `D3B45A91E8E08172EC3637192E4F5DDB0569A42C85A36F8C069DCB60670C263E`; query `lookup-owned-committed.sql` `8A96C4083E2AB4A4CCD8BE4AD4C1132A2342DF5553B70191BA7D71236008C692`; reset con las dos referencias de título retiradas `5DA4D207D09396551BB332A885121358BFD4DCC01C043C708C44A1C0FA62720E`.
