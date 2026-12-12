# Índice de evidencia documental — SPEC 006

**Fecha/zona:** 2026-12-02 · America/Mexico_City. Productor de lectura/registro: Coordinator. No evidencia Development/Tester de producto.

| ID | Referencia recuperable | Productor / alcance | Versión / sensibilidad |
|---|---|---|---|
| E-006-DOC-01 | `specs/006-portapapeles-visual-chat/references/badge-propiedades-po.png` | PO; propiedades State Flat, Size Small, Color Cyan. Copia original sin editar. | SHA-256 `84B9E165D707C109F11FF1A389A79619EA0507ECEE9C4BB63EB3FDCF78449D19`; sin secretos. |
| E-006-DOC-02 | `specs/006-portapapeles-visual-chat/references/badge-medidas-color-po.png` | PO; Badge/medidas/color de instancia Figma. Copia original sin editar. | SHA-256 `C0B3BE9517437A3DBB160D07B5F0DD5E0E69C3E1AD99CFCB888D89173D39A0FB`; sin secretos. |
| E-006-DOC-03 | `specs/006-portapapeles-visual-chat/visual-map.md`; Figma 1:40 / 25:1096 | Coordinator; consulta read-only de referencia. | Sesión Figma registrada; no cotejo de candidato. Q-003 fija uso de plantilla para Badge. |
| E-006-DOC-04 | `Plantilla/angular/src/app/features/pages/ui-interface/base-ui/badges/badges.component.html`; `_badge.scss` y `_variables.scss` | Fuentes nativas inspeccionadas; `badge bg-secondary`, Cyan/Secondary #00D3C7. | Lectura local; no UI ni build ejecutados. |
| E-006-DOC-05 | `specs/006-portapapeles-visual-chat/research.md` | Coordinator y apoyo documental de lectura; contratos/identidades/persistencia existentes. | No SQL vivo ni secretos consultados; conclusiones limitadas a código. |
| E-006-DOC-06 | `specs/006-portapapeles-visual-chat/analysis.md` y `tests/test-plan.md` | Coordinator; cobertura y análisis documental. | 24 FR, 9 SC, 32 tareas, 27 casos; cero ejecuciones producto. |
| E-006-DEV-07 | `MarVirtualWeb/src/app/features/access-admin/components/entity-relationships/entity-relationships.component.scss`, `src/styles.scss`, `DEV_REPORT.md` | Development; decisión PO-006-VIS-003 aplicada y build Angular PASS. | Cuatro selectores usan stack Inter de plantilla; importaciones Instrument Sans/Wix removidas; tamaños/colores/pesos/espaciado preservados. No es comparación visual formal ni confirma disponibilidad de Inter con Google bloqueado. |
| E-006-DEV-08 | `D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Spec006SelectablePresentationTests.cs`; `DEV_REPORT.md` | Development; pruebas bidireccionales/privacidad del contrato y serialización. | `--spec006-catalog` PASS 13/13; ambas direcciones por relación, seis tipos, homónimos, sin IDs fuente/InstallationId ni propiedades de secretos. QA independiente sigue pendiente. |
| E-006-DEV-18 | `DEV_REPORT.md`; `evidence/T034-api-SPEC006.txt`; `evidence/T034-api-SPEC005.txt`; `evidence/suite-Functional-20261202-190550/` | Development; T034 corrección local de búsquedas y homónimos, con smoke Angular sintético. | SPEC006 15/15, SPEC005 43/43, Angular 14/14, Edge Functional 17/17; catálogo TURNNO parseado localmente. No hubo consulta autenticada API/SQL DEV, no es QA de Tester y el paquete API nuevo no se desplegó. |
| E-006-DEV-19 | `DEV_REPORT.md`; `CURRENT_TASK.md`; paquete temporal SPEC006-T034-API-20261202-1913.tar.gz en Mac DEV | Development; candidata API T034 preparada sin activar. | Tar SHA-256 E920737966A7D08A197EA0E5337729BAAEBE4A8783E21DF31C7BF49D46ECA7F4; manifest Docker sha256:d432f57d578d2c0db7c13296de7f8a6bd7b5325af5516e1f3ee6bc4484c2051f; Swagger PASS después de Preparar. El envío continúa pendiente de aprobación PO específica. |
| E-006-DEV-20 | `DEV_REPORT.md`; `AUTHORIZATIONS.md`; runbook Mantarraya-Dev.ps1 | Development; envío exacto autorizado T034 a Mantarraya DEV y verificación posterior. | PO-006-DEV-003; tar SHA-256 E920737966A7D08A197EA0E5337729BAAEBE4A8783E21DF31C7BF49D46ECA7F4; release activa e920737966a7d08a197ea0e5337729baaebe4a8783e21df31c7bf49d46eca7f4; manifest digest sha256:18275507032d44c9e5b4f782a90045e72fb551272745be22782a2431907c57f4; Auth y RAG Swagger 200. Sin consulta autenticada del catálogo real ni QA independiente. |
| E-006-DOC-07 | `handoffs/006-portapapeles-visual-chat/snapshots/` | Coordinator; snapshots anteriores a aclaraciones/selector/estado general. | Conservación de historial documental; no candidato ejecutable. |

