# T022 attempt-07 — postcheck read-only acotado

Fecha local: 2026-12-11 · America/Mexico_City. La lectura se limitó a A-CHAT, Application `HINEBA`, los fragmentos saneados de los cuatro correladores presentes en `result.json` y la ventana UTC 2026-12-12 01:05:08–01:09:08. Preflight SQL PASS. Se ejecutó una sola consulta agregada; no hubo API ni escrituras.

## Resultado y conciliación con DDL/contrato

- Actor: 1; Aplicación HINEBA: 1; coincidencia exacta: 1.
- Estado persistido observado: `CANCELLED/REVIEW/NULL` (Status/CurrentStep/ResultScreenId).
- El DDL local de T006 define `CurrentStep varchar(24) NOT NULL` (línea 37). El SP draft de Cancel actualiza Status, pero deja `CurrentStep` intacto; su SELECT de respuesta omite esa columna (líneas 302–322). El repositorio no la rellena desde la request (`ScreenRegistrationRepository.cs:71–84`); el DTO la permite nullable (`ScreenRegistrationContracts.cs:59–62`) y el controller usa el valor retornado para la proyección HTTP (`RagMarVirtualScreenRegistrationController.cs:127–162`). Así, la fila conserva `REVIEW` y el snapshot terminal puede proyectar `currentStep=null`. El resultado observado es compatible con ese contrato; el requisito de cancelación no exige poner NULL en la columna persistida.
- El assert previo que exigía simultáneamente `CurrentStep IS NULL` en SQL fue demasiado estricto y no corresponde al DDL aprobado. Los estados/postcheck válidos de esta evidencia son una operación exacta `CANCELLED`, `ResultScreenId IS NULL`, cero Screen/RoleScreen, conversación y mensajes. El contador `cancelledCurrentStepNullResultNullCount=0` se conserva en el recibo crudo como resultado de ese predicado excesivo, no como fallo de cleanup.
- Screen con Code+Route de la operación: 0; RoleScreen correlacionado: 0; conversación: 0; mensajes: 0.

Resultado de la lectura: correlación única y postcheck de cleanup **PASS_FOCAL**. En conjunto con la restauración visual attempt-07, AC-010-06 queda `PASS_FOCAL`; AC-010-07 (respuesta perdida/STATUS) permanece `NOT_RUN`, por lo que T022/US3 sigue `PARTIAL`. No se amplió, repitió ni siguió con otra lectura.

## Evidencia

- Proyección saneada: `read-postcheck-once-result.json`, SHA-256 `273E4A4DD59EE6F37F6C7B2060CD0083BCDDD03AA2D873070000848A02CF90A9`.
- Script de lectura acotada: `read-postcheck-once.mjs`, SHA-256 `586C2707241B2B657EB42ABC8E3B13F8A1FB973B17765204950CE48F6C3462B4`.
- SHA-256 del SQL emitido: `1fea3363fe722f872df188d8fc2cb18143965acc7e01a1300e422d0c067c23a6`.
- Recibo T022 original observado: `result.json`, `observedAt=2026-12-12T01:07:08.096Z`, Cancel HTTP 200/CANCELLED y `currentStep=null`; no se modificó.
- Fuentes consultadas solo localmente: T006 DDL SHA-256 `3C622343DC47F3FCEDCC08E4C7E90EEDB7045FF646B3973ABDBBD3744B078C09`; T006 SP draft SHA-256 `8D11AEEB1EAF43FE1FF9A552D73FB6BACF8A0835B6ACF1ACBC6B78BD4DD41C35`; `ScreenRegistrationRepository.cs` SHA-256 `D88BA7CBDB9B2ADBE9B7ACB4B0680A364BC243DC27F6274FDF4D785FFB500AF6`; controller SHA-256 `70485C2B3C04B285CDFE0A41758A28935E3AF07C243154614651CEE4D2F0107D`; contracts SHA-256 `C82B4B38D9764955EC38FF89063B7CBD68C591CF782C1CD4CD1377C5A90042CB`.
