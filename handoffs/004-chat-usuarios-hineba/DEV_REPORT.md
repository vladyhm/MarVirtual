# Reporte Development — SPEC 004 Chat de Control de Accesos

- **SPEC / bloque / Tasks / ejecución:** SPEC 004 · B-004-001 a B-004-005 · implementación DEV desplegada; humo E2E realizado; QA L3 pendiente.
- **Nivel:** L3.
- **Autor, fecha y zona:** Development · 2026-11-30 · America/Mexico_City.
- **Autorización, alcance, destino y límites:** PO autorizó desarrollo y preparación de candidata sólo DEV. API en `D:\Proyectos\API_dev`, destino `mantarraya-dev` en Mac `192.168.3.182`. No producción, no `AzureOpenAI__*`, no lectura/escritura de `.env.dev`, no MCP ni RAG adicional.
- **HMS:** SPEC y bloque actual `specs/004-chat-usuarios-hineba/`; handoff vigente `handoffs/004-chat-usuarios-hineba/CURRENT_TASK.md`.
- **Archivos modificados:** API `Controllers/Rag/RagMarVirtualController.cs`, `Data/RagMarVirtualRepository.cs`, `Models/RagMarVirtual/RagChatContracts.cs`, `Services/FoundryRagChatIntentClassifier.cs`, `Services/IRagChatIntentClassifier.cs`, `Services/RagMarVirtualAccessPolicy.cs`, `Program.cs`; pruebas API `RagMarVirtualAuthorizationTests.cs`, `Program.cs`; SQL `DataBase/RAG-MarVirtual/{001_RAGMarVirtual_ChatTables.sql,002_RAGMarVirtual_ChatProcedures.sql,999_Rollback_RAGMarVirtual_Chat.sql}`. En MarVirtualWeb: interceptor bearer, modelos/servicio de chat, y página de Administración de accesos. No se implementaron tarjetas de altas; siguen informativas.
- **API compartida:** `API_dev` sin Git (`NO_DISPONIBLE`). Referencia activa Mac obtenida por `Traer` en `D:\Proyectos\API_dev\comparaciones\20261130-204503\referencia-mac`; SHA-256 del snapshot `4AA0CB9CA2148CF68072955986D22924A8DC0121523A01B1DF3C47A1C0858BFE`. `Utilerias` coincide 6/6 y `Hineba.AlphaInventory` 2/2. El staging Docker usa la estructura requerida: `MarVirtualPlatform/API/Mantarraya.Auth.Api`, `MarVirtualPlatform/API/Utilerias`, `Hineba/Shared/Hineba.AlphaInventory`. Para aislar SPEC 004 se partió del snapshot y se superpusieron siete archivos revisados de Auth; el diff de `Program.cs` contiene sólo Swagger, DI y policy de esta SPEC. No se sobrescribió API_dev ni el snapshot.
- **Paquete DEV desplegado:** `D:\Proyectos\API_dev\artifacts\SPEC-004-20261130-r2-candidate.tar.gz`; SHA-256 `1F45286237E692C9A1C538A67C9F9DDBBBE239189478D7AE880E9F4A21A3EFE4`. `Preparar -MacIP 192.168.3.182` compiló la candidata `mantarraya-dev:rel-1f45286237e692c9a1c538a67c9f9ddbbbe239189478d7ae880e9f4a21a3efe4`, manifiesto Docker `sha256:9450a50da03f6f8a380e418d539bf04b1dda451f409eb31d00e3f774ab2e6f26`. Tras revalidar el mismo SHA, `Enviar -MacIP 192.168.3.182` recreó y levantó `mantarraya-dev`; el wrapper informó `Despliegue DEV validado por Swagger` para el SHA `1f45286237e692c9a1c538a67c9f9ddbbbe239189478d7ae880e9f4a21a3efe4`. Resultado del despliegue: **PASS**. La imagen previa se conserva por el mecanismo del script. En la revisión actual, un nuevo intento de `Estado` no pudo abrir SSH (`Permission denied`, código 255); por tanto, no se afirma una reconfirmación posterior al despliegue desde este entorno.
- **Configuración Foundry:** el PO confirmó que `FaroChat__Foundry__ApiKey` está en `.env.dev`. No se leyó ni imprimió el valor. La respuesta funcional desde Angular acredita una solicitud de chat completada en DEV.
- **Telemetría verificable:** consumo de tokens y latencia `NO_DISPONIBLE`; no se instrumentó ni extrajo telemetría del proveedor durante el humo.