Los futuros reportes de producto deberán agregar evidencia propia, fecha/zona,
versión exacta, productor y caso. No atribuir estas lecturas al Tester.

## Evidencia añadida — SDD-006-002

| ID | Referencia recuperable | Productor / alcance | Versión / sensibilidad |
|---|---|---|---|
| E-006-DOC-08 | `handoffs/006-portapapeles-visual-chat/SDD_RUN.md` | Coordinator; cuatro auxiliares oficiales y revisión semántica en orden Clarify→Plan→Tasks→Analyze. | 2026-12-02T15:49:32-06:00 · America/Mexico_City; hashes de insumos y resultados documentales, sin secretos. |
| E-006-DOC-09 | `handoffs/006-portapapeles-visual-chat/snapshots/` | Coordinator; versiones previas al nuevo ciclo, incluidas ANALYSIS-v001 y CONTRACT-v001. | Sin sobrescribir snapshots ni reportes de otros roles. |

## Evidencia Development — inicio B-006-001

| ID | Referencia recuperable | Productor / alcance | Versión / sensibilidad |
|---|---|---|---|
| E-006-DEV-01 | `handoffs/006-portapapeles-visual-chat/EXECUTIONS.md`; comprobación TCP documentada en `DEV_REPORT.md` | Development; baseline Git local y preflight de endpoint informado por PO. | 2026-12-02T16:04:20-06:00 · America/Mexico_City; resultado BLOCKED de conexión, sin secretos. |
| E-006-DEV-02 | Copia `%TEMP%/Mantarraya-Mac-SPEC006-7c842f9496ee485dabdd3f05d25d43d6.tar.gz`; extracción `%TEMP%/SPEC006-Mac-Reference-20261202-1604/`; detalle en `DEV_REPORT.md` | Development; referencia activa Mac y comparación read-only por SHA-256 | SHA-256 tar `B21729921309BD5D1BEE100C39997AD75F9D0F63D0BFF950E00DFF6E832401CB`; archivos de fuente, sin secretos expuestos. |

## Evidencia de implementación local — Development

| ID | Referencia recuperable | Productor / alcance | Versión / sensibilidad |
|---|---|---|---|
| E-006-DEV-03 | `handoffs/006-portapapeles-visual-chat/evidence/DEV-angular-smoke.json`; comando `node scripts/spec006-clipboard-smoke.mjs` | Development; Angular + Edge headless aislado, datos sintéticos, Google Fonts bloqueado | Última ejecución 2026-12-02T22:54:49Z; 9 checks PASS, incluye logout/reentrada. No atribuir al Tester. |
| E-006-DEV-04 | Salida registrada en `DEV_REPORT.md`; `npm run test -- --watch=false` | Development; unit suite Angular existente | 2026-12-02T16:39-06:00; 1 archivo/4 pruebas PASS. |
| E-006-DEV-05 | Salida registrada en `DEV_REPORT.md`; `dotnet run --project Mantarraya.Auth.Api.Tests --no-restore -- --spec006-catalog` | Development; contrato/proyección sintética API | 2026-12-02T16:38-06:00; 10 pruebas PASS, sin SQL. |

## Evidencia QA — preprueba independiente

| ID | Referencia recuperable | Productor / alcance | Versión / sensibilidad |
|---|---|---|---|
| E-006-QA-01 | `handoffs/006-portapapeles-visual-chat/TEST_REPORT.md`; `evidence/TESTER-angular-smoke.json` | Tester; primer intento de arranque sintético | 2026-12-02T22:46:21Z; assertions funcionales alcanzadas, proceso terminó `EBUSY` al borrar perfil. Conservar como intento fallido del runner. |
| E-006-QA-02 | `handoffs/006-portapapeles-visual-chat/TEST_REPORT.md`; `evidence/TESTER-angular-smoke-retest.json` | Tester; retest independiente tras corrección Development | 2026-12-02T22:48:53Z; exit code 0, 9 checks PASS. No candidato API/DEV ni comparación visual. |
| E-006-QA-03 | `handoffs/006-portapapeles-visual-chat/TEST_REPORT.md`; `evidence/TESTER-angular-smoke-retest-02.json` | Tester; retest independiente ampliado, incluye logout→login→chat vacío | 2026-12-02T22:55:45Z; exit code 0, 9 checks PASS y perfil limpiado. Sigue fuera del preflight contractual. |
| E-006-QA-04 | `handoffs/006-portapapeles-visual-chat/TEST_REPORT.md`; `evidence/TESTER-angular-smoke-fonts-retest.json` | Tester; retest del workspace posterior a PO-006-VIS-003, Angular/Edge aislado con Google Fonts bloqueado | 2026-12-02T23:08:03Z; exit code 0, 9 checks PASS. Confirma funcionalidad vigente; no mide tipografía/computed ni es CT-006-26 formal. |

