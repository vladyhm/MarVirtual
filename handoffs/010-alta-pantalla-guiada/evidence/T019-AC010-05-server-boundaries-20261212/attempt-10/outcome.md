# T019 / AC-010-05 — Route200 ASCII simple, attempt-10

- Preflight SQL oficial: `SQL_PREFLIGHT=PASS DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0`.
- Baseline exacto: una HINEBA activa; cero Screen y operación previa para el Code/Route nuevos; permisos exactos de cleanup disponibles.
- Sesión: A-CHAT login 200, `HISTORY_ALLOWED`, ruta `/administracion-accesos`.
- Code80 sintético como precondición: longitud 80; captura HTTP 200 y paso ROUTE.
- Route: exactamente 200 caracteres ASCII (`/` + 199 `r`), SHA-256 `73150392ddce806253462791b48341a319a1e435e321039d0743eb56833b5c94`. La captura por servicio Angular devolvió HTTP 400, `INVALID_REQUEST`, `field=null`; respuesta genérica. STATUS HTTP 200 conservó PENDING/revision 3/currentStep ROUTE y Code80; Route seguía ausente.
- No hubo Confirm ni llamada a `/chat`.
- Cancel único: HTTP 200/CANCELLED, OperationId correlacionado y ResultScreenId null. Postcheck exacto `POSTCHECK|1|1|0|0|0|0`: operación cancelada presente, cero Screen, RoleScreens, conversaciones y mensajes. Archivo privado de correlación ausente después del cleanup.
- Estado: `FAIL_FOCAL_ROUTE200_SIMPLE_RUNTIME`, cleanup PASS. La imagen activa no fue identificada; no se atribuye el resultado al paquete fuente. El código local revisado permite Route no vacía de longitud ≤200; este retest no revela una corrección local demostrable.

## Hashes

- `preflight-result.json`: `F5484920DAF7268D4CC062D514D493909103C0CB522E1216D0F93DB3B56E05CF`.
- `run-route200-simple.mjs`: `6290CFE36CAAA3BDF65F1FED30BD3372EC5072CEFC9C19DFD28B9821613A0BED`.
- `result.json`: `1DCEA7F94F4F3CE3D9BB32FEBA041841B6EB6DB1A75BD161C5810C42B6905B72`.
