# Tester — SPEC 017

**Fecha** 2026-12-28 · America/Mexico_City  
**Entorno** Faro Angular local, Mantarraya DEV y SQL DEV de la Mac.  
**Candidata API** SHA256 fe70517e18313ff8ae62348f9db6cbde1d4c69738ac95d16bf84d451f5cc6d59.

| Caso | Dictamen | Evidencia y límites |
|---|---|---|
| TP-017-01 | PASS focal | qa-e2e.json, qa-diagram.json y qa-visual.json verifican apertura y geometría en 1280 y 390. Las ocho combinaciones de precarga se cubren en las pruebas unitarias del flujo. La matriz completa no se repitió en navegador. |
| TP-017-02 | PASS focal | qa-selection.json verifica búsqueda inexistente y edición de compañía con limpieza de dependientes. qa-ambiguity.json acredita dos usuarios sintéticos homónimos y selección explícita. |
| TP-017-03 | PASS focal | qa-regression.json acredita revisión y cancelación sin solicitud de guardado. Fixture propio retirado. |
| TP-017-04 | PASS | qa-e2e.json, CREATED 201, postcheck por PK una fila activa y limpieza exacta. |
| TP-017-05 | PASS | qa-e2e.json y qa-concurrent.ps1: cuatro solicitudes simultáneas, una creación y tres vínculos existentes, una fila. Limpieza verificada. |
| TP-017-06 | PASS focal | qa-states.ps1: estado inactivo conservado en STATUS y SAVE dentro de transacción exterior revertida. |
| TP-017-07 | PASS focal | qa-eligibility.ps1 rechaza usuario bloqueado; qa-base-eligibility.json rechaza membresía inactiva. qa-inactive-entities.json rechaza compañía y aplicación inactivas y combinación cruzada. Sin residuos. |
| TP-017-08 | PASS | qa-permissions.json acredita login autenticado y 403 en cinco rutas. qa-unauthenticated.json acredita 401 sin sesión en las cinco. |
| TP-017-09 | PASS focal | qa-rollback.json acredita timeout SQL durante validación. qa-transaction-after-insert.json acredita fallo después de INSERT en transacción exterior y cero filas al revertir. qa-response-loss.json simula pérdida de respuesta después del commit, recupera ACTIVE sin segundo guardado y confirma una fila antes de limpieza. |
| TP-017-10 | PASS focal | qa-visual.json y qa-diagram.json acreditan estilo inicial, geometría y cancelación en escritorio y móvil. qa-service-failure.json verifica foco por teclado y danger. qa-alerts.json mide info, success y warning. |
| TP-017-11 | PASS focal | qa-existing-links.json acredita búsqueda, selección y cancelación en los tres ligues existentes sin escrituras. qa-service-failure.json comprueba fallo de búsqueda del nuevo flujo. No se repitieron guardados de los ligues anteriores. |

Los registros sintéticos propios se retiraron tras verificar el estado. Los casos focales se limitan a la evidencia indicada. La matriz conserva la limitación de precarga en navegador. Coordinator concilia el dictamen y el PO decide el cierre.