## Disponibilidad HTTP DEV

| ID | Referencia recuperable | Productor / alcance | Versión / sensibilidad |
|---|---|---|---|
| E-006-DEV-06 | `DEV_REPORT.md`; GET `http://127.0.0.1:15009/swagger/RAG-MarVirtual/swagger.json` | Development; verificación de disponibilidad Swagger por forward local | 2026-12-02T16:49-06:00; HTTP 200 (8.535 bytes). Los campos SPEC006 no aparecen; no prueba que código API_dev esté desplegado ni integración autenticada. Sin consultas/datos. |

| E-006-DEV-09 | MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.spec.ts; DEV_REPORT.md | Development; Angular/Vitest unitarios para metadata, caret, borrador y atajos. | npm run test -- --watch=false PASS 8/8. Comprueba inválidos sin inferencia, rango/texto conservado, final fallback, límite y cero llamada a sendMessage; no sustituye QA independiente. |

| E-006-DEV-10 | `DEV_REPORT.md`; `MarVirtualWeb/src/app/features/access-admin/components/entity-relationships/entity-relationships.component.scss`; build temporal | Development; Inter/sans-serif literal de plantilla | Build PASS en carpeta temporal única y unitarios 8/8. La build en dist terminó EPERM al copiar assets y no se cuenta como PASS. Computed/Figma visual pendientes. |
| E-006-QA-05 | `TEST_REPORT.md`; `evidence/TESTER-angular-smoke-fonts-retest-02.json` | Tester; arranque/flujo actualizado tras pila de fuente exacta | 2026-12-02T23:24:41Z; Edge headless, Google Fonts bloqueado; 9/9 PASS. No cubre comparación visual/computed ni preflight formal. |

| E-006-DEV-11 | `DEV_REPORT.md`; `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.spec.ts` | Development; pruebas Angular ampliadas a lifecycle/teclado/storage y build Development temporal | 2026-12-02T23:30-06:00; unitarios 13/13 PASS, build PASS con 23 archivos. Smoke de Development intentado pero CDP no completó; sin evidencia PASS. No sustituye Tester ni cambia los CT formales. |

| E-006-DEV-12 | `DEV_REPORT.md`; `evidence/DEV-006-angular-smoke-final.json` | Development; smoke sintético independiente Edge con ruta explícita y loopback local | 2026-12-02T23:35:00Z; 9/9 PASS; Google Fonts bloqueado, datos sintéticos y perfil aislado. No es CT-006-26 formal, no valida candidato/API ni visibilidad tipográfica. |

| E-006-DEV-13 | `DEV_REPORT.md`; `evidence/SPEC006-candidate-local.tar.gz` | Development; staging y paquete saneado T025/T026 | SHA-256 `289E88BADC3C8DE8512386642243564626AAFF168007AFEE78ED6251C53215B5`; 146 entradas, tres deltas API declarados, sin config/llaves detectadas. Usado para preparar y desplegar candidata aprobada. |

| E-006-DEV-14 | `DEV_REPORT.md`; runbook Mantarraya DEV; GET `http://127.0.0.1:15009/swagger/RAG-MarVirtual/swagger.json` | Development; despliegue autorizado T026 y verificación posterior | `PO-006-DEV-002`; runbook informa `Despliegue DEV validado por Swagger` para release `289e88badc3c8de8512386642243564626aaff168007afee78ed6251c53215b5`; Estado PASS; RAG Swagger HTTP 200/11.586 bytes/v1 y campos `selectionVersion`/`selectableContent`. Rollback no requerido. Sin consulta autenticada. |

| E-006-DEV-15 | `DEV_REPORT.md`; `evidence/DEV-006-angular-smoke-user-email-box-final.json`; build/unitarios Angular | Development; T033: la caja/inserción USER usa correo y la respuesta conserva label original | 2026-12-02T18:02-06:00; build development PASS en `%TEMP%`, `npm run test -- --watch=false` 14/14 y `node scripts/spec006-clipboard-smoke.mjs` 10/10 PASS; Edge headless sintético, Google Fonts bloqueado. No es QA contractual ni despliegue Angular. |
| E-006-QA-06 | `TEST_REPORT.md`; `evidence/TESTER-angular-smoke-user-email-box-retest.json` | Tester; retest independiente posterior a T033 en harness Angular sintético | 2026-12-02T18:03-06:00; comando propio, exit 0, 10/10 PASS. Confirma caja/inserción sólo correo y flujo básico; no satisface casos formales CT-006-03/13 ni preflight contractual; no READY_FOR_QA. |


