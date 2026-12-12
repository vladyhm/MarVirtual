# Matriz de revisión del chat Faro — entradas 01–68

**Fecha/zona:** 2026-12-03 · America/Mexico_City. **SPEC:** 006 · L3.
**Estado global de revisión:** PARTIAL; no equivale a QA ni habilita cierre.

**Actualización DEV-006-037:** 0 PASS / 46 PARTIAL / 22 BLOCKED global; capa A 25 PASS / 22 PARTIAL / 21 BLOCKED; capa B 2 PASS / 36 PARTIAL / 30 BLOCKED; capa C 0 PASS / 0 PARTIAL / 68 BLOCKED. A 45/45 LocalDB cubre las entradas 03, 14 y 65 con datos sintéticos. La API T042 está desplegada y Swagger verificado; sigue pendiente el recorrido integrado de Tester con identidad QA y fixture/reset sintéticos, por lo que no se promueven estados C.

## Ejecución y ambiente

- **API DEV activa:** T042, tar SHA-256 `22E06AB878C618D7227B20DA46AE3E2815A278373052BAA3CEE9EE3F949CC640`; image manifest `sha256:a8150bc64e05ec94da92706af7c1c38d52a443c17b5682dd8f728581f86832df`; Swagger HTTP 200 verificado por Development. r6 queda como versión anterior.
- **Fuente local postr6:** `D:\Proyectos\API_dev`; `RagMarVirtualController.cs` SHA-256 `8B5D1FB23093CE2B37DA1BF1FB81CE00FCBFEC490A2A788A4F27FE837CB5853B`. No pertenece al r6 activo.
- **Paquete T042 desplegado:** `SPEC006-T042-20261203-r1.tar.gz`, SHA-256 `22E06AB878C618D7227B20DA46AE3E2815A278373052BAA3CEE9EE3F949CC640`, 145 entradas y 0 rutas prohibidas. `Preparar`/`Enviar` completados; evidencia `DEV-T042-deploy-20261203.txt`.
- **Candidato Angular exacto de Tester:** `spec006-angular-20261202-224130`; manifest SHA-256 `604DC4E6A5E423BE0A7CE7F416BF63C4AE6BE5996F3ECA1C9CD53C286459A50C`; URL `http://127.0.0.1:4306/administracion-accesos`; Edge `158.0.4370.45`, perfil aislado, fuentes Google bloqueadas.
- **Cuenta/rol B:** respuestas sintéticas del harness Angular; sin sesión Google, navegador del PO ni catálogo real. **Cuenta/rol A:** operador Faro sintético `faro-test-operator` / `operator@example.test`, con rol admin sintético creado sólo en LocalDB efímera. Reinicio: la suite crea `FaroSpec005_<guid>` y la elimina al finalizar.
- **Comandos reproducibles A:** `dotnet run --no-build --no-restore --project 'D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj' -- --spec005-local 'D:\Proyectos\API_dev'` y `dotnet run --no-build --no-restore --project 'D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj' -- --filter SPEC006`.
- **Comando B (Tester):** `pwsh -NoProfile -File 'D:\Proyectos\MarVirtualPlatform\specs\006-portapapeles-visual-chat\tests\Invoke-Spec006ClipboardSuite.ps1' -Mode All -CandidatePath 'D:\Proyectos\MarVirtualPlatform\handoffs\006-portapapeles-visual-chat\evidence\suite-All-20261202-224130\candidate.json'`.
- **Dependencia C:** BLOCKED. El frontend/proxy está disponible, pero falta identidad QA autorizada y fixture sintético reiniciable; no se ejecutó preflight SQL autenticado ni flujo integrado. No se consultaron datos personales reales ni SQL DEV. Responsable: administrador/proveedor QA y proveedor de datos; falta habilitar identidad de prueba y reset.
- **Paso común por entrada:** iniciar la suite indicada por capa, reiniciar fixture, ejecutar la pregunta exacta en una conversación independiente salvo que la fila indique contexto previo, comparar contenido/relación/filtros con datos sintéticos y guardar respuesta saneada. Las filas con contexto requieren ejecutar primero la consulta indicada en la columna Contexto.
- Los resultados son del candidato de fuente/manifiesto declarado arriba; ninguna evidencia de otra corrida se usa para afirmar PASS del candidato. A significa resolver/proyección LocalDB sintética; B significa chat Angular de respuestas controladas; C significa Angular→Mantarraya→SQL QA. PASS de una capa no suple las otras.

## Entradas 01–68

`PARTIAL` indica que hay cobertura sintética relacionada, pero falta ejecutar y comparar el caso exacto y/o C. `BLOCKED` indica que no hay evidencia suficiente del caso exacto en ninguna capa; se mantiene el bloqueo de C además. Las trazas A relacionadas se refieren a `evidence/T041-final-LocalDB-r2.txt` (41/41), `T041-final-r2-SPEC006.txt` (23/23), `T041-final-r2-SPEC005.txt` (43/43) y `T041-final-r2-SPEC004.txt` (7/7). Se conservan logs iniciales/reintentos con sus fallos. B refiere `evidence/retest-All-20261202-224236/All-evidence.json` (22/22).

