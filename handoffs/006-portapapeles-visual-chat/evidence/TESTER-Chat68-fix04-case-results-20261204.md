## Retest funcional Chat68 en fix04 — TEST-006-042

**Fecha/zona:** 2026-12-04 · America/Mexico_City. **Rol:** Tester. **Candidato:** ix04, paquete SHA-256 $(@{startedAt=12/04/2026 17:46:08; timezone=America/Mexico_City; baseUrl=http://localhost:4200; target=Angular→API Mantarraya DEV fix04→MarVirtualDb_Dev; candidatePackageSha256=90F09AC12CCD76074D67A67D0E3817D8C621207707424E75B59F3EE6BDB0B6DA; tester=Edge headless, perfil temporal aislado; casesExpected=68; fixturePrefix=SPEC006CHAT68QA; dataMutation=none; Verify read-only before/after; resumedFrom=TESTER-Chat68-fix04-20261204.json; resumedCaseCount=68; candidatePackageSha256Observed=90F09AC12CCD76074D67A67D0E3817D8C621207707424E75B59F3EE6BDB0B6DA; fixtureVerifyBefore=; loginStatuses=System.Object[]; caseResults=System.Object[]; completedCases=68; casesWithHttp200=55; transportErrors=System.Object[]; fixtureVerifyAfter=; result=RUN_PARTIAL_OR_FAILED; logoutStatuses=System.Object[]; cleanedIsolatedProfile=True; credentialsAndTokensPersisted=False; testerDispositionSummary=System.Collections.Specialized.OrderedDictionary; interactiveFollowups=System.Collections.Specialized.OrderedDictionary; runResult=PARTIAL_FAIL_CONTENT_REVIEW; finishedAt=2026-12-04T17:50:37.2944741Z}.candidatePackageSha256Observed). **Destino:** Angular DEV → proxy/API Mantarraya DEV → MarVirtualDb_Dev. **Resultado:** $summary; no equivale a aceptación de SPEC006.

### Ejecución y límites

- Runner: vidence/TESTER-Chat68-fix04-20261204.mjs; evidencia saneada por caso: vidence/TESTER-Chat68-fix04-20261204.json; matriz base: vidence/CHAT68_MATRIX_20261203.md.
- Comando de arranque: 
ode 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\TESTER-Chat68-fix04-20261204.mjs'.
- SHA observado del paquete coincide con el esperado. Login/logout QA: HTTP 200. Verify del fixture pasó antes y después; sólo lectura. No se ejecutaron Load, Reset, DML, cambios de API, permisos ni producción.
- Hay 68 registros de caso; 55 HTTP 200 y 13 HTTP 503. Se reintentaron los transportes fallidos; permanecieron 503. Dos seguimientos de homónimos no produjeron referencias USER estructuradas seleccionables. Uno de los setups (caso 62) no correspondió a la aclaración indicada en la matriz, por lo que se conserva BLOCKED.
- En los 13 seguimientos se usó Angular para hacer clic en resultado y caja cuando hubo ficha disponible. El click del resultado/caja no generó petición de chat. Diez seguimientos completaron selección e inserción con setup conforme; casos 63/64 no tenían referencia seleccionable; caso 62 tuvo setup inválido.
- Por privacidad, no se guardaron correos ni nombres de usuarios reales, ni cuerpos completos. Las salidas de fixture se redujeron a marcadores sintéticos y las demás referencias a HMAC/counts. Los HMAC usan claves efímeras por ejecución y no permiten comparar corridas distintas. Las filas exactas de la mayoría de los casos permanecen PARTIAL por esa limitación de captura.
- X-Faro-Agent-Calls: 54 respuestas registraron 0 y 14 registraron 1. En particular 40/41 resolvieron la relación pero llamaron al agente, así que quedan PARTIAL bajo el flujo determinista esperado.
- Reproducción de fixture (no ejecutada como parte de la suite para no alterarlo): pwsh -NoProfile -File 'D:\Proyectos\MarVirtualPlatform\specs\006-portapapeles-visual-chat\tests\Invoke-Spec006DevFixture.ps1' -Action Verify.

### Estado por caso

| Caso | Estado | HTTP | Intent | Presentación | Elementos | Foundry | Cotejo / bloqueo |
|---:|---|---:|---|---|---:|---:|---|
| 01 | PARTIAL | 200 | clarify | clarification | 2 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 02 | PARTIAL | 200 | clarify | clarification | 2 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 03 | PARTIAL | 200 | APPLICATION_USER | results | 1 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 04 | PARTIAL | 200 | clarify | clarification | 0 | 1 | HTTP 200 e intent/result observados, pero se llamó a Foundry y no quedaron filas exactas suficientes para el cotejo. |
| 05 | PARTIAL | 200 | APPLICATION_SCREEN | results | 8 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 06 | PARTIAL | 200 | APPLICATION_SCREEN | results | 8 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 07 | PARTIAL | 200 | APPLICATION_SCREEN | results | 2 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 08 | PARTIAL | 200 | clarify | clarification | 0 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 09 | PARTIAL | 200 | clarify | clarification | 2 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 10 | PARTIAL | 200 | clarify | clarification | 0 | 1 | HTTP 200 e intent/result observados, pero se llamó a Foundry y no quedaron filas exactas suficientes para el cotejo. |
| 11 | FAIL | 503 | — | — | 0 | 0 | HTTP no exitoso; respuesta de API 503 en todos los intentos observados. |
| 12 | PARTIAL | 200 | ROLE_USER | results | 1 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 13 | PARTIAL | 200 | ROLE_USER | results | 1 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 14 | PARTIAL | 200 | ROLE_USER | results | 1 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 15 | PARTIAL | 200 | clarify | clarification | 0 | 1 | HTTP 200 e intent/result observados, pero se llamó a Foundry y no quedaron filas exactas suficientes para el cotejo. |
| 16 | FAIL | 503 | — | — | 0 | 0 | HTTP no exitoso; respuesta de API 503 en todos los intentos observados. |
| 17 | FAIL | 503 | — | — | 0 | 0 | HTTP no exitoso; respuesta de API 503 en todos los intentos observados. |
| 18 | FAIL | 503 | — | — | 0 | 0 | HTTP no exitoso; respuesta de API 503 en todos los intentos observados. |
| 19 | PARTIAL | 200 | COMPANY_APPLICATION | results | 4 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 20 | FAIL | 503 | — | — | 0 | 0 | HTTP no exitoso; respuesta de API 503 en todos los intentos observados. |
| 21 | FAIL | 503 | — | — | 0 | 0 | HTTP no exitoso; respuesta de API 503 en todos los intentos observados. |
| 22 | FAIL | 503 | — | — | 0 | 0 | HTTP no exitoso; respuesta de API 503 en todos los intentos observados. |
| 23 | FAIL | 200 | SCREEN_ROLE | message | 0 | 0 | La consulta de pantalla responde message vacío, sin la relación esperada. |
| 24 | FAIL | 200 | SCREEN_ROLE | message | 0 | 0 | El filtro explícito de pantalla y aplicación no produce el resultado esperado. |
| 25 | FAIL | 503 | — | — | 0 | 0 | HTTP no exitoso; respuesta de API 503 en todos los intentos observados. |
| 26 | FAIL | 503 | — | — | 0 | 0 | HTTP no exitoso; respuesta de API 503 en todos los intentos observados. |
| 27 | PARTIAL | 200 | COMPANY_APPLICATION | results | 5 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 28 | PARTIAL | 200 | COMPANY_APPLICATION | results | 11 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 29 | PARTIAL | 200 | APPLICATION_SCREEN | results | 27 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 30 | PARTIAL | 200 | ROLE_DESCRIPTION | results | 23 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 31 | PARTIAL | 200 | APPLICATION_USER | results | 72 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 32 | PARTIAL | 200 | USER_DEVICE | results | 97 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 33 | PARTIAL | 200 | COMPANY_APPLICATION | results | 11 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 34 | PARTIAL | 200 | clarify | clarification | 0 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 35 | PARTIAL | 200 | clarify | clarification | 0 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 36 | FAIL | 503 | — | — | 0 | 0 | HTTP no exitoso; respuesta de API 503 en todos los intentos observados. |
| 37 | FAIL | 503 | — | — | 0 | 0 | HTTP no exitoso; respuesta de API 503 en todos los intentos observados. |
| 38 | FAIL | 503 | — | — | 0 | 0 | HTTP no exitoso; respuesta de API 503 en todos los intentos observados. |
| 39 | PARTIAL | 200 | COMPANY_APPLICATION | results | 5 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 40 | PARTIAL | 200 | COMPANY_APPLICATION | results | 2 | 1 | HTTP 200 e intent/result observados, pero se llamó a Foundry y no quedaron filas exactas suficientes para el cotejo. |
| 41 | PARTIAL | 200 | COMPANY_APPLICATION | results | 2 | 1 | HTTP 200 e intent/result observados, pero se llamó a Foundry y no quedaron filas exactas suficientes para el cotejo. |
| 42 | FAIL | 200 | clarify | clarification | 0 | 1 | Pide aclaración aunque HINEBA está explícita como aplicación en el caso. |
| 43 | FAIL | 200 | clarify | clarification | 0 | 1 | El seguimiento con pantalla seleccionada no resuelve la aplicación. |
| 44 | PASS | 200 | SCREEN_ROLE | results | 1 | 0 | Relación sintética screen→role cotejada: selección/inserción de pantalla, una referencia de rol esperada y Foundry=0. |
| 45 | PARTIAL | 200 | SCREEN_ROLE | results | 6 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 46 | FAIL | 200 | APPLICATION_SCREEN | results | 1 | 0 | Devuelve APPLICATION_SCREEN; el caso espera screen→role con rol y aplicación. |
| 47 | FAIL | 200 | SCREEN_ROLE | message | 0 | 0 | No devuelve pantallas para el rol compuesto seleccionado. |
| 48 | PARTIAL | 200 | APPLICATION_USER | results | 2 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 49 | PARTIAL | 200 | clarify | clarification | 0 | 1 | HTTP 200 e intent/result observados, pero se llamó a Foundry y no quedaron filas exactas suficientes para el cotejo. |
| 50 | PARTIAL | 200 | clarify | clarification | 0 | 1 | HTTP 200 e intent/result observados, pero se llamó a Foundry y no quedaron filas exactas suficientes para el cotejo. |
| 51 | PARTIAL | 200 | clarify | clarification | 0 | 1 | HTTP 200 e intent/result observados, pero se llamó a Foundry y no quedaron filas exactas suficientes para el cotejo. |
| 52 | PARTIAL | 200 | clarify | clarification | 0 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 53 | PARTIAL | 200 | clarify | clarification | 2 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 54 | PARTIAL | 200 | clarify | clarification | 0 | 1 | HTTP 200 e intent/result observados, pero se llamó a Foundry y no quedaron filas exactas suficientes para el cotejo. |
| 55 | FAIL | 200 | ROLE_USER | message | 0 | 0 | La consulta con homónimo queda en mensaje vacío en lugar de resolver/desambiguar. |
| 56 | PARTIAL | 200 | clarify | clarification | 0 | 1 | HTTP 200 e intent/result observados, pero se llamó a Foundry y no quedaron filas exactas suficientes para el cotejo. |
| 57 | FAIL | 200 | clarify | clarification | 0 | 1 | Pide aclaración en vez de listar usuarios de la aplicación indicada. |
| 58 | FAIL | 200 | APPLICATION_ROLE | results | 1 | 0 | Devuelve APPLICATION_ROLE y no acredita el filtro del usuario seleccionado. |
| 59 | PARTIAL | 200 | COMPANY_APPLICATION | results | 2 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 60 | PARTIAL | 200 | USER_DEVICE | results | 97 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 61 | FAIL | 200 | COMPANY_APPLICATION | message | 0 | 0 | El seguimiento «Todas» tras relación company→apps produjo message vacío, no el listado sintético esperado. |
| 62 | BLOCKED | 200 | COMPANY_APPLICATION | results | 4 | 0 | El setup del arnés inició con listado general y no con la aclaración pendiente definida por la matriz; la interacción no representa el caso esperado. |
| 63 | FAIL | 200 | clarify | clarification | 0 | 0 | La aclaración no entrega referencias USER seleccionables; no puede continuar el follow-up. |
| 64 | FAIL | 200 | clarify | clarification | 0 | 0 | La aclaración no entrega referencias USER seleccionables; no puede continuar el follow-up. |
| 65 | FAIL | 503 | — | — | 0 | 0 | HTTP no exitoso; respuesta de API 503 en todos los intentos observados. |
| 66 | PARTIAL | 200 | clarify | clarification | 0 | 1 | HTTP 200 e intent/result observados, pero se llamó a Foundry y no quedaron filas exactas suficientes para el cotejo. |
| 67 | PARTIAL | 200 | APPLICATION_USER | results | 1 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
| 68 | PARTIAL | 200 | out_of_scope | message | 0 | 0 | HTTP/intent/tipo/conteos están registrados; faltan valores completos saneados de salida para cotejar filas, filtros y dirección con e-R/DB. |
### Dictamen y siguiente propietario

T072/T073 de Q023 permanecen como están registrados; este retest separado de Chat68 **no pasa**: PASS 1 / PARTIAL 41 / FAIL 25 / BLOCKED 1. Development debe corregir los errores de direccionamiento/selección y revisar los 503 de Mantarraya DEV. Después Tester necesita una nueva candidata fijada por SHA y debe repetir el cotejo completo, capturando los valores sintéticos estructurados suficientes para comparación exacta. Coordinator conserva SPEC006 abierto y actualizará sus gates cuando Tester entregue un PASS.
