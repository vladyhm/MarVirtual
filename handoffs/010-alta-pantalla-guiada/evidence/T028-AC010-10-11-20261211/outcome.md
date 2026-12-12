# T028 / AC-010-10 y AC-010-11 — resultado parcial

**Fecha/zona:** 2026-12-11 · America/Mexico_City  
**Responsable/HMS:** Developer · ejecución focal detenida antes de Capture  
**Alcance ejecutado:** una sola sesión `runLocalQaCase` con A-CHAT, Chromium `159.0.8154.6`, Angular local `http://localhost:4200/administracion-accesos`; viewports requeridos 1440×900 y 390×844 previstos. No se ejecutó build ni se cambió código de producto.

La sesión autenticó con HTTP 200 y permiso de historial `HISTORY_ALLOWED`. Desde la UI se activó `Dar de alta una pantalla`; el `POST /screen-registration/v1/open` devolvió HTTP 200. El callback no capturó el objeto Request aunque sí observó la respuesta, por lo que no obtuvo ni conservó `CreationRequestId`, `OperationId`, `ConversationId` o `ViewId`. El escenario se detuvo antes de seleccionar Aplicación, enviar Capture, revisar o guardar. No se llamó Confirm y no se insertó una Screen conocida.

Sin IDs runtime no se pudo cancelar por correlación exacta ni ejecutar el postcheck. El runner cerró su sesión de navegador/contexto, pero ese cierre no demuestra que la operación durable Open se haya cancelado. Por tanto queda una operación potencialmente `PENDING` sin correlación conocida; no se infiere su estado final. No se repitió Open, no se hizo búsqueda SQL amplia, Cancel, postcheck ni escritura SQL. Se conservan `AC-010-10=NOT_RUN` y `AC-010-11=NOT_RUN`; no hubo medición de scroll, capturas ni prueba de Unicode. La siguiente acción debe resolver la operación huérfana por una vía exacta autorizada antes de cualquier nuevo Open.

El comando ejecutado fue `node handoffs/010-alta-pantalla-guiada/evidence/T028-AC010-10-11-20261211/run-t028-unicode-scroll.mjs`; `node --check` pasó. Resultado saneado: `PARTIAL`, `OPEN_HTTP_200_UNCORRELATED`, sin IDs. El preflight SQL y postcheck no se ejecutaron porque no hubo Cancel correlacionable.

| Artefacto | SHA-256 |
|---|---|
| `run-t028-unicode-scroll.mjs` | `1C94090C4F2A5D3486B1327C732BC91F66C5EACA1D558AA4706BF38AE9DBB7A9` |
| `result.json` | `1BD349EB2F84C7CF87F65807BB57778E72CF3C0F935925D0C42CE427889EEFFF` |

## Recuperación acotada del Open

Tras una autorización posterior, el preflight fresco pasó y una única consulta read-only con filtro A-CHAT/ELFARO, estado inicial, campos nulos y ventana de cuatro minutos devolvió `CandidateCount=1`, `PENDING`, `APPLICATION`, revisión 1. Los GUID completos se conservaron solo durante ese proceso y no se escribieron a disco.

Se intentó una sola Cancel por la ruta existente con A-CHAT. El listener observó la solicitud y HTTP 200, pero la llamada del servicio terminó en `CALLBACK_AMBIGUOUS`; no se obtuvo un snapshot final verificable. No se reintentó Cancel. Los GUID completos ya no están disponibles en memoria y solo quedan los fragmentos saneados del recibo; por eso no se ejecutó ni puede ejecutarse un postcheck exacto sin una nueva autorización/lectura. No inferir `CANCELLED` ni cleanup PASS. No se hizo otra consulta, Open, Confirm ni escritura.

Resultado de recuperación: [recovery-result.json](recovery-result.json), SHA-256 `01A0A256785E474E71D1660EC5DE190AC4C5EDBC2CAE6C533A0CA27F87AD529A`. Helper de recuperación, SHA-256 `36121C928CBBA375DD298C21F5D33C016A3F9E8BBEB3D65655264F3CA8BCA1F8`.

## Conciliación final por lectura exacta

La autorización PO permitió una última lectura read-only, sin repetir Cancel. Tras preflight fresco PASS, el filtro de actor A-CHAT, sesión ELFARO y ventana exacta de este Open devolvió un único registro. Su estado actual es `CANCELLED`, `CurrentStep=APPLICATION`, `Revision=1`, `ResultScreenId=NULL`; conteos correlacionados: Screen 0, conversación 0, mensajes 0. El estado terminal y la ausencia relacionada quedan verificados. El endpoint previo había respondido HTTP 200 pero el callback seguía ambiguo; no se atribuye causalidad adicional al Cancel más allá del estado observado. No se hizo otra lectura, Cancel, Open ni escritura.

Evidencia final: [postcheck-result.json](postcheck-result.json), SHA-256 `B91A9574535B48FCB3D8F38BF30D50C6B17D16065803C736E8A8C7E43A4235A5`. Script de lectura acotada, SHA-256 `8753CC6199909BFA130A40E812FF7EC8169A85BEBC6964046FDEF4EFD73BB1A3`.

## Segundo intento autorizado — límite de visibilidad