| ID | Pregunta exacta | Contexto / fixture y esperado | Observado en candidato / estado | Capas / evidencia |
|---:|---|---|---|---|
| 01 | Busca al usuario vladyhm. | Cadena sintética `vladyhm`; match exacto o aclaración de homónimos sin mezclar cuentas. | No se ejecutó exacta; hay cobertura de identidad/homónimos indirecta. PARTIAL. | A parcial; B parcial; C BLOCKED. T005-28/31, B All. |
| 02 | Busca el usuario vladyhm. | Igual a 01, conservar la variante gramatical. | No se ejecutó exacta. PARTIAL. | A parcial; B parcial; C BLOCKED. T005-28/31. |
| 03 | Busca al usuario de Carlos Delgado. | Fixture sintético de nombre; resolver usuario o pedir desambiguación. | DEV-006-036/LocalDB devuelve la cuenta sintética `Carlos Santiago Delgado` en HINEBA aunque los tokens no son contiguos. A PASS; global PARTIAL porque T042 no está en r6 y C sigue pendiente. | A pregunta→SP→resultado PASS; B sin caso; C BLOCKED. |
| 04 | Delgado. | Preceder por 03; acotar/desambiguar la búsqueda pendiente. | No se ejecutó seguimiento. BLOCKED. | A/B sin caso exacto; C BLOCKED. |
| 05 | ¿Qué pantallas tiene Revancha? | Alias de aplicación REVANNCHA; listar sólo pantallas de esa aplicación. | No se ejecutó exacta con datos; T038 no cubre contenido relacional de este alias. BLOCKED. | A/B sin caso exacto; C BLOCKED. |
| 06 | ¿Qué pantallas tiene REVANNCHA? | Aplicación sintética REVANNCHA; listar sus pantallas activas. | No se ejecutó exacta. BLOCKED. | A/B sin caso exacto; C BLOCKED. |
| 07 | Muéstrame las pantallas de ELFARO. | Aplicación ELFARO; devolver catálogo de pantallas, no pantallas visibles por usuario. | No se ejecutó exacta. BLOCKED. | A/B sin caso exacto; C BLOCKED. |
| 08 | Muéstrame las pantallas de EL FARO a las cuales tiene acceso. | Sin usuario; pedir únicamente usuario/correo y conservar consulta pendiente. | No se ejecutó exacta en este candidato. BLOCKED. | A/B sin caso exacto; C BLOCKED. |
| 09 | ¿Qué aplicaciones tiene acceso vladyhm? | Usuario sintético exacto; listar membresías, resolver homónimo si existe. | Cobertura de selección de cuenta, no esta pregunta exacta. PARTIAL. | A parcial T005-09/31; B parcial; C BLOCKED. |
| 10 | ¿A qué aplicaciones tiene acceso vladyhm? | Igual a 09 con variante de orden; comparar sólo la cuenta elegida. | Cobertura indirecta, pregunta exacta pendiente. PARTIAL. | A parcial T005-09/31; B parcial; C BLOCKED. |
| 11 | Del usuario vladyhm@gmail.com, ¿qué roles tiene? | Usuario de correo exacto; roles asignados agrupados por aplicación, no catálogo general. | Resolver por correo cubierto; contenido de esta cuenta no ejecutado en el candidato. PARTIAL. | A parcial T040/23; B parcial; C BLOCKED. |
| 12 | Del usuario vladyhm@gmail.com, ¿qué roles tiene en la aplicación EL FARO? | Mismo usuario, filtro ELFARO; no incluir TURNNO u otras apps. | Alias y filtro probados sintéticamente con otra cuenta; caso exacto pendiente. PARTIAL. | A parcial T005-34/T040; B parcial; C BLOCKED. |
| 13 | El usuario vladyhm@gmail.com, ¿qué roles tiene en la aplicación EL FARO? | Igual a 12; conservar formulación prefijada y filtro. | Resolver equivalente cubierto, pregunta exacta no ejecutada. PARTIAL. | A parcial T005-34/T040; B parcial; C BLOCKED. |
| 14 | ¿Qué roles tiene vladyhm@gmail.com en REVANNCHA? | Correo exacto y aplicación explícita REVANNCHA; excluir otras apps. | DEV-006-036/LocalDB devuelve el rol sintético esperado para el correo exacto sólo en REVANNCHA. A PASS; global PARTIAL porque T042 no está en r6 y C sigue pendiente. | A pregunta→SP→resultado PASS; B parcial; C BLOCKED. |
| 15 | ¿Qué rol tiene vladyhm@gmail.com en TURNNO? | Correo exacto y aplicación TURNNO; cero o roles sólo de TURNNO. | Resolver/filtrar sintético; fixture exacto pendiente. PARTIAL. | A parcial T040/23; B parcial; C BLOCKED. |
| 16 | Dame la descripción del ROL User. | Catálogo; distinguir roles homónimos por aplicación/ID y descripción correcta. | La descripción se probó filtrada por ELFARO, no la pregunta abierta/homónimos. PARTIAL. | A parcial LocalDB contacto/rol; B parcial; C BLOCKED. |
| 17 | Dame la descripción del ROL User en EL FARO. | Filtrar rol User de ELFARO y devolver campo Description. | Caso sintético equivalente ejecutado en LocalDB; presentación exacta no cotejada en B/C. PARTIAL. | A PASS funcional; B/C pendiente. `T038-T040-followup-fix-localdb.txt`. |
| 18 | Tráeme todos los usuarios de HINEBA. | HINEBA como aplicación; listar sólo usuarios habilitados, sin respuesta de aplicaciones. | La suite revisa seguimiento general y filtros, no ejecutó catálogo exacto HINEBA. PARTIAL. | A parcial T038/T005-12; B parcial; C BLOCKED. |
| 19 | Dame las aplicaciones de HINEBA. | HINEBA es compañía GeneralCompanies; listar aplicaciones habilitadas para esa compañía, no tratarla como app. | Filtro company→app en T038 no validó filas reales por nombre HINEBA. PARTIAL. | A parcial T038/T005-12; B parcial; C BLOCKED. |
| 20 | Dime los roles disponibles para HINEBA. | Aclarar/interpretar HINEBA como aplicación según catálogo; devolver roles definidos, no asignaciones de usuarios. | Sin caso exacto ni fixture de roles de HINEBA. BLOCKED. | A/B sin caso exacto; C BLOCKED. |
| 21 | Los roles de la aplicación TURNNO. | Aplicación TURNNO; listar catálogo de roles, con aplicación visible. | Se probó rol por descripción y agrupación multi-app, no pregunta exacta. PARTIAL. | A parcial T038/T040; B parcial; C BLOCKED. |
| 22 | ¿Qué roles tiene TURNNO? | Desambiguar roles definidos de TURNNO según resolver acordado, sin confundir asignaciones. | No se ejecutó literal ni fixture TURNNO de contenido. BLOCKED. | A/B sin caso exacto; C BLOCKED. |
| 23 | Los roles de ConsultaCatalogo. | Pantalla ConsultaCatalogo; listar roles que conceden acceso a esa pantalla. | Sin ejecución exacta del vínculo screen→role. BLOCKED. | A/B sin caso exacto; C BLOCKED. |
| 24 | ¿Qué roles dan acceso a ConsultaCatálogo en HINEBA? | Pantalla y aplicación explícitas; sólo los roles de esa pantalla en HINEBA. | El filtro explícito se revisó de forma sintética, pero el vínculo nombrado no. PARTIAL. | A parcial; B parcial; C BLOCKED. |
| 25 | Dame el teléfono de vladyhm@gmail.com. | Correo sintético único con teléfono; devolver sólo teléfono. | LocalDB validó petición de teléfono, homónimo y dato de cuenta sintética distinta. PARTIAL. | A PASS equivalente; B/C pendiente. `T038-T040-followup-fix-localdb.txt`. |
| 26 | Dame el email de vladyhm@gmail.com. | Correo explícito; devolver sólo correo, sin otros datos de usuario. | LocalDB validó email exacto con usuario sintético distinto. PARTIAL. | A PASS equivalente; B/C pendiente. `T038-T040-followup-fix-localdb.txt`. |
| 27 | Dame las compañías. | Listado genérico de compañías, entidad COMPANY y sin filtros ocultos. | Resolver determinista genérico incluido en suite; no se ejecutó consulta integrada. PARTIAL. | A PASS parser; B parcial; C BLOCKED. SPEC006 23/23; B All 22/22. |
| 28 | Dame las aplicaciones. | Listado de aplicaciones; no interpretar como compañías. | Resolver genérico/dirección probado; contenido C pendiente. PARTIAL. | A PASS parser; B parcial; C BLOCKED. SPEC006 23/23. |
| 29 | Dame las pantallas. | Listado genérico SCREEN del catálogo activo. | Resolver genérico/dirección probado; contenido C pendiente. PARTIAL. | A PASS parser; B parcial; C BLOCKED. SPEC006 23/23. |
| 30 | Dame los roles. | Catálogo de roles, no roles asignados a un usuario. | Parser genérico ROLE_DESCRIPTION probado; sin consulta C. PARTIAL. | A PASS parser; B parcial; C BLOCKED. SPEC006 23/23. |
| 31 | Dame los usuarios. | Listado genérico USER y alcance permitido; sin asumir filtros. | Resolver genérico/dirección probado; contenido C pendiente. PARTIAL. | A PASS parser; B parcial; C BLOCKED. SPEC006 23/23. |
| 32 | Dame los dispositivos. | Listado de dispositivos sin tokens/IDs sensibles ni afirmar sesiones activas. | Resolver genérico/dirección y no exposición sensible con datos sintéticos; consulta C pendiente. PARTIAL. | A PASS parser/proyección; B parcial; C BLOCKED. SPEC006 23/23. |
| 33 | Dame las aplicaciones que tenemos. | Listado de aplicaciones disponibles, no selección automática de caja. | Parser probado con variante “dame todas las aplicaciones que tenemos”; interacción caja cubierta en B, contenido remoto pendiente. PARTIAL. | A PASS equivalente; B PASS interacción común; C BLOCKED. SPEC006 23/23; B All. |
| 34 | ¿Qué usuarios tiene el rol FARO_ADMIN-ELFARO? | Etiqueta ROL-APLICACION; separar rol FARO_ADMIN y app ELFARO. | Separación estructurada probada con etiqueta equivalente; filas exactas no consultadas. PARTIAL. | A PASS parser; B parcial; C BLOCKED. SPEC006 23/23. |
| 35 | ¿Qué usuarios tienen el rol FARO_ADMIN de HINEBA? | Filtro HINEBA prevalece; verificar cero si no existe asignación y no mezclar ELFARO. | El intent conserva rol y aplicación; ausencia real de asociación no fue consultada en QA. PARTIAL. | A PASS parser/proyección sintética; B parcial; C BLOCKED. SPEC006 23/23. |
| 36 | Dame los roles de vladyhm@gmail.com. | Correo exacto; agrupación por cada aplicación del fixture. | Variante por email resuelta; LocalDB verificó agrupación con cuentas y roles sintéticos. PARTIAL. | A PASS resolver/proyección; B parcial; C BLOCKED. SPEC006/LocalDB. |
| 37 | Roles de vladyhm@gmail.com. | Igual a 36; variante sin verbo, correo exacto. | Parser probado con esta variante; contenido por app usa fixture sintético. PARTIAL. | A PASS resolver; B parcial; C BLOCKED. SPEC006 23/23. |
| 38 | Dime los roles de vladyhm@gmail.com. | Igual a 36; variante “dime”. | Parser probado con esta variante; contenido por app usa fixture sintético. PARTIAL. | A PASS resolver; B parcial; C BLOCKED. SPEC006 23/23. |
| 39 | Tráeme todas las compañías. | Todas las compañías autorizadas; relación COMPANY_APPLICATION y filtros del operador. | El resolver admite “todas”; no hubo llamada exacta ni C. PARTIAL. | A parcial T038; B parcial; C BLOCKED. |
| 40 | ¿Qué aplicaciones están habilitadas para esta compañía? | Requiere contexto previo de compañía; listar sólo sus aplicaciones habilitadas. | No se probó token “esta compañía” con contexto. BLOCKED. | A/B sin caso exacto; C BLOCKED. |
| 41 | ¿En qué compañías está habilitada esta aplicación? | Requiere contexto previo de aplicación; listar sólo compañías vinculadas. | No se probó token “esta aplicación” con contexto. BLOCKED. | A/B sin caso exacto; C BLOCKED. |
| 42 | ¿Qué pantallas tiene HINEBA? | HINEBA como aplicación; listar sus pantallas activas. Fixture ofrece mínimo `SPEC006CHAT68QA_SCREEN` / `SPEC006CHAT68QA Screen HINEBA` / `/spec006chat68qa/hineba`; el conjunto completo esperado se coteja contra el SP autorizado en la misma candidata. | Expected sintético Coordinator alineado; ejecución Tester y comparación completa aún pendientes. Se conserva PARTIAL hasta cotejo exacto. | A/B sin caso exacto; C BLOCKED; fixture `Chat68.SharedDev.sql`. |
| 43 | ¿A qué aplicación pertenece esta pantalla? | Preceder por pregunta/selección de pantalla; devolver app asociada a esa pantalla. | No se probó referencia contextual de pantalla. BLOCKED. | A/B sin caso exacto; C BLOCKED. |
| 44 | ¿Qué roles conceden acceso a esta pantalla? | Preceder por pantalla concreta; roles de esa pantalla, sin mezclar apps. | No se probó referencia contextual screen→role. BLOCKED. | A/B sin caso exacto; C BLOCKED. |
| 45 | ¿Qué roles tiene la pantalla Accesos a sistemas? | Pantalla exacta; roles que habilitan la pantalla. | No se ejecutó catálogo relacional exacto. BLOCKED. | A/B sin caso exacto; C BLOCKED. |
| 46 | ¿Qué pantallas concede este rol en esta aplicación? | Preceder por rol y app; respetar ambos filtros. | No se probó contexto doble rol/app. BLOCKED. | A/B sin caso exacto; C BLOCKED. |
| 47 | ¿A qué pantallas tiene acceso el rol ADMIN · Descripción: Administrador TURNNO? | Resolver rol compuesto por ID/etiqueta estructurada y aplicación TURNNO. | Proyección de etiqueta ROL-APLICACION y homónimos cubierta; pregunta relacional literal no. PARTIAL. | A parcial T038/T040; B parcial; C BLOCKED. |
| 48 | ¿Qué usuarios tienen este rol en esta aplicación? | Preceder por rol+app; devolver sólo usuarios asociados dentro de esa aplicación. | Filtro de rol y aplicación probado sin token contextual “este”. BLOCKED para secuencia. | A parcial T039; B sin secuencia; C BLOCKED. |
| 49 | ¿Qué usuarios están habilitados en esta aplicación? | Preceder por aplicación o aclarar; sólo membresías habilitadas. | No se probó contexto + estado activo exactos. BLOCKED. | A/B sin caso exacto; C BLOCKED. |
| 50 | ¿En qué aplicaciones está habilitado este usuario? | Preceder por usuario seleccionado; listar membresías activas de ese usuario. | Email exacto y homónimos tienen pruebas relacionadas; esta secuencia no. PARTIAL. | A parcial T005-09/31; B parcial; C BLOCKED. |
| 51 | ¿Qué dispositivos tiene registrados este usuario? | Preceder por usuario; listar registros sin token/ID sensible. | Relación USER_DEVICE bidireccional/proyección sin secretos comprobada, pero no texto contextual. PARTIAL. | A PASS relación/proyección; B parcial; C BLOCKED. SPEC006/LocalDB. |
| 52 | ¿A qué usuario corresponde este registro de dispositivo? | Preceder por dispositivo; devolver cuenta asociada sin secretos. | Dirección USER_DEVICE revisada sintéticamente, no seguimiento exacto. PARTIAL. | A PASS relación; B parcial; C BLOCKED. SPEC006/LocalDB. |
| 53 | Busca al usuario Vladimir. | Nombre sintético `Vladimir`; selección/desambiguación sin mezclar cuentas. | No se ejecutó literal con fixture propio. BLOCKED. | A/B sin caso exacto; C BLOCKED. |
| 54 | Busca a Vladimir. | Conservar variante de artículo y mismo comportamiento que 53. | No se ejecutó literal. BLOCKED. | A/B sin caso exacto; C BLOCKED. |
| 55 | ¿Qué roles tiene Homonimo en HINEBA? | Usar los dos usuarios sintéticos `Spec006 Chat68 Homonimo` en HINEBA. Expected: aclaración con USER01 (`qa.chat68.01@example.test`) y USER02 (`qa.chat68.02@example.test`) seleccionables; elección no envía; ficha/inserción USER contienen solo el correo (Q-011). | TEST-006-047 fix08: FAIL (3 HTTP503, 0 refs). TEST-006-049 fix09: PASS focal para aclaración, dos refs y ambos clicks sin nueva solicitud; JSON `syntheticInsertion` muestra username code, mientras Q-011 exige correo-only. Dictamen global se conserva pendiente de comprobación Tester del texto literal insertado. | A/B sin secuencia; C fix08 FAIL; fix09 parcial pendiente de correo-only. Fixture `Chat68.SharedDev.sql`; Q-011. |
| 56 | ¿Qué pantallas puede ver Carlos Delgado en REVANNCHA? | Usuario + aplicación; pantallas efectivas únicas de la cuenta elegida. | No se probó fixture ni deduplicación exacta para esta consulta. BLOCKED. | A/B sin caso exacto; C BLOCKED. |
| 57 | ¿Qué usuarios están habilitados en SPEC005PQA_APP_A? | Aplicación sintética existente en fixture; listar sólo sus usuarios habilitados. | Fixture incluye SPEC005PQA_APP_A y membership/homónimos, pero pregunta exacta no se corrió. PARTIAL. | A parcial T005-28/31; B parcial; C BLOCKED. |
| 58 | Roles. | Preceder por una consulta que establezca usuario/app; continuar conservando ambos filtros. Sin contexto debe listar catálogo o pedir aclaración conforme al acuerdo vigente. | Follow-up `Roles` con APPLICATION_USER y contexto vencido pide nueva selección; el catálogo sin contexto mantiene ROLE_DESCRIPTION. Tester/Developer LocalDB T041 PASS A; B/C/casos de otras relaciones pendientes. PARTIAL. | A PASS T038 follow-up; B parcial; C BLOCKED. LocalDB + SPEC006. |
| 59 | Aplicaciones. | Preceder por COMPANY_APPLICATION o usuario; preservar relación/filtro del contexto correcto. | Seguimiento APPLICATION_USER y catálogo sin contexto pasan; otras relaciones no exactas. PARTIAL. | A PASS caso cubierto; B parcial; C BLOCKED. LocalDB. |
| 60 | Dispositivos. | Preceder por usuario; conservar usuario y consultar registros, sin secretos. | Seguimiento USER_DEVICE con usuario sintético pasa; otros contextos no. PARTIAL. | A PASS seguimiento; B parcial; C BLOCKED. LocalDB. |
| 61 | Todas. | Preceder por una aclaración/relación filtrada; devolver todas sólo dentro de relación, filtros y autorización vigentes. Sin contexto no heredar selección ajena. | T041: “Todas” conserva relación/filtros y no llama Foundry; sin contexto aclara. Tester/Developer LocalDB PASS A; B/C integrados siguen pendientes. PARTIAL. | A PASS T041 sintético; B/C integrados pendientes. |
| 62 | HINEBA. | Preceder por aclaración de empresa/app; resolver sólo la entidad solicitada y conservar filtros restantes. | No se ejecutó seguimiento contextual literal con contexto sintético. BLOCKED. | A/B sin caso exacto; C BLOCKED. |
| 63 | `qa.chat68.01@example.test.` (respuesta a la aclaración sintética del caso55). | Preceder por homónimos `Spec006 Chat68 Homonimo` en HINEBA; seleccionar USER01 exacto y verificar que su valor de inserción sea solo correo según Q-011 (`SPEC006CHAT68QA_USER01`, `qa.chat68.01@example.test`) y reanudar solo la consulta pendiente para esa identidad. USER02 (`SPEC006CHAT68QA_USER02`, `qa.chat68.02@example.test`) queda como alternativa distinta. | Expected Coordinator alineado al fixture; caso55 fix09 tiene subresultado focal PASS pero falta cotejo del valor correo-only; secuencia caso63 se difiere hasta confirmarlo. Se sustituye el correo personal histórico por identidades sintéticas, sin cambiar alcance. | A parcial T005-09/34; B parcial; C BLOCKED; fixture `Chat68.SharedDev.sql`. |
| 64 | El nombre de usuario completo de una opción. | Preceder por la misma aclaración sintética de caso55; escoger `SPEC006CHAT68QA_USER02` (USER02, `qa.chat68.02@example.test`) y continuar solo con esa cuenta, sin enviar al seleccionarla. | Expected Coordinator alineado al fixture; falta secuencia; BLOCKED por caso55. | A/B parcial; C BLOCKED; fixture `Chat68.SharedDev.sql`. |
| 65 | Tráeme los usuarios de HINEBA. | Listar sólo usuarios activos con membresía HINEBA; excluir roles y pantallas a petición del PO. | T044 muestra 15; DB DEV confirma 15. PARTIAL porque la evidencia no guardó las filas para comparar cada nombre. | Cotejo Tester TEST-006-028; `evidence/TESTER-Chat68-content-review-20261203.md`. |
| 66 | ¿Qué accesos tiene Ana? | Auditoría de retiro: confirmar ausencia de opción/intención/código exclusivo legado; si aplica Explorer vigente, validar ahí. | Búsqueda estática de fuente actual no halló intención/flujo legado; ejecución del Explorer equivalente no realizada. PARTIAL. | A estático PASS; B/C pendiente. Evidencia `retired-flow-source-audit-20261202.txt`. |
| 67 | ¿Qué accesos tiene el usuario Ana en HINEBA? | Auditoría de retiro; no volver a agregar diagnóstico dedicado; sólo Explorador vigente con fixtures sintéticos. | Búsqueda estática no halló flujo dedicado; equivalente actual no ejecutado. PARTIAL. | A estático PASS; B/C pendiente. Evidencia de auditoría. |
| 68 | ¿Por qué Ana no ve Inventario? | Auditoría de retiro; no inferir causa de visibilidad ni restaurar diagnóstico legado. | Búsqueda estática no halló flujo dedicado; equivalente vigente no ejecutado. PARTIAL. | A estático PASS; B/C pendiente. Evidencia de auditoría. |

