# T019 / AC-010-05 — intento 01 detenido por correlación/cleanup

Fecha: 2026-12-11 · America/Mexico_City

`node --check` del helper original pasó. En la ejecución autorizada, el preflight SQL DEV terminó `PASS` y el baseline exacto de HINEBA pasó. El flujo llegó a Open: al salir de `runLocalQaCase`, el proceso entró al `finally` condicionado por correladores completos y snapshot presentes. El navegador ya estaba cerrado; el intento de `cancel` a través del servicio Angular falló con `Target page, context or browser has been closed` antes de enviar la solicitud. No hay evidencia de respuesta de Cancel ni de postcheck.

No se guardó `result.json`: la excepción no controlada en el `finally` abortó el proceso. Se revisaron los únicos artefactos del intento (`run-boundary-captures.mjs` y el directorio `attempt-01`) y el stdout/stderr devuelto por esa misma ejecución. El directorio no contenía recibo, stdout no contenía GUIDs y el helper original solo proyectaba fragmentos en memoria y escribía el recibo al final. No se encontró correlación completa local recuperable. No se hizo otra consulta SQL, búsqueda por Code/Route/ventana, Cancel por aproximación ni Open nuevo.

Estado: `BLOCKED_AFTER_OPEN_CLEANUP_UNKNOWN`. Los cuatro bordes server-side quedan `NOT_RUN`; no se puede afirmar si la corrida llegó a selector/Capture ni cuál fue el último paso. El estado persistido y cleanup de la operación temporal no están verificados. Detener nuevas operaciones hasta resolver la correlación de este Open por una vía exacta autorizada.

Corrección local preventiva (sin ejecutar una segunda corrida): helper ajustado para escribir recibos incrementales, guardar correladores completos solo en un archivo local temporal fuera del repositorio y cancelar/postchequear dentro del callback antes de que `runLocalQaCase` cierre la página. `node --check` del helper actualizado pasó. Esta corrección no recupera los IDs perdidos del intento 01 ni acredita cleanup.

No se puede determinar si hubo solicitudes Capture antes del fallo. El helper no contiene una llamada a Confirm y no se ejecutó ninguna confirmación. No hay pruebas de borde con resultado verificable; no se modificó API, SQL, runner ni datos de Aplicaciones.
