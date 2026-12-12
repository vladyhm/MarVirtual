# T005/T006/T016 — retest Company del límite y cancelación

**Fecha/zona:** 2026-12-09 · America/Mexico_City  
**Resultado del residual SQL:** `PASS` para vencimiento exacto/+1 s, replay, cancelación OPEN/EXPIRED y cancelación preservada de conversación preseleccionada. La validación integrada completa de T005/T006/T016 sigue `PARTIAL` hasta acreditar el contrato API/cliente; no se repitió Application.

## Preflight y alcance

- Antes de ejecutar el runner, la conexión autenticada confirmó `MarVirtualDb_Dev`, `USER_NAME()`/`SUSER_SNAME()` `marvirtual_dev`.
- Los nueve permisos efectivos requeridos para ejecutar SP, insertar/eliminar fixtures propios y limpiar vistas/operaciones devolvieron `1`. `Chat_AssertFaroAdmin` aceptó el actor de prueba A-CHAT y la aplicación ELFARO.
- Se usó `SQLCMDPASSWORD` de forma efímera; se retiró/restauró al terminar. No se expuso el secreto. Los GUID del actor no se guardan en este handoff.
- Solo se ejecutó el runner residual Company; el runner completo ni las pruebas Application se repitieron. No se llamaron endpoints ni se hicieron despliegues.

## Hallazgo y ajuste del SP

El primer runner integrado ya había observado `51706 VIEW_EXPIRED` y luego `3930` al continuar con la transacción condenada; el resumen original y su salida están en `T005-T006-T016-AC25-27-sql-dev-output-r3.txt` (SHA-256 `E5986787650F4F5859EE99729C76BE148CF561217A162DBA5CDB082971625B5D`). El fixture propio de esa ejecución se limpió mediante el reset exacto registrado antes de este retest.

La fuente `D:\Proyectos\API_dev\DataBase\RAG-MarVirtual\SPEC007\001_CompanyRegistration.sql` iniciaba transacción en el camino UPDATE y, antes del cambio, los `THROW 51706` para vista no actual/estado `CANCELLED` o `EXPIRED` no cerraban esa transacción. Se ajustó el mismo procedimiento aprobado, sin tocar tablas ni datos:

- En vencimiento (`@State='EXPIRED'` o `@Now >= ExpiresAtUtc`) actualiza estado `EXPIRED`, intenta marcar el lifecycle vencido, hace `COMMIT` y después devuelve `51706 VIEW_EXPIRED`.
- Para vista obsoleta o estado cancelado fuera de la transición por vencimiento, ejecuta `ROLLBACK` antes de `51706`.
- En CONFIRM al deadline exacto también persiste `EXPIRED`, hace `COMMIT` y devuelve `51706`.

Hash SHA-256 de la fuente resultante: `7CCCA90F7985B92EBE9D208A1C4C0AA966F87FFA22180DC2443B4EC07D5343EE`. El artefacto de alineación contiene exclusivamente el batch `CREATE OR ALTER` del procedimiento Company, guardas de base/principal/permisos y opciones persistidas `ANSI_NULLS ON` / `QUOTED_IDENTIFIER ON`; hash `16B86BF8DEB926EAE5365F5146A178BA3B4A418E24D6448D7EFCFCDE8E7E3B88`. Su compilación `NOEXEC` terminó con exit code 0; evidencia de salida silenciosa en `T005-T006-T016-company-procedure-alignment-v3-compile-output.txt`.

El procedimiento se aplicó una vez a DEV mediante ese artefacto, sin migrar esquema. Verificación posterior: base/principal esperados, `uses_ansi_nulls=1`, `uses_quoted_identifier=1`; hash SHA-256 del cuerpo del módulo DEV `8B892576331D0ACD255FDCE26EEFEBEC035CCF9B4E7EAD0BB94B00596B0C4F04`. Evidencia compacta `T005-T006-T016-company-procedure-alignment-v3-verify-compact.txt`. La compilación previa `NOEXEC` quedó registrada con exit 0 en `T005-T006-T016-company-procedure-alignment-v3-compile-output.txt`, SHA-256 `A5EBEAFCAFEAE9B901958FEED7F54080FE55B22069F4FADAFA8A17AC321DA55A`.

## Runner y resultados

- Runner Company-only: `T005-T006-T016-company-residual.sql`, SHA-256 `7E04212F6A487921AD82DF8A857CB2FFB42B834608D4CA9D9C2D0CA6B517C03F`.
- La primera compilación `NOEXEC` encontró un error del harness al declarar una variable tabla junto con escalares. Se separó la declaración y la compilación posterior terminó exit 0. Log `T005-T006-T016-company-residual-compile-output.txt`, SHA-256 `A2355593B1CE41CF9262893844F9A37642CFF2C0AAE7E830AA0A1B7858EF9A30`.
- Comando ejecutado: `sqlcmd -S 127.0.0.1,11433 -U marvirtual_dev -d MarVirtualDb_Dev -b -r1 -W -s '|' -v ActorUserId=<A-CHAT> ActorApplicationId=<ELFARO> -i evidence/T005-T006-T016-company-residual.sql`. Resultado exit `0`; salida completa `T005-T006-T016-company-residual-output.txt`, SHA-256 `F249B88274C5247ABCAF6DC1A22C16315F6DAB183E18165AB583EA06B0A46A99`.

| Caso | Resultado real |
|---|---|
| Captura/UPDATE al deadline exacto | `51706 VIEW_EXPIRED`; estado `EXPIRED` persistido; transacción limpia |
| Guardado/CONFIRM al deadline exacto | Bloqueado con `51706`; transacción limpia |
| Replay y estado a deadline −1 s | `PASS`, mismo flujo/propuesta sin duplicar mensajes |
| Estado a deadline +1 s y replay | `PASS`, `EXPIRED`; propuesta e historial permanecen antes de cancelar |
| Cancelación temporal EXPIRED y OPEN | `CANCELLED_AND_DELETED`; conversación y mensajes ausentes |
| Conversación preseleccionada | `CANCELLED_PRESERVED`; el runner comprobó que historial permaneció tras cancelar y luego limpió exclusivamente su fixture |
| Indicadores de transacción | `CaptureTransactionLeaked=0`; `SaveTransactionLeaked=0` |

La verificación de reset por IDs exactos está en `T005-T006-T016-company-residual-reset-verify.txt` (SHA-256 `B10EBE86F9D11AC620F71DBEFA830CD80F0C213C2F20641AFDA6D19DB131F3E9`): cero conversaciones, mensajes, vistas u operaciones para los fixtures cancelados y la conversación preseleccionada ya reseteada. Los lifecycle tombstones propios permanecen intencionalmente para idempotencia; `T005-T006-T016-company-residual-tombstones.txt` (SHA-256 `A7DBF0F6FC32F5264C2DEB7EB82A92DF51D0FA3278D06B58EC4BB35338130E3D`) confirma dos resultados `CANCELLED_AND_DELETED`, uno `CANCELLED_PRESERVED`, y cero conversación/mensaje/view/operation asociados.

## Límites

- El error inicial queda registrado como fallo real previo; no se sustituye ni borra. El residual posterior demuestra el comportamiento corregido del SP Company.
- No se repitió Application; sus resultados previos permanecen como evidencia separada. No se verificó vía endpoint el mapeo API a HTTP 409; T033/503 continúa independiente.
- No hubo insert en `security.GeneralCompanies`, despliegue, smoke, QA Tester, commit ni push.
