# T002 — Preflight SQL y collation de Name

- Fecha/zona: 2026-12-12 · America/Mexico_City.
- Preflight SQL autenticado: PASS. Base efectiva `MarVirtualDb_Dev`; usuario `marvirtual_dev`.
- Consulta de metadatos: columnas `security.Roles.Name` y `Description`; sin filas de negocio.
- `Name`: `SQL_Latin1_General_CP1_CI_AS`, `nvarchar(50)` (100 bytes).
- `Description`: `SQL_Latin1_General_CP1_CI_AS`, `nvarchar(200)` (400 bytes).
- Implicación: comparación no sensible a mayúsculas y sí sensible a acentos según sufijo `CI_AS`; la restricción única por `(ApplicationId, Name)` conserva la autoridad. No se cambia trim, casing ni normalización.
- Vía: `sqlcmd` a `127.0.0.1,11433`, principal `marvirtual_dev`, base `MarVirtualDb_Dev`; contraseña leída en memoria mediante `tools/faro-qa-runner/src/secret-reader.mjs` y `SQLCMDPASSWORD` de proceso. Sin secreto en argumentos, archivos ni evidencia.
- Salida del comando: exit 0. No hubo DML/DDL.
