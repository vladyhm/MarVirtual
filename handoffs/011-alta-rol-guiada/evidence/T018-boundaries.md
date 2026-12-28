# T018 — límites y unicidad por Application

**Fecha/zona:** 2026-12-12 · America/Mexico_City  
**Resultado Development:** `PASS_FOCAL_DEV` para límites SQL y unicidad por aplicación.

- Preflight SQL DEV: `MarVirtualDb_Dev`, exit 0; Application primaria activa y nombre sintético exacto disponible.
- Con el SP y fixture sintético se verificó `Name` de 50 caracteres y `Description` de 200: confirmados correctamente.
- `Name` vacío/blanco y de 51 caracteres fueron rechazados con los errores previstos; `Description` de 201 caracteres fue rechazado. Las operaciones inválidas se cancelaron sin crear Role.
- El mismo nombre se confirmó en una segunda Application activa: la unicidad queda dentro de Application y permite el nombre en otra.
- Duplicidad dentro de la misma Application y replay confirmado se verificaron en `003_RoleRegistration_SqlChecks.sql`. Después, dos confirmaciones concurrentes para una única OperationId devolvieron el mismo RoleId; se observó exactamente una fila y conteos idénticos de RoleScreens/UserRoles/ApplicationUsers antes/después.
- Para la prueba positiva se crearon dos Roles sintéticos temporalmente. No tuvieron `RoleScreens` ni `UserRoles`; se eliminaron ambos Roles y las cinco operaciones de prueba por correlación exacta. La limpieza fue transaccional, ejecutó exit 0 y verificó ausencia exacta.
- Un primer lanzamiento del script terminó `SQLCMD_EXIT=1 SQL_MSGS=NONE`; no se atribuyó causa no observada. La inspección del script llevó a corregir sus argumentos SQL antes del siguiente lanzamiento; una lectura de recuperación comprobó que el primer intento no dejó operación/Role parcial. La ejecución corregida terminó exit 0.

## Evidencia

- `T018-boundaries.sql` SHA-256 `0C2A767AB037A8F0C58D71480EC1C0BB365FC05CBD0CBD77A4E4EDE674603C68`, ejecución final `SQLCMD_EXIT=0`.
- `T018-recovery-preflight.sql` SHA-256 `49C49B9A8544467D13A463BC69974A1DF76F8642A8A006AF3180664B0B5E690F`, `SQLCMD_EXIT=0`.
- `T018-concurrency.json` SHA-256 `271194674B60C30CFC3601E77BA276BD8071D9BC171A3DF9A11C9D227D3F4527`; `T018-concurrency.mjs` SHA-256 `88B8B06B684147EC905CAC4081909B080705DAAC89C841D28B9C1AC1EA30A976`.
- Primera corrida concurrente del helper obtuvo el estado comprometido, pero falló al validar el marcador local; la lectura de recuperación encontró una sola fila y se limpió exacta. Ajustado el conteo de campos, la verificación repetida terminó `T018_CONCURRENCY=PASS`, dos respuestas COMMITTED, mismo RoleId, exactamente una fila y cleanup PASS.
- Los errores de duplicidad en la misma Application y el replay idempotente tienen además cobertura en `003_RoleRegistration_SqlChecks.sql` y en los contract checks T010.

El resultado no prueba carrera concurrente de API; ese subcaso conserva su propio estado según T018/test-plan.