| Verificación | Resultado (PASS/FAIL/NA/BLOCKED) | Evidencia y productor |
|---|---|---|
| Build API | PASS | `dotnet build Mantarraya.Auth.Api.csproj --no-restore`: 0 errores, 54 advertencias preexistentes (nullable y advisories de ImageSharp). Development. |
| Build Angular | PARTIAL / BLOQUEADO por salida | El build anterior había pasado. Tras agregar `serve.options.proxyConfig`, el último `npm run build` generó los bundles pero terminó con código 1 al crear `dist/marvirtual-faro/browser/assets/template` (`EPERM`). Presupuestos: inicial +4.59 kB y SCSS +3.07 kB. Development. |
| Unit tests del cambio | PASS | Policy `FARO_ADMIN` ELFARO acepta; no autenticado, otra app, no admin, guest y claims ambiguos deniegan. Responses v1 hace una sola llamada, envía sólo la pregunta actual, desactiva almacenamiento y controla HTTP 429. SPEC 004: 4/4. Development. |
| Regresión HINEBA/Faro | PASS focalizada | Login multiaplicación 5/5; policy RAG de aplicación existente 1/1. Development. |
| Suite completa API | BLOCKED | 16 pruebas existentes fallaron por rutas obsoletas fuera de la SPEC (resolución a `D:\Proyectos\specs`, repo HINEBA/API antiguo); los demás casos observados pasaron. Development. |
| Conexión SQL DEV | PASS lectura | Conexión comprobada a `MarVirtualDb_Dev` mediante `127.0.0.1,11433`; sólo se consultaron metadatos. Development. |
| SQL contract / migración | PASS | 001 y 002 ejecutados en `MarVirtualDb_Dev` por `marvirtual_dev`. Inventario confirmado: 2 tablas y 5 SP bajo `MARVIRTUAL`. |
| Sintaxis T-SQL | PASS / parse-only | Los 3 scripts fueron aceptados por SQL Server `SET PARSEONLY ON` (001: 4 lotes, 002: 6, 999: 5); esto no equivale a crear/compilar objetos. Development. |
| Compilación SP / pruebas SQL | PASS focalizado | Los cinco SP están presentes. Desde Angular se ejercitó la consulta de acceso de un usuario ficticio inexistente y la persistencia/carga de conversación. No se ejecutaron casos con datos de usuarios reales ni la batería SQL completa. |
| Smoke endpoint / Foundry | PASS focalizado | Swagger Mac DEV respondió HTTP 200 y expone `/api/RAG-MarVirtual/chat`. Desde Angular en `/administracion-accesos` se envió una consulta ficticia; respuesta: `No encontré una coincidencia consultable en HINEBA con esos datos.` Historial mostró la conversación. Consola del navegador sin errores. |
| Imagen candidata | PASS | Docker `Preparar` compiló la candidata r2 indicada arriba sin cambiar el contenedor activo. Development. |
| Despliegue DEV | PASS | `Enviar` desplegó el paquete cuyo SHA coincide con la candidata preparada; `mantarraya-dev` inició y el wrapper confirmó Swagger. La nueva consulta SSH de `Estado` fue bloqueada por permisos locales; no invalida el resultado de `Enviar`, pero impide reconfirmarlo ahora. |
| Fixture / rollback | PARTIAL | No se insertaron fixtures de usuarios. La consulta ficticia probó el caso sin coincidencia; el chat persistió una conversación de prueba conforme al diseño. No se ejecutó rollback; el script 999 se conserva. |

