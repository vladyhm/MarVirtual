# Estado vigente — Coordinator, SPEC006 / fix36

**Fecha/zona:** 2026-12-06 · America/Mexico_City. **Nivel:** L3. **SPEC:** abierto. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`. Los dictámenes quedan vinculados a su candidata y ejecución.

## Candidata activa en DEV

- **fix36 activo en DEV:** paquete SHA-256 `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`; tag `mantarraya-dev:rel-ad8386eaa2505a8b1bec770e61ccb8cf58602a623ae3fe3abc4d00e1288473de`; manifest activo `sha256:ab43debf9605e40738a64c9253aa2bdd15a061a753c12aadc4b890e261e5bab6`. Preparar/Enviar/Estado y Swagger PASS. fix35 SHA `60A9C2FDE02F2E9DA9DEF321454015D39F571A6D6D06758C51B814C17A32D332` queda como candidata de T072/T073 y Chat68 históricos, no equivale a fix36.
- **T072/T073:** Development T072 API fix35 PASS 30/30. Tester T073 Angular fix35 PASS 60/60 formulaciones, 30/30 pares equivalentes y Foundry=0; los 30 sentidos Q023 PASS, incluidos los cotejos focales de párrafo DOM (07/11/19) y grupos AppA/AppB con hijos visibles (15/17). Fix34 histórico no transferible.
- **Chat68:** En fix35 hay PASS focal Tester en 09/10, 21/22/27/39/50/57; el inventario sigue incompleto y no equivale a reconciliación 68/68. No mezclar con fix34.
- **Bloqueos PO:** T056 no-match y caso51 siguen pausados hasta que el PO use la Mac; caso52 depende de 51.

## Conciliación y autorización

T072/T073 de Q023 autorizan validación de API DEV y QA independiente Angular en los límites ya aprobados. Development T072 fix35 pasó 30/30 y habilita el QA T073 independiente; fix34 permanece histórico. No se autoriza por esto reabrir otros casos Chat68, cambiar SQL/SP, fixture, Foundry, permisos, UI o producción.

## Tabla vigente única de pendientes

**Actualización COORD-006-164 · 2026-12-06 · America/Mexico_City.** T072 API 30/30 y T073 Angular 60/60 PASS en una misma candidata fix36; Chat68 14/47 PASS focal fix36. Coordinator confirmó a Tester el siguiente bloque ejecutable de Chat68 en fix36: 03, 09–13, 15, 17, 21–22, 25–27, 34–41, 43–46, 48–50, 53–59, 61, 63–64; el preflight/consultas de esa tanda aún no tienen nuevo resultado. Se excluyen explícitamente 14/47 ya PASS; 42/65–68 baseline/oráculo incompleto; 51/52 pausados/dependientes; 04–08, 16–20, 23–24, 28–33, 60 y62 sin expected/precondición listos. T056/caso51 siguen en pausa PO. Mantener estados por SHA; QA global/cierre siguen NO.

| Pendiente | Responsable | Estado | Siguiente acción | Evidencia |
|---|---|---|---|---|
| Chat68 casos 11/12/13/36/37/38 | Tester | PASS focal únicamente fix35; no transferible a fix36. Casos14/47 tienen nuevo PASS focal fix36 en filas separadas. | Retestar en fix36 solo después de que Tester confirme expected/precondiciones listos para la reconciliación Chat68; no repetir 14/47. | TEST-006-109 addendum histórico fix35 SHA `7152933D995259CBB9E4CE30731E10C47F3C686B2F71D1A2039B1B55C3AD4AAD`; fix36 candidato SHA `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`.
| Chat68 casos independientes fix36: 03, 09–13, 15, 17, 21–22, 25–27, 34–41, 43–46, 48–50, 53–59, 61, 63–64 | Tester | ASIGNADO; Coordinator confirmó la lista tras revisar expected/precondiciones. Ejecución nueva todavía pendiente. | Preflight propio fix36/Angular→API y retest secuencial por caso/formulación. Validar expected, filtros/dirección, resultado, refs/cardinalidad/selección y Foundry. Si un caso muestra expected incompleto, bloquear solo ese caso antes de consultar y continuar el resto. Mantener por SHA, cero cambios de datos/fixtures/producto. | fix36 paquete SHA `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`; T072 `7DD504771E32D78A1B288DD73DC57909A1F8159FBC2C27B22F091118B0D16250`; T073 final `49EF163D4A2C0DC830B41DED3A7016CB23CADE57C5FACC7C4188572A84FC94AA`; lista según TEST-006-096 y expected vigente revisados por Tester.
| Chat68 caso14 F1/F2 | Tester | PASS focal TEST-006-111 Angular DEV en fix36: F1/F2 ROLE_USER, mismos filtros/resultados, una ref ROLE, Foundry=0. F1 tuvo una repetición instrumental para capturar header; F2 no se repitió. | Conservar PASS focal por formulación/SHA. No reabrir sin evidencia nueva; continuar con T072 API fix36 y luego T073 independiente sobre la misma candidata. | Evidencia `evidence/TESTER-Chat68-cases14-47-fix36-adjudication-20261206.json` SHA `4E75495F19E4A21BB98367796DC6126765AD6EB2A9F2D9E3A6CB3AF48F9BE3D9`; TEST_REPORT SHA `A20B2CE08F1314A75F283DD5F39B70C8F28CC421C4754F53ED91FB36222B6254`; QA_COVERAGE SHA `6B4DA601236AF3D18AC31D300C19DE5672B91FDF35D03D2460E7E5B6E4FE3C2F`; fix36 SHA `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`.
| Chat68 caso47 — proyección de referencias | Tester | PASS focal TEST-006-111 Angular DEV/fix36: respuesta visible con ROLE en `selectableContent.groups[].heading` y SCREEN en `groups[].items`, tipos/IDs distintos, HTTP200 y Foundry=0. | Conservar PASS focal por SHA; no reabrir sin evidencia nueva. | Evidencia `evidence/TESTER-Chat68-cases14-47-fix36-adjudication-20261206.json` SHA `4E75495F19E4A21BB98367796DC6126765AD6EB2A9F2D9E3A6CB3AF48F9BE3D9`; TEST_REPORT SHA `A20B2CE08F1314A75F283DD5F39B70C8F28CC421C4754F53ED91FB36222B6254`; QA_COVERAGE SHA `6B4DA601236AF3D18AC31D300C19DE5672B91FDF35D03D2460E7E5B6E4FE3C2F`; fix36 SHA `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`.
| T072 — API catálogo fix36 | Developer | PASS 30/30: 19/19 relaciones exactas; 11/11 límites con mensajes/cero refs correctos; Foundry=0; runtime/source comparado 127/127 archivos. | Conservar PASS en fix36. No trasladar T072 fix35. | Fix36 SHA `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`; manifest `sha256:ab43debf9605e40738a64c9253aa2bdd15a061a753c12aadc4b890e261e5bab6`; evidencia API `evidence/DEV-Q023-T072-api-exactdata-fix36-full-20261206.json` SHA `7DD504771E32D78A1B288DD73DC57909A1F8159FBC2C27B22F091118B0D16250`; runner SHA `F65AAAB388A11D5839AF390F933642137E0318DB0BA918E59989EA72112295FE`; DEV_REPORT addendum SHA `14F92B47B1737EFD82E08AF23730967D86937BF1BE5048B7D2DB878DE62C0BEE`.
| T073 — matriz de 60 formulaciones | Tester | PASS fix36: 60/60 formulaciones, 30/30 pares equivalentes, Foundry=0/60; sin FAIL/PARTIAL/BLOCKED. Los 38 FAIL iniciales fueron errores del comparator y se corrigieron en adjudicación offline; raw original preservado. | Conservar dictamen fix36; no trasladar PASS fix35. | Adjudicación final `evidence/TESTER-Q023-T073-fix36-final-adjudication-20261206.json` SHA `49EF163D4A2C0DC830B41DED3A7016CB23CADE57C5FACC7C4188572A84FC94AA`; raw 60 SHA `BF0DF1D050F21BCB5C13291CAE4C6BCBEEDAAFD77AB676F9BCCFBA3F5E0A905B`; suplemento 10 SHA `ACFE48C5A0D8DF5EE0E4E102D2B3B06451E9B19D4EFB25DEA2FDEAF569540ABA`; preflight SHA `D8A841AFBA730E312771E771A2EEECBCCDBFB1768097DB6704F1615867D162B9`; fix36 SHA `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`.
| Chat68 casos 09/10 — retest focal | Tester | PASS focal únicamente fix35; no transferible a fix36. | Retestar en fix36 sólo al confirmar que el expected y la precondición de homónimos siguen vigentes para reconciliación Chat68. | TEST-006-108 histórico fix35 SHA `1F0A4F8085D567500CE341A221D6EC3F38CEEBFD139F95256599F0FB4100E7CF`; fix36 SHA `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`.
| Q023-15/17 — diagnóstico de comparator | Developer | CERRADO; sin defecto de producto ni patch. Tester confirmó en Angular los grupos AppA/AppB y sus hijos esperados. | Sin trabajo adicional. Mantener el hallazgo como mejora de evidencia del comparador, no como defecto. | DEV addendum SHA `7ACEEB24C4D9B9FF926877DE76DE283659FFFDDC90BC81E0B676EE3ACAF9DAB6`; diagnóstico SHA `CE4163485B52FBB7579B127FB08FD74F051FE55542622A48DDEF55886DFF5EFF`; T073 final PASS fix35 SHA `732B1DDB71A584ECB0DCEFCC2D2365AD3913A7DF7C883B8A3FC1A0CDE30EDAA0`.
| Chat68 casos 21/22 | Tester | PASS focal únicamente fix35; no transferible a fix36. | Retestar en fix36 si expected/precondiciones siguen aprobados según la matriz. | TEST-006-106 histórico fix35 SHA `73E95E14B9951E5B988A8059B76740075A78D94C697AEF3B25D143DC2EEAF014`; fix36 SHA `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`.
| Chat68 caso 50 | Tester | PASS focal únicamente fix35; no transferible a fix36. | Retestar en fix36 si expected/precondiciones están aprobados, usando flujo sintético y sin cambiar fixtures/datos. | TEST-006-106 histórico fix35 SHA `73E95E14B9951E5B988A8059B76740075A78D94C697AEF3B25D143DC2EEAF014`; fix36 SHA `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`.
| Chat68 caso57 — answer frente al bloque de respuesta | Tester | PASS focal únicamente fix35; no transferible a fix36. | Retestar en fix36 si expected/precondiciones están listos; comparar answer con párrafo dedicado, referencias aparte. | TEST-006-104 histórico fix35 SHA `76A98E76D0793698110151E391BB03B804156DCC98855F87B4DFEF75CC30795A`; fix36 SHA `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`.
| Chat68 caso27 — catálogo general COMPANY | Tester | PASS focal únicamente fix35; no transferible a fix36. | Retestar en fix36 al confirmar que expected de catálogo de cinco compañías continúa vigente. | TEST-006-101 histórico fix35 SHA `D7DFB48F0C551D971E2C3617C1A0E3282DDDA4B0E2CC7AFA607DA865D10E9389`; fix36 SHA `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`.
| Chat68 caso39 — catálogo general COMPANY con formulación equivalente | Tester | PASS focal únicamente fix35; no transferible a fix36. | Retestar con caso27 en fix36 si expected/precondición siguen aprobados. | TEST-006-101 histórico fix35 SHA `D7DFB48F0C551D971E2C3617C1A0E3282DDDA4B0E2CC7AFA607DA865D10E9389`; fix36 SHA `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`.
| TEST-006-100 — inconsistencia de resumen | Tester | CORREGIDA documentalmente; 8 casos 2 PASS/3 FAIL/3 PARTIAL; sin reejecución. | Sin trabajo adicional; conservar hashes nuevos y estados por caso. | Adjudicación SHA `D6F60E0A1720D4EA3CF6870441ABF242A68BF9666D6300BB142231086BE28D08`; TEST_REPORT SHA `AD71274054B33E787792350E795B60133575D76C684DACF227595ACB9EA2C55B`; QA_COVERAGE SHA `AD838CDDCE4D167AB1B262606F27E487D5F52861D1A530E2F6B0ADF7F4109D21`. |
| Chat68 PARTIAL fix34 no repetidos | Coordinator / Tester | 21/22/50 conservados PARTIAL; criterios y brechas documentados. | Esperar siguiente candidata y colector corregido; luego habilitar sólo el cotejo focal necesario. No volver a ejecutar consultas fix34 para “arreglar” evidencia. | Conciliación `evidence/COORD-006-Chat68-fix34-TEST-006-100-reconciliation-20261205.md`. |
| Chat68 — casos 04–07 | Coordinator | Bloqueados: 04 depende del resultado de 03; 05–07 carecen de expected completo de pantallas por aplicación. | Tras caso03, fijar expected del seguimiento «Delgado» desde el resultado seleccionado. Para 05–07, dejar una lista sintética aprobada por aplicación (labels/códigos y conteo) antes de Tester; sin esos datos, no ejecutar ni inferir por conteo histórico. | Matriz `CHAT68_MATRIX_20261203.md`; TEST-006-096. No hay cotejo de contenido en fix34. |
| Chat68 — casos 16–20 | Coordinator | Bloqueados por expected de descripción/roles y membresías no fijado; 18 además listaría cuentas reales. | 16–17/20: resolver nombre de entidad y publicar baseline sintético exacto de roles/descripción. 19: publicar los vínculos HINEBA-compañía→aplicaciones. 18: requiere conjunto aislado sólo sintético; no listar usuarios reales. | Matriz Chat68; CT-006-27/31/32; TEST-006-096. No hay contenido funcional acreditado en fix34. |
| Chat68 — casos 23–24 | Coordinator | Bloqueados por falta del baseline exacto pantalla→roles para ConsultaCatalogo, con aplicación HINEBA. | Publicar el conjunto sintético de roles esperado y sus etiquetas/códigos por pantalla; luego habilitar Tester. | Matriz Chat68; CT-006-13; TEST-006-096. |
| Chat68 — casos 28–33 | Coordinator | Bloqueados: 28/33 no tienen el set completo de aplicaciones comparable en una sola corrida; 29/30 no conservan el set de pantallas/roles; 31/32 exponen datos de usuarios/dispositivos sin baseline sintético seguro. | Definir sets exactos seguros para 28–30 y 33, incluyendo la aplicación huérfana vigente; para 31/32 limitar el oráculo a referencias sintéticas y excluir datos personales/tokens antes de habilitar. No reutilizar el PASS focal Q021/T061 como QA fix34. | TEST-006-096; CT-006-27; Q021/T061; la evidencia T061 es anterior a fix34 y no persiste valores para comparar aquí. |
| Chat68 — caso 60 | Tester | Bloqueado por caso51; requiere una referencia DEVICE sintética seleccionable. | Esperar caso51 y ejecutar después sólo si 51 produce el DEVICE01 aprobado y no expone token/ID sensible. | Matriz Chat68; runner aprobado de dispositivos; caso51 en pausa PO. |
| Chat68 — caso 62 | Coordinator | Bloqueado: la ejecución anterior inició desde listado general, no desde la aclaración empresa/aplicación que requiere la matriz. | Fijar primero en la matriz el prompt de aclaración, la opción elegida y el filtro que debe conservarse; después será independiente de la Mac. | TEST-006-096 y matriz caso62; no hay secuencia válida. |
| Chat68 — casos 65–68 | Coordinator | Bloqueados: 65 consulta usuarios reales; 66–68 pertenecen a flujo legado retirado sin equivalente sintético ejecutable aprobado. | No exponer cuentas. Determinar en el alcance existente si 65 se limita al fixture sintético y si 66–68 verifican sólo el Explorer vigente; si eso cambia criterio, dejar decisión al PO, no inventar equivalentes. | Matriz Chat68; auditoría de flujos retirados; TEST-006-096. |
| T056 no-match v5 | PO (Vladimir) | En pausa expresa hasta que el PO pueda usar la Mac. | Reanudar sólo con la intervención Mac ya pendiente; no repetir el diagnóstico anterior ni cambiar Foundry/pin por hipótesis. | TEST-006-065/094 y smoke fix32 son evidencia de otras SHAs, no de fix34. |
| Caso51 — HTTP 503 dispositivos | PO (Vladimir) | En pausa expresa hasta que el PO pueda usar la Mac; tramo anterior terminó `SIN_COINCIDENCIAS`, sin root cause. | Al regresar, reproducir una vez el caso sintético y devolver sólo la excepción/código saneado de `mantarraya-dev` para esa nueva ventana, o `SIN_EVENTO_DE_APLICACION` más status HTTP. No repetir el filtro de la ventana anterior. | `evidence/DEV-Chat68-case51-log-correlation-20261205.md`. |
| Caso52 — consulta inversa de dispositivo | Tester | Bloqueado por caso51 y ausencia de referencia DEVICE seleccionable. | Esperar a que caso51 genere la referencia sintética aprobada; después cotejar sólo la explicación de límite, sin usuario, SQL ni Foundry. | `evidence/TESTER-Chat68-case52-expected-adjudication-20261205.json`. |
| Cierre SPEC006 | Coordinator | No listo; quedan casos Chat68 bloqueados, T056/caso51/caso52 y reconciliación final. | Mantener abierto; `QA_PASSED=NO`, `READY_TO_CLOSE=NO`; sólo cerrar gates sobre una candidata final común. | TEST-006-096 fix32 adjudicación SHA `94BF37FE07479C65F06C553BDD7CD81767965567A1815B84C7732137C21F38B3`; fix34 y QA por caso indexados. |

### Coordinator — fix35 handoff de QA — 2026-12-06

Developer terminó y desplegó fix35. Evidencia técnica: `evidence/DEV-Chat68-fix35-verification-20261206.json` (SHA `10A4D6C147F2898C2B7DB09921C4F76D7275F05BEE086F487F813D8F9ABEB6E0`) y smoke API normal `evidence/DEV-Chat68-cases27-39-57-fix35-api-rerun2-20261206.json` (SHA `9BD84431D88F9D341DF43A5E09D7B9F202CE3EC83BAD06FC3723AAE11575F2B1`); reporte Development en `DEV_REPORT.md` SHA `9A8F4A162C3B7FCA84CAF59718119FADED9377680BA831F6DAD5B97FC72E4D52`. SHA paquete fix35 `60A9C2FDE02F2E9DA9DEF321454015D39F571A6D6D06758C51B814C17A32D332`; manifest `sha256:d78ad9df42bb5bff73acf9b264c252dd8683358f016eebb0d4c724b1787eb4bb`. Handoff a Tester enviado en Tribu 06; Tester terminó TEST-006-101 secuencialmente en Edge aislado con Angular standard/proxy DEV, login/logout 200, paquete fix35 rehashado coincidente. Casos 27/39 PASS focal; caso57 FAIL focal porque la respuesta visible difiere de `answer`, aunque referencias/IDs/email-only/no-send y Foundry=0 pasan. Angular quedó liberado. Evidencia saneada y hashes de Tester están indexados; Developer recibe diagnóstico/corrección focal de caso57. Los PARTIAL 21/22/50 permanecen en cola para después de liberar el navegador. Esta entrega no altera los dictámenes fix34 de T072/T073, ni desbloquea T056/caso51/caso52.

### Coordinator — TEST-006-101 fix35 — 2026-12-06

Tester ejecutó los casos en secuencia sobre Angular DEV/fix35. Caso27 PASS focal: catálogo COMPANY global, 5/5 nombres, 5 referencias COMPANY y respuesta visible igual a API, Foundry=0. Caso39 PASS focal con el listado equivalente. Caso57 FAIL focal: referencias USER email-only, IDs, fichas e inserciones correctas, dos selecciones sin enviar/solicitudes extra y Foundry=0; `fullAnswerRenderedUnchanged=false`. Tester detuvo Angular al terminar. TEST_REPORT SHA `7BEBB5BB9A8A08F895D6413542231B12679CB877C9DB1377EDBA2A8F8453C1A1`; QA_COVERAGE SHA `2F5E070130EA674D3741B33367665B30C2C8E574586E25E0D4A4988B262B9525`; runner SHA `73BA238BA32178F10E2CDD974DBD464E2A77BEE74D6A991F1F9DC8F142FA53F8`; evidencia saneada SHA `D7DFB48F0C551D971E2C3617C1A0E3282DDDA4B0E2CC7AFA607DA865D10E9389`. QA/cierre global siguen NO.
### Coordinator — paralelización controlada post TEST-006-101 — 2026-12-06

Tester confirmó inicio de los casos independientes 21→22→50 en fix35, con preflight propio, comparador listo y uso secuencial del navegador. Developer concluyó que el comparador de TEST-006-101 midió la burbuja completa en vez del párrafo del answer; no confirmó defecto de producto ni desplegó. Regresión angular/build local 18/18 PASS. Tester revisará primero la evidencia existente de caso57 tras 21/22/50; nueva consulta solo si la evidencia no basta, separando respuesta y referencias. Casos21/22/50 se mantienen vinculados individualmente a fix35; T056/caso51 siguen pausados por PO, caso52 depende de 51. QA_PASSED=NO; READY_TO_CLOSE=NO.
### Coordinator — diagnóstico caso57 fix35 — 2026-12-06

Development trazó API→Angular: `answer` llega sin transformación a `RagChatMessage.content`; el primer párrafo renderiza ese contenido y un párrafo aparte contiene botones de referencias USER email-only. TEST-006-101 comparó el answer API con el `innerText` de la burbuja entera, por lo que el booleano `fullAnswerRenderedUnchanged=false` incluía los botones y no demuestra pérdida del answer. Regresión Angular que compara el primer párrafo y valida aparte selectables pasó 18/18; build pasó. No se modificó ni desplegó producto. Evidencia `evidence/DEV-Chat68-case57-fix35-render-diagnosis-20261206.json` SHA `9BE9539CA71D6E755CC2F529601BC515E53B5C6D9F09A11085B8CB63F5F946C5`; DEV_REPORT SHA `D00E169BA449F51B778165DEC50F1AD0B730B01E20535104BE9B17C99959A515`. TEST-006-101 FAIL se conserva hasta re-adjudicación independiente de Tester en fix35. QA/cierre global siguen NO.
### Coordinator — TEST-006-102/103 y siguientes pasos — 2026-12-06

Tester terminó 21/22/50 en fix35. TEST-006-102: 21 PARTIAL (TURNNO visible, cuatro refs ROLE, Foundry=0; `knownRoleRefCount=0`); 22 PARTIAL (cuatro nombres visibles, cuatro refs ROLE, Foundry=0; `roleLabelFlags=false`); 50 FAIL (la consulta posterior a selección devuelve `clarify`, Foundry=1 y cero aplicaciones). No cambié esos dictámenes.

TEST-006-103 re-adjudicó caso57 como PARTIAL sin nueva consulta: el FAIL previo midió la burbuja completa y la evidencia no conserva un booleano para el párrafo de respuesta dedicado. Se autorizó una consulta focal única porque la evidencia existente no alcanza; comparar answer con el primer párrafo en memoria, sin persistir texto/PII.

Developer recibe diagnóstico de caso50 sin cambiar expected ni datos; puede trabajar localmente, pero no usar/deployar API DEV mientras Tester ejecuta caso57. Coordinator revisa el oráculo 21/22 contra Q-007 y el test-plan antes de cualquier nuevo retest. T056/caso51 siguen pausados por PO; caso52 depende de 51. QA_PASSED=NO; READY_TO_CLOSE=NO.
## Historial previo conservado
# Estado vigente — Coordinator, SPEC006 / Chat68 caso 55

**Fecha/zona:** 2026-12-04 · America/Mexico_City. **Nivel:** L3. **Candidata QA:** fix07, paquete SHA-256 `F61A681EB98CF2C9461B3BAE96834FFFDD79D089A3112F5EA48E8D037598BC9C`, desplegada en `mantarraya-dev` según registro `evidence/DEV-Chat68-case55-fix07-20261204.md`; `Mantarraya-Dev.ps1 -Accion Estado` confirmó Swagger responde. Tester verificó de forma independiente el SHA local del paquete y la ruta Angular→API, pero el comando `Estado` no expone digest OCI activo.

**Dictamen vigente:** Tester registró TEST-006-046 en `TEST_REPORT.md`: caso 55 **FAIL** en Angular DEV. La API recibió la consulta sintética y devolvió HTTP 200, intent `ROLE_USER`, presentación `message`, `clarificationRequired=false`, cero referencias estructuradas USER y `X-Faro-Agent-Calls=0`; el expected requiere aclaración por dos homónimos y dos referencias USER seleccionables. Evidencia `evidence/TESTER-Chat68-case55-fix07-20261204.json` (SHA-256 `2C6E2D5213F7564708A2FD50D38EFE4086A9E8E74E1B6E92DF02393B25D757F8`). El HTTP 200 no es PASS funcional.

**Alcance de este seguimiento:** sólo caso 55 fue retestado. No se ejecutaron SQL, DML, Load/Reset, casos 42/63 ni otros gates. Se conserva independencia del dictamen Tester. Matriz de contenido: `evidence/CHAT68_MATRIX_20261203.md`; reporte independiente: `TEST_REPORT.md` TEST-006-046.

| Pendiente | Responsable | Estado / condición | Siguiente acción / evidencia |
|---|---|---|---|
| Diagnosticar por qué fix07 no aclara los dos homónimos HINEBA y corregir el caso 55 con regresión focal | Developer | FAIL; corregible dentro del alcance DEV existente | Corregir la rama de intención/datos usada por la prueba, preparar e identificar un candidato DEV; no promover el caso hasta retest independiente |
| Retestar únicamente el caso 55 en Angular DEV | Tester | Pendiente de un candidato corregido identificado y disponible | Preflight propio; verificar aclaración, dos referencias USER seleccionables y cero request por selección; conservar dictamen por expected |
| Resolver la identidad/precondición sintética del caso 63 | Coordinator | BLOCKED; opciones USER01/USER02 no corresponden al expected declarado | Alinear matriz y fixture sin inferir identidad; no retestear antes de resolver |
| Definir baseline esperado limitado al fixture del caso 42 | Coordinator | BLOCKED; el expected previo mezcla catálogo fuera del fixture | Acordar fuente sintética exacta para el cotejo; no ejecutar ni promover mientras falte |
| Completar los otros resultados funcionales de Chat68 y los CT base PARTIAL/BLOCKED | Coordinator | Pendiente; no cubierto por TEST-006-046 | Continuar por casos independientes conforme a la matriz y conservar sus dictámenes |
| Completar integración Q020 T055/T056 y reconciliar gates de SPEC006 | Coordinator | Pendiente; no se altera por esta prueba | Reconciliar después de sus evidencias; `QA_PASSED=NO`, `READY_TO_CLOSE=NO`; cierre sólo por orden expresa del PO |

**HMS de siguiente transición:** `SPEC006/L3 · Chat68 caso55 · origen: Tester TEST-006-046 · destino: Developer en API_dev → mantarraya-dev · estado: corrección pendiente · referencia: fix07 SHA y DEV/TEST evidence enlazados arriba · criterio: reproducir y corregir la aclaración de homónimos con regresión focal · límites: sin cambios SQL/SP, permisos, datos, Foundry, Angular/diseño/login, producción o infraestructura · después: candidata identificada → QA independiente Tester`. No se solicita acción manual al PO.

**Snapshot previo:** `snapshots/CURRENT_TASK-v083.md`; v052–v082 conservan estados anteriores.

---
# Estado vigente — Coordinator, SPEC 006 / Q-021 y Q-022

## Nuevo alcance Q-022 — Desarrollo en curso (aprobado por PO)

**Fecha/zona:** 2026-12-03 · America/Mexico_City. El PO solicitó unificar el
diccionario Q-021 para listados globales y consultas relacionales en Mantarraya.
Q021 permanece cerrado sólo en su aceptación focal `Q021_T061=PASS`; el estado
general de SPEC006 sigue `QA_PASSED=NO`, `READY_TO_CLOSE=NO` por Q020/Chat68 y
otros casos. Q022 es un delta L3 separado, sin implementación ni pruebas de
producto en esta etapa.

- **Artefactos propuestos:** `spec.md` FR-054..058/SC-033..036; `clarify.md`
  Q022-01..05 resueltas; `plan.md` parser determinista y contrato actual;
  `tasks.md` B-006-019/T062..T066; `tests/test-plan.md` matriz completa;
  `QA_COVERAGE.md` CT-67..70 planeados, aún no ejecutados. Analyze cotejó SPEC,
  Plan, Tasks y test-plan; se resolvió la colisión con Q020: una forma catalogable
  Q022 tiene Foundry=0 incluso con cero filas, mientras Q020 conserva el fallback
  para preguntas no reconocidas. El riesgo del filtro parcial multicolumna del SP
  quedó mitigado al validar el ancla en el lado/fila correctos; el contexto
  conserva su persistencia actual.
- **Destino y límites:** `API_dev` → `mantarraya-dev`, sólo si el delta queda
  aprobado y los gates L3 pasan. Sin cambios SQL/SP/esquema, DML directo a
  catálogo/fixture, Load/Reset, cambios de permisos, Angular/diseño/login,
  Foundry/Azure, producción, infraestructura, secretos, commit o push. Se
  conserva la persistencia vigente de mensajes/contexto. No se ejecutó ninguna
  consulta de producto.
- **Preflight pendiente para Development:** traer y comparar la fuente activa;
  confirmar preflight SQL autenticado independiente read-only en
  `MarVirtualDb_Dev`/`marvirtual_dev`; comprobar los filtros y direcciones
  exactos del SP vigente. No se hereda automáticamente un PASS previo si no
  cubre la ejecución/candidata actual.
- **Snapshot anterior:** `handoffs/006-portapapeles-visual-chat/snapshots/Q022-before-20261203/`.
- **Evento:** `COORD-006-055`; autorización de alcance registrada como
  `PO-006-Q022-001`. PO aprobó SPEC/Plan/Tasks con «adelante» el 2026-12-03;
  autoridad de implementación activa en `B-006-019`.

### T062 — preflight Development

- **Estado:** `PASS` para gates de código; fuente de Mac recuperada mediante el
  runbook `Traer` en carpeta separada. SHA del paquete recibido:
  `5C428C0911A3DC7A567FCE7B0C215F654F79512F5BC36A2FFA50C6843A3289EC`.
- **Comparación:** los 118 archivos del componente API activo de Mac coinciden
  por hash con `D:\Proyectos\API_dev`; además `Utilerias` 6/6 y
  `Hineba.AlphaInventory` 2/2 coinciden. API_dev contiene 14 archivos
  adicionales; ningún archivo activo de Mac difiere. Git/HEAD en API_dev:
  `NO_DISPONIBLE` (el directorio no es un repositorio Git).
- **SQL:** preflight autenticado de solo lectura a `127.0.0.1,11433` confirmó
  `MarVirtualDb_Dev` / login `marvirtual_dev` / usuario `marvirtual_dev`, exit 0.
  La contraseña de `DB development` estuvo únicamente en `SQLCMDPASSWORD` y
  se limpió; no quedó en argumentos ni evidencia.
- **Contrato SQL:** `MARVIRTUAL.Chat_ExploreAccess` admite exactamente
  `COMPANY_APPLICATION`, `APPLICATION_SCREEN`, `SCREEN_ROLE`, `ROLE_USER`,
  `APPLICATION_USER`, `USER_DEVICE`, `USER_VISIBLE_SCREENS`; directions LTR/RTL,
  con `USER_VISIBLE_SCREENS` usado sólo LTR. Filtros parametrizados:
  `SubjectQuery`, `CompanyQuery`, `ApplicationQuery` (máx. 100 caracteres).
  El permiso se vuelve a comprobar por `Chat_AssertFaroAdmin`. Catálogos
  generales se resuelven mediante `Chat_ListEntities` con los seis tipos
  permitidos. No se ejecutó DML.
- **Salida de gate:** T063/T064 pueden comenzar. Evidencia detallada del
  preflight, comandos y limitaciones se registra en `DEV_REPORT.md`/evidencia.

> **Q-021 T061 completado — 2026-12-03 20:32 · America/Mexico_City:** Tester emitió `PASS_Q021_T061_ACCEPTANCE` (TEST-006-037, snapshot TEST_REPORT-v019) para los criterios concretos Q021: arranque Angular autónomo; cinco catálogos no Aplicaciones + TPRefacciones; siete frases de Aplicaciones equivalentes; ambas direcciones relacionales y seguimiento; app huérfana; badge→caja con ID opaco de la misma respuesta→listado global sin filtro oculto; cero Foundry; fixture Load/Verify/Reset/Verify. Evidencias focales TEST-006-035 `TESTER-Q021-retest-20261204.json` SHA `DCF65BD95DF3DB93CB9B340BA5AFA93D87EDEEEC79EFEB114C5F0E108399751D` y TEST-006-036 `TESTER-Q021-badge-retest-20261204.json` SHA `B428405C7ED9B466DC50B7F7191F011659CD0EEB7B2D08916F48CFF916DE2A3C`; preflight independiente `TESTER-Q021-T061-preflight-20261204.json`; matriz automatizada API 1056 variantes/evidencias Development. Los agregados iniciales fallidos TEST-006-034/035 se preservan, no se reescriben. Alcance de Tester se limita a Q021: no ejecutó 187 variantes/negativos en Angular ni completó QA de todas las historias/CT SPEC006; Tester tomó SHA/digest del handoff T060, no inspeccionó OCI de forma independiente. Por tanto `Q021_T061=PASS`, `QA_PASSED(SPEC006)=NO`, `READY_TO_CLOSE=NO`; T055/T056 Q020 y otros casos obligatorios siguen abiertos.

> **Q-021 estado después de T061 (corrida 1 y retest parcial) — 2026-12-03 20:27 · America/Mexico_City:** Se conserva el `FAIL_T061_FOCUSED` inicial; QA global no pasa. En la corrida inicial HMAC contenía `entityId` response-scoped y el marker era Code, por lo que no hubo evidencia suficiente de equivalencia/orphan; no existe PASS retroactivo. En TEST-006-035, Tester corrigió el arnés: las siete frases Apps, relación A + seguimiento y presencia/ID de la app huérfana en la misma respuesta pasaron por etiqueta/inserción, con Foundry0; fixture final `Reset/Verify` PASS. El badge no se pudo observar y no se ejecutó listado global posterior. Development confirmó en Angular source que el target/handler son correctos y que la caja aparece tras el scheduler; el runner intentaba leer DOM en la misma pila después del click. Se establece `READY_FOR_RETEST` sólo para badge → caja con ID de la misma respuesta → listado global sin filtro oculto. Tester hará un único retest con click único y polling CDP separado. Evidencias Tester permanecen en `TEST_REPORT.md`/`evidence`; no cambios de producto. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`, SPEC abierto.

