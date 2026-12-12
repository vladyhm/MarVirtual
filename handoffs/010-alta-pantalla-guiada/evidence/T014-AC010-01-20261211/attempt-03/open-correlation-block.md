# T014 / AC-010-01 — Open 200 sin correlación preservada

Fecha: 2026-12-11 · America/Mexico_City.

El preflight SQL estándar pasó (`MarVirtualDb_Dev`, `marvirtual_dev`, exit 0). Baseline de solo lectura PASS: HINEBA activa única; Screen=0, RoleScreens=0 y operación coincidente=0 para el fixture sintético aprobado `QA010_BDACFC9B03D64A38BEB35E36D1B2FCCE`, ruta `/__qa/spec010/t014/bdacfc9b03d64a38beb35e36d1b2fcce`, título `Pantalla Ñandú T014`, SortOrder 73.

`runLocalQaCase` autenticó A-CHAT (login HTTP 200; Chromium 159.0.8154.6). Se envió un único Open y la respuesta fue HTTP 200. El helper detectó `OPEN_UNVERIFIABLE_200` antes de extraer y guardar los correladores: compara `pathname.toLowerCase()` con una ruta esperada que conserva mayúsculas. Por ello no están disponibles los GUID completos del request/response. El runner cerró su sesión; el intento no llegó a selector, Capture, Review, Confirm, Cancel ni postcheck. No se hizo escritura SQL, ni se repitió Open. No se puede afirmar el estado actual de la operación ni resolver cleanup con la evidencia conservada.

Estado: `PARTIAL / BLOCKED_OPEN_CORRELATION`. La imagen/tag activo no se observó; el HTTP 200 no atribuye identidad binaria. No se inició Confirm ni se solicitó otra escritura. Se requiere autorización separada para recuperar correladores de esta operación concreta y, si hay coincidencia única, cancelar/verificar cleanup; no se ejecutó esa lectura dentro de este intento.

Helper ejecutado `run-t014-e2e-attempt-03.mjs`, SHA-256 `1A8FF10241EE4CC258374BDF3C1F5305905009AFE4E6E7EE13B6B3085A33E3FE`.
Recibo saneado `result.json`, SHA-256 `07837B8A2FF85435C2D9039FE3F3D4FDFBC2FB2EF933216E7900E782DA5B64AF`.
