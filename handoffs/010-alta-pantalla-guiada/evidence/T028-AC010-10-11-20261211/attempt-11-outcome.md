# T028 / AC-010-10/11 — attempt-11

Fecha: 2026-12-11, America/Mexico_City. Método: ejecutor QA establecido `runLocalQaCase`, alias A-CHAT; Chromium `159.0.8154.6`. Viewports configurados: 1440×900 y 390×844. `node --check` y preflight SQL previo: PASS (`MarVirtualDb_Dev`, `marvirtual_dev`).

El endpoint de búsqueda respondió HTTP 200 y devolvió dos elementos. Un elemento coincidió exactamente con nombre/código HINEBA/HINEBA. En ese resultado, `applicationId` estaba presente, su tipo JSON era `string` y no pasó la validación de formato GUID. El valor no se imprimió ni persistió; tampoco se guardaron cuerpos HTTP ni IDs.

Por no existir un selector utilizable, no se seleccionó Aplicación ni se enviaron capturas; Unicode y autoscroll quedaron `NOT_RUN`. Open, Search y Cancel respondieron 200. Se canceló la operación temporal y el postcheck SQL exacto pasó: una operación terminal `CANCELLED`, `ResultScreenId` nulo y cero filas Screen, conversación y mensajes vinculadas. No hubo Confirm ni alta de negocio.

Resultado global: `PARTIAL`. El hallazgo acota la discrepancia a un `applicationId` de tipo texto con formato inválido, pero no determina su causa ni atribuye el resultado a una candidata/binario concreto.

Script de sesión: `run-t028-attempt-11.mjs`, SHA-256 `28832F8796272CECAF1F786B43AEA0B907538753CF6A6F16E80AF078B3F89344`.
Resultado saneado: `attempt-11-selector-unicode-scroll-result.json`, SHA-256 `5590B21ECE519A72D32FFD711EEEBD46BA0CBF217D6155D2DFF1F7386D491B69`.
