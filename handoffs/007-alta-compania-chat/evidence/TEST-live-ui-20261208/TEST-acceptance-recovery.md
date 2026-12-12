# TEST-007-LIVE-002 — alta real, replay y UX de recuperación

**Fecha/zona:** 2026-12-08T00:43–00:46-06:00, America/Mexico_City. **Productor:** Tester raíz para IAB; los tres probes API son ejecución independiente de Tester `tester_spec007_provider`, enlazada con autoría propia. Versiones/fixture/preflight de TEST-capture-validation-cancel.md conservados. No nueva autenticación UI, Google ni producción.

## Angular real y servidor DEV751

Sobre operación e3ae7c27-1c74-447b-b6f0-7244308febfc, READY4 original, los probes propios de Tester API rechazaron Stale2 con409 SUMMARY_STALE y extras `entityType:APPLICATION`/arrays de asignaciones con400 INVALID_REQUEST. Ambos conservaron candidata0 y huellas de ocho tablas; informe fuente `../TEST-owned-api-20261208.md`. Root UI no actuó durante esas ventanas.

Tras recibir exclusividad, Tester raíz observó READY4 exacto y ejecutó doble clic real sobre Aceptar mediante locator documentado IAB. AX mostró ambos botones disabled y «Guardando compañía…». Después apareció exactamente:

> Compañía SPEC007 3963e2883a364d54af3afc176879ec39 New company (S007_3963e2883a364d54af3afc176879ec39_NEW) registrada. No se asignaron aplicaciones ni accesos.

Resumen activo0. Verificador propio `verify-after-double-click.json` PASS/ExpectedNewCompanyCount1/FlowOwnershipCheckedtrue; identidad del registro y valores del manifiesto, control y vínculos comprobados. No se afirma número de requests desde IAB porque ese contador no está instrumentado en DEV. El dato verificable es doble clic UI/estado busy y una sola fila.

Tester API recibió una ventana nueva después de Verify1: login200, confirmar misma operación/revisión200 con replayedtrue/mismo resultado, rechazo tardío409 ALREADY_COMMITTED y logout200. Candidata1, vínculos0 y huellas intactas. No se presenta ese replay secuencial como prueba de pérdida de respuesta. Root no actuó en esa ventana.

**Dictamen:** AC05 conjunto PASS (UI previa y rechazo API real); AC11 PASS (edición/nueva revisión Angular y Stale409 real); AC13 PASS (una fila exacta activa, sin asignaciones); AC15 PASS (doble clic real/busy/una fila más simultaneidad E-ISO ya acreditada); AC23 PASS (estado de éxito real, rechazo tardío409 sin falsa cancelación). AC20 mantiene otros subcasos pendientes; payloads prohibidos DEV y huellas están acreditados. No cambia Google/T003.

## UX aislada r8 del mismo IAB

Pestaña5,4220, escenarios explícitos; fuente r8 congelada y hashes de TEST-007-UI-003. En ambos: «+», Enviar, `Código: QA007 | Nombre: Compañía sintética de QA`, Enviar, Aceptar. Son respuestas inyectadas en memoria; sin API/SQL/SECRET.

| Escenario | Observación propia | Resultado |
|---|---|---|
| save-error | confirm1/status1/writes0; resumen READY y botones restaurados; éxito0, alerts0. Solo repite «Revisa el resumen de compañía sintética.» | FAIL de explicación del fallo: no informa motivo seguro, aunque no muestra éxito ni escribe. UI-007-002 asignado a Developer |
| lost-response | confirm1/status1/writes1; éxito exacto después de reconciliar estado, resumen0 | PASS UX aislada: recupera COMMITTED y no duplica escritura mock. No sustituye la pérdida de respuesta integrada DEV exigida por AC16 |

**Búsqueda de compañía real pendiente:** en751, después de la creación sin vínculos, `busca la compañía S007_3963e2883a364d54af3afc176879ec39_NEW` devolvió «¿Qué consulta de accesos quieres realizar?». No se infiere HTTP/intención/Foundry de ese texto. No satisface todavía el criterio del PO de localizar por código; QUERY-007-002 se entrega a diagnóstico de interpretación/catálogo antes de limpiar el fixture. No se cambia login ni permisos por ese hallazgo.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Explicar fallo de guardado | Developer frontend | UI-007-002 reproducido | Conservar aviso seguro al reconciliar READY y entregar candidata focal/retest |
| Buscar compañía por código | Developer backend / Tester | QUERY-007-002 abierto en751 | Identificar formulación/contrato y corregir si procede; repetir en Angular |
| Completar fixture y limpiar | Tester raíz | Una candidata y siete semillas propias | Conservar exclusividad, terminar casos disponibles y Reset exacto |
| Conciliar cobertura | Coordinator | Quince AC satisfechos por capa, sin24PASS | Mantener faltantes y evidencia por productor |