Se hizo un segundo intento único con un script local separado. La correlación del Open se obtuvo de `openResponse.request()`; el Open fue PENDING y los IDs quedaron ligados. A-CHAT autenticó con HTTP 200 y `HISTORY_ALLOWED`; Chromium `159.0.8154.6`. Solo se observó el mensaje inicial `¿En qué aplicación?`. Antes de búsqueda o Capture, la medición en 1440×900 registró el composer fuera del viewport (`top=904`, `bottom=942`), `composerVisible=false`, `scrollTop=0`, `scrollHeight=480`, `clientHeight=480`, sin overflow; el último mensaje sí estaba visible y `window.scrollY=0`. Esto es un hallazgo focal de visibilidad; AC-010-11 no pasa y no mide autoscroll bajo overflow. No se capturó título Unicode ni respuestas de pasos, no hubo screenshots; AC-010-10 queda NOT_RUN para datos/respuestas (el único prompt inicial conservó `¿`). La secuencia se detuvo y no se seleccionó Aplicación, no hubo Capture ni Confirm.

La UI Cancel exacta respondió HTTP 200, `CANCELLED`, con `OperationId` coincidente. Fresh preflight PASS seguido por postcheck read-only exacto: operación 1 `CANCELLED/APPLICATION`, revisión 1, `ResultScreenId=NULL`, Screen 0, conversación 0, mensajes 0. El wrapper del primer postcheck había descartado su salida porque comprobó `queried.code`, propiedad que no devuelve la forma promisificada de `execFile` cuando tiene éxito; se ejecutó después una sola lectura exacta corregida, sin Open/Cancel adicional. El resultado final de limpieza queda PASS focal.

Resultado de segundo intento: [attempt-02-result.json](attempt-02-result.json), SHA-256 `19E21723F9FA680CF66A5A99EBC87767F50AED2D29D8A645EB6CD8557C53AC75`. Postcheck: [attempt-02-postcheck.json](attempt-02-postcheck.json), SHA-256 `09F80976CFABA39600854670BC261F38EE936B3A614DA4F8C991429B6EB8D6DE`. Script del escenario, SHA-256 `570C86006086E6433A0410699F2B14BF934C495F07691195A049715E7814FF3F`; script postcheck, SHA-256 `F04385FAEEDD3E19BA2FCAF7CA7BBDFABE49C4FA314AAC2757412A523EFCBF90`.


## Layout del panel de conversación — ajuste aprobado y retest focal

Se aplicó únicamente layout al SCSS de `access-admin-page`: `.workspace` ahora ocupa el alto restante bajo la barra superior; la fila del asistente puede encogerse; ambas tarjetas son flexibles; el cuerpo del chat usa el espacio disponible con scroll propio; encabezado y composer conservan su tamaño. En móvil la fila sigue apilando primero el panel de historial/captura, limitado a 112 px y con su cuerpo desplazable, y después el chat flexible. No se cambiaron colores, textos, API, SQL, runner compartido ni datos. SHA-256 SCSS: `C892ABBCC6744584D1C732DE6755DDEC3807ABCBBFA5EF2873ABFF71B7EFA5C2`.

### Medición separada por viewport

Se ejecutaron escenarios con viewport fijo, `runLocalQaCase`/A-CHAT, Chromium `159.0.8154.6`; SQL preflight fresco PASS (`MarVirtualDb_Dev`, `marvirtual_dev`, exit 0) antes de la prueba y nuevo preflight PASS antes de cada postcheck. Cada escenario abrió una operación temporal propia y terminó mediante Cancel; no hubo Confirm.

- **Desktop 1440×900:** Open inicial PENDING; el texto `¿En qué aplicación?` se muestra completo. Chat `scrollTop=0`, `scrollHeight=425`, `clientHeight=425` (sin overflow); mensaje visible y composer habilitado/visible en `top=849`, `bottom=887`; `pageScrollY=0`. Como no hubo overflow, el autoscroll de una conversación larga queda NOT_RUN. Captura inicial: `attempt-05-desktop-OPEN_INITIAL_PROMPT-1440x900.png`, SHA-256 `73269C232A7DDD482266536B52F61BBE15C64F575114BEC4D1E0659E54590BEF`.
- **Móvil 390×844:** Open inicial PENDING; `¿En qué aplicación?` completo. Chat `scrollTop=71`, `scrollHeight=186`, `clientHeight=115` (overflow y último mensaje al fondo/visible); composer habilitado/visible en `top=793`, `bottom=831`; `pageScrollY=0`. Esto acredita solo el mensaje inicial en el viewport fijo. El autoscroll de varios turnos sigue NOT_RUN. Captura inicial: `attempt-05-mobile-OPEN_INITIAL_PROMPT-390x844.png`, SHA-256 `9B14E214E626AF3A55ED3E61659A8CB618BD50CB6C15B019F28FA3AF4743D106`.

En ambos escenarios, el script agotó 25 s esperando una respuesta durante la etapa del selector/selección de Aplicación. La etapa concreta no se conservó; no se afirma que la Aplicación se seleccionara. No se llegó a capturar el valor de título `¿Pantalla Ñandú á · título de navegación?`; solo queda verificado el acento de apertura del prompt inicial. Por ello el texto con `á`/`ñ`, captura, respuesta larga y autoscroll de conversación permanecen NOT_RUN. No se ejecutó Confirm ni se creó Pantalla.

