# Índice de evidencia — SPEC007

**Registro:** 2026-12-08, America/Mexico_City. Índice provisional de Tester para resultados propios y referencias recibidas; cada fuente conserva productor y versión. Versión API DEV reportada efectiva: paquete `F39BC2AD3B22E2C4D67FB9D258FA9F0F84AE4D0F2D344BDDCA57BEFFB3E3E9FE`; Developer/Coordinator observaron Swagger, sin inspección del digest/image ID runtime ni QA funcional Tester posterior al envío. Los hashes extensos se mantienen en sus manifiestos originales, no se identifican candidatas por un HEAD con cambios locales.

| Fuente | Productor / versión | Uso y límite |
|---|---|---|
| `TEST_REPORT.md`, TEST-007-IAB-001; `evidence/TEST-IAB-AChat-20261207.json` | Tester raíz, Angular DEV/API anteriores a751 | Primer login autónomo A-CHAT, historial protegido y FAIL de consulta. No valida alta ni Google. |
| `evidence/TEST-ui/TEST-IAB-r5-20261207.json` | Tester raíz, IAB/E-UI r5 | AC03/04 y AC05-UI, ambos tamaños; hash `7EF33C89A532AE1C337D52DBBA659A9375850B5F69A903D331BF3DA8757252D6`. Capturas inline CUA, ningún archivo exportado. |
| `evidence/TEST-ui/TEST-IAB-r8-20261207.json` | Tester raíz, IAB/E-UI r6/r8 | AC01/02 cotejados en1440×900/390×844, Inter realmente cargada, cuatro estados exactos. SHA `15F81EB2AFDCED240E6F2449E032CF9153A054F62F1A106E61F038536263CC0D`. Original template/CSS sin clonar; capturas inline. |
| `evidence/TEST-provider-20261207.md` | Tester proveedor, E-ISO | Ejecución propia HTTP/carrera/propiedad/rollback y límites de seis casos críticos. |
| `evidence/TEST-provider-20261207-2332/evidence-index.json` | Tester proveedor, assembly247B/SQLF906 | Preflight, instrumentos, logs/exits, JSON nuevos y cleanup independiente3bases0; etiqueta Producer hardcodeada del instrumento se conserva y se aclara en envoltura propia. |
| `evidence/TEST-release-exclusion-r6-20261207.json` | Tester raíz, Production r6 | Inspección estática propia:6activos SHA coinciden,10marcadores DEV/harness ausentes y2rutas Google presentes. Sin login Google ni despliegue. |
| `evidence/TEST-negative-api-20261207.md` y carpeta homónima | Tester proveedor, API DEV normal | Sesión propia A-SIN200/403/403/401/logout200 y conteos5/10 intactos; fallo de preparación inicial y retest preservados. Sin WEB/Google. Estado posterior solo disponibilidad, imagen NO_DISPONIBLE por esa vía. |
| `DEFECTS.md` | Tester | Defecto de glifo r4 y retest r5; consulta fallida pendiente751. |
| `QA_COVERAGE.md` | Tester | 24 resultados provisionales por criterio y capa, sin cierre. |
| `evidence/DEV-candidate-manifest.md` y `DEV-sql-preflight.md` | Developer, tar751/SQLF906 | Referencia de despliegue/preflight, no ejecución propia QA remota. |
| `evidence/DEV-ui-r6-font-observation-20261207.md` y `DEV-ui/T014-flow-20261207-r6-final/` | Developer frontend, r6 | Preparación de observabilidad/compilación; sin conformidad visual Tester todavía. |
| `evidence/DEV-negative-account-fixture-20261207/fixture-manifest.json` | Developer, excepción PO-021 | Relación temporal A-SIN-CHAT sin roles/CHAT. Preservar para sus casos y retirar por manifiesto al finalizar. |
| `evidence/DEV-assert-conversation-20261208.md` | Developer, solo lectura | Propiedad A-CHAT/ELFARO de conversación canaria y filtros efectivos de GetConversation; complementa lectura IAB Coordinator, sin nuevo login propio Tester. |

La lista no reemplaza los archivos históricos ni sus índices particulares. Actualizar después del siguiente retest; no inventar imágenes, HTTP, identidad o versión no observados.

## Ampliación de evidencia — 2026-12-08, America/Mexico_City