## Resultado

Las 68 entradas están trazadas y conservan sus textos/variantes. Ninguna se declara integrada PASS: la C está bloqueada para todas por falta de acceso/identidad/fixture QA. El retest Tester B PASS (22/22) demuestra el recorrido Angular controlado, no el contenido de las 68 preguntas. La capa A reejecutada acredita los resolvers, proyecciones y seguimientos nombrados, no sustituye la suite exacta de cada renglón. La tabla identifica los casos que siguen BLOCKED/PARTIAL, y mantiene las entradas 66–68 como comprobación de retiro sin reintroducir funciones.


### Totales por estado y capa

| Vista | PASS | PARTIAL | BLOCKED | Nota |
|---|---:|---:|---:|---|
| Estado global por entrada (68) | 0 | 44 | 24 | No se ejecutaron todas las preguntas exactas en flujo integrado. |
| Capa A por entrada | 22 | 23 | 23 | PASS/PARTIAL son cobertura de resolver/proyección sintética indicada en cada fila; no implican QA integrada. |
| Capa B por entrada | 2 | 36 | 30 | PASS/PARTIAL se refiere a interacción Angular aplicable del harness; no al resultado conversacional exacto. La suite independiente completa conserva Preflight 3/3 y All 22/22 PASS. |
| Capa C por entrada | 0 | 0 | 68 | Integración Angular→Mantarraya→SQL QA bloqueada por el túnel/cuenta/fixture. |

