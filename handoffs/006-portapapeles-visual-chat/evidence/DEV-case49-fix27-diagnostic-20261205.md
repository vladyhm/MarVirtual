# Development — diagnóstico de discrepancia caso49 en fix27

**Fecha/zona:** 2026-12-05 · America/Mexico_City  
**Alcance:** inspección de evidencia/código solamente. Sin consulta a SQL, mutación de datos/fixture, cambio de API ni otro despliegue.

## Resultado

La evidencia disponible **no demuestra un defecto de filtro o de API**. La corrida Tester TEST-006-079 sí deja claro que el caso49 devolvió `APPLICATION_USER`, dos referencias USER, ambas email-only, distintas y con identidad tipada; el usuario esperado de USER04 sí se reconoció. Pero el verificador de USER01 busca el texto `SPEC006CHAT68QA_USER01` en la etiqueta/inserción. Eso es incompatible con Q-011, que exige que tarjeta e inserción contengan únicamente el correo. Como el artefacto conserva sólo booleanos/HMAC y no el valor transitorio, `user01Expected=false` significa que el matcher no encontró el marcador de username; no permite concluir que falte la membership USER01.

El matcher de USER04 es asimétrico: admite el correo esperado o el username; el de USER01 sólo admite username. TEST-006-079 tampoco intenta seleccionar USER01 porque el objeto `user01` queda `null`; por tanto no existe resultado de selección/no-envío para esa opción. No se debe cambiar ni borrar el dictamen histórico: caso49 sigue `FAIL_FOCAL_EXPECTED_SET_MISMATCH` hasta una comprobación independiente que identifique ambas referencias mediante email-only en memoria.

La bandera `fixtureAppA=false` tampoco prueba que el filtro se haya perdido. El runner define `fixtureAppA` buscando el literal `SPEC006CHAT68QA_APP_A` o `SPEC006CHAT68QA App A` en el JSON de la respuesta. La consulta lista usuarios de una aplicación y la presentación puede devolver sólo usuarios; no se exige que la respuesta vuelva a imprimir el filtro. En la misma evidencia, `appAFilterPreserved=true` únicamente acredita que el draft del navegador contenía App A, no el parámetro recibido por SQL. Por sí solas, ambas banderas no verifican ni refutan el filtro efectivo.

## Cotejo con request y contrato

- En `TESTER-Chat68-case48-49-fix27-20261205.mjs`, el caso49 construye el borrador desde la consulta de matriz «¿Qué usuarios están habilitados en esta aplicación?» y agrega el chip `SPEC006CHAT68QA App A`; esto forma la misma pregunta explícita que usó el smoke API. La selección visual no sustituye el filtro textual.
- `RagMarVirtualController.TryResolveEnabledApplicationUsersQuestion` reconoce `esta aplicación {application}` y produce `RelationCode=APPLICATION_USER`, `DirectionCode=RIGHT_TO_LEFT`, `ApplicationQuery=CanonicalizeApplicationQuery(capturedApplication)`, `ListEntityOnly=true` (líneas 1445–1462 de la fuente inspeccionada). El test de resolver del caso49 espera literalmente `ApplicationQuery="SPEC006CHAT68QA App A"` (RagMarVirtualExplorerTests.cs, líneas 870–872).
- La fixture autorizada declara que USER01 pertenece a todas las aplicaciones del conjunto de prueba y USER04 también; por tanto ambos son esperados en App A. Se leyó sólo el SQL de fixture, sin ejecutarlo ni cambiarlo.
- El smoke Development fix27 sólo guardó conteo dos, cantidad de referencias email-only, marcadores encontrados en el JSON serializado y hash de respuesta; **no guardó la correspondencia email↔EntityId**. Su `PASS_API_FOCAL` no decide si los dos emails corresponden exactamente a USER01+USER04.

## Recomendación única para Tester

Añadir un retest/suplemento de caso49 en Angular DEV, dejando intacto TEST-006-079 y sin tocar datos. En memoria y sin persistir correos, comprobar que el conjunto de `InsertionText`/`DisplayLabel` de las dos referencias USER coincide exactamente con los dos emails sintéticos autorizados de USER01 y USER04; asociar cada selección con su EntityId opaco, hacer clic por separado y comprobar que ningún clic envía una petición. Capturar sólo `expectedUser01EmailPresent`, `expectedUser04EmailPresent`, `exactEmailSet`, `distinctIds`, `noSendPerClick`, Foundry y conteos. Si ambos correos aparecen y los IDs/selecciones cumplen, la discrepancia de 079 se atribuye al matcher de la prueba; si falta el correo de USER01, recién entonces queda una discrepancia funcional reproducible para otro diagnóstico de API. No ejecutar reset ni SQL.

## Referencias de evidencia

- QA booleana `evidence/TESTER-Chat68-case48-49-fix27-20261205.json`, SHA-256 `63BD3C6D525ABDF92E8647D16317C88F6B4068CDE658FA743610941CD9758A10`.
- Adjudicación `evidence/TESTER-Chat68-case48-49-fix27-adjudication-20261205.json`; su dictamen queda intacto.
- Runner Tester `evidence/TESTER-Chat68-case48-49-fix27-20261205.mjs`, SHA-256 `30694A677007FEDEE82FD01706D4ACDA89B9D3CB80BBE7982E7689BA6E9140E1`.
- Expected/fixture: `specs/006-portapapeles-visual-chat/tests/fixtures/Chat68.SharedDev.sql` y `evidence/CHAT68_MATRIX_20261203.md`.

**Estado:** root cause confirmado para la discrepancia de medición (`USER01` se busca por un dato que Q-011 prohíbe mostrar); pertenencia real de ambos usuarios en la respuesta Angular no verificable con la evidencia saneada actual. No hay base para un parche API ni para cambiar expected/datos. Caso49 conserva FAIL hasta el suplemento Tester; caso48 PASS focal no cambia. QA global permanece NO.
