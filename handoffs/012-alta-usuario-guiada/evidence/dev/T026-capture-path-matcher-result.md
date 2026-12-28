# SPEC012 T026 / TP-012-03 — matcher local de `/capture`

- Fecha: 2026-12-14 (America/Mexico_City).
- Causa encontrada: el observador lowercased el `pathname` real, pero comparaba contra una ruta esperada con `RAG-MarVirtual` en mixed case; ningún listener/waiter de `/capture` reconocía la misma ruta.
- Corrección: helper local `samePathname(actualPathname, expectedPathname)` compara ambos pathnames en minúsculas y conserva coincidencia exacta (sin prefijos/sufijos). Aplicado en request listener, response listener y `waitForResponse` de `T026-email-validation-cancel-20261214.mjs`.
- Comando: `node --test test/path-matcher.test.mjs` desde `tools/faro-qa-runner` — exit 0, 1 test PASS; cubre lowercase/uppercase/mixed case, ruta diferente, sufijo extra y argumentos no-string.
- Sintaxis: `node --check handoffs/012-alta-usuario-guiada/evidence/qa/T026-email-validation-cancel-20261214.mjs` — exit 0.
- Inspección estática: los tres puntos de observación de `/capture` usan `samePathname`; no quedan comparaciones que mezclen pathname lowercased con expected mixed-case.
- No se ejecutó login, runner QA, API, SQL, consulta o registro. No se reabrió operación terminal. No se alteró producto ni API.
- Hashes SHA-256:
  - `tools/faro-qa-runner/src/path-matcher.mjs`: `144F93C7E0CFC2447CA84DFF4055E92C0116CBF9CA46A8DA5FCC3D8E6C7D668D`
  - `tools/faro-qa-runner/test/path-matcher.test.mjs`: `D451F761F95D0D7C4BA41A0E9FB1AA65DE927513981466567BB197C0DC02310B`
  - `handoffs/012-alta-usuario-guiada/evidence/qa/T026-email-validation-cancel-20261214.mjs`: `7CBC9E9EA75C3E7CC77BEEE5F0AE5B5F1C1B699597860D2BA22118823692DA7B`

Estado: fix técnico local listo para traspaso a Tester. El caso runtime no queda verificado por esta corrección.