Los estados por capa se derivan de las marcas explícitas A/B/C de cada fila y preservan su alcance sintético; el PASS de una capa nunca promueve el estado global de la entrada.



### Corrección de evidencia del build y estado por capa — Coordinator

El renglón 61 tiene cobertura A sintética PASS según TEST-006-016 y las 41 pruebas LocalDB; su estado global permanece PARTIAL y C BLOCKED. La tabla de capas (A 22/23/23) incluye esta corrección. El build final recapturado para `Mantarraya.Auth.Api.Tests.csproj` está en `evidence/DEV-T041-r2-build.txt`: compilación correcta, 6 avisos y 0 errores. Este log sustituye la referencia anterior como evidencia de build; los reportes históricos de Development se conservan sin edición. El paquete r6 tiene 145 entradas y cero rutas prohibidas; el SHA es el identificador de integridad, sin declarar byte-count ambiguo.

### Retest por capas y preflight DEV — TEST-006-017

**Fecha/zona:** 2026-12-02 · America/Mexico_City. Evidencia y comandos completos en `handoffs/006-portapapeles-visual-chat/TEST_REPORT.md`, TEST-006-017; visual diff y preflight en `evidence/TESTER-Chat68-visual-diff-20261202.md`.

| Capa/casos de Chat68 | Ejecución propia Tester | Lectura por entrada y límite |
|---|---|---|
| A — intents genéricos, entradas 27–32 | `--filter SPEC006`, 23/23 PASS; log `TESTER-Chat68-SPEC006-20261203.txt`. | Las seis frases «dame las compañías/aplicaciones/pantallas/roles/usuarios/dispositivos» resuelven relación/dirección y sin filtros ocultos a nivel intent. No ejecutan consulta a catálogo DEV ni validan resultado real; global PARTIAL. |
| A — filtros/roles, entradas 18–19, 34–38 | `--filter SPEC006`, 23/23 PASS; LocalDB `--spec005-local`, 41/41 PASS. | Filtro específico no se confunde con el listado genérico; rol y aplicación se mantienen en el resolver; patrones “dame/roles/dime los roles de <email>” reconocen correo exacto. Los registros y algunas proyecciones usan identidades/app sintéticas distintas a las preguntas reales; global PARTIAL. No inferir que HINEBA tenga FARO_ADMIN en datos DEV. |
| A — seguimientos, entradas 58/61 | `--spec005-local`, 41/41 PASS; logs `TESTER-Chat68-LocalDB-20261203.txt` y `TESTER-Chat68-SPEC006-20261203.txt`. | “Roles” contextual no cae al resolver global; “Todas” conserva filtros vigentes, aclara sin relación y pide nueva selección al expirar contexto. C y las secuencias completas en Angular siguen pendientes; global PARTIAL. |
| B — recorrido del chat sintético | `-Mode Preflight`: 3/3 PASS; `-Mode All`: 22/22 PASS; manifest `604DC4E6A5E423BE0A7CE7F416BF63C4AE6BE5996F3ECA1C9CD53C286459A50C`. | Reconfirma las seis cajas, selección/reemplazo, homónimos, inserción conservando borrador sin enviar y limpieza al salir/recargar/logout. Es harness de respuestas controladas, no ejecuta cada texto exacto de Chat68 ni consulta API. Los conteos B de la tabla (2/36/30) no cambian. |
| Visual CT-006-23 | Tester comparó Candidate All 22 con Figma 1:40 / badge 25:1096 y plantilla PreClinic Q-003. | FAIL: padding template 4×7.2 px; computed candidate 3.675×6.825 px. Fondo, texto, tamaño, peso y radio coinciden. Inter CSS declarada pero render Arial cuando Google está bloqueado; no hay archivo Inter local en assets revisados, por lo que el render tipográfico queda PARTIAL. Ver `evidence/TESTER-Chat68-visual-diff-20261202.md` y capturas/computed del retest. |
| C — integración DEV | TCP loopback desde ambiente Tester: 4200, 15009 y 11433 cerrados; no autenticación ni conexión SQL. | C=68 BLOCKED. Responsable: admin/proveedor QA para listener/identidad/fixture; Development para candidato/imagen tras SHA exacto aprobado. Requisitos mínimos y límites en evidencia visual diff. |