| Fuente | Productor / versión | Uso y límite |
|---|---|---|
| `evidence/TEST-live-ui-20261208/TEST-capture-validation-cancel.md` | Tester raíz, Angular/API751/SQLF906 | Captura/límites/CI_AS/resumen/rechazo, AC07/08/09/10/12; Verify0 propio |
| `evidence/TEST-live-ui-20261208/TEST-acceptance-recovery.md` | Tester raíz, Angular751 y mocksr8 | Doble clic/una fila, recarga histórica; diferencia casos aislados, hallazgos UI/query |
| `evidence/TEST-owned-api-20261208.md` | Tester API independiente, DEV751 | Stale409/Forbidden400/Replay200/lateReject409 y huellas8tablas, tres login/logout200; SHA3431AAF8DE5C0F26263FE66025F3BCB39A3F27F2827E3188ADB92557AAA93E86 |
| `evidence/TEST-live-ui-20261208/verify-after-double-click.json` y `verify-after-history-reload.json` | Tester raíz | Verify1 PASS, una candidata/sin vínculos/controles intactos; manifiesto propio conserva tracking para Reset |
| `evidence/TEST-release-exclusion-r9-20261208.json` | Tester raíz, Release r9 |6SHA/12marcadores excluidos/Google presente; sin producción ni login Google |
| `TEST_REPORT.md`, TEST-007-UI-004 | Tester raíz, IABr9 | Retest aviso seguro y recuperación mockPASS; no pérdida de respuesta E-DEV |

## Ampliación propia — 2026-12-08T02:02-06:00, America/Mexico_City

| Fuente | Productor / candidata | Uso y límite |
|---|---|---|
| `evidence/TEST-live-ui-20261208/TEST-code-query-and-reset.md` y `final-baseline.json` | Tester raíz, B55/SQLF906 | Búsqueda por código/referencia propia sin asignaciones; Reset y basal5/10/owned0 |
| `evidence/TEST-live-recovery-20261208/TEST-postcommit-response-loss.md` y `final-baseline-generic.json` | Tester raíz, B0FE/R4 | Pérdida real postCOMMITTED/Status, una fila/0asignaciones; Reset/lectura final propia; no mock |
| `evidence/TEST-AC17-dev-20261208.md` | Tester independiente, API/SP DEV B0FE/F906 | Carrera realCode/Name, Verify/ResetNORMAL y basal independiente5/10; SHA230C982282A59A09E4AF3B7749D195B2D685134FFACB207DB948D6857328F870 |
| `evidence/TEST-queries-B0FE-20261208.md` | Tester raíz, mismo IAB/B0FE | Pares exactos/canónicos/HTTP/intención/AgentCalls; dos defectos de alias y límite global usuarios explícitos |
| `evidence/TEST-references-history-B0FE-20261208.md` | Tester raíz, mismo IAB/B0FE/R4 | Seis entidades, historial/USER/ROLE/badges/homónimos/limpieza, AC22PASS; filtros efectivos no publicados |
| `evidence/DEV-technical-reconciliation-20261208.md` | Developer, revisión de sus entregas | T026/T031 conciliados por Coordinator,30Tasks; no ejecución propia QA ni pase integral |
| `evidence/DEV-natural-jwt-expiry-preparation-20261208.md` | Developer, helperBCE7675C… | Preparación; la espera real activa de Tester no es un PASS hasta resultado401/invariantes/cleanup |

## Evidencia propia de retest y preparación — 2026-12-08T02:16-06:00

| Fuente | Productor / versión | Uso y límite |
|---|---|---|
| `evidence/TEST-alias-retest-0693-20261208.md` | Tester raíz, IAB/0693/R4 | Cuatro pares y lookup exacto; usuarios en dos conversaciones nuevas con preámbulo sintético idéntico, no global real; precisa SCREEN_ROLE/SubjectHINEBA |
| `evidence/TEST-session-denied-r10-20261208.md` | Tester raíz, IAB/r10MOCK | READY→401/aviso/controles revocados/status0/writes0/éxito0; no JWT real ni E-DEV |
| `evidence/TEST-release-exclusion-r10-20261208.json` | Tester raíz, archivos Release22/DEV45 | SHA propios y diez marcadores ausentes/Googlemarkerpresente; sinproducción |
| `evidence/TEST-natural-expiry-20261208/result.json` | Tester raíz, helperBCE | Fallo de instrumentoMethodException antes deexpiryGate/confirm0; login/screens/logout200, noresultadofuncional |
| `evidence/TEST-natural-expiry-20261208/final-baseline.json` | Tester raíz, lector418D | Cancelación/Verify0/Resetexacto y basal5/10/own0/candidatoCodeName0/digestintacto a02:10:13 |
| `evidence/DEV-natural-jwt-expiry-fix-20261208.md` | Developer, E486selftestPS5.1 | Preparación corregida, sin prueba real atribuida aDeveloper; R2 enejecuciónpropia |
| `evidence/COORD-0693-candidate-review-20261208.json` | Coordinator |125sourcehash/143entradas/125fuentespermitidas/delta2/Program+SPintactos |
| `evidence/DEV-busca-alias-send-20261208.json` | Developer,0693 | Enviaruna vez/SHAconstante/SwaggerEstado; digest47a897… esbuildmanifestlist,noinspeccióncontainer |

