# AC-009-26 Company y residual AC-009-27

**Fecha/zona:** 2026-12-10 · America/Mexico_City  
**Estado:** `PASS` para las aserciones del runner Company; no equivale a PASS global de AC-009-26.

## Ejecución

- Preflight SQL oficial fresco: `PASS`, destino `127.0.0.1,11433`, base `MarVirtualDb_Dev`, principal efectivo `marvirtual_dev`; la identidad sintética propia A-CHAT pasó `Chat_AssertFaroAdmin`. No se registraron credenciales ni identificadores de fixture.
- Se ejecutó una sola vez el archivo existente `evidence/T005-T006-T016-company-residual.sql`, sin editarlo. Se invocó `sqlcmd` con `DB-DEV` y A-CHAT mediante `secret-reader.mjs`; la salida se filtró en memoria y solo se conservó el marcador final saneado. `sqlcmdExit=0`, marcador `PASS|PASS|PASS|PASS|PASS|0|0`.
- El resultado anterior del mismo runner, del 2026-12-09, se conserva como evidencia histórica. Esta repetición valida el estado del SP instalado después del intento/rollback T034, cuyos hashes siguen en discrepancia; no se consultaron sus definiciones.

## Casos cubiertos

| Caso | Resultado |
|---|---|
| Estado Company a `ExpiresAtUtc−1s` y replay de propuesta | `PASS` |
| Capture/UPDATE en el límite exacto de 24 h | `51706 VIEW_EXPIRED`; transición `EXPIRED`; transacción cerrada, sin fuga |
| Save/CONFIRM en el límite exacto | `51706 VIEW_EXPIRED`; sin insertar compañía; transacción cerrada, sin fuga |
| Propuesta e historial tras expirar, estado/replay a `+1s` | `PASS`; se conserva antes de cancelar |
| Cancel de temporal Company expirada y temporal OPEN | `CANCELLED_AND_DELETED`; las aserciones del runner verificaron ausencia de conversación y mensajes |
| Cancel de conversación preseleccionada ordinaria | `CANCELLED_PRESERVED`; historial conservado durante la aserción y fixture sintético reseteado con guardas de propietario, aplicación, ID, mensaje/vista y ausencia de operación |

No hubo alta efectiva en `security.GeneralCompanies`, llamadas HTTP/API, cambios de SP/esquema, despliegue ni smoke. Los tombstones propios de ciclo de vida/cancelación se conservan intencionalmente. El runner no hizo una lectura posterior separada que cuente vistas/operaciones de las dos temporales canceladas; esa comprobación queda `NOT_RUN` en esta repetición. El reset de la conversación preseleccionada sí tuvo su verificación interna.

## Alcance pendiente

El lado Application de AC-009-26 está documentado por separado. Este Company runner también cubre los escenarios de cancelación OPEN/EXPIRED y preseleccionada de AC-009-27, con fixtures propios. No cubre todos los negativos/idempotencia de cancelación ni la carrera Confirm/Cancel; esos resultados no se infieren aquí. AC-009-26 conjunto permanece `PARTIAL` por esos límites y por el gap registrado en el runner Application sobre Save exactamente en el límite (se comprobó a `+1s`).

## Archivos y hashes

- Este README: SHA-256 se registra después de su contenido final.
- `result.json`: `3FA2CD372DCADECC0223EB99DFE8F02DB67DEFEDE57D09B13E7EA6221738EE05`.
- Runner sin cambios `T005-T006-T016-company-residual.sql`: `7E04212F6A487921AD82DF8A857CB2FFB42B834608D4CA9D9C2D0CA6B517C03F`.
- Helper de preflight oficial sin cambios `tools/faro-qa-runner/src/t016-http-fixture.mjs`: `A1C04C993E36F5709738F385FC291F51743DE9B04FE6DA165989C7F3C01A7C94`.

El texto crudo de SQLCMD no se guardó para evitar persistir GUIDs y valores sintéticos emitidos por el script.