**Conteos globales de las 68 preguntas:** 0 PASS / 44 PARTIAL / 24 BLOCKED; sin cambios porque ninguna capa sintética sustituye el flujo conversacional integrado de cada texto. **Conteos por capa:** A 22/23/23; B 2/36/30; C 0/0/68. No se cierra el SPEC ni se promueve `READY_FOR_QA`.

### Actualización retest CT-006-23 — TEST-006-018 (Coordinator)

Fecha/zona: 2026-12-02 · America/Mexico_City. El retest independiente usó el candidato Angular `spec006-angular-20261202-234318`, manifest SHA-256 `DA67FAADCB517C621A80912B3F7A64E4F027FE70745CCA5652F383985ED9CD1A`. Preflight 3/3 y All 22/22 PASS en harness sintético. El padding 4px 7.2px y vertical-align middle ahora coinciden con PreClinic/Q-003; el FAIL inicial de TEST-006-017 se conserva como historial. CT-23 actual PARTIAL por fuente Inter no disponible offline (CDP renderizó Arial) y cotejo de estados/foco incompleto. Chat68 conserva los totales 0 PASS / 44 PARTIAL / 24 BLOCKED; capas A 22/23/23, B 2/36/30, C 0/0/68. La evidencia sintética no se promociona a resultado integrado.