### Cancelación y limpieza

En desktop y móvil, Cancel respondió HTTP 200 `CANCELLED` con `OperationId` coincidente. El postcheck exacto PASS observó una operación terminal (`CANCELLED/APPLICATION`, `ResultScreenId=NULL`), cero Screens, cero conversaciones y cero mensajes. Sin borrado manual. Ambas secuencias quedan PARTIAL; AC-010-10/11 no pasan por estas mediciones focales.

Resultados: `attempt-05-desktop-result.json`, SHA-256 `891DA3F619175EB7F4C492658B874074E5A0ECDAB519DF4BE8222ECAA11E51AB`; `attempt-05-mobile-result.json`, SHA-256 `C64E0CBD7A74F553FF603A2CBAF1F6881C06E50AB0794BAEFFB356978A1DD503`; escenario, SHA-256 `66FFA40EB025B11B4C4EC7C723C53B979B2F059E389C167978DCA5BA3E89D9376F`.

Comandos ejecutados para este retest: `node --check .../run-t028-attempt-05.mjs` exit 0; preflight `node .../T034-20261210/sql-preflight.mjs` PASS; `node .../run-t028-attempt-05.mjs desktop` exit 0 / PARTIAL; `node .../run-t028-attempt-05.mjs mobile` exit 0 / PARTIAL. Cada escenario realizó su propio preflight antes del postcheck exacto. Sin build, despliegue, otras suites, ni QA L3.

## Continuidad PO-010-002 — selector con checkpoint por etapa

Se ejecutó un escenario nuevo con checkpoints locales, sin cambio de producto ni runner compartido, en desktop y móvil fijos. Ambos usaron A-CHAT, Open temporal, sin Confirm, y una cancelación/postcheck exactos por flujo. El checkpoint identifica ahora la espera vencida: `WAIT_APPLICATION_SEARCH_RESPONSE`, código saneado `WAIT_RESPONSE_TIMEOUT` en ambos viewports. Open respondió HTTP 200; no se observó respuesta HTTP para la búsqueda. El escenario no llegó a `WAIT_APPLICATION_OPTION` ni `WAIT_APPLICATION_CAPTURE_RESPONSE`; no hubo captura de código/ruta/título. Esto ubica el timeout en la espera de respuesta de búsqueda, pero no dice si el submit no generó request, si la ruta/método no coincidió o si el request quedó sin respuesta; no atribuir causa al API. Unicode `¿` del prompt inicial observado; `á`/`ñ` y autoscroll del hilo largo NOT_RUN.

- Desktop 1440×900: chat 425/425 (sin overflow), prompt visible, composer `top=849,bottom=887` visible/enabled y `scrollY=0`; autoscroll largo NOT_RUN. Cancel 200/CANCELLED exacto. Postcheck fresco PASS: operation 1 `CANCELLED/APPLICATION`, `ResultScreenId=NULL`, Screen/conversación/mensajes 0/0/0. Resultado `attempt-06-desktop-result.json` SHA `F99F8325C6FBBDCBB24BCA144667834B03C2AA2EFD98D9AF3CBAE54DA0940739`; screenshot Open inicial SHA `73269C232A7DDD482266536B52F61BBE15C64F575114BEC4D1E0659E54590BEF`.
- Móvil 390×844: chat `scrollTop=71,scrollHeight=186,clientHeight=115`, overflow y prompt al fondo/visible; composer `top=793,bottom=831` visible/enabled, `scrollY=0`. Autoscroll observado solo para el prompt inicial. Cancel 200/CANCELLED exacto. Postcheck fresco PASS: operation 1 `CANCELLED/APPLICATION`, `ResultScreenId=NULL`, Screen/conversación/mensajes 0/0/0. Resultado `attempt-06-mobile-result.json` SHA `24FCD0E4B02F953A31D9FC8F8493DC67ED469A2401F1608FAD1B4A5F152EF381`; screenshot Open inicial SHA `9B14E214E626AF3A55ED3E61659A8CB618BD50CB6C15B019F28FA3AF4743D106`.

Escenario checkpoint, SHA `6E1DC333B843BA808B125CD9CFF30E13384268E0E25C1B17B5494D2C674F5433`. `node --check` exit 0; preflight SQL fresco PASS antes de cada secuencia y postcheck. No se hizo Confirm, no se creó Screen ni se alteraron datos manualmente. T028 / AC-010-10/11 permanecen `PARTIAL` por bloqueo en selector y falta de capturas de datos/respuestas Unicode y autoscroll multipaso.

### Continuación autorizada — attempt-09, resumen seguro de búsqueda

Se ejecutó una sesión `runLocalQaCase`/A-CHAT en Chromium `159.0.8154.6`, con viewport de escritorio y móvil dentro de la misma operación temporal. Preflight SQL previo PASS (`MarVirtualDb_Dev`/`marvirtual_dev`). Open y búsqueda del selector respondieron HTTP 200; el listener observó un POST y cero `requestfailed`.