| `evidence/TEST-natural-expiry-r2-20261208/TEST-natural-expiry.md` y `result.json` | Tester raíz, normalDEV0693/E486 | Exp natural despuésREADY2,401gate+únicoConfirm401/0candidata/8huellasigual/logout200; resultSHA BB616035AB4838490029E0397CB35F13B48E47A10D8780D73364367AF1F6ECD7; sesionesAPI/IABdistintas |
| `evidence/TEST-natural-expiry-r2-20261208/final-baseline.json` | Tester raíz, lector418D | Rechazar200/Verify0/Resetexacto/basal5-10/own0, SHA1DE2BBA0BF67A0E1E7DF398D5A1322D1CF685F18FA07719F4B77C06283BC7664 |
| `evidence/DEV-roles-hineba-semantics-20261208.md` | Developer, sololectura/0693 | DiagnósticoDetailAppvalidandoSCREENparcial; identidadQ02309requierefix. No ejecuciónpropiaWEB |
| `evidence/DEV-roles-application-resolution-proposal-20261208.md` | Developer, diseñoD4F7 | AppCodeexacto yambigüedadApp/Screen; NOimplementado, decisiónPOpendiente |
| `evidence/DEV-query005-screen-identity-20261208.md` | Developer, Controller26935C | Fixuna línea/13+91testsPASS; esperaempaque/retstpropio, noafirmarQArealporbuild |

## Evidencia de la candidata final — 2026-12-08, America/Mexico_City

| Fuente | Productor / versión | Uso y límite |
|---|---|---|
| `evidence/TEST-query005-574B-20261208.md` | Tester raíz /574B | Retest de exactitud SCREEN; hallazgo real QUERY006 de ámbitos mezclados |
| `evidence/TEST-query006-007-final-20261208.md` | Tester raíz /73CB yDF37 | Homónimos aclaran, conjuntos scoped correctos; badge/inserción/historiaROLE NAME-AppCode y mismoID por mensaje; texto original preservado |
| `evidence/DEV-query006-screen-scope-20261208.md` y `DEV-query007-role-label-20261208.md` | Developer | Correcciones focales y pruebas17+91; no se suman como ejecución WEB de Tester |
| `evidence/COORD-73CB-candidate-review-20261208.json` y `COORD-DF37-candidate-review-20261208.json` | Coordinator |125source+stage reales/allowlist/paquetes y fuente protegida; no inspección de imagen runtime |
| `evidence/DEV-query007-candidate-20261208/send-completion.json` | Developer /DF37 | Enviar único/exit0/hash estable/SwaggerEstado; SHA1F4568219BCC18AB4BE645EC27CFCBA150F6C35BCEA9EFC86553F662C7858242 |
| `evidence/DEV-roles-application-resolution-proposal-20261208.md` | Developer /D4F7 | Propuesta revisable de interpretación implícita, pendiente decisiónPO, sin implementar |
| `evidence/TEST-AC06-web-keyboard-block-20261208.md` | Tester raíz / IAB de Tribu 07 | Teclado inofensivo `QA` insertado/borrado en intento previo; no se usó SECRET. Addenda registran los errores exactos `Browser is not available: 2`, `Browser is not available: iab` y `coordinate input geometry is unavailable`; A-SIN no inició sesión ni se probó autorización WEB. |

Estado QA vigente por candidata F39: 22 PASS y 2 PARTIAL (AC06 y solo la precedencia D-005 de AC21); AC22 sigue PASS por el retest anterior de selección/historial y las fuentes sin cambios. D-005 espera retest Tester post-envío en Angular. No hay QA_PASSED/READY_TO_CLOSE. La relación temporal A-SIN queda pendiente de su caso WEB y retiro exacto posterior. El último basalCompany propio está fechado02:32:26; después solo se ejecutaron consultas/selección. No se afirma lectura SQL final nueva ni se reejecutan instrumentos contra conversaciones ya podadas.

| `evidence/COORD-evaluacion-salida-20261208.md` | Coordinator | Evaluación de T039 anterior a F39: NO READY_TO_CLOSE;35/40 tareas y cobertura en esa fecha 23PASS/06PARTIAL. Referencia histórica, no estado de cobertura vigente |
| `DEV_REPORT.md`, `DEV-D005-ENVIO-20261208` | Developer / paquete F39 | Enviar único exit0 y Swagger observado por Developer/Coordinator. Runtime digest no inspeccionado; sin QA funcional posterior al envío |
