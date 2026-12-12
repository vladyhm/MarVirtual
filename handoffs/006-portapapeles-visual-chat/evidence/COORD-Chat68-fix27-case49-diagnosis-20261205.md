# Coordinator — TEST-006-079 fix27, aceptación separada 48/49 y diagnóstico del 49

**Fecha/zona:** 2026-12-05 · America/Mexico_City. Candidata API fix27 SHA `B2D985EC5958DECEF68A2E2709146F5424BA83EB515FED58AB12DA3084191D6D`; imagen `sha256:2ebdf8b77c4f2f47a1fa16056d953bb549de990c4febb67443ab416f3e07f334`.

Tester emitió TEST-006-079 desde Angular. Adjudicación SHA `1B27B672…39AB225`; evidencia booleana SHA `63BD3C6D525ABDF92E8647D16317C88F6B4068CDE658FA743610941CD9758A10`; runner SHA `30694A677007FEDEE82FD01706D4ACDA89B9D3CB80BBE7982E7689BA6E9140E1`.

- **Caso48 PASS focal:** USER04 + App A insertados sin envío; USER type/ID y filtros preservados; ROLE_USER devolvió exactamente un Admin/App A, Foundry=0; caja y referencia email-only.
- **Caso49 FAIL focal:** `APPLICATION_USER`, dos refs, USER04 presente y USER01 esperado ausente; Q-011 de referencia/ficha/inserción email-only, type/IDs distintos, no-autoenvío y Foundry=0 pasan. La evidencia reporta `appAFilterPreserved=true`, pero también `fixtureAppA=false`; el test no alcanzó expected exacto. No se invalida su dictamen por el HTTP 200 ni se cambia el expected. Se registra como discrepancia para diagnóstico.

El JSON conserva sólo booleanos, conteos, HMACs y marcadores sintéticos; `rawEmailPersisted=false`, perfil temporal aislado limpio. No hubo SQL/DML/Load/Reset ni alteración de datos. Development recibe únicamente diagnóstico de causa caso49 contra el humo API vs Angular; ninguna corrección especulativa. Si se acredita defecto, añadirá regresión y candidato; si el problema es el setup, debe documentarse sin alterar el expected ni recodificar el resultado histórico. QA/cierre global siguen NO.