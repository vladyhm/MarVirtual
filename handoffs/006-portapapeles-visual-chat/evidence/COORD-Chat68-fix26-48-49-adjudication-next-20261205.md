# Coordinator — TEST-006-078 fix26: dictamen y siguiente acción

**Fecha/zona:** 2026-12-05 · America/Mexico_City. **SPEC:** 006 · L3. **Candidata probada:** fix26, paquete SHA-256 `FD0DF04E70F0F53B63A27C6CEC599F0A89D487E8A4EB7D99B1A9D2D02D7DBD2A`; manifest `109149dc0b2920f1bfbbb9a01c2de7b999626b5dc9aacbe5ac1684e2abc89642`. Runtime digest no observable por Angular.

Tester concluyó TEST-006-078 desde Angular DEV. Adjudicación Tester SHA-256 `958EA5C24F1BB5C3EFF3B009AEE7D157563B54CB29BF2A723842255DCF7438E6`; evidencia primaria `TESTER-Chat68-case48-49-fix26-20261205.json` SHA-256 `C99C426A6610835DB207BF10CB4F32E482DD945EA5B848619CEB0807942E1B8B`.

| Caso | Dictamen fix26 | Cotejo | Próxima acción |
|---|---|---|---|
| 48 | **FAIL focal** | USER04 y App A seleccionados; seleccionar no autoenvía. ROLE_USER HTTP 200, Foundry=0, pero 0 resultados frente al Admin sintético esperado en App A. El filtro USER no quedó email-only. | Development corrige causa y agrega regresión. No repetir retest fix26. |
| 49 | **FAIL focal** | APPLICATION_USER HTTP 200, USER01+USER04 (2) y App A preservada; Foundry=0, IDs/tipos distintos y selección sin envío. Las referencias API, fichas e inserciones no son email-only, contra Q-011 vigente. | Development corrige proyección email-only y agrega regresión manteniendo IDs/filtros. No repetir retest fix26. |

El siguiente trabajo permitido es una sola candidata que corrija ambos casos: resolver el filtro USER04 + App A para obtener el rol Admin esperado, y hacer que referencias seleccionables USER en resultados APPLICATION_USER muestren/inserten exclusivamente el correo sintético, manteniendo EntityType/EntityId y filtros. Desarrollo debe adjuntar regresiones por caso, build/suites aplicables, SHA del paquete y smoke API de ambas consultas antes del siguiente handoff a Tester. Sin SQL/SP, datos/fixtures, DML/Load/Reset, permisos, cambios UI/diseño/login, Foundry, infraestructura o producción.

Tester reportó preflight 200 en Angular/Swagger/login/logout y hash local del paquete coincidente; el digest runtime no es observable desde Angular. El indicador visual del follow-up del caso48 no se persistió; el dictamen FAIL no depende de elevarlo.

`TEST_REPORT.md` SHA-256 `1BAE604A8A148F1E647512C5FFE32B4370A8361C8E2CD0D6D842639163966E05`; `QA_COVERAGE.md` al cierre de TEST-006-078 SHA-256 `A263040FA2FE139A8BFA092E7DE275C4A1F03C085CD067D20C6B05C9345A9A62`.

`QA_PASSED=NO`; `READY_TO_CLOSE=NO`. T056 no se reabre en fix23; sus resultados focales siguen ligados a esa SHA. T072/T073 y Chat68 deben reconciliarse sobre una candidata común.