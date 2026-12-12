# SPEC010 — conciliación T022-07 y subcasos offline restantes

**Fecha:** 2026-12-12 · America/Mexico_City  
**Alcance:** inspección local de recibos y cotejo con la cobertura ya registrada. Sin SQL/API, navegador, sesión, nueva operación, captura, Cancel ni repetición de pruebas.

## T022 / attempt-07

El recibo `restore-observation-07/result.json` conserva `POSTCHECK_FAILED` y `postcheck=NOT_RUN`, pero no conserva etapa, código de SQLCMD ni mensaje diagnóstico. Los correladores de operación, solicitud, conversación y vista están truncados con elipsis. El helper no dejó sus valores completos en los artefactos; por tanto no hay correladores completos recuperables localmente. Con esos archivos no se puede determinar por qué falló el postcheck ni verificar cleanup persistido. No se infiere que la operación siga pendiente ni que haya sido limpiada. No se hizo otra consulta.

La parte visual del attempt-07 sí queda conciliada como `PASS_FOCAL`: `pageActive=true`, resultado `CANCELLED`, panel cerrado, composer visible/habilitado y transcript previo restaurado con marcador único y hash idéntico. Esto no cambia el resultado SQL `NOT_RUN/POSTCHECK_FAILED` ni el estado global parcial de T022. El test de componente T020 ya cubría la restauración con mocks; no se repitió.

## Revisión de subcasos locales pendientes

- **T019 / AC-010-05:** Code vacío/blanco ya tiene cobertura contractual local para el modelo y guard de UI focal. El envío server-side de Code vacío continúa `NOT_RUN`: el UI impide Capture y no existe un método documentado para eludir ese guard. No se añadió harness ni se repitió la suite.
- **T023:** autorización/alcance se cotejó estáticamente en T017/T018 y la policy de fuente está documentada. Comportamiento del endpoint/API y alcance efectivo requieren integración runtime; no hay un subcaso offline convencional adicional que valide eso.
- **T024:** el flow Angular ya tiene test focal de `409 CODE_ALREADY_EXISTS` que conserva propuesta/revisión. Constraint SQL y duplicado en la misma Aplicación frente a otra Aplicación son criterios de integración con API/DB, no se validan con ese mock. No se repitió el spec.

No queda otro subcaso local independiente listo sin duplicar cobertura existente o inventar una forma de integración. Los siguientes huecos de estos criterios requieren sesión/API/SQL y fixture conforme al plan; esta revisión no los inició.

## Evidencia consultada

- `restore-observation-07/outcome.md` SHA-256 `896B741985A75ECEAD2CF7BC83BE26FCC724B5234846CFA8F282E248DDD995E4`
- `restore-observation-07/result.json` SHA-256 `B020B660AB3FCB572671E71528D8624215B67F6F255084C0C80C1B171EB97E50`
- Captura REVIEW `before-cancel-review-1440x900.png` SHA-256 `19ED294092BFE4C4403805F91DCF26AA8DA215B34139961B4F77819BBC0E6D69`
- Captura de chat restaurado `after-cancel-chat-1440x900.png` SHA-256 `5F824998FDCB85AC283F97EA994F14657ED4139EE783192DAAC212AA9AD2F9D8`
- T019 contrato Code vacío: `contract-empty-code-tests.md` SHA-256 `6A0BCB7875AACD596C62C98FC030939587016377DE6DF8E50964933CE67B0CD9`
- T023/T024 cobertura local: `T023-T024-local-coverage-20261211.md` SHA-256 `BAC177F24680A6AE3573EF0D60D99CDFA9E4037D921982401F80F39479787061`
- T020 restauración de componente: `T020-page-cancel-restore-test-20261211.md` SHA-256 `0F1B005C06CD04468AC52FDEECF3C6A2884FD2436638EEEB5475F1F887AFD595`

No se ejecutaron pruebas en esta conciliación.