> **Q-021 — T060 entregado; T061 en QA — 2026-12-03 20:19 · America/Mexico_City:** T057/T058/T059/T060 cerradas con evidencia; catálogo de seis entidades en DEV, migración aditiva y fixture verificados, build 0 errores, parser 5 grupos/1056 variantes, SPEC006 45/45, SPEC005 35/35, SPEC004 7/7 y LocalDB **60/60** (incluye prueba de dirección de relación; corrige el resumen histórico 59/59). T060 confirmó fixture real `Load`/`Verify` PASS en `MarVirtualDb_Dev`/`marvirtual_dev` (`company=1;apps=3;orphan_apps=1;users=4;roles=6;screens=6;company_apps=4;app_users=14;user_roles=6;role_screens=6;devices=1`) y smoke del Coordinator 3/3 PASS_SMOKE_ONLY con cero llamadas Foundry; no atribuirlos a Tester. Candidata activa: SHA `443DD82849F458EFFED0A5D69530042B208943BAC15422022A12D8FEB443DEC0`, OCI `sha256:a2c52020f520e89c025d7b3618f8abc08256a088fb72107bbb7387f99645406b`, Swagger válido. TPRefacciones Refa y `SPEC006CHAT68QA App Orphan` visibles en listados generales. Evidencia completa/rollback manual exacto `evidence/Q021-T060-DEV-handoff-20261203.md`; DEV_REPORT incluye el detalle atribuido al Coordinator. Rollback a fuente activa anterior fue preparado sin activarse: SHA `96CF4FDF858FCC4D0FA5AA9B8334377E4125095113B35B08FDF89A17B71E7D47`, OCI `sha256:c354a287d2ccc89f8459cadac1307c7e7aa87cbdd381584a22509540458780e1`. **READY_FOR_QA=YES; IN_QA:** Tester ejecutó por cuenta propia `npm run start -- --configuration development --host localhost --port 4200`; `/login` HTTP 200 y Edge headless con perfil temporal limpio renderizó la entrada. Acuse y captura: `evidence/TESTER-Q021-T061-preflight-20261204.json` y `evidence/TESTER-Q021-T061-login-entry-20261204.png` (SHA-256 `44C9B653F5591F2E09C0B33C68BE70B7C98F66C08416DBCAEBC61896E95D0D9D`). El preflight no llamó API, fixture ni Foundry y no es PASS T061; el runner completo queda habilitado. Q020 T055/T056, Chat68 y cierre general continúan pendientes; SPEC sigue abierto.

> **Q-021 vigente — 2026-12-03 · America/Mexico_City:** T057 PASS (schema/PK/elegibilidad), T058 PASS (SP aditivo y fixture activa huérfana aplicados; `Load`/`Verify` DEV PASS), T059 PASS técnicamente (build 0 errores, Q021 5 grupos/1056, SPEC006 45/45, SPEC005 35/35, SPEC004 7/7, LocalDB 59/59). SP `MARVIRTUAL.Chat_ListEntities` ejecutado con `marvirtual_dev`; evidencia/hash/rollback `evidence/Q021-DEV-migration-20261203.md`; no GRANT nuevo. Candidata `SPEC006-Q021-20261203-r1.tar.gz`, SHA-256 `443DD82849F458EFFED0A5D69530042B208943BAC15422022A12D8FEB443DEC0`, desplegada a `mantarraya-dev`; image tag `rel-443dd82849f458effed0a5d69530042b208943bac15422022a12d8feb443dec0`, OCI digest `sha256:a2c52020f520e89c025d7b3618f8abc08256a088fb72107bbb7387f99645406b`, Swagger responde. Smoke autenticado por `localhost:4200`/proxy: login/logout200; global compañías TPRefacciones Refa y apps `SPEC006CHAT68QA App Orphan` visibles; relación company→apps sintética visible; los tres intent COMPANY_APPLICATION/HTTP200/Foundry0. Evidencia `evidence/DEV-Q021-smoke-r3.json`; el smoke r2 conservado fue un falso negativo de aserción código vs nombre visible. Angular DEV está iniciado en sesión Codex; Tester se prepara con perfil aislado. Development agrega T060 en DEV_REPORT, incluido rollback manual. `READY_FOR_QA` Q021 pendiente de acuse final T060/Tester; `QA_PASSED=NO`. Q020 T055/T056 y QA general siguen abiertos; SPEC no está listo para cierre.

> **IDs corregidos y transporte integrado operativo — 2026-12-03T18:48-06:00:** PO confirma `Q020_IDENTITY_IDS=UPDATED_SECRET_PRESERVED_IMAGE_UNCHANGED`. Retest normalAPI r4 sin dockerexecinjection/T052/SQLdirecto/Azure: directo200/count0/datosfixturePASS, directovacío200/count0/expectedPASS; respaldo200/count1 sinAADSTS, pero intención `clarify`, no ROLE_USER/results esperado. El helper inicial solo validaba transporte; se endureció expected semántico, la revisión devuelveFAIL correctamente. Evidencias `evidence/DEV-Q020-r4-smoke-corrected-ids.json` (PASS_SMOKE_ONLY de transporte, no de respuesta), `evidence/DEV-Q020-r4-semantic-review.json`, `evidence/DEV-Q020-r4-explicit-app-backup.json` (FAIL semánticos). No repetir T052 ni ejecutar carga/reset/verificación SQL por instrucción vigente PO; usar fixture existente. Development prepara enums de acción/reintento para identificar si agente aclara o catálogo rechaza reformulación; Tester retest focal desde Faro sin scripts SQL. T055 no completa por expected; T056 y QA global pendientes.

> **Bloqueo preciso desde API normal — 2026-12-03T18:39-06:00:** r4 activa SHA `FF4030A759564A76036DAF5E46E8DD28BE46F93C7FE1BF1809F72C354380E02A`, manifest Enviar `sha256:02c2cb3c30b58f8994927bab2217ca790580cbee3b72313d3daba80b016469fe`. Directos200/count0/expectedPASS; respaldo503/count0 con `X-Faro-Identity-Error=AADSTS700016` extraído sin texto crudo de Entra. Se necesita revisar pareja Directory(tenant)ID/Application(client)ID de la app que pasó T052 o su presencia en el tenant, no ampliar permisos de agente. No inyección de credenciales por docker exec, lectura de secretos ni cambios de autorización/SQL/Azure. Acción concreta y evidencia `evidence/Q020-normal-api-AADSTS700016-20261203.md`, utilidad Mac `tools/T052/Update-Entra-Ids-Mac.sh` (soloIDs, conserva secreto e imagen). T055 no pasa; Tester asignado a investigación focal independiente sin READY_FOR_QA. T052 histórico PASS se conserva, T056 completa y cierre pendientes.

> **Revalidación con configuración persistente — 2026-12-03T18:36-06:00:** el PO confirma `T052_CONFIG=PERSISTENT_RUNTIME_CONFIGURED_IMAGE_UNCHANGED`, tres variables Entra cargadas, misma imagen y sin SQL. Se repitió T055 con configuración normal API y sin inyectar credenciales por docker exec: directos positivo/vacío200, expected y contador0 PASS; respaldo ahora503 `FOUNDRY_IDENTITY_UNAVAILABLE` y contador0 inmediato, antes de Responses. Evidencia `evidence/DEV-Q020-smoke-persistent.json` y `evidence/Q020-persistent-config-and-smoke-20261203.md`. El bloqueo ya no se registra como ausencia de variables; falta diagnosticar rechazo de credencial en proceso normal. Development prepara código/categoría de error Entra saneado para observarlo desde chat autorizado, con pruebas; no se cambia Azure/roles ni se piden valores al PO. T052 histórico PASS; T055 incompleta, T056 completa pendiente y READY_FOR_QA=NO. Responsable técnico Coordinator/Development; Tester en preparación del retest real.

> **Confirmación del PO — 2026-12-03:** `AZURE_TENANT_ID`, `AZURE_CLIENT_ID` y `AZURE_CLIENT_SECRET` resultaron `AUSENTE` en `docker exec mantarraya-dev`; no hay valores secretos recibidos. Falta carga persistente del mecanismo Environment que pasó T052, no se acredita fallo RBAC ni eliminación de la app. Evidencia `evidence/Q020-runtime-identity-absent-20261203.md`. Entrega concreta lista para ejecutar por el PO en Mac: `tools/T052/Configure-Entra-Dev-Mac.sh` SHA `0A73E5480F7AF2FA417C58F97728AFFD71BDB00243DB1EA97C807C0A8D8088BC`; captura local sin eco, archivo privado, override DEV sin secretos, valida misma imagen y recrea exclusivamente el servicio. No ejecutada en Mac. La habilitación de identidad/runtime ya está dentro de la instrucción PO-006-T052-IDENTIDAD; no se solicita autorización repetida. Tras configuración real se repite smoke y QA; T052 anterior PASS, T055/T056 pendientes y SPEC abierto.

> **QA independiente focalizada — TEST-006-030:** Tester ejecutó Angular→proxy→r3 con perfil Edge aislado y fixture reiniciable: 3/3 consultas directas PASS (apps sintéticas, roles del usuario sintético en REVANNCHA y consulta válida sin filas en HINEBA), cada una con `X-Faro-Agent-Calls=0`; login/logout200, Reset/Verify finalPASS y perfil limpiado. Evidencia `evidence/TESTER-Q020-T056-direct-20261203-retry.json`, SHA `AE9B06985B9ABF3F96CE03F01E748EB886D31C59F2EF93BFF2D4640CCCC94A66`. Dictamen `PASS_LIMITED_DIRECT_ONLY`, no T056 completo, no agente real. El siguiente paso requerido al PO es ejecutar el comando Mac de presencia (`tools/T052/Check-Runtime-Entra-Mac.sh`); se solicitó por pregunta asíncrona. Sin respuesta todavía; no se interpreta el silencio como evidencia de identidad/configuración.

> **Estado más reciente — 2026-12-03T18:03-06:00:** r3 desplegada y fuentes activas125/125 verificadas por Traer. Paquete SHA `6FEB3CA47326D540359A3284C73C526127D63D1775A4425F5DFA3D7EB8809CD1`; manifest Enviar `sha256:ea73e0d9552aabb91b610d44bb004bc8ef29a5f0f0391fd9286b0533dfa8cfca`. Smoke desde proxy con cuenta QA: directos positivo/vacío200, datos/mensaje esperados y contador0 PASS; rama agente504 `FOUNDRY_TIMEOUT` tras60s y contador0, por lo que no alcanzó envío Responses durante adquisición de token. T052 histórico siguePASS; runtime actual pendiente de diagnóstico de identidad/configuración/egress. No inferir pérdida de credencial ni falta de RBAC sin comprobar. T055 PARTIAL/BLOCKED para agente, T056 normal pendiente, READY_FOR_QA=NO. Tester tiene asignada solo investigación independiente de ramas directas y contratos. Evidencia/acción mínima `evidence/DEV-Q020-deployment-20261203.md`; comando Mac de presencia sin valores `tools/T052/Check-Runtime-Entra-Mac.sh`. No pedir secretos ni modificar SSH/infraestructura para diagnosticar.

> **T053/T054 implementadas; T055 en corrección de smoke — 2026-12-03:** build 0 errores, SPEC006 38/38, SPEC005 35/35, SPEC004 7/7, LocalDB 54/54 PASS (r1); r2 corrige ambigüedad de constructores typed HttpClientFactory y añade prueba DI real 17/17 Q020 PASS. r2 desplegada en `mantarraya-dev`: paquete `SPEC006-Q020-20261203-r2.tar.gz`, SHA `7BD6678580D1FB779816757B45E59642F7C3627CEF4C829990351659EA88368D`, manifest Enviar `sha256:81d6dd057af5e65f6bb4cd59f4279e45da9b691a53f9c8a7ef9165fa52417e42`. Smoke directo positivo y directo vacío HTTP 200 con resultados esperados; la llamada al agente expiró controladamente a los 30s con HTTP 504 y el contador no se emitió por la condición Environment. Evidencia `evidence/DEV-Q020-smoke-r2.json`; T055 no pasa aún, r3 en preparación para plazo agente 60s y contador acotado al chat autorizado independiente del nombre del ambiente, conforme Plan/test-plan actualizados. `READY_FOR_QA=NO`, T056 preparado no ejecutado. No cambios Angular/login/SQL/SP/.env/Azure/SSH/producción. T052 sigue PASS.

> **T052 PASS — 2026-12-03T17:45:40.6003590-06:00:** el PO aportó salida real desde contenedor: EnvironmentCredential, HTTP 200, acción aclarar, JSON válido, header de versión 4 solicitado, hash de respuesta `1C73C75AAB003D396D10BD928EBE174A25EB76C4D643D0385DD981A4FAF3D83A`. Evidencia `evidence/T052-Mac-PASS-20261203-174540.json`. Esto supersede el bloqueo de identidad previo. **READY_FOR_DEV=YES para T053/T054**, responsable Development por handoff del Coordinator, mismo chat. No es PASS de integración de catálogo/SQL ni QA. T055 y T056 pendientes. Sin cambio visual; no Angular/login/SQL/Azure/producción. Referencia activa traída antes de código: `evidence/Q020-active-before-agent/source.tar.gz`, SHA-256 `FEAC58D3224FB6F7CA507A34AB759F79CA0C67C0A04E8378CD4FC466D021F2CD`. Código en API_dev, no commit/push. Rollback manual y pruebas del SDD obligatorios. Snapshot previo `snapshots/T052-pass-20261203/`.

> **Resultado vigente real — 2026-12-03T17:25:40.6164261-06:00 (America/Mexico_City):** el PO ejecutó la utilidad dentro de `mantarraya-dev` tras corregir la extracción como usuario del contenedor. Resultado recibido `IDENTITY_UNAVAILABLE`, `credencial=null`, `http=null`; **no hubo llamada a Foundry**. Evidencia saneada `evidence/T052-Mac-20261203-172540.json`; procedencia: ejecución del PO, no ejecución independiente de Codex. El endpoint del proyecto ya está confirmado. T052 conserva estado de promoción BLOCKED; T053–T056 siguen pendientes. El bloqueo vigente es identidad runtime, no preparación de comando, SSH o endpoint.

> **Acción concreta:** Coordinator es responsable técnico. La instrucción vigente del PO autoriza primero comprobar/reutilizar una app DEV dedicada y, si no existe, habilitar la propuesta `mantarraya-dev-faro-agent` por canal seguro y con invocación individual del agente únicamente. Solicitud recuperable `T052_SOLICITUD_IDENTIDAD.md` identifica facultades Entra, RBAC y runtime, recurso exacto y condición de salida. Este chat no tiene conector/sesión administrativa Entra/ARM. No se acredita el nombre de un administrador con esos roles; no se atribuyen al PO por su cuenta macOS. No se cambió el flujo API, credenciales, infraestructura, SSH ni recursos Azure.

> **Runner corregido:** extracción mediante `docker exec -i ... tar --no-same-owner --no-same-permissions`, incorporando el método que funcionó al PO, y endpoint confirmado como valor predeterminado. SHA-256 actual `94CC218657A6B1EA829147425C91D0492E9ED1745880C55B2E897DE86C535454`; fuentes/artefacto previos preservados en `snapshots/T052-identity-result-20261203/`. La entrega operativa que sigue es histórica y conserva su hash original.

> **Entrega operativa vigente — 2026-12-03:** preparado `tools/T052/T052-preflight-mac.sh`, SHA-256 `B8290A75994B87AF77DC488BEF95FB8C21CEA00FED3B73F0E43FBF3C6C0E3944`. El PO puede ejecutar en Terminal Mac `/bin/sh "$HOME/Downloads/T052-preflight-mac.sh"` tras copiar ese archivo a Descargas. Instrucciones/resultados/solicitud de identidad dedicados en `tools/T052/LEEME.md`. No requiere ampliar SSH. Es un diagnóstico .NET 8 independiente y temporal dentro del contenedor; no cambia el API, SQL, configuración, agentes o servicios. Usa Entra app-only y el endpoint directo Responses con `x-agent-version-override: 4` por indicación nueva del PO. Compilación, salida saneada local sin credencial, integridad de payload y sintaxis Bash PASS; ejecución Mac/Foundry **pendiente**, T052 **BLOCKED** hasta resultado real. El bloqueo anterior de preparar un comando queda resuelto por la utilidad entregada. Snapshot previo `snapshots/T052-runner-before-20261203/`.

> **Tester independiente — TEST-006-029:** catálogo directo 14/14, regresión SPEC006 25/25 y fixture efímero LocalDB 50/50 PASS; últimas suites incluyen proveedor simulado. No son T052 ni integración DEV; dictamen propio en `TEST_REPORT.md`. No se promueven gates ni se cierra SPEC.

> **Actualización 2026-12-03:** el PO confirmó que `mantarraya-dev` carga `FaroChat__Foundry__ApiKey` desde `.env.dev` y que no detectó las variables Entra estándar revisadas. La búsqueda de SPEC 004 confirmó que esa clave implementa `faro-chat` como modelo (`POST /openai/v1/responses`), no el acceso al agent endpoint. Por el SDD Q-020 y la restricción expresa del PO, no se reutiliza esa clave para el agente. T052 sigue BLOCKED hasta confirmar identidad app runtime y project endpoint y ejecutar la llamada real v4 desde el contenedor. Detalle y responsables en `evidence/DEV-Q020-agent-preflight-20261203.md`.

> **Actualización de coordinación:** `Mantarraya-Dev.ps1 -Accion Estado -MacIP 192.168.3.182` pasó (Swagger sano). El único actor operativo identificable en el runbook es la cuenta macOS `snivper`; no hay nombre humano asociado en fuentes locales ni conectadas consultadas. La llave autenticada está forzada al wrapper con allowlist `status/pull/stage/deploy`, sin `docker exec`. T052 sigue BLOCKED; no se inspeccionó `.env.dev`, no se modificó infraestructura y no se llamó a Foundry. Registro en la evidencia de preflight.

