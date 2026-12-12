# T022 / AC-010-06 — proyección allowlisted de Cancel y restauración desde REVIEW

Fecha: 2026-12-11 (America/Mexico_City). Una sesión `runLocalQaCase`/A-CHAT, desktop 1440×900; helper aislado validado con `node --check`.

Preflight SQL y baseline PASS: HINEBA activa única y cero colisiones de Screen/RoleScreens/operación para el fixture. Chat previo HTTP 200 con marcador único; Open, selector, selección y cuatro capturas respondieron HTTP 200; REVIEW visible. No se envió Confirm/Guardar.

Cancel respondió HTTP 200 y el OperationId coincidió. El listener Playwright guardó solo una proyección del DTO: `status=CANCELLED`, `revision=6`, `currentStep=null`, `canConfirm=false`; las quince claves contractuales esperadas estaban presentes con tipos saneados. No se guardó body crudo ni GUID completo.

La UI no volvió al chat: el panel siguió abierto, el marcador previo no apareció (`0`), y el transcript no coincidió; composer visible y habilitado. Capturas antes/después adjuntas.

El postcheck SQL exacto quedó `NOT_RUN` con `POSTCHECK_FAILED`. No se conserva la etapa interna de ese fallo, por lo que no se acredita el estado persistido ni el cleanup. No se realizó otra consulta ni se repitió la operación. Resultado focal `PARTIAL`; no se atribuye causa definitiva a la transición visual.
