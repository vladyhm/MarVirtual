# T019 / AC-010-04/05 — resultado focal

Fecha/zona: 2026-12-11 · America/Mexico_City. No se ejecutó `/chat`, Guardar/Confirm, DML ni cleanup de conversaciones. Cada operación temporal cancelada tuvo preflight fresco PASS y postcheck exacto PASS: una operación CANCELLED, OperationId correlacionado, ResultScreenId NULL, cero Screen, conversación y mensajes temporales.

## AC-010-04 — selector

La primera sesión verificó búsqueda sin coincidencias: respuesta con 0 elementos, 0 botones y texto «No hay aplicaciones activas coincidentes»; PASS focal. Búsqueda `HINE` retornó dos opciones —HINEBA (HINEBA) y HINEBAAPP (HINEBAAPP)— con dos botones visibles. No hubo llamada de Capture en el selector antes de que el escenario se detuviera, y la selección requiere click explícito en el template. Por tanto se observaron las dos opciones con nombre/código y ausencia de auto selección por request; el guard visual que esperaba literalmente «Pendiente» falló, así que el dictamen global de ambigüedad queda PARTIAL, sin concluir que el producto haya auto seleccionado. En un flujo posterior, la búsqueda única para HINEBA devolvió 2 elementos, 1 coincidencia exacta, y se seleccionó con click explícito.

## AC-010-05 — límites

Intento de validación v1 no es evidencia de los límites: el generador usó solo los 32 caracteres de un UUID, por lo que el supuesto Code 81 medía 37 y se aceptó (Capture 200); se canceló y limpió exactamente. No inferir límite ni fallo del producto.

En v2, un guard local verificó longitudes exactas Code 81/80, Route 201/200 y Title 121/120 antes de abrir navegador. La operación alcanzó selección explícita de HINEBA; al enviar Code de 81 caracteres no se observó solicitud Capture (`captureCalls=0`) y el paso conservó HINEBA. El texto del error quedó `NOT_OBSERVED`: el script consultó `.ai-main-card [role=alert]`, pero la revisión estática del template ubica `screenRegistrationInputError` en la tarjeta lateral `.ai-history-card`. El escenario se detuvo en Code81, Cancel 200/CANCELLED y postcheck exacto PASS. Route 201/200, Title 121/120, opcionales y REVIEW permanecen NOT_RUN. No se atribuye falta de mensaje a producto ni se repite la sesión.

T019 permanece PARTIAL. No hay PASS combinado de AC-010-04/05. El recibo crudo de cada escenario no contiene GUIDs ni secretos. La desviación local y el error de fixture/locator se conservan para que Coordinator actualice Tasks sin sobrestimar cobertura.

## Evidencia y SHA-256

- `result.json` — selector no-results/ambiguo, SHA: pendiente de cómputo.
- `validation-result.json` — generador v1 incorrecto, SHA: pendiente de cómputo.
- `validation-v2-result.json` — Code81 y cleanup, SHA: pendiente de cómputo.
- Scripts `run-t019-selector-validation.mjs`, `run-t019-validation-only.mjs`, `run-t019-validation-only-v2.mjs`.

## Addendum — Route/Title y resumen (continuación única)

Segunda sesión focal, solo para los criterios Route/Title; sin repetir selector no-results/ambiguo ni Code81. Preflight PASS; búsqueda única HINEBA con una coincidencia exacta de dos resultados y selección explícita. Code80 (80 caracteres) aceptado; Route201 (201) mostró error de corrección, no disparó Capture y conservó Code; Route200 (200) aceptada. Title121 (121) mostró error de corrección, no disparó Capture y conservó Code/Ruta; Title120 (120) aceptado. SortOrder se omitió y el resumen de REVIEW coincidió con Aplicación/Código/Ruta/Título/Orden omitido. Mensajes de error se observaron en el alert `.ai-history-card`; se validó campo+límite, no copy literal completa. Sin `/chat`, Guardar ni Confirm.

Cancel HTTP 200 `CANCELLED`, OperationId correlacionado y postcheck SQL exacto PASS_FOCAL: operación única, ResultScreenId NULL, cero Screen, conversación y mensajes temporales. Resultado focal Route/Title: PASS_FOCAL. T019/AC-010-04/05 general sigue PARTIAL por Code81: una corrida previa usó valor de 37 caracteres por fixture defectuoso; la siguiente generó exactamente 81 y no disparó Capture, conservó Aplicación, pero su texto de error no se observó por locator equivocado. No se repitió Code81.

Evidencia `route-title-result.json`; script `run-t019-route-title-only.mjs`. SHA-256: resultado `36AAEA319E94C73F2F16CFECB51F57E8F4DEB1940F5EE128241BB5C8BC289B94`; script `7980529199A6C6B9DC6D905CE5F9B48BE6D7D2A56A3D163EAD4C207B14F2746D`.

## Addendum — Code81 rechazo y Code80 corrección (verificación focal)

Una sesión nueva y única, sin repetir selector sin resultados/ambiguo, Route, Title ni REVIEW, verificó Code81 con locator accesible `.ai-history-card [role=alert]`. Preflight SQL fresco PASS; búsqueda HINEBA única para el flujo, selección explícita, Code81 (81) produjo mensaje de corrección que identifica Código y límite 80; no hubo request `/screen-registration/v1/capture` para el valor inválido, la Aplicación quedó y el Código continuó Pendiente. Code80 (80) fue aceptado y avanzó a ROUTE. Sin `/chat`, Guardar o Confirm.

Cancel HTTP 200 `CANCELLED`, OperationId coincidente; postcheck exacto PASS_FOCAL: operación única, ResultScreenId NULL, cero Screen/conversación/mensajes temporales. Code81→80 queda PASS_FOCAL. Esta nota supersede solo la limitación anterior de locator para ese criterio; las notas de la generación inicial incorrecta (Code de 37 caracteres) permanecen como historial de intentos y no cuentan como resultado. Evidencia `code81-only-result.json` SHA-256 `B3A4826D2A7DCB0950D35412CEC172E088A4C35B614D22031A0080CBFDED1AE6`; script `run-t019-code81-only.mjs` SHA-256 `A3F9FA1C18FF2AC4793351A1D4B76430DD1C58F667BCFF0EF8A8B6BE702979F0`.