- **Fecha/zona:** 2026-12-03 · America/Mexico_City. **SPEC/nivel:** SPEC006 · L3. **Responsable:** Coordinator; siguiente Development para preflight, mismo chat.
- **Solicitud PO:** sustituir en la API la llamada directa al modelo por Responses del agente `faro-control-accesos` versión 4; no cambiar Azure/Foundry, Angular, diseño, login, SQL/SP ni producción. Desarrollo y despliegue API a DEV autorizados por la instrucción actual. No commit/push.
- **SDD Q-020:** actualizado SPEC, Plan, Tasks, test-plan y Analyze; preflight/scope/criterios cubiertos. T052 es puerta obligatoria anterior a tocar el flujo de API.
- **Comprobaciones por contexto de ejecución:** la captura del PO confirma SSMS conectado a `127.0.0.1,11433` / `MarVirtualDb_Dev`; no se cierra SSMS ni se reinicia su túnel. Con acceso de red autorizado, `Test-NetConnection` confirmó `11433=True` y `15009=True`; Swagger devolvió HTTP 200 y la captura del PO coincide. SSH con usuario/HostKeyAlias existentes (`snivper`, `192.168.3.152`, peer `.182`) alcanzó el host, pero el modo no interactivo ofreció `publickey,password,keyboard-interactive` y terminó con `Permission denied`; el acceso directo del PO usa contraseña interactiva, no reutilizable por este proceso. No se copió/pidió secreto, no se creó/reinició forward y no se invocó Foundry. Evidencia actualizada en `evidence/DEV-Q020-agent-preflight-20261203.md`.
- **Bloqueo concreto:** custodio de Mantarraya DEV debe restaurar la llave restringida autorizada de `snivper` para el túnel/peer vigente y ofrecer un comando seguro limitado a la prueba sintética de Responses dentro del contenedor, sin shell interactiva ni secretos visibles. Custodio Entra/Foundry sólo interviene si la identidad app existente obtiene 403: asignar/verificar `Foundry Agent Consumer` a scope de agente `faro-control-accesos` con permiso `Microsoft.CognitiveServices/accounts/AIServices/endpoints/interact/action`; no dar rol de administración.
- **Gates:** `IN_DEVELOPMENT` para SDD/preparación; T052 asignada a Development está BLOCKED; T053–T056 dependen de su PASS. `READY_FOR_DEV=NO` para cambios de API, `READY_FOR_QA=NO`, `IN_QA=NO`, `QA_PASSED=NO`, `READY_TO_CLOSE=NO`. No alterar el flujo hasta T052 PASS. SPEC permanece abierto.
- **Evidencia:** fuentes Microsoft Learn sobre `agent_reference.version` y rol `Foundry Agent Consumer` enlazadas desde Plan/test-plan. Registro preflight fallido debe completarse en `evidence/DEV-Q020-agent-preflight-20261203.md` (sin secretos).
- **Código:** sin cambios en `D:\Proyectos\API_dev`; Git allí `NO_DISPONIBLE`. Desarrollo no empezó por la puerta expresa del PO. No commit/push ni operaciones Azure/Foundry.
- **Git del workspace:** rama observada `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; árbol de trabajo ya presenta numerosos cambios/modificaciones y archivos no rastreados ajenos a este delta. No se atribuyen a Q-020 ni se limpian. Los artefactos de este delta se dejan sin commit.

---

## Estado histórico — Handoff Coordinator → Tester, Q-019 / T050

- **Fecha/zona:** 2026-12-03 · America/Mexico_City. **SPEC/nivel:** SPEC006 · L3. **Responsable:** Tester (mismo chat; evidencia QA independiente).
- **Alcance:** validar desde Angular el flujo acordado: pregunta original → Foundry corrige/interpreta → Mantarraya valida y consulta el catálogo → datos SQL; consulta válida con cero filas → una interpretación Foundry y una reconsulta → texto `noMatchText` si la segunda consulta confirma cero. Probar correo sintético exacto y una consulta determinista positiva que ya funciona. Revisar que el menú e-R/flujo de permiso no cambia.
- **Candidato DEV:** `SPEC006-Q019-20261203-r3.tar.gz`, SHA-256 `B902E6EF20D7A3F4E6F1D13F47667D0C4A3D17005E45EA0DA4179962B5DFB95F`; imagen/tag release `rel-b902e6ef20d7a3f4e6f1d13f47667d0c4a3d17005e45ea0da4179962b5dfb95f`, manifest `sha256:f97ffbcf7b5e3c10c5651f3d806e548150e6ba0476d7d94923fcbc8f05deff2e`. Túnel confirmado por Development a `192.168.3.182`; Swagger RAG 200 y ruta chat presente.
- **Preflight Development:** build 0 errores; API suites SPEC006 25/25, SPEC005 43/43, SPEC004 7/7 y LocalDB sintética 49/49 PASS. Ver DEV-006-044 y logs `evidence/DEV-Q019-*`. Paquete, Preparar, Enviar registrados. La fixture reiniciable `Load/Reset/Verify` y el smoke Tester previo T044/TEST-006-027 existen; Tester debe verificar el estado antes de sus consultas.
- **Entorno Tester:** Angular `localhost:4200` estaba apagado al preparar este handoff; iniciarlo con el proxy `MarVirtualWeb/proxy.mantarraya-dev.json` hacia `127.0.0.1:15009`. Usar Edge headless con perfil temporal y la identidad QA ya aprobada en el canal local; sin Google, sesión personal ni contenido de datos reales. Mantener evidencia sin correo, secretos o respuestas de usuarios reales.
- **Prueba propuesta:** `node handoffs/006-portapapeles-visual-chat/evidence/TESTER-Foundry-Q019-20261203.mjs`. Casos y expected en CT-006-55. Repetir fixture con `Reset/Verify` y retirar perfil/login en `finally`.
- **Puertas:** `READY_FOR_QA=YES` para este candidato; `IN_QA=YES`; `QA_PASSED=NO`; `READY_TO_CLOSE=NO`. No afirmar que Q-019 pasó integración hasta que Tester registre su dictamen propio. SPEC006 continúa abierto por esta prueba y los pendientes preexistentes de Chat68.

---
# Estado vigente — cotejo de contenido Chat68, TEST-006-028

- **Fecha/zona:** 2026-12-03 · America/Mexico_City. API candidata T044 sigue desplegada; consulta Angular y fixture QA trabajan contra `MarVirtualDb_Dev` compartida según decisión del PO.
- **Tester cotejó** respuestas T044 con la matriz y modelo e-R. Verificación fixture `VERIFY_PASS`; conteos DB de sólo lectura. Resultado de revisión: 2 PASS acotados (35,60), 60 PARTIAL, 6 FAIL (27,28,33,39,42,55); detalle por caso en `evidence/TESTER-Chat68-content-review-20261203.md`.
- **Defectos para Development:** DEF-006-012 catálogos genéricos compañías/apps omiten filas activas sin CompanyApplications; DEF-006-013 la pregunta de pantallas de HINEBA pide aclaración en vez de resolver aplicación; DEF-006-014 roles de homónimos se consulta antes de desambiguar. T044 produjo 68 HTTP 200, no prueba fidelidad de contenido. Caso 65 queda limitado a usuarios HINEBA: 15 en DB y 15 observados; se excluyen roles/pantallas.
- **Próxima acción:** Development corrige los tres defectos conservando filtros relacionales y regresa a Tester. Tester retesta y repite los seguimientos con clic de resultados/inserción real; las respuestas persistidas actuales no contienen filas/texto suficientes para declarar todo el contenido correcto.
- **Gates:** `READY_FOR_QA=YES` sólo para el candidato y ejecuciones T044 realizadas; `IN_QA=YES`; `QA_PASSED=NO`; `READY_TO_CLOSE=NO`. No cerrar SPEC006.
- **Snapshot previo:** `snapshots/COORD-006-Chat68-content-review-before-20261203/`.

---
# Actualización más reciente — loader T045 preparado; escritura detenida por SSMS

- **Fecha/zona:** 2026-12-03 · America/Mexico_City. El PO confirmó usar API T042 conectada a `MarVirtualDb_Dev` compartida. Coordinator actualizó FR-039/SC-022, Plan, Tasks y test-plan; Analyze del delta no halló gaps de cobertura.
- **Development:** preflight previo con SSMS cerrado confirmó `marvirtual_dev`, DML en las tablas objetivo y permisos de creación de DB = 0. Loader `Load/Reset/Verify` está disponible; PowerShell parser y T-SQL `PARSEONLY` final PASS. Intento `Load` se detuvo antes de `sqlcmd` al detectar SSMS abierto: cero conexión SQL y cero escrituras.
- **Desbloqueo requerido:** el usuario local debe cerrar SSMS y mantener el túnel a `127.0.0.1,11433`. WORKFLOW/AGENTS vigentes exigen SSMS cerrado para operación SQL. Después Development ejecuta `Load` + `Verify`; Tester ejecuta `node handoffs/006-portapapeles-visual-chat/evidence/TESTER-ChatQA-reset-smoke.mjs` (consulta→Reset→Verify→misma consulta). Sólo si coincide correr Chat68.
- **Estado:** fixture aún no cargado; T045 PARTIAL; smoke Tester preparado pero no ejecutado; CT-51 PARTIAL, CT-53 BLOCKED; C=68 BLOCKED; `READY_FOR_QA=NO`, `QA_PASSED=NO`, SPEC abierto. Evidencias: `evidence/DEV-Chat68-SharedFixture-preflight-20261203.md`, DEV-006-038/039 y TEST-006-025.
- **Snapshot previo:** `snapshots/COORD-006-T045-SSMS-block-before-20261203/`.

## Preflight independiente de Tester — login y ruta (TEST-006-024)

- **Fecha/zona:** 2026-12-03 · America/Mexico_City. Tester terminó TEST-006-024 en Edge headless con perfil temporal. Login, refresh, my-screens y logout dieron HTTP 200; abrió el chat en Angular `localhost:4200` vía proxy DEV, sin enviar pregunta. Evidencia `evidence/TESTER-ChatQA-auth-preflight-20261203.json`; comando reproducible en `evidence/TESTER-ChatQA-auth-preflight.mjs`.
- **Alcance:** CT-006-52 PASS acotado a ruta protegida DEV con los roles existentes. CT-006-51 PARTIAL porque requiere consulta→reset→consulta con fixture sintético. No cambió Google Login, roles o producción; no usó la cuenta de la captura ni sesión del PO; sesión cerrada y perfil aislado eliminado.
- **Decisión PO (2026-12-03):** usar API T042 y `MarVirtualDb_Dev` compartida; no preparar DB/instancia paralela. Preflight sqlcmd con SSMS cerrado confirmó `marvirtual_dev`, `CREATE TABLE=1`, DB create/alter=0 y DML en tablas objetivo. No se modificaron datos. Coordinator actualizó FR-039/SC-022 y delegó T045 a Development: loader aditivo y transaccional por IDs deterministas `SPEC006CHAT68QA`, sin DDL, `TRUNCATE`, cambios de roles o cambios en filas preexistentes.
- **Siguiente:** Development prepara `Load/Reset/Verify`; hasta terminar y verificar el smoke sintético de Tester no se ejecutan las 68 preguntas. En consultas amplias el chat puede mostrar otros datos DEV; Tester no los copiará a evidencia.
- **Estado:** CT-52 PASS acotado; CT-51/53 PARTIAL/BLOCKED; C=68 BLOCKED, `READY_FOR_QA=NO`, `QA_PASSED=NO`, SPEC abierto.
- **Snapshot previo:** `snapshots/COORD-006-TESTER-preflight-before-20261203/`. Se conserva el historial de los preflights anteriores más abajo.
# Estado anterior — Coordinator, Q-018 antes de la corrección de Secrets (supersedido por la actualización inicial)

- **Fecha/zona:** 2026-12-03 · America/Mexico_City. **SPEC/nivel:** SPEC006 · L3. Q-018 del PO prevalece: usar la identidad existente de Secrets con roles actuales; no crear sustituto ni restringirla a chat-only. Google Login intacto.
- **Preflight SQL:** PASS a `127.0.0.1,11433` / `MarVirtualDb_Dev` / `marvirtual_dev`, con SSMS abierto según autorización PO. Sólo lectura de estado/rol; no se modificó base ni roles.
- **Cuenta de la captura:** se confirmó `FARO_ADMIN` en ELFARO. No se usó esa identidad.
- **Cuenta QA en Secrets:** la credencial corregida pasó login por proxy Angular→DEV HTTP 200; consulta de sólo lectura confirmó usuario activo, miembro ELFARO y rol actual FARO_ADMIN. El refresh de esta prueba se revocó. No se consultó chat ni se cambiaron roles. Tester aún debe hacer el preflight desde su perfil.
- **Chat68:** En fix35 hay PASS focal Tester en 09/10, 21/22/27/39/50/57; el inventario sigue incompleto y no equivale a reconciliación 68/68. No mezclar con fix34.
- **Después del desbloqueo:** Development verifica login/candidato y conexión de datos; Tester inicia su perfil limpio, ejecuta consulta→reset→consulta igual; tras PASS corre las 68 y registra TEST_REPORT propio.
- **Matriz/Gates:** Chat68 integrado C: 68 BLOCKED, sin ejecución. `READY_FOR_QA=NO`, `QA_PASSED=NO`, `READY_TO_CLOSE=NO`. No cerrar SPEC006.
- **Snapshot previo:** `snapshots/COORD-006-ChatQA-before-20261203/`.
## Estado vigente — Coordinator tras DEV-006-036

- **Fecha/zona:** 2026-12-03 · America/Mexico_City. **SPEC/nivel:** SPEC006 · L3. Matriz actualizada: `evidence/CHAT68_MATRIX_20261203.md`. Snapshots previos: `snapshots/DEV-006-036-before-20261203/`.
- **Corrección probada:** lista de usuarios HINEBA con frase completa, búsqueda «Carlos Delgado» cuando existe segundo nombre y roles por correo filtrados a REVANNCHA. Build 0 errores/6 avisos preexistentes; SPEC006 23/23, LocalDB sintética 45/45 y SPEC004 7/7 PASS. Ver DEV-006-036, DEF-006-010 y `evidence/DEV-T042-*.txt`.
- **Candidato local:** `evidence/SPEC006-T042-20261203-r1.tar.gz`, SHA exacto `22E06AB878C618D7227B20DA46AE3E2815A278373052BAA3CEE9EE3F949CC640`; 145 entradas, 0 rutas prohibidas. Se obtuvo el código actual de DEV; r6 sigue activo con tar SHA `7C8C67AD5C74EA7A8BF05D6DB40CBCF048ED203A10FF4881845E85F7F73D8B65`. El controller T042 fue desplegado; SHA de fuente `8B5D1FB23093CE2B37DA1BF1FB81CE00FCBFEC490A2A788A4F27FE837CB5853B`.
- **Despliegue:** PO aprobó el SHA exacto T042; `Preparar` y `Enviar` finalizaron exit 0 y Swagger respondió 200. Ver DEV-006-037. Retest Tester integrado pendiente de identidad QA y fixture/reset sintético.
- **Chat68:** En fix35 hay PASS focal Tester en 09/10, 21/22/27/39/50/57; el inventario sigue incompleto y no equivale a reconciliación 68/68. No mezclar con fix34.
- **Suite API amplia:** 16 fallos de verificaciones de otros SPEC/repositorios por archivos/raíces ausentes; las focalizadas relevantes pasan. Evidencia Tester `evidence/TESTER-API-suite-amplia-20261203.txt`. No se declara PASS de suite total.
- **Bloqueo QA:** falta identidad sintética autorizada y fixture/reset para probar vía Angular→API en DEV; responsable: administrador/proveedor QA y proveedor de datos. No cuentas personales, SQL DEV, producción, cambios de permisos, commit o push.
- **Gates:** `READY_FOR_QA=NO`, `IN_QA=NO`, `QA_PASSED=NO`, `READY_TO_CLOSE=NO`. No cerrar SPEC006.

## Estado vigente — Coordinator, Chat68 y T038–T041

- **Fecha/zona:** 2026-12-02 · America/Mexico_City. **SPEC/nivel:** SPEC006 · L3.
- **Código:** T038–T041 corregidos localmente; regresiones de contexto preservadas. Development: API SPEC006 23/23, LocalDB 41/41, regresiones SPEC005 43/43 y SPEC004 7/7. Tester repitió LocalDB 41/41 y Angular Preflight 3/3 + All 22/22. Ver DEV-006-030/031, TEST-006-014/015 y DEF-006-007/008.
- **Candidato API:** tar `evidence/SPEC006-T038-T041-20261202-r6.tar.gz`, SHA-256 `7C8C67AD5C74EA7A8BF05D6DB40CBCF048ED203A10FF4881845E85F7F73D8B65`, saneado 145 entradas. Falta aprobación PO del hash exacto bajo la instrucción adjunta antes de `Preparar`/`Enviar`; T037 sigue activo en DEV.
- **Tester independiente:** Angular manifest `604DC4E6A5E423BE0A7CE7F416BF63C4AE6BE5996F3ECA1C9CD53C286459A50C`; Preflight 3/3, All 22/22 PASS. Únicamente respuestas/fixture Angular sintéticos; no acredita consultas API/SQL.
- **Chat68:** En fix35 hay PASS focal Tester en 09/10, 21/22/27/39/50/57; el inventario sigue incompleto y no equivale a reconciliación 68/68. No mezclar con fix34.
- **Bloqueo C:** `127.0.0.1:11433` no responde; falta canal/identidad QA y reset de fixture. Responsable: administrador/proveedor QA; condición: túnel disponible + cuenta sintética + reset autorizado, después smoke y Tester integrado.
- **Gates:** `READY_FOR_QA=NO`, `IN_QA=NO`, `QA_PASSED=NO`, `READY_TO_CLOSE=NO`. No cierre. No se consultaron cuentas reales, ni se modificó SQL/SP, permisos, infraestructura o producción; no commit/push.

## Handoff vigente — Tester → Coordinator TEST-006-015

Tester acredita Angular sintético Preflight 3/3 + All 22/22 (TEST-006-014) y LocalDB T041 41/41 independiente (TEST-006-015). CT-49/50 PASS sólo A sintética; dictamen integrado PARTIAL. Mantener C bloqueada y Chat68 según matriz.

## Handoff pendiente — paquete API DEV r6

El usuario autorizó desplegar las correcciones, y la instrucción adjunta exige presentar cada paquete nuevo con SHA exacto. Paquete r6 quedó creado/saneado; r4 y r5 fueron supersedidos antes de preparar; no se ejecutó Preparar ni Enviar hasta recibir la aprobación exacta. Tras aprobación: Preparar, verificar candidato/imagen; Enviar a `mantarraya-dev` `.188`, comprobar Swagger; luego asignar a Tester integración si el canal/fixture C se recupera.
## Handoff histórico — Development → Coordinator T038–T040

- **Fecha/zona:** 2026-12-02 · America/Mexico_City. **Nivel:** L3. **Estado:** implementación local completada; pruebas Development sintéticas PASS. `READY_FOR_QA=NO`, `IN_QA=NO`, `QA_PASSED=NO`.
- **Resultado:** corregidos los listados «dame las compañías/aplicaciones/pantallas/roles/usuarios/dispositivos»; los prompts con filtros específicos conservan su ruta. La consulta «usuarios con rol FARO_ADMIN de HINEBA» conserva rol+aplicación y no mezcla ELFARO. «dame/roles/dime los roles de <correo>» lista roles del usuario exacto agrupados por aplicación.
- **Verificación local Development:** SPEC006 23/23, SPEC005 regresión 43/43, SPEC004 regresión 7/7; comandos exactos y límites en `DEV_REPORT.md` Addendum DEV-006-029. Advertencias de build existentes NU1902/NU1903 de ImageSharp y nullability, sin cambios de dependencias.
- **Paquete:** `handoffs/006-portapapeles-visual-chat/evidence/SPEC006-T038-T040-20261202-sanitized.tar.gz`; SHA-256 `A197363F3EADE82731505E9627184A3ABC38A3414C416C754E953A954B5B7896`. Preparación/inspección empaquetada local PASS, 156 entradas; perfiles y configuraciones excluidos. No se ejecutó `Preparar` ni `Enviar` a DEV.
- **Puerta de despliegue:** PO-006-DEV-006 autoriza sólo T037 SHA `C2BB989FD338B618F8CE5B71BF28B66BFD92A0996F5004349834FF02981FEC28`. PO-006-SDD-004 cubre T038–T040 localmente, no envío. Solicitar aprobación para el SHA exacto indicado arriba antes de ejecutar runbook en `mantarraya-dev` (`192.168.3.188`).
- **QA:** CT-006-37..48: Development sintético PASS; Tester BLOCKED hasta que la versión nueva esté activa y pueda arrancar candidato propio. No declarar READY_FOR_QA ni asignar QA todavía. Tras autorización/envío exitosos, confirmar versión por Swagger y preparar handoff independiente a Tester.
- **Evidencias:** `evidence/T038-T040-api-suite-final-23.txt`, `T038-T040-SPEC005-regression-verified.txt`, `T038-T040-SPEC004-regression-verified.txt`, `EVIDENCE_INDEX.md`. Reportes de Tester anteriores sólo cubren T037 y no validan este delta.
## Handoff vigente — Tester → Coordinator: retest independiente T037

- **Fecha/zona:** 2026-12-02 · America/Mexico_City. **SPEC/nivel:** SPEC006 · L3. **Estado:** Development completó T037; paquete exacto aprobado/desplegado a DEV y Swagger verificado. Tester confirmó su arranque independiente. `READY_FOR_QA=YES`, `IN_QA=YES` sólo para los casos sintéticos disponibles; CT-29 integrado real sigue `BLOCKED`.
- **Reproducibilidad:** UI local `http://localhost:4200/administracion-accesos`. API fuente activa de Mac obtenida mediante `Traer` coincide por SHA con `API_dev`; túnel local 15009 apunta a `192.168.3.188` (la cadena `HostKeyAlias=192.168.3.152` sólo selecciona la host key). No se modifica el túnel.
- **Criterios T037:** (1) `Tráeme todos los usuarios de HINEBA` => `APPLICATION_USER/RIGHT_TO_LEFT`, `ApplicationQuery=HINEBA`, `ListEntityOnly=true`, listar USER y no aplicaciones; (2) “El usuario vladyhm@gmail.com, ¿qué roles tiene en la aplicación EL FARO?” => `ROLE_USER/RIGHT_TO_LEFT`, sujeto email exacto, aplicación `ELFARO`; (3) encabezado USER agrupador ROLE_USER es seleccionable, sube sólo email a Usuarios; botón ROLE cambia sólo Roles; ninguna respuesta llena cajas por sí misma.
- **Handoffs:** Development → Coordinator recibido; Coordinator → Tester recibido; Tester → Coordinator entrega dictamen focalizado `PARTIAL`.
- **Destino/límites:** `MarVirtualWeb/` y fuente API oficial `D:\Proyectos\API_dev`; DEV Mac `.188`. Sin cambios visuales, SQL/SP, permisos, producción, secretos, commit ni push. T037 enviado con autorización PO exacta de SHA.
- **DEV verificado:** Angular unitario 16/16; SPEC006 API pertinente PASS (suite completa 16 fallos por referencias ajenas a T037/rutas hermanas ausentes); Angular synthetic All PASS 22/22; Swagger RAG 200/v1 con referencias seleccionables. Detalles `DEV_REPORT.md` T037 y `evidence/T037-*`.
- **API candidata/desplegada:** tar `evidence/SPEC006-T037-20261202-2150.tar.gz`, SHA-256 `C2BB989FD338B618F8CE5B71BF28B66BFD92A0996F5004349834FF02981FEC28`; imagen manifest digest `sha256:ab4ed64f0678921d7b932df281aeee7e116564e834962dfcbb1d7291fbc463bb`.
- **Candidato Angular Tester:** `evidence/suite-All-20261202-214504/candidate.json`, manifest SHA-256 `FAB701824E269CF384F75E194C6DE04A482C20899707E656CAAA4AF968091AD3`; salida aislada/reiniciable, Edge headless, sin Google ni sesión del PO. Comando: `pwsh -NoProfile -File 'D:\Proyectos\MarVirtualPlatform\specs\006-portapapeles-visual-chat\tests\Invoke-Spec006ClipboardSuite.ps1' -Mode Preflight -CandidatePath 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\suite-All-20261202-214504\candidate.json'`.
- **Túnel:** local forward 15009 al peer `.188`; `HostKeyAlias=.152` es sólo alias de host key. Sigue abierto, sin cambios.
- **Acuse Tester:** `Preflight` PASS 3/3 propio, 2026-12-02 · America/Mexico_City; evidencia `evidence/retest-Preflight-20261202-214827/Preflight-evidence.json`. Verificó manifest exacto y arranque en Edge headless aislado.
- **QA:** Preflight propio PASS 3/3 y All propio PASS 22/22 en el candidato exacto; dictamen `PARTIAL` para SPEC006 integrado. CT-29 integrado con datos de catálogo real permanece BLOCKED por falta de identidad/canal/fixture-reset QA autorizados; no usar usuarios reales. Suite API amplia tiene 16 pruebas fallidas por rutas externas ausentes. No `QA_PASSED`, `READY_TO_CLOSE` ni cierre. No reutilizar PASS anteriores T036 de CT-31/34 como evidencia para la expectativa revisada.

## Estado anterior — T036 (histórico; criterios reabiertos por PO)

- **Fecha/zona:** 2026-12-02 · America/Mexico_City. **Nivel:** L3. **Handoffs:** Tester → Coordinator (TEST-006-012) y Development → Coordinator (DEV-006-027), mismo chat. Tester confirma Preflight propio PASS 3/3, Functional 19/19, All 20/20 y Angular unitarios 16/16. Development confirma envío autorizado a DEV con Swagger PASS.
- **Candidato final exacto:** `spec006-angular-20261202-210214`; CandidatePath `D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\suite-All-20261202-210214\candidate.json`; manifest SHA-256 `F9D22E44A3DA7138B695CC8498D2FBCBF94573E2E3960A8A616A67475C9F3B8B`; URL aislada `http://127.0.0.1:4306/administracion-accesos`.
- **Preflight:** `pwsh -NoProfile -File 'D:\Proyectos\MarVirtualPlatform\specs\006-portapapeles-visual-chat\tests\Invoke-Spec006ClipboardSuite.ps1' -Mode Preflight -CandidatePath 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\suite-All-20261202-210214\candidate.json'`.
- **Functional:** mismo comando `-Mode Functional -CandidatePath` al manifest exacto. Ejecutar en procesos/perfil Tester propios, sin Google ni sesión/browser del PO. Registrar comandos, Edge, hash, reset y evidencia en `TEST_REPORT.md`.
- **CT focalizados:** CT-28/30 `ADMIN-TURNNO` y reemplazo; CT-31/32 clasificación API sintética (sin catálogo/SQL real); CT-33 correo sólo con ámbito; CT-34 respuesta ROLE_USER agrupada: header USER sin action, mantiene USER previo; botón ROLE cambia sólo Roles, cero solicitudes. Tester puede repetir Angular unitarios: `npm run test -- --watch=false`; caso nuevo en `access-admin-page.spec.ts`. Repetir API SPEC006 sólo si ayuda a verificar el cambio, pero desarrollo y Tester ya la ejecutaron 17/17.
- **DEV evidence:** DEV-006-025/026/027; unitarios Angular 16/16, smoke 19/19, suite All 20/20 en manifest final. API tar `302226FD04A495F97AE9E6FC5459C1012417ACB68EBEC6C48E8A648C40E4646B` enviado bajo autorización PO exacta; runbook PASS y posverificación Swagger HTTP 200/contrato PASS. Detalle `DEV_REPORT.md` y `evidence/T036-api-deploy.txt`.
- **Evidencia Tester:** `TEST_REPORT.md`, TEST-006-012; `QA_COVERAGE.md`; `evidence/retest-Preflight-20261202-210521/`, `retest-Functional-20261202-210542/`, `retest-All-20261202-210654/`, `TEST-006-012-angular-unit.txt`. CT-31/32 PASS sólo E-API sintética; CT-33/34 PASS UI sintética; CT-28/30 PASS por fixture sintético. CT-29 catálogo real permanece BLOCKED.
- **Resultado T036 histórico:** los casos sintéticos previos no cubrían la dirección correcta del listado HINEBA ni la frase con usuario como prefijo. CT-31/34 se reabren por la corrección de criterio de producto; la imagen activa T036 se mantiene hasta que un paquete nuevo sea aprobado y enviado. CT-29 y CT-23 conservan sus bloqueos originales.

## Handoff anterior — Coordinator → Development: cubrir CT-006-34 en Angular

- **Fecha/zona:** 2026-12-02 · America/Mexico_City. **Nivel:** L3. **Responsable:** Development.
- **Handoff:** Tester → Coordinator reportó `TEST-006-011`: Preflight propio 3/3, Functional 19 checks y API SPEC006 17/17 PASS; CT-31/32 PASS sólo sintético; CT-33 PASS; CT-28/30 PASS sintético; CT-34 PARTIAL porque falta escenario Angular `ROLE_USER/RIGHT_TO_LEFT` que confirme que el encabezado USER no cambia Usuarios y el rol sí se selecciona. CT-29 real sigue BLOCKED.
- **Trabajo:** agregar prueba Angular unitaria/harness para respuesta ROLE_USER con heading USER sin referencia y sólo ROLE en items; iniciar con caja Usuarios preseleccionada, activar encabezado y confirmar que queda idéntica; activar rol y confirmar que sólo cambia Roles. Sin cambios de template/estilos ni backend en este pase.
- **Verificación requerida:** `npm run test -- --watch=false`; regenerar candidato inmutable All/Functional y ejecutar smoke Development; demostrar la aserción CT-34. Añadir DEV-006-026. Luego Coordinator transfiere a Tester para retest del nuevo manifest y acuse.
- **Candidato Tester anterior (histórico tras la regeneración):** `spec006-angular-20261202-205235`, manifest `B92F2D1DD9E530FE145C463099DF1F4B4F15D57445E360E308F5397E7678EAA0`; reporte `TEST_REPORT.md` TEST-006-011.
- **Gates:** CT-34 todavía PARTIAL; `READY_FOR_QA=NO`, `IN_QA=NO` para el retest final T036. CT-29 real permanece BLOCKED; no `QA_PASSED` ni cierre.

## Handoff anterior — Coordinator → Tester: retest focalizado T036

- **Fecha/zona:** 2026-12-02 · America/Mexico_City. **SPEC/nivel:** SPEC006 · L3.
- **Handoff:** Coordinator → Tester, mismo chat; Tester primero entrega acuse autónomo Preflight. Hasta ese acuse, `READY_FOR_QA=NO`, `IN_QA=NO`.
- **Candidato exacto:** `spec006-angular-20261202-205235`; manifest SHA-256 `B92F2D1DD9E530FE145C463099DF1F4B4F15D57445E360E308F5397E7678EAA0`; `candidate.json` en `evidence/suite-All-20261202-205235/`; URL aislada `http://127.0.0.1:4306/administracion-accesos`.
- **Acuse Preflight solicitado:** desde raíz del repo, ejecutar `pwsh -NoProfile -File 'D:\Proyectos\MarVirtualPlatform\specs\006-portapapeles-visual-chat\tests\Invoke-Spec006ClipboardSuite.ps1' -Mode Preflight -CandidatePath 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\suite-All-20261202-205235\candidate.json'`. Edge/profile propios, sin Google ni sesión del PO; registrar comando, hash, reset y resultado en `TEST_REPORT.md`/evidencia.
- **Después del acuse:** Functional focalizado sobre el mismo `CandidatePath`; retestar CT-28/30 y CT-31..34 donde aplique. Para E-API, repetir por cuenta Tester los casos sintéticos: `dotnet run --no-restore --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj -- --filter SPEC006`; no consulta SQL, no catálogo real.
- **Criterios T036:** la lista `Tráeme todos los usuarios de HINEBA` queda asociada a su query API sintética, que devuelve `APPLICATION_USER/LEFT_TO_RIGHT` con filtro HINEBA; “qué roles tiene TURNNO” devuelve `ROLE_DESCRIPTION/LEFT_TO_RIGHT`; referencia USER con username/aplicación sube sólo correo sin mutar mensaje/tipo/ID; encabezado USER de `ROLE_USER/RIGHT_TO_LEFT` no selecciona y el rol sí.
- **Referencias:** SDD en `specs/006-portapapeles-visual-chat/{spec.md,clarify.md,plan.md,tasks.md,tests/test-plan.md}`; cambios y smoke Development en `DEV_REPORT.md`, DEV-006-025; API package preparado SHA `302226FD04A495F97AE9E6FC5459C1012417ACB68EBEC6C48E8A648C40E4646B` sin `Enviar`.
- **Límites:** integración de catálogo API real sigue BLOCKED por falta de identidad/canal/fixture QA acreditados. No activar la API sin autorización del SHA exacto; no SQL/SP/permisos/producción/cambios visuales.

## Handoff anterior — Coordinator → Development: T036, defectos de consulta y selección

- **Fecha/zona:** 2026-12-02 · America/Mexico_City. **Nivel:** L3. **Responsable:** Development.
- **Origen:** reportes PO con capturas de: `Tráeme todos los usuarios de HINEBA` devuelve aplicaciones; `qué roles tiene TURNNO` devuelve cero; USER de rol al seleccionarse no debe llenar Usuarios; label USER de la caja debe ser sólo correo incluso con username y aplicación; referencias de rol mantienen selección sólo en Roles.
- **Destino:** `D:\Proyectos\API_dev` (API compartida, fuente oficial), `MarVirtualWeb/` (Angular) y evidencia `handoffs/006-portapapeles-visual-chat/`. T036 y casos CT-31..34 registrados en SPEC/Tasks/Test Plan.
- **Preflight API:** `Mantarraya-Dev.ps1 -Accion Traer -MacIP 192.168.3.188` PASS; paquete `evidence/api-active-before-fixes-20261202-retry1.tar.gz`, SHA-256 `BCEE69C84480ABFB2D739D4307DBB56C2561C5CDDF1C876F73C148CCEFB443F3`. El `RagMarVirtualController.cs` descargado coincide con la fuente `API_dev` (SHA-256 `03B13B2FEC77D2389D3B587274C0A6FC9278CC4B9CF9817BA1EE3A16A5B136C7`). `git status` sobre `D:\Proyectos\API_dev` no disponible por permisos; no se inicializa ni modifica Git.
- **Trabajo autorizado:** resolver consultas deterministas `APPLICATION_USER/LEFT_TO_RIGHT` para usuarios de aplicación y `ROLE_DESCRIPTION/LEFT_TO_RIGHT` para roles de TURNNO; normalizar caja/inserción USER al correo mientras la respuesta mantiene su texto/identidad; suprimir sólo la referencia USER agrupadora en `ROLE_USER/RIGHT_TO_LEFT`. Mantener tipo/ID, filtros explícitos, lista/mensajes, request y permisos.
- **Pruebas requeridas:** API sintéticas SPEC006; regresiones SPEC005/SPEC004; Angular unitario y smoke aislado; revisar selecciones Q-009 y etiqueta USER con sufijo de aplicación. Sin Google ni datos/identidades reales.
- **Límites:** sin SQL/SP, permisos, Foundry al seleccionar, cambios visuales, producción, secretos, commit o push. La API `Enviar` no está autorizada para ningún paquete nuevo; requiere confirmación PO del SHA exacto. Sin ejecutar `Enviar`.
- **Gates:** `READY_FOR_QA=NO`, `IN_QA=NO` para T036 hasta que Development cierre preflight/smoke y entregue candidato exacto a Coordinator; CT de integración autenticada permanecen bloqueados si faltan canal/cuenta/fixture QA.

## Delta aprobado — T035 / roles por aplicación

