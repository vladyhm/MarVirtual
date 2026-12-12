# T019 / AC-010-05 — lectura SQL acotada fallida, attempt-14

- Preflight SQL oficial fresco: `SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0`.
- Se intentó una única consulta de solo lectura limitada a `OBJECT_DEFINITION(MARVIRTUAL.ScreenRegistration_Capture)` y metadatos de tipo/longitud/nullability de `MARVIRTUAL.ScreenRegistrationOperations.Route` y `security.Screens.Route`.
- El proceso terminó exit 1 con `READOUT_FAIL category=UNCLASSIFIED`. No se generó `readout.json`; no hay body, hash ni metadatos persistidos. La evidencia no permite distinguir si falló sqlcmd, la lectura de secreto, el parseo o la extracción local. No se lee ningún otro objeto y no se repite la consulta.
- Sin escritura SQL ni cambios al esquema/SP. El diagnóstico sobre causa del rechazo de Route permanece indeterminado.

## Hashes

- Helper de lectura: `read-capture-and-route-metadata.mjs`, SHA-256 `6066F4731E9CBEA07F88EC3D612676EAF5001976BEFAFA6E31098E41DAE9F58C`.