| E-006-QA-07 | `TEST_REPORT.md`; `evidence/retest-Preflight-20261202-183014/` y `evidence/retest-All-20261202-183050/` | Tester; candidato exacto T029 / recorrido sintético completo / computed y capturas | 2026-12-02T18:31-06:00; Preflight 3/3 y All 17/17 PASS; Edge 158.0.4370.45, Google bloqueado, datos sintéticos. CT-006-26 PASS como preparación; CT-006-23 PARTIAL (renderer Arial); CT-006-27 no probado. |
| E-006-DEV-16 | `DEV_REPORT.md`; `evidence/suite-All-20261202-182207/` y `evidence/retest-Functional-20261202-182724/` | Development; T002–T005, candidato Angular local, fixtures/reset, computed/capturas y runner | 2026-12-02T18:28-06:00; All 17/17, Functional CandidatePath 16/16 y unitarios 14/14. Manifiesto SHA-256 `F88E3E4604AA77F6C48F4AE75F4593373A6ACD909BE49D105DC5E7A10C620703`. Inter declarado pero Arial renderizado con Google bloqueado; T002 PARTIAL, sin integración autenticada ni QA formal. |

## Retest independiente vigente de T034

| ID | Referencia recuperable | Productor / alcance | Versión / sensibilidad |
|---|---|---|---|
| E-006-QA-08 | `handoffs/006-portapapeles-visual-chat/TEST_REPORT.md`; `evidence/retest-Preflight-20261202-192530/` y `evidence/retest-Functional-20261202-192619/` | Tester; candidato Angular T034 exacto, Preflight 3/3 y recorrido funcional sintético 17/17 | 2026-12-02T19:25–19:26-06:00; manifest SHA-256 `848952BECB9833855DF470DD82811C6EEA4DF28C60AA33927E7C2CDAAB19F2A8`. No contiene datos de catálogo ni consulta autenticada TURNNO. |

## Evidencia vigente T037

| ID | Referencia recuperable | Productor / alcance | Versión / sensibilidad |
|---|---|---|---|
| E-006-DEV-20 | `DEV_REPORT.md` T037; `evidence/SPEC006-T037-20261202-2150.tar.gz`; `T037-package-integrity.txt`; `T037-api-suite.txt`; `T037-angular-unit.txt`; `suite-All-20261202-214504/` | Development; fix query/selección USER, paquete exacto y smoke | API tar SHA-256 `C2BB989FD338B618F8CE5B71BF28B66BFD92A0996F5004349834FF02981FEC28`, Docker manifest deployed `sha256:ab4ed64f0678921d7b932df281aeee7e116564e834962dfcbb1d7291fbc463bb`; Angular manifest SHA-256 `FAB701824E269CF384F75E194C6DE04A482C20899707E656CAAA4AF968091AD3`. API general suite had 16 unrelated path failures. |
| E-006-QA-09 | `TEST_REPORT.md` TEST-006-013; `evidence/retest-Preflight-20261202-214827/`, `retest-All-20261202-214928/`, `TESTER-T037-api-suite.txt` | Tester independiente; arranque, 22 recorridos sintéticos, API SPEC006 | Edge 158.0.4370.45/perfil aislado; Google Fonts bloqueado; no navegador PO ni catálogo real. Preflight 3/3, All 22/22 PASS; pruebas API SPEC006 pertinentes PASS; CT-29 integrado BLOCKED; dictamen PARTIAL. |

## Evidencia T038–T040

