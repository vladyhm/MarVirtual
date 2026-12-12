# T022 — restauración visual tras Cancel desde REVIEW, attempt-07

**Fecha local:** 2026-12-11 19:07 · America/Mexico_City  
**Resultado:** AC-010-06 `PASS_FOCAL` (Cancel, restauración visual y postcheck de cleanup); T022/US3 permanece `PARTIAL` porque AC-010-07 sigue `NOT_RUN`.

Preflight SQL PASS y baseline fresco PASS: HINEBA activa única; Screen, RoleScreen y operación coincidente en cero. En una sesión `runLocalQaCase`/A-CHAT, consulta previa sintética, Open, búsqueda/selección de HINEBA y cuatro Capture respondieron HTTP 200; REVIEW fue visible. No se ejecutó Confirm/Guardar.

Cancel respondió HTTP 200 `CANCELLED` con OperationId coincidente. La proyección allowlisted registró `pageActive=true`, resultado del flow `CANCELLED`, `revision=6`, `currentStep=null`, `canConfirm=false` y claves contractuales presentes. Tras Cancel, el panel cerró, el composer quedó visible/habilitado y el transcript anterior se restauró exactamente (marcador previo 1; hash de transcript antes/después idéntico). No se atribuye a una imagen API identificada.

La lectura SQL exacta posterior encontró una operación `CANCELLED`, `ResultScreenId=NULL`, y cero Screen, RoleScreen, conversación o mensajes correlacionados. La fila conserva `CurrentStep=REVIEW`, conforme al DDL T006 donde `CurrentStep` es `NOT NULL`; el SP Cancel draft no actualiza ni devuelve esa columna, así que el snapshot HTTP puede proyectar `currentStep=null`. El assert anterior que exigía `CurrentStep IS NULL` en la fila era demasiado estricto; `POSTCHECK_FAILED` describe esa expectativa local, no un fallo de cleanup. No se repitió la consulta.

El hook temporal dev-only emitió únicamente el booleano `pageActive` y el enum de resultado; se revirtió tras el intento. El SHA de `access-admin-page.ts` antes y después del hook es idéntico (`2B2AB45CF95597E961C64C268920E990CEE083E266A1770B4805AD66DB73A605`). No se tocó el runner compartido ni se desplegó.

## SHA-256

- Helper aislado `run-t022-review-restore-only-07.mjs`: `6792CAC1BB27DBA0AA0C7BF4D4317D00E7CB59ABD6EA0B0A0A674C0648A30864`
- Recibo saneado `result.json`: `B020B660AB3FCB572671E71528D8624215B67F6F255084C0C80C1B171EB97E50`
- Captura REVIEW antes de Cancel: `19ED294092BFE4C4403805F91DCF26AA8DA215B34139961B4F77819BBC0E6D69`
- Captura chat después de Cancel: `5F824998FDCB85AC283F97EA994F14657ED4139EE783192DAAC212AA9AD2F9D8`
- Fuente luego de revertir hook temporal: `2B2AB45CF95597E961C64C268920E990CEE083E266A1770B4805AD66DB73A605`

## Conciliación read-only posterior

- Preflight PASS; una lectura única por los cuatro fragmentos, A-CHAT/HINEBA y ventana UTC ±2 min encontró una operación exacta: `CANCELLED/REVIEW/NULL` (Status/CurrentStep/ResultScreenId), Screen=0, RoleScreen=0, Conversation=0, Messages=0.
- El DDL T006 define `CurrentStep varchar(24) NOT NULL`; el SP Cancel draft deja el último paso persistido y no lo incluye en su SELECT. El DTO/controller proyecta nullable `currentStep`, por lo que la respuesta HTTP original `CANCELLED/currentStep=null` es compatible con la fila persistida `REVIEW`.
- Con esta conciliación, cleanup y restauración visual AC-010-06 están `PASS_FOCAL`. AC-010-07 respuesta perdida/STATUS continúa `NOT_RUN`; no declarar T022/US3 completa.
- Evidencia read-only: `read-postcheck-once.md` SHA-256 `16C1C6F42E3B3E827F10F298479A43E49DFFD5FE5ECE595EC16F19CE465011FB`.