La respuesta se resumió en memoria sin guardar el body ni valores de resultados: `items` fue arreglo de 2 elementos; cero elementos satisficieron simultáneamente GUID válido y campos `name`/`code` string; no apareció coincidencia HINEBA/HINEBA con GUID válido. El comparador de igualdad exacta `name/code` sin exigir GUID no se guardó separadamente. No se mostró la opción y el flujo se detuvo antes de seleccionar o capturar. No se hicieron pruebas de los valores Unicode `á/ñ` ni de autoscroll multipaso.

Composer visible en ambos viewports. La medición móvil del prompt inicial se tomó después de cambiar la misma sesión de escritorio a móvil y registró el prompt parcialmente recortado. Como no se había agregado un mensaje en ese momento, no es una medición válida de autoscroll tras nuevo texto y no se clasifica como FAIL del criterio. No se hicieron screenshots durante la lista de resultados.

Cancel respondió HTTP 200 `CANCELLED` con correlación de OperationId coincidente. Tras un preflight fresco PASS, el postcheck exacto encontró una operación `CANCELLED/APPLICATION`, `ResultScreenId=NULL`, cero Screen, cero conversación y cero mensajes. Sin Confirm ni Screen creada.

La revisión del recibo detectó una clasificación incorrecta del escenario: la comprobación del prompt inicial había marcado Unicode como PASS, y la medición móvil posterior al resize había marcado autoscroll FAIL aunque no hubo mensaje nuevo. Se corrigió el recibo a `unicode=NOT_RUN`, `autoscroll=NOT_RUN`; no se repitió la prueba. El archivo de resultado contiene únicamente estados/métricas permitidos y el resumen aprobado. La versión del script fue ajustada después para separar en futuras autorizaciones la coincidencia exacta de nombre/código de la validez del GUID; el SHA de la versión ejecutada no se conservó antes de correrla, por lo que el hash actual del script no se presenta como hash exacto de ejecución.

Resultado saneado: `attempt-09-dual-result.json` (hash registrado al cierre). Las capturas son solo del prompt inicial, fuera de la lista de aplicaciones. T028 queda `PARTIAL`; no se infiere causa API/UI ni PASS de AC-010-10/11.

Hashes de evidencia revisados: resultado `attempt-09-dual-result.json` SHA-256 `6214039F7BBB3B1F11AA394E05DEB4A02093922D43369292D393081640F34C8F`; captura desktop `attempt-09-dual-OPEN_INITIAL_PROMPT-1440x900.png` SHA-256 `73269C232A7DDD482266536B52F61BBE15C64F575114BEC4D1E0659E54590BEF`; captura móvil `attempt-09-dual-OPEN_INITIAL_PROMPT-390x844.png` SHA-256 `5CC65FAD58428A76644228E7E382D8CA1DC489DEF1C6172B018D82223B5AFE3D`. SHA actual de `run-t028-attempt-09.mjs` `FF342A154DB49B76CA781970574CFC92C3CC8C5E108702424CCD2EC7E7EACEDA` corresponde a la revisión posterior de clasificación y no es el hash exacto de la fuente ejecutada.

### Nueva continuación autorizada — attempt-10

PO autorizó otra sesión focal con la medición separada de nombre/código y validez GUID. Script `run-t028-attempt-10.mjs`, SHA-256 `20316DB26D0F3C699315E8B82FDFC23C268C47178F0F2E8AB93312D36FA78BB2`; `node --check` PASS antes de ejecutar; preflight SQL PASS. Una sesión A-CHAT/Open y una búsqueda POST 200, sin `requestfailed`.

Resumen permitido en memoria: `items` array, count 2; `hasExactNameCodeMatch=true`; `hasValidGuidNameCodeItem=false`; `hasExactNameCodeMatchWithValidGuid=false`. No se almacenaron valores de `applicationId`, body, nombres/códigos de otros resultados ni secretos. La respuesta contiene coincidencia textual HINEBA/HINEBA, pero ningún elemento satisface el contrato de opción utilizable, por lo que no apareció un botón válido y se detuvo antes de seleccionar/Capture. La ausencia del ID válido queda localizada como el dato faltante, pero esta observación no permite saber si `applicationId` está ausente, tiene otro tipo o no es un GUID. No se puede atribuir origen API/procedimiento/runtime sin otra evidencia.

Unicode de datos/respuestas y autoscroll multipaso `NOT_RUN`; la métrica móvil del prompt inicial se tomó después del cambio de viewport y no es un resultado de autoscroll ante mensaje nuevo. Cancel 200 `CANCELLED`, operación correlacionada; preflight fresco PASS y postcheck exacto: operación terminal `CANCELLED/APPLICATION`, `ResultScreenId=NULL`, cero Screen/conversación/mensajes. Sin Confirm ni escritura SQL de negocio.

Resultado `attempt-10-dual-result.json` SHA-256 `C76DF8D4C844BE1784070AF4F626920B5F220E55EEB50F52971C6DA7C888DA36`; captura desktop SHA `73269C232A7DDD482266536B52F61BBE15C64F575114BEC4D1E0659E54590BEF`; captura móvil SHA `5CC65FAD58428A76644228E7E382D8CA1DC489DEF1C6172B018D82223B5AFE3`. T028 continúa PARTIAL.

### T028 continuación autorizada — listeners de búsqueda, attempt-07/08

La pareja de recorridos autorizada quedó en `PARTIAL`. No hubo Confirm ni creación de Pantalla. Ambos usaron A-CHAT y operaciones temporales propias; se ejecutó Cancel exacto y postcheck para cada operación.