## Criterios y comportamiento implementado

- Las rutas `POST /api/RAG-MarVirtual/chat`, `/conversations/list` y `/conversations/open` quedan en el grupo Swagger `RAG-MarVirtual`; todos los contratos son body-only.
- Se revalida en SQL el rol de administrador Faro antes de llamar a Foundry; una revocación posterior a emitir el JWT debe impedir la consulta. Angular envía la sesión bearer y no decide autorización.
- Foundry clasifica una intención estructurada con una llamada Responses v1. Sólo se envía la pregunta actual; el historial se conserva para la interfaz y nunca se envía al modelo. No se mandan registros ni respuestas del SP a Foundry.
- La consulta SQL queda parametrizada y en SP bajo `MARVIRTUAL`; no hay SQL generado por IA, escritura de permisos, ni cambio a login tradicional.
- Conversaciones y mensajes se aíslan por usuario y aplicación, con máximo tres conversaciones. Listado y apertura se revalidan en SP.
- La interfaz usa historial y conversación desde API, estados de carga/error, y el área de asistente de la plantilla. Validación desde navegador contra la API de Mac DEV: historial cargado, consulta ficticia completada y conversación visible; sin errores de consola.

## Bloqueos, límites y siguientes pasos

### Diagnóstico del fallo reportado en Faro

El 2026-11-30 el PO reportó errores al cargar historial y enviar preguntas. Se confirmó que Angular enruta `/api` al túnel de DEV, se desplegó la candidata r2 en `mantarraya-dev` y, tras resolver permisos de base de datos, se aplicaron los scripts 001 y 002. El inventario final es 2 tablas y 5 SP bajo `MARVIRTUAL`; Swagger respondió HTTP 200 con la ruta del chat.

La configuración persistente del proxy enruta Angular hacia la API DEV. El humo usó el nombre ficticio `FaroPruebaSinRegistro`; el asistente devolvió que no encontró coincidencia consultable en HINEBA, sin exponer registros reales. La conversación quedó en el historial. El PO confirma que `FaroChat__Foundry__ApiKey` ya está en `.env.dev`; el valor no se leyó ni se modificó. La batería funcional L3 completa (resultados con datos HINEBA controlados, ambigüedad, alcance, cambios denegados y errores/429) aún requiere dictamen de QA.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Completar criterios L3 (consultas permitidas/ambiguas, alcance, no escritura, errores/429) | Tester | Pendiente de QA independiente; el humo de Development no sustituye dictamen | No aplica. |
| Medir latencia y consumo de tokens de Foundry sin datos personales en logs | Development | Pendiente; telemetría del proveedor no se consultó | No aplica. |

- **Estado propuesto:** `IN_DEVELOPMENT / READY_FOR_QA` para iniciar QA focalizada; SPEC no está cerrada.

## Ajuste visual del historial y la entrada — 2026-11-30

- La lista de conversaciones ya no se oculta debajo del breakpoint XL: conserva la proporción de columnas de la plantilla en pantallas amplias y se apila en anchos pequeños. Angular presenta como máximo las tres filas que devuelve el contrato; no genera registros de muestra.
- La barra de entrada usa los controles y glifos existentes en `Plantilla/angular`: adjuntar y micrófono quedan deshabilitados porque esos flujos no están implementados en esta SPEC; enviar conserva el flujo funcional.
- Verificación visual en `http://localhost:4200/administracion-accesos`, viewport CSS de 1190 px: la lista y la barra se ven. El endpoint devolvió dos conversaciones existentes para el administrador actual; no había una tercera para mostrar.
- `npm run build`: Angular generó los bundles, pero la copia final de recursos reportó `EPERM` al crear `dist/marvirtual-faro/browser/assets/template`. La compilación no se considera limpia; requiere resolver permisos/estado del directorio de salida. QA L3 continúa pendiente.

## Ajuste de tipografía y contraste — 2026-11-30

