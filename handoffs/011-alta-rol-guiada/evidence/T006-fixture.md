# T006 — Fixture sintético preparado

- Fecha/zona: 2026-12-12 · America/Mexico_City.
- Preflight SQL incluido en la consulta: PASS; `MarVirtualDb_Dev` / `marvirtual_dev`.
- Aplicación elegida: `Name=11`, `Code=1111`, `ApplicationId=A22F433E-F36B-1410-89C6-007ABD9C3A9B`, `IsActive=1`. Es una Application existente; no se modificó.
- `Name` sintético reservado: `SPEC011QA_ROLE_20261212172931_B6F6A2`; no existía en la Application. Description omitida/NULL.
- Baseline para esta Application: Roles=0; RoleScreens=0; UserRoles=0; ApplicationUsers=0.
- No se insertó, actualizó ni eliminó ninguna fila. Solo lectura de la Application elegida, disponibilidad del Name y conteos agregados.
- Los dos intentos previos fallidos fueron sustituidos por una consulta T-SQL simplificada sin `FOR JSON`, con salida tabulada capturada. Esta tercera lectura terminó exit 0 y completó T006; no hubo una tercera escritura ni mutación.
- Cleanup previsto después de AC-011-01: guardar el `RoleId` devuelto, verificar que no tenga vínculos y eliminar solo el Role creado por este fixture; después confirmar ausencia exacta. No hay cleanup pendiente antes de la prueba.
