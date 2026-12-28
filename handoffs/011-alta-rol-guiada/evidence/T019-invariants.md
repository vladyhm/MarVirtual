# T019 — respuesta perdida, estado correlacionado e invariantes

**Fecha/zona:** 2026-12-12 · America/Mexico_City  
**Resultado Development:** `PASS_FOCAL_DEV` para confirmación incierta y recuperación por la misma operación.

- Preflight SQL DEV: el nombre de fixture estaba libre y la Application existente seguía activa. Un preflight inicial incluyó una condición global de baseline que falló sin Msg; se cambió a un preflight de señal acotada (Application activa + unicidad exacta) y terminó `SQLCMD_EXIT=0`. No hubo escritura por el preflight fallido.
- A-CHAT login 200; candidato API SHA-256 `1020A11528F0B41D9570D1E0AEC93125A625D6160969D4D5AB9E2C6169B1E93D`.
- El runner dejó que el servidor completara `confirm` (upstream HTTP 200) y abortó la entrega al navegador. La interfaz mostró el botón de verificación y consultó `status` (HTTP 200) de la misma OperationId.
- Evidencia local correlacionó en memoria el OperationId de la confirmación con el body del status; coincidieron. Confirm se envió una sola vez; no hubo POST duplicado.
- El status recuperado devolvió RoleId identity 1070. La lectura read-only mostró la operación `COMMITTED`, paso `DONE` y un solo Role con el nombre y ApplicationId sintéticos.
- Ninguna asignación fue creada; cleanup verificó ausencia de RoleScreens y UserRoles para ese Role, identidad exacta del Role/operación/actor y borró solo ese par dentro de transacción. Postcheck confirmó ausencia y Application activa.
- Runner: context-clear 204, logout 200, Chromium cerrado. Screenshot `T019-response-loss.png` conserva la respuesta visual después de recuperación.

## Artefactos y SHA-256

- `T019-response-loss.json`: `C4734C504A323F7576478A2D3FFE279E98D32A588A917DFCC2BE8AA75EA878D8`.
- `T019-response-loss.png`: `1FB2D813F2638DE758CB84A0CAA1E5CE657C715D332D727DF0171E0986273A93`.
- `T019-state-recovery.json`: `349D83C738FB636AD1DACC63A26D019B23C78F463687159EA5401FCEE7A553CF`.
- `T019-cleanup.sql`: `EDEDA493D58129EE5FB6FF5C5D1C902D9CBE0AAEE168EDCFF8674595D4F3F01C`, exit 0.
- `T019-postcheck.sql`: `C0D5967C12FC3E91E33516F58FB42CDB82172141DF722D915AB4B043F274A6E9`, exit 0.

Los identificadores completos de operación permanecen en evidencia local restringida; no se publican en el reporte de chat.
