# T032 / T019 — despliegue DEV y retest de Code vacío

Fecha observada: 2026-12-12 UTC. Solo `mantarraya-dev`; no producción.

## Paquete y runbook

Antes de `Preparar`, el SHA-256 del tar fue `910B7244D0BBDC17B6A889441A2DB4B45A28B22B1493F5AF6702D3A894EFCA8A`; se mantuvo idéntico antes/después de `Enviar`.

- `Preparar`: el runbook terminó su build Docker, generó el tag `mantarraya-dev:rel-910b7244d0bbdc17b6a889441a2db4b45a28b22b1493f5af6702d3a894efca8a` y reportó imagen preparada sin cambiar API activa. El comando contenedor devolvió exit 1 por una verificación PowerShell posterior que consultó `$LASTEXITCODE` (nulo tras invocar el `.ps1`); no se repitió. La salida del runbook mostró explícitamente `Imagen preparada, API sin cambios`.
- Manifest list de Preparar: `sha256:6603532a83bd6c3498aa75b4b98b3e8125660bd0d814134e93d2b2d3cc7deb37`.
- `Enviar`: exit 0, el runbook recreó `mantarraya-dev` y reportó despliegue validado por Swagger. Hubo `curl: (52) Empty reply from server` transitorio durante el reinicio, seguido por validación final exit 0.
- Manifest list de Enviar: `sha256:75f72fc14900975edfe1d81e66a64c2f29005f88eec1f2490ea6d6a56017cf1d`, distinto al de Preparar. `Estado` posterior exit 0: Swagger responde.

Los recibos confirman publicación del tar/tag exacto y disponibilidad del servicio; los manifests distintos impiden afirmar identidad binaria exacta a partir de estos recibos. La funcionalidad siguiente se informa como observada en DEV, sin atribuir PASS a un digest de imagen concreto.

## Retest T019 / AC-010-05

Preflight SQL y baseline exacto PASS; A-CHAT autenticado (`HISTORY_ALLOWED`). Open, búsqueda/select HINEBA y Cancel respondieron HTTP 200. Una única captura con CODE vacío recibió HTTP 400 `FIELD_REQUIRED`, `field="code"`, mensaje exacto «El código es obligatorio.». El error es accionable; se conservaron la Aplicación seleccionada, el paso CODE y Código Pendiente. `/chat`=0; no hubo Confirm ni Guardar.

Cancel se envió una vez, con estado CANCELLED, OperationId coincidente y ResultScreenId nulo. Postcheck exacto `POSTCHECK|1|1|0|0|0|0|0`: operación CANCELLED única y cero Screen, RoleScreens, conversación o mensajes del fixture. Resultado `PASS_FOCAL_ACTIONABLE_SERVER_ERROR`, observado en DEV; no es QA independiente ni atribución a imagen/digest exacto.

Hashes SHA-256:

- Paquete: `910B7244D0BBDC17B6A889441A2DB4B45A28B22B1493F5AF6702D3A894EFCA8A`
- Retest helper: `F82A2E29C733BB2D74FCDA3A1EA85DAA8CB965FE5250E20AF1FE48A0E94C65E7`
- Retest resultado saneado: `585BE9AAAA2070F74D915A891203FD6A8365C3DC5E545007EF8C1F582141A113`

