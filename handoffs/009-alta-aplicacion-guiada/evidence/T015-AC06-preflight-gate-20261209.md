# T015 AC-009-06 — gate previo de preflight

Fecha/zona: 2026-12-09 · America/Mexico_City.

**Estado:** `BLOCKED_BEFORE_SQL_READ_OR_SESSION`. El preflight Web oficial terminó `FORM_HTTP=200 FORM_VISIBLE=true`. Antes de leer SQL, abrir sesión A-CHAT o iniciar una temporal, se solicitó el preflight SQL actual mediante el helper focal `t016-http-fixture.mjs`. Auto-review rechazó la ejecución: «El comando ejecuta el entrypoint T016 sin un modo explícito de solo preflight; no puede garantizarse que no invoque setup/mutaciones SQL, y contradice el alcance AC-009-06 que excluye T016. Do not bypass this rejection through a workaround or indirect execution.»

El comando no se ejecutó; no hubo SELECT, SECRET leído, HTTP de negocio, Open, Capture, Confirm/Guardar, Cancel, fixture ni mutación. No hay limpieza pendiente. No se buscó otra vía después del rechazo.

## Método/cleanup revisados antes del gate

`T001-capture-application-instrumented.mjs` importa `runLocalQaCase`, exige sesión A-CHAT con historial, recoge el conversationId de la única apertura y cancela mediante UI; su fallback usa el conversationId exacto. Espera `CANCELLED_AND_DELETED` y confirma cierre del panel/chat. Ese script ya está ejecutado y su creación idempotente fija no se reciclaría; AC-06 requeriría un archivo de caso separado, sin modificar el runner compartido. El reset SQL T033 revisado elimina una Application de catálogo y no sirve para cancelar conversación; no se invocó.

No se obtuvo lectura de baseline `Code=HINEBA`; por ello no se abrió flujo, no se pulsó Confirm y AC-009-06 no tiene resultado funcional. Condición para reanudar: un preflight SQL independiente cuyo comando demuestre explícitamente solo lectura/identidad de destino o un helper preflight de solo lectura previamente aprobado, seguido del conteo saneado HINEBA=1 y Name sintético=0.