- Historial: títulos y fechas en tono oscuro de plantilla (`#0A1B39`) a 14 px y 12 px; el fondo queda blanco incluso en hover/focus. Respuestas del asistente en gris `#6C7688` a 14 px; las burbujas del usuario conservan texto blanco y color primario de plantilla.
- Verificación visual desde Faro con una conversación abierta: estilos calculados de respuesta del asistente `14px / rgb(108, 118, 136)` y del mensaje del usuario `14px / rgb(255, 255, 255)`.

## T026 — Harness aislado de fallos — 2026-12-01

- Se agregó `Spec004FaultInjectionTests.cs` al ejecutor `Mantarraya.Auth.Api.Tests`; el registro de pruebas quedó incluido en `Program.cs`. SHA-256 del archivo de casos: `1B48C4FFE325B05397DEA6BB283D0A3E97E5F9D38A58F873FE890907E2AE636C`.
- Comando reproducible: `dotnet run --project Mantarraya.Auth.Api.Tests.csproj -- --filter "SPEC004 FaultHarness"` desde `D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests`.
- Resultado: **PASS, 5/5**. Se verificó JSON estructurado inválido, HTTP 429, timeout sin reintento automático, HTTP 503 y traducción segura de error SQL.
- Aislamiento: Foundry se simuló con `HttpMessageHandler` local y `https://foundry.test`; el fallo SQL usa únicamente `127.0.0.1,1`, catálogo ficticio `FaroChatHarness` y `ConnectRetryCount=0`. No se conectó a Foundry real, a `MarVirtualDb_Dev`, al contenedor Mac, ni se leyó o modificó `.env.dev` o su clave.
- Build de la suite pasó. Persisten advertencias preexistentes de ImageSharp y nullable/obsolescencia fuera de este harness. La primera ejecución sin elevación no pudo escribir `obj`; la ejecución autorizada de `dotnet run` completó correctamente.

## T027 — La llamada real ya quedó acreditada por el smoke de chat — 2026-12-01

- No se hizo una segunda petición redundante. El smoke previo de Development desde Angular en `http://localhost:4200/administracion-accesos` envió la consulta sintética `FaroPruebaSinRegistro` al candidato DEV r2 y obtuvo la respuesta funcional `No encontré una coincidencia consultable en HINEBA con esos datos.`. La ruta de ese candidato clasifica la pregunta mediante `FoundryRagChatIntentClassifier`, que hace `POST responses` con `model=faro-chat`; una respuesta funcional de ese recorrido acredita que la llamada real a Responses v1 fue aceptada y produjo una intención utilizable. La inyección 429/timeout/5xx de T026 está separada y no se presenta como llamada real.
- Resultado para alcance T027: **PASS — conectividad/respuesta real del flujo DEV**. Evidencia conservada en la fila “Smoke endpoint / Foundry” de este reporte; la consulta no contenía personas reales ni datos personales.
- Límite: el smoke no capturó metadatos de proveedor, identificador de respuesta ni telemetría de tokens/latencia. Esos valores siguen `NO_DISPONIBLE`; no se afirma que Foundry exponga esos datos en este flujo.

## T023/T025 — Preflight de candidato y DB para retest — 2026-12-01