- **Desktop 1440×900, attempt-07:** Open 200. El listener allowlisted observó un POST de búsqueda, respuesta HTTP 200 y cero `requestfailed`. El waiter local del escenario expiró en `WAIT_APPLICATION_SEARCH_RESPONSE`: inspección del comparador mostró que normalizaba el pathname real a minúsculas pero no la ruta esperada, que conserva `RAG-MarVirtual`. Por tanto el evento de red sí acredita búsqueda 200; la espera del test no acreditó que la respuesta/resultado se renderizara. No hubo selección, captura ni contenido largo; Unicode `á/ñ` y autoscroll multipaso NOT_RUN. No se repite desktop en este despacho.
- **Móvil 390×844, attempt-08:** se corrigió solo la comparación local de mayúsculas/minúsculas del waiter. Open 200 y listener: un POST, respuesta 200, sin fallo de request. El waiter avanzó a `WAIT_APPLICATION_OPTION`, pero expiró esperando el botón exacto accesible `HINEBA (HINEBA)`. La captura de la etapa muestra el prompt inicial y el composer con `HINEBA`; no se ve opción de aplicación. No se atribuye causa a API/producto sin evidencia del body/resultados. No hubo selección/captura; el texto Unicode de prueba con `á/ñ` y autoscroll largo quedan NOT_RUN. Métricas focales del prompt inicial: chat `scrollTop=71`, `scrollHeight=186`, `clientHeight=115`, `atBottom=true`; composer visible y habilitado, `pageScrollY=0`. La captura de respuesta no muestra un mensaje de búsqueda nuevo.

**Cancel y postcheck:** desktop Cancel HTTP 200 `CANCELLED`, operación coincidente; preflight fresco PASS y postcheck exacto PASS: operación 1 CANCELLED/APPLICATION, ResultScreenId NULL, Screen/conversación/mensajes `0/0/0`. Móvil obtuvo los mismos resultados; no se usó borrado manual. AC-010-10/11 siguen `PARTIAL`: el prompt con `¿` se observó y el composer/scroll focal inicial se midió en móvil, pero no se verificaron respuestas con `á/ñ` ni overflow de conversación larga.

Artefactos: attempt-07 desktop result SHA `429DBE4D663470779D5BB21BD84A809F9B7B16FC87705B38CEC8E8ADE052E690`, captura Open SHA `73269C232A7DDD482266536B52F61BBE15C64F575114BEC4D1E0659E54590BEF`; script attempt-07 SHA `1F0F1F7C28BCF3A5B7F60DFFACB1B34CCEB6E4C50F9FE982A468593855FD0384`. Attempt-08 móvil result SHA `A3BFBCB35C99C9D18D43F4D1BEEAE1701FB4A1EC25495CC0840FEDDE596091FF`, capturas Open/search-reply SHA `9B14E214E626AF3A55ED3E61659A8CB618BD50CB6C15B019F28FA3AF4743D106` / `9D93D22E6CDAD826D2D668426A8551FB3A57F97F83662BAFAC1DB6FA8F845F74`; script attempt-08 SHA `6E782B55FCE95E724BE91F4628423B71C5A364E832765B20BFA20A09E42F5F4B`.

### T028 attempts 12–16 — parser GUID, selector y transcripción/scroll

Conciliación local de los recibos existentes y del fix del consumidor; no se ejecutaron pruebas ni navegador durante esta revisión.

- **Attempt 12:** la respuesta del selector tenía 2 elementos, una coincidencia nombre/código y `applicationId` canonical de 36 caracteres, que `Guid.TryParse` acepta. El consumidor rechazaba su forma porque la regex anterior imponía bits de versión UUID RFC no exigidos por `uniqueidentifier`/`.NET Guid` (`versionValid=false`, `variantValid=true`, `consumerGuidValid=false`). La operación temporal se canceló y el postcheck exacto dio PASS.
- **Fix local y Vitest:** la regex de `screen-registration.models.ts` ahora valida la forma hexadecimal canonical 8-4-4-4-12, sin exigir bits de versión/variante. `screen-registration.models.spec.ts` comprueba que acepta el GUID SQL/.NET válido con bits cero y sigue rechazando un identificador malformado. El resultado focal reportado es 2/2; no se repitió aquí. Hashes actuales del modelo/spec: `3F0A6E9BE8C3AFCD6CD91AE71DD9BEE6442B582D6628C04FC22D114FBF52D51A` / `55B67CED3B25A49452E43560E614A4FA6F4D65B9EF008FAB68F28D4F996D3708`.
- **Attempt 13:** el listener local vio 2 resultados y una opción coincidente visible; `selector=PASS_FOCAL`. No siguió a captura Unicode/overflow; el flujo se canceló con postcheck PASS.
- **Attempts 14–15:** la selección y la respuesta del servidor fueron 200. En 14, la métrica móvil no estaba al fondo (`atBottom=false`) aunque el último mensaje seguía visible y el composer visible/habilitado; en 15, estaba al fondo pero `lastMessageVisible=false`. Ambos resultados permanecen focales y cancelaron con postcheck PASS; no se interpretan como falla del servidor.
- **Attempt 16:** selección, captura de código, ruta y título respondieron 200. En cada estado la aserción de texto Unicode se completó sin lanzar error antes de medir scroll. La aserción de título falló después, en una guarda agregada que además exige `window.scrollY===0`; tras cambiar el viewport de móvil a desktop la medición fue `pageScrollY=101`, aunque el contenedor de chat permaneció `atBottom=true` y `lastMessageVisible=true`, con composer visible/habilitado. Como el error cortó la ejecución antes de asignar los agregados finales, `checks.unicode` y `checks.autoscroll` quedan `NOT_RUN` en el recibo, no PASS. El dato no demuestra fallo del autoscroll del chat ni completa la verificación de ausencia de scroll de página bajo viewport fijo. No se generaron capturas por cada mensaje.

