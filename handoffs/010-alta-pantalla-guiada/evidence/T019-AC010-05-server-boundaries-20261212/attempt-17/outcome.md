# T019 / AC-010-05 — Route200 por UI, attempt-17

Fecha: 2026-12-11 · America/Mexico_City. Runtime identity: `NOT_OBSERVED`.

Preflight SQL oficial PASS (`MarVirtualDb_Dev`, `marvirtual_dev`, exit 0). Baseline exacto PASS: HINEBA activa única; cero Screen/operation para el Code/Route sintéticos y permisos exactos de DELETE disponibles para cleanup propio. `runLocalQaCase` A-CHAT acreditó sesión autenticada, `HISTORY_ALLOWED` y ruta protegida.

Por controles UI reales, Open HTTP200; búsqueda/select de HINEBA HTTP200; Capture de Code sintético HTTP200; Capture de Route ASCII de exactamente 200 caracteres HTTP200. STATUS proyectó PENDING, revisión 4, `currentStep=TITLE_OPTIONAL`, Route de longitud 200 que coincide con la solicitud y ApplicationId correspondiente. El hash SHA-256 de Route fue `73150392ddce806253462791b48341a319a1e435e321039d0743eb56833b5c94`. `/chat` no se invocó. No se capturaron Title/Sort y no se confirmó/guardó.

Cancel único UI HTTP200 devolvió `CANCELLED`, OperationId coincidente y `ResultScreenId` null. Postcheck exacto: `POSTCHECK|1|1|0|0|0|0` — una operación cancelada, cero Screen, RoleScreens, conversación y mensajes. Limpieza del fixture PASS; el archivo temporal privado de correlación fue eliminado. Resultado `PASS_FOCAL_ROUTE200_UI`, no PASS global ni atribuido a una imagen exacta.

Helper `run-route200-ui.mjs` SHA-256 `BD8DE16B513AD1C6408AE928E5D9896856A05CB73FC52AEF9C1DD5383404BDEF`. Resultado saneado `result.json` SHA-256 `AEF87750C1664C9AD54EEAB9E1D47DE129D8642113A451FC862F4E74ECE38450`.