| ID | Referencia recuperable | Productor / alcance | Versión / sensibilidad |
|---|---|---|---|
| E-006-DEV-21 | `DEV_REPORT.md` Addendum 029; `evidence/T038-T040-api-suite-final-23.txt`, `T038-T040-SPEC005-regression-verified.txt`, `T038-T040-SPEC004-regression-verified.txt`; `evidence/SPEC006-T038-T040-20261202-sanitized.tar.gz` | Development; seis catálogos, filtros específicos, rol+app, roles por correo y regresiones | API source SHA `421A4418B9FB5BA14D418B542A9B4A6945CD231227ABC9B2CB31A3F1FCAD0865`; paquete SHA-256 `A197363F3EADE82731505E9627184A3ABC38A3414C416C754E953A954B5B7896`; SPEC006 23/23, SPEC005 43/43, SPEC004 7/7. Tester/deploy pendientes. |
| E-006-DEV-22 | `DEV_REPORT.md` DEV-006-030; `evidence/T038-T040-followup-fix-SPEC006.txt`, `T038-T040-followup-fix-localdb.txt`, SPEC005/SPEC004 logs; `SPEC006-T038-T040-20261202-r4.tar.gz` | Development; arreglo de precedencia contextual y paquete actual saneado | controller SHA `1A197B83C4DD8512AE7749A7B1E10DC3798DC00DD5B72643D06B6E9302204DE5`; LocalDB 40/40; tar SHA `79DC2239775CB3D3293E09EF699E1B7B924C448659BCF82585E8C8122E941864`; aún no preparado/desplegado. |
| E-006-QA-10 | `TEST_REPORT.md` TEST-006-014; `evidence/retest-Preflight-20261202-224224/`, `retest-All-20261202-224236/` | Tester; preflight y suite Angular sintética independiente | Edge 158.0.4370.45; manifest `604DC4E6A5E423BE0A7CE7F416BF63C4AE6BE5996F3ECA1C9CD53C286459A50C`; 3/3 y 22/22 PASS; no chat API integrado. |
| E-006-CHAT68-01 | `evidence/CHAT68_MATRIX_20261202.md`; `evidence/retired-flow-source-audit-20261202.txt` | Coordinator; matriz fuente del pedido PO de 68 entradas y auditoría estática legado | 68 IDs/textos exactos preservados; estados por capa PARTIAL/BLOCKED; grep legado cero coincidencias sólo en fuentes actuales. |
| E-006-DEV-23 | `DEV_REPORT.md` DEV-006-031; `evidence/DEV-T041-build.txt`, `T041-final-LocalDB.txt`, `T041-escalated-SPEC006.txt`, `T041-escalated-SPEC005.txt`, `T041-escalated-SPEC004.txt`; paquete r5 | Development; T041 “Todas”/caducidad | Controller SHA `22F6E9AE2CE53BC622E36330E5707D2C2D60996DA7F4EB4BC69190CEC6D82A4A`; build PASS, LocalDB 41/41, SPEC006 23/23, SPEC005 43/43, SPEC004 7/7; tar SHA `1711DA954B2CED886C263735168E82C3792B39E055BE7314F7A83EB75A964AF4`, no preparado. |
| E-006-QA-11 | `TEST_REPORT.md` TEST-006-015; `evidence/TESTER-T041-build.txt`, `TESTER-T041-LocalDB.txt` | Tester; rebuild y T041 independiente en LocalDB efímera | 41 PASS/0 FAIL; CT-49/50 PASS A sintético; sin SQL DEV ni datos reales. |
| E-006-CHAT68-02 | `evidence/CHAT68_MATRIX_20261202.md` | Coordinator; matriz 68 con actualización T041 y totales | Global: 0 PASS/44 PARTIAL/24 BLOCKED; C: 68 BLOCKED. B suite total 22/22 PASS, no verificación de contenido exacto. |
| E-006-DEV-24 | `DEV_REPORT.md` DEV-006-032; `evidence/T041-final-LocalDB-r2.txt`, `T041-final-r2-SPEC006.txt`, `T041-final-r2-SPEC005.txt`, `T041-final-r2-SPEC004.txt`, `DEV-T041-build.txt`; package r6 | Development; T041 final “Todas”/aclaración/caducidad | Controller SHA `EC93A4716A604A34CFACC10E8D4DF012C38B34874F799B458CFA187584C5F9D0`; LocalDB 41/41; regresiones 23/23, 43/43, 7/7; package SHA `7C8C67AD5C74EA7A8BF05D6DB40CBCF048ED203A10FF4881845E85F7F73D8B65`, no preparado/desplegado. |
| E-006-QA-12 | `TEST_REPORT.md` TEST-006-016; `evidence/TESTER-T041-r2-build.txt`, `TESTER-T041-r2-LocalDB.txt` | Tester; retest independiente T041 final | Build PASS; LocalDB 41 PASS/0 FAIL; CT-49/50 PASS A sintético; no DEV/SQL real. |


| E-006-COORD-04 | `evidence/CHAT68_MATRIX_20261202.md`; `evidence/DEV-T041-r2-build.txt` | Coordinator; corregir evidencia del renglón 61 y recapturar build final | Capa A=22 PASS/23 PARTIAL/23 BLOCKED; build `Mantarraya.Auth.Api.Tests.csproj` PASS con 6 avisos/0 errores. Reportes Development históricos preservados; paquete r6 SHA-256 `7C8C67AD5C74EA7A8BF05D6DB40CBCF048ED203A10FF4881845E85F7F73D8B65`, 145 entradas, 0 rutas prohibidas. |