| Capa/casos | Retest vigente | Estado/alcance |
|---|---|---|
| A — API sintética | LocalDB 41/41; filtro SPEC006 23/23; logs `TESTER-Chat68-LocalDB-20261203.txt`, `TESTER-Chat68-SPEC006-20261203.txt`. | PASS de intents/proyecciones cubiertas; no acredita resultados de catálogo DEV ni cada pregunta integrada. Conteos por entrada sin cambio. |
| B — Angular sintético | Candidato SHA `DA67FA...9CD1A`; Preflight 3/3 y All 22/22 PASS; `retest-Preflight-20261202-234507/`, `retest-All-20261202-234527/`. | Recorrido aislado completo con datos reiniciables; no consulta la API ni reemplaza C. |
| B — visual CT-23 | Computed Tester confirma color, texto, padding, alineación, radio/tamaño; evidencia en `TESTER-Chat68-visual-diff-20261202.md` y screenshots/computed del candidato. | PARTIAL vigente: Inter renderiza como Arial y faltan estados/foco. TEST-017 FAIL histórico preservado; corrección local DEF-009 comprobada. |
| C — integración DEV (todas las 68 preguntas) | Revalidación TCP: loopback 4200/15009/11433 cerrados. Sin sesión personal, secretos, SQL ni producción. | 68 BLOCKED. Responsable: administrador/proveedor QA debe suministrar forward vigente, identidad de prueba mediante canal autorizado y fixture sintético reiniciable. Development prepara/valida candidato DEV cuando se apruebe el SHA exacto r6. |

Gates siguen `READY_FOR_QA=NO`, `IN_QA=NO`, `QA_PASSED=NO`, `READY_TO_CLOSE=NO`; SPEC006 permanece abierto.

### Retest DEV posterior a r6 — TEST-006-019 (Coordinator)

Development preparó y envió el tar autorizado con el SHA exacto `7C8C67AD5C74EA7A8BF05D6DB40CBCF048ED203A10FF4881845E85F7F73D8B65`; runbook informó release validado por Swagger y sin rollback. Tester verificó Swagger `RAG-MarVirtual v1` HTTP 200 y ruta chat presente, y obtuvo 401 al POST anónimo vacío. El listener Angular local `4200` no estaba activo; no hubo identidad ni fixture QA reiniciable y no se consultó SQL. Estado funcional CT-27/C sigue BLOCKED; no cambia el conteo de 68.

| Capa/casos | Evidencia tras despliegue | Dictamen |
|---|---|---|
| DEV — release/API | `DEV_REPORT.md` DEV-006-034; `DEV-r6-Preparar-20261203.txt`, `DEV-r6-Enviar-20261203.txt`; estado SSH; Swagger RAG HTTP 200; image manifest reportado por Enviar `sha256:b63fa74939011aa8c529aa9cb93cd8b08719d32653ec5c4595006cac972f0441`. | Release r6 desplegado y API responde; la ruta de chat requiere autorización. |
| QA — control de acceso | `TEST_REPORT.md` TEST-006-019; `TESTER-r6-DEV-smoke-20261203.txt`; POST `{}` sin token → 401. | Rechazo anónimo observado sin activar consulta de datos. No es PASS funcional. |
| QA — Angular→API (CT-27 y Chat68) | `localhost:4200` cerrado; no identidad QA/fixture reset. | BLOCKED. C=68 BLOCKED; responsable de insumos: administrador/proveedor QA y proveedor de fixture. |

Se conserva `READY_FOR_QA=NO`, `IN_QA=NO`, `QA_PASSED=NO`, `READY_TO_CLOSE=NO`; SPEC006 no se cierra.

### Corrección de preflight tras recuperación de túnel — Coordinator, 2026-12-03

La anotación anterior de TEST-006-018 decía que loopback `15009` estaba cerrado. El nuevo chequeo postdeploy confirma `15009` disponible con Swagger RAG HTTP 200; TCP SQL `11433` también está disponible. No obstante, el preflight autenticado SQL no se ejecutó porque SSMS estaba abierto y `Get-Secret` no estaba disponible. Angular `4200` continúa cerrado. La evidencia de disponibilidad no levanta el bloqueo funcional C: las 68 preguntas siguen C BLOCKED hasta Angular, identidad y fixture/reset. Conservar conteos A 22/23/23, B 2/36/30, C 0/0/68.

