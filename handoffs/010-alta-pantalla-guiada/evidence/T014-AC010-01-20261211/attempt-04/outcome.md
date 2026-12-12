# T014 / AC-010-01 — E2E de alta sintética

Fecha: 2026-12-11 · America/Mexico_City. Developer ejecutó una única operación con A-CHAT mediante `runLocalQaCase`.

Preflight SQL fresco PASS (`MarVirtualDb_Dev`, `marvirtual_dev`, exit 0). Baseline PASS: HINEBA activa única; cero colisiones Screen, RoleScreens u operación para el fixture. Fixture nuevo y sintético: Code `QA010_A9F5F45B38CC47E5A1EAA2ED1A9C6679`, Route `/__qa/spec010/t014/a9f5f45b38cc47e5a1eaa2ed1a9c6679`, Title `Pantalla Ñandú T014 A9F5F45B`, SortOrder 73. Se seleccionó explícitamente HINEBA; su ApplicationId coincidió con el ID capturado por el baseline.

El helper usó `response.request()` para conservar el request y correladores antes de avanzar. Open HTTP 200 devolvió estado PENDING/APPLICATION; selector y selección HTTP 200; cuatro pasos Capture HTTP 200 y transiciones verificadas hasta REVIEW. Resumen revisado y capturado en desktop 1440×900 y móvil 390×844. El gate preconfirm exacto fue `GATE|1|1|0|0`. Confirm se ejecutó una sola vez y respondió HTTP 200/COMMITTED (ScreenId 1064). Postcheck exacto PASS `POSTCHECK|1|1|1|0`: una operación COMMITTED, una Screen con ApplicationId/Code/Route/Title/SortOrder esperados, una fila coincidente total y cero RoleScreens. La Screen sintética y su operación COMMITTED se retienen conforme a PO-010-004; no se modificó Aplicación ni se creó asignación.

No fue necesario Cancel ni STATUS de recuperación. Correladores completos se mantuvieron solo en memoria; el recibo contiene fragmentos. Chromium QA observado: `159.0.8154.6`; login HTTP 200 con A-CHAT. La identidad/tag/digest de la imagen API que respondió no fue observada y no se atribuye el resultado a un binario específico. Resultado: `PASS_FOCAL_AC01001` para el E2E Development; no equivale a dictamen Tester/QA L3 ni cierre del SPEC.

Helper `run-t014-e2e-attempt-04.mjs`, SHA-256 `2CFA8F55DCA16691D95B224400B2EC1F380193449E0A7481FC85E8FD794D668A`.
Recibo saneado `result.json`, SHA-256 `2916B56E0BA8D62BCE5C3EB5A954BBF1D12927D18192F92293AB488CEA95CC90`.
Captura revisión desktop `review-desktop-1440x900.png`, SHA-256 `E6E7EA5D3A1BCE35F1DE1AF44AFEE6A8050A46B891544CD768DD553549C0C6B9`.
Captura revisión móvil `review-mobile-390x844.png`, SHA-256 `6225638C1DABDA989AF17B62B7E53ED0E08C092CC8C85F8887621CCF39DD1176`.