En los cinco intentos se observan Open/Search/selección/capturas/Cancel HTTP 200 según el alcance de cada uno; cada operación temporal acabó `CANCELLED` con `OperationId` coincidente. Postcheck exacto focal en los recibos: una operación cancelada, cero Screen/conversación/mensajes. No hubo Confirm. T028 y AC-010-10/11 permanecen `PARTIAL`; la agregación final de Unicode/autoscroll no pasa ni se sustituye por estas etapas focales.

Hashes de recibos/scripts (SHA-256): attempt12 `C3115EB70CE6F3500B669C37E719CC5A9F9E7761CFE7A0F0E11C32D2DDAEA2BC` / `B92B8651F05EDC070C5CEBCE7C1DB8003A43139662001942EDDEBD7878941323`; attempt13 `476BE5B4420A5D476422C7E06D5FA60282190D7C3666A08DF03DCD1F7BCFD5EC` / `90AB4C1896C05D87FF4F9D96FD2ACD5A0E5B956AEEE4BB525D63BE3BE69A51DC`; attempt14 `102ED22194FC94F34CE648460F598E0462BAA0A80AC17D9789617ADE24E0D1F6` / `F14D3355228B1A22477F4E68588435D82CB8A6BAE6550D5D3F6F8165D4168362`; attempt15 `BBCCEF46A4EF2577DE9E4E96AC01935F13614A7D5F80ED03732F3F6EA895F5EE` / `7ED368B8A422037E488D9E990C6134AABF679A58D3CC4A2E3F4C2023D16CF199`; attempt16 `67158E0093BFF065BC979F4AB1B8C7BB19CC5B94055FD84FF359FD142F310E83` / `D6815D8033E3F1BE3203A35CAEF5E71A54EA89E6B7A16596F52F8A3435C3609D`.

### Addendum attempts 12–16 — conciliación del selector GUID y guard de viewport

Se registran juntos los cinco recibos existentes y el fix local ya aplicado; no se repitió ninguna suite ni recorrido.

Attempt-12 encontró dos resultados, uno con nombre/código exacto. `ApplicationId` tenía forma canónica Guid 8-4-4-4-12 de 36 caracteres y pasaba `Guid.TryParse`, pero la expresión regular del consumidor lo rechazaba porque imponía versión UUID RFC. El código corrigió el consumidor para aceptar el Guid canónico de SQL/.NET sin exigir bits de versión/variante, y conserva el rechazo de identificadores malformados. Attempt-13 observó una coincidencia accesible visible. Vitest focal reportado: `screen-registration.models.spec.ts`, 2/2; no se volvió a ejecutar. No se encontró un recibo separado de la consola Vitest, por lo que el resultado se conserva como reportado junto con los hashes de fuente y spec.

Attempts-14/15 observaron estados distintos del chat tras seleccionar: en 14, móvil `atBottom=false` con último mensaje visible; en 15, móvil `atBottom=true` pero último mensaje no visible. No se elevan a PASS completo. En attempt-16 los guards de Unicode se ejecutaron después de la selección y de cada captura Código/Ruta/Título, y no lanzaron excepción; sin embargo, el agregado final del script no se asignó porque la guarda de Título falló primero. El estado de recibo `unicode=NOT_RUN` y `autoscroll=NOT_RUN` se conserva. Al cambiar el viewport de móvil a desktop en la misma operación, el contenedor seguía al fondo y el último mensaje visible; `window.scrollY=101` hizo fallar la condición global del script. Por tanto no se afirma falla del autoscroll interno del chat; sí falta una comprobación completa de ambas propiedades con viewport fijo y recorrido final agregado.

Los attempts 12–16 tienen Cancel `CANCELLED` con OperationId coincidente y postcheck exacto focal: una operación cancelada y cero Screen, conversación y mensajes. Ninguno hizo Confirm. T028/AC-010-10/11 permanece `PARTIAL`; Unicode/autoscroll agregado se mantiene `NOT_RUN`.

Evidencia de este addendum y hashes por intento: el conjunto de resultados/scripts, y el modelo/spec, se registra al pie de este archivo en el corte de Development.

### T028 PO-010-002 — retest con viewport fijo separado (attempts 17/18)

Se ejecutaron dos escenarios aislados con `runLocalQaCase`/A-CHAT, Chromium `159.0.8154.6`, cada uno con el viewport aplicado una sola vez antes de Open; no hubo redimensionamiento dentro de la operación. Preflight SQL estándar antes de cada escenario: PASS `DB=MarVirtualDb_Dev USER=marvirtual_dev EXIT=0`. El flujo fue temporal, usó selector/capturas y terminó con Cancel; no se ejecutó Confirm.