### Cobertura teclado sintético B-006 — TEST-006-021 (Coordinator)

El retest adicional confirmó `role=button`, `tabindex=0`, selección con Enter y reemplazo de caja con Espacio, sin envíos adicionales. Véase evidencia Tester JSON/script y `TEST_REPORT.md`. Se actualiza CT-006-24 de BLOCKED a PARTIAL; faltan Tab real, nombre accesible y foco visual. Chat68 global sigue 0/44/24 y C 68 BLOCKED; QA funcional DEV no queda cubierta.


### Insumo Angular listo — TEST-006-022 (Coordinator)

Tester confirmó que `localhost:4200` sirve la página y el proxy `/api/RAG-MarVirtual/chat` devuelve 401 sin identidad. El bloqueo de disponibilidad del frontend/proxy queda resuelto; dirección de escucha `::1:4200`. CT-27 no se promueve: sin identidad y fixture/reset, el comportamiento de catálogo no ha sido consultado. Chat68 conserva 0/44/24 global y C 0/0/68.

### Retest de resultados Chat68 — DEV-006-036

Development ejecutó preguntas exactas desde el controlador hasta `MARVIRTUAL.Chat_ExploreAccess` sobre una LocalDB temporal con identidades y aplicaciones sintéticas. El test `Carlos Delgado` usa el nombre registrado `Carlos Santiago Delgado`, reproduciendo el segundo nombre intermedio. El resultado antes del fix era vacío; el nuevo fallback acotado por tokens recupera y cruza identidades. No se modificó SQL ni el SP. Evidencia: `DEV-T042-LocalDB-20261203.txt` (45/45), `DEV-T042-SPEC006-20261203.txt` (23/23), `DEV-T042-SPEC004-20261203.txt` (7/7), `DEV-T042-build-20261203.txt` y `DEV-T042-diagnostic-20261203.md`.

El párrafo histórico sobre el candidato queda supersedido por DEV-006-037: T042 SHA `22E06AB878C618D7227B20DA46AE3E2815A278373052BAA3CEE9EE3F949CC640` está desplegado y Swagger responde 200. QA real de las preguntas en `localhost:4200`→API sigue pendiente por falta de identidad QA y fixture/reset autorizados. Los resultados A de las entradas 03, 14 y 65 pasan en sintético, mientras su estado global queda PARTIAL. Conteos globales vigentes 0 PASS / 46 PARTIAL / 22 BLOCKED; capas A 25/22/21, B 2/36/30, C 0/0/68.

### Retest de consultas restauradas — TEST-006-023 (Coordinator)

2026-12-03 · America/Mexico_City. Tester ejecutó sobre el controller local postr6 (`7162F4C25FA7A99DD7F74B2B2231EAF4EAA9AB495438AE28EC188D1A08FFE54D`), no sobre el r6 activo. SPEC006 focal 23/23 PASS; LocalDB efímera 41/41 PASS. La frase HINEBA con «y a qué tienen acceso» resuelve a lista APPLICATION_USER filtrada por HINEBA; la búsqueda de Carlos Delgado retiene su sujeto; roles de vladyhm en REVANNCHA conserva correo y filtro. Se comprobó también que el catálogo TURNNO y las relaciones contextualizadas, filtros, homónimos, seguridad y seis relaciones siguen cubiertos. Evidencia Tester: `TESTER-regression-SPEC006-20261203.txt`, `TESTER-regression-LocalDB-20261203.txt` y reporte `TEST_REPORT.md` TEST-006-023.

La suite API amplia ejecutada sobre el mismo binario conserva 16 fallos por archivos/árboles de SPEC y repositorios externos ausentes (`D:\Proyectos\specs`, `D:\Proyectos\Database`, `D:\Proyectos\API` y raíz HINEBA). Véase `TESTER-API-suite-amplia-20261203.txt`. No son fallos de los casos Faro; aun así la suite completa no es PASS. Ninguna conversación se ejecutó con identidad API de QA. Las entradas 03 y 65 se actualizan a PARTIAL; la 14 permanece PARTIAL. Global 0/46/22; C 0/0/68. El candidato postr6, aprobación exacta de su SHA y datos sintéticos de QA siguen pendientes.

## Actualización post T042 — 2026-12-03

T042 SHA `22E06AB878C618D7227B20DA46AE3E2815A278373052BAA3CEE9EE3F949CC640` es la versión activa de la API DEV; sustituye la referencia anterior a r6. Swagger responde 200/v1 y publica la ruta protegida del chat. El proxy Angular ya fue verificado por Tester; queda pendiente la ejecución funcional con identidad QA autorizada y fixture sintético reiniciable. Hasta ese retest los 68 casos de capa C permanecen BLOCKED y los conteos formales no se alteran. Ver `evidence/DEV-T042-deploy-20261203.txt` y DEV-006-037.



### Preflight integrado — COORD-006-045 (2026-12-03)

Angular login/ruta protegida 200; challenge Google ELFARO vía proxy 200 (sin conservar nonce); chat anónimo 401. No hubo sesión QA ni consulta de catálogo. El SQL preflight no pasó: SSMS se detectó abierto en la ejecución y `sqlcmd` no se invocó. No hay fixture/reset DEV Chat68 reutilizable; el T025 local ejecuta dentro de transacción revertida y la API desplegada no vería esos datos. Requisito externo: habilitar vía Secret Manager la identidad Google ya vinculada a ADMIN y verificar scope chat-only; cerrar SSMS para que Development ejecute preflight; Development/proveedor de datos entrega seed/reset idempotente de IDs sintéticos, y Tester lo ejecuta independientemente. Casos C 01–68 permanecen BLOCKED; evidencia `evidence/COORD-Chat68-access-preflight-20261203.md`.

## Actualización de preparación Q-018 — 2026-12-03

La identidad QA existente se usa con los roles que ya tiene, por instrucción posterior del PO; no se cambian permisos. Login por el proxy Angular→DEV devolvió 401 porque el identificador de Secrets no está registrado/membresía en ELFARO DEV. La cuenta mostrada en captura es otra identidad; no se usó. Tampoco se consultó el chat. Se requiere que el custodio de identidad asocie la cuenta existente en DEV y que el custodio de datos/API provea la fuente sintética aislada de T045. Las 68 filas conservan sus estados y totales C=68 BLOCKED.