- **Fecha/zona:** 2026-12-02 · America/Mexico_City.
- **Solicitud PO:** quitar `Estado de los resultados` de respuestas ROLE; seleccionar un rol llena Roles con `ROL-APLICACION` (ej. `ADMIN-TURNNO`); la pregunta por usuario en REVANNCHA filtra esa aplicación y no las demás.
- **Artefactos:** Q-006..Q-008, FR-026..028, SC-011..012, B-006-008/T035 y CT-006-28..30 están en `clarify.md`, `spec.md`, `plan.md`, `tasks.md` y `tests/test-plan.md`.
- **Analyze Coordinator:** sin conflictos críticos de cobertura/arquitectura/dependencias. La prueba real de aplicación requiere identidad/canal y fixture-reset QA; no se presenta un mock como resultado de catálogo.
- **Aprobación:** `PO-006-SDD-003`, respuesta «autorizado» al delta T035. Cubre implementación local Angular/API fuente y verificación técnica sintética en `MarVirtualWeb/` y `D:\Proyectos\API_dev`.
- **Resultado Development:** T035 implementado localmente; API SPEC006 15/15, regresión SPEC005 43/43 y Angular 14/14 PASS. Fuentes y hashes, comandos y límites están en `DEV_REPORT.md` y `evidence/T035-verification.txt`.
- **Estado:** API T035 desplegada en `mantarraya-dev`; SHA-256 `2AB53D2DEF08F35D891BC1BA8670E2A3BE709BFE297D78802EC65CFB44B2E990`; manifest posterior `sha256:d98eb3e890674699e3b96d6faa8bafc131f46aa1b5cb6b05e8f7434b3f803256`. QA de CT-28/30 en curso tras preflight Tester PASS; CT-29 consulta real permanece bloqueado.
- **Destino:** Angular `MarVirtualWeb/` y API fuente `D:\Proyectos\API_dev`; sin SQL/SP, permisos, cambios visuales ni producción. `Enviar` de cualquier paquete T035 requiere autorización del SHA exacto.

## Asignación anterior — Coordinator → Development: fixture QA T035

- **Fecha/zona:** 2026-12-02 · America/Mexico_City. **SPEC/nivel:** SPEC006 · L3.
- **Handoff:** Coordinator → Development, mismo chat.
- **Origen/destino:** `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts` y su `.spec.ts`, más `src/test-harness/spec006/` y runner `scripts/spec006-clipboard-smoke.mjs`. Se autoriza el ajuste funcional de normalización junto al fixture sintético, porque Tester detectó que la igualdad obligatoria `fragment.text === reference.displayLabel` descarta referencias T035 donde el mensaje conserva “ADMIN · Descripción…” y la caja debe mostrar `ADMIN-TURNNO`. Sin cambios HTML/CSS/layout/colores/tipografía/íconos, API, SQL/SP ni permisos.
- **Entrada:** `PO-006-SDD-003`, T035 aprobado; API ya desplegada bajo PO-006-DEV-005. Hallazgo Tester TEST-006-009: el fixture Angular actual emite ROLE genérico `Operador` sin ámbito; no puede demostrar `ADMIN-TURNNO`.
- **Trabajo:** aceptar `displayLabel` como label estructurado independiente del texto del fragmento, conservando tipo/UUID/label/insertion validados y el texto visible original. Extender fixture/runner para ROLE con texto “ADMIN · Descripción: Administrador TURNNO” + label/insertion `ADMIN-TURNNO`, e igual nombre para otra aplicación con ID distinto. Comprobar omisión de `Estado de los resultados`, click que llena sólo Roles, reemplazo entre aplicaciones, inserción sin envío y cero requests mientras borrador/lista permanecen.
- **Límites:** datos totalmente sintéticos y aislados; no incluir datos personales/credenciales ni consultar catálogo real. No cambiar decisiones ni propiedades de la UI aprobada.
- **Verificación Development:** unitarios Angular/smoke runner, build/manifiesto candidato nuevo con hash y smoke del candidato; adjuntar evidencia Development en `DEV_REPORT.md`.
- **Gates:** T035 sigue `IN_DEVELOPMENT`; no declarar `READY_FOR_QA` hasta entregar el candidato accesible para Tester. CT-29 real permanece bloqueado por identidad/canal y fixture-reset QA.

## Handoff anterior — Coordinator → Tester: preflight independiente T035

- **Fecha/zona:** 2026-12-02 · America/Mexico_City. **SPEC/nivel:** SPEC006 · L3.
- **Asignación:** Coordinator → Tester, mismo chat. Preflight/acuso de arranque propio realizado; ver TEST-006-010.
- **Candidato Angular:** `spec006-angular-20261202-202523`; manifest SHA-256 `1BB168A7830F7B813CA54E8442C91D577697F8700EF0435C0C1A89551222CA45`; ruta `D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\suite-Functional-20261202-202523\candidate.json`; URL aislada `http://127.0.0.1:4306/administracion-accesos`.
- **API DEV vigente:** release/tag `rel-2ab53d2def08f35d891bc1ba8670e2a3be709bfe297d78802ec65cfb44b2e990`; tar SHA `2AB53D2DEF08F35D891BC1BA8670E2A3BE709BFE297D78802EC65CFB44B2E990`; manifest posterior `sha256:d98eb3e890674699e3b96d6faa8bafc131f46aa1b5cb6b05e8f7434b3f803256`. Fuente: DEV_REPORT DEV-006-023. Swagger Tester HTTP 200/v1/campos T035 observado, pero no enlaza hash al runtime.
- **Preflight command:** `pwsh -NoProfile -File 'D:\Proyectos\MarVirtualPlatform\specs\006-portapapeles-visual-chat\tests\Invoke-Spec006ClipboardSuite.ps1' -Mode Preflight -CandidatePath 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\suite-Functional-20261202-202523\candidate.json'`.
- **Comprobación esperada:** Tester abre sus propios procesos/perfil Edge, bloquea Google Fonts, valida manifest/URL/fixture/reset y recorrido inicial lista→selección→caja→inserción sin envío. Evidencia propia en `TEST_REPORT.md`.
- **Prerequisitos:** fixture incluye respuesta visible `ADMIN · Descripción: Administrador TURNNO` con label/insertion `ADMIN-TURNNO`, y rol ADMIN de REVANNCHA con UUID distinto; usa sólo datos sintéticos.
- **DEV evidence:** `DEV_REPORT.md` DEV-006-024; npm 14/14, Candidate Functional 19/19 y Preflight Development 3/3.
- **Gates al cierre de asignación:** `READY_FOR_QA=YES`, `IN_QA=YES` desde 2026-12-02T20:28-06:00 sólo para QA focalizada T035 disponible. CT-29 real sigue bloqueado por falta de identidad/canal/fixture QA autenticados.

## Handoff vigente — Coordinator → Tester: QA focalizada CT-28/30

- **Fecha/zona:** 2026-12-02T20:28-06:00 · America/Mexico_City. Mismo chat.
- **Gate:** Tester CT-006-26 PASS, Preflight 3/3, candidato verificado. `READY_FOR_QA=YES`; `IN_QA=YES` para los casos disponibles. No equivale a QA_PASSED ni cierre.
- **Candidato:** `spec006-angular-20261202-202523`, URL loopback `http://127.0.0.1:4306/administracion-accesos`, manifest SHA-256 `1BB168A7830F7B813CA54E8442C91D577697F8700EF0435C0C1A89551222CA45`; ruta CandidatePath enlazada arriba.
- **API:** T035 reportado/desplegado SHA `2AB53D2DEF08F35D891BC1BA8670E2A3BE709BFE297D78802EC65CFB44B2E990`, manifest `sha256:d98eb3e890674699e3b96d6faa8bafc131f46aa1b5cb6b05e8f7434b3f803256`; RAG Swagger 200/v1 y contrato T035 observable. Swagger no expone hash runtime.
- **Asignación Tester:** ejecutar Functional 19 checks con `-CandidatePath` al mismo manifiesto. Añadir evidencia propia sobre CT-28 (mensaje ROLE sin frase genérica, texto visible conservado, label/insertion `ADMIN-TURNNO`, tipo/ID/app) y CT-30 (selección y reemplazo por homónimo `ADMIN-REVANNCHA`, caja Roles, otras cinco cajas intactas, borrador/mensaje conservados y cero envío/requests).
- **CT-29:** BLOCKED hasta que proveedor habilite identidad/canal QA y fixture/reset autenticados. La simulación local no puede demostrar filtro del catálogo real.
- **Responsabilidades:** Tester actualiza sólo `TEST_REPORT.md`/evidencia propia; Coordinator concilia `QA_COVERAGE.md` y estados. No usar datos personales reales ni credenciales.

## Handoff anterior — Tester entrega retest T035 al Coordinator

- **Fecha/zona:** 2026-12-02T20:18-06:00 · America/Mexico_City.
- **Acuse Tester:** Preflight propio PASS 3/3 y Functional PASS 17/17, Edge 158.0.4370.45, Google Fonts bloqueado; manifiesto Angular `848952BECB9833855DF470DD82811C6EEA4DF28C60AA33927E7C2CDAAB19F2A8`. Swagger propio HTTP 200/v1, contiene `selectionVersion`, `selectableContent`, `displayLabel`, `insertionText`.
- **Evidencia Tester:** `TEST_REPORT.md`, TEST-006-009; `evidence/retest-Preflight-20261202-201701/` y `evidence/retest-Functional-20261202-201722/`.
- **Limitación:** harness Angular usa fixtures sintéticos genéricos, sin rol `ADMIN-TURNNO` ni aplicación asociada en la respuesta; no integra el servicio API. Swagger prueba disponibilidad/contrato, no resultados. Sin identidad/canal/fixture autenticados no se probaron roles reales.
- **CT:** CT-006-26 PASS como arranque del harness Angular; no acredita el flujo T035 con API. CT-006-28/30 BLOCKED por falta de fixture de rol y aplicación T035; CT-006-29 BLOCKED por ausencia de cuenta/canal/fixture QA.
- **Gates T035:** `READY_FOR_QA=NO`; `QA_PASSED=NO`; el SPEC no está cerrado. T034 conserva su estado histórico de QA.
- **Acción desbloqueadora:** Development prepara fixture/candidato sintético `ADMIN`–`TURNNO` y otro rol/aplicación; proveedor/Coordinator habilita identidad/canal y fixture-reset QA para CT-29. Tester retoma únicamente con los insumos correspondientes.

## Handoff histórico — Tester entrega retest CT-006-26/T034 a Coordinator

- **Fecha/zona:** 2026-12-02T19:26-06:00 · America/Mexico_City.
- **Alcance confirmado:** compañía GeneralCompanies para “Dame las aplicaciones de HINEBA”; roles disponibles de HINEBA y catálogo de roles de TURNNO; relación pantalla→roles para “Los roles de ConsultaCatalogo”; aclaración de homónimos como referencias USER seleccionables. El PO retiró el último alcance rol→pantallas/etiqueta ADMIN completa, y se eliminó antes de la corrida final.
- **Referencia DEV:** `Traer` y comparación documentados arriba; sin SQL incluido ni cambio de SQL.
- **Resultados DEV:** API SPEC006 15/15; regresiones chat SPEC005 43/43; Angular unitarios 14/14; smoke Functional 17/17 en Edge aislado. Evidencia y comandos en `DEV_REPORT.md`, `evidence/T034-api-SPEC006.txt`, `evidence/T034-api-SPEC005.txt` y `evidence/suite-Functional-20261202-190550/`.
- **Candidato Angular sintético:** `spec006-angular-20261202-190550`, manifiesto SHA-256 `848952BECB9833855DF470DD82811C6EEA4DF28C60AA33927E7C2CDAAB19F2A8`.
- **API DEV:** PO-006-DEV-003 autorizó el tar SHA-256 `E920737966A7D08A197EA0E5337729BAAEBE4A8783E21DF31C7BF49D46ECA7F4`. Enviar PASS; release `e920737966a7d08a197ea0e5337729baaebe4a8783e21df31c7bf49d46eca7f4`; manifest digest posterior al envío `sha256:18275507032d44c9e5b4f782a90045e72fb551272745be22782a2431907c57f4`. No hubo rollback.
- **Límite de evidencia:** pruebas sintéticas verifican clasificación/filtros; no se consultó Mantarraya/SQL DEV ni se demostró la respuesta con roles reales TURNNO. El smoke no valida datos del catálogo.
- **Verificación:** runbook/Estado PASS; Auth Swagger y RAG Swagger HTTP 200; RAG v1 incluye `selectionVersion` y `selectableContent`. El primer health check devolvió respuesta vacía al iniciar; el reintento interno del runbook pasó. No se hizo consulta autenticada de roles reales TURNNO.
- **Residual:** primer tar rechazado por rutas con espacios pudo dejar carga `carga.*` en Mac DEV; no contenía credenciales, pero el wrapper no ofrece limpieza. Detalles en DEV_REPORT.md.
- **Acuse Tester:** CT-006-26 PASS, Preflight 3/3 para el candidato vigente; Functional sintético 17/17 PASS en Edge 158.0.4370.45. Ambos comandos y evidencia propia en `TEST_REPORT.md`, `evidence/retest-Preflight-20261202-192530/` y `evidence/retest-Functional-20261202-192619/`.
- **Candidato verificado:** `spec006-angular-20261202-190550`, manifest SHA-256 `848952BECB9833855DF470DD82811C6EEA4DF28C60AA33927E7C2CDAAB19F2A8`. Perfil temporal Tester, sin Google ni sesión/browser PO. Preflight abrió sus propios procesos y completó lista→selección→caja→inserción sin envío.
- **Límite:** smoke usa respuesta sintética y no consulta la API real ni valida los roles reales TURNNO. CT-006-27 BLOCKED por identidad/canal/fixture de QA ausentes; no se registra PASS para la búsqueda real.
- **Estado Coordinator:** `READY_FOR_QA=YES`, `IN_QA=YES` para continuar casos independientes del candidato T034; CT-006-27 y demás CT conservan sus estados específicos, no es QA_PASSED ni cierre.
# HMS vigente — SPEC 006 Portapapeles visual del chat

## Handoff completado — Coordinator recibe Tester T029 / QA en curso

- **Fecha/zona:** 2026-12-02T18:30-06:00 · America/Mexico_City.
- **Candidato exacto:** `spec006-angular-20261202-182207`; hash SHA-256 del manifiesto `F88E3E4604AA77F6C48F4AE75F4593373A6ACD909BE49D105DC5E7A10C620703`.
- **Evidencia:** `handoffs/006-portapapeles-visual-chat/evidence/suite-All-20261202-182207/` (All 17/17); Functional con `-CandidatePath` sin rebuild: `handoffs/006-portapapeles-visual-chat/evidence/retest-Functional-20261202-182724/` (16/16). Unitarios Development 14/14.
- **Comando Tester (desde raíz del workspace):** `pwsh -NoProfile -File 'D:\Proyectos\MarVirtualPlatform\specs\006-portapapeles-visual-chat\tests\Invoke-Spec006ClipboardSuite.ps1' -Mode Preflight -CandidatePath 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\suite-All-20261202-182207\candidate.json'`.
- **Requisitos del preflight:** Edge aislado, servidor sólo `127.0.0.1:4306`, integridad del manifiesto, fixtures/rol/reset sintéticos y recorrido inicial lista→selección→caja→inserción sin envío. Registrar su propio reporte/evidencia como Tester.
- **Estado de tareas:** T002 PARTIAL por renderer Arial (Inter no cargó con Google Fonts bloqueado); T003/T004 PASS técnico; T005 PARTIAL porque no hay consulta autenticada ni acceso/canal/fixture QA acreditado. T026 sólo desplegó API conforme a la autorización previa; Angular permanece local.
- **Gates:** `READY_FOR_QA=YES`, `IN_QA=YES` desde 2026-12-02T18:32-06:00, tras acuse independiente T029. CT-006-26 PASS; los demás casos conservan sus resultados reales.
# HMS vigente — SPEC 006 Portapapeles visual del chat

## Asignación anterior — completar preparación local (cerrada por DEV-006-017)

- **Fecha/zona:** 2026-12-02 · America/Mexico_City.
- **Handoff:** Coordinator → Development, mismo chat.
- **Alcance:** continuar T002, T003 y T004 según `specs/006-portapapeles-visual-chat/tasks.md`; para T005 ejecutar sólo el smoke independiente que no requiera acceso/cuenta real y registrar proveedor/acción faltante de integración.
- **Destino:** workspace local `MarVirtualWeb/`; evidencia en el handoff SPEC006. Sin nuevo despliegue, SQL, producción ni cambios API fuera del paquete API ya autorizado.
- **Insumos:** Figma nodo 1:40 ya leído; badge existente `badge bg-secondary`; selector Inter de plantilla; fixtures sintéticos existentes y Angular harness.
- **Entrega esperada:** mediciones/computed y capturas disponibles; reset/fixtures ampliados; runner reproducible Preflight/Functional/All que genere manifest, resultado por caso y limpie únicamente procesos/perfiles propios. Si una medición depende de red de fuentes o de referencia no disponible, conservar PARTIAL con evidencia y causa.
- **Gates:** no `READY_FOR_QA` ni `IN_QA` hasta candidato, recursos QA y acuse Tester definidos en el plan vigente.

## Actualización vigente — cierre T033

- **Fecha/zona:** 2026-12-02T18:02-06:00 · America/Mexico_City.
- **Handoff:** Development → Coordinator, mismo chat.
- **Resultado:** T033 PASS en Development. En la caja Usuarios y al insertar
  queda sólo el correo; la respuesta original conserva el nombre entre
  paréntesis. Se mantienen el tipo/ID y no cambia el request ni el perfil.
- **Verificación Development:** Angular unitarios 14/14 PASS; smoke sintético
  Edge headless 10/10 PASS, sin Google Fonts. Comando desde
  `MarVirtualWeb/`: `node scripts/spec006-clipboard-smoke.mjs`. Evidencia:
  `evidence/DEV-006-angular-smoke-user-email-box-final.json`.
- **Retest Tester:** ejecución independiente del runner actualizado, 10/10 PASS;
  caja e inserción sólo correo y respuesta original intacta. Evidencia:
  `evidence/TESTER-angular-smoke-user-email-box-retest.json`; dictamen registrado
  en `TEST_REPORT.md` y conciliado en `QA_COVERAGE.md`.
- **Estado de SPEC:** `IN_DEVELOPMENT`. El cambio de interfaz está en el
  workspace; no se desplegó Angular. API Mantarraya correspondiente a SPEC006
  sí fue desplegada previamente a DEV bajo PO-006-DEV-002.
- **Puertas:** no se declara `READY_FOR_QA` ni `IN_QA`. La verificación
  reportada por Development no sustituye Tester ni cubre el candidato Angular
  contractual, integración autenticada, comparación visual/computed ni el
  preflight independiente requerido por L3.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Completar candidato Angular, preflight contractual y cobertura L3 independiente; resolver visuales/computed | Coordinator coordina; Development prepara los insumos faltantes; Tester ejecuta tras asignación | T033 PASS; gates formales continúan 0 PASS, 13 PARTIAL, 14 BLOCKED; `READY_FOR_QA=NO`, `IN_QA=NO` | No se requiere para las tareas ya autorizadas; sólo si cambia alcance/destino o para ordenar el cierre formal |

- **Fecha/zona:** 2026-12-02 · America/Mexico_City.
- **SPEC/nivel:** `specs/006-portapapeles-visual-chat/`, L3.
- **Origen/destino actual:** Development → Coordinator, mismo chat; T025/T026 desplegados a DEV y verificados, con gates de QA independientes pendientes.
- **Estado:** `IN_DEVELOPMENT`. B-006-001 conserva tareas parciales de recursos/fixture/runner/integración; hay implementación local aprobada en API/Angular. No se declara bloque consumidor listo para QA.
- **Último ciclo:** PO aprobó el paquete e inicio el 2026-12-02T16:04:20-06:00 · America/Mexico_City; aprobación `PO-006-DEV-001`. B-006-001 entra a `READY_FOR_DEV` y luego `IN_DEVELOPMENT`; estado y autorización registrados en `EXECUTIONS.md`.
- **Autorización:** `PO-006-DEV-001` para SPEC/Plan/Tasks y `PO-006-DEV-002` para T026 `Enviar` únicamente del paquete con SHA registrado a `mantarraya-dev`; SQL, producción, `.env.dev`/Azure, commit/push y otros destinos excluidos.
- **Referencias:** SPEC/Clarify/Plan/Tasks, `contracts/clipboard-chat.md`, `data-model.md`, `research.md`, `visual-map.md`, `quickstart.md`, `tests/test-plan.md`, `analysis.md` en el paquete.
- **Criterios:** FR-001..024 y SC-001..009; 27 casos CT-006-01..27. Checklist documental 16/16.
- **Decisiones:** sólo selecciones temporales; historial/contexto/borrador/chat actual conservados. Badge plano nativo `badge bg-secondary` de plantilla por Q-003; no Primary ni estilos inventados.
- **Evidencia actual:** lecturas/comparación Mac y reportes de Development en `DEV_REPORT.md`; Tester ejecutó el flujo, registró fallo inicial `EBUSY` y retest corregido 9/9 PASS en `TEST_REPORT.md`; ambos JSON en `evidence/`. Tester ejecutó independientemente el arranque sintético, sin acuse de candidato exacto.
- **Bloque en curso:** B-006-007/QA preflight tras T025/T026 PASS. `Preparar` creó candidata y `Enviar` activó la mejora en DEV con rollback disponible; `Estado` y Swagger Auth responden. Swagger RAG en `127.0.0.1:15009` devuelve HTTP 200 y expone `selectionVersion`/`selectableContent`. Integración funcional autenticada y QA independiente sobre candidato todavía no ejecutadas.
- **Avance por bloque (sin elevar a QA):** B-006-001 PARTIAL (suite runner formal/manifiesto, reset y visuales pendientes); B-006-002 PARTIAL (contrato compilado/desplegado, pruebas sintéticas 13/13, CT QA 21/22 no ejecutados por Tester); B-006-003/004/005 PARTIAL (smoke Tester 9/9 y unitarios 13/13; matriz formal/browser/historial completa pendiente); B-006-006 PARTIAL (Badge/fuente integrados, computed/capturas y teclado visual pendientes); B-006-007 PARTIAL/BLOCKED (API desplegada, pero preflight contractual/candidato Angular/fixture y QA de integración faltan). No se promueve ningún bloque como QA_ACCEPTED.
- **Siguiente responsable:** Coordinator debe encargar a Tester la suite de arranque independiente sobre el candidato accesible y registrar las dependencias faltantes de fixture/cuenta y visuales; no `READY_FOR_QA` hasta satisfacer el preflight declarado.

## Asignación Tester — preflight sintético solicitado por PO

- **Asignación/alcance:** `PO-006-DEV-001` también pide demostración Tester del flujo completo Angular sintético sin Google ni navegador del PO. Coordinator asigna a Tester en el mismo chat una comprobación independiente del runner de preparación, anterior a la puerta formal, limitada al arranque y CT-006-01..20 aplicables al recorrido descrito. No autoriza cambiar código ni probar el forward HTTP/API/DEV.
- **Comando desde `MarVirtualWeb/`:**

```powershell
$env:SPEC006_EVIDENCE_PATH='D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-angular-smoke.json'
node scripts/spec006-clipboard-smoke.mjs
```

- **HMS/referencias:** `DEV_REPORT.md`, `specs/006-portapapeles-visual-chat/tests/test-plan.md`, `TEST_REPORT.md`. El runner abre Edge headless con perfil temporal, usa fixtures sintéticos, bloquea Google Fonts, y cierra sus propios procesos. Evidencia Developer es sólo referencia, no ejecución Tester.
- **Límite de puerta:** es una preprueba puntual del arranque por instrucción PO, no `READY_FOR_QA`, no `IN_QA`, no acuse contractual CT-006-26 (falta candidato inmutable/manifiesto/hash, referencia visual completa y reset/cuentas conforme al test-plan), y no PASS de CT-006-01..25 como suite completa. Tester registra sólo lo que ejecute y las limitaciones.

### Retest final del caso de logout

Development agregó la verificación de que, tras cerrar sesión y reabrir el chat,
las cajas están vacías. Development smoke PASS 9/9. Tester repitió el comando
de manera independiente con `SPEC006_EVIDENCE_PATH` en
`evidence/TESTER-angular-smoke-retest-02.json`; exit code 0, 9/9 PASS y limpieza
completa. Las dos ejecuciones previas permanecen como historial. TEST_REPORT y
QA_COVERAGE recibieron la actualización. La puerta formal sigue cerrada.

### Retest después de corrección del runner

Development corrigió el cierre del árbol Edge/Angular y la eliminación del perfil;
el retest Developer pasó (DEV_REPORT/evidence Developer). Tester repitió por su
cuenta el comando, con `SPEC006_EVIDENCE_PATH` en
`evidence/TESTER-angular-smoke-retest.json`; exit code 0 y 9/9 checks PASS. El
primer intento `EBUSY` y su JSON quedan conservados. Esta demostración satisface
que Tester puede arrancar el arnés local autónomamente, pero no los insumos de
CT-006-26: candidato inmutable/manifiesto/hash, referencias/computed, identidad
QA/canal y reset formal. `READY_FOR_QA=NO` e `IN_QA=NO`. Tester entregó
`TEST_REPORT.md`; Coordinator recibió el resultado y conserva la asignación QA
formal para después de resolver esas dependencias.
- **Snapshots:** `snapshots/` conserva SPEC/Clarify previos a correcciones, Plan/Research/Tasks/mapa visual previos a Q-003, selector previo y estado general previo. No se sobrescribió evidencia ajena.
- **Snapshots del ciclo SDD-006-002:** SPEC-v003, CLARIFY-v003, PLAN-v002, RESEARCH-v002, TASKS-v002, TEST_PLAN-v001, CONTRACT-v001, ANALYSIS-v001 y registros previos, todos en `snapshots/`. Los cambios de contrato de esta revisión son documentales, no código.
- **Git observado:** `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`, árbol previo con cambios; no commit/push/rama nueva.

## Preflight y acuse antes de QA

| Insumo | Estado / dueño |
|---|---|
| Peer SSH para referencia Mac | PASS: `Traer` por `192.168.3.188`, identidad fijada, copia válida y comparación registrada en DEV_REPORT. |
| Forward local de API Mantarraya DEV | Disponibilidad PASS: Swagger `RAG-MarVirtual` HTTP 200 en `127.0.0.1:15009`; proxy continúa a Mac `127.0.0.1:15008`. Eso no prueba que SPEC006 esté desplegado (campos no observados) ni integración con candidato. |
| Candidato exacto / manifiesto / build / SHA / imagen / URL | BLOCKED: todavía no implementado/entregado. Development. |
| Identidad sintética de pruebas | Diseñada para harness; no disponible. Development prepara, Tester comprueba. |
| Cuenta/canal propio de integración DEV | No entregado; Development/proveedor autorizado, sin secretos en repositorio. |
| Fixture/reset | F6/H6 definidos en matriz, runner por implementar T003/T004. |
| Referencias | Figma y capturas PO disponibles; Badge nativo localizado; Inter de plantilla aprobado y aplicado por Q-004. Capturas/computed de referencia y comparación siguen pendientes T002/T023. |
| Smoke Development sintético | PASS: `node scripts/spec006-clipboard-smoke.mjs`; 9 checks, Edge headless y Google Fonts bloqueado. Evidencia Development en `evidence/DEV-angular-smoke.json`. |
| HTTP/API contra DEV Mac | Forward disponible (Swagger 200); integración funcional/código SPEC006 no verificados. `192.168.3.188` identifica al peer SSH; forward local permanece `127.0.0.1:15009` → Mac `127.0.0.1:15008`. |
| Asignación/acuses Tester | Preprueba sintética completada; no existe acuse contractual del candidato para IN_QA. |
| Preparación / smoke funcional local | Smoke Development PASS y preprueba sintética independiente Tester PASS 9/9; preflight formal del candidato/API/visuales BLOCKED; no READY_FOR_QA. |

## Comando contractual para el futuro preflight

Runner disponible para arranque y recorrido sintético Angular en Edge headless:

```powershell
node scripts/spec006-clipboard-smoke.mjs
```

Development y Tester ejecutaron el comando cada uno en perfil aislado; los
resultados propios están separados en `DEV_REPORT.md` y `TEST_REPORT.md`. Tester
demostró que puede iniciar el arnés sin Google ni sesión PO. El comando no
identifica un candidato inmutable ni prueba el forward API DEV/comparación
tipográfica, que siguen bloqueando la puerta formal.

## API / SQL

Development implementó extensión aditiva de proyección RAG en `../API_dev/`,
manteniendo request/endpoints/autorización; 10 pruebas sintéticas API pasan. No
se hizo SQL nuevo ni lectura SQL DEV. T025 validará mapping/paquete SHA/Preparar;
T026 Enviar sólo con alcance DEV aprobado; T031 comprueba integración Angular y
conserva límites de integración.
El preflight SQL permanente se exige si un alcance posterior lo necesita; no
se toma como satisfecho por reportes anteriores.

## Addendum de coordinación — decisión de fuentes y avance vigente