| E-006-QA-13 | `TEST_REPORT.md` TEST-006-017; `evidence/TESTER-Chat68-visual-diff-20261202.md`; `evidence/TESTER-Chat68-{Preflight,rerun,LocalDB,SPEC006}-20261203.txt`; carpetas `retest-{Preflight,All}-20261202-233804/233222/` | Tester; capas A/B, cotejo visual Q-003 y preflight C | A: 41/41 LocalDB, 23/23 SPEC006; B: Preflight 3/3 y All 22/22; CT-006-23 FAIL por padding, fuente Inter visual PARTIAL; C 68 BLOCKED por puertos 4200/15009/11433 cerrados, identidad/fixture ausentes. Sin cuenta real, Google, SQL DEV ni cambios externos. |
| E-006-COORD-05 | `evidence/CHAT68_MATRIX_20261202.md`; snapshots `snapshots/TEST-006-017-before-20261202/` | Coordinator; anexar evidencia de Chat68 por capa y corrección de renglón 61 | Totales conservados: global 0/44/24; A 22/23/23, B 2/36/30, C 0/0/68. Ningún caso integrado promovido por evidencia sintética. |
| E-006-DEF-09 | `DEFECTS.md` DEF-006-009; `QA_COVERAGE.md` CT-006-23 | Tester; diferencia comprobada con PreClinic Angular | Expected padding 4×7.2 px, observed 3.675×6.825 px; Development corrige según fuente original y Tester retesta. Inter queda sin verificación render offline. |
| E-006-DEV-25 | `DEV_REPORT.md` DEV-006-033; `evidence/DEV-Chat68-Badge-All-20261203.txt`; `evidence/suite-All-20261202-234318/` | Development; corrección local de padding/alineación Badge según Q-003 | Angular harness build PASS + 22/22 smoke; candidateId `spec006-angular-20261202-234318`, manifest SHA `DA67FAADCB517C621A80912B3F7A64E4F027FE70745CCA5652F383985ED9CD1A`; computed padding `4px 7.2px`, vertical-align middle. Espera retest Tester; Inter render fallback y C bloqueada. |

| E-006-QA-14 | `TEST_REPORT.md` TEST-006-018; `evidence/TESTER-Chat68-Badge-{Preflight,All}-20261203.txt`; `evidence/retest-{Preflight,All}-20261202-234507/234527/`; `evidence/TESTER-Chat68-visual-diff-20261202.md` | Tester; retest exacto de candidato, Chat68 sintético por capas y CT-23 | Candidate SHA `DA67FAADCB517C621A80912B3F7A64E4F027FE70745CCA5652F383985ED9CD1A`; Preflight 3/3 + All 22/22 PASS; CT-23 PARTIAL (padding/alineación corregidos, Inter fallback y estados/foco pendientes); C 68 BLOCKED. Sin sesión personal, secretos, SQL ni producción. |
| E-006-COORD-06 | `evidence/CHAT68_MATRIX_20261202.md`; `CURRENT_TASK.md` | Coordinator; conciliación de evidencia TEST-006-018 y handoff | Matriz añade resultados A/B/C y responsables/requisitos mínimos; conteos globales siguen 0/44/24, A 22/23/23, B 2/36/30, C 0/0/68. READY_FOR_QA=NO; SPEC006 abierto. |

| E-006-DEV-26 | `DEV_REPORT.md` DEV-006-034; `evidence/DEV-r6-Preparar-20261203.txt`, `evidence/DEV-r6-Enviar-20261203.txt` | Development; preparación/envío de r6 a mantarraya-dev `.188` | Paquete SHA-256 `7C8C67AD5C74EA7A8BF05D6DB40CBCF048ED203A10FF4881845E85F7F73D8B65`; prepare/send exit 0; imagen manifest reportado `sha256:b63fa74939011aa8c529aa9cb93cd8b08719d32653ec5c4595006cac972f0441`; Swagger validado; sin rollback. |
| E-006-QA-15 | `TEST_REPORT.md` TEST-006-019; `evidence/TESTER-r6-DEV-smoke-20261203.txt` | Tester; comprobación independiente postdeploy | Swagger RAG-MarVirtual HTTP 200; ruta chat presente; POST anónimo sintético 401; Angular `4200` cerrado. Disponibilidad parcial verificada; C funcional bloqueada por canal/fixture. |
| E-006-COORD-07 | `evidence/CHAT68_MATRIX_20261202.md`; `CURRENT_TASK.md`; `AUTHORIZATIONS.md` | Coordinator; registro de aprobación exacta y cambio del estado de integración | r6 aprobado y activo; la disponibilidad ya no está bloqueada, pero los 68 flujos siguen C BLOCKED. Conteos 0/44/24 sin cambio; SPEC no cerrado. |

| E-006-COORD-08 | `DEV_REPORT.md` DEV-006-035; `TEST_REPORT.md` TEST-006-020; `evidence/DEV-r6-preflight-safe-checks-20261203.txt`; `evidence/TESTER-r6-DEV-smoke-20261203.txt` | Coordinator/Tester; corrección postdeploy de la conectividad y estado de SQL preflight | API/Swagger y TCP 15009/11433 disponibles; Angular 4200 cerrado. No se ejecutó SQL: SSMS abierto y almacén Get-Secret ausente. C funcional 68 BLOCKED. Requisitos mínimos registrados; sin secretos ni datos personales. |

| E-006-QA-16 | `TEST_REPORT.md` TEST-006-021; `evidence/TESTER-Chat68-keyboard-20261203.json`; `evidence/TESTER-Chat68-keyboard-smoke.mjs` | Tester; activación por teclado en UI sintética | PASS Enter/Espacio sin envío en harness fuente workspace servido aislado; el manifest DA67FAAD… es sólo referencia, no se sirvió el CandidatePath estático; CT-006-24 PARTIAL hasta Tab/nombre/foco visual. |