- **Desktop, 1440×900 (attempt 17):** selector devolvió 2 elementos, una coincidencia exacta y GUID válido. Open, búsqueda, selección, captura de Código y Ruta, y Cancel respondieron HTTP 200. En `CAPTURE_ROUTE` el chat estaba al fondo, el último mensaje visible y `pageScrollY=0`, pero el composer no estaba visible (`composerVisible=false`); la guarda detuvo el caso antes de capturar Título. Unicode/autoscroll final se conserva `NOT_RUN`, aunque las métricas previas sí muestran overflow y posición al fondo. Estado focal `PARTIAL`.
- **Móvil, 390×844 (attempt 18):** selector devolvió 2 elementos, una coincidencia exacta y GUID válido. Open, búsqueda, selección, capturas de Código/Ruta/Título y Cancel respondieron HTTP 200. Las aserciones Unicode pasaron. En cada uno de los cuatro estados medidos hubo overflow, chat al fondo, último mensaje visible, composer visible/habilitado y `pageScrollY=0`. Unicode, autoscroll y composer `PASS_FOCAL` para este viewport.

En ambas operaciones, Cancel respondió `200/CANCELLED` con OperationId coincidente. Postcheck exacto, tras preflight fresco en cada escenario: una operación CANCELLED y `Screen/conversation/messages = 0/0/0`. Sin borrado manual ni Confirm. El resultado combinado continúa `PARTIAL` porque desktop no alcanzó Título y falló visibilidad del composer en Ruta; el PASS focal móvil no sustituye la cobertura de ambos viewports ni constituye alta E2E/QA global. Los scripts no generaron capturas de pantalla; la evidencia de este despacho son recibos sanitizados y métricas por estado.

Hashes SHA-256: script desktop `CBC4235CDD920F0B1A673485B8218706F55D239EC9D49FDAD6F898DF660E0066`, resultado desktop `4421C359575B208DA7CC0E289F5112D8A35157B5FA04FF62B7DCE51A679AB4EC`; script móvil `6ACD245F7C4356FB1B90E001E405E5483120332283908794AE9B6BA7C1C72B9B`, resultado móvil `6DEE9D1B4EF39AC225F5F0084CD45C1F8F1D78BB0EA04C9A8B49AD4EFB151F17`.

### T028 attempt 19 — ajuste CSS y retest desktop único

Se añadió al layout aprobado una restricción explícita para la tarjeta y su cuerpo de chat: `.ai-main-card` ahora declara `height/max-height:100%`; `.ai-main-card > .card-body.ai-chat` declara `height:0` con flex grow y scroll propio. No se tocó otro componente ni el runner. CSS SHA-256 `488ACACCEE1434908E9E66CE36743C57C8544360D19A36B705D34867614DE4DE`.

Con viewport fijo 1440×900, tras `node --check` PASS y preflight SQL fresco PASS (`MarVirtualDb_Dev`, `marvirtual_dev`, exit 0), el escenario existente `runLocalQaCase`/A-CHAT observó selector con 2 opciones, una coincidencia exacta y GUID válido. Open, search, selección, Capture Código y Ruta y Cancel respondieron HTTP 200. Después de Route, chat al fondo y último mensaje visible (`hasOverflow=true`, `pageScrollY=0`), pero `composerVisible=false`; el guard se detuvo antes de Title. Por ello Unicode agregado/autoscroll agregado y Title quedan NOT_RUN; composer PARTIAL. El retest no demuestra que la regla CSS haya resuelto la visibilidad. No se capturó rectángulo/screenshot que permita precisar el desplazamiento restante y no se hicieron más cambios ni retests.

Cancel `200/CANCELLED`, OperationId coincidente. Postcheck exacto tras preflight fresco: una operación CANCELLED, `ResultScreenId=NULL`, Screen/conversación/mensajes `0/0/0`. No Confirm ni borrado manual. Resultado desktop PARTIAL.

Script de retest `run-t028-attempt-19-desktop.mjs` SHA `9ECBC0ACE171777C999A2094498E9852C93F6991440A2A40D1734EFE5BB63720`; resultado `attempt-19-desktop-result.json` SHA `FC3B79BE8036B47CB2CCD68C29305DFF3ABD035ACB090A59387F426F842BEA9E`.

#### T028 attempt-19 — cotejo estático posterior del composer

La regla modificada estaba en la hoja enlazada por `AccessAdminPage.styleUrl` (`access-admin-page.ts:95`): `.ai-main-card` tiene altura/máximo de 100%, y `.ai-main-card > .card-body.ai-chat` usa `height:0`, flex 1 1 0, `min-height:0` y scroll vertical propio. El header/footer mantienen `flex:0 0 auto`; el template deja el form/composer al final de la tarjeta, fuera del cuerpo `.ai-chat`, sin condición que lo oculte al avanzar de Ruta a Título. El escenario fijo encontró nuevamente `composerVisible=false` después de CAPTURE_ROUTE, mientras el chat seguía al fondo, el último mensaje visible y `pageScrollY=0`.