**2026-12-02 · America/Mexico_City.** El PO emitió PO-006-VIS-003: seguir las
fuentes de la plantilla. Coordinator integró Q-004 en SPEC/Clarify/mapa/Tasks;
Development aplicó Inter a los cuatro selectores del componente, quitó los
imports exclusivos de Instrument Sans/Wix y obtuvo `npm run build --
--configuration development` PASS. No se cambiaron otros valores visuales.
Al momento de esta nota, T009 había llegado a 12 pruebas API (incluye serialización/reapertura y legacy);
En ese corte T006 seguía PARTIAL; la actualización posterior DEV-006-008 lo elevó a PASS. CT-006-23/24 permanece BLOCKED por
candidato/referencia, mediciones/capturas desktop/mobile y teclado; no se exige
descargar tres familias anteriores. T006/T009 quedan PASS para Development con
13/13 pruebas de contrato; T010 queda PASS: 12 catálogo/compatibilidad en su corrida inicial,
43 SPEC005, 7 SPEC004 y 5 multi-app. Las corridas de Tester anteriores al
cambio de fuente siguen siendo sólo evidencia funcional sintética y no cubren
fidelidad visual del nuevo candidato. `READY_FOR_QA=NO`, `IN_QA=NO`.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Coordinar cierre de preparación, gates de integración y eventual handoff QA L3 | Coordinator | `IN_DEVELOPMENT`; preprueba Tester 9/9 PASS; Swagger disponible; API funcional y fuentes/computed visuales pendientes | Ninguna para verificación local; no T026 `Enviar` ni ampliar destino. |

## Actualización Development — 2026-12-02 17:17-06:00

T011 PASS. Angular unitarios 8/8: referencias/versión inválida legibles sin
acción, etiqueta discordante, ID/tipo/textos inválidos, estructura inválida,
caret/rango conservando texto, inserción al final, reemplazo por tipo, límite y
cero llamada a sendMessage. T014/T015 siguen PARTIAL: falta cursor inicial y
obsoleto, además de inspección formal de requests/storage. La suite API actual
queda 13/13 para T006/T009; T010 PASS con regresiones locales declaradas.
Resultados en DEV_REPORT addenda DEV-006-008/009. CT formales no se elevan por
estos checks de Development; READY_FOR_QA=NO e IN_QA=NO.

## Actualización final de fuente y retest — 2026-12-02 17:25-06:00

La pila del componente coincide literalmente con la plantilla: `Inter, sans-serif`.
Build con salida temporal única y unitarios Angular 8/8 PASS. Tester repitió el
arranque/flujo sobre el workspace actual: 9/9 PASS con Google Fonts bloqueado;
evidencia `TESTER-angular-smoke-fonts-retest-02.json`. El intento previo de
copiar a `dist` acabó EPERM y no se registra como PASS; no afectó build temporal,
pruebas ni smoke. T002 sigue PARTIAL por falta de computed/capturas comparativas;
`READY_FOR_QA=NO`, `IN_QA=NO`.

## Continuación solicitada por PO — 2026-12-02 17:31-06:00

HMS: Coordinator → Development para completar los casos unitarios locales;
retorno a Coordinator para sincronizar esta guía. Tareas T014/T015 ampliaron
los unitarios Angular a 13/13: seis tipos/reemplazo independiente, cursor
inicial, caret obsoleto al final, rango/texto conservado, límite, activación
por teclado sin submit, cero escritura a Storage y respuesta tardía ignorada
al destruir el chat. Build Development en salida temporal única PASS.

El smoke Development lanzado desde `MarVirtualWeb/scripts/spec006-clipboard-smoke.mjs`
sirvió el harness, pero Edge no estableció CDP dentro de esta sesión; se detuvo
sin JSON ni PASS. No afecta el resultado independiente Tester 9/9 en
`evidence/TESTER-angular-smoke-fonts-retest-02.json`. La guía quickstart ahora
apunta al comando actualmente ejecutable y separa sus límites del preflight
contractual. T002–T005 continúan PARTIAL; T014/T015/T017/T019/T020 quedan
PARTIAL hasta completar la suite formal navegador; CT-006-23/24/26/27 siguen
pendientes. `READY_FOR_QA=NO`, `IN_QA=NO`.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Preparar runner/candidato inmutable, manifiesto/reset/referencias y completar la cobertura browser; luego reintentar preflight independiente | Development / proveedor de candidato; Tester tras asignación Coordinator | `IN_DEVELOPMENT`; build y 13 unitarios PASS; smoke de Development no completó CDP; Tester previo PASS 9/9 sintético | Ninguna para reparar runner/cubrir localmente. No ejecutar `Enviar`, usar SQL/producción ni ampliar destino. |

## Corrección del smoke de Development — 2026-12-02 17:35-06:00

El primer intento descrito arriba no completó CDP; al reintentarlo con la ruta
explícita de Edge y loopback local habilitado, Development obtuvo PASS 9/9 y
guardó su propio JSON `evidence/DEV-006-angular-smoke-final.json`. Esta evidencia
es separada de Tester y sólo demuestra el recorrido sintético. Build + unitarios
13/13 + smoke propio 9/9 pasan. `T002–T005` conservan pendientes formales;
T014/T015/T017/T019/T020 siguen parciales por cobertura no completa. CT formal
QA permanece 0 PASS / 13 PARTIAL / 14 BLOCKED; `READY_FOR_QA=NO`, `IN_QA=NO`.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Entregar candidato inmutable, matriz/reset contractual, referencias/computed y preparar integración; después asignar preflight | Development / proveedor; Coordinator y Tester en sus pasos | Smoke Developer 9/9 y smoke Tester 9/9 independientes; no candidato formal, no comparación visual ni CT-006-26/27 | Ninguna para terminar preparación local. No `Enviar`, SQL, producción ni ampliación de destino. |

## Despliegue DEV autorizado y verificado — 2026-12-02

El PO autorizó T026 por `PO-006-DEV-002`; Plan, Tasks y `AUTHORIZATIONS.md`
quedaron actualizados antes de invocar el runbook. T025 `Preparar` y T026
`Enviar` completaron con el mismo paquete local
`evidence/SPEC006-candidate-local.tar.gz`, SHA-256
`289E88BADC3C8DE8512386642243564626AAFF168007AFEE78ED6251C53215B5`.
La candidata preparada fue `rel-289e88badc3c8de8512386642243564626aaff168007afee78ed6251c53215b5`;
`Enviar` reportó despliegue validado por Swagger. El runbook conservó la imagen
anterior y su health check pasó tras un primer curl vacío durante el arranque;
rollback no requerido.

Verificación posterior: `Estado` respondió “Mantarraya DEV: Swagger responde en
la Mac”; GET `/swagger/RAG-MarVirtual/swagger.json` por `127.0.0.1:15009` dio
HTTP 200, 11.586 bytes, versión `v1`, con `selectionVersion` y
`selectableContent`. SHA del tar permanece igual. No se hizo consulta autenticada
ni prueba funcional contra cuentas/datos DEV. No SQL, Azure, `.env.dev`,
producción, commit o push.

`READY_FOR_QA=NO`, `IN_QA=NO`: falta el runner/preflight contractual T029,
referencias/computed visuales y fixture/cuenta autorizada para la integración
CT-006-27; Tester debe ejecutar por su cuenta en la versión exacta y reportar.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Completar preflight y suite L3 independiente; preparar datos/canal QA y cotejo visual | Coordinator asigna; Tester ejecuta; proveedor habilita fixture/cuenta y Development aporta candidato/manifest | T025/T026 PASS; API DEV activa y Swagger validado; QA formal sigue 0 PASS, 13 PARTIAL, 14 BLOCKED | La autorización T026 ya registrada sólo cubre este paquete y `mantarraya-dev`. No requiere nueva aprobación para las pruebas locales declaradas; cualquier cambio de alcance/destino requerirá registro propio. |

## Estado de T024/T025 y límite de aprobación — 2026-12-02 17:45-06:00

T024 quedó PASS para build Angular/API, regresiones locales y revisión de
requests/storage; detalles en DEV-006-013. T025 validó localmente el staging
saneado y creó `evidence/SPEC006-candidate-local.tar.gz` (146 archivos,
SHA-256 `289E88BADC3C8DE8512386642243564626AAFF168007AFEE78ED6251C53215B5`).
Tres archivos difieren del snapshot Mac, exactamente DTO y proyecciones SPEC006;
los componentes Utilerias y AlphaInventory coinciden. Los perfiles de
publicación, ServiceDependencies, launchSettings y artefactos sensibles se
excluyeron.

El intento que iba a ejecutar `Preparar` (enviar paquete a `192.168.3.188` para
compilar candidata, sin activarla) fue rechazado por auto-review por falta de
confirmación explícita visible del payload/destino. No se repitió por otro medio.
T025 queda PARTIAL; T026 `Enviar` sigue fuera del alcance. Hace falta la
aprobación explícita del PO sólo para la operación `Preparar` del tar y SHA
registrados. `READY_FOR_QA=NO`, `IN_QA=NO`.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Autorizar o rechazar `Preparar` para el paquete saneado; después completar visual/candidato y preflight formal de Tester | Product Owner para autorización; Development para preparar; Coordinator/Tester según handoff | T025 PARTIAL; tar local validado; candidato remoto no compilado; QA formal 0 PASS / 13 PARTIAL / 14 BLOCKED | Confirmar específicamente envío de `SPEC006-candidate-local.tar.gz` SHA-256 `289E88BADC3C8DE8512386642243564626AAFF168007AFEE78ED6251C53215B5` a Mac `192.168.3.188` para `Preparar`; esto no incluye `Enviar`. |


## Acuse Tester — T029 / inicio QA independiente

- **Fecha/zona:** 2026-12-02T18:31-06:00 · America/Mexico_City.
- **Candidato:** `spec006-angular-20261202-182207`, URL loopback `http://127.0.0.1:4306/administracion-accesos`, manifest SHA-256 `F88E3E4604AA77F6C48F4AE75F4593373A6ACD909BE49D105DC5E7A10C620703`.
- **Comprobación propia:** Preflight 3/3 PASS; All 17/17 PASS en Edge 158.0.4370.45, perfil temporal y Google Fonts bloqueado. Evidencia: `evidence/retest-Preflight-20261202-183014/` y `evidence/retest-All-20261202-183050/`; dictamen completo en `TEST_REPORT.md`, TEST-006-007.
- **Acuse:** puedo iniciar las comprobaciones del candidato local con fixtures sintéticos y reset; CT-006-26 PASS como acuse de preparación. CT-006-27 de integración autenticada sigue BLOCKED por insumos QA proveedor no acreditados; la fuente tipográfica renderizada fue Arial, por lo que la fidelidad Inter sigue PARTIAL. No promuevo el resto de casos.

## Estado histórico de fase — Coordinator (2026-12-02T18:32-06:00; supersedido por TEST-006-017)

`READY_FOR_QA=YES`, `IN_QA=YES` desde 2026-12-02T18:32-06:00. Tester acreditó
el arranque autónomo y recorrido sintético del candidato exacto. CT-006-26 PASS
sólo como preparación; CT-006-23 PARTIAL, CT-006-24 y CT-006-27 BLOCKED.
Cobertura formal actual: 1 PASS / 16 PARTIAL / 10 BLOCKED. No `QA_PASSED` ni
cierre de SPEC.

## Estado vigente — Chat68 TEST-006-017

- **Fecha/zona:** 2026-12-02 · America/Mexico_City. Coordinator → Tester → Coordinator, mismo chat.
- **A/B sintéticos:** LocalDB 41/41 y SPEC006 23/23 PASS; Angular manifest `604DC4E6A5E423BE0A7CE7F416BF63C4AE6BE5996F3ECA1C9CD53C286459A50C`, Preflight 3/3 + All 22/22 PASS. Ver `TEST_REPORT.md` TEST-006-017 y `evidence/CHAT68_MATRIX_20261202.md`.
- **Visual:** CT-006-23 FAIL por padding de Badge distinto a PreClinic; `DEF-006-009` abierto, siguiente responsable Development para corrección con valor nativo; Tester retesta. La familia Inter queda PARTIAL: Google Fonts bloqueado y no hay archivo local revisado.
- **Integración DEV:** preflight C BLOCKED; loopback 4200, 15009 y 11433 cerrados desde este entorno. Admin/proveedor QA debe habilitar forward, identidad de prueba y fixture sintético reiniciable por canal autorizado. Development identifica/prepara la API tras aprobación exacta del SHA r6. Sin cambios SQL, producción, secretos ni sesiones personales.
- **Chat68:** En fix35 hay PASS focal Tester en 09/10, 21/22/27/39/50/57; el inventario sigue incompleto y no equivale a reconciliación 68/68. No mezclar con fix34.
- **Gates:** permanecer `IN_DEVELOPMENT`; `READY_FOR_QA=NO`, `IN_QA=NO`, `QA_PASSED=NO`, `READY_TO_CLOSE=NO`. SPEC006 sigue abierto.

## Handoff Development → Tester — retest visual focalizado T023

- **Fecha/zona:** 2026-12-02 · America/Mexico_City; mismo chat.
- **Candidato Angular exacto:** `spec006-angular-20261202-234318`; manifiesto `evidence/suite-All-20261202-234318/candidate.json`; SHA del manifiesto `DA67FAADCB517C621A80912B3F7A64E4F027FE70745CCA5652F383985ED9CD1A`; URL `http://127.0.0.1:4306/administracion-accesos`; Edge 158.0.4370.45; Google Fonts bloqueado. Candidato estático/sintético, no DEV API.
- **Cambio Development:** Q-003 aplicado en Badge: padding `4px 7.2px`, `vertical-align: middle`; smoke propio build + All 22/22 PASS. Valores post-fix registrados en `evidence/suite-All-20261202-234318/visuals/computed-styles.json`.
- **Asignación Tester:** ejecutar desde proceso/perfil propio Preflight 3/3 y All focalizado sobre el `candidate.json` exacto; repetir computed y cotejo de CT-006-23 con plantilla/Figma, confirmar que el click inserta sin enviar y conserva el texto. Registrar dictamen y screenshots propios en TEST_REPORT/evidencia.
- **Límites/gates:** sólo retest T023 sintético; no `IN_QA` ni `READY_FOR_QA` para integración. Fallback Arial persiste porque Inter llega de Google y no hay asset local revisado; reportar PARTIAL. Preflight C continúa bloqueado. No cierre.









## Actualización del handoff — TEST-006-018

Coordinator recibió el retest independiente del candidato `spec006-angular-20261202-234318` (manifest SHA-256 `DA67FAADCB517C621A80912B3F7A64E4F027FE70745CCA5652F383985ED9CD1A`): Preflight 3/3 y All 22/22 PASS. El recorrido cubre lista sintética → selección → caja → inserción conservando borrador sin envío y limpieza al salir, recargar o cerrar sesión. El cotejo confirma el padding/alineación nativos; CT-006-23 sigue PARTIAL por Inter no renderizada offline y estados/foco no cotejados. La API sintética conserva 41/41 y 23/23. La capa C continúa BLOCKED: servicios loopback 4200/15009/11433 cerrados; responsable administrador/proveedor QA, requisito mínimo forward + identidad de prueba por canal aprobado + fixture sintético reiniciable. No se usaron sesiones personales, secretos, SQL ni producción. r6 queda en espera de aprobación del SHA exacto. `READY_FOR_QA=NO`; no cerrar SPEC006.

## Estado vigente — despliegue r6 y retest Tester (TEST-006-019)

- **Fecha/zona:** 2026-12-03 · America/Mexico_City. **SPEC/nivel:** SPEC006 · L3.
- **Handoff:** Coordinator → Development → Coordinator → Tester → Coordinator, mismo chat.
- **DEV:** r6 `7C8C67AD5C74EA7A8BF05D6DB40CBCF048ED203A10FF4881845E85F7F73D8B65` preparado y enviado con aprobación PO exacta; runbook confirmó Swagger válido, no rollback. Image manifest de Enviar `sha256:b63fa74939011aa8c529aa9cb93cd8b08719d32653ec5c4595006cac972f0441`. Ver DEV-006-034 y logs `DEV-r6-{Preparar,Enviar}-20261203.txt`.
- **Tester:** Swagger RAG-MarVirtual HTTP 200, ruta chat presente; POST vacío sin credenciales devuelve 401. No se hizo query funcional. Evidencia `TESTER-r6-DEV-smoke-20261203.txt` y TEST-006-019.
- **C/CT-006-27:** release y disponibilidad ya confirmadas; la prueba integrada sigue BLOCKED porque `localhost:4200` está cerrado y faltan identidad/canal de QA y fixture sintético reiniciable. Requisito mínimo: habilitar Angular/proxy 4200, entregar identidad por canal autorizado y fixture con procedimiento reset. SQL no se consultó.
- **Chat68:** En fix35 hay PASS focal Tester en 09/10, 21/22/27/39/50/57; el inventario sigue incompleto y no equivale a reconciliación 68/68. No mezclar con fix34.
- **Gates:** `READY_FOR_QA=NO`, `IN_QA=NO`, `QA_PASSED=NO`, `READY_TO_CLOSE=NO`. SPEC006 abierto; sin cierre.

## Corrección ambiental postdeploy — 2026-12-03

- **Disponible:** SSH/Estado de mantarraya-dev, proxy API `15009`, Swagger RAG HTTP 200 y TCP `11433`.
- **Pendiente seguro:** el preflight SQL de autenticación no se ejecutó: SSMS abierto y `Get-Secret` ausente. No se cerró la sesión ni se accedió a secretos.
- **Pendiente de QA:** Angular `4200` cerrado; no se dispone de identidad/canal QA ni fixture sintético con reset. Chat68 C continúa 68 BLOCKED.
- **Acción requerida:** cerrar SSMS y habilitar el almacén aprobado para que Development complete el preflight; administrador/proveedor QA debe habilitar Angular/proxy e identidad/fixture. No consulta SQL todavía.

## Resultado adicional Tester TEST-006-021

CT-006-24 pasó de BLOCKED a PARTIAL: Enter/Espacio seleccionan referencias sintéticas sin enviar. Conteo formal vigente 1 PASS / 17 PARTIAL / 9 BLOCKED. Chat68 permanece 0 PASS / 44 PARTIAL / 24 BLOCKED global y C=68 BLOCKED. La tarea sigue abierta.

## Estado actual — revalidación de localhost, 2026-12-03

Angular está disponible en `localhost:4200` y el proxy `/api` alcanza la ruta protegida (HTTP 401 sin credenciales). El listener sólo está enlazado a `::1`; `127.0.0.1:4200` no responde. Se resolvió el requisito 1. Sigue bloqueada la consulta funcional integrada por falta de identidad QA autorizada y fixture sintético reiniciable. El preflight SQL autenticado también espera SSMS cerrado y almacén de secretos autorizado. No se ejecutó SQL.

## COORD-006-044 — despliegue T042 y handoff QA

- **Fecha/zona:** 2026-12-03 · America/Mexico_City. Paquete SHA `22E06AB878C618D7227B20DA46AE3E2815A278373052BAA3CEE9EE3F949CC640` desplegado en `mantarraya-dev` tras aprobación PO exacta. `Preparar`/`Enviar` exit 0; manifest `sha256:a8150bc64e05ec94da92706af7c1c38d52a443c17b5682dd8f728581f86832df`; Swagger HTTP 200 y ruta de chat presente. Evidencia `evidence/DEV-T042-deploy-20261203.txt`, DEV-006-037.
- La matriz conserva 0/46/22 global y C 0/0/68 hasta que Tester ejecute los casos integrados; ahora Angular/proxy y API están disponibles. Los casos objetivo 03, 14 y 65 quedan listos para retest sobre el SHA desplegado, sin convertir A sintética en C PASS.
- **Bloqueo real restante:** identidad de QA autorizada para `localhost:4200` y fixture sintético con mecanismo de reset para los datos HINEBA, Carlos Delgado y roles REVANNCHA; responsable: administrador/proveedor QA y proveedor de datos. Acción: habilitar la identidad y reset, luego Tester ejecuta los tres prompts exactos vía proxy. No se usará cuenta personal.
- Gates SPEC006: `READY_FOR_QA=NO` hasta cumplir el preflight/insumos de prueba exigidos por L3; `QA_PASSED=NO`, `READY_TO_CLOSE=NO`. No cierre.



## COORD-006-045 — comprobación de acceso y preflight Chat68

- **Fecha/zona:** 2026-12-03 · America/Mexico_City. Coordinator ejecutó comprobaciones no destructivas sobre API DEV T042, tar SHA `22E06AB878C618D7227B20DA46AE3E2815A278373052BAA3CEE9EE3F949CC640`.
- Angular login y ruta protegida HTTP 200; challenge OAuth ELFARO por proxy HTTP 200 (nonce descartado); POST anónimo al chat HTTP 401. El flujo existente puede iniciar el challenge, pero no se confirmó sesión de ADMIN ni permiso exclusivo de chat.
- Preflight SQL no ejecutado: al momento de la ejecución, SSMS estaba abierto; el destino y TCP eran accesibles, pero no se intentó autenticación SQL ni lectura de datos. No cerrar SSMS en nombre del usuario.
- No hay cargador/reset DEV Chat68; el fixture T025 existente revierte su transacción y no sirve a una API externa. No se crearon datos en DEV.
- Requisitos externos: custodio de identidad habilita la identidad Google existente de ADMIN por Secret Manager conectado y confirma scope chat-only; usuario cierra SSMS; Development/proveedor QA valida seed/reset sintético y Tester lo ejecuta de forma independiente. C=68 BLOCKED; no `READY_FOR_QA`, `QA_PASSED` ni cierre. Evidencia: `evidence/COORD-Chat68-access-preflight-20261203.md`.

## Cambio de criterio del preflight SQL DEV: SSMS puede permanecer abierto

Por indicación del PO del 2026-12-03, se elimina el requisito de cerrar SSMS. Esto sustituye las indicaciones previas de cierre de SSMS en este handoff; los registros de ejecuciones anteriores conservan su valor histórico.

Development debe ejecutar el preflight de solo lectura desde su propio proceso, con sqlcmd y la credencial de marvirtual_dev provista por un lector autorizado. No reutilizar la sesión de SSMS ni la sesión personal del PO. Registrar el resultado real, base y usuario efectivos, sin secretos. Si no puede ejecutarse, registrar el impedimento concreto (túnel, lector autorizado, autenticación o permisos). SSMS abierto no es motivo de bloqueo. No se ha ejecutado el preflight mediante este cambio documental y los demás requisitos de QA siguen vigentes.





### Reintento de carga — 2026-12-03

El segundo intento de `Load` con el acceso de loopback habilitado volvió a detectar SSMS y salió antes de `sqlcmd`. Un sondeo no elevado posterior no lo vio; no hay evidencia de conexión ni DML. El requisito es mantener SSMS cerrado durante toda la invocación que accede al túnel. El smoke Tester y Chat68 siguen sin ejecutarse.

### Estado tras cambio de IP — 2026-12-03

Tester/Development confirmó que el forward `127.0.0.1:11433` acepta TCP tras el cambio anunciado a `192.168.3.182`. `Load` volvió a quedar bloqueado por SSMS abierto en el contexto autorizado; no se conectó a SQL ni se escribió. La IP remota no se considera validada por este sondeo TCP. Cerrar SSMS y mantenerlo cerrado durante la operación es el requisito restante.

### Último intento — SSMS seguía activo en el contexto del runner

Aunque el usuario indicó «Listo ya puedes ejecutar», el contexto con acceso al túnel muestra `SSMS.exe` con una consulta abierta a `127.0.0.1,11433` / `MarVirtualDb_Dev`. El loader abortó antes de `sqlcmd`; no hubo conexión del loader ni cambios. El forward TCP está abierto. Se requiere cerrar completamente SSMS y mantenerlo cerrado durante `Load`/`Verify`.

## Estado vigente — retest integrado T044 y regresión de rol en ELFARO

**Fecha/zona:** 2026-12-03 · America/Mexico_City. **Responsable vigente:** Coordinator; ejecución propia de QA: Tester en este chat; Development entrega T044.

- **Corrección registrada:** DEF-006-011 / DEV-006-043 para las dos formulaciones de pantallas por rol `FARO_ADMIN-ELFARO`; ambas se reproducen con sus equivalentes sintéticos como `SCREEN_ROLE` en API T044. No cambios SQL/SP/esquema, permisos, UI ni producción.
- **Retest focal:** TEST-006-026. R1, R2 y el recorrido de dos clics R3 PASS; `Login/Logout 200`; fixture `Reset/Verify` antes y después PASS. La caja conserva `SPEC006CHAT68QA_ADMIN-ELFARO`, inserción preserva borrador y no hay requests hasta el envío explícito. Evidencia vigente `evidence/TESTER-Chat68-DEV-T044-final11-20261203.json`.
- **Chat68 completo:** 68/68 respuestas HTTP 200, cero fallos de transporte en `evidence/TESTER-Chat68-DEV-T044-final2-20261203.json`. El retest final9 preserva esos 68 resultados y agrega las tres regresiones. El estado global requiere cotejo de expected result por fila; no reetiquetar los 68 como PASS.
- **Gates actuales:** `READY_FOR_QA=YES`, `IN_QA=YES` para el candidato T044 y casos integrados disponibles, tras el login/arranque independiente de Tester y la ejecución real con reset. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`; SPEC006 permanece abierto.
- **SSMS:** por instrucción expresa del PO, SSMS abierto no bloquea pruebas; el fixture se ejecutó con su comando independiente y Reset/Verify pasó. Esta instrucción supersede notas históricas que pedían cerrar SSMS.
- **Siguiente acción:** Tester continúa el cotejo de expected result Chat68 por caso; Coordinator mantiene la matriz y pendientes. No se requiere una nueva autorización para retestar dentro del alcance aprobado.

### Resultado CT-006-53 — repetibilidad integrada confirmada

Tester completó TEST-006-027: pregunta sintética de aplicaciones → `Reset` → `Verify` → pregunta idéntica desde Angular contra API T044; ambos status 200, respuesta con ambas aplicaciones sintéticas y hash idéntico. Login/logout HTTP 200; perfil y token limpiados. CT-006-53 pasa; evidencia `evidence/TESTER-ChatQA-reset-smoke-20261203.json`. En conjunto CT-006-53 y CT-006-54 están PASS focalizados; Chat68 expected review permanece pendiente, `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.







## Estado vigente — Q022 / T066 aceptado focalmente en DEV

**Fecha/zona:** 2026-12-03 · America/Mexico_City. Este estado supersede las entradas previas que describían Q022 como análisis o implementación pendiente; no altera los registros históricos.

- **Candidato activo:** `SPEC006-Q022-20261203-r5`, SHA-256 `47E3BDE243B405EA5C5C2D8BE8DFA80D19073C66C0BEF9A405BA1D9F24FC6CEF`. Tester comparó independientemente 126/126 archivos de la fuente activa contra el manifiesto (`PASS_ACTIVE_SOURCE_MATCH`).
- **Dictamen Tester:** `PASS_Q022_T066_ACCEPTANCE`; Angular DEV, perfil Edge aislado, login/logout HTTP 200; listados 102/102, relaciones 221/221 en 13 operaciones/direcciones, focales 13/13; 0 casos con llamada no-cero a Foundry. Handoff: `TEST_REPORT.md`, TEST-006-038; agregado `evidence/TESTER-Q022-r5-summary-20261203.json`.
- **Smoke Development/Coordinator:** 19/19 (`PASS_SMOKE_ONLY`), independiente de la matriz Tester; evidencia `evidence/DEV-Q022-smoke-r5.json`.
- **Reversión:** manual únicamente, usando paquete previo preparado r4 y el runbook `Enviar`; validar SHA y Swagger/chat tras la operación. No se ejecutó rollback.
- **Alcance del estado:** Q022/T066 pasa focalmente para esta candidata. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`; Q020, Chat68 y los CT/restantes de SPEC006 siguen abiertos. No cerrar SPEC006.

## Q-023 — relaciones e-R completas, límites y reglas competidoras

**Fecha/zona:** 2026-12-04 · America/Mexico_City. **Nivel:** L3. **Estado:** SDD Q023 formalizado y analizado; `DRAFT`/`READY_FOR_DEV=NO` hasta el preflight T067. No modifica ni reutiliza el dictamen Q022/T066.

- **Alcance/destino PO:** API compartida `D:\Proyectos\API_dev`; solo Mantarraya `mantarraya-dev` y, si hace falta por las operaciones que faltan, `MarVirtualDb_Dev`. Autorización de alcance registrada en `AUTHORIZATIONS.md` `PO-006-Q023-001`. Sin producción ni alcance ajeno.
- **Matriz previa:** 30 sentidos, cada uno con estado actual por inspección estática, fuente de verdad, filtros, expected y caso en `specs/006-portapapeles-visual-chat/q023-relation-matrix.md`; además Q023-FUP-01/02 para alternativas explícitas de no-pertenencia.
- **SDD:** FR-059..069 / SC-037..040 en `spec.md`; Q023-01..07 sin preguntas pendientes en `clarify.md`; Plan en `plan.md`; T067..T073 ordenadas en `tasks.md`; cobertura obligatoria en `tests/test-plan.md`; CT-71..75 planeados y NOT RUN en `QA_COVERAGE.md`.
- **Analyze (no mutante):** prerequisites confirma feature activa SPEC006 y tareas presentes; no existe `.specify/extensions.yml`. No se detectaron requisitos sin tarea, ciclos o contradicciones bloqueantes. La secuencia está definida T067→T068→T069→T070→T071→T072→T073; reglas duplicadas sólo se limpian después de sustituto probado, luego Tester repite la matriz. Todos los resultados de Q023 siguen NOT RUN.
- **Gate vigente:** Development ejecuta T067: `Traer` la fuente activa sin sobrescribir API_dev y comparar; preflight SQL autenticado/read-only confirma `MarVirtualDb_Dev` y `marvirtual_dev`, `Chat_AssertFaroAdmin`, allowlist/filtros actuales y estado del fixture. No editar API/SP, ejecutar DDL/DML ni migrar hasta PASS y el segundo check destino/permisos justo antes de la migración.
- **Estado de producto Q023:** no se han cambiado API, SQL, fixture, Angular, reglas de búsqueda, permisos o servicios. No hay SHA candidata ni despliegue Q023; no `READY_FOR_QA`.

## DEV-006-Q023-T067 — preflight bloqueado

**Fecha/zona:** 2026-12-04 · America/Mexico_City. Development ejecutó el preflight read-only exigido antes de cualquier cambio. El `Traer` con el runbook autorizado a `192.168.3.182` terminó con SSH `Permission denied`; no se obtuvo fuente activa y el tar vacío de fallo se retiró. Los forwards `127.0.0.1:11433` y `:15009` no responden; `Get-Secret` no está disponible para este proceso. No se ejecutó sqlcmd, autenticación ni consulta SQL, DDL/DML, ni se cambió API, fixture, túnel, SSH o infraestructura. Evidencia: `evidence/DEV-Q023-T067-preflight-20261204.md`; reporte de Development: `DEV_REPORT.md`.

**Bloqueo mínimo y responsables:** (1) operador local del túnel: reabrir los mismos forwards autorizados, sin modificar SSH; (2) custodio del almacén de secretos: habilitar al proceso Development un lector efímero ya aprobado para `#DB development`/principal `marvirtual_dev`, sin compartir secretos por chat; (3) si el runbook aún recibe `Permission denied`, custodio de la Mac/llave autorizada: restablecer el acceso existente. Requisito T067: paquete activo comparable, TCP/API disponibles y preflight SQL autenticado de solo lectura PASS conforme a `handoffs/WORKFLOW.md`.