| E-006-QA-17 | `TEST_REPORT.md` TEST-006-022; `evidence/TESTER-angular-proxy-20261203.txt` | Tester; smoke Angular y proxy API posterior a activación de `localhost:4200` | UI HTTP 200; proxy chat con POST anónimo HTTP 401; listener `::1`; no identidad, consulta ni SQL. Availability resuelta; CT-27 C sigue bloqueada por identidad/fixture. |
| E-006-COORD-09 | `CURRENT_TASK.md`; `evidence/CHAT68_MATRIX_20261202.md` | Coordinator; reconciliación del insumo 1 | Angular/proxy verificados por Tester; conteos de Chat68 sin cambios. |
| E-006-DEV-27 | `DEV_REPORT.md` DEV-006-037; `evidence/DEV-T042-deploy-20261203.txt` | Development; envío autorizado del paquete T042 a DEV y comprobación Swagger | Tar SHA `22E06AB878C618D7227B20DA46AE3E2815A278373052BAA3CEE9EE3F949CC640`; Preparar/Enviar exit 0; manifest `sha256:a8150bc64e05ec94da92706af7c1c38d52a443c17b5682dd8f728581f86832df`; Swagger HTTP 200/v1 y ruta chat presente; sin rollback. La QA funcional Tester queda pendiente por identidad/fixture sintéticos. |
| E-006-COORD-10 | `CURRENT_TASK.md`, `QA_COVERAGE.md`, `evidence/CHAT68_MATRIX_20261203.md`; `evidence/COORD-Chat68-access-preflight-20261203.md` | Coordinator; acceso y preflight para Chat68 | Challenge ELFARO HTTP 200 y chat anónimo 401; sin sesión ADMIN. SQL no consultado por SSMS abierto. Sin fixture/reset DEV. C 68 BLOCKED; Secret Manager identidad, cierre temporal de SSMS, seed/reset verificado y smoke Tester requeridos. |

| E-006-COORD-11 | `evidence/COORD-ChatQA-login-check-20261203.md`; `CURRENT_TASK.md`; Q-018 | Coordinator; comprobar identidad de Secrets tras instrucción PO | Proxy login 401; consulta parametrizada no halló registro/membresía ELFARO en DEV; no token/chat/DML. Cuenta de la captura distinta. Fixture aislado sigue pendiente. |

| E-006-COORD-12 | `evidence/COORD-ChatQA-login-corrected-20261203.md`; `CURRENT_TASK.md`; `QA_COVERAGE.md` | Coordinator; retest de la entrada QA corregida | Login proxy DEV 200; rol efectivo ELFARO FARO_ADMIN preservado; única sesión de smoke revocada. No chat. Permiso servidor para DB aislada insuficiente; DBA requerido. |

| E-006-QA-18 | `TEST_REPORT.md` TEST-006-024; `evidence/TESTER-ChatQA-auth-preflight-20261203.json`; `evidence/TESTER-ChatQA-auth-preflight.mjs` | Tester; login y arranque en Edge headless aislado contra Angular→proxy DEV | Login/refresh/my-screens/logout HTTP 200; campo chat visible; cero mensajes/selecciones; ninguna pregunta enviada. CT-52 PASS acotado; CT-51 PARTIAL y CT-53 BLOCKED hasta fixture sintético aislado. |
| E-006-COORD-13 | `CURRENT_TASK.md`; `QA_COVERAGE.md`; `snapshots/COORD-006-TESTER-preflight-before-20261203/` | Coordinator; registrar resultado Tester y reconciliar estado | C=68 BLOCKED; `READY_FOR_QA=NO`, `QA_PASSED=NO`. |

