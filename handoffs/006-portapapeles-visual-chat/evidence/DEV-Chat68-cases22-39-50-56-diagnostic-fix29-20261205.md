# Development — diagnóstico Chat68 22, 39, 50 y expected 56 (fix29)

Fecha: 2026-12-05 · America/Mexico_City. Modo: solo lectura. No se modificaron código, runtime, datos, SQL/SP, permisos, Foundry ni UI.

## Candidata y fuente cotejada

- Paquete fix29: `D:/Proyectos/API_dev/staging/SPEC006-case49-fix29-clean2-20261205.tar.gz`, SHA-256 `64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7`.
- `Controllers/Rag/RagMarVirtualController.cs` dentro del paquete y `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs` son byte a byte iguales; SHA-256 de ambos `021E88EC4317DA2396704E8FBF9F7B3E594F9EE548374C038686239E1AA271D6`.
- Regresión local existente ejecutada: `dotnet run --no-build --no-restore --project D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj -- --filter SPEC006` — **73/73 PASS**. No sustituye ejecución Angular.

## Caso22 — TURNNO

La fila 22 de `evidence/CHAT68_MATRIX_20261203.md` fija como pregunta «¿Qué roles tiene TURNNO?» y espera cuatro roles definidos. El runner `evidence/TESTER-Chat68-cases22-39-45-50-56-fix29-20261205.mjs` sobrescribe la frase con «Dame los roles definidos en TURNNO» antes del envío. En la fuente exacta de fix29, `TryResolveRoleCatalogQuestion` reconoce el formato canónico `roles tiene <aplicación>`; la suite local contiene esa aserción y pasó. El texto alternativo no coincide con ese resolver y no es la pregunta de la matriz. El HTTP 200 / Foundry=1 / aclaración de QA, por sí solo, no demuestra una regresión para el texto canónico.

**Conclusión:** no hay causa de producto demostrada en la consulta aprobada; hay una divergencia entre matriz y consulta del runner. Acción: retestar con la frase canónica; conservar el FAIL actual hasta ese cotejo.

## Caso39 — catálogo global de compañías

La matriz y el JSON de QA usan la consulta «Tráeme todas las compañías». QA vio cinco referencias, `COMPANY`, Foundry=0, incluida la referencia sintética. El artefacto persiste sólo HMAC para los demás pares y el resultado booleano `expectedCompanyPairsExact=false`; no conserva los valores cotejados.

El checker del runner construye `combined` sólo con `answer`, `displayLabel` e `insertionText` y busca allí códigos/nombres. No inspecciona el campo estructurado de código de cada referencia. La presentación API no añade códigos a `displayLabel` cuando la consulta no solicita códigos; los códigos pueden seguir en metadata estructurada. Con la evidencia saneada actual no se puede distinguir una asociación API incorrecta de una discrepancia del matcher.

**Conclusión:** causa no atribuible aún. Acción mínima para Tester: cotejar en memoria cada `entityCode` contra el `displayLabel` esperado por registro; persistir sólo conteo, `allCodeNamePairsMatch` y banderas por criterio, sin nombres/códigos reales en evidencia adicional. No cambiar expected ni producto antes de esa comparación.

## Caso50 — aplicaciones de USER04 tras selección

El runner registra `selectedUser04InDraft=true`; la secuencia busca al usuario sintético, selecciona la referencia, genera «¿En qué aplicaciones está habilitado [referencia USER seleccionada]?» e inserta la referencia de la caja antes de enviar. La caja no se transmite como filtro oculto; el borrador sí lleva el identificador seleccionado.

En el controller fix29, `TryResolveCurrentContextQuestion` sólo resuelve esta relación para la frase deíctica «… este usuario» y exige contexto de conversación `APPLICATION_USER/RIGHT_TO_LEFT`. La selección de la caja no crea ese contexto. `TryResolveUserApplicationsQuestion` acepta formas como «¿Qué aplicaciones tiene [usuario]?» pero no el marco «¿En qué aplicaciones está habilitado [email]?» usado por el runner. El parser de relaciones común excluye spans de email de las menciones de entidades, por lo que ese texto tampoco aporta una mención USER. La resolución queda nula y se llama al clasificador; coincide con el observado Foundry=1/aclaración.

**Conclusión:** defecto confirmado en el reconocimiento determinista de una formulación válida de aplicación→usuario en el flujo de selección. El filtro no se perdió en Angular: aparece en el borrador. No se implementó una corrección en este diagnóstico; requiere regresión focal para la frase con identificador USER explícito y el mismo resultado Q023-08, sin usar estado implícito de cajas.

## Caso56 — expected de pantalla sintética

El baseline read-only `evidence/DEV-T073-fix29-fixture-baseline-20261205.md` registra Verify PASS en `MarVirtualDb_Dev` como `marvirtual_dev` y un resultado para Carlos sintético: una pantalla efectiva en REVANNCHA. La definición segura de fixture (`tests/fixtures/Chat68.SharedDev.sql`) establece código `SPEC006CHAT68QA_SCREEN` y título `SPEC006CHAT68QA Screen ` + código de aplicación. Para REVANNCHA, el expected visible exacto es:

- **Código:** `SPEC006CHAT68QA_SCREEN`
- **Título/label:** `SPEC006CHAT68QA Screen REVANNCHA`

La referencia de QA fix29 contiene ese título en `syntheticLabel`/`syntheticInsertion`; su campo persistido llamado `screenCode` contiene el label, no el código de catálogo. El checker que buscó el token literal del código dentro del texto visible puede dar falso negativo porque el título no contiene `_SCREEN`. La fixture/VERIFY y el registro QA coinciden con el título esperado; el matcher debe comparar ambos campos con su significado correcto.

No se consultó ni se modificó SQL en este diagnóstico; se reutilizaron la lectura Verify aprobada y el contrato/valores sintéticos de fixture ya documentados.

## Evidencia base

- Candidata: fix29 SHA `64EBC61874CAE53812886443CDE352176C87E31D4DD65EB3B505D5CB5F253FC7`.
- JSON Tester casos22/39/45/50/56: SHA-256 `71D54DE51EC913F9608348DB6EA7C7E75689A0FD0A6F662F56C0021F43E86241`.
- Baseline DEV read-only de fixture/casos22/39/50/56: SHA-256 `63FBB50DF1F7BA8E6C446F21DED044535A1A0D2BD47DBA838AC8CEE247F46EB4`.
- Runner Tester examinado: SHA-256 `B0D32D6BB0DBBA2E88A339F86C554FB45B0FDB7E4D721B2D50B5C5E8E85933A6`.
- `QA_PASSED=NO`; casos22 y39 conservan FAIL hasta recotejo, caso50 conserva FAIL hasta corrección y QA, caso56 conserva PARTIAL hasta comparación exacta en Angular.