**Dictamen:** `T067=BLOCKED`; tareas dependientes T068–T073 no iniciadas y `READY_FOR_DEV=NO`. Q022/T066 permanece aceptado en su registro separado; no prueba Q023. Las pruebas Q023 continúan NOT RUN y no hay despliegue/candidata Q023.
- **Siguiente responsable:** Development, T067 exclusivamente. Si falta túnel/lector autorizado o permiso, registrar requisito/responsable/acción y avanzar sólo con investigación/validación independiente de ese bloqueo.

### Reintento T067 tras aviso de túnel — 2026-12-04

Tras el aviso del PO, Coordinator confirma el reintento documentado por Development: desde el mismo proceso Windows `Test-NetConnection` a `127.0.0.1:11433` y `:15009` volvió a responder `False`; `Traer` contra `192.168.3.182` devolvió SSH `Permission denied`; `Get-Secret` permanece ausente. El archivo de salida vacío se retiró. Evidencia: `evidence/DEV-Q023-T067-preflight-20261204.md` y `DEV_REPORT.md`.

**Estado sin cambio:** `T067=BLOCKED`, `READY_FOR_DEV=NO`; no SQL ni implementación. El siguiente intento requiere que el operador habilite los forwards autorizados en el contexto accesible para Development y que el custodio restablezca el acceso de la llave ya autorizada si persiste el rechazo; el custodio de secretos habilita el lector efímero aprobado para `#DB development`/`marvirtual_dev`. No se requieren secretos por chat ni un cambio de infraestructura.

### Aclaración tras confirmación del PO — 2026-12-04

El PO confirma que sus forwards continúan activos y que las llaves están en SECRET. Los `False`/`Permission denied` registrados son del contexto de Development y no contradicen la disponibilidad desde el entorno del PO. El runbook usa una llave SSH separada en el perfil de Development, que está presente pero el host no acepta; tampoco hay lector `Get-Secret` en este proceso. No pedir al PO cerrar/reiniciar el túnel ni enviar llaves. Acción pendiente del administrador del runner: enlazar Development con el forward y lector SECRET ya disponibles, o ejecutar mediante el mecanismo aprobado que los consuma; el custodio Mac restablece el principal del runbook si continúa el rechazo. T067 permanece `BLOCKED` sólo para este contexto hasta verificar fuente activa y preflight SQL propio.

## Q023 — transición a READY_FOR_DEV tras T067 — 2026-12-04

**T067 PASS**, evidenciado por Development: runbook DEV `Estado`/`Traer`; paquete activo SHA-256 `86F24EEB1E46750C4201E488C84D6D174C977B632AB47F3EEAF183DB0C9B9B10`; 118/118 archivos del API incluidos comparados con fuente local; preflight SQL efectivo `MarVirtualDb_Dev | marvirtual_dev | marvirtual_dev`; fixture Verify PASS y sintéticos suficientes (1 rol huérfano, 4 usuarios activos app sin pertenencia empresarial, 1 aplicación huérfana); allowlist/filters/guard presentes; `ALTER` del SP existente y esquema permitido. Sin DDL/DML.

**Estado:** `READY_FOR_DEV=YES`; Development inicia T068 Datos. Revalidación independiente de base/principal/permisos es obligatoria antes de ejecutar la migración. Q023 sigue abierto; no `READY_FOR_QA`, `QA_PASSED` ni cierre. Q022/T066 continúa separado. Fuente activa/cotejo y evidencia SQL: `evidence/DEV-Q023-T067-preflight-20261204.md`; reporte propio: `DEV_REPORT.md`.

## Q023 — desarrollo T068 en curso

**Responsable:** Development. **Fecha/zona:** 2026-12-04 · America/Mexico_City. Inicio de T068 tras T067 PASS. La verificación SQL mostró que el fixture actual ya contiene los casos sintéticos requeridos; no se ampliará ni cargará/restablecerá. El cambio se limita al procedimiento existente `MARVIRTUAL.Chat_ExploreAccess` y una migración/rollback manual aditivos en `D:\Proyectos\API_dev\DataBase\RAG-MarVirtual`; sin tablas nuevas, grants, filas reales, UI ni producción. Antes de aplicar se repetirá el check de base, usuario y permisos.

## Estado vigente Q023 — integración T072 bloqueada por HTTP 500

**Fecha/zona:** 2026-12-04 · America/Mexico_City. Este estado supersede los estados Q023 anteriores de “T068 en curso”, “sin implementación” y “READY_FOR_DEV”; conserva su trazabilidad histórica.

- **T067 PASS.** Fuente activa y preflight autenticado SQL DEV comparados; evidencia `evidence/DEV-Q023-T067-preflight-20261204.md`.
- **T068–T071 PASS en alcance técnico.** SP existente migrado/verificado, fixture sintético existente íntegro, parser/controller y pruebas de regresión de código completos. Inventario de reglas en `specs/006-portapapeles-visual-chat/q023/T071-rule-inventory.md`; build Q023 5/5, SPEC006 53/53, SPEC005 35/35, SPEC004 7/7.
- **T072 FAIL.** Paquete r4 desplegado sólo en DEV (SHA `86BE07CFDD4673FEF80D883F009A62D3A046BA08E955944967EA797C8049BDA0`, OCI `sha256:dc095a52cd28f53b458fc32a3ca46ae8dad6263e342ffd6d19f4b91d6ea080d8`). Swagger 200; listado global por chat 200 y Foundry 0. Login QA 200. Cinco consultas relacionales sintéticas por chat recibieron HTTP 500 con cuerpo/headers vacíos. Lectura independiente read-only del procedimiento devuelve la relación sintética esperada; no se ha observado el stacktrace para atribuir causa. Evidencia saneada: `evidence/DEV-Q023-T072-http-smoke-failure-20261204.md`.
- **Acción desbloqueante:** operador de Mac con acceso Docker entrega líneas filtradas/saneadas del log de `mantarraya-dev` al reproducir una consulta relacional, con el comando read-only descrito en evidencia T072. No enviar credenciales/tokens ni cambiar/reiniciar SSH, túnel o servicios. El proceso local actual no puede leer el forward ni conectar SSH (`15009=False`, `11433=False`, SSH `Permission denied`).
- **Gates:** `READY_FOR_QA=NO`, `QA_PASSED=NO`, `READY_TO_CLOSE=NO`. T073 Tester Angular queda bloqueada por T072 y no se atribuye pase independiente. Q023/SPEC006 siguen abiertos. No se ejecutó rollback; está documentado manualmente con guardas.

### Reintento de diagnóstico T072 — acceso Docker/log bloqueado

**2026-12-04 13:23:32 UTC.** Coordinator repitió únicamente la lectura de estado por el runbook autorizado: SSH a `192.168.3.182` devolvió `Permission denied` (255); los forwards locales `15009` y `11433` no están accesibles; el runner no tiene Docker CLI. No se reprodujo consulta sintética en este intento y no se capturó nueva excepción/correlation ID. No se cambió SSH, permisos, túnel ni servicios. **Responsable del paso pendiente:** operador de Mantarraya DEV con acceso Docker en la Mac; debe reproducir `Dame los roles de la aplicación SPEC006CHAT68QA_APP_A` y entregar las líneas filtradas/saneadas del log con hora UTC o ID de correlación. Evidencia actualizada: `evidence/DEV-Q023-T072-http-smoke-failure-20261204.md`. Se mantiene T072=FAIL; no se avanzó smoke, T073 ni cierre.

### Retest focal T072 — defecto Dapper corregido en fuente; entrega DEV bloqueada

**2026-12-04:** operador reportó `System.InvalidOperationException` a las 14:02:09.896 UTC, Request ID `0HNQHR3CJC2DL:00000001`; Dapper no materializó `RagExplorerRow` por la diferencia constructor/result set (8 columnas del SP frente a 11 parámetros posicionales). Development agregó constructor público vacío y setters a `RagExplorerRow`, conservando el constructor usado por código existente, y agregó una regresión con `GetRowParser<RagExplorerRow>()` sobre las ocho columnas/tipos/orden efectivos. Q023 **6/6 PASS**; salida `evidence/DEV-Q023-T072-Dapper-regression-20261204.txt`, SHA-256 `2E6A530301E29C01910700CCE706F7980499C7E702CCD40F86A435FF4CF012AE`.

Paquete listo `evidence/SPEC006-Q023-20261204-r5.tar.gz`, SHA-256 `9176F6556871AF57658562AB742283EDF017ED57088CBA7A4C6FA61ADF1E3448`. El intento `Enviar` por el runbook autorizado devolvió SSH `Permission denied`, exit 255; r5 no llegó a la Mac y no se repitió la consulta contra el binario corregido. **T072 sigue FAIL** hasta desplegar r5 y demostrar ese caso focal; T073 y el smoke completo no se iniciaron. Requisito/responsable: operador/custodio del contexto Mantarraya DEV que ya tiene autorizada la llave/runbook debe ejecutar el envío mediante ese contexto, o restablecer el acceso de despliegue existente. Después Development repite sólo la consulta sintética y documenta HTTP/resultado/error. Detalle: `evidence/DEV-Q023-T072-Dapper-fix-20261204.md`.

### Estado más reciente — retest focal del defecto Dapper PASS

**2026-12-04 · America/Mexico_City.** El PO compartió salida de `Enviar`: r5 desplegado en `mantarraya-dev`, build digest `sha256:240361c72b956f1f024b0e08e1e660707d782acd61ed602cfe49d8f442dde192`; runbook validó Swagger para release del paquete `9176F6556871AF57658562AB742283EDF017ED57088CBA7A4C6FA61ADF1E3448`. Development confirmó Swagger 200 y repitió una única consulta sintética al endpoint API: Login/chat/logout 200; intención APPLICATION_ROLE; rol de fixture esperado visible; Foundry=0; hash `08A42066FE1F1D273357EBE32F50D813D4C115AFD7AB57D4AC68B3A7DE4362AD`; ventana UTC `2026-12-04T14:16:56.4536573+00:00`–`2026-12-04T14:16:56.7464471+00:00`; la respuesta no expuso Request-Id. Evidencia `evidence/DEV-Q023-T072-focused-retest-20261204.json`, runner `tools/Invoke-Q023-T072FocusedRetest.ps1`. **Corrección del HTTP 500 focal: PASS.** El criterio total T072 (19 direcciones y 11 explicaciones) sigue incompleto y no se ejecutó en esta asignación; `READY_FOR_QA=NO`. No se avanzó smoke completo, T073 ni cierre.

## Estado vigente — SPEC006 Q023 T072 correction local, paquete bloqueado por limpieza segura

**Fecha/zona:** 2026-12-04 · America/Mexico_City. Esta entrada supersede el estado de matriz parcial inmediatamente anterior; preserva los dictámenes/historial previos.

- T072 en r5 API DEV: 28/30 PASS, Q023-06/Q023-16 FAIL por aclaración incorrecta; las 11 explicaciones PASS, Foundry=0 en los 30 casos. Evidencia completa `evidence/DEV-Q023-T072-api-matrix-retest2-20261204.json`.
- Development corrigió el rechazo secundario de aplicación para `APPLICATION_ROLE`/`COMPANY_ROLE` inversos si el `Detail` SQL no se decodifica. Regresiones Q022 y Q023 PASS (`DEV-Q023-T072-unit-after-fix2-20261204.txt`). T072 no equivale a PASS sin integración.
- Preparación fix01 falló build por mezcla de staging viejo/nuevo. Preparación fix02 fue rechazada por rutas de `Properties`, antes de extraer o construir. El runbook deja el archivo temporal en Mac bajo `~/.mantarraya-dev-releases/carga.*/source.tar.gz`; el wrapper SSH actual no permite limpiar ese archivo desde Windows. Su SHA es `DF27B4435DB65D39B35043FE2E1F1C9DBE7F2C089574B81BB30651A49321670A`.
- **Siguiente acción necesaria:** operador con Terminal Mac elimina sólo ese temporal tras verificar su SHA usando el comando en `evidence/DEV-Q023-T072-inverse-role-app-filter-20261204.md`, y devuelve `T072_REJECTED_UPLOAD_REMOVED`. Development, responsable: ejecutar luego Preparar/Enviar fix03 SHA `8923178E71A80A12E33FE1B5634CD225DDB4D7AC2B275B37D6D293F4A7CEC64D`, repetir primero Q06/Q16, después API T072 30/30.
- Tester: T073 **no iniciada**; responsable sólo después de T072 PASS y handoff candidato establecido. Coordinator: reevaluar los gates después del dictamen Tester. SPEC006 no listo para cierre.

**Gates conservados:** `T072=BLOCKED`, `READY_FOR_QA=NO`, `T073=NOT_STARTED`, `QA_PASSED=NO`, `READY_TO_CLOSE=NO`. No se modificó Angular, SQL, SSH, permisos, datos, Foundry ni producción.
## Q023 — T072 PASS y handoff a T073 QA — 2026-12-04

**Nivel:** L3. **Transición vigente:** `T067–T072=PASS`; `READY_FOR_QA=YES`; `IN_QA=NO` hasta acuse/preflight propio del Tester. **Destino:** Mantarraya DEV (`mantarraya-dev`) y Angular local `http://localhost:4200/administracion-accesos`, proxy `/api` → `http://127.0.0.1:15009`. **Candidato inmutable:** `SPEC006-Q023-T072-20261204-fix03.tar.gz`, SHA-256 `8923178E71A80A12E33FE1B5634CD225DDB4D7AC2B275B37D6D293F4A7CEC64D`, imagen `mantarraya-dev:rel-8923178e71a80a12e33fe1b5634cd225ddb4d7ac2b275b37d6d293f4a7cec64d`, digest `sha256:4d30c8acff054610b70f21401e647e17c2606ae273af23f6b066a632bea5d1af`.

**Evidencia Development:** preparación/envío con Swagger validado; Q023-06/Q023-16 PASS; API matrix 19 data results + 11 explanations = 30/30 PASS, `X-Faro-Agent-Calls=0` en cada caso, login/logout 200; Verify final del fixture `MarVirtualDb_Dev | marvirtual_dev` PASS. Paquete/build/source, matriz y regresiones están indexados desde `evidence/DEV-Q023-T072-fix03-release-20261204.md` y `EVIDENCE_INDEX.md`. Sin cambio Angular, SQL, permisos, infraestructura o producción en fix03.

**HMS T073 → Tester, chat vigente:** `TEST_REPORT.md` propio e independiente; iniciar por su preflight en Edge headless con perfil temporal aislado y la credencial QA autorizada leída desde Secrets en memoria. No usar sesión personal/Google del PO. `localhost:4200` debe ser el Angular actual con proxy `/api` al candidato anterior. No habilitar Google Fonts ni servicios externos para prueba; no guardar token/secretos/evidencia personal.

**Criterios/escenario:** ejecutar desde la UI Angular los 30 sentidos de `specs/006-portapapeles-visual-chat/q023-relation-matrix.md` con dos formas equivalentes por sentido (60 envíos) y los follow-ups Q023-FUP-01/02. Validar salida sintética, dirección, filtros, copy exacto de límites, homónimos, precedencia explícita/contexto/global, rol sin usuarios asignados, usuario habilitado sin pertenencia a `GeneralCompanies`, Foundry=0 por response header. Registrar por caso `caseId`, formulario, HTTP/intent, marker/hash, Foundry y PASS/FAIL/PARTIAL/BLOCKED; no conservar respuestas/filas/personales. Fixture ya pasó Verify final y ninguna prueba API hizo Load/Reset; no reiniciar datos si el Tester confirma el escenario sintético intacto. Cualquier falta de proxy/cuenta/candidate se bloquea con requisito/responsable, sin sustituir API real por mocks.

**Responsables y gates:** Tester — acuse de versión/proxy/cuenta y T073 independiente; Coordinator — actualizar `IN_QA=YES` tras preflight y reevaluar gates después del dictamen; PO — única persona que ordena cierre formal. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`, SPEC006 permanece abierto.
## Q023 / T073 — acuse Tester y QA iniciado

**Fecha/hora:** 2026-12-04 · America/Mexico_City. **Responsable:** Tester independiente; coordinación: Coordinator. **Acuse:** `IN_QA=YES` para T073 sobre el candidato declarado fix03 SHA-256 `8923178E71A80A12E33FE1B5634CD225DDB4D7AC2B275B37D6D293F4A7CEC64D`.

**Preflight propio PASS:** Edge headless con perfil temporal aislado; Angular `/login` HTTP 200; ruta protegida sin sesión 401 por proxy `/api`; Swagger y Swagger JSON RAG DEV 200 con `/api/RAG-MarVirtual/chat`; login QA `ELFARO` 200; carga de vista autenticada y selector de chat; logout 200; perfil retirado. Google Fonts bloqueado. Fixture sintética preexistente estática `Verify` PASS; no se ejecutó Load/Reset/DML. Evidencia Tester `evidence/TESTER-Q023-T073-preflight-20261204.json` y runner `evidence/TESTER-Q023-T073-Angular-20261204.mjs`. El hash de paquete y digest de imagen se toman del handoff Development; no hay endpoint expuesto para inspección Docker independiente desde Angular.

La suite independiente Angular T073 comienza contra `localhost:4200` → API DEV, sin mocks. No modificar producto ni datos. Estado de aceptación aún pendiente del resultado de la matriz; `QA_PASSED=NO`, `READY_TO_CLOSE=NO`, SPEC006 abierto.

## Cierre de QA T073 — fallo y handoff a Development — 2026-12-04

**Transición:** `T072=PASS` (Development, candidata fix03) → `T073=FAIL` (Tester, QA independiente). `QA_FAILED=YES`; Development retoma corrección Q023. Hasta nuevo candidato: `READY_FOR_QA=NO`, `IN_QA=NO`, `QA_PASSED=NO`, `READY_TO_CLOSE=NO`; SPEC006 abierto.

**Dictamen propio:** 30 sentidos × dos formas = 60/60 PASS por Angular; 9/10 suplementos PASS. CT-71 PASS, CT-72 PASS, CT-73 PASS, CT-74 FAIL, CT-75 PASS. Un fallo reproducible: rol `SPEC006CHAT68QA_ADMIN` homónimo en dos apps consultado sin aplicación da HTTP 200/intent `clarify`/Foundry0 pero la aclaración no identifica que falta la aplicación. Development debe corregir y agregar regresión; no habilitar cierre por el PASS del núcleo.

**Hallazgo adicional para aceptación general del portapapeles:** en las 38 respuestas relacionales de datos no se observó ninguna referencia estructurada tipada con ID opaco; resultado textual visible no produjo un objetivo seleccionable para comprobar click→caja. Development debe cotejarlo con FR-004/CT-006-03, devolver metadata segura si aplica y preparar retest; no analizar texto ni exponer IDs internos.

**Evidencia Tester:** preflight `evidence/TESTER-Q023-T073-preflight-20261204.json`; matriz `evidence/TESTER-Q023-T073-Angular-retest2-20261204.json`; suplementos finales `evidence/TESTER-Q023-T073-supplemental-final-20261204.json`; Verify antes/después `evidence/TESTER-Q023-T073-fixture-before-20261204.txt` / `...after...txt`; informe `TEST_REPORT.md` TEST-006-039. `IN_QA=NO` hasta retest nuevo. Siguiente propietario: Development; después Tester independiente; Coordinator reevalúa gates. Sólo PO ordena cierre formal.

## Estado vigente Q023 — T072/T073 PASS fix04 — 2026-12-04

**Transición coordinada:** Development completó T072 sobre fix04 y Tester independiente completó T073 desde Angular en la misma candidata. SHA del paquete: `90F09AC12CCD76074D67A67D0E3817D8C621207707424E75B59F3EE6BDB0B6DA`. T072: 30/30 (19 relaciones con datos y 11 explicaciones), Foundry=0, Swagger/login/logout 200 y fixture Verify reportado PASS por Development. T073: 60/60 formulaciones, 10/10 suplementos y 8/8 aserciones de selección/caja/inserción, Foundry=0; preflight propio PASS, login/logout 200, SHA cotejado por Tester. Evidencia y limitaciones en `TEST_REPORT.md` TEST-006-040 y `EVIDENCE_INDEX.md`.

**HMS:** T072=`PASS`; T073=`PASS`; Q023 acceptance=`PASS`; `IN_QA=NO` (suite concluida), `QA_FAILED=NO` para la candidata actual. Los resultados FAIL fix03 y fallos de arnés/preflight fix04 se conservan como historia y están explícitamente supersedidos sólo por el retest PASS fix04. Sin cambios de producto, SQL/DML, fixture, permisos o producción durante QA fix04.

**Evaluación de cierre global:** `QA_PASSED=NO`, `READY_TO_CLOSE=NO`; SPEC006 permanece abierto. Q023 no satisface los gates independientes restantes. Siguen pendientes el cotejo funcional de contenido de los 68 casos Chat68 (HTTP 200 anterior no equivale a PASS funcional), las pruebas de agente Q020 T055/T056 que no tienen dictamen integrado PASS vigente y los CT base de portapapeles que `QA_COVERAGE.md` conserva como PARTIAL/BLOCKED (historial/contexto, límites/payload, accesibilidad y comparación visual completa). No se cierra ni se eleva el estado global por este bloque.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Incorporar el dictamen Q023/T073 fix04 al cierre de bloque; mantener evidencia fix03 como historia | Coordinator | Completado; `TEST_REPORT.md` TEST-006-040 y QA_COVERAGE actualizados | No |
| Cotejar expected result y resolver PARTIAL/BLOCKED de los 68 casos Chat68 | Tester | Pendiente; seguir matriz y datos e-R/DB, registrar los resultados funcionales por caso | No |
| Implementar/corroborar el flujo Q020 Foundry T055/T056 y entregar un candidato verificable | Developer | Pendiente; T055 sin dictamen integrado PASS y T056 con evidencia limitada | No |
| Ejecutar QA integrado T055/T056 contra el candidato y registrar todas las ramas requeridas | Tester | Pendiente después de la candidata Developer; no sustituir por smoke Playground | No |
| Ejecutar CT base PARTIAL/BLOCKED conforme a matriz, preservando alcance y evidencia previa | Tester | Pendiente; historial/contexto, payload/límites, accesibilidad y cotejo visual completo siguen incompletos | No |
| Reconciliar evidencias y revaluar gates globales SPEC006 después del Tester | Coordinator | Pendiente; `QA_PASSED=NO`, `READY_TO_CLOSE=NO` hasta satisfacer los bloques requeridos | No; el cierre formal sigue siendo decisión expresa del PO |

## Tabla vigente de pendientes — tras retest Tester Chat68 fix04 (2026-12-04)

Evidencia Tester: `evidence/TESTER-Chat68-fix04-case-results-20261204.md`, `evidence/TESTER-Chat68-fix04-20261204.json` y `TEST_REPORT.md` TEST-006-042. Candidate SHA-256 `90F09AC12CCD76074D67A67D0E3817D8C621207707424E75B59F3EE6BDB0B6DA`. Retest Chat68: **1 PASS / 41 PARTIAL / 25 FAIL / 1 BLOCKED**. El estado Q023/T072/T073 ya registrado como PASS fix04 no se altera; SPEC006 continúa abierto y no se declara cierre.

| Pendiente | Responsable | Estado / condición | Candidata / evidencia |
|---|---|---|---|
| Diagnosticar y corregir las 13 respuestas HTTP 503 del retest Chat68 | Development | FAIL persistente tras reintentos Tester; no promover a PASS hasta respuesta y cotejo | fix04 SHA indicado arriba; IDs en el TEST_REPORT TEST-006-042 |
| Corregir las discrepancias de intención/dirección y falta de referencias seleccionables | Development | FAIL: casos 23, 24, 42, 43, 46, 47, 55, 57, 58, 61, 63, 64 | evidencia Chat68 fix04 por caso; no cambiar Q023 T072/T073 sin regresión focalizada |
| Corregir el setup de seguimiento del caso 62 para que parta de la aclaración definida en matriz | Tester | BLOCKED por setup no equivalente ejecutado; corregir el arnés y repetir al contar con candidata vigente | `TESTER-Chat68-fix04-20261204.mjs`, caso 62 |
| Entregar evidencia con valores estructurados sintéticos cotejables sin datos personales | Development / Tester | PARTIAL: 42 casos carecen de filas exactas; Development entrega contrato/salida estructurada segura y Tester coteja contra e-R/DB | `TESTER-Chat68-fix04-case-results-20261204.md` |
| Repetir los 68 casos Chat68 contra candidata corregida | Tester | Pendiente de nueva candidata inmutable y correcciones; no reutilizar el HTTP 200 como PASS funcional | Matriz `CHAT68_MATRIX_20261203.md` |
| Integración Q020 T055/T056 de agente Foundry | Development → Tester | Pendiente: no hay dictamen integrado PASS vigente; Tester corre al recibir candidata preparada | evidencia Q020 existente; independiente de Chat68 |
| CT base de portapapeles con estado PARTIAL/BLOCKED | Tester | Pendiente: historial/contexto, límites/payload, accesibilidad y cotejo visual | `QA_COVERAGE.md` y evidencia enlazada |
| Reconciliar gates globales de SPEC006 | Coordinator | Pendiente tras dictámenes independientes; `QA_PASSED=NO`, `READY_TO_CLOSE=NO`; cierre sólo por orden expresa del PO | `CURRENT_TASK.md`, QA_COVERAGE e índice de evidencias |

## Tabla vigente — retest focal de 13 casos tras SP 011 — 2026-12-04

Esta entrada supersede sólo la fila de los 13 HTTP 503 de la tabla anterior. No recalcula el agregado histórico de 68 casos ni los otros pendientes. Candidata: API fix04, paquete SHA-256 `90F09AC12CCD76074D67A67D0E3817D8C621207707424E75B59F3EE6BDB0B6DA`, SP 011 aplicado en `MarVirtualDb_Dev`. Tester observó 13/13 HTTP 200 y Foundry=0; cotejo de contenido focal 8 PASS / 5 PARTIAL. Evidencia independiente: `TEST_REPORT.md` TEST-006-043, `evidence/TESTER-Chat68-SP011-20261204.md` y `evidence/TESTER-Chat68-SP011-final-20261204.json`. Los cinco PARTIAL no se elevan.

| Pendiente | Responsable permitido | Estado / condición | Candidata / evidencia |
|---|---|---|---|
| Preparar un comparador de sólo lectura para cotejar filas completas de usuarios HINEBA (18/65) y roles HINEBA/TURNNO (20/21/22) con el resultado Angular, informando únicamente conteos y `exactMatch` booleano; no persistir ni reportar nombres, correos, teléfonos ni hashes estables de datos personales | Development | Siguiente tarea. Usar `MarVirtualDb_Dev` y el SP/contrato autorizado; no Load/Reset/DML ni cambio de permisos. Entregar comando verificable a Tester y expected filter/criterio por caso | API fix04 + SP 011; `evidence/DEV-Chat68-503-fix01-20261204.md`; dictamen `TEST-006-043` |
| Ejecutar el comparador y retestar sólo los casos 18, 20, 21, 22 y 65 desde Angular DEV | Tester | Después del artefacto/verificación de Development. Conservar PARTIAL hasta cotejo exacto; evidenciar sólo conteos, scopes sintéticos y booleanos de igualdad | `localhost:4200` → Mantarraya DEV fix04; matriz `CHAT68_MATRIX_20261203.md`; evidencias Tester enlazadas arriba |

Los demás pendientes de Chat68, Q020 T055/T056, CT base y evaluación global permanecen exactamente como en la tabla inmediatamente anterior; no se reconciliaron en esta actualización. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`; SPEC006 sigue abierto.

## Q023 / Chat68 — comparador entregado a Tester (2026-12-04)

Development dejó listo el comparador de solo lectura `tools/Compare-Chat68FocusedReadOnly.ps1`; evidencia y comandos: `evidence/DEV-Chat68-readonly-comparer-20261204.md`. Sintaxis PowerShell 5.1 `PARSE_OK`. No se ejecutó `/chat`, SQL DML, Load/Reset ni cambio de permisos. No se reportan conteos/`exactMatch` aún porque se requiere la respuesta recién generada por Tester en Angular DEV, que no está disponible en esta sesión. Se conservan los cinco PARTIAL.