- `Mantarraya-Dev.ps1 -Accion Estado -MacIP 192.168.3.182`: **PASS**, informó Swagger disponible en Mac DEV.
- `Mantarraya-Dev.ps1 -Accion Traer -MacIP 192.168.3.182`: snapshot activo preservado en `D:\Proyectos\API_dev\comparaciones\Mantarraya-Mac-20261201-post-T026.tar.gz`; SHA-256 `8A95D15067B0F83777E15BE7318D9CD937503D9E86416359F814EC92544BDC83`.
- Comparación de los archivos extraídos del snapshot activo contra `SPEC-004-20261130-r2-candidate.tar.gz` (SHA-256 `1F45286237E692C9A1C538A67C9F9DDBBBE239189478D7AE880E9F4A21A3EFE4`): **120/120 iguales**, cero diferencias y cero archivos exclusivos. Esto acredita el source activo correspondiente al candidato r2; el estado remoto de Swagger respondió. No se obtuvo un nuevo digest Docker desde el comando `Estado`.
- No se pudo abrir el proxy local: `http://127.0.0.1:15009/swagger/Auth/swagger.json` y `http://localhost:4200/administracion-accesos` no responden en este entorno. La única llave SSH disponible está restringida con `restrict` y un comando forzado limitado a `status/pull/stage/deploy`; no habilita los port-forward `-L`. El intento con el comando de túnel no dejó puertos escuchando. **T023 queda PARTIAL**: source/Swagger están contrastados, pero el candidato no quedó accesible localmente para Tester y no se hizo un smoke nuevo con esa URL.
- `npm start -- --host 127.0.0.1` en `MarVirtualWeb` compiló los bundles de desarrollo correctamente (incluida la carga diferida `access-admin-page`). La petición HTTP de verificación desde el entorno de Development no alcanzó el servidor; por tanto sólo se registra compilación, no disponibilidad para Tester ni smoke funcional.
- Con las credenciales locales de `.secrets\Credenciales.env` se abrió conexión **de solo lectura** a `MarVirtualDb_Dev` y se inspeccionó únicamente el catálogo. No se leyó ninguna fila de usuario ni se ejecutó SP con efectos. El principal SQL efectivo no coincide con el nombre `MarVirtualDb_Dev`, no tiene `db_owner`, sí puede ejecutar `security.User_Create` y `security.User_AssignRole`, y no tiene `INSERT` directo en `MARVIRTUAL.ChatConversations`; no se usó para escrituras.
- El catálogo confirma `MARVIRTUAL.Chat_AssertFaroAdmin`, `Chat_QueryUserAccess` y `Chat_SaveConversationTurn`; no hay SP de seed/reset QA. Los parámetros de `Chat_AssertFaroAdmin` son sólo `@OperatorUserId` y `@OperatorApplicationId`.
- Hallazgo del primer preflight, antes de la confirmación del PO: `RagMarVirtualAccessPolicy` acepta el rol `FARO_ADMIN` global y no define scopes distintos por administrador. En ese momento la matriz todavía pedía scopes diferentes y T025 se registró bloqueada. El PO resolvió esa diferencia después; las siguientes secciones muestran el estado vigente y el fixture PASS.
- El Product Owner autorizó usar la cuenta ubicada en `.secrets` para la verificación Development; no se copiaron sus valores. No sustituye las identidades independientes/canal de entrega requeridos para Tester y no se usó su sesión para QA.

## Revalidación después de decisión del PO — 2026-12-01

