# T019 / AC-010-05 — intento Route200 ASCII simple

- Inicio: 2026-12-11, zona America/Mexico_City.
- Fixture planeado: Route de 200 caracteres ASCII, formada por `/` y 199 letras `r`; SHA-256 `73150392ddce806253462791b48341a319a1e435e321039d0743eb56833b5c94`.
- El helper pasó `node --check`.
- La ejecución terminó en `SETUP`, con `preflight=NOT_RUN` y `baseline=NOT_RUN`; el wrapper conservó `UNCLASSIFIED_FAILURE` y no guardó el error subyacente. No se inició sesión QA, no hubo Open, Capture, Cancel ni consulta de negocio, y no se ejecutó postcheck porque no se creó operación.
- Estado: bloqueado antes del flujo. No se infiere causa de la falla ni se repite el intento.
- Runtime identity: `NOT_OBSERVED`.

## Diagnóstico local posterior

La comprobación estática acota la excepción a la espera del subproceso de preflight SQL: el guard de longitud/ASCII pasó según los metadatos del recibo, el archivo temporal de correlación no existía y la excepción ocurrió antes de que `preflight()` asignara su salida; por ello `baseline()` no se llamó. El wrapper usa `execFileAsync` y el `catch` externo conserva solo `UNCLASSIFIED_FAILURE`, descartando `stderr`. El preflight hijo está implementado para emitir únicamente `SQL_PREFLIGHT=FAIL CODE=<categoría>` en stderr al fallar, pero esa línea no fue capturada en la evidencia del intento. El motivo exacto (código de categoría) queda indeterminado; no se hizo retry ni conexión adicional.

## Artefactos

- `run-route200-simple.mjs` SHA-256: `7e6e7da4472036ee856de2c82c4f780997522521ebb8d2e8397a320a81bf1128`.
- `result.json` SHA-256: `EDB215C98BBA0207B3F104DC1C2DB5813BDFC4A5B406D48A0340C7737BC87E75`.
- Script de preflight consultado localmente: `handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210/sql-preflight.mjs`.
- El preflight oficial posterior pasó y habilitó un intento separado; resultado documentado en `../attempt-10/outcome.md`.