| Pendiente | Responsable | Estado / condición | Candidata / evidencia |
|---|---|---|---|
| Repetir y cotejar los casos 18, 20, 21, 22 y 65 desde Angular DEV, usando el comparador después de cada respuesta | Tester | Pendiente; conservar PARTIAL hasta emitir conteos y `exactMatch` por caso y dictamen independiente. Copiar al portapapeles solo la respuesta visible; no guardar filas personales | fix04 SHA `90F09AC12CCD76074D67A67D0E3817D8C621207707424E75B59F3EE6BDB0B6DA`; `tools/Compare-Chat68FocusedReadOnly.ps1`; `evidence/DEV-Chat68-readonly-comparer-20261204.md` |
| Continuar el cotejo de los restantes casos Chat68 solo después de cerrar esta fila | Coordinator → Tester | En espera del dictamen de los cinco casos focales; no cerrar SPEC006 | Tabla Chat68 anterior y `TEST_REPORT.md` TEST-006-043 |

## Seguimiento retest Tester — cinco casos focales (2026-12-04)

La ejecución fue solicitada a Tester para los casos 18, 20, 21, 22 y 65, pero al momento de esta actualización no hay acuse, salida del comparador ni evidencia de ejecución. Estado verificable: **ASIGNADA / SIN ACUSE**, no se presume que esté en curso ni bloqueada. Los cinco dictámenes permanecen PARTIAL. No se habilita la fila dependiente.

| Pendiente | Responsable | Estado / qué falta | Siguiente paso permitido |
|---|---|---|---|
| Repetir los casos 18, 20, 21, 22 y 65 en Angular DEV y ejecutar el comparador por respuesta | Tester | Asignada, sin acuse ni evidencia. Requiere ejecutar contra fix04 + SP011, copiar cada respuesta visible y devolver solo conteos/`exactMatch` | Tester confirma inicio y ejecuta los cinco comandos documentados; si falla, reporta código de bloqueo sin datos personales |
| Retomar los casos Chat68 restantes | Coordinator → Tester | En espera del dictamen focal; no se cambia de fila antes del resultado | Coordinator actualiza la tabla tras recibir evidencia focal |

## Acción de coordinación tras falta de acuse — retest focal Chat68 (2026-12-04)

Conforme al ciclo por bloque de `handoffs/WORKFLOW.md`, T072 técnico quedó entregado por Development y el dictamen integrado de los cinco casos corresponde a QA independiente Tester. La fila **sigue asignada a Tester**; no hay evidencia de que esté en curso ni de bloqueo. No requiere decisión/aprobación del PO: no falta autorización ni artefacto técnico. El mensaje de ejecución ya fue enviado, así que Coordinator no duplicará la instrucción. La acción permitida ahora es mantener la fila abierta y esperar acuse o evidencia de Tester; al reanudarse el trabajo, Tester ejecuta el handoff existente con los cinco comandos del comparador. No se habilitan tareas dependientes ni se alteran los PARTIAL.

| Pendiente | Responsable | Requisito / evidencia esperada | Acción de coordinación |
|---|---|---|---|
| Retest focal casos 18, 20, 21, 22 y 65 | Tester (sigue asignado) | Respuestas nuevas de Angular DEV fix04 + SP011; salida saneada por caso `expectedCount`, `actualCount`, `exactMatch` y dictamen independiente | Esperar acuse/evidencia; no reenviar el mismo pedido ni solicitar decisión PO |
| Retomar casos Chat68 restantes | Coordinator → Tester | Dictamen de la fila focal anterior | Mantener en espera, sin avanzar |

## Coordinación vigente tras TEST-006-044 — Chat68 (2026-12-04)

Esta actualización supersede las filas de coordinación anteriores que dejaban el comparador 18/20/21/22/65 pendiente o sin acuse. Tester completó el retest focal en Angular DEV sobre fix04 + SP 011: cinco casos PASS, `exactMatch=true` en los cinco, HTTP 200, Foundry=0, Verify read-only antes/después y login/logout 200. Evidencia: `TEST_REPORT.md` TEST-006-044 y `evidence/TESTER-Chat68-focused-readonly-20261204.json`. Sólo esos cinco resultados quedan supersedidos; el agregado histórico 68 casos no se recalcula. El runner fue limitado a los cinco IDs y `RUN_PARTIAL_OR_FAILED` refleja que no ejecutó 68, no una falla de los cinco.

**Primera tarea pendiente:** Development debe corregir los 12 FAIL funcionales restantes del retest Chat68 fix04 (casos 23, 24, 42, 43, 46, 47, 55, 57, 58, 61, 63 y 64), conservando el PASS de Q023/T072/T073 y sin ampliar permisos/datos/diseño. Los 13 casos que antes dieron 503 se retestearon después de SP 011; sus cinco PARTIAL restantes ya pasan en TEST-006-044. No repetir el diagnóstico 503 como primera fila.

| Pendiente | Responsable | Estado / condición | Candidata / evidencia |
|---|---|---|---|
| Diagnosticar los 12 FAIL funcionales de Chat68 y corregir con regresión focal (intención, dirección, aclaración y referencias seleccionables según expected de matriz) | Development | Primera fila. Mantener FAIL hasta que corrección y regresión se verifiquen; separar los hallazgos de Q023 ya PASS y producir paquete/candidata identificable | fix04 SHA `90F09AC12CCD76074D67A67D0E3817D8C621207707424E75B59F3EE6BDB0B6DA`; `TEST_REPORT.md` TEST-006-042 y `evidence/TESTER-Chat68-fix04-case-results-20261204.md`; selección de IDs 23,24,42,43,46,47,55,57,58,61,63,64 |
| Repetir Chat68 en Angular DEV y cotejar los resultados restantes tras recibir la candidata corregida | Tester | Después de regresiones y candidata de Development; volver a cotejar valores según e-R/DB, no usar HTTP 200 como PASS; incluir setup de caso 62 conforme a la interacción indicada | nueva candidata a identificar por SHA; matriz `evidence/CHAT68_MATRIX_20261203.md` |
| Completar Q020 T055/T056 y CT base PARTIAL/BLOCKED; reconciliar gates globales | Development → Tester → Coordinator | Permanecen pendientes e independientes; `QA_PASSED=NO`, `READY_TO_CLOSE=NO`; SPEC006 abierto | `QA_COVERAGE.md`, `TEST_REPORT.md`, evidencia Q020 vigente |


## Coordinación vigente tras fix05 preparado — Chat68 (2026-12-04)

Esta entrada actualiza la fila de 12 fallos después del handoff Development fix05. Development informó regresión focal 2/2 PASS y caso sintético LocalDB PASS; `Preparar` generó candidato sin cambiar el servicio activo. Las 12 observaciones de Tester siguen `FAIL` hasta retest independiente; no se sustituyen por resultados Development. Q023/T072/T073 y Q020/CT conservan su estado documentado.

**Autorización y responsable de activación:** `Enviar` del fix05 a `mantarraya-dev` está autorizado por la instrucción directa del PO de no pedir autorización rutinaria para publicar en DEV, registrada como `PO-006-Q023-DEV-002`, y por el alcance Q023 vigente. El responsable operativo es **Development**, mediante `Mantarraya-Dev.ps1 -Accion Enviar`; no se asigna a un custodio externo. Development ya ejecutó `Preparar` exitosamente desde el contexto de trabajo. La condición es verificar otra vez el SHA exacto antes de enviar y comprobar, después, la versión activa/Swagger por `Estado`. No iniciar Tester antes de acreditar esa activación.

| Pendiente | Responsable | Estado / condición | Candidata / evidencia |
|---|---|---|---|
| Enviar fix05 a `mantarraya-dev` y verificar la misma candidata activa | Development | Primera tarea. Ya autorizado; requiere SHA idéntico antes de `Enviar`, conservar imagen previa y confirmar Swagger/versión mediante runbook. Si falla la verificación, seguir el rollback del runbook. | `evidence/SPEC006-Chat68-fix05.tar.gz`, SHA `EB511AE95DA899ED02D53B8D48CB93D33F84554B470E259253158FB6A883DC80`; `evidence/DEV-Chat68-functional-fix05-20261204.md`; tag preparado `mantarraya-dev:rel-eb511ae95da899ed02d53b8d48cb93d33f84554b470e259253158fb6a883dc80`. |
| Retestar sólo los 12 casos afectados desde Angular y emitir dictamen independiente | Tester | En espera; se habilita después de comprobar fix05 activo e identificarlo desde DEV. Los `FAIL` originales se conservan hasta el resultado del retest. | Casos 23, 24, 42, 43, 46, 47, 55, 57, 58, 61, 63 y 64; matriz `evidence/CHAT68_MATRIX_20261203.md`. |
| Diagnosticar los fallos de regresión fuera del conjunto de 12 | Coordinator → Development | No bloquea la transferencia de estos cambios sin antes determinar si la falla es regresión, pero requiere seguimiento separado: SPEC006 reportó Q022 59/1 y LocalDB reportó un 503 en una prueba de descripción de rol ELFARO. | `evidence/DEV-Chat68-fix05-broad-suite-limits-20261204.txt`; `evidence/DEV-Chat68-fix05-localdb-summary-20261204.txt`. |

Los demás pendientes del SPEC permanecen abiertos; esta tabla no declara `QA_PASSED`, `READY_TO_CLOSE` ni cierre.

## Estado tras envío fix05 — Chat68 (2026-12-04 · America/Mexico_City)

Development comprobó el artefacto local `evidence/SPEC006-Chat68-fix05.tar.gz` con SHA-256 `EB511AE95DA899ED02D53B8D48CB93D33F84554B470E259253158FB6A883DC80`, ejecutó `Mantarraya-Dev.ps1 -Accion Enviar` y el runbook informó `Despliegue DEV validado por Swagger` para ese mismo SHA. La llamada posterior `Mantarraya-Dev.ps1 -Accion Estado` reportó `Mantarraya DEV: Swagger responde en la Mac`; esa salida de Estado no incluye SHA ni tag activo. La identidad de candidata queda acreditada por la salida de despliegue del runbook asociada al SHA exacto; `Estado` corrobora disponibilidad, no la huella de manera independiente. El gate de QA de la autorización PO-006-Q023-DEV-002 queda satisfecho por el resultado de Enviar. No obstante, Tester debe registrar su propio preflight y confirmar el destino/acceso Angular antes de `IN_QA`.

Development dejó constancia en `DEV_REPORT.md` y `evidence/DEV-Chat68-fix05-deploy-20261204.md`. La primera fila vuelve a Tester para retest independiente de los 12 casos que siguen FAIL hasta dictamen propio. El envío no ejecutó retest funcional.

| Pendiente | Responsable | Estado / condición | Candidata / evidencia |
|---|---|---|---|
| Hacer preflight propio y retestar desde Angular los casos Chat68 23, 24, 42, 43, 46, 47, 55, 57, 58, 61, 63 y 64 | Tester | Habilitado: la identidad de fix05 se sustenta en la salida Enviar para SHA exacto y Swagger responde. Aún no hay acuse ni QA iniciada; antes de IN_QA, Tester debe confirmar por sí mismo URL/proxy/candidato y acceso, cotejar cada respuesta con expected/e-R y mantener FAIL donde no haya coincidencia | API fix05 SHA `EB511AE95DA899ED02D53B8D48CB93D33F84554B470E259253158FB6A883DC80`; salida de runbook Enviar + Estado, `evidence/DEV-Chat68-fix05-deploy-20261204.md`; casos según `evidence/CHAT68_MATRIX_20261203.md` |
| Priorizar y abrir tarea para el fallo de matriz común Q022 y la falla de regresión LocalDB fuera de los 12 casos | Coordinator | Separado del retest focal; no promovido ni descartado por este despliegue | `evidence/DEV-Chat68-fix05-broad-suite-limits-20261204.txt`; `evidence/DEV-Chat68-fix05-localdb-summary-20261204.txt` |
| Completar los gates globales independientes de SPEC006 y reevaluar cierre | Coordinator | Pendiente; QA_PASSED=NO, READY_TO_CLOSE=NO; no declarar cierre | Q020 T055/T056, CT base PARTIAL/BLOCKED y matriz Chat68 completa en `QA_COVERAGE.md` / `TEST_REPORT.md` |

No se modifica el estado histórico de los casos: los 12 permanecen FAIL hasta el dictamen independiente de Tester. Q023 y los gates globales de SPEC006 no se cierran por el envío de fix05.


## Coordinación posterior al retest Chat68 fix05 — 2026-12-04 · America/Mexico_City

Esta entrada supersede únicamente la fila de retest de 12 casos de la sección anterior. Tester completó ejecución propia desde Angular con Edge aislado contra el destino DEV; la candidata de trabajo es fix05 SHA-256 `EB511AE95DA899ED02D53B8D48CB93D33F84554B470E259253158FB6A883DC80`. Preflight: login/logout 200; Angular local y proxy API disponibles. 12/12 consultas HTTP 200 y Foundry=0. Dictamen funcional del bloque: 9 PASS, 1 FAIL (55), 2 BLOCKED (42, 63). Evidencia propia y límites: `TEST_REPORT.md` TEST-006-045, `QA_COVERAGE.md` y `evidence/TESTER-Chat68-fix05-retest-20261204.json`. No se ejecutó SQL/fixture Load/Reset/DML en QA. Los estados históricos de otras candidatas y casos no se recalculan.

| Pendiente | Responsable | Estado / condición | Candidata / evidencia |
|---|---|---|---|
| Corregir y agregar regresión para la desambiguación del caso 55 | Development | FAIL; query sintética con dos homónimos habilitados en HINEBA devuelve «sin registros» en vez de desambiguar. Retestar sólo tras una candidata nueva identificada por SHA | fix05 `EB511AE95DA899ED02D53B8D48CB93D33F84554B470E259253158FB6A883DC80`; TEST-006-045; evidencia consolidada |
| Alinear la precondición/identidad sintética del caso 63 con las opciones USER01/USER02 devueltas | Coordinator | BLOCKED: el email esperado no corresponde a las dos identidades homónimas del fixture; no elegir otra identidad por inferencia. Resolver la fila de matriz/fixture antes de repetir | `evidence/CHAT68_MATRIX_20261203.md`; `evidence/TESTER-Chat68-fix05-homonyms-20261204.json` |
| Preparar una comprobación de lista HINEBA para el caso 42 sin cotejar filas fuera del fixture sintético | Coordinator | BLOCKED: respuesta APPLICATION_SCREEN contiene catálogo HINEBA mixto y no hay baseline sintético exacto acreditado en esta corrida | `evidence/TESTER-Chat68-fix05-retest-20261204.json`, caso 42 |
| Continuar las filas de Chat68 restantes y reconciliar los gates globales SPEC006 | Coordinator | Pendiente; no se avanzaron Q022, LocalDB ni otros gates en este pase. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`; SPEC006 abierto | Matriz Chat68 completa, Q020/CT base y evidencias previas conservan sus estados |

El bloque retestado no pasa como conjunto por un FAIL y dos BLOCKED. Sus 9 PASS focales no se extrapolan al agregado de 68. No se declara `QA_PASSED`, `READY_TO_CLOSE` ni cierre de SPEC006.

## Coordinación posterior al fix07 — retest focal del caso 55 (2026-12-04 · America/Mexico_City)

Esta actualización supersede únicamente la fila de Development para el caso 55 de la sección anterior. Development reporta fix07 desplegado a `mantarraya-dev`, paquete SHA-256 `F61A681EB98CF2C9461B3BAE96834FFFDD79D089A3112F5EA48E8D037598BC9C`, con `Preparar`, `Enviar` y `Estado` del runbook completados y Swagger disponible. La evidencia de implementación es `evidence/DEV-Chat68-case55-fix07-20261204.md`; regresión local de homónimos 5/5 PASS. Esto aún no es QA funcional ni cambia el FAIL Tester del caso 55. El paquete preliminar fix06 fue supersedido y no debe usarse.

**Primera fila lista:** Tester toma únicamente el retest del caso 55 desde Angular DEV contra fix07. Comprobar la pregunta sintética con dos cuentas habilitadas homónimas en HINEBA, que Faro pida desambiguación y que ambas opciones sean referencias USER distintas/seleccionables. Registrar dictamen independiente y evidencia del candidato. Mantener el FAIL hasta ese resultado. No mezclar con el retest de fix05 ni ampliar el bloque a 42/63.

| Pendiente | Responsable | Estado / condición | Candidata / evidencia |
|---|---|---|---|
| Retest focal del caso 55: desambiguación de roles por homónimo sin roles asignados en HINEBA | Tester | Lista para retest; el FAIL original permanece hasta cotejo independiente desde Angular | fix07 SHA `F61A681EB98CF2C9461B3BAE96834FFFDD79D089A3112F5EA48E8D037598BC9C`; `TEST_REPORT.md` TEST-006-045; `evidence/DEV-Chat68-case55-fix07-20261204.md` |
| Alinear la precondición/identidad sintética del caso 63 con USER01/USER02 | Coordinator | BLOCKED; no inferir ni sustituir la identidad esperada | `evidence/CHAT68_MATRIX_20261203.md`; `evidence/TESTER-Chat68-fix05-homonyms-20261204.json` |
| Definir baseline sintético aislado para el listado de pantallas HINEBA del caso 42 | Coordinator | BLOCKED; no cotejar filas ajenas al fixture | `evidence/TESTER-Chat68-fix05-retest-20261204.json`, caso 42 |
| Resto de reconciliación Chat68 y gates globales SPEC006 | Coordinator | Pendiente; no avanzado en esta coordinación. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`; SPEC006 abierto | `QA_COVERAGE.md`, Q020/CT base y evidencias vigentes |

La primera fila no promueve QA ni habilita por sí sola el cierre global. Q022, LocalDB y demás gates no se tocaron en esta actualización.

## Seguimiento de retest Tester sin acuse — caso 55 fix07 (2026-12-04 · America/Mexico_City)

Desde la fila vigente anterior se emitió a Tester el handoff focal para probar únicamente el caso 55 desde Angular DEV sobre fix07. La inspección disponible no muestra acuse de inicio ni nueva evidencia en `TEST_REPORT.md`/`QA_COVERAGE.md`. Estado verificable: **ASIGNADO / SIN ACUSE**; no hay base para afirmar que esté en curso ni bloqueado. No se reenvía el mismo pedido. El dictamen `FAIL` del caso 55 permanece vigente hasta el cotejo independiente.

| Pendiente | Responsable | Estado / qué falta | Próximo paso / evidencia esperada |
|---|---|---|---|
| Retest focal del caso 55 desde Angular DEV sobre fix07; cotejar la aclaración y las dos referencias USER homónimas seleccionables | Tester (asignado) | ASIGNADO / SIN ACUSE. Falta acuse/preflight propio y resultado de Angular con el candidato exacto | Tester confirma recepción/inicio cuando retome y ejecuta sólo caso 55; registra dictamen independiente y evidencia. Mantener FAIL hasta demostrar el expected |
| Resolver precondición de identidad del caso 63 | Coordinator | BLOCKED; la identidad esperada no coincide con las opciones USER01/USER02 | Resolver la correspondencia en matriz/fixture sin inferir identidad; no ejecutar este caso todavía |
| Definir baseline sintético aislado del caso 42 | Coordinator | BLOCKED; no hay baseline exacto de pantallas HINEBA y el catálogo observado mezcla datos ajenos al fixture | Establecer una fuente de expected limitada al fixture antes de cotejar; no promover el caso |

