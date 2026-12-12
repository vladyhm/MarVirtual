# Coordinación T056 — alcance Q-011 y asignación focal

**Fecha/zona:** 2026-12-05 · America/Mexico_City.

Se cotejó el triage final de Tester, el diagnóstico de lectura de Development y `specs/006-portapapeles-visual-chat/clarify.md` (Q-011). La causa de proyección está demostrada: en `ROLE_USER/RIGHT_TO_LEFT`, el encabezado USER genera la referencia seleccionable, pero la ruta de resolución de correo sólo se invoca en `LEFT_TO_RIGHT`. La evidencia prueba que falta la referencia email-only en la respuesta; por sí sola no prueba que el filtro de servidor haya fallado.

**Decisión de alcance:** corregir `DisplayLabel`/`InsertionText` de esa referencia para mostrar e insertar exclusivamente el correo, conservando `Type=USER`, `EntityId` y metadata estructurada, está dentro del SDD aprobado: Q-011 establece expresamente esos requisitos. No cambia el texto visible de la respuesta ni la semántica de filtros. No se requiere decisión adicional del PO.

**Asignación:** Developer inició el trabajo y acusó recepción en Tribu 06. Está contrastando el paquete/source traído contra fix20. El primer análisis reporta que `userEmailByName` existe parcialmente y el controller sólo lo invoca en `ROLE_USER/LEFT_TO_RIGHT`. Debe confirmar esa diferencia con prueba roja, corregir la proyección en `RIGHT_TO_LEFT` y agregar regresión sintética que compruebe dirección, USER type/EntityId, inserción email-only y ausencia de fallback a nombre/username cuando no haya correo. Después ejecutará build y regresiones pertinentes, reportará diff y SHA y sólo continuará a los gates de candidata, preflight y smoke API en Mantarraya DEV. No Enviar si algún gate falla. Tras smoke válido, Tester hará QA focal independiente desde Angular para referencia, selección email-only y click sin envío.

Estado: T056 permanece `PARTIAL`; no hay candidata nueva ni despliegue informado. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`. Caso51 sigue separado y bloqueado por falta de captura de excepción; el PO ya devolvió `SIN_COINCIDENCIAS` para el intervalo histórico y no procede un parche especulativo.

Evidencia base: `evidence/TESTER-Q020-T056-fix20-final-triage-20261205.json` (SHA-256 `D3D5B6496CC6D07CB3A2187C09AAB0FA4FFA091645F38E40259BD0DA6882B620`); API fix20 SHA-256 `7F820D6C8FEE39DAB55E15484F60DCC0AAB8B45CEBCF91747DF6B899C5DC3A3D`.

Snapshot previo: `snapshots/CURRENT_TASK-v148.md` (SHA-256 `D4F4889BE9A9BCF675DC7FC5618A9985EDA09C4EE21F29B174DB4A2485FF5AD6`).