Los artefactos disponibles no guardan `getBoundingClientRect()` del card, footer ni input: solo el booleano derivado de width/height e intersección del input con el viewport. Por ello no se puede atribuir con certeza el resultado a altura efectiva indeterminada del padre, clipping o geometría del propio input. El ajuste CSS aprobado no lo resolvió en ese retest y no se aplica una segunda corrección especulativa. Para precisar la causa falta un nuevo registro DOM con rectángulos de card/chat/footer/composer y alturas/overflow de sus padres durante Route; esta evidencia no autoriza otra sesión. Sin más cambio ni intento.

### T028 attempt-20 — geometría DOM de composer fuera de viewport

Se ejecutó una sesión propia A-CHAT en desktop fijo 1440×900 con el layout sin cambios desde attempt-19. El script registró solo rectángulos/dimensiones/overflow de workspace, row, columna, card, header, chat, footer, form, input y ventana; no guardó texto, IDs, token ni secretos. Preflight fresco PASS; búsqueda/selección/capturas de Código y Ruta respondieron HTTP 200; se detuvo en la guarda del composer tras Route antes de Título. No hubo Confirm.

La causa geométrica queda localizada: al seleccionar Aplicación, assistant row/mainColumn/card tienen alto 560 px; card va de y=340 a 900, footer de y=836 a 899 y composer de y=849 a 887. Tras CAPTURE_ROUTE, assistant row sigue alto 560 y termina y=900, pero su mainColumn crece a 677 px (y=340–1017) y el card también a 677 px. El chat pasa de alto 425 a 542 px; footer queda y=953–1016 y composer y=966–1004, fuera del viewport. El workspace mantiene 842 px de alto pero `scrollHeight=959`; la row tiene `scrollHeight=677`. En cada estado chat al fondo y último mensaje visible; `pageScrollY=0`. Por lo tanto el scroll interno del chat sí llega al fondo: lo que rebasa es la columna principal dentro de la fila; card/footer/composer la siguen.

La regla CSS de attempt-19 al card/chat ya estaba activa en este retest, sin cambio de producto. Corregir el crecimiento exige limitar también la columna/relación con la fila (por ejemplo, altura/máximo y encogimiento de la columna contenedora), fuera de los selectores `.ai-main-card`/`.ai-chat`/footer/composer autorizados en este alcance. No se amplió el CSS. T028 desktop queda `PARTIAL`; Unicode agregado, autoscroll agregado y Título `NOT_RUN`; Cancel `200/CANCELLED` exacto y postcheck PASS: operación única, ResultScreenId NULL, Screen/conversación/mensajes 0/0/0. Sin borrado manual.

Resultado: `attempt-20-desktop-result.json` SHA-256 `A432E0DB459741416B6D0D4C5239C101F6D8EB463179133D4903D30E4577F844`; script DOM `run-t028-attempt-20-desktop-geometry.mjs` SHA-256 `1F86EF0810AADA3AE9C6040A8139A229CE566413948B476A9530EC757285BABA`. CSS sin cambios respecto al intento previo, SHA `488ACACCEE1434908E9E66CE36743C57C8544360D19A36B705D34867614DE4DE`.

### T028 attempt-21 — límite de columna padre y retest desktop

Tras autorización PO, se añadió una sola regla de layout en `@media (min-width:561px)` a `.workspace > .row[aria-label="Asistente MarVirtualAI"] > div`: `height:100%; max-height:100%; overflow:hidden`. El contenedor principal queda limitado al alto de su fila de 560 px y ya no expande card/footer al crecer el transcript. Sin cambios de API, runner o estilos visuales. SCSS SHA-256 `C08D052F8AA0D69DC6FA4B6F2A53DD723F772419CD891D7F6E07414DC7C8BBC7`.

Preflight SQL fresco PASS; escenario `runLocalQaCase`/A-CHAT, Chromium `159.0.8154.6`, viewport fijo 1440×900, `node --check` PASS. Selector devolvió dos opciones, una coincidencia HINEBA y ApplicationId Guid válido; Open/Search/Select/Code/Route/Title/Cancel respondieron HTTP 200. Los cuatro estados medidos (selección, Código, Ruta, Título) conservan row/mainColumn/card 560 px (y=340–900), chat 425 px (y=411–836), footer 63 px (y=836–899), form/composer 38 px (y=849–887). En cada estado chat al fondo, último mensaje visible, composer visible/habilitado y `pageScrollY=0`; el chat tiene overflow. Aserciones Unicode `¿`, `á`, `ñ` pasaron para los prompts/datos capturados. Por tanto T028 desktop Unicode/scroll/composer `PASS_FOCAL` para los estados cubiertos.

Cancel `200/CANCELLED` con OperationId coincidente; postcheck exacto tras preflight fresco PASS: una operación terminal, ResultScreenId NULL, Screen/conversación/mensajes `0/0/0`. No Confirm, DML manual ni limpieza de datos ajenos. No se probó commit/guardado. Esto es resultado focal de T028, no PASS global ni QA independiente.

Script DOM `run-t028-attempt-21-desktop-geometry.mjs` SHA-256 `CA52E30871027035A8852768AF1E9217E97E74B8C91E9EF349D12F898A2D806F`; resultado `attempt-21-desktop-result.json` SHA-256 `10A7D51529BF08E2345C77EA1AFFDAEFBF52C50273F0DA4E87F74DC369373F68`.