| E-006-DEV-28 | `DEV_REPORT.md` DEV-006-038; `tests/Invoke-Spec006DevFixture.ps1`; `tests/fixtures/Chat68.SharedDev.sql`; `evidence/DEV-Chat68-SharedFixture-preflight-20261203.md` | Development; preparar loader aditivo `Load/Reset/Verify` para la DB DEV compartida | Preflight sólo lectura PASS con SSMS cerrado; parser PowerShell/T-SQL PARSEONLY PASS. Load posterior BLOCKED antes de sqlcmd porque SSMS estaba abierto; no hubo DML. T045 parcial. |
| E-006-COORD-14 | `CURRENT_TASK.md`; `QA_COVERAGE.md`; `spec.md`, `plan.md`, `tasks.md`, `test-plan.md`, `analysis.md` | Coordinator; registrar el ajuste de destino solicitado por PO y resolver contradicciones históricas | API T042/`MarVirtualDb_Dev` compartida; suite integrada queda bloqueada hasta loader y smoke. C=68 BLOCKED. |
| E-006-DEV-29 | `DEV_REPORT.md` DEV-006-039; `tests/Invoke-Spec006DevFixture.ps1`; `tests/fixtures/Chat68.SharedDev.sql` | Development; validar sintaxis final e intentar `Load` | PARSEONLY PASS; guard detuvo `Load` al detectar SSMS antes de `sqlcmd`; sin conexión SQL ni DML. |
| E-006-QA-19 | `TEST_REPORT.md` TEST-006-025; `evidence/TESTER-ChatQA-reset-smoke.mjs` | Tester; preparar smoke de repetibilidad Angular→API DEV | Sintaxis Node PASS; runner no ejecutado porque fixture no está cargado. No acredita integración. |
| E-006-DEV-30 | `DEV_REPORT.md` DEV-006-040; `CURRENT_TASK.md` | Development; segundo intento de `Load` | Guard SSMS abortó antes de sqlcmd en el contexto de loopback; sondeo regular posterior no vio el proceso. Sin DML; requerir cierre sostenido de SSMS. |
| E-006-DEV-31 | `DEV_REPORT.md` DEV-006-041; `CURRENT_TASK.md` | Development; reintento tras actualizar el túnel | `127.0.0.1:11433` acepta TCP; SSMS abierto para el runner; `Load` abortado antes de SQL. Sin DML ni validación autenticada de `192.168.3.182`. |
| E-006-DEV-32 | `DEV_REPORT.md` DEV-006-042; `CURRENT_TASK.md` | Development; intento tras confirmación del usuario | El runner vio SSMS activo contra `MarVirtualDb_Dev` y abortó antes de SQL; túnel TCP abierto. Sin DML. Se requiere cierre sostenido de SSMS. |

| E-006-DEV-33 | `DEV_REPORT.md` DEV-006-043; `evidence/SPEC006-T044-20261203-r1.tar.gz`; `evidence/DEV-T044-staging-manifest-20261203.json`; `evidence/DEV-T044-SPEC006-20261203.txt`; `evidence/DEV-T044-SPEC005-LocalDB-20261203.txt` | Development; resolución `SCREEN_ROLE` para las dos frases por rol/aplicación y referencias ROLE compuestas | API T044; paquete/controller SHA y regresiones locales registrados. Sin SQL/SP/esquema/permisos. QA integrado se consigna separado. |
| E-006-QA-21 | `TEST_REPORT.md` TEST-006-026; `evidence/TESTER-Chat68-DEV-T044-final11-20261203.json`; corrida `...final2...json` | Tester; retest desde Angular autenticado, Edge aislado, fixture DEV | R1/R2/R3 PASS; login/logout y Reset/Verify PASS; suite completa 68 HTTP 200 con cotejo funcional por fila aún pendiente. |
| E-006-COORD-15 | `test-plan.md` CT-006-54; `DEFECTS.md` DEF-006-011; `CHAT68_MATRIX_20261203.md`; `CURRENT_TASK.md` | Coordinator; agrega criterio exacto, registra corrección y reconcilia estado | CT-006-54 PASS; `READY_FOR_QA=YES` / `IN_QA=YES` para T044 y pruebas disponibles; QA global y cierre continúan pendientes. |
| E-006-QA-20 | `TEST_REPORT.md` TEST-006-027; `evidence/TESTER-ChatQA-reset-smoke-20261203.json` | Tester; repetibilidad de consulta sintética en Angular→API T044 | Consulta HTTP 200 → Reset/Verify PASS → repetición HTTP 200; hashes idénticos; login/logout 200; CT-53 PASS. |

| E-006-QA-22 | `TEST_REPORT.md` TEST-006-028; `evidence/TESTER-Chat68-content-review-20261203.md`; `evidence/TESTER-Chat68-DEV-T044-final11-20261203.json` | Tester; cotejo Chat68 con resumen de la respuesta y DB DEV | Verify fixture PASS; SELECT agregados read-only; 2 PASS acotados / 60 PARTIAL / 6 FAIL. No se guardaron filas personales. | 
| E-006-COORD-16 | `DEFECTS.md` DEF-006-012..014; `evidence/CHAT68_MATRIX_20261203.md`; `CURRENT_TASK.md` | Coordinator; registra fallas genéricas de catálogo, tipo de relación HINEBA y aclaración de homónimos | Handoff a Development para corrección dentro de SPEC006; caso 65 requiere definición PO. QA no aprobado. |

| E-006-COORD-17 | `CURRENT_TASK.md`; `CHAT68_MATRIX_20261203.md`; `TEST_REPORT.md`; `evidence/TESTER-Chat68-content-review-20261203.md` | Coordinator; aplicar precisión PO para caso 65 | “A qué tienen acceso” se excluye; sólo lista usuarios HINEBA. 15 observados y 15 en DB; sin roles/pantallas. Cotejo de nombres queda PARTIAL. |
