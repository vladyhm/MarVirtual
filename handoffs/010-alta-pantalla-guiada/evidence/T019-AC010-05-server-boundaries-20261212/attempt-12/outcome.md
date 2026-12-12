# T019 / AC-010-05 — Route199 ASCII control, attempt-12

- Preflight SQL oficial: `SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0`.
- Baseline exacto: una HINEBA activa; cero Screen/operación previas para Code/Route del intento; permisos exactos de cleanup disponibles.
- Sesión A-CHAT: login 200, `HISTORY_ALLOWED`, `/administracion-accesos`.
- Code80 sintético, como precondición, fue aceptado HTTP 200 y llevó a ROUTE.
- Route: exactamente 199 caracteres ASCII (`/` + 198 `r`), SHA-256 `70616ae9a6f2a2b3d5fabdc01caef22d4024fa52570a3caca8c8adc7d72cdf2d`. Captura por servicio Angular devolvió HTTP400 `INVALID_REQUEST`, `field=null`. STATUS HTTP200 conservó PENDING/revision3/currentStep ROUTE y Code80; Route ausente.
- Sin Confirm y sin llamada a `/chat`.
- Cancel HTTP200/CANCELLED, OperationId correlacionado, ResultScreenId null. Postcheck exacto `POSTCHECK|1|1|0|0|0|0` PASS; correlación privada eliminada.
- Resultado `FAIL_FOCAL_ROUTE199_RUNTIME`, cleanup PASS; runtime image identity `NOT_OBSERVED`. El resultado sugiere rechazo no exclusivo del límite 200, pero no identifica causa ni autoriza atribución a una imagen.

## Hashes

- `preflight-result.json`: `6A2D0F133DCF30576BF42AEF95E789EC1A8ABB8239C7FA5693AB1EA151402B84`.
- `run-route199.mjs`: `DBC683AC93D84FF85FE581024AED053A2E882651334902A2F7E0354459784F02`.
- `result.json`: `BF379895192AB3B4CB7814F4ADD1765A8DA9F6D34B2E98152E2F078ED6A69E04`.
