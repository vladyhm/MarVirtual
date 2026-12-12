# T019 / AC-010-05 — omitir Título y Orden opcionales

**Fecha/zona:** 2026-12-11 · America/Mexico_City (la ejecución se registró en UTC el 2026-12-12).
**Resultado:** `PASS_FOCAL` de omisión y valores persistidos por el runtime DEV observado; identidad de imagen `NOT_OBSERVED`.

## Ejecución

- `node --check` del helper PASS.
- SQL preflight y baseline fresco PASS para una Aplicación activa HINEBAAPP y valores sintéticos Code/Route sin colisión; permisos de cleanup exacto disponibles.
- `runLocalQaCase`/A-CHAT autenticó HTTP 200 y entró a `administracion-accesos`.
- Open, búsqueda/selección, captura de Code y Route, `Omitir título`, `Omitir orden` y Confirm único respondieron HTTP 200. La revisión mostró Título/Orden omitidos y los snapshots conservaron ambos como `null`.
- Confirm creó la operación `COMMITTED` y una Screen. El postcheck exacto comprobó una operación COMMITTED vinculada, una Screen, Code y Route únicos, `Title IS NULL`, `SortOrder IS NULL`, `IsActive=1`, `CreatedAt IS NOT NULL` y cero `RoleScreens`.
- Cleanup transaccional exacto eliminó una operación y una Screen (`CLEANUP|1|1`). El postcheck final fue `ABSENT|0|0|0|0|0|0|0`: operación, Screen, Code/Route, RoleScreens, conversación y mensajes del fixture quedaron ausentes.

## Conciliación de artefactos

El `result.json` original conserva todos los conteos correctos de persistencia, pero el helper clasificó el caso como bloqueado porque su aserción exigía erróneamente `RoleScreen=1`; el valor observado y esperado era cero. Por esa etiqueta incorrecta la limpieza no se ejecutó en ese primer proceso. Sin abrir otra operación, se recuperó la única operación/Screen exactas por HINEBAAPP + Code + Route, se validaron sus IDs correlacionados y valores, y después se realizó la transacción y postcheck descritos arriba. `recovery-result.json` conserva el primer intento del guard que se detuvo sin borrar; no reemplaza el recibo de salida del segundo intento, aquí conciliado. No hubo segundo Open ni segundo Confirm.

El DDL fuente `DataBase/security.Screens.Table.sql` declara `Title` y `SortOrder` nullable y defaults de `IsActive=1` y `CreatedAt=SYSUTCDATETIME()`. El repositorio pasa los valores opcionales NULL y omite las columnas con defaults, consistente con lo persistido. No se modificó API, runner, esquema ni producto.

## SHA-256

- Helper E2E: `74BCA15A8484CFF7D459E24919346D450886768303E1B6B40CC87894A5FC5B8D`
- Helper de recuperación/cleanup: `D862A409884B870CA04576CF2DB1352CA2954AE487672F3873E027CF2E86D14A`
- Resultado bruto original: `88DAD23DB2D86DAABEA63B84573AF28C20CB2F87AF04ED415F07DBC7C6CC4156`
- Resultado del primer guard detenido sin mutación: `F625B70CB34C9A5E59B4F01F7A78266E027A7B335DDBAFFDAC9CD15F276F6960`
- DDL Screens: `07E5D497CECA47C4D0DD7CC1631885B6C0541C4D588B3716E214D866A9FDB051`
- Repositorio API: `D88BA7CBDB9B2ADBE9B7ACB4B0680A364BC243DC27F6274FDF4D785FFB500AF6`
