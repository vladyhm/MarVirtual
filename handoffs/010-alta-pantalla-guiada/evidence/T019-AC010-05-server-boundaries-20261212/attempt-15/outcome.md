# T019 / AC-010-05 — Title/Sort con ruta T014, attempt-15

- Preflight SQL oficial y baseline exacto PASS; una HINEBA activa y cleanup exacto disponible.
- A-CHAT login 200, `HISTORY_ALLOWED`, `/administracion-accesos`.
- Open, selector, selección y Code38 respondieron HTTP200.
- Se usó una ruta sintética de 51 caracteres con el patrón previamente aceptado en T014: `/__qa/spec010/t014/<GUID>`. La captura Route recibió HTTP400 `INVALID_REQUEST`, `field=null`, mensaje genérico. STATUS HTTP200 mantuvo PENDING/revision3/currentStep ROUTE, Code presente y Route ausente.
- Title121/120 y SortOrder inválido/entero quedaron NOT_RUN; el flujo no llegó a esos pasos. Sin Confirm ni `/chat`.
- Cancel HTTP200/CANCELLED con OperationId coincidente y ResultScreenId null. Postcheck exacto `POSTCHECK|1|1|0|0|0|0` PASS; archivo privado de correlación eliminado.
- Estado `BLOCKED_TITLE_SORT_ROUTE_SETUP`, cleanup PASS; runtime image identity `NOT_OBSERVED`.

## Hashes

- `preflight-result.json`: `D38AC6E1393A0300042724D59B23FC73ED9BB93682AF9ED613F40960DBDF2EB3`.
- `run-title-sort-t014-route.mjs`: `F2238F581E378D2ECEB0677D40D71FC1358E05FE7C05277E5DB19628231FA7C8`.
- `result.json`: `34990B22FE57AC2A32B4AF71AF7F62240BE2976FD9537F26CE7E6B98686C7D26`.
