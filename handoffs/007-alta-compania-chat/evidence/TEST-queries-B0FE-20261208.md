# Consultas y referencias — ejecución propia de Tester en Tribu07

Fecha: 2026-12-08T01:57-06:00, America/Mexico_City. IAB2/pestaña1, Angular4200 ruta DEV R4 manifest F1150714F2BD66AA3753A6EA5B6D78B4C92E79DEEFB182E86C44F048BA93D55C; paquete API B0FE986A9F31A88E0F5581C1121486CCB8D2D3C480903EF76004B3721CFD9B8C. No inspección de digest runtime. A-CHAT ya acreditada; no nuevo login en estas consultas.

Cada fila salvo12 se ejecutó después de reload y con cero respuestas en la conversación actual. HTTP/intención/AgentCalls proceden de la misma respuesta Angular observada por el instrumento; filtros son SOLICITADOS, efectivos NO_DISPONIBLE. AgentCalls indica intervención observada, sin inferir su ausencia del texto. Los conteos son referencias seleccionables, no filas del catálogo.

| N | Consulta literal | HTTP / intención / AgentCalls | Filtro solicitado | Referencias / resultado |
|---|---|---|---|---|
|1|busca las compañias|200 / clarify /1|ninguno|0; pide qué consulta realizar; FAIL frente a2|
|2|lista las compañías|200 / COMPANY /0|ninguno|5; control canónico|
|3|busca las pantallas|200 / APPLICATION_SCREEN /1|ninguno|27; mismas referencias completas y texto que4; PASS funcional con intervención|
|4|lista las pantallas|200 / APPLICATION_SCREEN /0|ninguno|27; control canónico|
|5|busca los roles de HINEBA|200 / clarify /1|applicationCode=HINEBA|0; FAIL frente a6|
|6|lista los roles de HINEBA|200 / SCREEN_ROLE /0|applicationCode=HINEBA|2; control canónico, conservar esta dirección vigente|
|7|dime las pantallas de TURNNO|200 / APPLICATION_SCREEN /0|applicationCode=TURNNO|2; iguales referencias completas/texto que8; PASS, retest QUERY-007-001|
|8|lista las pantallas de TURNNO|200 / APPLICATION_SCREEN /0|applicationCode=TURNNO|2; control canónico|
|9|busca los ususarios|200 / clarify /0|sin aplicación|0; «¿De qué aplicación quieres consultar los usuarios?»; literal observada, no equivalente a lista global|
|10|Dame los usuarios habilitados en la aplicación SPEC006CHAT68QA_APP_A|200 / APPLICATION_USER /0|applicationCode=SPEC006CHAT68QA_APP_A|3: aplicación+USER01+USER04|
|11|Pásame los usuarios habilitados en la aplicación SPEC006CHAT68QA_APP_A|200 / APPLICATION_USER /0|applicationCode=SPEC006CHAT68QA_APP_A|Mismas referencias completas/texto que10; PASS sintético|
|12|busca los ususarios, después de11 en LA MISMA conversación|200 / APPLICATION_USER /0|prior_synthetic_request=APP_A|2 usuarios, mismo conjunto USER01/USER04; no referencia de aplicación en este formato. No es prueba de conversación nueva|

No se ejecutó `lista los usuarios` global: DEV contiene usuarios reales y el PO restringió este caso al conjunto sintético. Los controles10/11/12 no sustituyen ese par global. Pendiente resolver dataset íntegramente sintético o criterio explícito del PO.

## Referencias observadas sin HTTP adicional

Desde11/12 se seleccionó USER01; apareció el botón de inserción en Usuarios. Con borrador `Antes  después`, cursor1, inserción dio `Aqa.chat68.01@example.testntes  después`, cursor26/foco en editor; cinco registros de traza antes/después. Luego selección de APP_A preservó la selección del usuario; insertar en editor vacío dio `SPEC006CHAT68QA App A`, foco en editor y traza5. No se envió ninguno de esos borradores. Solo datos sintéticos de example.test. Compañía ya probada en TEST-live-ui-20261208/TEST-code-query-and-reset.md; faltan otras entidades e historial antes del PASS padre AC21/22.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
|QUERY-007-003/004|Developer|Fallos de interpretación reproducidos|Corregir alias, conservar filtros, entregar candidata|
|Retest y seis entidades|Tester raíz|Parcial, mismo IAB|Repetir pares afectados y completar referencias/historial|
|Par global usuarios|Coordinator|Limitado por dataset|No enumerar usuarios reales ni atribuir PASS al control acotado|