## Seguimiento de acceso QA y privilegios — 2026-12-03

Tras corrección de Secrets, Coordinator comprobó login proxy HTTP 200 y rol actual `FARO_ADMIN` en ELFARO; los roles no se modificaron. La sesión temporal se revocó. CT-51 queda PARTIAL hasta preflight independiente Tester; CT-52/53 siguen BLOCKED. No cambia el resultado de preguntas: C=68 BLOCKED. `marvirtual_dev` carece de permisos `CREATE ANY DATABASE`/`ALTER ANY DATABASE`; custodio SQL debe proveer una DB sintética aislada y custodio API/DEV exponer T042 conectado a ella.

## Retest overlay T044 — regresión FARO_ADMIN-ELFARO y portapapeles (2026-12-03)

Esta anotación supersede para la regresión añadida los estados históricos anteriores de disponibilidad/fixture; conserva los históricos sin reescribirlos.

| Caso agregado | Pregunta/equivalente | Observado en Angular→API T044 | Resultado |
|---|---|---|---|
| R1 / CT-006-54 | «A qué pantallas tiene acceso con el rol FARO_ADMIN-ELFARO» → rol sintético equivalente | HTTP 200; intent `SCREEN_ROLE`; filtro/ámbito ELFARO; una pantalla sintética; metadata de selección presente | PASS |
| R2 / CT-006-54 | «El rol FARO_ADMIN-ELFARO a qué pantallas tiene acceso?» → rol sintético equivalente | HTTP 200; intent `SCREEN_ROLE`; filtro/ámbito ELFARO; una pantalla sintética; metadata de selección presente | PASS |
| R3 / CT-006-54 | resultado de rol → clic al resultado → caja → clic a ficha → borrador → Enviar explícito | caja `SPEC006CHAT68QA_ADMIN-ELFARO`; prefijo y `?` conservados; cero requests en ambos clics; envío explícito devuelve pantalla sintética | PASS |

Tester ejecutó Login/Logout HTTP 200 y Reset/Verify antes y después. Evidencia focal: `TESTER-Chat68-DEV-T044-final11-20261203.json`. La corrida Chat68 completa de T044 observó 68/68 respuestas HTTP 200, sin errores de transporte (`TESTER-Chat68-DEV-T044-final2-20261203.json`). Esto no es 68/68 PASS de contenido: la comparación de expected result por fila continúa pendiente, los totales formales no se recalculan y SPEC006 no se cierra.

### Repetibilidad del fixture — TEST-006-027 / CT-006-53

Consulta de aplicaciones para compañía sintética por Angular→proxy→API T044, Reset, Verify y repetición: dos respuestas HTTP 200, mismo intent `COMPANY_APPLICATION`, dos aplicaciones sintéticas y hash de respuesta idéntico. PASS de repetibilidad. Evidencia `TESTER-ChatQA-reset-smoke-20261203.json`. No altera el resultado de expected review Chat68 (68/68 HTTP 200; contenido por fila pendiente).

### Revisión de contenido por Tester contra e-R / DB — TEST-006-028

**Evidencia detallada:** `TESTER-Chat68-content-review-20261203.md`. Esta tabla es específica del cotejo de contenido de la corrida T044 y no reemplaza las capas A/B/C ni los resultados históricos. Conteo de esta revisión: **2 PASS acotados / 60 PARTIAL / 6 FAIL**. Se conservan los 68 HTTP 200 como resultados de transporte/render.

- PASS 35: cero usuarios asignados en el fixture al rol sintético de HINEBA; respuesta vacía conforme.
- PASS 60: cero dispositivos para el usuario sintético consultado; respuesta vacía conforme.
- FAIL 27 y 39: GeneralCompanies activas 5 vs 4 mostradas; listados genéricos se redujeron a compañías con relación activa.
- FAIL 28 y 33: Applications activas 10 vs 6 mostradas; listados genéricos se redujeron a apps con relación CompanyApplications.
- FAIL 42: la relación Application→Screen identifica HINEBA; existen 4 pantallas activas, pero la consulta devuelve aclaración con 10 opciones.
- FAIL 55: la base tiene dos homónimos activos en HINEBA y cero relaciones de rol; la respuesta vacía debe ser aclaración para elegir usuario.
- PARTIAL 65: el PO acotó el esperado a listar usuarios HINEBA; el conteo 15 coincide con DB. No se esperan roles/pantallas; falta cotejar cada nombre porque la corrida guardó sólo resumen/hash.
- Los demás PARTIAL no tienen texto/filas disponibles en el artefacto; además, las secuencias con “este/esta” no usaron clic e inserción de ficha, así que su setup no reproduce el flujo de UI.

No promover el resultado global a PASS; `QA_PASSED=NO` y SPEC006 sigue abierto. DEF-006-012..014 esperan corrección Development y retest independiente.



## Addendum Tester — cotejo de contenido por caso T044 — TEST-006-041 — 2026-12-04

Se conserva sin reescritura la matriz histórica y sus conteos A/B/C. La disposición de los 68 resultados T044 queda documentada caso por caso en `TESTER-Chat68-content-review-T044-case-results-20261204.md` y su JSON. Resultado de este cotejo histórico: **2 PASS / 47 PARTIAL / 6 FAIL / 13 BLOCKED**. No convierte la corrida de T044 en QA vigente: la candidata actual es fix04 y requiere replay de los 68 casos con valores estructurados saneados; los 13 BLOCKED necesitan el setup interactivo de selección/inserción.

### Alineación de expected sintético por Coordinator — cierre SPEC006

**2026-12-04 · America/Mexico_City.** Esta alineación define expected, no cambia dictámenes de Tester ni datos de la base. En la fila42, el fixture reiniciable contiene una pantalla activa marcador para la aplicación HINEBA: `SPEC006CHAT68QA_SCREEN`, título `SPEC006CHAT68QA Screen HINEBA`, ruta `/spec006chat68qa/hineba`. Tester debe verificar que la respuesta incluya esa fila y que el conjunto y conteo completo coincidan con la consulta de solo lectura autorizada en la misma candidata; el marcador por sí solo no representa todas las pantallas activas.

En las filas55/63, la desambiguación esperada usa los dos homónimos sintéticos del fixture: USER01 `qa.chat68.01@example.test` y USER02 `qa.chat68.02@example.test`, ambos con display `Spec006 Chat68 Homonimo`. La fila63 responde seleccionando USER01; la alternativa USER02 debe seguir siendo distinta. No usar el correo personal histórico como identidad sintética. Esta decisión de expected no declara PASS y no cambia el fixture.