Candidata vigente del retest asignado: fix07 SHA-256 `F61A681EB98CF2C9461B3BAE96834FFFDD79D089A3112F5EA48E8D037598BC9C`; evidencia de Development `evidence/DEV-Chat68-case55-fix07-20261204.md`. No se avanzaron casos 42/63, otros gates, Q022, LocalDB ni cierre; `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

## Precisión de estado — espera del acuse de Tester (2026-12-04 · America/Mexico_City)

Esta nota precisa únicamente el estado de seguimiento de la primera fila anterior; no constituye ni repite el handoff. El retest focal del caso 55 queda **ASIGNADO / EN ESPERA DEL ACUSE Y PREFLIGHT DE TESTER**. La instrucción ya se emitió; aún no consta acuse, inicio ni evidencia. El siguiente paso es esperar a que Tester confirme recepción/preflight propio y ejecute el caso sobre fix07. No reenviar el mismo pedido. El `FAIL` sigue vigente hasta cotejo independiente; casos 42 y 63 continúan `BLOCKED`.

| Pendiente | Responsable | Estado / condición | Próximo paso |
|---|---|---|---|
| Retest focal caso 55 desde Angular DEV sobre fix07 | Tester (asignado) | En espera del acuse/preflight; no consta ejecución. Se conserva FAIL | Esperar acuse y evidencia propia; no duplicar handoff |
| Aclarar la identidad sintética del caso 63 | Coordinator | BLOCKED; opciones USER01/USER02 no coinciden con el expected declarado | Resolver matriz/fixture antes de retest |
| Definir baseline sintético de pantallas para caso 42 | Coordinator | BLOCKED; no hay expected aislado | Definir fuente limitada al fixture antes del cotejo |

No se avanzan otros gates ni cierre. Candidata objetivo: fix07 SHA-256 `F61A681EB98CF2C9461B3BAE96834FFFDD79D089A3112F5EA48E8D037598BC9C`.










































**Actualización T056 fix22 exact-trigger — 2026-12-05 · America/Mexico_City:** Development confirmó el mismo trigger en fix21 y fix22. En fix21 se obtuvo HTTP 200, Foundry=1, acción 
eintentar, retry ACCEPTED, ROLE_USER y cero ítems, con mensaje genérico. Fix22 alcanzó todos esos marcadores, pero también produjo mensaje genérico (GenericMessage=true, SafeNaturalMessage=false): FAIL runtime, pese a regresiones locales. Se hizo rollback manual; runtime vuelve a fix21/pin5 SHA 2AB13ED45F1995C43A5D4E77B57F2813CEBDF40D575729477E68DE5371263115, Estado/Swagger responde. Evidencia fix22 exact trigger SHA B442ABCFEFF5FCE9078F100DF18E64202E1E8063A9EE80D2BD3669AE4C5BA037; fix21 trigger SHA 1506E1FDB1A74915BDD99C34A8D5287386A17D581BF1C94C01E71356ADD414DC; reporte dueño DEV_REPORT.md addendum. Siguiente paso: Development debe rastrear en ejecución la fuente del MensajeAlUsuario validado, su copia a NoMatchText y la serialización final, identificar por qué el texto seguro no llega a Faro, y añadir regresión del branch completo. No registrar contenido literal. Sin cambios a guardas/otros alcances; sin nuevo despliegue hasta causa confirmada y gates. El guard HTTP de operador no autorizado sigue bloqueado separadamente por falta de TestServer auth-in-memory + repo/SP spy; no explica este fallo. Tester espera candidato que pase el smoke. T056 PARTIAL; QA_PASSED=NO, READY_TO_CLOSE=NO.

**Snapshot previo:** snapshots/CURRENT_TASK-v157.md (generado antes de esta actualización).


**Seguimiento T056 — Developer inició diagnóstico:** 2026-12-05 · America/Mexico_City. Se reactivó al agente Development para trazar MensajeAlUsuario validado → NoMatchText → resultado vacío → DTO/body HTTP serializado e identificar por qué la petición runtime retorna el genérico. Debe añadir regresión focal del branch integrado, sin desplegar ni ampliar alcance; fix21/pin5 sigue activo. El turno de Developer está en curso; aún no se ha recibido causa, diff ni prueba. Tester queda en espera. Evidencia del FAIL y asignación: evidence/COORD-SPEC006-T056-fix22-runtime-fail-20261205.md y DEV_REPORT addendum; estado global T056 PARTIAL, QA/cierre NO.


**Seguimiento T056 — diagnóstico boolean-only asignado:** 2026-12-05 · America/Mexico_City. La regresión local de controller cubre mensaje seguro aceptado y fallback controlado, y serialización camelCase; Q020 21/21, Release build 0 errores/64 warnings. Código ubica el genérico en BuildNoMatchAnswer; se selecciona cuando IsSafeNoMatch rechaza el texto o el propio mensaje validado ya coincide con el fallback. Evidencia runtime no guarda texto ni motivo, por lo que no distingue los dos subcasos. Developer ejecutará una vez en DEV el trigger canónico con cuatro booleanos allowlisted (messagePresent, equalsFallback, passesSafetyGuard, fallbackSelected) y rollback inmediato a fix21/pin5; no habrá retención del candidato instrumentado. DEV_REPORT.md addendum contiene hashes locales, pero sus escapes de nombres booleanos/texto deben corregirse para eliminar caracteres de control. T056 sigue PARTIAL; QA_PASSED=NO, READY_TO_CLOSE=NO.


**Seguimiento QA independiente — 2026-12-05 · America/Mexico_City:** Se reactivó Tester en paralelo para revisar QA_COVERAGE/TEST_REPORT y ejecutar el siguiente bloque base Chat68 con expected/precondiciones existentes, sobre fix21 y Angular DEV. Tribu/tester está activo; todavía no hay acuse textual ni resultado nuevo en reportes. Se excluyeron 51/52, T056 global y T073; no SQL/fixtures/DML ni PII. T056 runtime diagnostic sigue en Developer y no bloquea los casos independientes.


**T056 — resultado diagnóstico boolean-only:** Development ejecutó una vez el trigger canónico y revirtió a fix21/pin5. Resultado HTTP 200, Foundry=1, 
eintentar, ACCEPTED, ROLE_USER, cero ítems; messagePresent=true, equalsFallback=false, passesSafetyGuard=false, fallbackSelected=true. Conclusión: Foundry entregó un texto no vacío distinto al fallback y la guarda IsSafeNoMatch lo rechazó; no se conserva ni reporta contenido del texto. Subregla precisa aún desconocida. Development sigue asignado a identificarla por enum allowlisted y una sola ejecución temporal, con rollback inmediato a fix21; después corregir solo la subregla probada. Regresión controller y serialización local Q020 21/21; Release build 0 errores/64 warnings (evidencia Development). Tester continúa QA independiente en casos Chat68 disponibles. T056 PARTIAL; QA_PASSED=NO, READY_TO_CLOSE=NO.


**Handoff T056 a Tester — 2026-12-05 · America/Mexico_City:** fix23 activa en Mantarraya DEV, paquete SHA 97B4AFDF457DD2708B24A515C5749A3A467FADCFC626AB41052F798A53481813. La causa FORMAT_CONSTRAINT se corrigió quitando solo el requisito de frase No…?; límites de longitud/una línea/control chars/URL/HTML/números/correo siguen activos. Q020 26/26 y Release build 0 errores; smoke API normal PASS: directa COMPANY_APPLICATION, 2 marcadores, Foundry=0; trigger canónico, HTTP200, Foundry=1, 
eintentar, ACCEPTED, ROLE_USER, cero ítems, mensaje natural válido/no genérico. Tester ejecuta QA focal Angular después del bloque independiente ya iniciado; aún no hay dictamen. El guard HTTP permanece bloqueado; T056 global PARTIAL, QA/cierre NO.


**Atribución QA por candidata — 2026-12-05 · America/Mexico_City:** Tester verificó que los casos 11/12/13/36/37/38 y 43/44/46 finalizaron antes del smoke de fix23 (18:42:56Z), por lo que su bloque puede conservarse separado como fix21. Los casos 47 y 57 iniciaron 18:43:48Z y 18:44:49Z; aunque el runner decía fix21, la API no entrega digest por request y el runtime había cambiado a fix23, así que su candidata queda BLOCKED y no se contabilizan. Tester realizará T056 focal fix23 y repetirá 47/57 con candidato confirmado.


**Resultado TEST-006-065 — 2026-12-05:** Tester reportó PASS focal Angular en fix23: HTTP200, ROLE_USER/message, Foundry1, retry ACCEPTED, cero grupos/ítems, mensaje natural seguro visible e igual al esperado, una petición. JSON saneado válido SHA B0584DCBEEBD0DB66BF596EF2E8CEB3E1A97B49A2552CFB307B6B820D2353AE0; paquete fix23 SHA 97B4AFDF457DD2708B24A515C5749A3A467FADCFC626AB41052F798A53481813. Al verificar TEST_REPORT/QA_COVERAGE se encontraron placeholders de variables y caracteres de control en las líneas del nuevo dictamen; Tester está corrigiendo esas referencias y repitiendo 47/57 en fix23 antes de considerar cerrada la documentación. T056 global PARTIAL por guard HTTP y criterios residuales. Developer inició prueba aislada del guard usando TestServer/auth in-memory/repo spy; no SQL ni identidad real.


**Candidata vigente sincronizada — 2026-12-05:** Mantarraya DEV continúa fix23/pin v5 (paquete 97B4AFDF457DD2708B24A515C5749A3A467FADCFC626AB41052F798A53481813, manifest sha256:477bad339259f76278867bbc3647a2c88aaf05a1b943399e9a03ceb6841be872). TEST-006-065 focal Angular PASS; T056 global sigue PARTIAL. Tester debe revisar ramas Q020 restantes sobre fix23, además de reejecutar 47/57 (47 ya retesteado fix23 PASS, 57 atribución anterior no válida) y limpiar los marcadores del reporte. Developer trabaja el guard HTTP aislado. Sin combinar historial fix21/fix23.


**Reconciliación TEST-006-065/066 y guard T056:** fix23 continúa activa (package SHA 97B4AFDF457DD2708B24A515C5749A3A467FADCFC626AB41052F798A53481813). Tester PASS focal 065 (mensaje natural/no-match) y 066 (casos47/57 exactos; ambos Foundry=0). Reportes TEST_REPORT/QA_COVERAGE verificados sin caracteres de control. Developer PASS en HTTP guard: respuesta 403 para principal sintético sin FARO_ADMIN, repo/classifier=0, SQL=none; el hash del controller en el harness coincide con el del paquete fix23. 067/068 siguen PARTIAL únicamente por no capturar el header allowlisted de acción; controller ya lo emite, Tester está asignado a repetir para corroborar acción. Developer revisa por separado cobertura de errores/timeout/JSON inválido en fuente fix23. T056 global PARTIAL; QA/cierre NO.










### Coordinator — reconciliación TEST-006-085 fix29 — 2026-12-05

Se integra el informe final de Tester y su evidencia saneada. T073 es PASS exact-set 60/60 (30 pares × 2), Foundry=0; T072 permanece PASS focal 30/30 de TEST-006-084. Casos03 y 48 pasan focalmente Q-011, 45 pasa focalmente. Casos22 y 50 fallan porque el flujo pidió aclaración con Foundry=1 en vez del catálogo/relación determinista; caso39 devolvió cinco referencias, pero el set exacto de pares código/nombre no coincide; caso56 queda PARTIAL (una pantalla y filtro correcto, sin cotejo exacto). T056 sigue PARTIAL porque falta cotejar el rol del resultado estructurado, aunque se observaron una llamada, retry aceptado y filtro REVANNCHA. Los estados se mantienen ligados a fix29 y no se extrapolan a otras candidatas. QA_PASSED=NO, READY_TO_CLOSE=NO.

**Evidencia:** TEST_REPORT.md TEST-006-085 SHA 003279DCA9A8C9685A2F7C952D6595C23DBEC7E71E1E4B3505E7BEC3956F07A; QA_COVERAGE.md SHA 64AE37ECBC0E8B345D39A65CFA9755797F4FEA4D6FFC321718E0BEC9C86BA0C; bloque de casos 22/39/45/50/56 SHA 71D54DE51EC913F9608348DB6EA7C7E75689A0FD0A6F662F56C0021F43E86241; T056 SHA E80C70D5A3D395C373DC5366CB398E80CBB89818EE4238B670D8EF9600F87CB5; T073 consolidado SHA 64294804352CB648B3C0F2F0F459F82064EBA9A148052524E87F8CB2055895C9.


### Coordinator — T056 PASS focal, gate residual — 2026-12-05

Tester verificó en Angular DEV/fix29 el retest sintético typo→ROLE_USER: el ítem estructurado contiene el rol exacto SPEC006CHAT68QA_ADMIN, aplicación REVANNCHA, una llamada a Foundry v5, un retry ACCEPTED, una respuesta y selección sin request. Dictamen PASS focal; evidencia TESTER-Q020-T056-fix29-structured-angular-20261205.json, SHA EA74379A1005AACE39E09D0001D2156A8F662726B0530965BEAAC4D42B9291B3. El gate T056 completo permanece PARTIAL por criterios residuales y no se suma como PASS global. TEST_REPORT.md SHA 98E8ED7D427020141D303BC1DDF22C1896A7876ACFF7625DBE48EEC12ABC8FC7; QA_COVERAGE.md SHA 7869F91C0060E90A34401F206C726681A63E405DADA4DCEB8044DE635CF99EDF.

### Coordinator — triage post TEST-006-085 — fix29 — 2026-12-05

Development confirma que el caso22 de TEST-006-085 es inválido como prueba del producto porque el runner sustituyó la frase de matriz `¿Qué roles tiene TURNNO?`; el source dentro del paquete fix29 coincide con API_dev y la prueba local de esa forma pasa. Tester retestea la frase canónica; no se crea parche por el runner. Para el caso50 sí se confirmó causa de código: el email explícito del follow-up no entra al resolver APPLICATION_USER/RIGHT_TO_LEFT, ya que la selección en cajas no llega como contexto servidor; Developer prepara corrección focal con filtro intacto, regresión y candidata, sin desplegar mientras corre QA de fix29. Para el caso39 el JSON no preservó pares código/nombre y el checker no incluyó `entityCode`; Tester coteja en memoria con el código estructurado. El expected de caso56 se confirmó read-only: code `SPEC006CHAT68QA_SCREEN`, title `SPEC006CHAT68QA Screen REVANNCHA`; se adjudica el mismo run, sin nueva consulta si basta. No hubo cambio de código/runtime en este hito. T056 PASS focal está documentado; el gate completo sigue PARTIAL. `QA_PASSED=NO`, `READY_TO_CLOSE=NO`.

### Coordinator — conciliación caso39/caso56 y causa caso50 — 2026-12-05

Tester recotejó caso39 una vez en Angular fix29 con los cinco pares esperados y el código estructurado: 5/5 observados, xactPairSet=false, Foundry=0; conserva FAIL focal y evidencia 6BAA005577E07D449584D99AB665F564EB92438B0378812405E7A5B5BBC09C10. Caso56 pasa focal por title visible exacto, cardinalidad 1, aplicación REVANNCHA y Foundry=0; el JSON no persistió el entityCode y se documenta esa limitación, sin repetir. Caso22 espera un nuevo retest con la frase canónica de la matriz; su corrida previa fue desviada por el runner y no se trata como fallo de producto. Caso50 tiene root cause confirmado: el resolver no reconoce la forma de pregunta con correo explícito insertado; Development implementa la corrección con regresión y no tocará runtime hasta que cierre Tester sobre fix29. Adjudicación caso56 FA45AEA652F3C23B009D39BDB6C78C44823215FDD5E37298DFF46CD2B8C58193. TEST_REPORT SHA 5A03D71D9A93FC3EA80BD4894BEF4D7A10EC3A07E09D091BEEE27CE2646AC117; QA_COVERAGE SHA 88F162AF06202F211319E798FFB9C42D003995ABB983A66A5125FD8AC06CA379. QA/cierre global siguen NO.


### Coordinator — diagnóstico de contenido 22/39 pendiente — 2026-12-05

Los retests fix29 confirmaron conteos esperados pero sets no exactos: caso22 4/4, xactRoleSet=false, Foundry=0; caso39 5/5, xactPairSet=false, Foundry=0. Los dos JSON sólo conservan resultado global, sin campos individuales; Developer no debe cambiar código por inferencia. Tester preparó un probe que persistirá únicamente booleans de nombre/label/código/pares en una nueva ejecución sintética. Caso22 inicial con frase adulterada se excluye como falla de producto. Caso39 usa la ruta de catálogo general COMPANY, verificada en código de la candidata, no Explore. Casos22/39 conservan FAIL hasta localizar la diferencia; case50 tiene root cause confirmado y Developer continúa su corrección sin deploy. TEST_REPORT SHA C7986E1211B320402965D495218B45F579D1D1C67DD3BA50B6188AE51CAE0FA0; QA_COVERAGE SHA B21AFBD090BBD4D63D8277FCB4D27FDF9E208BB44D42E0B72A873279E97C4942. QA/cierre global siguen NO.


### Coordinator — criterio visible para casos22/39 — 2026-12-05

Apliqué FR-050/Q022: para compañías el producto debe devolver el catálogo general por nombres visibles, incluidas compañías sin aplicaciones; el API no tiene que exponer EntityCode porque el contrato conserva ID opaco y DisplayLabel. Para roles, se cotejan los cuatro nombres visibles, no una columna Code inexistente. Los FAIL globales de Tester (4/4 y 5/5, Foundry=0) se conservan, pero todavía no atribuyen defectos de producto porque sus artifacts no desglosaron los labels observados. Tester hace el cotejo focal por nombres; Developer no cambia el contrato ni parchea hasta ese resultado. Evidencia de decisión de coordinación: vidence/COORD-SPEC006-case22-39-label-oracle-20261205.md. QA/cierre siguen NO.

### Coordinator — fix30 caso50 preparada, QA fix29 en curso — 2026-12-05

Development confirmó la causa del caso50: el resolver sólo aceptaba el deíctico «este usuario» con contexto servidor; la selección en cajas Angular no se envía como contexto. Fix30 implementa el email literal como sujeto APPLICATION_USER/RIGHT_TO_LEFT y conserva el filtro. Build Release y regresiones local: PASS; SPEC006 74/74, SPEC005 35/35, SPEC004 7/7. Paquete preparado SHA `6EA7B2B1D289818B4550A6E6D3834DA6D7AC0FD177F3FD119C9BAFBD4913E778`, manifest `sha256:bd5dac4040a539b63fe291ea88a180f8ffffdf388c5b9c41b4b34ac68783e067`. No está desplegado ni tiene smoke real API. Se mantiene fix29 en DEV mientras Tester termina probes 22/39; después Development debe completar smoke y envío DEV, sin usar sesión personal. DEV_REPORT saneado SHA `2A52626C645CE5C72529BAB06C1FB10C4A63B14DCFEE3E02217181E9F7E2C334`; evidencia `DEV-Chat68-case50-fix30-20261205.md` SHA `D0359A7F226041809BF13B6F3A641D21A2B2675C163918CEA3B7B9E4D465E3F8`.











### Coordinator — TEST-006-104 y próximos pasos fix35 — 2026-12-06

Tester terminó la consulta focal de caso57 y detuvo Angular/Edge. TEST-006-104 dictamina PASS focal en fix35: comparación exacta en memoria de `RagChatResponse.answer` con el primer párrafo dedicado de `.ai-assistant-message`; referencias USER, IDs opacos, tarjetas e inserciones email-only; ambas selecciones sin envío ni request extra; Foundry=0. El resultado sustituye PARTIAL TEST-006-103 para caso57/fix35, sin cambiar el FAIL histórico de TEST-006-101 ni otra candidata.

Coordinator revisó Q-007 y CT-006-32: la referencia ROLE se etiqueta `ROL-APLICACION` (ejemplo `ADMIN-TURNNO`), y el caso de catálogo TURNNO requiere al menos dos roles con filtro correcto; el comparador de TEST-006-102 esperaba nombres bare y sus artefactos no guardaron labels exactos. Los casos21/22 quedan PARTIAL hasta re-adjudicar lo que permitan los artefactos existentes; no se repiten consultas por defecto. Tester revisa primero dichos artefactos y sólo propondrá una consulta focal si falta el label necesario para dictaminar.

Developer confirma que está trazando localmente el armado de draft sintético y el resolver del caso50; por ahora no atribuye la falla al producto porque no se persistió el draft ni el booleano de identidad. No usa API DEV ni despliega. Caso50 permanece FAIL hasta root cause confirmado y QA independiente posterior a una candidata corregida. T056 no-match y captura logs caso51 permanecen pausados por el PO; caso52 continúa dependiente de 51. T072/T073 PASS sólo fix34. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

**Evidencia TEST-006-104:** ejecución `evidence/TESTER-Chat68-case57-answer-block-fix35-20261206.json` SHA `54C0F7F4E99571B35CD4C4CC6539F1DDFEA60AA83C4EEA63E2C134A8460F021E`; adjudicación `evidence/TESTER-Chat68-case57-fix35-answer-block-adjudication-20261206.json` SHA `76A98E76D0793698110151E391BB03B804156DCC98855F87B4DFEF75CC30795A`; runner SHA `FBBEE63C4F258F140B8AA68E53B25A6831A2CA11F9610B8C2197DA3EA0D85A8E`. TEST_REPORT SHA `E18F192393E3470D2B890AB54FB48E74DC5E18A895B5732717E6DFFDBA35FE97`; QA_COVERAGE SHA `69FA86379FCD7963351C732F9C0460B3A6B98113B2C7AAAF9827A63D4D50D96C`. Fix35 paquete SHA `60A9C2FDE02F2E9DA9DEF321454015D39F571A6D6D06758C51B814C17A32D332`; manifest `sha256:d78ad9df42bb5bff73acf9b264c252dd8683358f016eebb0d4c724b1787eb4bb`.

### Coordinator — TEST-006-104/105 y caso50 — 2026-12-06

Caso57: Tester cerró TEST-006-104 como PASS focal en fix35. Comparó en memoria `RagChatResponse.answer` con el primer párrafo dedicado de Angular, excluyendo referencias. Dos refs USER sintéticas conservaron IDs, fichas e inserciones email-only; seleccionar no envió ni creó requests extras; Foundry=0. Angular fue detenido/liberado. El resultado sustituye PARTIAL de TEST-006-103 sólo para caso57/fix35; `TEST-006-101` conserva su dictamen histórico.

Casos21/22: TEST-006-105 revisó evidencia existente sin abrir navegador ni repetir consulta; ambos permanecen PARTIAL porque no se conservaron labels por referencia. El comparator de TEST-006-102 esperaba nombres sin sufijo; Q-007 especifica `ROL-APLICACION` (ejemplo `ADMIN-TURNNO`), CT-006-32 requiere mínimo dos refs/roles y filtro TURNNO. Tester queda asignado a una consulta focal por caso para obtener sólo booleanos de labels typed, filtro y Foundry, sin persistir labels/codes crudos.

Caso50: Developer trazó localmente fix35. El resolver API con identificador explícito pasa su regresión 1/1; el controller coincide con el source pull. El draft del retest anterior no contenía el identificador USER04 esperado, pero el artifact no distingue chip ausente de otro alias. No hay root cause de API confirmado ni parche. Tester medirá en Angular, en la misma sesión secuencial, referencia encontrada, caja lista, inserción, email-only, presencia del identificador esperado, patrón determinista y conversationId; sólo booleanos/conteos. Developer esperará ese dato antes de proponer corrección.

T056 no-match y captura de logs caso51 permanecen en pausa expresa del PO; caso52 depende de 51. T072/T073 PASS sólo en fix34, sin traslado a fix35. No se ejecutaron SQL, DML, Load/Reset/Verify ni cambios de fixtures. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.

**Evidencia por candidata fix35:** paquete SHA `60A9C2FDE02F2E9DA9DEF321454015D39F571A6D6D06758C51B814C17A32D332`; manifest `sha256:d78ad9df42bb5bff73acf9b264c252dd8683358f016eebb0d4c724b1787eb4bb`. TEST-006-104 ejecución SHA `54C0F7F4E99571B35CD4C4CC6539F1DDFEA60AA83C4EEA63E2C134A8460F021E`, adjudicación SHA `76A98E76D0793698110151E391BB03B804156DCC98855F87B4DFEF75CC30795A`; TEST_REPORT SHA `E18F192393E3470D2B890AB54FB48E74DC5E18A895B5732717E6DFFDBA35FE97`, QA_COVERAGE SHA `69FA86379FCD7963351C732F9C0460B3A6B98113B2C7AAAF9827A63D4D50D96C`. TEST-006-105 adjudicación SHA `196D37869DC33BDBEDAD07ADC932C1CF98553D83ACE86780D74D21FC34D0B2C3`; caso50 diagnosis SHA `6FBC88E2BC0714275AF84398CB708700C37AF8C88A6F7CAB3F0927152366C615`.

### Coordinator — inicio TEST-006-106 en fix35 — 2026-12-06

Tester confirmó inicio de una única sesión Edge aislada y secuencial para los casos21→22→50 sobre fix35, con preflight propio. Caso21/22 usan labels de aplicación tipados de Q-007/CT-006-32; caso50 medirá la composición de la selección en Angular antes de atribuir falla al API. Se conservarán únicamente flags/conteos saneados; sin SQL, DML, fixtures, cambios de código/runtime, T056 ni casos51/52. No hay resultados todavía. El próximo dictamen será por caso y mismo SHA.

### Coordinator — estado del runner TEST-006-106 — 2026-12-06

Tester confirmó que está preparando un runner semántico y el guard de precondición USER. Aún no abrió Angular y no ejecutó consultas; por ello, el retest no se marca como iniciado. No hay bloqueo técnico reportado. Próximo paso: cerrar el runner, realizar preflight propio de fix35 y ejecutar secuencialmente 21→22→50; conservar únicamente booleanos/conteos y liberar Angular al final. Caso57 permanece PASS focal; T056/caso51 pausados por PO y caso52 depende de 51.

### Coordinator — TEST-006-106 completado / gates T072–T073 sobre fix35 — 2026-12-06

Tester emitió dictamen PASS focal para casos21,22,50 en fix35. Caso21: cuatro refs ROLE con label de aplicación aprobado, filtro TURNNO y Foundry0. Caso22: cuatro refs/labels TURNNO esperados, Foundry0. Caso50: flujo canónico por alias encontró USER; email-only, borrador/draft correcto, selección no envió request; una query exacta produjo APPLICATION_USER y seis aplicaciones esperadas, Foundry0. Se corrigió el error del agregador Tester desde flags saneadas, sin repetir la query final. Angular se liberó y no hubo SQL/SP, fixture, DML, Load ni Reset. Adjudicación SHA 73E95E14B9951E5B988A8059B76740075A78D94C697AEF3B25D143DC2EEAF014; runner corregido SHA EF7F6865C43BE5C8E0FF5A6E87D495A113BE17A7284A8B0A44EC93CC7B6E7A61; raw caso21/22 SHA 54D51BA1A937016C16FA1FE19B81C72C54C9D57D84D2736C31410F86382098E7; raw caso50 SHA BE444B032DE512165A155050C7919E82A60D4732D3BFE312C93A24E3745AE2C9. TEST_REPORT SHA E5A2BACDE9B85944D66B1AECA74204D547303B3E28F464B20A415041B24B72BC; QA_COVERAGE SHA 20B076C2E3A9FDC7F87AD8518E18656F9BE048D29728C9F58147C81F839FEC95. QA_PASSED=NO; READY_TO_CLOSE=NO.
### Coordinator — TEST-006-113 / T056 Mac diagnostic — 2026-12-06 · America/Mexico_City

Tester completó la tanda autorizada de Chat68 en fix36: 38 casos, todos HTTP 200 y Foundry=0, con cotejo funcional **30 PASS, 1 FAIL, 5 PARTIAL y 2 BLOCKED**. PASS: 09–13, 15, 21–22, 25–27, 34–41, 43–46, 48–50, 53–54, 63–64. FAIL: 56 (pantalla observada distinta del expected REVANNCHA). PARTIAL: 03,55,57,59,61. BLOCKED: 17 (expected pide rol User ausente de fixture aprobada), 58 (el setup no preservó identidad USER y derivó SCREEN_ROLE). El 58 no se atribuye al producto. Preflight PASS y perfil aislado retirado. Evidencia Tester: preflight SHA `B1E24CA039FD7BCE01A484F8F042EFA95FC641BCFE02CFCCB5FC604D4E1E7BB8`; ejecución saneada SHA `80BDEAD6DDF8063313E8AF37FF85C6444B55C5791F6F0DA8FDF854804B8467D3`; adjudicación SHA `C15F98EFB6836D5046FD8447DCEF762AC4F0C59D0691D783ADB867AE11B5D448`; runner SHA `4878E46E2FC762839D6D0575916C21A42825D82B1CA6BA8866A85327A2D496AB`. TEST_REPORT SHA `92E7A4895AC81A51B7C26AB49832E02EF9C0020E87C7CE6009CDB7B7BDCFE890`; QA_COVERAGE SHA `7E963A09A98342BEF707D9CB73A74C5384A4DE80DA3D810B2955231DCD9112DB`.

El PO ejecutó en Mac el verificador T056 v5; salida reportada: COMPLETED, endpoint directo de faro-control-accesos v5, HTTP 200, accion=reintentar, mensajeGenerico=false, fraseSeguraDeclarativa=false, filtros e identificador preservados. El script fue verificado localmente por el PO con SHA `a4fac234785818249fb7c66210d84ea73e6dcd277db81af6db470758222e25db`; hash de respuesta `741A407087532461BF7211F6619391210A2ACB84CD940336C8C5634BCA9AFF17`. Se registra como evidencia reportada, no como prueba del smoke API normal ni QA Angular. T056 sigue PARTIAL; Developer diagnostica el criterio de mensaje seguro con la evidencia existente, sin repetir llamada directa, editar Foundry, cambiar pin ni desplegar por hipótesis.

| Pendiente | Responsable | Estado | Siguiente acción | Evidencia |
|---|---|---|---|---|
| T056 v5 — mensaje/reintento y smoke normal DEV | Developer | Asignado; diagnóstico Mac recibido del PO; T056 no pasa globalmente | Determinar con SDD/código/harness por qué fraseSeguraDeclarativa=false y si el branch normal de Mantarraya entrega mensaje válido tras un único retry; reportar causa demostrada o bloqueo. No repetir preflight directo ni cambiar Foundry/pin/deploy antes de causa confirmada. | Salida PO T056_V5_DIRECT_AGENT_DIAGNOSTIC, 2026-12-06 18:26:52 UTC; script SHA a4fac234785818249fb7c66210d84ea73e6dcd277db81af6db470758222e25db; respuesta SHA 741A407087532461BF7211F6619391210A2ACB84CD940336C8C5634BCA9AFF17. |
| Caso56 — USER_VISIBLE_SCREENS en REVANNCHA | Developer | FAIL funcional Tester fix36 | Comparar expected SPEC006CHAT68QA_SCREEN / título REVANNCHA con el resolver y salida saneada existentes; probar localmente la ruta y atribuir causa antes de corregir. Sin SQL/SP, fixture ni cambios de datos. Luego smoke API y QA focal Angular si hay parche. | TEST-006-113 adjudicación SHA C15F98EFB6836D5046FD8447DCEF762AC4F0C59D0691D783ADB867AE11B5D448; fix36 paquete SHA AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE. |
| PARTIAL 03/55/57/59/61 — adjudicación focal | Tester | Asignado a revisión de evidencia existente; sin nuevas consultas autorizadas aún | Revisar TEST-006-113/raw: 03 y 57 answer vs párrafo dedicado; 55 referencias/selección email-only y no-send; 59/61 set exacto. Si el raw no basta, informar la observación mínima faltante antes de repetir consulta focal. | Ejecución SHA 80BDEAD6DDF8063313E8AF37FF85C6444B55C5791F6F0DA8FDF854804B8467D3; adjudicación SHA C15F98EFB6836D5046FD8447DCEF762AC4F0C59D0691D783ADB867AE11B5D448. |
| Caso17 — rol User en ELFARO | Coordinator / PO (Vladimir) | BLOCKED; fixture sintética aprobada no incluye el rol esperado | No sustituir por Admin ni modificar fixture. Definir si existe oráculo aprobado alternativo o mantener el caso bloqueado hasta que SDD/fixture autorizado lo provea. | TEST-006-113, caso17; sin datos ni cambios de fixture. |
| Caso58 — seguimiento ROLE_USER | Tester | BLOCKED por precondición inválida; setup no preservó identidad USER | Mantener fuera de defectos de producto. Sólo reintentar tras identificar una selección/setup que preserve la identidad sintética; conservar otros casos independientes. | TEST-006-113, caso58; ejecución SHA 80BDEAD6DDF8063313E8AF37FF85C6444B55C5791F6F0DA8FDF854804B8467D3. |
| T056 no-match restante / caso51 / caso52 | PO (Vladimir) / Tester | T056 diagnóstico directo reportado; caso51 sigue pausado por PO; caso52 depende de 51 | Para T056, esperar diagnóstico Developer antes de smoke/retest. Caso51 no reabrir hasta intervención Mac del PO; después una captura acotada de excepción/código o SIN_EVENTO_DE_APLICACION más status. Caso52 sólo tras DEVICE seleccionable de 51. | T056 salida Mac descrita arriba; caso51 evidencia previa DEV-Chat68-case51-log-correlation-20261205.md; expected caso52 vigente. |
| T072/T073 y cierre SPEC006 | Coordinator | T072 API 30/30 PASS y T073 Angular 60/60 PASS sobre fix36; Chat68 continúa incompleto | Mantener SPEC abierto. Reconciliar Chat68 y gates Q020 sobre la misma candidata antes de QA global/cierre; no sumar PASS de otros SHA. | fix36 paquete SHA AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE; manifest sha256:ab43debf9605e40738a64c9253aa2bdd15a061a753c12aadc4b890e261e5bab6; T072 7DD504771E32D78A1B288DD73DC57909A1F8159FBC2C27B22F091118B0D16250; T073 49EF163D4A2C0DC830B41DED3A7016CB23CADE57C5FACC7C4188572A84FC94AA. |

Estado global: QA_PASSED=NO; READY_TO_CLOSE=NO; SPEC006 abierto. Snapshot previo a COORD-165: snapshots/CURRENT_TASK-v254.md.

### Coordinator — TEST-006-114 / seguimiento paralelo — 2026-12-06 · America/Mexico_City

Tester revisó offline los cinco PARTIAL de TEST-006-113, sin nuevas consultas, y mantuvo sus dictámenes. El raw confirma: 03/57 no contienen el booleano answer↔párrafo dedicado; 55 tiene dos refs USER/IDs distintos y correo visible, pero no mapea correo↔ID ni acredita selección/inserción; 59/61 tienen COMPANY_APPLICATION, dos items y AppA/AppB, pero no acreditan formulación de seguimiento aprobada, ID/filtro de compañía ni el set exacto de refs APPLICATION. Evidencia de readjudicación `evidence/TESTER-Chat68-fix36-partial-readjudication-20261206.json` SHA `6B1BEDB3CDFC0C1FFB8B1CE2148201641FB78696F81ED60FF64429FCA3E8C5B8`; TEST_REPORT SHA `AE1C4C4AAC7D80822FE650624F2701D546307B793E6D23E962CB859008344943`; QA_COVERAGE SHA `8649BBC4C73B40AD2DFB1689DECCA73AC91D0BAB4C03D63598B711484A4C7490`.

| Pendiente | Responsable | Estado | Siguiente acción | Evidencia |
|---|---|---|---|---|
| T056 v5 — mensaje/reintento y smoke normal DEV | Developer | Asignado; salida directa Mac del PO recibida; sin diagnóstico/acuse nuevo aún | Diagnosticar desde código/contrato por qué `fraseSeguraDeclarativa=false`; determinar qué branch falta para el criterio T056. Sin repetir llamada directa ni cambiar Foundry/pin/deploy hasta root cause demostrada. | Script PO SHA `a4fac234785818249fb7c66210d84ea73e6dcd277db81af6db470758222e25db`; respuesta SHA `741A407087532461BF7211F6619391210A2ACB84CD940336C8C5634BCA9AFF17`; fix36 SHA `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`. |
| Caso56 — USER_VISIBLE_SCREENS REVANNCHA | Developer | Asignado; FAIL Tester fix36 | Diagnóstico read-only paralelo: comparar pantalla observada contra `SPEC006CHAT68QA_SCREEN` y título esperado, reproducir en harness local si basta; sólo corregir si causa demostrada. No SQL/SP/fixture/datos; smoke API y QA focal después de cualquier patch autorizado. | TEST-006-113 adjudicación SHA `C15F98EFB6836D5046FD8447DCEF762AC4F0C59D0691D783ADB867AE11B5D448`; fix36 package SHA anterior. |
| PARTIAL 03/55/57/59/61 — consultas focales | Tester | Asignado; revisión offline concluyó sin consultas adicionales; faltan subchecks concretos | Ejecutar sólo focales necesarios con formulación/expected ya aprobados: 03/57 answer vs párrafo; 55 correo↔ID y selección/inserción no-send; 59/61 seguimiento, filtro/ID y set refs exacto. Si no hay oráculo en SDD, conservar PARTIAL y reportar ese faltante. | TEST-006-114 SHA `6B1BEDB3CDFC0C1FFB8B1CE2148201641FB78696F81ED60FF64429FCA3E8C5B8`; candidata fix36 SHA `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`. |
| Caso17 — rol User en ELFARO | Coordinator / PO (Vladimir) | BLOCKED; expected menciona un rol ausente de fixture aprobada | Mantener bloqueado; no sustituir por Admin ni modificar fixture. Sólo desbloquear con oráculo existente aprobado o decisión de producto y fixture autorizada en SDD. | TEST-006-113, caso17; no hubo cambio de fixture. |
| Caso58 — seguimiento ROLE_USER | Tester | BLOCKED; setup no preservó identidad USER, derivó SCREEN_ROLE | No atribuir al producto ni repetir hasta un setup permitido que preserve identidad sintética. | TEST-006-113, caso58; raw y adjudicación citados arriba. |
| Caso51 / caso52 | PO (Vladimir) / Tester | 51 PAUSADO por PO; 52 bloqueado por 51 | No pedir logs ni repetir durante la pausa. Cuando PO reactive Mac, una reproducción acotada y sólo error/código saneado o `SIN_EVENTO_DE_APLICACION` más status; 52 después de referencia DEVICE seleccionable. | Evidencia previa de caso51 `DEV-Chat68-case51-log-correlation-20261205.md`; expected caso52 vigente. |
| T072/T073 y cierre SPEC006 | Coordinator | PASS en fix36; Chat68 todavía no reconciliado completamente | Mantener abierto; reconciliar Chat68 y T056 sobre una candidata común antes de `QA_PASSED`/cierre; no mezclar SHA. | fix36 SHA `AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE`; T072 `7DD504771E32D78A1B288DD73DC57909A1F8159FBC2C27B22F091118B0D16250`; T073 `49EF163D4A2C0DC830B41DED3A7016CB23CADE57C5FACC7C4188572A84FC94AA`. |

TEST-006-113 conserva 30 PASS, 1 FAIL, 5 PARTIAL y 2 BLOCKED; TEST-006-114 no cambia dictámenes, sólo identifica observaciones faltantes. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`; SPEC006 abierto. Snapshot previo a COORD-166: `snapshots/CURRENT_TASK-v255.md`.
