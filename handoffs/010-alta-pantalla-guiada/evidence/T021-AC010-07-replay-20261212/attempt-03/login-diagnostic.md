# Diagnóstico local del gate A-CHAT en attempt-03 (2026-12-12 UTC)

La implementación oficial `openDevQaSession` marca `PROTECTED_ROUTE_NOT_REACHED` cuando el login fue 2xx, pero tras `networkidle` la ruta permanece `/login` y el evento de historial no tiene status exitoso (`tools/faro-qa-runner/src/login-dev.mjs:564-572`). El recibo `attempt-03/result.json` guardó `login=200`, `routePath=/login`, `authorization=PROTECTED_ROUTE_NOT_REACHED`, pero omitió el evento de historial y la etapa interna; no permite identificar la causa del desvío. El control no alcanzó Open.

Sin tocar runner ni iniciar un flujo, ejecuté una vez el CLI oficial `login --alias A-CHAT`, rutina autorizada. Resultado: etapa `login-completed`, formulario 200, login 200, my-screens 200, historial 200, ruta `/administracion-accesos`, `AUTHENTICATED/HISTORY_ALLOWED`; cleanup normal context-clear 204, logout 200 y navegador cerrado. Esto confirma que el mecanismo oficial y la identidad QA funcionaron en esa invocación posterior; no determina por qué el intento 03 quedó en `/login`. La causa temporal exacta permanece indeterminada.

Recomendación interna: no cambiar el runner ni reabrir datos. Si T021 se retoma en una autorización de prueba posterior, usar solo el login A-CHAT oficial como gate; continuar únicamente si entrega `HISTORY_ALLOWED` y ruta protegida, y si no, detener antes de Open y conservar etapa/status. No se hizo otro flujo ni endpoint de Screens.

Evidencia del login rutinario: `handoffs/010-alta-pantalla-guiada/evidence/qa-login/login-2026-12-12T02-45-24-275Z/result.json`.
