# COORD-006-121 — Reconciliación Chat68 restante frente a fix34

**Fecha/zona:** 2026-12-05 · America/Mexico_City. **Responsable:** Coordinator. **Estado SPEC:** abierto; `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

## Candidata y evidencia vigente

Candidata Mantarraya DEV: fix34, paquete SHA-256 `D49EAF7D41EEB865A78AB610C8FE5A017360A49B687286EF7E3AD95EFC0573F8`.

- T072 Development: 30/30 API PASS, Foundry=0 (`DEV-Q023-T072-api-matrix-fix34-20261205.json`).
- T073 Tester: 60/60 Angular PASS, 30/30 pares equivalentes, Foundry=0 (TEST-006-098).
- Chat68 Tester: 33/33 casos del conjunto histórico PASS retesteados en fix34, más casos 09/10 PASS focal por TEST-006-097. Total vigente: 35 casos con PASS focal en fix34; no equivale a los 68 casos.
- TEST-006-096 conserva únicamente los resultados históricos de fix32: 33 PASS, 2 FAIL, 5 PARTIAL y 28 BLOCKED. Los dictámenes fix32 no se mueven de SHA.

## Decisión de preparación de casos

Tras cotejar `CHAT68_MATRIX_20261203.md`, `specs/006-portapapeles-visual-chat/tests/test-plan.md`, TEST-006-096/091/092/066, CT-006-13/32 y los runners/evidencias referidos, se recuperaron expected/precondiciones verificables para estos ocho casos, ahora listos para retest independiente en fix34:

| Caso | Expected/precondición aprobada | Fuente existente |
|---|---|---|
| 03 | Carlos Delgado sintético; una identidad USER exacta, ID preservado, ficha/inserción email-only y selección sin envío. | Matriz Chat68; TEST-006-084/082 (histórico por SHA); runner caso03. |
| 21 | Catálogo de roles TURNNO, filtro TURNNO; set de cuatro roles y referencias/answer/UI consistentes. | CT-006-13/32 y expected del caso22. |
| 22 | `ROLE_DESCRIPTION`, filtro TURNNO, cuatro roles: `ADMIN`, `KIOSK`, `SPEC006CHAT68QA_ADMIN`, `SysAdmin`; la aceptación aplica al texto visible y ROLE refs, no requiere duplicar set en el campo API `answer`. | `TESTER-Chat68-case22-fix29-canonical-20261206.mjs`; TEST-006-091/Q-007/CT-006-32. |
| 27, 39 | Catálogo general de cinco compañías, comparando pares código-label. Incluye HINEBA Soluciones H y N, las dos compañías SPEC005PQA, SPEC006CHAT68QA Company y `MarV02`/TPRefacciones Refa. | Expected pairs explícitos en runner caso39 fix30 y evidencia histórica TEST-006-090; no representa evidencia QA actual de fix34. |
| 50 | Contexto de USER04/VLADY seleccionado; seis memberships visibles: ELFARO, HINEBA, REVANNCHA, TURNNO, SPEC006CHAT68QA App A y App B; identidad/filtro conservados, selección no envía. | TEST-006-092 y runner caso50 fix30. |
| 57 | En App A aparecen exactamente USER01 y VLADY/USER04; USER refs email-only, filtro conservado y Foundry=0. | TEST-006-066 adjudicado y runner caso57 fix23. |
| 58 | Setup real: App A + usuario sintético VLADY/USER04 seleccionado, luego `Roles`; conserva ambos filtros y devuelve el rol Admin esperado. | Matriz caso58; TEST-006-099 casos48/49 PASS en fix34; runner de seguimiento. El intento fix32 falló antes de la consulta por error local del arnés y no es resultado de producto. |

La instrucción a Tester se limita a estos ocho casos, un retest por caso, Angular DEV, preflight propio contra el SHA fix34, valores sintéticos y evidencia saneada. No se usa SQL, DML, Load/Reset/Verify ni se cambian datos. El assignment no declara inicio; Tester debe acusar y documentar su propia ejecución.

## Bloqueos conservados

- 04 depende de la selección/resultado del 03; 05–07 requieren set completo de pantallas por aplicación.
- 16–20 requieren baselines de roles/descripción o memberships; 18 no se consulta contra usuarios reales. 23–24 carecen del conjunto sintético exacto pantalla→roles.
- 28–33: 28/33 no conservan un catálogo global de aplicaciones completo comparable en una corrida; 29/30 no conservan los sets globales de pantallas/roles; 31/32 no tienen un oráculo seguro sólo sintético para usuarios/dispositivos. Q021/T061 es evidencia anterior y no demuestra fix34.
- 60 depende de caso51. 62 requiere un setup válido desde la aclaración empresa/aplicación. 65 implicaría usuarios reales; 66–68 son flujos retirados sin equivalente sintético aprobado.
- Caso51 y T056 no-match se mantienen pausados expresamente por PO hasta que pueda usar la Mac; caso52 depende de una referencia DEVICE que produzca 51. No se repitió diagnóstico ni búsqueda de logs.

No se trasladan PASS de fix32/fix30/fix29 a fix34; los anteriores sólo justifican el expected o setup, y permanecen históricos. La tabla operativa única está en `CURRENT_TASK.md`, snapshot previo `snapshots/CURRENT_TASK-v214.md` (SHA-256 `FB7DDF1F10D11B20398576D127E87AF7AF6939B68AA0A03BE38721ADE627B3BC`).