- El PO confirmó que los dos administradores QA tienen el mismo alcance global `FARO_ADMIN`. Ya no se solicita crear ni verificar scopes distintos, ni se asocian cuentas de prueba a HINEBA/REVANNCHA por separado. La matriz ahora prioriza aislamiento de conversación entre administradores y denegación al no-admin.
- Se leyó el comando de forward desde `.secrets\Credenciales.env` y se inició con sus parámetros DEV sin revelar el contenido. Los puertos locales `15009` (API Mac) y `11433` (SQL Mac) quedaron escuchando; `http://127.0.0.1:15009/swagger/index.html` respondió HTTP 200.
- El documento `swagger/RAG-MarVirtual/swagger.json` respondió HTTP 200 e informó las rutas `/api/RAG-MarVirtual/chat`, `/api/RAG-MarVirtual/conversations/list` y `/api/RAG-MarVirtual/conversations/open`. POST sintéticos sin sesión a `chat` y `conversations/list` devolvieron HTTP 401, acreditando que no son anónimos; no activaron Foundry ni consultaron datos.
- La cuenta del archivo `Credenciales.env` se usó para abrir conexión SQL autenticada a `MarVirtualDb_Dev` y consultar exclusivamente `sys.procedures`, parámetros y `INFORMATION_SCHEMA.COLUMNS`. No se leyeron filas de usuarios, no se ejecutaron SP con efectos y no se modificaron datos. El catálogo confirma SP de chat y de creación/asignación de rol, pero no un SP dedicado a seed/reset o limpieza QA.
- `npm start -- --host 0.0.0.0` produjo bundles de Angular en modo watch; el puerto 4200 ya estaba ocupado por un servidor local. `curl` desde el proceso de Development no pudo alcanzar `127.0.0.1:4200`, y la automatización CUA no inicializó por error local de kernel. Por tanto, no se acredita en esta revalidación que Tester pueda abrir el candidato por navegador/proxy ni se registra un smoke nuevo.
- El candidato API conserva la evidencia previa: snapshot activo Mac con SHA `8A95D15067B0F83777E15BE7318D9CD937503D9E86416359F814EC92544BDC83`, 120/120 archivos iguales al paquete r2 SHA `1F45286237E692C9A1C538A67C9F9DDBBBE239189478D7AE880E9F4A21A3EFE4`. No se obtuvo digest remoto nuevo en este paso.
- **Estado al primer preflight:** T023 quedó **PARTIAL** (API y source verificados; Angular/proxy por navegador pendiente), T024 pendiente de identidades/canal seguro y T025 bloqueada antes de elaborar un fixture. La siguiente sección registra la ejecución transaccional que completó T025 en la capa SQL/SP. La cuenta SQL de `.secrets` no es un login Faro para Tester. No se declara `READY_FOR_QA`.

## T025 — Fixture transaccional SQL/SP — 2026-12-01

- Script reproducible: `handoffs/004-chat-usuarios-hineba/fixtures/Invoke-ChatDbFixtureSmoke.ps1`; SHA-256 `933286F8DEF67C76818D3478E86C5612320CEB56F5B6D98D58759D19F29E7EF7`.
- Salida repetida y sanitizada: `handoffs/004-chat-usuarios-hineba/fixtures/T025-fixture-smoke-output.txt`; SHA-256 `B7E10A29407863E2EA9C4B126993362809B42D03C34655F543C9D249C56EAE52`.
- Comando: `& '.\handoffs\004-chat-usuarios-hineba\fixtures\Invoke-ChatDbFixtureSmoke.ps1'` desde `D:\Proyectos\MarVirtualPlatform`, con `.secrets\Credenciales.env` disponible localmente. El script se niega a operar si `DB_NAME` o la conexión no indican `MarVirtualDb_Dev`.
- Usa procedimientos existentes para crear identidades/sesiones sintéticas dentro de una transacción externa; no inserta o modifica tablas directamente. Prueba dos admins con el mismo `FARO_ADMIN`, un no-admin, dos homónimos, permiso/no permiso de pantalla, estados inactivo/bloqueado/eliminado/email pendiente/ventas pendiente/rechazadas/sin membresía, sujeto inexistente, límite de tres conversaciones, aislamiento y denegación al no-admin.
- Resultado real: `MULTIPLE_USERS:2`; `HAS_ACCESS` y `ROLE_NOT_GRANTED`; elegibilidad/status `PASS`; historial A `0/1/3/3` y B `0/1`; conversación de B no visible desde A; no-admin rechazado con 51601. **PASS Development (SQL/SP).**
- El script termina con `ROLLBACK` y verificó `remaining_synthetic_users=0`; ningún usuario, rol, estado, conversación o mensaje de fixture quedó persistido. Los hashes/salts de prueba se generan aleatoriamente en memoria y no se usan para login. El rol `Admin` temporal usado para activar status existe sólo dentro de la transacción y también fue revertido.
- Límite: como las filas no persisten, el smoke no es visible a la conexión separada de API/Angular. T025 queda cumplida para el contrato SQL/SP, pero esto no reemplaza el flujo E2E con el candidato ni el acuse independiente de Tester. T023 sigue PARTIAL; T024 sigue pendiente de accesos/canal.
