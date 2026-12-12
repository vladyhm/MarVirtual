# DEV_REPORT — SPEC 008 Alta de compañía guiada

**Fecha/zona:** 2026-12-08 · America/Mexico_City  
**Responsable:** Developer  
**Nivel:** L3 · **Estado:** desarrollo iniciado por PO-008-002  

## T002 — ruta de captura tipada aislada de búsqueda

Revisé la fuente local de Mantarraya `D:\Proyectos\API_dev\Mantarraya.Auth.Api\Controllers\Rag\RagMarVirtualController.cs` y `RagMarVirtualCompanyRegistration.cs`, más el servicio Angular `MarVirtualWeb/src/app/features/access-admin/services/access-admin-chat.service.ts` y el estado `services/company-registration-flow.ts`.

Hallazgo histórico de T002, anterior a PO-008-003/T016: la ruta existente era `POST /api/RAG-MarVirtual/chat`, con `companyRegistration` metadata. En `RagMarVirtualController.Chat`, tras validar sesión y permiso, esa rama evitaba resolver/Foundry, pero guardaba cada captura como turno mediante `Chat_SaveConversationTurn`; por eso no preservaba el historial. Después PO-008-003 autorizó y T016 implementó la ruta aditiva tipada `/company-registration/v1/capture`, que evita `/chat` y los turnos. Esa ruta se verificó solo en build/tests offline; no en runtime.

La operación de vista separada ya existe en `POST /api/RAG-MarVirtual/company-registration/v1/view` (`OPEN_VIEW`); acciones vigentes `status`, `confirm` y `reject` permanecen separadas. `confirm` sigue siendo el único guardado final autorizado; esta preparación no propone modificarlo ni la autorización. En la rama especial del chat el comando exacto inicia `BEGIN`; respuestas con metadata vigente pasan por `ParseCompanyFields` y `UPDATE`. El parser admite campos etiquetados `Nombre:` o `Código:` en mensajes individuales (`HasName`/`HasCode`), lo que permite el flujo guiado en dos turnos sin crear otra ruta y sin interpretar el texto como query. La petición técnica debe conservar metadata de operación/revisión existente y solo emitir la etiqueta del paso activo; el valor de nombre/código se conserva como valor, no se manda a buscar.

Conclusión histórica de T002: **el dispatcher de `/chat` evita resolver/Foundry, pero no conserva el historial**. La acción posterior T016 resolvió la falta de una ruta aislada. Esto acredita revisión de fuente y tests offline, no versión runtime ni QA; no se hizo login, consulta de datos o llamada al API activo.

Fuentes comprobadas:

- `API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs`: `[Route("api/RAG-MarVirtual")]`, `[HttpPost("chat")]`, autorización y branch temprano (líneas 13–38).
- `API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualCompanyRegistration.cs`: `/company-registration/v1/view`, `status`, `confirm`, `reject`, dispatcher `BEGIN`/`UPDATE` y parser individual (líneas 14–52, 162–212, 245–301).
- `API_dev/Mantarraya.Auth.Api/Data/RagMarVirtualRepository.cs`: `CompanyRegistrationAsync` ejecuta `MARVIRTUAL.Chat_CompanyRegistration`; guarda el turno vía `MARVIRTUAL.Chat_SaveConversationTurn`.
- Angular ya expone `/RAG-MarVirtual/chat` en `AccessAdminChatService.sendMessage()` y adjunta metadata de alta al submit desde `AccessAdminPage.sendMessage()`.

## T003 — inventario de fuentes visuales PreClinic

Fuentes exactas y criterios que se cotejarán:

| Elemento | Original Angular PreClinic | Clases/estado de referencia | Registro de baseline |
|---|---|---|---|
| Timeline, filas Nombre→Código | `Plantilla/angular/src/app/features/pages/pages/timeline/timeline.component.html` (estructura repetida; fila visible desde aprox. línea 53) | `.d-flex.align-items-center`; contenido `.border-start.ps-4.py-4.border-circle.position-relative`; texto de contenido hermano del círculo; `timeline-date` min-width 86px cuando hay columna previa | La estructura está verificada por fuente. El círculo se define en `Plantilla/angular/src/assets/css/style.css` `.border-circle::before`: 24×24px, glyph Font Awesome 8px, borde 1px, `border-radius:50px`, left −13px, vertical center; gris `#CED1D7`. La plantilla no tiene estado completado verde. El único cambio específico de Success es requisito aprobado; token fuente PreClinic `--success: #27AE60` en `_variables.scss`. No cambiar geometría ni glyph. |
| Alerts with Border | `Plantilla/angular/src/app/features/pages/ui-interface/base-ui/alerts/alerts.component.html`, sección correspondiente alrededor de 181–210 | Info: `alert alert-info alert-dismissible border border-info`; Success: `alert alert-success alert-dismissible border border-success`; mantener clases contextuales y borde, sin botón de cierre para alerta persistente | Modo chat usa Info, captura/error recuperable Success. |
| Botón Guardar | `Plantilla/angular/src/app/features/pages/ui-interface/base-ui/buttons/buttons.component.html`, sección Outline Buttons; HTML original `Plantilla/html/html/ui-buttons.html` | `btn btn-outline-success` | Heredar estados Bootstrap/PreClinic foco, hover y `disabled`; no agregar CSS alterno. |
| Botón Cancelar | mismo original Angular/HTML | `btn btn-outline-primary` | Alinear a la derecha del encabezado, conservar estados originales. |
| Chat Faro de referencia | SPEC007 runtime Tester r8 `handoffs/007-alta-compania-chat/evidence/TEST-ui/TEST-IAB-r8-20261207.json` | Inter cargada y viewport reportado 1440×900 / 390×844 para botones/cajas SPEC007 | Referencia histórica útil para el shell/chat; no es una captura de Timeline/Alerts SPEC008 ni nueva QA. |

T003 **PARCIAL (medición local Developer; sin QA Tester ni runtime)**: se cotejó el fixture contra la plantilla PreClinic y Angular Faro a 1440×900 y 390×844, con computed, hover, foco de teclado y disabled. Tras el ajuste local, los colores Info/Success, los estados normales/hover/disabled de botones y la geometría del Timeline coinciden. El cálculo de `outline-width` en foco difiere (PreClinic 3px con `outline-style:none`; Angular 0px; ambos sin trazo visible). El marcador completado usa el verde aprobado. T008/T009 siguen parciales hasta el cotejo visual en candidata y la comprobación independiente.

## Tabla de seguimiento

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Cotejar fixture de tres conversaciones y guardas | Developer | T004 documental completada; no se consultaron ni alteraron datos | Aplicar la baseline documentada en una sesión sintética autorizada antes/después del flujo, sin borrar/restaurar datos ajenos |
| Preflight API referencia activa (T015) | Developer | Completada como gate previo por revisión de Coordinator; pruebas/candidato post-cambio quedan para T011/T012 | Conservar evidencia de snapshot/mapeo/build base; no ejecutar Preparar/Enviar sin autorización |
| Captura tipada sin mutar historial (T016) | Developer | Implementada localmente; API build y contrato offline pasan; sin API/SQL runtime ni despliegue | Conservar local; candidata y smoke quedan en T011/T012 |
| Apertura por + y comando (T005) | Developer | Integrada localmente; `/view` valida permiso server-side por contrato; runtime sin verificar | Verificar permiso y apertura en candidata autorizada |
| Captura Nombre→Código (T006) | Developer | Integrada localmente a `/capture`; 65 pruebas focales pasan; no hay smoke/runtime/QA | No marcar PASS hasta T011/T012 y QA; verificar que campos no se vuelven turnos |
| Baseline visual T003 | Developer | Medición local parcial en 1440×900 y 390×844; diferencias visibles corregidas; resta diferencia numérica de outline no visible y validar candidata | Conservar capturas/computed y dejar T003/T008/T009 sin PASS hasta candidata y cotejo independiente |
| Resolver baseline/control de datos (T004) | Developer | Diseño documental completado; sin fixture ejecutado ni escrituras | Tester mide antes/después en datos sintéticos aprobados; detenerse si no son identificables como sintéticos o no existe reset/retención aprobados |
| Mantener QA independiente sin resultado anticipado | Tester | Sin candidata; baseline local T003 existe, pero no es QA visual de Tester | Ejecutar matriz en candidata autorizada tras T012; conservar reporte propio |

Durante T002/T003 no se ejecutaron pruebas ni hubo login/SECRET/SQL o cambios API/persistencia/autorización/datos. Posteriormente, las pruebas locales del estado UI se ejecutaron según el addendum siguiente; esa evidencia no cambia los límites de T002/T003.

## T004 — baseline y control no destructivo de los tres historiales

Este entregable define una medición, no ejecuta una lectura funcional contra DEV ni altera datos. El punto de medición es la sesión sintética ya autorizada, antes de iniciar el flujo y después de Cancelar o de una confirmación exitosa. Se conservan los tres elementos de la lista ya presentes, en el orden que devuelve `POST /api/RAG-MarVirtual/conversations/list`, y la conversación seleccionada actual; no se crea una cuarta conversación ni se seleccionan IDs de otros usuarios.

Baseline estructural por conversación, en orden de lista y de mensajes:

1. Lista: `conversationId`, `title`, `updatedAt`; además, el índice/posición ordinal de cada fila.
2. Selección: `selectedConversationId` antes y después.
3. Detalle abierto mediante `POST /api/RAG-MarVirtual/conversations/open` para cada uno de esos tres IDs: secuencia ordenada de mensajes con `role`, `content`, `intent`, `createdAt` y `presentation` (incluidos sus fragmentos y referencias estructuradas). En evidencia se conservará únicamente una huella SHA-256 de la serialización JSON canónica de cada secuencia y de la lista, no el contenido. El contrato Angular `RagChatMessage` no tiene `messageId`; por ello no se afirmará equivalencia por ID de mensaje. Si la respuesta real expone un identificador estable adicional, se añadirá al tuple únicamente tras verificarlo, sin inferirlo.
4. Estado local que no debe mutarse: las seis ranuras del clipboard de referencias, cada una con su referencia estructurada o `null`; texto del composer y rango de selección/cursor. Se comparan exactamente en la misma instancia Angular.

Comparación: tomar la baseline en memoria/UI y por las dos rutas de lectura anteriores; al Cancelar, repetirlas en el mismo contexto limpio y exigir coincidencia exacta de los tres `conversationId`, orden, selección, huellas completas de secuencia de mensajes y ranuras de clipboard; el composer debe restaurar texto y cursor conforme al SPEC. Tras confirmación exitosa, exigir que los tres historiales previos y su selección permanezcan, y admitir únicamente el mensaje final de confirmación que la reconciliación vigente agrega después de `COMMITTED` al chat seleccionado; no permitir que Nombre/Código ni mensajes de captura aparezcan como turnos. En ambos casos no basta con igualar conteos. No guardar texto de mensajes en reportes, capturas o logs. No usar `context/clear`, reset, SQL ni mutaciones para preparar o “restaurar” la baseline. Un error de lectura deja la comprobación BLOQUEADA, no se sustituye por datos fabricados.

Guardas: el alcance no acredita que exista hoy una cuenta/conjunto de conversaciones QA sintéticos para ejecutar esta comparación; la ejecución requiere que Tester identifique en su sesión autorizada tres conversaciones de prueba y aplique el método sin compartir contenido. T004 queda completada como diseño de medición no destructivo, no como validación de aceptación SC-005.

## T015 — preflight de referencia activa API (solo lectura)

Se trajo una referencia a una carpeta nueva conforme a `handoffs/WORKFLOW.md` y `C:\Users\vlady\Mantarraya-Dev-Acceso\LEEME-CODEX.md`, sin sobrescribir el código Windows. Carpeta de evidencia: `D:\Proyectos\API_dev\comparaciones\spec008-t015-20261208-171239\`. Archivo `Mantarraya-Mac-reference.tar.gz`, SHA-256 `59F8D0C0C3272C426F23D415A1517807888DC8687D23647BD9A233E742921CD2`; extracción: `referencia-mac\`. No se ejecutó Enviar ni Preparar, no se cambió la API activa y no hubo cambios de fuente.

Mapa contrastado con la estructura Docker oficial:

| Código oficial Windows | Ruta de referencia Mac | Resultado de fuente (excluye `bin`, `obj`, `.git`, `.vs`, `artifacts`, `packages`) |
|---|---|---|
| `API_dev/Mantarraya.Auth.Api` | `MarVirtualPlatform/API/Mantarraya.Auth.Api` | 117/117 archivos de referencia idénticos; 17 archivos adicionales solo locales; 0 diferentes y 0 Mac-only. Los adicionales incluyen configuración/archivos de entorno y perfiles locales, no se incorporan a un paquete. |
| `API_dev/Utilerias` | `MarVirtualPlatform/API/Utilerias` | 6/6 idénticos; no hay diferencias. Es una carpeta de plantillas HTML y no contiene `.csproj` que pueda compilarse por separado. |
| `Hineba/Shared/Hineba.AlphaInventory` | `Hineba/Shared/Hineba.AlphaInventory` | 2/2 idénticos; no hay diferencias. |

Manifiesto fuente-only `D:\Proyectos\API_dev\comparaciones\spec008-t015-20261208-171239\t015-source-only-summary.json`, SHA-256 `561FF025EF242D3252CEAC2F7F8B34226694C295B472555919740837BFCB4497`. El manifiesto inicial detallado también se conserva; incluía `bin/obj` locales por su alcance inicial, así que las cifras de diferencias de fuente se toman del resumen fuente-only. `D:\Proyectos\API_dev` no tiene un repositorio Git verificable (`git status`: “not a git repository”); no se inventa commit ni rama. `Utilerias` no es un proyecto .NET independiente.

Verificaciones técnicas no funcionales: `dotnet build API_dev/Mantarraya.Auth.Api/Mantarraya.Auth.Api.csproj --no-restore -v:q` terminó con 0 errores y 58 advertencias existentes (incluye alertas NU1902/NU1903 de ImageSharp y advertencias de nulabilidad). `dotnet build Hineba/Shared/Hineba.AlphaInventory/Hineba.AlphaInventory.csproj --no-restore -v:q` terminó con 0 advertencias y 0 errores. El intento de compilar `API_dev/Utilerias/Utilerias.csproj` no pudo ejecutarse porque el archivo de proyecto no existe; no se reporta como compilación válida. En ese punto no se corrieron pruebas funcionales ni regresiones; permanecen para T011/T012. La instantánea permite comparar fuentes y compilar localmente, pero no constituye una candidata aprobada ni habilita despliegue. T016 quedó autorizada después por PO-008-003.

T015 queda **completada como gate previo a cambios de fuente**, según la revisión de Coordinator: referencia/mapeo/manifiesto y build base están documentados. Las regresiones funcionales y el candidato quedan para T011/T012. No se ejecutó `Empacar`, `Preparar` ni `Enviar`; la API activa no se modificó.

## T016 — análisis de bloqueo previo a PO-008-003

Antes de PO-008-003, la única operación que creaba `CompanyRegistrationOperations` era `BEGIN` de `MARVIRTUAL.Chat_CompanyRegistration`; requería `Question`/`Answer` y llamaba a `MARVIRTUAL.Chat_SaveConversationTurn`. `OPEN_VIEW` creaba/reutilizaba una vista, no una operación; `UPDATE` exigía OperationId y Revision preexistentes. No se podía iniciar una propuesta nueva sin mutar el historial usando solo el API/SP disponible. Después PO-008-003 autorizó una acción aditiva solo en DEV local. Su implementación y límites se documentan abajo.

La propuesta técnica mínima era añadir al SP existente `MARVIRTUAL.Chat_CompanyRegistration` un action `BEGIN_CAPTURE`, que reusa sus locks por nonce, propiedad del operador, rotación de vista/expiración e idempotencia, exige una conversación existente y no crea conversación ni ejecuta `Chat_SaveConversationTurn`. Es preferible a un SP dedicado porque conserva las invariantes transaccionales e idempotencia existentes. Tablas operativas: `MARVIRTUAL.CompanyRegistrationViews` y `MARVIRTUAL.CompanyRegistrationOperations`; no `MARVIRTUAL.ChatConversations`/mensajes. PO-008-003 autorizó esta acción aditiva en código DEV local, sin autorizar DDL adicional, `Preparar` ni `Enviar`.

Pruebas para T011/T012: reintento del mismo nonce/request ID produce una sola vista/operación; nonce nuevo vence solo operación pendiente previa; usuario/conversación ajena y falta de permiso se deniegan; cambio de campo conserva revisión/validación; comparación estructural de los tres historiales prueba cero cambio de ID/orden/contenido y cero invocación a `Chat_SaveConversationTurn`; prueba de que `CONFIRM` conserva su contrato/guardado e idempotencia; rollback funcional retira solo el action/endpoint aditivo, sin revertir ni tocar filas, y las tablas actuales permanecen intactas. T016 por sí sola no acredita esos casos de integración.

Decisión de Coordinator para SC-005: al Cancelar se exige igualdad exacta; en éxito se preservan los mensajes previos y se permite únicamente la confirmación final reconciliada tras `COMMITTED` en el chat seleccionado. Nombre/Código no deben guardarse como turnos. Así se conserva `/confirm` y su comportamiento vigente. Esta regla se usará como criterio T004/T010; no es evidencia QA.

## T016 — acción tipada local `BEGIN_CAPTURE`

Cambios locales autorizados en T016:

- Se agregó `BEGIN_CAPTURE` como action aditivo del SP `MARVIRTUAL.Chat_CompanyRegistration`. Acepta solo una conversación/view/nonce/request ID existente y un primer valor de Nombre. Revalida dueño y permiso CHAT mediante `Chat_AssertFaroAdmin`, sincroniza por lock de nonce, reusa operación para el mismo `(ViewId, ClientRequestId)`, vence propuesta pendiente previa de esa vista y crea una fila técnica en `MARVIRTUAL.CompanyRegistrationOperations`. Valida requerido, límite de 100 unidades UTF-16 y duplicidad del nombre. La ruta no inserta ni modifica turnos ni crea conversaciones.
- Se añadió `POST /api/RAG-MarVirtual/company-registration/v1/capture`. El contrato fail-closed permite un inicio con `field=name` sin operación/revisión, o actualización con operación/revisión positiva y un solo campo `name`/`code`. Ambos despachan exclusivamente a `BEGIN_CAPTURE` o `UPDATE` del SP, y devuelven snapshot/error tipado; no llaman al endpoint `/chat`, `SaveConversationTurn`, query resolver ni Foundry. El SP actual hace la validación de nombre/código y sigue protegiendo las escrituras con el permiso efectivo.
- Se expuso la firma `CompanyRegistrationCaptureRequest` y `AccessAdminChatService.captureCompanyRegistration()` con serialización exacta; la integración posterior T006 llama al servicio desde el componente. Las pruebas locales no verifican el API activo.
- No se cambió el schema, permisos/policy, acción `/confirm`, transacción final, reconciliación, API runtime ni datos; no hubo conexión SQL, `Preparar`, `Enviar` o despliegue. Las pruebas son offline y no prueban ejecución SQL.

Verificaciones ejecutadas:

| Verificación | Resultado |
|---|---|
| `dotnet run --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj --no-restore -- --spec008-company-capture-contract D:\Proyectos\API_dev` | 27/27 PASS; validaciones de forma, guardas, lock/replay, orden Nombre→Código y contrato estático de ruta/SP; cero SQL/API calls. |
| `npx ng test --watch=false --include src/app/features/access-admin/services/company-registration-api.spec.ts` en `MarVirtualWeb` | 5/5 PASS; ruta y payload exactos de inicio/actualización. Advertencia preexistente: import CSS no superior en `company-registration-preclinic.scss`. |

Limitaciones: T011 debe validar regresiones locales adicionales; T012 exige manifest/candidata y smoke DEV aprobados. No se probó el SP contra SQL ni la autorización en runtime; T006/T010/T013 siguen sin PASS funcional y Tester debe comprobar cero cambios de historial con los criterios de SC-005 corregidos arriba.

Hashes SHA-256 de archivos T016:

| Archivo | SHA-256 |
|---|---|
| `API_dev/DataBase/RAG-MarVirtual/SPEC007/001_CompanyRegistration.sql` | `5676F9F653A6A988E9AFA4D059724357610F5061D0DE62DBA9B091AFFD5BE8E3` |
| `API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualCompanyRegistration.cs` | `F517141C836AAEEAAF984E767BEF53CA9A26A94C982B71ECED7848164999FC54` |
| `API_dev/Mantarraya.Auth.Api/Models/RagMarVirtual/CompanyRegistrationContracts.cs` | `608AF68FC85291266E182E18F455CEC7BED7B5541932E19CAF5700F961C2FDF7` |
| `API_dev/Mantarraya.Auth.Api.Tests/Program.cs` | `8234E127DB07EC18135011E9B9BBC3705F3A49AF0289F12660C3332F9FA1447F` |
| `API_dev/Mantarraya.Auth.Api.Tests/Spec008CompanyCaptureContractTests.cs` | `B8E9F302C401772BC5547986862DA179C264959FF0F0E10C38635397085ECE36` |
| `MarVirtualWeb/src/app/features/access-admin/models/company-registration.models.ts` | `068DF49347E9F1C1730EC71CB6CDEB73F2806797E1C129212921538ED621C5FD` |
| `MarVirtualWeb/src/app/features/access-admin/services/access-admin-chat.service.ts` | `6934A8F6A8E241584E511D94EA6A00FF67ACF27728978EA2B87638B001AAA574` |
| `MarVirtualWeb/src/app/features/access-admin/services/company-registration-api.spec.ts` | `8B2C693A4CB93FD297B119B00C384EAAF8D0E2221005A7D0A8409ECA5E6C778D` |

## Avance de UI Angular autorizado — T005/T008/T009 y validación local

En `MarVirtualWeb` implementé una superficie guiada Angular local: tras enviar el comando exacto, intercepta el submit y abre la vista «Capturando compañías» sin llamar a `sendMessage`; preserva localmente `selectedConversationId`, `messages`, selección y borrador de referencias; oculta de forma condicional la lista de conversaciones y la caja de relaciones sin reconstruir sus señales; cambia encabezado/alerta de Info a Success; adapta el composer a prompts Nombre→Código; presenta el Timeline con las clases de PreClinic y la marca verde con el token `--success`; ofrece Cancelar local; valida requerido y límites de 100/50 unidades UTF-16 sin truncar. Las modificaciones están en:

| Archivo | SHA-256 |
|---|---|
| `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts` | `05CEF0531531670CC3750C731FAC37E7A7125B564F2D5743483FA6E78D1878EF` |
| `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html` | `EAF265A97FC0BE66DE618A06CB601023B701AD6FA969906512BB13652BABF39F` |
| `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.scss` | `6414FDAA68E111DA19BE2AE05855A2319451744B05AF8DE8ABE5871B8D1D9566` |
| `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.spec.ts` | `AE4B3B3EB0FF121D988243B7DAC04766C71E649BCE1C1492C2A0AC2C929CD563` |

Resultado técnico local del hito inicial de UI: 29/29 PASS. Ese resultado quedó superado por la corrida focal actual de **65/65** registrada al final. Una invocación anterior de Vitest sin bootstrap de Angular falló al inicializar TestBed; se usó el runner Angular CLI del proyecto. El build local reportó el `@import` y excesos de presupuesto previamente anotados. No hubo login ni QA Tester.

**T005/T008/T009 PARCIALES, no terminadas.** La fuente local abre mediante `/view`, captura mediante `/capture` y presenta Guardar conectado al `/confirm`; no se ha probado el runtime. T003 midió estilos en escritorio/móvil y corrigió diferencias visibles de Info, botones y pseudo-elemento Timeline en el fixture local; conserva la diferencia calculada no visible del outline de foco. No reportar QA PASS.

El inicio conserva el composer en memoria; Cancelar restaura borrador/cursor y no altera mensajes/selección en las pruebas. T006 está integrada en fuente local, pero no tiene PASS funcional hasta T011/T012 y QA Tester. T010 requiere evidencia SC-005 contra el servicio. T007 valida localmente campos requeridos/límites; falta runtime. T003 permanece parcial: el fixture local ya no muestra diferencias visibles en los estilos comparados, pero sigue pendiente la validación en candidata y el delta calculado del outline. T008/T009 también siguen parciales.

## Integración local posterior al gate API

La rama antigua de `/api/RAG-MarVirtual/chat` pasa por el alta antes de query resolver/Foundry, pero `ProcessCompanyRegistrationChat` persiste cada paso en `Chat_SaveConversationTurn` y no debe usarse. T015 fue completada y PO-008-003 autorizó un action aditivo; T016 lo implementó localmente como se detalla arriba. La ruta `/company-registration/v1/view` solo abre vista, mientras que `/capture` guarda propuesta técnica sin turnos. La API activa no se actualizó.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| T015 referencia activa | Developer | Completada como gate por Coordinator | Regresiones funcionales y candidato exacto quedan en T011/T012; sin Enviar |
| Integrar captura T006 local | Developer | Implementada con `/view` y dos `/capture`; pruebas Angular 65/65 y build pasan; sin despliegue ni runtime | Mantener sin PASS hasta T011/T012 y QA; no usar `/chat` para campos |
| Validar SC-005 al confirmar | Tester | Integración recarga historial tras COMMITTED; prueba local comprueba que no añade turnos de campos y muestra una sola confirmación | En candidata/fixture autorizado verificar hashes/IDs/orden previos y la única confirmación final; Cancelar debe preservar exactamente el baseline |
| T011 pruebas de regresión | Developer | Suite Angular completa 104/104 PASS; focal SPEC008 65/65 PASS; contrato API offline SPEC008 previo 27/27 | Mantener separado de runtime/candidata; Coordinator concilia el estado global T011 con regresiones restantes |
| T012 smoke/candidata | Developer / custodio DEV | Bloqueada: build local no identifica ni despliega una candidata activa | Resolver la puerta de candidata/preparación según WORKFLOW y ejecutar smoke en el destino DEV autorizado; no ejecutar login hasta esa autorización de candidato |
| Usar baseline T003 para paridad visual | Developer / Tester | Fixture local medido; diferencias visibles corregidas; no QA Tester ni candidata | Verificar la misma referencia y estados en candidata y registrar delta de outline/foco |
| Medir T004 en sesión sintética | Tester | Método documental listo; no se ejecutó baseline y no se alteraron datos | Medir antes/después con tres conversaciones QA identificadas como sintéticas usando `list/open`; no guardar contenido ni usar reset/SQL |
| Mantener T006/T010 sin PASS funcional | Coordinator / Tester | T006 integrada localmente; T010 requiere contraste SC-005 en candidata; no hay smoke ni QA funcional | Preparar T011/T012; Tester verifica cancelación, commit e historiales conforme al baseline, sin inferir PASS por tests offline |

## Actualización Developer — integración local T006 / T010

Fecha: 2026-12-08 (America/Mexico_City). Se integró el contrato de captura tipada en el componente local, sin cambiar `/confirm`, autorización ni política, sin desplegar y sin ejecutar login, SQL ni API runtime:

- `startCompanyRegistration()` llama primero a `/company-registration/v1/view`; la UI solo abre si la respuesta valida una vista vigente.
- El primer campo Nombre y el siguiente Código llaman por separado a `/company-registration/v1/capture`. Las capturas no pasan por `/chat` ni se añaden a `messages`.
- Un cambio de dato invalida la confirmación anterior; Guardar invoca el `/confirm` existente con la revisión vigente. Rechazar/Cancelar usa la operación de rechazo ya existente y no añade turnos de Nombre/Código.
- Ante respuesta ambigua de captura no hay reenvío automático. Se bloquea la edición y el reintento explícito reutiliza `ClientRequestId`; para una operación existente consulta primero `status`. El inicio ambiguo reusa la misma clave idempotente.
- Tras `COMMITTED`, la UI recarga el historial seleccionado. Añade la confirmación final solo si la respuesta de historial aún no la contiene; esto no acredita que los mensajes previos permanezcan sin cambio en servidor.

Verificaciones locales ejecutadas:

| Comando | Resultado | Alcance |
|---|---|---|
| `npx ng test --watch=false --include src/app/features/access-admin/services/company-registration-flow.spec.ts --include src/app/features/access-admin/pages/access-admin-page.spec.ts --include src/app/features/access-admin/services/company-registration-api.spec.ts` | 3 archivos, **65/65 PASS** (corrida final 2026-12-08) | Unit/integración Angular sintética: captura/errores, edición y resumen vigente, doble submit/idempotencia, cancelar tras resultado ambiguo, sin reenvío automático. No cubre API viva, SQL, sesión ni baseline de historial real. |
| `npx ng build` | **PASS**; `dist/marvirtual-faro` | Build local; warnings existentes: `@import` fuera de nivel superior, bundle inicial excede presupuesto 45.79 kB, SCSS login 2.12 kB y access-admin 1.75 kB sobre presupuesto. No se publicó ni desplegó. |
| `dotnet run --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj --no-restore -- --spec008-company-capture-contract D:\Proyectos\API_dev` | **27 passed, 0 failed** | Contrato offline del API/SP; no llamadas a SQL ni API runtime. Persisten advertencias de paquetes ImageSharp conocidas. |
| `dotnet build D:\Proyectos\API_dev\Mantarraya.Auth.Api\Mantarraya.Auth.Api.csproj --no-restore` | **Compilación correcta, 0 errores** | Build API local; seis advertencias NU1902/NU1903 preexistentes del paquete ImageSharp. No desplegado. |

SHA-256 actual de fuentes relevantes y artefacto local:

| Archivo | SHA-256 |
|---|---|
| `API_dev/DataBase/RAG-MarVirtual/SPEC007/001_CompanyRegistration.sql` | `5676F9F653A6A988E9AFA4D059724357610F5061D0DE62DBA9B091AFFD5BE8E3` |
| `API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualCompanyRegistration.cs` | `F517141C836AAEEAAF984E767BEF53CA9A26A94C982B71ECED7848164999FC54` |
| `API_dev/Mantarraya.Auth.Api/Models/RagMarVirtual/CompanyRegistrationContracts.cs` | `608AF68FC85291266E182E18F455CEC7BED7B5541932E19CAF5700F961C2FDF7` |
| `API_dev/Mantarraya.Auth.Api.Tests/Program.cs` | `8234E127DB07EC18135011E9B9BBC3705F3A49AF0289F12660C3332F9FA1447F` |
| `API_dev/Mantarraya.Auth.Api.Tests/Spec008CompanyCaptureContractTests.cs` | `B8E9F302C401772BC5547986862DA179C264959FF0F0E10C38635397085ECE36` |
| `MarVirtualWeb/src/app/features/access-admin/models/company-registration.models.ts` | `068DF49347E9F1C1730EC71CB6CDEB73F2806797E1C129212921538ED621C5FD` |
| `MarVirtualWeb/src/app/features/access-admin/services/access-admin-chat.service.ts` | `6934A8F6A8E241584E511D94EA6A00FF67ACF27728978EA2B87638B001AAA574` |
| `MarVirtualWeb/src/app/features/access-admin/services/company-registration-api.spec.ts` | `8B2C693A4CB93FD297B119B00C384EAAF8D0E2221005A7D0A8409ECA5E6C778D` |
| `MarVirtualWeb/src/app/features/access-admin/services/company-registration-flow.ts` | `D866F2F5C44197019FFA9F7D10E9855FB5788CE6CD9635E36E6E14FC86830A6F` |
| `MarVirtualWeb/src/app/features/access-admin/services/company-registration-flow.spec.ts` | `C201BD5F88DD5DE660DC165D16704F52EC4F5DE2E1897CEFDDF58F2212F6FA4D` |
| `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts` | `07A96C1451740B6CBC2164A2FB8E6D67B678045172460F1DEEDC3A9D1321540D` |
| `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html` | `E7DD3FC0498BE34E5D782EDA3DA118F13AB65ED2F353F3D1F793BE18A5EF1943` |
| `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.spec.ts` | `C2D77FC2355D1667DA4B2941A1E3E54714B174BB360D925BFD452D54D173F2A6` |
| `MarVirtualWeb/dist/marvirtual-faro/browser/chunk-AZIXZ7OK.js` | `F9032DD58C4000EC184A11BA0D503A0DC09BEA2FB9632F5B32C4FB2BF6772FB5` |
| `MarVirtualWeb/dist/marvirtual-faro/browser/styles-ZM567Y3F.css` | `3241A2B61CBEA539057153B917D58B45F6AD9A3568A725E68BF5FBD56CC2BF43` |
| `API_dev/Mantarraya.Auth.Api/bin/Debug/net8.0/Mantarraya.Auth.Api.dll` | `82082E09F25DF8A9ACAF82E1519D855F33BCE3932F5028D303467F9051A9FA2E` |

Estado: **T006 implementada y verificada solo en pruebas/build local; T010 parcialmente cubierta en cliente; ambas sin PASS funcional** hasta validación de T011/T012 y Tester en candidata/fixture autorizado. No se verificó runtime, autorización real, persistencia SQL, identidad de candidata ni conservación de historiales del servidor. T003/T008/T009 continúan parciales; el cotejo local no muestra diferencias visibles en alertas/botones/geometry, pero falta candidata y se conserva el delta calculado de outline en foco.

## Estado vigente Developer — corrección visual local T003/T008/T009 y T011

Fecha: 2026-12-08 · America/Mexico_City. Se limitó la aplicación de los parciales originales PreClinic al flujo guiado mediante `.company-registration-visual-surface`; la caja de chat y cabecera reciben esta clase solo durante el alta. Fuentes: `Plantilla/angular/src/assets/scss/components/_buttons.scss`, `_alert.scss` y reglas compiladas originales `Plantilla/angular/src/assets/css/style.css` (botones, alertas y `.border-circle::before`). El markup conserva las clases contextuales existentes. El marcador del paso completado conserva el estado verde aprobado.

Se ejecutó nuevamente `node capture-metrics.cjs`: cuatro capturas (PreClinic original y Angular local, 1440×900 y 390×844), incluyendo computed, hover, foco de teclado y disabled. En ambos tamaños coinciden los colores/fondos de Alert Info y Success, tipografía/tamaño y estados normal/hover/disabled de botones, así como contenido/geometría del pseudo-elemento Timeline. Delta numérico conservado: `outline-width` calculado de 3px en PreClinic (con `outline-style:none`) frente a 0px en Angular; ninguno dibuja contorno. La diferencia de color/borde verde del marcador completado es el estado aprobado. Las capturas son fixtures locales, no ejecución Angular autenticada ni QA Tester.

Verificación final local de UI: las tres suites focales de Angular pasaron **65/65**; `npx ng build` finalizó correctamente en el corte anterior. Advertencias: imports Google Fonts bajo `@scope`, bundle inicial 553.30 kB frente a 500 kB, y excesos existentes de presupuesto en SCSS login/access-admin. Sin login, SECRET, SQL, API runtime, candidata DEV ni despliegue.

| Archivo/evidencia | SHA-256 |
|---|---|
| `MarVirtualWeb/src/assets/template/company-registration-preclinic.scss` | `C508560FE6E58748D99275BD8F9BCFCFD6D71BF7BB69A521FEDC7E3CD06A14F2` |
| `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html` | `22000D58734E88D1E32846774B549FBBBC41E94816EDFF7FB947250F9AFCC523` |
| `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.scss` | `2AF0FE0481107991C6FDBD4367D3F7FD493E4C2159452036F05E33B0B296A330` |
| `MarVirtualWeb/src/app/features/access-admin/services/company-registration-flow.spec.ts` | `203FB9442FDDFA763ED551D55538CF77F032EEC4D9CC5BF62A6B4B6E5FFD1C72` |
| `MarVirtualWeb/dist/marvirtual-faro/browser/styles-ZM567Y3F.css` | `3241A2B61CBEA539057153B917D58B45F6AD9A3568A725E68BF5FBD56CC2BF43` |
| `handoffs/008-alta-compania-guiada/evidence/T003-DEV-local-20261208/angular-1440x900.png` | `45E4652E12880EC0BBBABDAFC71FBA2171EFE9E3CC3AA054130003CB5314316C` |
| `handoffs/008-alta-compania-guiada/evidence/T003-DEV-local-20261208/angular-390x844.png` | `AEF2D1A45403131C730B7B0B7AC9E7359F36E7946C594BDBBDF8C90AB589A41B` |
| `handoffs/008-alta-compania-guiada/evidence/T003-DEV-local-20261208/original-1440x900.png` | `5DBC12CFC19D0D96C0A7B729F64A7B3F41852487D50FC116EE23654B66C0ED0F` |
| `handoffs/008-alta-compania-guiada/evidence/T003-DEV-local-20261208/original-390x844.png` | `3286C69E8046E3957C1EBEE2FFBC62772876BF8C41A81484717B98F4F4BDBD3C` |
| `handoffs/008-alta-compania-guiada/evidence/T003-DEV-local-20261208/angular-1440x900.json` | `1AD5FD99A916D66C871C4B91DD24B07D4D320A77278B0ABB17D05C8062CCE222` |
| `handoffs/008-alta-compania-guiada/evidence/T003-DEV-local-20261208/angular-390x844.json` | `B1AD723168A86B523C19223DDD41C5515F94A10EC902B6F8BD7CA87189AF5951` |

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Validar estilos en candidata | Tester | Pendiente de candidata aprobada; no QA independiente realizado | Cotejar los mismos componentes/estados y registrar el delta de foco |
| Completar T003/T008/T009 | Developer / Tester | Parcial: fixture local corregido, candidata y revisión independiente pendientes | Mantener fidelidad al original PreClinic y no declarar PASS por fixture |
| Completar T011 | Developer | Corrida histórica 94 PASS/9 FAIL; fixture corregido después y suite vigente 104/104 PASS | Mantener runtime fuera de esta verificación; Coordinator concilia el alcance restante de T011 |

## Complemento Developer — residual T011 y foco computed

Fecha: 2026-12-08 · America/Mexico_City. Se revisó la declaración original `.btn:focus-visible` de `Plantilla/angular/src/assets/css/style.css` (color/fondo/borde de hover, `outline:0` y `--pr-btn-focus-box-shadow`). En PreClinic y Angular los botones aceptan foco de teclado y el `box-shadow` coincide exactamente: `rgba(39, 174, 96, 0.5) 0px 0px 0px 0px`; `outline-style` es `none` en ambos. El ancho CSS calculado es 3px en PreClinic y 0px en Angular, sin trazo visible en cualquiera. Se conserva la regla original sin inventar un ajuste para igualar un valor que no produce diferencia visual.

Se repitieron las capturas desktop/móvil con `node capture-metrics.cjs`: 4/4 casos. JSON actual: `angular-1440x900.json` SHA-256 `1AD5FD99A916D66C871C4B91DD24B07D4D320A77278B0ABB17D05C8062CCE222`; `angular-390x844.json` SHA-256 `B1AD723168A86B523C19223DDD41C5515F94A10EC902B6F8BD7CA87189AF5951`. Capturas PreClinic actualizadas: 1440×900 `5DBC12CFC19D0D96C0A7B729F64A7B3F41852487D50FC116EE23654B66C0ED0F`, 390×844 `3286C69E8046E3957C1EBEE2FFBC62772876BF8C41A81484717B98F4F4BDBD3C`.

Se agregaron casos offline para: captura denegada por 403 sin reenvío ni éxito; edición y recaptura con revisión nueva que invalida el resumen anterior; confirmar después de COMMITTED no crea otro POST; cancelar una captura ambigua de actualización primero consulta estado y luego cancela sin reenviar la captura. Comando exacto:

```text
npx ng test --watch=false --include src/app/features/access-admin/services/company-registration-flow.spec.ts --include src/app/features/access-admin/pages/access-admin-page.spec.ts --include src/app/features/access-admin/services/company-registration-api.spec.ts
```

Resultado: 3 archivos y **65/65 pruebas PASS**. Siguen siendo pruebas locales sintéticas; no validan API/SQL/runtime, ni cierran T011 completa, T003, T008, T009 o el QA independiente. SHA-256 de `MarVirtualWeb/src/app/features/access-admin/services/company-registration-flow.spec.ts`: `203FB9442FDDFA763ED551D55538CF77F032EEC4D9CC5BF62A6B4B6E5FFD1C72`.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Resolver residual de foco en candidata | Tester | Delta computed no visible documentado; sin candidata ni QA independiente | Confirmar comportamiento visible en focus y cotejar el resto de estados sobre la candidata aprobada |
| Completar T011 | Developer | Angular completa 104/104 PASS; focal SPEC008 65/65 PASS; contrato API offline 27/27 previo | No inferir API/SQL/runtime; Coordinator concilia si quedan regresiones de integración en T011 |
| Completar validación visual T003/T008/T009 | Tester / Developer | Medición fixture local actualizada; permanece parcial | Verificar vista real desktop/móvil de candidata y conservar dictamen separado de Developer |
| Habilitar T012 | Developer / custodio DEV | Pendiente de candidata aprobada | Resolver puerta de candidata y ejecutar smoke en destino DEV autorizado |

## Revisión completa offline Developer — cobertura T011

Fecha: 2026-12-08 · America/Mexico_City. Se inspeccionaron las siete especificaciones Angular antes de ejecutarlas: `integration-probe.spec.ts` es pura; `integration-scope.spec.ts` usa `HttpTestingController`; las pruebas de páginas, API, flujo y resumen usan `TestBed` con servicios simulados o backend HTTP de prueba. No encontré login ni solicitudes a API/SQL/runtime. Fue seguro ejecutar:

```text
npx ng test --watch=false
```

Resultado histórico de esa corrida: **7 archivos, 94 PASS y 9 FAIL de 103**, todos localizados en `company-registration-page.spec.ts`; el addendum final documenta la actualización del fixture y la suite vigente de **104/104 PASS**.

Revisión .NET: `API_dev/Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj` es un ejecutable (`OutputType=Exe`) sin `Microsoft.NET.Test.Sdk`, xUnit, NUnit o MSTest. Por tanto `dotnet test` no descubre suites de prueba estándar. `Program.cs` ofrece `--spec008-company-capture-contract`, ejecutado anteriormente con **27/27 PASS**, explícitamente sobre modelos y lectura de fuente, sin llamadas SQL/API. No encontré otro runner offline aislado y autorizado de T011; los switches del proveedor son LocalDB/API opt-in o requieren insumos ajenos. No ejecuté `dotnet test` porque compilar el ejecutable sin adaptador no produciría una prueba nueva ni un resultado válido.

Cobertura pendiente en esa corrida: fixture Angular obsoleto, resuelto por el addendum final. Persisten fuera de esta verificación API runtime, SQL, candidata y QA Tester.

SHA-256 de código de prueba y runner revisados:

| Archivo | SHA-256 |
|---|---|
| `MarVirtualWeb/src/app/features/access-admin/pages/company-registration-page.spec.ts` | `9E1225448636116520E4A4068A490803A3265F7786CDEA2F606F6219D86F9D0C` |
| `MarVirtualWeb/src/app/features/access-admin/services/company-registration-flow.spec.ts` | `203FB9442FDDFA763ED551D55538CF77F032EEC4D9CC5BF62A6B4B6E5FFD1C72` |
| `MarVirtualWeb/src/app/features/access-admin/services/company-registration-api.spec.ts` | `8B2C693A4CB93FD297B119B00C384EAAF8D0E2221005A7D0A8409ECA5E6C778D` |
| `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.spec.ts` | `C2D77FC2355D1667DA4B2941A1E3E54714B174BB360D925BFD452D54D173F2A6` |
| `MarVirtualWeb/src/app/features/access-admin/components/company-registration-summary/company-registration-summary.component.spec.ts` | `8D40DCE2397B04F28BD9BE355CA021CC6389A7B02B847BA84F9EA38190A95F18` |
| `MarVirtualWeb/src/test-harness/spec007-integration/integration-scope.spec.ts` | `631FEFDBF8920B5EA644FA3323E5B278291CACB60240CC7941B55795B443F9DA` |
| `MarVirtualWeb/src/test-harness/spec007-integration/integration-probe.spec.ts` | `E97C21C64AA872C53D28EC2E84D7B41CABAF9E75AF7AAA0900D06E96CDEA0683` |
| `API_dev/Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj` | `36F0F2099906100387BC8ED1D7816645E4B3A1A401B28474F7EACB109DD98B87` |
| `API_dev/Mantarraya.Auth.Api.Tests/Program.cs` | `8234E127DB07EC18135011E9B9BBC3705F3A49AF0289F12660C3332F9FA1447F` |

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Actualizar fixture de recorrido antiguo | Developer | Resuelto; conversación sintética y contrato `/view` + `/capture`; suite final 104/104 | Mantenerlo alineado al contrato tipado en cambios futuros |
| Aislar pruebas API offline T011 | Developer | El único runner offline acreditado es SPEC008 27/27, ya ejecutado | Revisar suites fuente y registrar runner offline preciso si se identifica; evitar flags SQL/API opt-in |
| Mantener QA runtime separado | Coordinator / Tester | No hay candidata/smoke en esta tarea | Ejecutar tras gates de T012; mocks no son PASS funcional |

## Cierre Developer — fixture de página y suite offline T011

Fecha: 2026-12-08 · America/Mexico_City. Se actualizó `MarVirtualWeb/src/app/features/access-admin/pages/company-registration-page.spec.ts` al contrato actual de SPEC008: conversación sintética seleccionada; inicio mediante `/view`; captura separada de Nombre y Código por `/capture`; confirmación mediante `/confirm`; rechazo/cancelación; preservación del flujo de consultas normales fuera de captura; y aserciones de que Nombre/Código nunca se envían por `/chat`. Se conservaron los escenarios funcionales de validación, duplicado, edición que invalida resumen, doble clic, commit idempotente, error sin éxito, resumen histórico y respuestas tardías. Se retiraron las expectativas antiguas que trataban la captura de campos como mensajes de chat.

Comando focal: `npx ng test --watch=false --include src/app/features/access-admin/pages/company-registration-page.spec.ts` — **12/12 PASS**. Comando completo: `npx ng test --watch=false` — **7 archivos, 104/104 PASS**. La corrida completa fue local, con TestBed/servicios simulados y `HttpTestingController`; no realizó login, llamadas de producto, SQL ni pruebas de runtime. Angular emitió solo las advertencias existentes de `@import` de Google Fonts bajo `@scope`.

SHA-256: `company-registration-page.spec.ts` `A68A559021EEB2CAFC76DA80B30ECEEA15C83EF93DB45E12C2BC6B942CDA0B8E`.

Este resultado completa la verificación unitaria Angular de Developer para el conjunto ejecutado; no acredita API/SQL/runtime, candidata, QA Tester ni cierra por sí solo T011 global si quedan regresiones de otras capas.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Conciliar T011 y habilitar validaciones de integración | Coordinator | Suite Angular offline 104/104 PASS; runtime/candidata no verificados por este encargo | Integrar esta evidencia al HMS y conservar separadas las puertas de T012 y QA independiente |

## T012 — candidato preparado, smoke aún pendiente

Fecha: 2026-12-08 · America/Mexico_City. Se revisaron `AGENTES/DEVELOPMENT/AGENTS.md`, `handoffs/WORKFLOW.md` y `C:\Users\vlady\Mantarraya-Dev-Acceso\LEEME-CODEX.md`. Los tres definen `Preparar` como staging y compilación de una imagen candidata sin reemplazar/reiniciar el servicio activo; `Enviar` es la operación separada que cambia `mantarraya-dev`. La aprobación PO-008-002 cubre fuente/staging/pruebas/paquete candidato, sin deploy activo; PO-008-003 cubre solo la acción aditiva del SP en DEV, sin cambios de esquema ni `Enviar`. Se usó esa separación y no se ejecutó `Enviar`.

Builds antes de empaquetar:

| Comando | Resultado | Alcance/advertencias |
|---|---|---|
| `npm run build` en `MarVirtualWeb/` | PASS; bundle Angular generado en `dist/marvirtual-faro/browser`, 6 archivos | Advertencias existentes: imports de Google Fonts bajo `@scope`, bundle inicial 553.30 kB supera presupuesto de 500 kB en 53.30 kB, SCSS de Login 6.12 kB y Access Admin 5.73 kB superan sus presupuestos de 4 kB. |
| `dotnet build D:\Proyectos\API_dev\Mantarraya.Auth.Api\Mantarraya.Auth.Api.csproj --no-restore -v:q` | PASS; 0 errores, 6 advertencias | Advertencias de vulnerabilidades conocidas del paquete ImageSharp. El Docker publish de `Preparar` también completó; emitió advertencias de nulabilidad y de ImageSharp, sin errores. |

Se creó un staging nuevo en `D:\Proyectos\API_dev\staging\SPEC008-candidate-20261208-r2` con las tres raíces Docker exigidas: `MarVirtualPlatform/API/Mantarraya.Auth.Api`, `MarVirtualPlatform/API/Utilerias` y `Hineba/Shared/Hineba.AlphaInventory`. `API_dev` no tiene repositorio Git verificable (`NO_DISPONIBLE`); la identidad de fuente se conserva por SHA-256 en el manifiesto de 129 archivos incluidos. Se excluyeron siete perfiles de publicación con espacios en sus rutas, que el wrapper rechaza y el Docker build no necesita; también se respetaron las exclusiones de `.env*`, `appsettings*.json`, `bin/obj`, `.git`, llaves/certificados y archivos `.user`.

La primera preparación fue rechazada por el wrapper, antes de construir imagen, por rutas de directorio padre; un segundo paquete fue rechazado porque contenía siete rutas de perfiles de publicación con espacios. No se modificó el servicio activo en esos intentos. El paquete r2, limitado a 129 rutas autorizadas, se aceptó y la salida observada fue `Imagen preparada, API sin cambios: 81e8714d40cbeec2e635d23c96724f87c115dafeb97246f24e5546ccdf8570e8`. El wrapper ejecuta `stage`, valida su código de salida y produce esa salida solo después de completar `docker build`; la instrucción no hizo `compose up`, tag del alias activo ni reinicio.

El candidato API queda identificado como:

| Campo | Valor |
|---|---|
| Paquete | `D:\Proyectos\API_dev\packages\SPEC-008-candidate-20261208-r2.tar.gz` |
| SHA-256 del paquete/release | `81E8714D40CBEEC2E635D23C96724F87C115DAFEB97246F24E5546CCDF8570E8` |
| Tag de candidata | `mantarraya-dev:rel-81e8714d40cbeec2e635d23c96724f87c115dafeb97246f24e5546ccdf8570e8` |
| Manifest-list digest reportado por Docker | `sha256:0307f34fc228791395f4424fe847d18197125e14708d9c12acd1712510147f5d` |
| Platform manifest digest | `sha256:304cbfa60e8f8fa82d1f7b1c9386dc3c9cc01f1914e5db2ab1d862e020edb97d` |
| Config digest | `sha256:99d649617138d780239b1926c3a681d73a6549d70cb4f30c8add76d17a205c56` |
| Attestation digest | `sha256:01f75a9fd759acf8604044d54f813bac6aa4169d06a42520b040d77e7d4b6ad4` |
| Destino | Imagen candidata para Mantarraya DEV en la Mac mini; servicio activo sin cambios según la salida de `Preparar` |

El source del SP autorizado continúa como artefacto separado de la imagen API y no fue aplicado a SQL DEV: `D:\Proyectos\API_dev\DataBase\RAG-MarVirtual\SPEC007\001_CompanyRegistration.sql`, SHA-256 `5676F9F653A6A988E9AFA4D059724357610F5061D0DE62DBA9B091AFFD5BE8E3`. No se hizo DDL/DML ni conexión SQL. La candidata compilada por sí sola no acredita que el SP desplegado/runtime sea compatible.

Se conservó el bundle Angular en `evidence/T012-candidate-20261208/angular-browser/`; su build-manifest registra 6 archivos. Angular no forma parte del paquete Docker de Mantarraya y no se desplegó; queda disponible como build cliente para el siguiente gate. Evidencia reproducible:

| Archivo | SHA-256 |
|---|---|
| `evidence/T012-candidate-20261208/candidate-manifest.json` | `B01823ACB8AA81FB12E6379CF3478F9285F8495273A4AAEFFBA08A53407B4634` |
| `evidence/T012-candidate-20261208/api-source-manifest.json` | `98F276E0A1137E72A06E11B360D062FB74F45378978018F306CA97E257D69B7C` |
| `evidence/T012-candidate-20261208/angular-build-manifest.json` | `3C4AD1806BCCC5DA03A8D793FB24FA68A539915162FDD29024F0DB2F4EA8BEBC` |
| `evidence/T012-candidate-20261208/prepare-receipt.txt` | `031180A80103C2B8AE3049A700DD2BF16DF0E37C0427EE6B398BC631FB621685` |
| `evidence/T012-candidate-20261208/angular-browser/styles-ZM567Y3F.css` | `3241A2B61CBEA539057153B917D58B45F6AD9A3568A725E68BF5FBD56CC2BF43` |
| `evidence/T012-candidate-20261208/angular-browser/chunk-4MU5DGSM.js` | `25067B3930CDCA0E9376428C32C52103AAE1ED4118F1A96C380F9C59D09BEA52` |
| `evidence/T012-candidate-20261208/angular-browser/chunk-QNCGTZRC.js` | `9CF8F14D65E96BBF564A3772E449E0271593A26C89824B08AB1653930EC9FDCC` |
| `evidence/T012-candidate-20261208/angular-browser/chunk-TL6WMBA5.js` | `80C328161A91CEFECB7EBEDFBB354A35AE32A569E0541EA1070A35FBDBF45B2E` |
| `evidence/T012-candidate-20261208/angular-browser/main-X7OFG4TC.js` | `118412D3A4AB510452BEAAD5A8EEBB966496835E8EFD47BF88BBDB3443CAA99A` |
| `evidence/T012-candidate-20261208/angular-browser/index.html` | `84CD04386707E7218309700C2695683208479CDF1EDC4045B9C03B441C090682` |

Estado: **T012 parcial**. El paquete y la imagen candidata están preparados, pero no se desplegó para runtime, no se aplicó el SP y no se ejecutó smoke en un servicio aislado. No se verificaron login, autorización, persistencia SQL, historiales ni flujo Angular contra esta imagen; no se transfiere QA a Tester ni se declara `READY_FOR_QA`. La carpeta remota temporal de los dos uploads rechazados no se inspeccionó ni limpió, porque no hay una operación de limpieza expuesta por el wrapper; el custodio DEV tendría que eliminar solo los staging `carga.*` fallidos si confirma que siguen presentes.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Completar smoke runtime T012 | Coordinator / custodio DEV | Candidata compilada; servicio activo intacto; SP no aplicado; no hay destino aislado confirmado para la candidata | Definir la vía aislada autorizada para ejecutar candidato y SP de DEV, o solicitar al PO autorización específica para desplegar a DEV activo; después verificar build/digest, login y smoke antes de QA |
| QA independiente T013 | Tester | No iniciado; depende de smoke y candidata accesible | Ejecutar AC-008-01..15 y regresión focal solo tras el gate T012 |
| Conciliar candidato T012 en el HMS | Coordinator | Evidencia candidata y build recibidos; T012 sigue parcial | Registrar hashes/tag/digests y mantener bloqueado T013 hasta resolver el destino de smoke |

### Recibo y verificación del efecto de Preparar

Comando invocado:

```powershell
& 'C:\Users\vlady\Mantarraya-Dev-Acceso\Mantarraya-Dev.ps1' -Accion Preparar -Paquete 'D:\Proyectos\API_dev\packages\SPEC-008-candidate-20261208-r2.tar.gz'
```

Recibo conservado en `evidence/T012-candidate-20261208/prepare-receipt.txt` (SHA-256 `031180A80103C2B8AE3049A700DD2BF16DF0E37C0427EE6B398BC631FB621685`); manifiesto vigente en `evidence/T012-candidate-20261208/candidate-manifest.json` (SHA-256 `B01823ACB8AA81FB12E6379CF3478F9285F8495273A4AAEFFBA08A53407B4634`). Confirma: paquete SHA-256 `81E8714D40CBEEC2E635D23C96724F87C115DAFEB97246F24E5546CCDF8570E8`; tag `mantarraya-dev:rel-81e8714d40cbeec2e635d23c96724f87c115dafeb97246f24e5546ccdf8570e8`; manifest-list `sha256:0307f34fc228791395f4424fe847d18197125e14708d9c12acd1712510147f5d`; platform manifest `sha256:304cbfa60e8f8fa82d1f7b1c9386dc3c9cc01f1914e5db2ab1d862e020edb97d`; config `sha256:99d649617138d780239b1926c3a681d73a6549d70cb4f30c8add76d17a205c56`. Salida final observada: `Imagen preparada, API sin cambios: 81e8714d40cbeec2e635d23c96724f87c115dafeb97246f24e5546ccdf8570e8`.

La comparación se limita al efecto comprobable de esta acción: antes del build, el wrapper `check_live` validó que el servicio correspondiera al Compose esperado y que Swagger respondiera; luego el comando entró por `stage`. En el código autorizado del wrapper, `stage` construye `mantarraya-dev:rel-<SHA>` y sale inmediatamente, antes de la rama `deploy`, que es la única que inspecciona la imagen anterior, retaguea `mantarraya-dev` y ejecuta `compose up`. Por eso el recibo confirma que `Preparar` no alteró el servicio activo. No se obtuvo un digest independiente de la imagen que ya estaba activa y no se hizo una solicitud funcional a esa API. El código de salida observado por el shell local quedó contaminado por una verificación posterior que comparó `$LASTEXITCODE` (nulo tras ejecutar el `.ps1`) y lanzó error; el propio script ya había terminado sin excepción y su salida final exitosa quedó registrada. No se repitió `Preparar`.

Hashes vigentes después del build, además de los manifiestos anteriores:

| Artefacto/fuente | SHA-256 |
|---|---|
| API `Controllers/Rag/RagMarVirtualCompanyRegistration.cs` | `F517141C836AAEEAAF984E767BEF53CA9A26A94C982B71ECED7848164999FC54` |
| API `Controllers/Rag/RagMarVirtualController.cs` | `7064C8D8F2DE968B46482DEB9E90E96175ED8D18A391D8B1F480E546603396C7` |
| API `Models/RagMarVirtual/CompanyRegistrationContracts.cs` | `608AF68FC85291266E182E18F455CEC7BED7B5541932E19CAF5700F961C2FDF7` |
| API `Data/RagMarVirtualRepository.cs` | `225AC2EFD360B61E6A83440DD9AFBE02D981D8A4893E9FB135F156DE56BB5B6D` |
| SP fuente `DataBase/RAG-MarVirtual/SPEC007/001_CompanyRegistration.sql` | `5676F9F653A6A988E9AFA4D059724357610F5061D0DE62DBA9B091AFFD5BE8E3` |
| Angular `access-admin-page.ts` | `07A96C1451740B6CBC2164A2FB8E6D67B678045172460F1DEEDC3A9D1321540D` |
| Angular `company-registration-flow.ts` | `D866F2F5C44197019FFA9F7D10E9855FB5788CE6CD9635E36E6E14FC86830A6F` |
| Angular bundle CSS `styles-ZM567Y3F.css` | `3241A2B61CBEA539057153B917D58B45F6AD9A3568A725E68BF5FBD56CC2BF43` |
| API source manifest (129 source files) | `98F276E0A1137E72A06E11B360D062FB74F45378978018F306CA97E257D69B7C` |
| Angular build manifest (6 files) | `3C4AD1806BCCC5DA03A8D793FB24FA68A539915162FDD29024F0DB2F4EA8BEBC` |

T012 se mantiene `PARTIAL`: candidata preparada y efecto de no modificar el servicio activo acreditado por la ruta `stage`; no hay verificación runtime del candidato, aplicación del SP, smoke funcional ni acuse Tester. T013 sigue bloqueada hasta que Coordinator defina/autorice un destino aislado de smoke o el PO apruebe expresamente una alternativa de despliegue DEV.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Definir destino de smoke de candidato | Coordinator / custodio DEV | Candidata `rel-81e8714d…` lista; servicio activo intacto; runtime y SP no verificados | Acreditar un servicio aislado para el tag candidato y la vía DEV autorizada para SP, o elevar al PO la decisión de destino; no usar `Enviar` ni marcar T012 completa |
| Retomar T013 QA independiente | Tester | Bloqueada por ausencia de smoke/runtime de candidato y baseline sintética | Iniciar solo después del handoff de candidato accesible y preflight correspondiente |

### Addendum T012 — Enviar DEV y mismatch de identidad OCI

Fecha: 2026-12-08 · America/Mexico_City. Este addendum registra la salida real de `Enviar` en el turno Developer; no se creó un recibo de despliegue separado. La revisión previa confirmó que el paquete existente `D:\Proyectos\API_dev\packages\SPEC-008-candidate-20261208-r2.tar.gz` tenía el SHA autorizado `81E8714D40CBEEC2E635D23C96724F87C115DAFEB97246F24E5546CCDF8570E8`; el tag y los digests de plataforma/config del manifiesto coincidían con PO-008-004. El destino usado fue Mantarraya DEV Mac mini, tal como autoriza PO-008-004.

Comando ejecutado:

```powershell
& 'C:\Users\vlady\Mantarraya-Dev-Acceso\Mantarraya-Dev.ps1' -Accion Enviar -Paquete 'D:\Proyectos\API_dev\packages\SPEC-008-candidate-20261208-r2.tar.gz'
```

Salida observada: exit code `0`; el contenedor `mantarraya-dev` pasó por Recreate/Recreated/Starting/Started. Hubo un `curl: (52) Empty reply from server` transitorio durante la comprobación y después la salida final exacta `Despliegue DEV validado por Swagger: 81e8714d40cbeec2e635d23c96724f87c115dafeb97246f24e5546ccdf8570e8`. El build de Enviar reportó plataforma `sha256:304cbfa60e8f8fa82d1f7b1c9386dc3c9cc01f1914e5db2ab1d862e020edb97d` y config `sha256:99d649617138d780239b1926c3a681d73a6549d70cb4f30c8add76d17a205c56`, ambas iguales a PO-008-004. Sin embargo, el manifest-list resultante fue `sha256:cfa22820306e887dfa7010bc06ee83dac25381436450d0275ed73be5387d4466`, distinto del autorizado `sha256:0307f34fc228791395f4424fe847d18197125e14708d9c12acd1712510147f5d`; la attestation fue `sha256:4f87ae006fe2dba2150849b9918e9013c1be6111dcddd2c1c3ed4dd955f043f6`, distinta de la de Preparar `sha256:01f75a9fd759acf8604044d54f813bac6aa4169d06a42520b040d77e7d4b6ad4`.

No se ejecutó el smoke funcional después de observar el digest distinto. El servicio DEV quedó con el tag aprobado y plataforma/config coincidentes, pero no se acredita coincidencia exacta del manifest-list aprobado. No se repitió Enviar, no se hizo rollback, no se volvió a consultar SQL/DEV y no se modificó el SP después del preflight registrado en `evidence/T012-candidate-20261208/preflight-now-output.txt` (SHA-256 `253CBA1B090693A93FEC4D65108270629BDEC8EEA58ECE3145D694D1A343EF7A`). El archivo existente `evidence/T012-candidate-20261208/send-receipt.txt` no se sustituyó; su contenido no constituye recibo de Enviar. `candidate-manifest.json` y `prepare-receipt.txt` conservan la identidad candidata producida por Preparar y no se actualizaron como si fueran recibos del servicio activo.

T012 permanece **PARTIAL**, detenido antes del smoke por discrepancia entre el manifest-list aprobado y el generado durante Enviar. Requiere decisión del PO sobre aceptar la plataforma/config coincidentes pese al manifest-list/attestation regenerados, o indicar una alternativa autorizada. No se inició T013.

### Addendum T012 — smoke focal autorizado por PO-008-005

Fecha: 2026-12-08 · America/Mexico_City. PO-008-005 aceptó explícitamente ejecutar el smoke en DEV pese al manifest-list `sha256:cfa22820306e887dfa7010bc06ee83dac25381436450d0275ed73be5387d4466` y attestation `sha256:4f87ae006fe2dba2150849b9918e9013c1be6111dcddd2c1c3ed4dd955f043f6` observados al desplegar. El smoke intentó el flujo mediante Angular local `http://localhost:4200/login`; el proxy configurado `/api` apunta al túnel local `http://127.0.0.1:15009`. No se repitió Enviar, inspección ni consulta SQL.

El contexto QA fue propio, con Chromium Playwright `159.0.8154.6` y cuenta alias A-CHAT leída por el helper autorizado en memoria. Autenticación: login HTTP 200; `my-screens` 200; historial protegido 200; ruta `/administracion-accesos`. El fingerprint del runtime encontró 20 assets. El lector de la lista no halló una conversación identificable como sintética para SPEC008/T012 (`syntheticConversationCandidates=0`); por eso el smoke se detuvo antes de abrir conversación o activar el «+». No se llamó `/view`, `/capture`, `/chat`, `/confirm` ni a un endpoint de cancelación/rechazo. No se emitió ninguna escritura de negocio en este intento. La comparación de historial antes/después no pudo ejecutarse porque no se abrió una conversación. No se registraron títulos ni credenciales.

Limpieza del contexto propio: `context-clear=204`, `logout=200`, Chromium cerrado. No quedó una propuesta técnica creada por este intento. El resultado saneado está en `evidence/T012-smoke-20261208/result.json`; registra por separado autenticación, acceso, etapas no ejecutadas y limpieza. Esto es un preflight Developer, no QA independiente ni PASS funcional. T012 permanece **PARTIAL/BLOCKED** en la etapa previa a `/view`; para continuar hace falta identificar/proporcionar una conversación DEV de A-CHAT confirmada como sintética (sin crear una nueva vía `/chat`). T013 sigue pendiente del gate y del dictamen propio de Tester.

### Addendum Developer T004/T012 — fixtures sintéticos y diagnóstico estático de HTTP 422

Fecha: 2026-12-08 · America/Mexico_City. Este addendum supersede los estados anteriores de smoke que decían que no había fixture sintético disponible; registra el resultado focal más reciente. No cambia la secuencia histórica de autorizaciones ni los reportes de Tester.

**T004 — preparación Developer de tres conversaciones sintéticas.** Bajo PO-008-006, se crearon exactamente tres chats nuevos desde contextos QA limpios de A-CHAT mediante el flujo Angular normal con selección de conversación nula. Cada preparación hizo una llamada `/chat` y reportó `X-Faro-Agent-Calls: 1`; las tres intenciones quedaron clasificadas `out_of_scope`. Esta actividad fue preparación autorizada de fixtures y queda separada del alta de compañía. Cada conversación contiene dos mensajes, pero ningún texto se guardó en este reporte ni en el JSON de evidencia. No se abrieron ni modificaron conversaciones reales.

| Referencia sintética | conversationId | Conteo antes/después | SHA-256 canónico antes | SHA-256 canónico después | Resultado Developer |
|---|---|---:|---|---|---|
| `SPEC008-T004-F1` | `3a7d433e-f36b-1410-89c5-007abd9c3a9b` | 2 / 2 | `A6C48B178E94022223739259210B6D8BA4668C23013D36E171BE5D8F86FFECF8` | `A6C48B178E94022223739259210B6D8BA4668C23013D36E171BE5D8F86FFECF8` | Igual |
| `SPEC008-T004-F2` | `3e7d433e-f36b-1410-89c5-007abd9c3a9b` | 2 / 2 | `F8FE5910B039CEEF9C22D8E5E9E8DA0BE6CA09FB446432CD00C7CE78DF7AF9AA` | `F8FE5910B039CEEF9C22D8E5E9E8DA0BE6CA09FB446432CD00C7CE78DF7AF9AA` | Igual |
| `SPEC008-T004-F3` | `457d433e-f36b-1410-89c5-007abd9c3a9b` | 2 / 2 | `F0FED2644E513D875BE9B813517FABFB9D1DF24578F239D9E60CDA65DC985E41` | `F0FED2644E513D875BE9B813517FABFB9D1DF24578F239D9E60CDA65DC985E41` | Igual |

La comparación posterior reabrió solo esos tres IDs sintéticos: cada respuesta fue HTTP 200 y cada digest/count coincidió con el baseline. La verificación posterior fue read-only respecto de las operaciones de Faro (`chat/view/capture/confirm/reject = 0` en esa fase). El reporte/evidencia contiene IDs opacos de fixture, conteos y hashes, sin contenido. La evidencia durable está en [`result.json`](evidence/T004-T012-20261208/result.json). Esta es preparación y medición de Developer; Tester aún debe hacer su cotejo independiente de T004.

**T012 — smoke Developer focal.** Se aceptó la identidad activa desplegada para el smoke conforme PO-008-005. Contexto propio Playwright Chromium `159.0.8154.6`; A-CHAT login HTTP 200, `my-screens` HTTP 200 e historial protegido HTTP 200. Se abrió únicamente F3 (HTTP 200; baseline exacto) y se preparó el comando «+» tras espera acotada; `/view` respondió HTTP 200. La única captura enviada fue el campo `name` a `/capture`; el estado HTTP fue **422**. Se detuvo en esa etapa: no se intentó `code`, no se llamó `/confirm`, Save, Reject ni Cancel, no se hizo segunda captura ni `/chat` adicional. Por tanto, no hubo alta ni vínculo de negocio producido por el smoke. El estado/limpieza terminal de la propuesta técnica quedó **sin verificar**: no se consultó estado y no se envió rechazo. No se debe inferir que la operación temporal expiró. Contexto propio limpiado (204), logout (200) y cerrado.

**Diagnóstico estático saneado del 422 (sin reenvío).** En la candidata fuente, `MarVirtualWeb/src/app/features/access-admin/services/company-registration-flow.ts` construye la primera captura con los campos de identidad/view/request, `field: 'name'` y `value`; `access-admin-chat.service.ts` transmite esos campos al endpoint. El DTO `D:\Proyectos\API_dev\Mantarraya.Auth.Api\Models\RagMarVirtual\CompanyRegistrationContracts.cs` acepta la forma inicial si los GUID requeridos son válidos, el campo es `name` o `code`, `value` está presente y no hay campos extra. El controlador `D:\Proyectos\API_dev\Mantarraya.Auth.Api\Controllers\Rag\RagMarVirtualCompanyRegistration.cs` mapea 400 a forma inválida, 409 a duplicado y 422 a `FIELD_REQUIRED` o `FIELD_TOO_LONG`; el SQL fuente `D:\Proyectos\API_dev\DataBase\RAG-MarVirtual\SPEC007\001_CompanyRegistration.sql` contiene las validaciones correspondientes. El dato Name enviado en este intento era no vacío y de 26 unidades UTF-16, dentro del límite de 100. Estos cotejos hacen que la forma Angular/DTO y la longitud observada no expliquen por sí solas el 422; **no identifican la causa raíz**.

La evidencia del intento conserva solo el estado HTTP 422, no el body/código de error ni correlation ID. El controlador contempla más de una ruta 422, por lo que no es posible distinguir si el runtime devolvió `FIELD_REQUIRED`, `FIELD_TOO_LONG` u otra divergencia de estado/validación sin el dato de error saneado del intento original o una fuente existente que lo correlacione. No se capturó ni se guardó el body al ocurrir el request; no se reenvió. Cierre focal: **causa exacta NO DETERMINADA; requerir evidencia existente del response code/correlation del mismo request, sin repetir captura**, o decisión de PO para un retest posterior. No se atribuye defecto específico al request, fixture, SQL o implementación con la evidencia actual.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Comparar los historiales F1–F3 | Tester | Developer preparó tres fixtures y verificó SHA/count antes/después; comparación independiente pendiente | Comparar solo las tres referencias e IDs sintéticos de este addendum, documentando igualdad de IDs/contenido/orden mediante digest y conteo, sin mostrar contenido ni abrir otros chats |
| Resolver diagnóstico del HTTP 422 | Coordinator / custodio autorizado de telemetría DEV | No se conserva response body/código ni correlación; no repetir llamadas en este encargo | Buscar solo evidencia ya existente del mismo request que dé el código de error saneado y correlación; si no existe, elevar decisión sobre retest controlado antes de cualquier nueva captura |
| Continuar T012 smoke funcional | Tester / Coordinator según HMS vigente | Developer detenido tras 422; no se verificó cancelación ni estado final de operación; sin PASS funcional | Reanudar únicamente cuando se resuelva el gate anterior y haya instrucción de retest; no contar este smoke como QA Tester |

### Addendum Developer T017 — panel de alta en columna izquierda y chat efímero

Fecha: 2026-12-08 · America/Mexico_City. Se implementó PO-008-007 en Angular local, sin modificar API, contrato, búsqueda, permisos, captura tipada, validación, confirmación, datos ni fixtures T004. El historial de la columna izquierda se sustituye durante la captura por el panel «Capturando compañías» con Cancelar, alerta Success, Timeline Nombre→Código, valores/estado, resumen, Guardar y Rechazar. El markup usa la estructura Angular de PreClinic `.d-flex.align-items-center` y `.border-start.ps-4.py-4.border-circle.position-relative`, con los estados y botones existentes. La franja superior «Entidades y sus relaciones» y sus cajas permanece visible durante el flujo; solo se oculta/reemplaza el historial izquierdo.

Los mensajes de Faro sobre el paso activo y las respuestas del usuario se renderizan como turnos efímeros dentro del panel de chat. No se agregan a `messages()` ni se envían a `/chat`; la captura mantiene su servicio existente. La pregunta/respuesta no se repite en el panel izquierdo. Al cancelar, se eliminan los turnos efímeros y se restaura la lista/selección y el arreglo de historial previo. Se amplió la prueba focal de componente para comprobar panel izquierdo, franja superior de entidades visible, chat/composer, pregunta/respuesta, ausencia de pregunta duplicada y restauración al cancelar.

Verificación técnica ejecutada en `MarVirtualWeb/`:

| Verificación | Resultado |
|---|---|
| `npm run build` | PASS; bundle generado. Se conservan advertencias preexistentes de imports SCSS anidados y budget inicial/style-component excedido. |
| `npx ng test --watch=false --include src/app/features/access-admin/pages/access-admin-page.spec.ts` | PASS, 31/31 pruebas. |
| Captura local desktop | 1440×900, panel en columna izquierda; preguntas/respuestas en chat; composer visible. |
| Captura local móvil | 390×844 y captura de página completa; panel arriba, mensajes en chat y composer presente. |

La franja de entidades, el Timeline y las burbujas se recapturaron después de la corrección PO-008-009/010. Se aplicó en la tarjeta izquierda la clase de alcance `company-registration-visual-surface` ya usada para activar el CSS original de PreClinic; así el selector original `.border-circle::before` renderiza el marcador de 24 px. La línea sigue siendo el `border-start` original, computed `1px solid rgb(231, 232, 235)`; no se dibujó una línea mediante CSS nuevo. El marcador pendiente computa fondo blanco; el dato Name aceptado computa Success `rgb(39, 174, 96)` con glyph blanco. El valor se recibió únicamente de un mock local sintético; no se capturó un dato desde DEV.

Las capturas se generaron desde la aplicación Angular real servida localmente con un mock HTTP limitado a loopback y datos sintéticos. El mock no reenvía a DEV y las capturas no usan SECRET, cuentas, API/SQL reales ni las conversaciones F1–F3. Son evidencia de visualización Developer, no QA de Tester, autenticación, autorización ni smoke global. Archivos: [`desktop-viewport.png`](evidence/T017-DEV-local-20261208-r4/desktop-viewport.png), [`mobile-viewport.png`](evidence/T017-DEV-local-20261208-r4/mobile-viewport.png), [`mobile-full-page.png`](evidence/T017-DEV-local-20261208-r4/mobile-full-page.png) y métricas JSON por viewport en la misma carpeta.

SHA-256 de evidencia visual: desktop `4C51D91AF8B762E6B13F11B6CDCF06C00936EC4063A2873DE43DCA800F676ED3`; móvil viewport `5C4194B0AA56E3B3B5395EEA1E4F85E35BF3D17305C6C9326A7DF2802BE3EFA4`; móvil página completa `FF99AED218F57711C3DD7AE29809323A6153716AA024DFAB4496A7C8A28D5045`. Los JSON desktop/mobile de la carpeta también registran estados de círculo/línea y la procedencia de mock loopback.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Validar AC-008-16 en la candidata | Tester | Implementación local y capturas mock verificadas; QA independiente pendiente | Cotejar en Angular real que el panel izquierdo sustituye/restaura historial y selección, mientras pregunta/respuesta quedan en chat y no se persisten como consultas; revisar desktop y móvil contra PreClinic |
| Continuar T012 | Coordinator / custodio de telemetría, según HMS | Smoke Developer anterior permanece detenido en HTTP 422; no se capturó código de error ni estado terminal | Consultar únicamente telemetría ya existente del intento original para el error saneado y claves de correlación/replay; no repetir POST, `/view` ni `/capture` sin decisión posterior |

### Follow-up T012 — disponibilidad de metadatos del intento original (solo lectura)

Fecha: 2026-12-08 · America/Mexico_City. Se revisaron solo los artefactos locales ya existentes `evidence/T004-T012-20261208/result.json` y `evidence/T012-smoke-20261208/result.json`, además de los nombres de archivo de esas carpetas. No se consultó DEV, API, SQL, sesión, telemetría remota ni navegador; no se repitió ningún request.

| Metadato del intento `/capture` Name | Resultado en evidencia persistida |
|---|---|
| Estado HTTP | 422 disponible en `T004-T012-20261208/result.json` |
| Código de error saneado | No disponible; `errorCode` y body no están guardados |
| `viewId` | No disponible |
| `operationId` | No disponible |
| `clientRequestId` | No disponible |
| `correlationId` | No disponible |
| `conversationId` | Sí está guardado por separado: F3 sintético; no correlaciona por sí solo una vista/operación de captura |
| Archivo de telemetría/traza adicional en la carpeta de evidencia | No disponible; cada carpeta contiene solo `result.json` |

Con estos archivos no se puede recuperar el estado terminal ni hacer replay seguro/idempotente de la misma captura, porque faltan los identificadores `viewId`, `operationId` y `clientRequestId`/correlation requeridos. El resultado permanece `PARTIAL` y no acredita captura funcional; una nueva captura requeriría una decisión posterior del PO y pasos de retest explícitos. No se hizo intento de replay ni llamada adicional.

### Follow-up T012 — fuente autorizada para metadatos del intento original (solo lectura)

Fecha: 2026-12-08 · America/Mexico_City. Se revisaron documentalmente `handoffs/WORKFLOW.md` (flujo API DEV y manejo de dependencias), `C:\Users\vlady\Mantarraya-Dev-Acceso\LEEME-CODEX.md` (acciones documentadas del wrapper), `AGENTES/DEVELOPMENT/AGENTS.md`, el bloque T012 de `CURRENT_TASK.md`, y los dos `result.json` existentes del smoke. No se accedió a DEV, al wrapper, a logs/telemetría remota, SQL, navegador ni sesiones; tampoco se repitió ninguna solicitud.

El runbook identifica al custodio de DEV solo de manera funcional como custodio/operador de Mantarraya DEV en la Mac mini, y documenta `Estado`, `Traer`, `Empacar`, `Preparar` y `Enviar`. No documenta una interfaz de consulta de telemetría ni un canal para solicitar o leer trazas de una petición individual. El workflow permite registrar una dependencia con el PO cuando se requiere un rol/capacidad no disponible; por ello no se presume acceso de Developer a logs ni se contacta al custodio por un canal no documentado. Resultado de disponibilidad de fuente autorizada desde este entorno: **NO_DISPONIBLE**.

El registro local del intento original solo acredita ruta `/capture` (campo Nombre) y estado HTTP 422. No conserva código de error saneado, correlation ID ni `viewId`, `operationId` o `clientRequestId`; tampoco hay archivo de traza asociado en las carpetas revisadas. No es posible atribuir el intento a una traza remota concreta ni hacer replay seguro con la evidencia disponible.

Para resolver esta dependencia sin exponer cuerpos, tokens, encabezados sensibles ni datos personales, el custodio/operador autorizado de Mantarraya DEV tendría que recuperar de la telemetría preexistente únicamente el registro del POST original a `/api/RAG-MarVirtual/company-registration/v1/capture` que corresponda a la ventana del intento y devolver: estado HTTP, código de error tipado/saneado, correlation ID opaco, `viewId`, `operationId` y `clientRequestId` (o identificador de request equivalente). Si una clave no fue registrada, debe indicarse `NO_DISPONIBLE`; no reconstruirla ni inferirla. El custodio requiere localizar el registro usando su acceso operativo ya autorizado; falta documentar/proporcionar un canal oficial de solicitud/lectura de esos metadatos al equipo Developer. Hasta recibir ese resultado o una decisión posterior que autorice una secuencia de retest que incluya `/view`, T012 sigue **PARTIAL/BLOCKED** en el primer `/capture` 422.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Resolver la dependencia de metadatos T012 | PO (Vladimir) | No hay canal de telemetría individual documentado para Developer; ninguna consulta remota realizada | Canalizar con el custodio/operador autorizado de Mantarraya DEV la recuperación limitada de los campos saneados indicados arriba, o decidir posteriormente si autoriza un retest que incluya `/view`; no reenviar `/capture` ni declarar PASS mientras siga faltando evidencia |

### T018 — alerta única y Timeline centrado en Angular local

Fecha: 2026-12-08 · America/Mexico_City. Se implementó y verificó localmente el alcance T018 junto con la precisión visual PO-008-013. La alerta del encabezado del chat es un único elemento: Info azul en consulta y Success verde durante el alta; al cancelar o guardar vuelve a Info. No queda alerta verde duplicada en la columna izquierda. La franja superior de entidades y sus cajas permanecen visibles.

El bloque completo del Timeline —línea, marcadores, pasos y valores— queda centrado dentro del panel de alta, con el eje sobre el centro de ambos círculos. Desktop: centro del panel y Timeline `249.875px`, línea y centros `176.453125px`, deltas `[0, 0]`. Móvil: centro del panel y Timeline `195px`, línea y centros `121.578125px`, deltas `[0, 0]`. Los dos marcadores miden `24×24px`; Nombre aceptado usa verde `rgb(39,174,96)` y Código pendiente blanco `rgb(255,255,255)`. La línea conserva el `border-start` original de `1px solid rgb(231,232,235)`.

El cotejo de plantilla se hizo contra `Plantilla/angular/src/app/features/pages/pages/timeline/timeline.component.html`, `Plantilla/angular/src/assets/css/style.css` y `Plantilla/angular/src/assets/scss/pages/_coming-soon.scss`. Se conserva el markup/clases originales (`border-start`, `ps-4`, `py-4`, `border-circle`, `position-relative`) y el pseudoelemento original de los círculos; no se recreó la línea ni los marcadores. El grupo se centra como unidad en el panel. La franja superior, el ancho del panel, el chat y la alerta no se movieron.

Las capturas salen de la aplicación Angular real (`AccessAdminPage`) con un harness temporal T018 y servicios sintéticos en memoria; el proxy estaba vacío y se bloquearon llamadas externas no necesarias. Son evidencia de Developer: no se usaron DEV/API/SQL/SECRET, login, cuentas, conversaciones F1–F3 ni escritura de negocio. Los contadores sintéticos durante la captura activa fueron `history=1`, `open=1`, `send=0`, `view=1`, `capture=1`, `confirm=0`, `reject=0`. La captura de consulta acredita el retorno a Info (`alertCountInChat=1`, `duplicateLeftAlertCount=0`). El servidor local y el archivo fuente temporal de harness se retiraron; `angular.json` no conserva una configuración T018.

| Evidencia | Resultado |
|---|---|
| [Desktop Angular 1440×900](evidence/T018-DEV-local-20261208/desktop-angular-1440x900.png) y [métricas](evidence/T018-DEV-local-20261208/desktop-angular-1440x900.json) | Success único en encabezado; bloque Timeline centrado en el panel; delta eje-centros 0px; círculo Nombre verde y Código blanco; cero alerta izquierda duplicada. |
| [Móvil Angular 390×844](evidence/T018-DEV-local-20261208/mobile-angular-390x844.png), [página completa](evidence/T018-DEV-local-20261208/mobile-angular-full-page.png) y [métricas](evidence/T018-DEV-local-20261208/mobile-angular-390x844.json) | La franja de entidades, panel y chat se conservan; bloque Timeline centrado; misma geometría de marcadores y alerta única. |
| [Consulta Info desktop](evidence/T018-DEV-local-20261208/desktop-info-angular-1440x900.png) y [métricas](evidence/T018-DEV-local-20261208/desktop-info-angular-1440x900.json) | Una alerta Info azul en el encabezado, texto de consulta vigente y cero alerta duplicada en el panel izquierdo. |
| `npx ng test --watch=false --include src/app/features/access-admin/pages/access-admin-page.spec.ts` | PASS, 31/31 pruebas después de retirar el harness temporal. |
| `npm run build` | PASS después de retirar el harness temporal. Advertencias: imports SCSS anidados de plantilla, bundle inicial 553.30 kB (53.30 kB sobre presupuesto) y `access-admin-page.scss` 6.12 kB (2.12 kB sobre presupuesto). |

Hashes SHA-256 vigentes:

| Archivo | SHA-256 |
|---|---|
| `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html` | `9063B1F57B6342CEE6C62E3AACA192AFE4AD81D2F64DF9328290BF977387A5B2` |
| `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.scss` | `1CDEC1DDE3862A0CA2F53D41906B8D059FA44A85645D9D79D5F62421023B59B3` |
| `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.spec.ts` | `E84E1599F5167512FBBFB7ACC47254C847143ABD715F5188B7862AADBF6DB78F` |
| [Desktop PNG](evidence/T018-DEV-local-20261208/desktop-angular-1440x900.png) | `F84E3E722E70721E592D75E1B65A7E4552D07E9413DD1CBE71BAB0B24B429C00` |
| [Móvil viewport PNG](evidence/T018-DEV-local-20261208/mobile-angular-390x844.png) | `2D7AB405ECA6025F962D9BF6DEB929BB4EF018C805C7342B9A02C900D41991B6` |
| [Móvil página completa PNG](evidence/T018-DEV-local-20261208/mobile-angular-full-page.png) | `BA539AB6B8AA1351CA4EB3ABF1BF56ADB19837BE44C794279033282F0273D828` |
| [Consulta Info PNG](evidence/T018-DEV-local-20261208/desktop-info-angular-1440x900.png) | `4FFF194A438E3C44D3903F977ED5AFFB0C4A65007E0B432FC6949BF9A316EBD9` |
| [Métricas desktop JSON](evidence/T018-DEV-local-20261208/desktop-angular-1440x900.json) | `E7BE67E8F8855C433BC6775019855F2DE048E39049A8E133CA72474430A26E01` |
| [Métricas móvil JSON](evidence/T018-DEV-local-20261208/mobile-angular-390x844.json) | `D1A3B69CC697B0959F19356A4AFA3EA76F4702927B4B63B8F7E6718BAA0B444F` |
| [Métricas consulta JSON](evidence/T018-DEV-local-20261208/desktop-info-angular-1440x900.json) | `7C96FF0AB020A218ADEB805397479D26CDE80D454E9220B37A59E1FC0F81C7D1` |

Estado: T018 queda verificada por Developer en Angular local. Esto no es QA independiente ni PASS del flujo funcional; Tester mantiene T013 y sus criterios visuales como pendiente. T012 continúa PARTIAL/BLOCKED por el HTTP 422 de `/capture` descrito arriba.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Validar T018/AC-008-11 y AC-008-16 | Tester | Implementación y verificación visual local de Developer completadas; QA independiente pendiente | Cotejar en la candidata Angular la alternancia de la alerta, ausencia de duplicado, composición centrada del Timeline, estados de ambos marcadores y vistas desktop/móvil contra la plantilla. |
| Continuar T012 | Coordinator / custodio de telemetría, según HMS | Smoke Developer sigue parcial por HTTP 422; sin estado terminal ni correlación del intento | Resolver el requisito de telemetría o retest que ya aparece en la tabla vigente; no inferir éxito ni marcar QA. |

### T019 — autoscroll confinado al viewport del chat

Fecha: 2026-12-08 · America/Mexico_City. Se implementó PO-008-014 en Angular local. Cuando el flujo añade una pregunta o respuesta, se programa el desplazamiento del contenedor `#chatScroll` hasta `scrollHeight` en el siguiente frame. Se cubren el prompt inicial, el comando visible, cada respuesta, la siguiente pregunta/resumen y las preguntas que se agregan al editar. El foco del composer usa `focus({ preventScroll: true })` para no desplazar la página al cambiar de paso en móvil; el scroll de mensajes permanece dentro del viewport del chat.

La verificación visual usa `AccessAdminPage` real con un harness temporal T019 y servicio totalmente sintético en memoria; el proxy se configuró vacío. Se abrió una vista sintética y se capturaron ocho campos simulados a través del componente; no se llamó al API ni a `/chat`, no se confirmó/rechazó ni hubo escritura. Se agregó una prueba focal que simula un viewport interno excedido y comprueba `scrollTop === scrollHeight` tras añadir el turno de usuario y la siguiente pregunta.

| Medición | Desktop 1440×900 | Móvil 390×844 |
|---|---:|---:|
| Turnos efímeros en el chat | 23 | 23 |
| `clientHeight` del viewport interno | 480 px | 480 px |
| `scrollHeight` final | 1803 px | 2097 px |
| `scrollTop` final | 1323 px | 1617 px |
| `atBottom` (`scrollTop + clientHeight = scrollHeight`) | `true` | `true` |
| `pageY` y `documentY`, antes → después | `0 → 0` | `0 → 0` |
| Rectángulo franja/cajas de entidades, antes = después | `true` | `true` |
| Rectángulo panel izquierdo, antes = después | `true` | `true` |
| Conteos sintéticos `send / confirm / reject` | `0 / 0 / 0` | `0 / 0 / 0` |

Evidencia: [captura desktop](evidence/T019-DEV-local-20261208/desktop-1440x900.png), [métricas desktop](evidence/T019-DEV-local-20261208/desktop-1440x900.json), [captura móvil](evidence/T019-DEV-local-20261208/mobile-390x844.png), [métricas móvil](evidence/T019-DEV-local-20261208/mobile-390x844.json) y [captura móvil de página completa](evidence/T019-DEV-local-20261208/mobile-full-page.png). En las capturas el contenido visible del chat llega al mensaje más reciente mientras que la página, las entidades y el panel de avance conservan sus coordenadas/tamaño medidos.

Verificación local después de retirar el source harness y su configuración temporal de `angular.json`:

| Comando | Resultado |
|---|---|
| `npx ng test --watch=false --include src/app/features/access-admin/pages/access-admin-page.spec.ts` | PASS, 32/32 pruebas focales. |
| `npm run build` | PASS. Advertencias de plantilla: imports SCSS anidados; bundle inicial 553.30 kB (53.30 kB sobre el budget); `access-admin-page.scss` 6.12 kB (2.12 kB sobre budget). |
| `npx ng serve --configuration=spec008-t019 --proxy-config ..\handoffs\008-alta-compania-guiada\evidence\T018-DEV-local-20261208\no-proxy.json --host 127.0.0.1 --port 4319` + captura local | PASS para la comprobación visual sintética; el proceso se detuvo al terminar. `angular.json` volvió a su configuración base, JSON válido; el source harness temporal fue retirado. |

Hashes SHA-256 vigentes:

| Archivo | SHA-256 |
|---|---|
| `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts` | `1B0E580E3890305A9D083DBC1B942A953D5289FCD100CB8C7FF14B6EAF1CDB04` |
| `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.spec.ts` | `0ADA475AD1485CEC07E3B41083FBD9EB157996E57ABB2E259A21B6F060B4AA99` |
| `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html` | `9063B1F57B6342CEE6C62E3AACA192AFE4AD81D2F64DF9328290BF977387A5B2` |
| `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.scss` | `1CDEC1DDE3862A0CA2F53D41906B8D059FA44A85645D9D79D5F62421023B59B3` |
| `MarVirtualWeb/angular.json` (temporal config retirada) | `D980B7DCCFF7D550E96C1D380608EF7220A6DB411D9341B0913128F756CEDC1D` |
| [Captura desktop](evidence/T019-DEV-local-20261208/desktop-1440x900.png) | `94075374B9C1D88FD2D99C04070E74C600E670B28D34C72631CC48E5B1533FEA` |
| [Captura móvil](evidence/T019-DEV-local-20261208/mobile-390x844.png) | `3B9A5E29467A0BA0DFCF4484D3F9FAAD9D542BB717D3CD996F109F6E85251878` |
| [Captura móvil completa](evidence/T019-DEV-local-20261208/mobile-full-page.png) | `EB9F920BF1098EB25F889C4F2028C5CFCE8D4D9A36D1F9A4CB6743099054D4DD` |
| [Métricas desktop](evidence/T019-DEV-local-20261208/desktop-1440x900.json) | `04C3ECC2D54E5888E53353222C1BF329080DE09801EE32998923EEB0BCDC786C` |
| [Métricas móvil](evidence/T019-DEV-local-20261208/mobile-390x844.json) | `DD0874364DE3E369065E5C2969584880C1589C8F645FC3DFDF77AEBB45886572` |
| Runner de captura local sintético | `BE56376DFC2B5693911D0FF81DA0E576E36101924E35ACA00D5922656B40ADDF` |

Estado Developer: T019 implementada y verificada localmente; no representa QA independiente. AC-008-18 queda para el Tester dentro de T013. Conforme a PO-008-017, la siguiente acción es el retest focal T012 con A-CHAT/F3 sintética; verificar identidad del servicio aceptado antes de cualquier llamada y detenerse antes de POST si no se acredita. T020 y T021 quedan en cola detrás de ese paso y su secuencia aprobada.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Retest focal T012 autorizado por PO-008-017 | Developer | En cola inmediata tras T019; identidad activa/candidata debe cotejarse antes del POST | Verificar solo lectura la identidad del DEV aceptado. Si coincide, un contexto QA propio con A-CHAT y F3; ejecutar `/view` y una captura Name, una sola vez; registrar status, error tipado y correlation opaco, sin body/tokens; no Código, confirmación, rechazo, alta ni SQL. |
| Implementar T020, luego T021 | Developer | En cola; no iniciar hasta terminar T012 según la secuencia vigente | T020: envío único del comando desde «+»/protección de borrador. T021: homologar alerta única a Link Color original PreClinic. |
| Validar AC-008-18, AC-008-19 y AC-008-11 visual | Tester | QA independiente sigue pendiente y depende de la candidata/estado vigente | Cotejar autoscroll y casos asignados dentro de T013; Developer no declara PASS de Tester. |

### T012 — preflight de identidad para el retest PO-008-017

Fecha: 2026-12-08 · America/Mexico_City. Se siguió el límite de PO-008-017 antes de cualquier login o POST. Se ejecutó una vez el comando read-only documentado `C:\Users\vlady\Mantarraya-Dev-Acceso\Mantarraya-Dev.ps1 -Accion Estado`; terminó con exit code `0` y la salida saneada fue «Mantarraya DEV: Swagger responde en la Mac». No se ejecutó login, no se leyó SECRET y no se llamó `/view`, `/capture` ni ningún otro endpoint de negocio.

La inspección confirma que el endpoint DEV está respondiendo, pero no expone tag de imagen, Docker `.Image`, manifest-list/platform/config digest ni un identificador de build. Cotejo de artefactos locales existentes:

| Fuente | SHA-256 | Qué acredita / límite |
|---|---|---|
| `evidence/T012-candidate-20261208/send-receipt.txt` | `3045258159729D910EF5993471C6F5F3DE9EE44B98B35DAC5E6A955BFC36A27C` | El archivo solo registra detección de IP por el túnel; no contiene recibo durable de `Enviar` ni huella del servicio. |
| `evidence/T012-candidate-20261208/candidate-manifest.json` | `B01823ACB8AA81FB12E6379CF3478F9285F8495273A4AAEFFBA08A53407B4634` | Describe la candidata preparada, no la imagen actualmente activa; declara que el servicio no cambió al preparar. |
| `evidence/T012-candidate-20261208/prepare-receipt.txt` | `031180A80103C2B8AE3049A700DD2BF16DF0E37C0427EE6B398BC631FB621685` | Acredita el paquete/tag/digests de `Preparar`; expresamente indica que no hizo `Enviar`. |
| `AUTHORIZATIONS.md`, PO-008-005 y el addendum previo de este DEV_REPORT | Véanse esos registros | Conservan la decisión PO de aceptar para el smoke anterior la identidad/manifest-list y attestation observadas entonces; no constituyen una lectura actual de la imagen activa. |

El runbook define `Estado` para comprobar que Swagger responde; su salida presente no acredita que siga activo el runtime aceptado por PO-008-004/005. Tampoco hay en los artefactos disponibles un recibo durable de `Enviar` con la imagen/manifest activa. Por la guarda explícita de PO-008-017, el retest se detuvo antes de login y POST; no se gastó el intento único. T012 queda **PARTIAL/BLOCKED** y no hay resultado nuevo de `/view` o `/capture`.

Requisito mínimo para continuar T012: una lectura read-only autorizada del servicio DEV actual (`mantarraya-dev`/destino DEV aprobado) que devuelva tag e identidad de imagen con el tipo de digest claramente indicado (container `.Image` o manifest-list más platform/config), correlacionada al servicio/puerto. La salida de Swagger sola no satisface el gate. Cuando esa evidencia exista, usar A-CHAT y F3 sintética para exactamente un `/view` y una captura Name; luego registrar status, código tipado saneado y correlación opaca. No se requiere cambiar paquete, desplegar o recrear recibos.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Obtener identidad activa read-only para T012 | Coordinator / custodio Mantarraya DEV por canal autorizado | Retest PO-008-017 bloqueado antes de login/POST; `Estado` confirma Swagger, no imagen | Proporcionar recibo del servicio actual con tag e imagen/digest tipado, correlacionado al servicio DEV; Developer reanuda el único retest si se acredita PO-008-004/005. |
| Implementar T020 | Developer | Independiente de API/DB; queda liberada después de cerrar T019 y documentar el gate T012 | Hacer que «+» de Compañías envíe una vez el comando exacto y abra Nombre; si existe borrador, conservarlo, avisar y no enviar/iniciar. |
| Implementar T021 después de T020 | Developer | En cola; cambio visual aprobado PO-008-016 | Cambiar solo la variante de alerta a Link Color original PreClinic, preservando un único elemento, texto y transición Info→Success→Info. |

### T020 — «+» Compañías envía el comando una vez o conserva el borrador

Fecha: 2026-12-08 · America/Mexico_City. T020 se implementó en `access-admin-page.ts`. Cuando el composer está vacío, el «+» añade el comando exacto y entra al flujo normal del chat una vez, que abre directamente el paso Nombre. Si el composer tiene cualquier texto, lo conserva y muestra el aviso «Tienes un borrador. Envíalo manualmente o vacía el campo para iniciar el alta de compañía.» sin abrir alta ni enviar. Se mantiene el envío manual y no se altera ninguna otra caja.

La comprobación visual corrió sobre `AccessAdminPage` Angular real con servicios sintéticos en memoria, contexto Edge QA nuevo por caso, proxy vacío y sin DEV/API/SQL/SECRET. Casos ejecutados: vacío y borrador en 1440×900 y 390×844. En ambos tamaños, composer vacío produjo `registrationActive=true`, paso `name`, un comando, una llamada `view` y cero llamadas `send`/`/chat`; el borrador permaneció exactamente `Consulta sintética pendiente T020`, con alta inactiva y cero `view`/`send`. Coordenadas de la página, documento y franja de entidades se mantuvieron estables en los cuatro escenarios. La captura de página completa móvil confirma el aviso al final del panel del chat.

| Verificación | Resultado |
|---|---|
| `npx ng test --watch=false --include src/app/features/access-admin/pages/access-admin-page.spec.ts` | PASS, 33/33. |
| `npm run build` | PASS. Advertencias existentes: dos `@import` SCSS anidados; bundle inicial 553.30 kB (53.30 kB sobre budget); login y access-admin SCSS 6.12 kB cada uno (2.12 kB sobre budget). |
| Limpieza del harness temporal | PASS: detenido `ng serve`; retirados el file replacement/config `spec008-t020` y `src/test-harness/spec008-t020/main.ts`; `angular.json` parsea como JSON y no contiene la config temporal. Los artefactos de evidencia/script de captura permanecen en `evidence/T020-DEV-local-20261208/`. |

Capturas y métricas: [vacío desktop](evidence/T020-DEV-local-20261208/desktop-empty-1440x900.png), [borrador desktop](evidence/T020-DEV-local-20261208/desktop-draft-1440x900.png), [vacío móvil](evidence/T020-DEV-local-20261208/mobile-empty-390x844.png), [borrador móvil de página completa](evidence/T020-DEV-local-20261208/mobile-draft-390x844-full-page.png), y los cuatro JSON homónimos. El runner utilizó un Angular real con mocks locales, no autenticó ni creó una compañía.

Hashes SHA-256 del cambio/evidencia: `access-admin-page.ts` `DEC722F00B87A886242C97E87F1D658F595B083E03B897095C79954C819605E`; test `access-admin-page.spec.ts` `A17C6534E3D4E44E356F7A33A8FD718AF2B5CBFE6A052C9C7EEA4BA54458AA51`; template `access-admin-page.html` `488EF588B89F25648FF73FA30666420E726613EC129F4B7605718C3D92292761`; `angular.json` después de retirar la config `D980B7DCCFF7D550E96C1D380608EF7220A6DB411D9341B0913128F756CEDC1D`; captura móvil completa de borrador `DC617E9E8DBE6645BD81C92DDCA9752C747CF5AE2E81DD580C5A2B3FC1C0A10A`. Snapshot íntegro anterior al addendum: `snapshots/DEV-T020-before-append-20261208.md`, SHA-256 `4CF0CC442FAB3AA1EC666673AA162744D8B31D424B81688EA1BE48A76B4A2ECA`.

Estado Developer: T020 verificada localmente; QA Tester para AC-008-19 queda pendiente dentro de T013. El trabajo interno siguiente autorizado es T021 (PO-008-016), homologar la alerta única a la variante Link Color original sin cambiar comportamiento.

### T021 — alerta única con clases Link Color de PreClinic

Fecha: 2026-12-08 · America/Mexico_City. Se cambió únicamente el marcado de la alerta del encabezado de `access-admin-page.html`: conserva un solo `<div>`, el mismo texto y la transición de estado; usa `.alert.alert-info` para consulta y `.alert.alert-success` durante el alta, con `role="alert"`. Se retiraron `border`, `border-info` y `border-success`. No se agregaron anchors ni enlaces ficticios. La referencia original es `Plantilla/angular/src/app/features/pages/ui-interface/base-ui/alerts/alerts.component.html`, sección «Link Color» (clases `.alert.alert-info` / `.alert.alert-success`, `role="alert"`); el markup separado «Alerts with Border» usa `.border` y no se reutiliza.

Las pruebas focales también comprueban Info inicial y retorno Info al cancelar y tras guardar, Success al entrar al alta, `role="alert"`, ausencia de clases de borde y un solo elemento sin duplicado en el panel izquierdo. Captura real de `AccessAdminPage` Angular con mocks sintéticos locales, navegador Edge temporal, sin DEV/API/SQL/SECRET. Desktop y móvil muestran las dos variantes y conservan las cajas de entidades visibles. Las capturas PNG son 1440×900 y 390×844; el runtime móvil reportó `innerWidth=607`, `innerHeight=1312` en su métrica CSS, aunque el viewport físico de `Page.captureScreenshot` fue 390×844; la apariencia corresponde a la disposición móvil.

| Verificación | Resultado |
|---|---|
| `npx ng test --watch=false --include src/app/features/access-admin/pages/access-admin-page.spec.ts` | PASS, 33/33. Incluye Info/Success/retorno, rol accesible y ausencia de borde/duplicado. |
| `npm run build` | PASS. Se mantienen advertencias de imports SCSS anidados y budgets reportadas en T020. |
| Recorrido visual Angular local | PASS: Info y Success capturados en 1440×900 y 390×844; cada estado muestra un solo `.alert` con `role=alert`, clases esperadas sin `border`, y cero alertas en el panel izquierdo. El alta sintética abrió la vista; no se capturaron datos, confirmó, guardó ni rechazó. |
| Limpieza | PASS: servidor local detenido; configuración temporal `spec008-t021` y harness fuente retirados; `angular.json` vuelve a hash `D980B7DCCFF7D550E96C1D380608EF7220A6DB411D9341B0913128F756CEDC1D` y es JSON válido. El subdirectorio de build cache, si existe, no forma parte del código ni de la configuración. |

Evidencia: [Info desktop](evidence/T021-DEV-local-20261208/desktop-info-1440x900.png), [Success desktop](evidence/T021-DEV-local-20261208/desktop-success-1440x900.png), [Info móvil](evidence/T021-DEV-local-20261208/mobile-info-390x844.png), [Success móvil](evidence/T021-DEV-local-20261208/mobile-success-390x844.png), y sus métricas JSON.

Hashes SHA-256: `Plantilla/angular/src/app/features/pages/ui-interface/base-ui/alerts/alerts.component.html` `708FB0279AA8DAAA37A4E9C8A61D26A8E6B8B804A970A488ED76B0185E6D6B50`; template Angular modificado `488EF588B89F25648FF73FA30666420E726613EC129F4B7605718C3D92292761`; pruebas `A17C6534E3D4E44E356F7A33A8FD718AF2B5CBFE6A052C9C7EEA4BA54458AA51`; runner `capture-t021-states.cjs` `90FA11CA3D2D072CEA6054B920796D1DEE76180C378500F4530B9DDD60489738`; Info/Success desktop `5C2EB0CC6A4A847F3CF6687F05F883C7E4AD194F12EF8F1CFB4965076F30EB87` / `D1F3516218088496ABC2CAB885ED08F9711DA3A01C5D931B2F5D183FC154F7D6`; Info/Success móvil `F30CA528943CB27914694D9660623941D0A2D96318ECED4F123BBBE2E09F6770` / `654CF6F4C8EE43E4F0C8FB87BACFFFFD5F17A2F65C2262630E7EA90E3DDEC3B3`. Snapshot íntegro anterior al addendum: `snapshots/DEV-T021-before-append-20261208.md`, SHA-256 `610EA8936CAF52105B16707B99DB935A24CC36BEB96B7752080CCF7957D0DFE0`.

Estado Developer: T021 completa en fuente local; QA independiente de AC-008-20 queda para Tester dentro de T013. Ningún resultado local constituye QA de Tester ni altera T012, que continúa bloqueado por identidad vigente del servicio no acreditada.

### PO-008-018 — cotejo read-only de identidad para T012

Fecha: 2026-12-08 · America/Mexico_City. Se cotejaron los recibos existentes; no se ejecutó Docker, SSH, `Estado`, login, endpoint, smoke o despliegue en este paso.

| Fuente histórica | Identidad observada | Alcance real |
|---|---|---|
| `handoffs/007-alta-compania-chat/evidence/DEV-d005-candidate-20261208/send-completion.json` (F39) | Enviar exit 0/Swagger; tag `mantarraya-dev:rel-f39bc2ad…`; manifest-list `sha256:f8318da2aa4b777a407f9145cb8d8127edc27e5b2eae12851d9df373aa7d0190`; plataforma `sha256:058207050356c108b60b81daac3958290065eaa9cccc96f0933a9b7099e6e25e`; config `sha256:3f720183b1a18398a4fdce0621b10e8708ce9d5b2c7dbacb3ca8b710dfed66be`. | Recibo durable del Enviar SPEC007 en su momento. No es SPEC008 ni acredita el servicio actual. |
| `handoffs/008-alta-compania-guiada/evidence/T012-candidate-20261208/candidate-manifest.json` y `prepare-receipt.txt` | SPEC008 paquete SHA `81E8714D40CBEEC2E635D23C96724F87C115DAFEB97246F24E5546CCDF8570E8`; tag `mantarraya-dev:rel-81e8714d40cbeec2e635d23c96724f87c115dafeb97246f24e5546ccdf8570e8`; manifest-list `sha256:0307f34fc228791395f4424fe847d18197125e14708d9c12acd1712510147f5d`; plataforma `sha256:304cbfa60e8f8fa82d1f7b1c9386dc3c9cc01f1914e5db2ab1d862e020edb97d`; config `sha256:99d649617138d780239b1926c3a681d73a6549d70cb4f30c8add76d17a205c56`. | Candidata preparada, no prueba qué imagen atiende DEV hoy. |
| PO-008-005 / T012 receipt previo | Runtime visto entonces: manifest-list `sha256:cfa22820306e887dfa7010bc06ee83dac25381436450d0275ed73be5387d4466`; attestation `sha256:4f87ae006fe2dba2150849b9918e9013c1be6111dcddd2c1c3ed4dd955f043f6`; plataforma y config coincidentes con PO-008-004. | Aceptación expresa para ese smoke T012, aunque manifest-list/attestation difirieran de Preparar. No acredita una lectura actual posterior. |
| Inspección Docker histórica referida por T032 | `Config.Image=mantarraya-dev:mac-arm64`; `.Image=sha256:f8318da2aa4b777a407f9145cb8d8127edc27e5b2eae12851d9df373aa7d0190`; mapeo `127.0.0.1:15008`. | Evidencia histórica de la línea base F39. El campo Docker `.Image` es el ID de imagen del contenedor; el valor reportado coincide con el manifest-list de F39, no con los config/platform digests de SPEC008. No identifica el runtime actual. |

Conclusión: F39 no se reutiliza como SPEC008. El historial disponible acredita F39 en su Enviar y el runtime `cfa228…` que PO-008-005 aceptó para el smoke T012 en ese momento. Ninguno demuestra cuál imagen atiende `mantarraya-dev` hoy. El retest único de PO-008-017 permanece **no consumido**, sin login ni POST en este follow-up.

El único procedimiento documentado en `C:\Users\vlady\Mantarraya-Dev-Acceso\LEEME-CODEX.md` describe `Estado` (Swagger), `Traer`, `Empacar`, `Preparar` y `Enviar` por el wrapper/SSH. No documenta un canal actual para solicitar/recibir una inspección Docker read-only al operador de la Mac ni un wrapper con esa salida. `Estado` solo acredita que Swagger responde y no devuelve tag, `.Image` ni puertos. No hay desde esta sesión un canal autorizado identificable con el operador; por ello no se envió una petición por una vía no documentada ni se repitió ninguna inspección.

Bloqueo exacto y dato mínimo para levantarlo: el operador autorizado de Docker en la Mac debe compartir por el canal autorizado una sola salida read-only del contenedor `mantarraya-dev` con (1) `Config.Image` tag, (2) `.Image` con su tipo explícito como Docker image ID/config digest, y (3) `HostIp:HostPort` para `8080/tcp` (esperado `127.0.0.1:15008`). Esa salida se cotejará con el tag/config de SPEC008 y la identidad aceptada PO-008-005. Falta identificar/habilitar el canal de entrega a ese operador; no se requiere otra autorización PO. Hasta recibirla, T012 continúa PARTIAL/BLOCKED antes de login/POST.

Siguiente paso interno tras T021: Coordinator debe registrar esta dependencia y asignar al custodio/canal autorizado la entrega de la salida de inspección. Cuando la identidad actual se acredite, Developer ejecutará una vez el retest ya autorizado `/view` + captura Name en contexto QA propio; no hará Código ni `/confirm`.

### T012 — continuidad confirmada por PO y comparación con identidad autorizada

Fecha: 2026-12-08 · America/Mexico_City. El PO confirmó explícitamente que Mantarraya DEV no cambió de versión desde el recibo de Enviar SPEC007 F39. Se usa esa confirmación como continuidad documental: el servicio vigente se trata como F39, sin repetir inspección, consultar DEV/Docker, iniciar sesión ni emitir requests.

| Campo | F39 continuo por confirmación del PO | Candidata autorizada PO-008-004 | Identidad que PO-008-005 acepta para el smoke |
|---|---|---|---|
| Paquete SHA-256 | `F39BC2AD3B22E2C4D67FB9D258FA9F0F84AE4D0F2D344BDDCA57BEFFB3E3E9FE` | `81E8714D40CBEEC2E635D23C96724F87C115DAFEB97246F24E5546CCDF8570E8` | Mismo paquete SHA que PO-008-004: `81E8714D40CBEEC2E635D23C96724F87C115DAFEB97246F24E5546CCDF8570E8` |
| Tag | `mantarraya-dev:rel-f39bc2ad3b22e2c4d67fb9d258fa9f0f84ae4d0f2d344bddca57beffb3e3e9fe` | `mantarraya-dev:rel-81e8714d40cbeec2e635d23c96724f87c115dafeb97246f24e5546ccdf8570e8` | runtime del smoke previo de SPEC008; el tag del manifiesto PO-004 permanece `rel-81e8714d…` |
| Manifest-list | `sha256:f8318da2aa4b777a407f9145cb8d8127edc27e5b2eae12851d9df373aa7d0190` | `sha256:0307f34fc228791395f4424fe847d18197125e14708d9c12acd1712510147f5d` | `sha256:cfa22820306e887dfa7010bc06ee83dac25381436450d0275ed73be5387d4466` |
| Platform manifest | `sha256:058207050356c108b60b81daac3958290065eaa9cccc96f0933a9b7099e6e25e` | `sha256:304cbfa60e8f8fa82d1f7b1c9386dc3c9cc01f1914e5db2ab1d862e020edb97d` | Igual a PO-008-004: `sha256:304cbfa60e8f8fa82d1f7b1c9386dc3c9cc01f1914e5db2ab1d862e020edb97d` |
| Config digest | `sha256:3f720183b1a18398a4fdce0621b10e8708ce9d5b2c7dbacb3ca8b710dfed66be` | `sha256:99d649617138d780239b1926c3a681d73a6549d70cb4f30c8add76d17a205c56` | Igual a PO-008-004: `sha256:99d649617138d780239b1926c3a681d73a6549d70cb4f30c8add76d17a205c56` |
| Attestation | `sha256:3732fe2c196601f379f85ef39fb79a29b664b4838863f50e49be65cf0540bbd2` | Preparar: `sha256:01f75a9fd759acf8604044d54f813bac6aa4169d06a42520b040d77e7d4b6ad4` | Runtime previamente visto: `sha256:4f87ae006fe2dba2150849b9918e9013c1be6111dcddd2c1c3ed4dd955f043f6` |

Conclusión de identidad: la confirmación del PO permite tratar F39 como la versión continua del DEV desde el recibo SPEC007; no la transforma en la candidata SPEC008 ni en la identidad OCI limitada que PO-008-005 aceptó para ese smoke. F39 difiere de PO-008-004 en paquete SHA, tag, manifest-list, platform digest y config digest; también difiere del runtime PO-008-005 en manifest-list/attestation, y sus platform/config digests no coinciden con los de esa identidad. Por tanto, F39 **no coincide** con la identidad requerida por PO-008-017. No se hizo login, `/view`, `/capture` ni otra petición, y no se redesplegó.

El único retest de PO-008-017 continúa no consumido. El resultado de este cotejo es distinto del smoke original, que sí llegó a `/view` y recibió HTTP 422 al capturar Name; no reescribe ese resultado. T012 sigue **PARTIAL/BLOCKED** por la discrepancia de identidad. No se necesita otra autorización: hace falta una decisión/actualización de destino por PO o que Coordinator use la candidata/identidad ya aceptada mediante el proceso autorizado; Developer no sustituirá F39 por redespliegue en esta tarea.

Evidencia de continuidad: mensaje explícito del PO en el chat vigente («no hemos cambiado la versión de Mantarraya DEV desde el recibo del SPEC 007») más `handoffs/007-alta-compania-chat/evidence/DEV-d005-candidate-20261208/send-completion.json` y `handoffs/008-alta-compania-guiada/AUTHORIZATIONS.md` PO-008-004/005/017. No se realizó comprobación técnica del contenedor en este cotejo.

### T012 — envío autorizado PO-008-019 y preflight del retest único

Fecha: 2026-12-09 · America/Mexico_City. Este addendum reemplaza el bloqueo de identidad registrado en el párrafo anterior solo respecto al hecho de que PO-008-019 autorizó alinear el DEV con el paquete exacto. No afirma que se haya obtenido una inspección independiente del contenedor activo ni que el retest funcional haya ocurrido.

Antes de Enviar se recalcularon las huellas: el paquete candidato `D:\Proyectos\API_dev\packages\SPEC-008-candidate-20261208-r2.tar.gz` conserva SHA-256 `81E8714D40CBEEC2E635D23C96724F87C115DAFEB97246F24E5546CCDF8570E8`; el rollback F39 `D:\Proyectos\API_dev\comparaciones\20261208-064242-spec007-d005-before-change\SPEC007-D005-candidate.tar.gz` conserva SHA-256 `F39BC2AD3B22E2C4D67FB9D258FA9F0F84AE4D0F2D344BDDCA57BEFFB3E3E9FE`. El runbook documenta que el wrapper intenta restaurar la imagen previa si falla el inicio o Swagger. El paquete F39 exacto quedó disponible para reversión; no se ejecutó rollback ni se verificó esa ruta en una falla real.

Se ejecutó una sola vez `Mantarraya-Dev.ps1 -Accion Enviar -Paquete <paquete SPEC008 r2 exacto>`; salida de comando exit 0. La salida observada reportó el tag aprobado `mantarraya-dev:rel-81e8714d40cbeec2e635d23c96724f87c115dafeb97246f24e5546ccdf8570e8`, paquete SHA indicado arriba, manifest-list generado `sha256:49e8dd34fc303b997dfc44ae89b7dfd57464a85ddd87709253f06814185d911e`, platform manifest `sha256:304cbfa60e8f8fa82d1f7b1c9386dc3c9cc01f1914e5db2ab1d862e020edb97d`, config `sha256:99d649617138d780239b1926c3a681d73a6549d70cb4f30c8add76d17a205c56` y attestation `sha256:44010f7bd3a341227cd2b38a24f40a1ee05784d4773ca3f0f1d3323529e43011`. La plataforma y config coinciden con PO-008-004/005; el manifest-list y attestation generados no coinciden con los valores de Preparar (`0307f34f…`, `01f75a…`) ni con el runtime previo aceptado por PO-008-005 (`cfa22820…`, `4f87ae…`). El proceso reportó el contenedor recreado/iniciado, un `curl: (52) Empty reply from server` transitorio y, después, Swagger validado con el tag de SPEC008. Una ejecución posterior de `Estado` informó que Swagger respondía.

La salida de Enviar/Estado no produjo un recibo durable de inspección Docker con el campo `.Image` tipado ni el mapeo activo de `8080/tcp`. El puerto `15009` corresponde al túnel local documentado para `/api`; el mapeo Mac `127.0.0.1:15008` solo aparece en evidencia histórica, no se volvió a comprobar tras este envío. Por ello registro despliegue exitoso por wrapper y disponibilidad Swagger, pero **runtime/candidata activa no acreditados independientemente por `.Image` y puerto**. No se repitió `Enviar`, `Estado`, Docker ni SSH.

Después del envío se abrió una sola sesión QA propia de A-CHAT mediante el lector autorizado en memoria: login HTTP 200, my-screens HTTP 200, historial protegido HTTP 200, ruta `/administracion-accesos`; limpieza propia context-clear 204/logout 200 y navegador cerrado. La búsqueda limitada de la conversación sintética `SPEC008-T004-F3` en la lista cargada no la encontró (`syntheticFound=false`). No se abrió conversación, no se llamó `/view` ni `/capture`, y los contadores de `/chat`, `/view`, `/capture`, `/confirm` y `/reject` fueron cero. No hubo escritura de negocio. Esta sesión fallida para localizar F3 **no consume** el retest de PO-008-017; no se inició otro login ni se repitió la operación.

Evidencia nueva: [resultado saneado del preflight y sesión](evidence/T012-retest-20261209/result.json), SHA-256 `488AB9DBD1DDE2C0593AB569F207D7B26FA7648740BDC813FB8F716EAAD5DCB3`. La evidencia conserva estados y códigos de etapa; no contiene credenciales, cuerpos API ni contenidos de conversación. El recibo durable `evidence/T012-candidate-20261208/send-receipt.txt` es anterior y solo contiene la IP detectada del túnel; no lo atribuyo a este Enviar.

**Estado Developer T012: PARTIAL/BLOCKED.** El wrapper registró el envío y Swagger respondió, pero falta una evidencia durable actual del `.Image`/tag/puerto atendiendo la API y F3 no apareció en la lista de conversaciones de la sesión autenticada. El retest `/view` + una captura Name no se ejecutó y sigue sin consumir. Se requiere, antes de ese retest, (1) un recibo actual autorizado del contenedor/puerto que enlace `.Image` tipado con el tag/manifest de la candidata enviada, y (2) hacer visible/seleccionable la referencia sintética F3 en el historial sin abrir conversaciones reales; Coordinator debe resolver la vía de selección o confirmar el fixture vigente. No enviar otra imagen, no reintentar login, no consultar SQL y no alterar permisos/datos.

### Corrección local de alertas Danger — presentación del error sin conversación seleccionada

Fecha: 2026-12-09 · America/Mexico_City. Se modificó únicamente el marcado de errores ya existentes en `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html`: `errorMessage()` bajo el composer y `registrationInputError()` en el panel ahora usan `div.alert.alert-danger` con `role="alert"`. También el error de resumen en `company-registration-summary.component.html` usa la misma variante. Los tres siguen el ejemplo PreClinic Link Color de `Plantilla/angular/src/app/features/pages/ui-interface/base-ui/alerts/alerts.component.html` (sección «Link Color», muestra Danger). Se quitaron los párrafos sueltos `text-danger`; no se agregó CSS, enlace, llamada API ni cambio de flujo. La alerta única Info/Success del encabezado quedó intacta.

Se añadieron pruebas focales: en `access-admin-page.spec.ts`, (1) `startCompanyRegistration()` sin selección muestra el error con clases Link Color Danger y conserva exactamente una alerta Info en el encabezado, sin abrir la vista/API; (2) el error de validación en el panel usa la misma variante Danger; y en `company-registration-summary.component.spec.ts`, (3) el error del resumen usa Danger y `role="alert"`. Se ejecutó `npx ng test --watch=false --include src/app/features/access-admin/pages/access-admin-page.spec.ts --include src/app/features/access-admin/components/company-registration-summary/company-registration-summary.component.spec.ts`: PASS, 38/38. El runner Angular compiló las plantillas; quedaron dos advertencias `@import` anidado existentes de `company-registration-preclinic.scss`. No se ejecutó login, DEV/API, SQL, SECRET, despliegue ni QA Tester.

Huellas SHA-256: plantilla original PreClinic `alerts.component.html` `708FB0279AA8DAAA37A4E9C8A61D26A8E6B8B804A970A488ED76B0185E6D6B50`; Angular `access-admin-page.html` `2F16D19DB92BD1CCCF50C7312BA5B58B8C2F0DDC760B13130278C01D5D53CD87`; `access-admin-page.spec.ts` `05F656B161C17FC5230E933F05AC6C77EB764E2D8FBA03F989229276120DF8B8`; `company-registration-summary.component.html` `70CF9AB5E9C353E0EC9482278718FA55722D90CBB312341F331131613FF95589`; `company-registration-summary.component.spec.ts` `094367EB212DFAC645545FB9C8EAC6C91D10B71FC818C9D481FFDE8F83A7321E`.

La decisión PO de crear una conversación nueva al pulsar «+» sin selección aún no se implementó en esta corrección visual. La fuente Angular permite `conversationId: string | null` en `RagChatRequest`, pero el servicio actual ofrece `list`, `open` y `/chat`, sin una ruta separada para crear un hilo vacío. El `/chat` normal con ID null persiste turnos mediante `SaveConversationTurnAsync` y sigue el flujo de consulta; no lo reutilicé para alta. Coordinator debe incorporar la decisión al SDD/contrato y asignar el cambio que defina cómo crear el hilo preservando el alcance de captura y borrador. La conducta de eliminar conversaciones al cancelar sigue sin decisión; no se implementó.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Obtener identidad durable de Mantarraya DEV y resolver selección de F3 | Coordinator / custodio DEV | T012 PARTIAL/BLOCKED; PO-008-017 no consumido | Conseguir recibo actual de `.Image` tipado y mapeo de puerto; habilitar selección solo de F3 sintética antes del único `/view` + `/capture` Name. |
| Registrar la nueva conversación sin enviar un turno de búsqueda | Coordinator | Decisión PO comunicada; contrato de creación vacía no disponible | Definir la ruta/efecto permitido en SDD y asignar implementación; no reutilizar `/chat` sin decisión sobre persistencia y Foundry. |
| Cotejar la alerta Danger local | Tester | Developer verificación focal 38/38; no es QA independiente | Revisar en Angular la variante Danger cuando T013 tenga runtime/candidata aprobados. |

### T022 — cotejo documental de conversación vacía

Fecha: 2026-12-09 · America/Mexico_City. Revisión estática de la copia fuente oficial disponible en `D:\Proyectos\API_dev` y del cliente Angular de este workspace. No se realizó HTTP, SQL, login, test de producto ni cambio de fuente.

| Capa | Referencia observada | Contrato/efecto y conclusión |
|---|---|---|
| Rutas RAG de la API | `Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualController.cs`: `[Route("api/RAG-MarVirtual")]`; acciones `POST chat`, `context/clear`, `conversations/list` y `conversations/open`. No hay acción `conversations/create`, `conversations/new` ni ruta de creación vacía en los controladores inspeccionados. | No existe una ruta declarada para crear únicamente el contenedor de una conversación sin mensajes. |
| DTO y `/chat` normal | `Mantarraya.Auth.Api/Models/RagMarVirtual/RagChatContracts.cs`: `RagChatRequest(string? Question, Guid? ConversationId)`. `RagMarVirtualController.Chat` acepta la llamada normal y, al terminar consulta, pasa el ID nulo a `SaveAnswer`/`SaveConversationTurnAsync`. | `ConversationId=null` forma parte del contrato de chat. La implementación realiza el turno inicial y devuelve un nuevo ID, no un hilo vacío. |
| Persistencia de turno | `Mantarraya.Auth.Api/Data/RagMarVirtualRepository.cs`, `SaveConversationTurnAsync`; `DataBase/RAG-MarVirtual/002_RAGMarVirtual_ChatProcedures.sql`, `MARVIRTUAL.Chat_SaveConversationTurn` (líneas 223–250). | Cuando ID es null, el SP inserta `ChatConversations`, luego inserta el mensaje `user` y `assistant` y actualiza el hilo en la misma transacción. No es un endpoint de creación vacía. |
| Rama legacy del comando de alta | `RagMarVirtualController.Chat` despacha el comando exacto o metadatos `CompanyRegistration` a `ProcessCompanyRegistrationChat`; el método exige metadatos válidos y usa acción `BEGIN`. `DataBase/RAG-MarVirtual/SPEC007/001_CompanyRegistration.sql`, acción `BEGIN` (líneas 305–359), crea un hilo si ID es null y llama `Chat_SaveConversationTurn` con pregunta/comando y respuesta/prompt. | Puede iniciar el flujo desde `/chat` cuando se satisface ese contrato, pero persiste dos turnos; tampoco crea conversación vacía. La ruta exacta sigue siendo `/chat`, no una ruta separada de creación. |
| Flujo SPEC008 | `RagMarVirtualCompanyRegistration.cs`: `POST company-registration/v1/view` requiere `ConversationId` válido; `BEGIN_CAPTURE` de `Chat_CompanyRegistration` exige ID no nulo y conversación ya existente. | Las acciones de vista/captura no crean el contenedor de historial vacío. `view` solo abre vista sobre conversación existente; `BEGIN_CAPTURE` inicia captura técnica contra ella. |
| Angular | `MarVirtualWeb/src/app/features/access-admin/services/access-admin-chat.service.ts` expone `listConversations`, `openConversation`, `sendMessage`, `clearContext` y operaciones de registro; no hay `createConversation`. El modelo admite `conversationId: string | null`. `AccessAdminPage` pasa selección nula al chat normal, pero intercepta el comando de alta y `startCompanyRegistration()` devuelve error sin selección. | El cliente puede pedir un primer turno de chat con ID nulo; no implementa creación de hilo vacío. El `+` y el alta guiada no pueden comenzar sin un ID existente con los contratos actuales. |

**Resultado T022:** en el código fuente y contrato local inspeccionados no hay endpoint aprobado para crear una conversación vacía sin turno. Sí existe el comportamiento distinto de crear conversación como efecto de `/chat`, y el camino legacy del comando de alta que persiste el comando/prompt; no es equivalente a vacío y no se usó. Este hallazgo es revisión de fuente, no prueba runtime ni certifica que una versión desplegada coincida con esos archivos.

Huellas SHA-256 de fuentes revisadas: `RagMarVirtualController.cs` `7064C8D8F2DE968B46482DEB9E90E96175ED8D18A391D8B1F480E546603396C7`; `RagMarVirtualCompanyRegistration.cs` `F517141C836AAEEAAF984E767BEF53CA9A26A94C982B71ECED7848164999FC54`; `RagMarVirtualRepository.cs` `225AC2EFD360B61E6A83440DD9AFBE02D981D8A4893E9FB135F156DE56BB5B6D`; `RagChatContracts.cs` `F94E8EF080B41A760E38A50EF0A89C099FB66F2B7A8D7E3533F725B42E6F25FF`; `002_RAGMarVirtual_ChatProcedures.sql` `86990D6797830FCE6FCBA854533BF2DD687796724E77FE0756EDB181F9ECCE83`; `SPEC007/001_CompanyRegistration.sql` `5676F9F653A6A988E9AFA4D059724357610F5061D0DE62DBA9B091AFFD5BE8E3`; `access-admin-chat.service.ts` `6934A8F6A8E241584E511D94EA6A00FF67ACF27728978EA2B87638B001AAA574`; `access-admin-chat.models.ts` `91E145FEC853385B4ECD0FF208F7BA83B9BD3CB180DC71CBCBE530A0494F58FA`.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Definir soporte aprobado para hilo vacío al pulsar «+» sin selección | Coordinator | T022 fuente-only: ningún endpoint vacío existente; `/chat` crea hilo con turnos | Actualizar contrato/SDD para precisar persistencia e integración antes de asignar API/SP; no reutilizar el turno `/chat` como si fuera vacío. |

### T012 — causa del F3 ausente en selección, revisión source-only

Fecha: 2026-12-09 · America/Mexico_City. Se revisaron exclusivamente el artefacto existente y el código local de list/select/open. No hubo login, request HTTP, llamada a `openConversation`, `/view`, `/capture`, acceso SQL ni cambio de código.

**Evidencia existente:** `evidence/T012-retest-20261209/result.json` registra login 200, historial 200, ruta `/administracion-accesos`, `syntheticFound=false`, `visibleIndex=-1`, `conversationOpen=0` y cero solicitudes `/view`, `/capture`, `/chat`, `/confirm` o `/reject`. Su SHA-256 es `488AB9DBD1DDE2C0593AB569F207D7B26FA7648740BDC813FB8F716EAAD5DCB3`. El script comparó F3 contra toda la lista `component.conversations()` de Angular, no contra el subset visible; por eso la ausencia no se explica por el filtro de título ni por que el primer elemento visible no coincidiera. El artefacto no conserva el total devuelto por el endpoint ni un estado `/conversations/open` para F3.

**Causa confirmada en fuente:** el controlador `POST /api/RAG-MarVirtual/conversations/list` llama `RagMarVirtualRepository.ListConversationsAsync`; el procedimiento `MARVIRTUAL.Chat_ListConversations` devuelve `TOP (3)` ordenado por `UpdatedAt DESC, ConversationId DESC` (en `002_RAGMarVirtual_ChatProcedures.sql`, líneas 180–189). Angular copia ese resultado completo a `conversations()` (`AccessAdminPage.loadConversations`, línea 113). F3 no estaba en la lista que devolvió este endpoint en la única sesión registrada. La causa inmediata es, por tanto, exclusión del listado del servidor.

**Hipótesis separada:** el procedimiento `MARVIRTUAL.Chat_SaveConversationTurn` también elimina conversaciones posteriores a las tres más recientes (líneas 242–247 del mismo SQL). La fixture F3 pudo quedar fuera del top 3 o haber sido eliminada después de actividad de chat posterior. El resultado no permite distinguir ambas posibilidades: faltan el `openStatus` actual para su ID y un indicador de existencia/404. No se ejecutó esa lectura en este encargo.

**Vía soportada:** sí existe `POST /api/RAG-MarVirtual/conversations/open`, con `RagChatOpenRequest(ConversationId)`; la API valida sesión, permiso CHAT y propiedad de la conversación antes de llamar `GetConversationAsync`. `AccessAdminChatService.openConversation(conversationId)` implementa ese contrato. Así que F3 se podría recuperar por ID si aún existe y pertenece a A-CHAT. La interfaz ordinaria solo construye las filas seleccionables desde la respuesta `list` (máximo tres); no ofrece búsqueda/paginación ni selección independiente por ID. El endpoint `/open` es lectura de detalle, pero no se invocó y su status actual para F3 se desconoce.

**Dato exacto faltante:** respuesta actual de `/conversations/open` limitada a `status` (200 existe/accesible, 404 no disponible) para el ID sintético F3, o un recibo read-only equivalente del custodio. Ese dato determina si el ID puede recuperarse para el retest; no requiere inspeccionar contenido del chat. La tarea vigente prohibió la llamada, por lo que se deja a Coordinator determinar si ese paso está autorizado. Una vez confirmado, la vía de UI actual necesita que F3 vuelva a estar en el listado superior o que Coordinator/PO acepte la apertura Angular por el ID sintético; la entrada no se puede escoger desde el listado actual.

Fuentes y SHA-256 ya cotejados: `002_RAGMarVirtual_ChatProcedures.sql` `86990D6797830FCE6FCBA854533BF2DD687796724E77FE0756EDB181F9ECCE83`; `RagMarVirtualController.cs` `7064C8D8F2DE968B46482DEB9E90E96175ED8D18A391D8B1F480E546603396C7`; `RagMarVirtualRepository.cs` `225AC2EFD360B61E6A83440DD9AFBE02D981D8A4893E9FB135F156DE56BB5B6D`; `access-admin-page.ts` `DEC722F00B87A886242C97E87F1D658F595B083E03B897095C79954C819605E8`; `access-admin-chat.service.ts` `6934A8F6A8E241584E511D94EA6A00FF67ACF27728978EA2B87638B001AAA574`.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Resolver existencia actual y vía de selección sintética F3 | Coordinator | T012 PARTIAL; F3 ausente del top-3; borrado por retención solo es hipótesis | Decidir si autoriza obtener solo el status de `/conversations/open` por ID sintético; si existe, acordar apertura Angular soportada; si no, recrear fixture solo bajo autorización T004 vigente y actualizar referencias/baseline. |
| Reanudar T012 y T013 | Coordinator / Tester | T012 retest sin consumir; T013 bloqueada por T012 | Esperar identidad activa durable y una F3 seleccionable; no reintentar login ni llamar `/view`/`/capture` hasta resolverlas. |

### T022 — inicio desde «+» sin conversación seleccionada (implementación local)

Fecha: 2026-12-09 · America/Mexico_City. Se implementó únicamente Angular en `MarVirtualWeb/`; no se modificó API/SQL, no se desplegó, no se hizo smoke/runtime ni QA.

Cuando no hay conversación seleccionada y el composer está vacío, el «+» pasa el comando exacto por `AccessAdminChatService.sendMessage()` a `POST /api/RAG-MarVirtual/chat` con `ConversationId=null` y metadata `CompanyRegistration` versión 1. La interfaz valida la respuesta de alta, conserva el `ConversationId` y abre `/company-registration/v1/view` con el mismo `ClientViewNonce` del `BEGIN`, para no expirar la vista/propuesta recién creada. Presenta Nombre; las entradas posteriores continúan por `CompanyRegistrationFlow.capture()` hacia `/company-registration/v1/capture`, sin volver al endpoint de búsqueda/chat. El doble clic no duplica la petición; si el resultado del primer intento queda incierto y la persona vuelve a intentarlo, se reutilizan nonce y requestId para la clave idempotente. La guarda de borrador no cambia y no crea/envía cuando el composer contiene texto.

Verificación técnica local:

| Comando | Resultado |
|---|---|
| `npm test -- --watch=false --include=src/app/features/access-admin/pages/access-admin-page.spec.ts` | PASS 35/35; incluye envío único sin selección, comando exacto, `ConversationId=null`, nonce coincidente en `/view`, doble clic y capturas posteriores sin segundo `/chat` |
| `npm test -- --watch=false --include=src/app/features/access-admin/services/company-registration-flow.spec.ts` | PASS 30/30 |
| `npm run build` | PASS, exit 0; conserva advertencias de `@import` anidado y límites de tamaño de bundle/SCSS |

Evidencia saneada: `evidence/T022-DEV-local-20261209/result.json`. SHA-256 de fuentes: `access-admin-page.ts` `9482ACF23B914D1198037AE03591844D413785746670EBABC682E9AE3901E7B8`; `access-admin-page.spec.ts` `E80F4A076A48122B8B1AE3FAE8E6A508189A159BAABE472C250E0669F613A8E3`; `company-registration-flow.ts` `8A24E85F31913474400E6FFD4278E99561C2141396E60EF8667F84EB8688E4B1`.

Limitación: el endpoint existente `BEGIN` conserva en el historial su prompt legacy combinado («¿Cuál es el código y el nombre de la compañía?»). Mientras la captura está abierta, Angular muestra el flujo Name→Código solicitado. No se reescribe ni borra el turno persistido al cancelar; la permanencia/retención de la conversación sigue pendiente de decisión PO. El comportamiento no se ha verificado contra la candidata/runtime DEV.


### T012 — helper local para lectura de estado de F3 (sin consulta DEV)

Fecha: 2026-12-09 · America/Mexico_City. Añadí al helper de sesión `readConversationHttpStatusOnly(conversationId)`, disponible únicamente en una sesión A-CHAT autenticada. La función fija como destino `http://localhost:4200/api/RAG-MarVirtual/conversations/open`, acepta solamente la conversación sintética F3 `457d433e-f36b-1410-89c5-007abd9c3a9b`, reutiliza el Bearer privado capturado durante el login normal y emite exactamente un `POST` con `{conversationId}`. No admite URL/path ni IDs arbitrarios. Cancela `response.body` sin leerlo ni parsearlo y devuelve solamente `200`, `404` o un estado/error saneado (`HTTP_STATUS_OTHER`, `REQUEST_FAILED`, etc.). No imprime ni guarda token, body o respuesta; el token se borra al cerrar la sesión. La operación no agrega eventos de red a la evidencia.

Prueba offline sintética: verifica destino/método/ID exactos, una sola llamada, cancelación del body, cero invocaciones de `json()`/`text()`, tratamiento de 200/404/otros errores y rechazo previo de cualquier ID distinto. Comando `npm test -- --test-name-pattern="T012 reader"` en `tools/faro-qa-runner`: PASS, 9 pruebas, 0 fallas. Esta verificación no hizo login ni llamada DEV, no consultó el estado de F3 y no consumió la consulta única autorizada. Coordinator puede realizarla con una sesión A-CHAT nueva; no se ejecutó aquí consulta real ni `/view`/`/capture`.

SHA-256 de cambios: `tools/faro-qa-runner/src/login-dev.mjs` `EBCD84CB83E8C50D3A6968945FDFF5A58F3DF10C6DAC4E644EA8FDF2E09D9694`; `tools/faro-qa-runner/test/conversation-status-only.test.mjs` `41F2A8150A5D1522670851BF3A4B477A037FDCA536BB3188C36AAC3C3EA83715`.


### T012 — preflight de carga del login desde proceso QA local

Fecha: 2026-12-09 · America/Mexico_City. Con Chromium de Playwright del paquete y contexto limpio, la primera ejecución sin `PLAYWRIGHT_BROWSERS_PATH=0` no pudo iniciar porque no encontró el ejecutable en el cache predeterminado. Repetí únicamente la carga del formulario con la ruta de navegador que ya configura `openDevQaSession` (`PLAYWRIGHT_BROWSERS_PATH=0`): Chromium inició, pero `page.goto('http://localhost:4200/login')` agotó el tiempo con `net::ERR_CONNECTION_TIMED_OUT`; no hubo respuesta HTTP (`status=null`). Una comprobación local de solo lectura encontró que no hay listener en puerto 4200 en este equipo; `localhost` resuelve a `::1` y `127.0.0.1`. El límite es el servicio local del puerto 4200 no disponible desde este proceso, no Google ni SECRET.

No leí SECRET, no llené campos, no pulsé Submit, no emití POST de aplicación, no ejecuté la lectura F3 ni cambié red/configuración. El único procedimiento vigente de login sigue siendo `http://localhost:4200/login` (QA_LOGIN_DEV.md); requiere que el servidor local esté ejecutándose. Para avanzar sin cambiar configuración, Coordinator puede comprobar ese URL desde la pestaña @Browser ya abierta en su propio hilo, si esa pestaña conserva el servicio DEV, o ejecutar el preflight desde el proceso donde el servidor efectivamente escucha. La consulta F3 queda pendiente y reservada a Coordinator tras el preflight.

Evidencia saneada: intento Playwright con contexto nuevo, resultado `NAVIGATION_OR_FORM_CHECK_FAILED`, error literal `net::ERR_CONNECTION_TIMED_OUT`, HTTP `null`, campos/submit no inspeccionados porque falló antes de la carga; listener local `false`. No se guardaron cookies, cuerpos ni credenciales.

### T012 — verificación del arranque frontend existente

Fecha: 2026-12-09 · America/Mexico_City. Revisé `MarVirtualWeb/package.json`: `npm start` ejecuta `ng serve`; `angular.json` conecta ese frontend local al proxy ya configurado `proxy.mantarraya-dev.json` (`/api/**` → `http://127.0.0.1:15009`). El antecedente de smoke en DEV documenta este mismo arreglo como Angular local + túnel API existente. No se inicia ni se cambia el proxy aquí.

Intenté el comando existente `npm start` para evaluar el preflight de formulario. Angular terminó antes de servir la página con `Port 4200 is already in use`; el proceso no quedó iniciado. A continuación, desde el mismo proceso consulté los sockets TCP locales: no hay listener visible en 4200, y las conexiones de diagnóstico a `::1:4200` y `127.0.0.1:4200` fallaron. Esto distingue el estado observado de «el frontend no fue iniciado por este runner» de la posibilidad de un servicio/puerto del host compartido que el runner aislado no puede ver: el proceso Angular reporta conflicto de puerto, mientras que la enumeración y conexión del runner no ven ningún listener. No hay una vía documentada que vincule este runner aislado al host/proceso donde pudo quedar abierto el Faro existente.

Por ese límite no usé otro puerto, no inicié otro entorno/proxy, no leí SECRET, no inspeccioné ni rellené campos y no envié solicitudes de producto. No se obtuvo HTTP ni evidencia de formulario/candidata; el `npm start` local no debe presentarse como runtime/candidata DEV. Vía existente para continuar: Coordinator puede realizar el preflight desde el `@Browser`/proceso donde esté abierta y accesible la instancia autorizada `http://localhost:4200/login`; si ese host no responde, hace falta un enlace documentado/autorizado al host que posee el DEV local. No ejecuté la consulta status-only de F3, que sigue reservada a Coordinator.

### T012 — capacidad de enlace de este turno al @Browser

Fecha: 2026-12-09 · America/Mexico_City. En un intento único desde este turno, solicité crear una pestaña nueva del navegador integrado en `http://localhost:4200/login` para observar solo el formulario. El binding respondió exactamente `Browser is not available: iab`; no se creó ninguna pestaña ni se leyó estado/campo. No se reintentó, no se enlazó la pestaña previa ni se interactuó con credenciales o formularios.

Conclusión de capacidad: este runtime Developer no puede usar el IAB de su propio chat. Coordinator sí informó que desde su navegador integrado abrió una pestaña nueva de localhost:4200/login y vio el formulario sin tocar campos ni enviar. Esa es la vía actualmente disponible y válida para el preflight, realizada por Coordinator en su propio navegador; no debe registrarse como acceso Developer. La consulta F3 status-only queda sin ejecutar y reservada a Coordinator después de un preflight válido. Hash del reporte se entrega en el handoff del turno.

### T012 — preflight @Browser desde el turno Developer

Fecha: 2026-12-09 · America/Mexico_City. El inventario único de navegador de este turno devolvió Chrome extension, ID `1` (no IAB). El primer intento de crear pestaña con `visible:true` respondió `Capability is not available: visibility` y no abrió una pestaña. Reutilizando el mismo binding, sin la opción no soportada, se creó una pestaña QA temporal nueva (ID `876638837`) en `http://localhost:4200/login`; la navegación mostró `MarVirtual | El Faro`, el encabezado `Inicia sesión`, los controles de usuario/contraseña visibles y el botón `Iniciar sesión` deshabilitado. No se leyó ningún valor de campo, no se rellenó ni se pulsó el botón. El tab anterior no se enlazó ni tocó.

Esta es una comprobación de capacidad/página del navegador integrado de este turno, no login, autenticación, autorización, runtime/candidata verificada ni QA funcional. El acceso funciona en Chrome extension tras omitir `visible`; el binding IAB sigue no disponible. No se ejecutó la consulta F3. La pestaña temporal queda sin marcar y se cerrará al final del turno.

### T012 — auditoría documental de SECRET hacia Chrome extension/@Browser

Fecha: 2026-12-09 · America/Mexico_City. Revisión solo lectura de `handoffs/QA_LOGIN_DEV.md` (secuencia 1–3 y sección Comando común), `handoffs/WORKFLOW.md` (regla de login/preflight y traspaso @Browser), `AGENTES/DEVELOPMENT/AGENTS.md` (Medio QA DEV), todo `tools/faro-qa-runner/src`, sus pruebas/configuración de paquete y el proxy/arranque Angular.

No encontré una vía documentada para que `readIdentity()` en memoria autentique una pestaña nueva propiedad de Chrome extension/@Browser ni para pasar de esa pestaña su access token privado a `readConversationHttpStatusOnly`. Los scripts actuales muestran una arquitectura distinta: `secret-reader.mjs:46` devuelve los campos a `login-dev.mjs`; `login-dev.mjs:183-195` lanza su propio Playwright Chromium (`--disable-extensions`) y contexto; `login-dev.mjs:286-291` lee la identidad y rellena únicamente el formulario de ese Chromium; el helper de estado queda vinculado a ese mismo token/cierre de sesión. El paquete declara Playwright, pero no un SDK, binding o API para controlar la instancia Chrome extension ni un handoff seguro de sesión entre procesos. Los documentos autorizan la lectura rutinaria con el helper y distinguen el navegador para comprobaciones que requieren @Browser, pero no definen un puente de secretos ni transferencia de autenticación entre ambos runtimes.

La falta concreta es una integración aprobada entre el proceso Node (lector SECRET + token privado) y el tab Chrome extension del chat, que permita rellenar por locator dentro del mismo proceso autorizado y mantener el token fuera de argumentos, tool inputs, logs y reportes. Resolverla requiere que el custodio de Codex Desktop/Chrome extension runner (no nombrado en el repositorio) documente/provisione esa API o un handoff equivalente de credencial/sesión en memoria; no es una limitación del endpoint. No implementé puente ni cambié tools/config. No leí SECRET, no inicié sesión, no envié POST ni ejecuté F3. La pestaña nueva que abrió Developer sigue siendo solo preflight de página; Coordinator puede autenticarse desde su runner normal existente, pero ese acceso no se convierte en sesión Developer ni resuelve la vía aquí solicitada.

Fuentes/hashes consultados: `secret-reader.mjs` SHA `87F7FF933D424D9CD14718B6605734E940B6FC64C8D63C21CF1F4703E0BFCD37`; `login-dev.mjs` SHA `EBCD84CB83E8C50D3A6968945FDFF5A58F3DF10C6DAC4E644EA8FDF2E09D9694`; `QA_LOGIN_DEV.md` consultado en su versión vigente; `AGENTS.md`/WORKFLOW y `AGENTES/DEVELOPMENT/AGENTS.md` revisados sin una API/bridge de extensión. Solo este DEV_REPORT recibió esta conclusión.

### T012 — addendum de procedencia: preflight Coordinator (2026-12-09)

Por referencia del Coordinator, su preflight desde proceso Coordinator no pudo iniciar Playwright porque faltaba Chromium (`browserType.launch: Executable doesn't exist`). La navegación a `http://localhost:4200/login` quedó sin respuesta (`HTTP=null`, `ETIMEDOUT:fetch failed`). Esta evidencia pertenece exclusivamente al proceso Coordinator; no es una ejecución Developer, no acredita login ni resultado de la consulta F3. Según el recibo del Coordinator, no se leyó SECRET, no hubo login ni consulta F3. Developer no instaló Chromium ni cambió configuración para este addendum.

## Ejecutor local QA común — 2026-12-09 · America/Mexico_City

Instrucción expresa del PO en Login en la Tribu: implementar el ejecutor local y conectarlo con Tribu. Implementación en `tools/faro-qa-runner/src/local-executor.mjs`: acciones cerradas preflight/login/f3-status, validación de argumentos, navegador empaquetado, sin shell/servicio residente, API `runLocalQaCase` para ejecutar casos en la misma página autenticada y cerrar en finally. F3 usa recibo exclusivo antes de enviar la consulta de PO-008-022 para impedir repeticiones por invocaciones concurrentes o resultado incierto; no se borran recibos para reintentar. No se modificó Angular/API/SQL ni el runtime.

Corrección del diagnóstico: `exec_command` con permisos locales oficiales `require_escalated` aprobados alcanzó localhost:4200: preflight FORM_HTTP=200 FORM_VISIBLE=true; login A-CHAT AUTHENTICATED login=200 HISTORY_ALLOWED, exit0. No hace falta custodio externo ni bridge Chrome para esta vía. Los intentos aislados anteriores no probaron indisponibilidad del servicio. Se actualizó la guía común y AGENTS para futuras SPEC; Tribu recibió instrucción de ejecutar por sí misma usando el mecanismo oficial de aprobación, respetando sus permisos efectivos.

Verificación técnica: 7/7 pruebas focales (argumentos, lector status-only y login) PASS y syntax-check de status-f3 PASS. Evidencia propia: `evidence/qa-local/executor-validation-20261209.json`. No se consumió F3 desde este chat, no hubo /view ni captura Name. Las pruebas de producto y el gate de imagen activa conservan sus estados reales. Espera evidencia propia de ejecución de Tribu.

### T012 — addendum de procedencia: preflight y consulta status-only de Coordinator (2026-12-09)

Por recibo de Coordinator, su ejecución de `local-executor.mjs preflight` con `require_escalated` obtuvo `FORM_HTTP=200` y `FORM_VISIBLE=true`. El login A-CHAT separado reportó `AUTHENTICATED`, `login=200`, `HISTORY_ALLOWED`. Coordinator ejecutó exactamente una consulta status-only autorizada PO-008-022 con `local-executor.mjs f3-status`; resultado `F3_HTTP=404`. Recibo exclusivo: `evidence/qa-local/PO-008-022-F3.json`, SHA-256 `3B8DA5A652FBC1B4132D3035E17155679CC2F9624F4494747AE9ADA8B7D5940A`. Según el recibo, el cuerpo no se leyó; no hubo `/view`, `/capture` ni escritura de compañía. Estos resultados pertenecen al proceso Coordinator y no son una ejecución Developer ni QA Tester independiente. T012 sigue bloqueada: F3 no existe (HTTP 404) y el `.Image` del runtime activo aún no está acreditado. Developer no repitió comandos, no leyó SECRET ni cambió QA/configuración.

Actualización de verificación del ejecutor: `npm test` PASS 22/22. Tribu 07 acreditó por su propia ejecución preflight200 y login200/HISTORY_ALLOWED con el ejecutor local oficial. Después consumió PO-008-022 una vez: F3_HTTP=404; recibo `evidence/qa-local/PO-008-022-F3.json`, SHA-256 `3B8DA5A652FBC1B4132D3035E17155679CC2F9624F4494747AE9ADA8B7D5940A`. La conexión con Tribu quedó comprobada sin comandos manuales del PO. El 404 y la identidad activa de imagen son requisitos funcionales separados del login; no repetir F3 ni ejecutar captura bajo este resultado.

### T012 — lectura sobre disponibilidad o sustitución de referencia sintética

Fecha: 2026-12-09 · America/Mexico_City. Se cotejaron `AUTHORIZATIONS.md` PO-008-006/017/022, recibos T004 y T012, y los métodos Angular de abrir/iniciar conversación.

PO-008-006 autorizó preparar exactamente tres conversaciones ficticias para T004 y no abrir ni modificar chats reales. La evidencia Tester de T004 registra que F1 `3a7d433e-f36b-1410-89c5-007abd9c3a9b` y F2 `3e7d433e-f36b-1410-89c5-007abd9c3a9b` respondieron `openStatus=200`, con dos mensajes y hashes de baseline coincidentes en esa ejecución. F3 `457d433e-f36b-1410-89c5-007abd9c3a9b` tuvo la misma comprobación histórica; la lectura status-only posterior autorizada en PO-008-022 y recibida por Coordinator fue `404`. El body de esa consulta no se leyó. PO-008-022 queda consumida y no se propone repetirla.

La evidencia de T004 demuestra disponibilidad pasada de F1/F2, no disponibilidad actual tras el 404 de F3; no se puede afirmar aquí que sigan en la lista. Tampoco hay evidencia para reemplazar F3 con una referencia nueva. El cliente sí dispone de un flujo soportado para iniciar una conversación mediante `/chat` con `ConversationId=null` (en `access-admin-page.ts:startCompanyRegistration` y el servicio `sendMessage`), pero esa ruta crea y persiste comando/respuesta en el historial. PO-008-006 limita la creación a los tres fixtures T004 ya preparados; PO-008-017 autoriza exactamente un `/view` y una captura Name, repitiendo el paso fallido; PO-008-022 permitió solo comprobar F3. Ninguna decisión vigente autoriza crear un cuarto hilo ni ampliar el retest con una nueva escritura de historial.

Conclusión: hay dos referencias sintéticas preexistentes (`F1`, `F2`) con evidencia suficiente de que fueron reales y seleccionables durante T004, pero no existe evidencia actual de que estén disponibles ahora. La nueva referencia no tiene un procedimiento reutilizable autorizado bajo el alcance vigente. Falta una decisión del PO que elija entre (a) autorizar la selección/uso de F1 o F2 para el único retest y una comprobación actual limitada para ese ID, o (b) autorizar la creación de exactamente un fixture sintético adicional para T012 por el flujo `/chat` soportado, definiendo que su alta de historial es aceptable. No se ejecutó ninguno de esos pasos ni se alteró T004/F1/F2/F3. T012 conserva el 404 de F3 y PO-008-022 consumida; esta revisión no cambia estado QA ni `CURRENT_TASK.md`.

Evidencia consultada: `AUTHORIZATIONS.md` SHA-256 `5BCC1EFE5CC63B4D8983BF2A656765DD3185E26EF66C390305204036F303030B`; `evidence/TEST-T004-20261208/result.json` SHA-256 `C4DA2AE5A64435038BB8AB7A25A6718A12A18B710A16AAD4868D42623341119F`; `evidence/T012-retest-20261209/result.json` SHA-256 `488AB9DBD1DDE2C0593AB569F207D7B26FA7648740BDC813FB8F716EAAD5DCB3`; `evidence/qa-local/PO-008-022-F3.json` SHA-256 `3B8DA5A652FBC1B4132D3035E17155679CC2F9624F4494747AE9ADA8B7D5940A`; `access-admin-page.ts` SHA-256 `9482ACF23B914D1198037AE03591844D413785746670EBABC682E9AE3901E7B8`; `access-admin-chat.service.ts` SHA-256 `6934A8F6A8E241584E511D94EA6A00FF67ACF27728978EA2B87638B001AAA574`.

### T012 — PO-008-023, F1 status-only Developer

Fecha: 2026-12-09 · America/Mexico_City. Implementé la acción fija `f1-status` del ejecutor local. Acepta solo la acción sin argumentos, usa alias A-CHAT, mantiene el access token en la sesión/helper, fija el ID F1 `3a7d433e-f36b-1410-89c5-007abd9c3a9b` y el endpoint `/api/RAG-MarVirtual/conversations/open`; cancela `response.body` sin leerlo/parsearlo y permite salida solo `F1_HTTP=200`, `F1_HTTP=404` o `F1_HTTP=NOT_OBSERVED`. Crea `evidence/qa-local/PO-008-023-F1.json` con `flag=wx` antes del POST; si el recibo ya existe, la acción se detiene antes de abrir sesión. No acepta ID, ruta, URL, alias ni otros argumentos para esa acción.

Verificación offline: `npm test` en `tools/faro-qa-runner` PASS, 26/26; incluye ruta/ID/método fijos, una llamada, cancelación y cero `json()`/`text()`, allowlist, rechazo de argumentos/alias y recibo exclusivo creado antes de la consulta; `node --check` para `status-f1.mjs` y `local-executor.mjs` PASS. `git diff --check` limpio.

Ejecución autorizada: preflight local con `require_escalated` obtuvo `FORM_HTTP=200 FORM_VISIBLE=true`; no leyó SECRET ni llamó API. La comprobación previa encontró ausente el recibo PO-008-023-F1. Ejecuté una sola vez `npm run local -- f1-status` con `require_escalated`. El login propio A-CHAT pasó las guardas normales del helper; resultado status-only `F1_HTTP=404`. Recibo `evidence/qa-local/PO-008-023-F1.json`, SHA-256 `3D4686CE47748198CC4B783A2C5D11DDE63C5F234DBFAC9F3416D29352F6D4A5`; solo registra autorización, referencia F1, `ATTEMPTED`, HTTP 404 y hora. El body no se leyó ni guardó.

No se abrieron ni crearon conversaciones por UI, no se ejecutó `/view` ni `/capture`, no se escribió compañía/vínculo y no se tocaron SQL, Docker, permisos, configuración ni despliegue. PO-008-022/F3 no se modificó ni repitió. T012 continúa bloqueada para su retest funcional: F1 también devuelve 404 y el gate de `.Image` activa sigue sin acreditarse frente a la candidata.

SHA-256 del código/pruebas: `login-dev.mjs` `03B01930C4DFB6B1391E655B18E7A87E9A15905D47296EFAD3755EEDC2ADAE7F`; `local-executor.mjs` `EB24DB8EF05C2E905657ECCD2AE9688DBF162A5BE62CBD4597C37E422AE7812C`; `status-f1.mjs` `28DFCA16F5124088A639B28E1D404BFA468F2146222C61392A7E146C5AACD894`; `conversation-status-only.test.mjs` `078A19720A586F787B1C86D52F9A732B9AB8FE26CFF3E27221C51C9587BDF370`; `local-executor.test.mjs` `67780C7ABDBB1114F3B018B5D00A62A26D3CA760132477A1D235CDCFBF238239`; `status-f1.test.mjs` `2F0C23F8D8E78B4DAC0805182D27A166A113C5E02C92199515FD81815BD6B9AF`.

### T012 — PO-008-024, F2 status-only Developer

Fecha: 2026-12-09 · America/Mexico_City. Añadí la acción cerrada `f2-status` al ejecutor local y un lector fijo para A-CHAT y la referencia F2 `3e7d433e-f36b-1410-89c5-007abd9c3a9b`. El lector hace exactamente un POST a `/api/RAG-MarVirtual/conversations/open`, cancela el body sin leerlo ni parsearlo y devuelve solo `200`, `404` o un resultado saneado. La acción crea primero el recibo exclusivo `evidence/qa-local/PO-008-024-F2.json` con `wx`; si ya existe, se detiene antes de abrir sesión. No acepta ID, ruta, URL o alias por argumento.

Verificación offline: `npm test` PASS 30/30; `node --check` de `login-dev.mjs`, `local-executor.mjs` y `status-f2.mjs` PASS; `git diff --check` sin errores de whitespace (solo avisos de conversión LF/CRLF preexistentes del workspace). Las pruebas verifican ID/ruta/método fijos, una llamada, cancelación del body sin `json()`/`text()`, rechazo de argumentos/alias y recibo `wx` antes de la petición.

Ejecución según PO-008-024: preflight con permiso oficial `require_escalated` obtuvo `FORM_HTTP=200 FORM_VISIBLE=true`; el recibo dedicado se comprobó ausente inmediatamente antes de ejecutar. `npm run local -- f2-status` con el mismo mecanismo realizó un solo login QA normal A-CHAT en sesión propia y una sola consulta status-only; salida `F2_HTTP=404`. Recibo `evidence/qa-local/PO-008-024-F2.json`, SHA-256 `AB140B06D834A5EEA6E1A8A5B77F7D399E51B395445DE958AB596874563CABF7`; registra solo autorización, referencia F2, `ATTEMPTED`, HTTP 404 y hora. El body no se leyó ni guardó.

No se abrió ni creó conversación, no se ejecutó `/view` ni `/capture`, no se guardó compañía o vínculo y no se tocaron SQL, Docker, permisos, configuración o despliegue. Esta acción no acredita T012: F2 devolvió 404 y la identidad `.Image` del runtime activo sigue sin acreditarse frente a la candidata. No repetir F2. Hashes de esta implementación: `login-dev.mjs` `DDF4C2BAC932A06BE78B6EBDA168A02783DD526686A59EF73F11ACE2585D3436`; `local-executor.mjs` `BB1BA1536FF961CB2521D98A8A16AD4C629912257D4B61D08E76273B9D68838C`; `status-f2.mjs` `419EDEB22E6548F98C386E6EE03B6A6A1C55690695DB3BA17E157E686E5FB064`; pruebas `conversation-status-only.test.mjs` `EC96B7709ACCF9141D5161B9AFA6470CC15C9AC24E9B079BD9C365F58BE0EA00`, `local-executor.test.mjs` `D06F9F452A3472ADAFD815B5A1A09EEAAFC54F6FAC0958E70143166288ADBC91`, `status-f2.test.mjs` `F0B85979913D19F51AB00ED5CED70F90B7B8AF5BB4105F096903A6527F7B8080`.

### T012 — PO-008-025, F1 status-only Developer

Fecha: 2026-12-09 · America/Mexico_City. Añadí `f1-status-025`, una acción de una sola ejecución para la referencia F1 fija `3a7d433e-f36b-1410-89c5-007abd9c3a9b`, separada del recibo PO-008-023 ya consumido. Reutiliza el helper A-CHAT que fija ID y endpoint, descarta/cancela el body sin leerlo y solo emite `F1_HTTP=200|404|NOT_OBSERVED`. El recibo exclusivo `evidence/qa-local/PO-008-025-F1.json` se reclama con `wx` antes del POST; un recibo existente impide iniciar sesión o volver a consultar.

Verificación offline: `npm test` PASS 32/32; `node --check` en `status-f1-025.mjs` y `local-executor.mjs` PASS; `git diff --check` sin errores. Las pruebas cubren acción y argumentos cerrados, un único status request, recibo `wx` previo y bloqueo cuando el recibo ya existe.

Preflight con `require_escalated`: `FORM_HTTP=200 FORM_VISIBLE=true`. El recibo PO-008-025-F1 se comprobó ausente inmediatamente antes de la ejecución. Ejecuté una vez `npm run local -- f1-status-025` con el mismo mecanismo; resultado `F1_HTTP=404`. El body no se leyó ni se guardó. Recibo `evidence/qa-local/PO-008-025-F1.json`, SHA-256 `2C4E1A52E7AA348DA9110F0AD89072ACF000CD6183A8728673B84A39BF306479`; contiene únicamente autorización, referencia F1, estado intentado, HTTP y hora. No se abrió ni creó conversación, no se ejecutó `/view` ni `/capture` y no se escribió compañía/vínculo. La consulta PO-008-025 queda consumida; no repetirla.

### T012 — cotejo documental de identidad del runtime postdespliegue

Fecha: 2026-12-09 · America/Mexico_City. Cotejé solo los recibos y manifiestos existentes ya identificados: `evidence/T012-candidate-20261208/candidate-manifest.json` (SHA-256 `B01823ACB8AA81FB12E6379CF3478F9285F8495273A4AAEFFBA08A53407B4634`), `prepare-receipt.txt` (SHA-256 `031180A80103C2B8AE3049A700DD2BF16DF0E37C0427EE6B398BC631FB621685`), `send-receipt.txt` (SHA-256 `3045258159729D910EF5993471C6F5F3DE9EE44B98B35DAC5E6A955BFC36A27C`), `T012-smoke-20261208/result.json` (SHA-256 `7A664B579AFCAC3F8F4B60A71EE5A573F8E3E2A638BC1311C6A08BB626A46600`) y `T012-retest-20261209/result.json` (SHA-256 `488AB9DBD1DDE2C0593AB569F207D7B26FA7648740BDC813FB8F716EAAD5DCB3`), junto con el registro de Enviar ya documentado en este reporte. El manifiesto/recibo de Preparar identifica la candidata —paquete SHA `81E8714D…`, tag, manifest-list `0307f34f…`, plataforma y config—, pero es de preparación, no del runtime activo. El archivo llamado `send-receipt.txt` no es un recibo de despliegue: solo registra la IP detectada por el túnel. El addendum de Enviar documenta que el contenedor se recreó y Swagger validó, pero expresamente dice que no se generó recibo de despliegue separado; reporta tag/paquete, plataforma/config y manifest-list generado `cfa22820…` (distinto del autorizado), sin un `.Image` tipado leído después del despliegue. Los JSON de smoke/retest no contienen campos de identidad OCI. Por tanto, la evidencia revisada no demuestra qué `.Image` atiende ahora el puerto 15008 ni prueba que sea la candidata; el campo faltante es un `.Image` tipado del contenedor activo posterior a PO-008-019, ligado al servicio/puerto 15008 y a la hora de lectura. No ejecuté `docker inspect`, llamadas API/red/SQL ni despliegue.

Estado independiente de T012: F1 PO-008-025 devolvió 404 y queda consumida; la identidad `.Image` activa sigue no acreditada. No ejecuté `/view` ni `/capture`; no cambiar el estado QA desde este reporte de Developer.

### T012 — PO-008-026, F2 status-only y cotejo de identidad runtime

Fecha: 2026-12-09 · America/Mexico_City. Implementé la acción fija `f2-status-026`, distinta de PO-008-024 cuyo recibo ya estaba consumido. Usa A-CHAT por helper normal y la referencia F2 fija `3e7d433e-f36b-1410-89c5-007abd9c3a9b` en el endpoint status-only existente; el body se cancela sin lectura/parsing y solo se emite `F2_HTTP=<status>`. Crea `evidence/qa-local/PO-008-026-F2.json` con `wx` antes del POST; si existe, no inicia sesión ni consulta.

Verificación técnica: `npm test` PASS 34/34; `node --check` de `status-f2-026.mjs` y `local-executor.mjs` PASS; `git diff --check` limpio. Las pruebas offline comprueban alias/acción cerrados, una petición, recibo `wx` antes de la consulta y bloqueo de repetición.

Ejecución PO-008-026: preflight elevado GET-only `FORM_HTTP=200 FORM_VISIBLE=true`; el recibo dedicado estaba ausente inmediatamente antes de ejecutar. Una invocación elevada de `npm run local -- f2-status-026` devolvió `F2_HTTP=404`. El body no se leyó ni guardó. Recibo `evidence/qa-local/PO-008-026-F2.json`, SHA-256 `DB7ECB05E7BC7D4916214388EFC9B2F3FBF7EE2E2D6E0553AC602E2FEBF3C913`. No se abrió/creó/modificó conversación ni hubo `/view`, `/capture` o escritura de compañía. PO-008-026 queda consumida; no repetir F2. El HTTP 200 histórico de F2 en T004 (dos mensajes/hash baseline de aquella comprobación) y este 404 actual son observaciones temporalmente distintas; no se sobrescribe la evidencia histórica.

Cotejo paralelo de identidad, solo con artefactos existentes: `candidate-manifest.json` (SHA-256 `B01823ACB8AA81FB12E6379CF3478F9285F8495273A4AAEFFBA08A53407B4634`) y `prepare-receipt.txt` identifican la candidata preparada, paquete SHA `81E8714D…`, tag, manifest-list `sha256:0307f34f…`, manifest de plataforma y config. No acreditan el contenedor activo. El `send-receipt.txt` (SHA-256 `3045258159729D910EF5993471C6F5F3DE9EE44B98B35DAC5E6A955BFC36A27C`) solo contiene la IP del túnel; no es recibo de despliegue. El addendum Enviar registra el rebuild/tag, plataforma/config, Swagger y un manifest-list generado `sha256:cfa22820…` distinto, y dice expresamente que no creó un recibo de despliegue separado. Los JSON existentes de smoke/retest (SHA-256 `7A664B579AFCAC3F8F4B60A71EE5A573F8E3E2A638BC1311C6A08BB626A46600` y `488AB9DBD1DDE2C0593AB569F207D7B26FA7648740BDC813FB8F716EAAD5DCB3`) no contienen campos de identidad OCI. No encontré un `.Image` tipado de lectura post PO-008-019 vinculado a `mantarraya-dev`/puerto 15008. Tag, manifest-list, platform/config y Swagger no lo sustituyen: identifican el build/tag o disponibilidad del servicio, pero no son la lectura tipada de la imagen que el contenedor activo ejecuta. El dato que falta sigue siendo `.Image` del contenedor activo, recogido después de PO-008-019 y vinculado al servicio/puerto 15008 con hora. No ejecuté Docker inspect, request, red, SQL ni despliegue.

T012 no se retesteó: F2 actual devolvió 404 y falta el gate de `.Image` activo. No `/view`, `/capture` ni escritura. Hashes de implementación: `status-f2-026.mjs` `18F8670D4E853A21B6EF279A680FB6AC4F848F07FC526648AF315B9FABB084AE`; `local-executor.mjs` `F2B3580E4EA8BDDB95C79B23FBE9402C21B8B25330FA334ABF549AF4D4EF7E58`; pruebas `status-f2-026.test.mjs` `D899A6B71DFD3A65598EBFF18C65ABD8BD599B1BA1F55854F6D6C3ED222E7E4E`, `local-executor.test.mjs` `AE6490CEAFE96EA5E87801672FAFA557B40181426DCCCC662F43B8B86970AB12`.

### T012 — PO-008-027, preparación única de conversación sintética y revisión de runtime

Fecha: 2026-12-09 · America/Mexico_City. Implementé el entrypoint fijo `prepare-t012-synthetic-chat` con A-CHAT, una llamada al endpoint Angular existente `/api/RAG-MarVirtual/chat`, y el payload fijo `question="Dar de alta una compañía"`, `conversationId=null`. La respuesta, si es HTTP 200, solo puede aportar `conversationId` al resultado/recibo; el resto del objeto de respuesta se elimina en memoria y no se persiste. La acción reclama primero el recibo exclusivo con `wx`; un recibo existente bloquea otro login/envío.

Verificación offline: `npm test` PASS 38/38; `node --check` de `login-dev.mjs`, `local-executor.mjs` y `prepare-t012-synthetic-chat.mjs` PASS; `git diff --check` sin errores. Pruebas sintéticas cubren ruta/payload exactos, una única llamada, salida de solo estado/ID, eliminación del contenido, rechazo de alias y recibo exclusivo antes del envío.

Preflight con permiso oficial: `FORM_HTTP=200 FORM_VISIBLE=true`; el recibo PO-008-027 estaba ausente antes de la llamada. Ejecuté una sola vez `npm run local -- prepare-t012-synthetic-chat`; el endpoint respondió **HTTP 400**. La respuesta no se leyó ni se guardó. No se recibió `ConversationId`; el helper registró `CHAT_HTTP_NOT_200`. No repetí la petición ni consulté si el servidor alcanzó a persistir algo, por la prohibición de repetir si el resultado es ambiguo. Recibo `evidence/qa-local/PO-008-027-T012-conversation.json` SHA-256 `827AB80C66CAB3A5AF79FCA47D8B27E39634FF27F6DF7FA088EA6849186D5DD6`, con status, ausencia de ID y error saneado; no contiene textos de mensajes ni secretos. No se ejecutaron `/view`, `/capture`, confirmación, alta o vínculo.

En paralelo se revalidó, sin inspección del runtime, la identidad existente: `candidate-manifest.json` SHA-256 `B01823ACB8AA81FB12E6379CF3478F9285F8495273A4AAEFFBA08A53407B4634` describe el paquete/tag y manifest digests de Preparar, pero declara `activeServiceChanged=false`; `prepare-receipt.txt` corresponde al build de candidata, y `send-receipt.txt` solo registra la IP del túnel. El informe existente de Enviar reporta Swagger, plataforma/config y manifest-list de build, pero dice que no generó recibo de despliegue separado y no contiene `.Image` tipado del contenedor activo posterior al envío. Los resultados existentes de smoke/retest tampoco contienen identidad OCI. Sigue faltando el valor `.Image` tipado del contenedor activo post-PO-008-019 ligado a `mantarraya-dev`/puerto 15008 con hora de lectura. No se identificó en el runbook/repositorio una persona o chat del custodio que permita coordinar una lectura; no ejecuté Docker inspect, requests, red, SQL ni despliegue.

Resultado T012: no hay referencia nueva acreditada (HTTP 400, sin ID) y la candidata activa no está acreditada. No ejecuté el retest PO-008-017; no consta resultado de creación de conversación. Hashes de implementación: `login-dev.mjs` `C148B6AEA2FA705CDE1DF4E42F59128F8C005133DD202C237C3FE805C0770A5B`; `local-executor.mjs` `CAC8E9412986A650AEBE301174034A4DAE77CC52AB7269B88D33FDD4604C0C3E`; `prepare-t012-synthetic-chat.mjs` `AE8BD8723175D87A611317EB37AFECDE834CAE2A658924AF2AB425F65024EF4A`; pruebas `conversation-status-only.test.mjs` `49A7B9518A6C9C5FAD4A34FDABF01D8D959886D77A58A53D2A0A0D1FBE0DD0B6`, `local-executor.test.mjs` `80544529F2C30565D73F288277EA394D724E646C5F739734D36A9D951D41C5B4`, `prepare-t012-synthetic-chat.test.mjs` `F4FFD968A82688A58D80AE0F53840220A673A8F2D5ED799C1598E5AE5B8776E7`.

### T012 — diagnóstico estático del 400 y envío corregido PO-008-027

Fecha: 2026-12-09 · America/Mexico_City. La primera tentativa quedó preservada en `evidence/qa-local/PO-008-027-T012-conversation.json` (HTTP 400, sin ID; no se leyó el body). No repetí esa tentativa. El análisis estático del contrato explica el 400 en el API fuente de candidata: `RagChatRequest` acepta `Question`, `ConversationId` y la propiedad `CompanyRegistration` opcional; `RagMarVirtualController.Chat` enruta el comando exacto de alta a `ProcessCompanyRegistrationChat`; este método verifica `Version=1`, `ClientViewNonce`, `ClientRequestId` y ausencia de extensiones extra antes de cualquier llamada a `CompanyRegistrationAsync` o `SaveConversationTurnAsync`. Si falta `CompanyRegistration`, devuelve `BadRequest(INVALID_REQUEST)` en ese guard previo a persistencia. Los hashes de esos tres archivos fuente coinciden con sus entradas de `api-source-manifest.json` de la candidata: `RagMarVirtualController.cs` `7064C8D8F2DE968B46482DEB9E90E96175ED8D18A391D8B1F480E546603396C7`; `RagMarVirtualCompanyRegistration.cs` `F517141C836AAEEAAF984E767BEF53CA9A26A94C982B71ECED7848164999FC54`; `RagChatContracts.cs` `F94E8EF080B41A760E38A50EF0A89C099FB66F2B7A8D7E3533F725B42E6F25FF`. Esto respalda que el payload omitido debería fallar antes de persistir en ese código fuente; la identidad `.Image` activa sigue sin acreditarse, así que no se afirma que el binario activo haya sido identificado con ese código.

El cliente aprobado `access-admin-page.ts:startCompanyRegistration` muestra el contrato correcto: comando exacto, `conversationId: null` y `companyRegistration: { version: 1, clientViewNonce: crypto.randomUUID(), clientRequestId: crypto.randomUUID() }`. Actualicé el helper fijo para reproducir solo ese contrato, con IDs efímeros en memoria; la respuesta queda reducida al HTTP y `conversationId`, y el resto del objeto se elimina en memoria. Bajo la autorización PO-008-027 y con recibo corregido separado reclamado `wx`, hice exactamente un envío corregido con A-CHAT. Resultado: HTTP 200, ConversationId `7a7d433e-f36b-1410-89c5-007abd9c3a9b`. Recibo `evidence/qa-local/PO-008-027-T012-conversation-corrected.json`, SHA-256 `363AA1BA462A31EA6579F97385BB2E4D05B07BCC05A7A0EB5AD5F5276728496C`; solo guarda autorización, referencia sintética, estado HTTP, ID, error saneado y hora. La respuesta de Faro no se persistió ni publicó. La primera solicitud permanece en su propio recibo para conservar el resultado 400; la solicitud corregida creó una sola conversación según el HTTP 200 y el ID devuelto.

Verificación técnica tras el ajuste: `npm test` PASS 38/38; `node --check` en los tres módulos tocados PASS; `git diff --check` limpio. No se llamó `/view`, `/capture`, `/confirm`, no se capturó Name/Código ni se guardó compañía/vínculo; tampoco hubo Docker inspect, requests de identidad, SQL, despliegue o cambios de permisos. El análisis de runbook/documentos y el historial disponible no identifica un usuario, chat o canal concreto del custodio autorizado de Mantarraya DEV para entregar `.Image`; solo existe la mención genérica a “operador/custodio de Mac”, insuficiente para un despacho verificable. Falta aún el `.Image` tipado posterior a PO-008-019 ligado a `mantarraya-dev`/puerto 15008 y hora. Como ese gate no pasa, no ejecuté el retest `/view` + captura Name; T012 continúa parcial/bloqueada hasta que Coordinator verifique ambas precondiciones y emita el despacho explícito.

Hashes finales de esta corrección: `login-dev.mjs` `76FDADD89F5CB299873462C7188241703DF07085304AC68AC8F7362366160DDA`; `local-executor.mjs` `CAC8E9412986A650AEBE301174034A4DAE77CC52AB7269B88D33FDD4604C0C3E`; `prepare-t012-synthetic-chat.mjs` `3444FB3851C4AD4D351693F5E40379438A7681EF1D347A24FCEA64BB722757C1`; pruebas `conversation-status-only.test.mjs` `78A13D185D61F8F8F923F9C23D65959C99054718DC4805A704E899D2A74C3831`, `local-executor.test.mjs` `80544529F2C30565D73F288277EA394D724E646C5F739734D36A9D951D41C5B4`, `prepare-t012-synthetic-chat.test.mjs` `E79A516584018B443B17338E69D54FB3A9A6244AFAEA01DB9A85516F20C0C829`.
### T012 — retest único `/view` + captura Name (PO-008-017/028)

Fecha: 2026-12-09 · America/Mexico_City. Se ejecutó el comando de un solo uso `npm run t012-retest-name` en un contexto propio con A-CHAT contra Mantarraya DEV. El primer preflight autenticó (login HTTP 200), pero el helper no observó historial en esa sesión y se detuvo antes de `/view`; su recibo saneado conserva `viewStatus=null` y `captureStatus=null`. Se ajustó la condición local para requerir login, `my-screens` y ruta Angular autenticados, sin exigir un evento de historial no generado por ese flujo.

En la ejecución funcional única, A-CHAT autenticó (login HTTP 200), `my-screens` respondió 200 y la ruta visible fue `/administracion-accesos`; el historial reportó 200. `/api/RAG-MarVirtual/company-registration/v1/view` respondió **HTTP 200** para la conversación sintética PO-008-027. La única captura Name a `/api/RAG-MarVirtual/company-registration/v1/capture` respondió **HTTP 422**, código saneado **`FIELD_REQUIRED`**; no se observó identificador de correlación en las cabeceras permitidas. El valor usado fue ficticio. No se hizo captura de Código, `/confirm`, alta de compañía ni vínculo. No se reintentará ninguna de las dos operaciones bajo el contador único.

Evidencia saneada: `evidence/qa-local/PO-008-028-T012-retest-name.json`, SHA-256 `1AE2D227FDB36D9B4879ECB76E5509974EB79DBC1C46ACEAC1D24664AEC9652D`. El resultado se etiqueta **«observado en DEV; imagen exacta no verificada»** conforme PO-008-028; no acredita candidata PASS. La diferencia concreta frente al resultado esperado es que el servidor devolvió `FIELD_REQUIRED` pese a que el cliente de retest envió un valor ficticio no vacío. El body de respuesta no se conserva; solo se extrajo el código tipado y se descartó el resto. No hay evidencia de compañía creada.

Hash de los artefactos del comando: `src/login-dev.mjs` SHA-256 `3813419924F39BC6EDDC050360FDEECFD635B38F7B4CD159574C747D2C1AF521`; `src/t012-retest-name.mjs` SHA-256 `1BE06A20E67B042A649927D18F3E4545E2550D64AC15260C2DCE16597461A32A`; `package.json` se modificó para registrar el entrypoint. Verificación ejecutada: `node --check` en ambos módulos PASS. No se ejecutó otra operación de API de alta ni se alteró SQL, permisos, configuración o despliegue.

Estado del entregable Developer: el retest autorizado se consumió con `/view=200` y captura `Name=422 FIELD_REQUIRED`; T012 permanece PARTIAL. Se requiere diagnóstico de Developer de la discrepancia de contrato/persistencia antes de cualquier nueva escritura; cualquier nuevo retest requeriría una autorización aparte. La identidad exacta de imagen sigue sin verificarse.
### PO-008-029 — instrumentación temporal T012 habilitada en DEV

Fecha: 2026-12-09 · America/Mexico_City. Se añadió instrumentación exclusivamente a `POST /api/RAG-MarVirtual/company-registration/v1/capture` para la conversación sintética fija de T012 `7a7d433e-f36b-1410-89c5-007abd9c3a9b`. El evento `SPEC008-T012-CAPTURE` emite únicamente un GUID opaco `CorrelationId` y los booleanos `HasName`, `HasCode`, `NameNullOrEmpty`. No registra valor/cuerpo, encabezados, tokens ni datos personales; no añade headers de respuesta ni cambia la lógica o resultado HTTP. No ejecuté `/view`, `/capture`, `/confirm`, SQL ni cambios de datos/permisos.

Antes del cambio se obtuvo snapshot read-only de la Mac mediante `Mantarraya-Dev.ps1 -Accion Traer`: `D:/Proyectos/API_dev/comparaciones/20261209-t012-instrumentation-baseline/Mantarraya-Mac-20261209-t012-instrumentation.tar.gz`, SHA-256 `05B49787093C3E4CD6CAC2E1DF6506EFB0B9A2B462EB3BE3391AB1E43818A89F`. El controlador de API_dev coincidió con el snapshot antes de instrumentarlo; `Utilerias` y `Hineba.AlphaInventory` también coincidieron. La diferencia de API posterior quedó limitada al controlador de captura y el modelo diagnóstico nuevo; los perfiles locales de publicación se excluyeron del staging.

Validación de redacción con canarios sintéticos: `dotnet run --project Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj --no-restore -- --spec008-company-capture-contract D:/Proyectos/API_dev` devolvió **PASS 36/36**, offline y sin SQL/API. Los casos comprobaron Name presente/vacío, Code, ausencia de canarios Name/Code en el objeto diagnóstico serializado y el conjunto exacto de propiedades `CorrelationId`, `HasName`, `HasCode`, `NameNullOrEmpty`. La aplicación API se compiló también al preparar la imagen; se observaron advertencias NU1902/NU1903 preexistentes de ImageSharp y advertencias de nulabilidad/obsolescencia no relacionadas.

Paquete nuevo, generado desde staging validado: `D:/Proyectos/API_dev/comparaciones/20261209-t012-instrumentation-baseline/spec008-t012-instrumentation.tar.gz`, SHA-256 `E16AC5F98B6F8A228ECD9B792820D7F961DEF5652EA2EEDA6712E8B8CCBF5EF3`. `Preparar` completó sin cambiar el servicio; tag `mantarraya-dev:rel-e16ac5f98b6f8a228ecd9b792820d7f961def5652ea2eeda6712e8b8ccbf5ef3`, manifest-list `sha256:73556b869d0182970e1ba1fba3d5c2a57d94de87bd807f3d202457f270a43e64`, plataforma `sha256:d1450c6fc76dff3e135e589937aaf9f0c553c0b82beadd48f24c493c342166ed`, config `sha256:6f2f6a63e98c517675f417d123fa6fd1307c7e8f06c5d142c2cab008963ae42c`, attestation `sha256:e8cfb9e7d83db492e9da1005f692efa20b878d90ecb8e2ffe4a98bcdd4f385c`. Tras recalcular y confirmar el mismo SHA del paquete preparado, `Enviar` recreó e inició el servicio Mantarraya DEV y validó Swagger: manifest-list `sha256:6980ef0d8e57dc4d8466a2c7ecbc5035e3091c2db30428e55297528642d9159a`, misma plataforma/config, attestation `sha256:f0c95d29087034c1df47511fcc278baabcc5c2ad84c8e2c24d78ed3e31e6fd99`. Esto registra salida del proceso de envío y Swagger; **no** afirma una lectura Docker `.Image` ni acreditación de candidata exacta.

Recibo saneado del trabajo: `evidence/qa-local/PO-008-029-instrumentation-dev.json`. La instrumentación permanece temporalmente instalada, limitada al ID sintético fijo; no se ha consumido la autorización de captura diagnóstica. Cuando exista una autorización de captura separada, el retiro consiste en quitar el guard `T012DiagnosticConversationId`, la llamada de logger y `T012CaptureDiagnostic`, probar regresión offline, preparar y desplegar el paquete normal en DEV; no se retiró en este encargo. T012 continúa PARTIAL; esta instrumentación no explica por sí sola el 422 ni acredita QA/candidata.
### PO-008-030 — preflight del retest detenido antes de consumir la autorización

Fecha: 2026-12-09 · America/Mexico_City. Revisé la autorización PO-008-030 y la vía de acceso documentada antes de cualquier llamada. **No ejecuté `/view` ni `/capture`; la autorización única sigue sin consumirse.** No inicié sesión, no consulté el ConversationId y no leí logs del servicio. La instrumentación PO-008-029 y el servicio DEV se mantienen como estaban.

La revisión de `C:/Users/vlady/Mantarraya-Dev-Acceso/mantarraya-dev-ssh.sh` confirma que la llave autorizada solo admite `status`, `pull`, `stage` y `deploy`; cualquier otro comando cae en `Esta llave solo permite status, pull, stage y deploy de Mantarraya DEV`. `status` solo valida Swagger; `pull` recupera fuentes; no hay acción para consultar logs. `Mantarraya-Dev.ps1` igualmente no ofrece lectura de logs. No encontré un sink de logs consultable por una vía de solo lectura aprobada en el runbook ni en la configuración/código revisados. Hashes: wrapper `B535793AE0B6F8DFCEE77D38AA96BDBFB11C7E5D113DF6A741CBE3FD7F1DEA09`; `Mantarraya-Dev.ps1` `4D8F65324DA870AE3F5CAFF4B34DBB2A44B4695F37F344B3CE0C0B2EB899CF27`; `LEEME-CODEX.md` `0C2955334689DCAA34D74670883079F1A7CE8FB4D3C6E1C067DB29741A7CF70D`; `AUTHORIZATIONS.md` `DAFCF51C1A6FA16CBFF98FE75ADFEF58334E80AD3CA442C3D011C8B7364C3352`.

**Bloqueo y requisito mínimo:** el evento de PO-008-029 se escribe en el logger del API y no vuelve en la respuesta HTTP. Para recuperar solo los datos autorizados, el custodio de Mantarraya DEV debe proporcionar un canal de lectura filtrada del evento `SPEC008-T012-CAPTURE` y devolver exclusivamente `CorrelationId`, `HasName`, `HasCode`, `NameNullOrEmpty` (por ejemplo, extracción por el prefijo exacto y ventana temporal de la futura llamada). No se requiere entregar acceso general a Docker ni logs completos. No hay en el repositorio una identidad o chat verificable del custodio; Coordinator debe canalizar la petición al custodio existente. Cuando confirme esa lectura acotada, Developer puede usar la única captura PO-008-030; no pedir al PO que ejecute comandos ni repetir el retest.
### Retirada PO-008-029 y reproducción local sintética de `FIELD_REQUIRED`

Fecha: 2026-12-09 · America/Mexico_City.

**Retirada verificada en Mantarraya DEV.** Antes de revertir preservé la fuente instrumentada en `evidence/PO-008-029-pre-removal-20261209/API/`: controlador SHA-256 `78738A3F6A0F8C9F593FCFA2137FE4D7C16AF247942FCA8096B975A17B1B8C35`, modelo diagnóstico `A994AA1192C416726AD2A7FE09FEDA9CB310B3CE85C613806393862F7A188E1F`, pruebas de canario `F3152B61E18C5D990FC272CC5AD2A211743A2C818A350F300B27BCE94262E08C`. Quité el guard de ID fijo, el logger y el modelo; el controlador volvió al hash previo `F517141C836AAEEAAF984E767BEF53CA9A26A94C982B71ECED7848164999FC54`. El contrato offline después de retirar pasó 27/27.

Paquete limpio `spec008-t012-instrumentation-retired.tar.gz`, SHA-256 `E5BB0FC6D96AFB2E034253F9A5E178FDE5012AFB11D737C8AB5326BBA6342518`. `Preparar` generó tag `mantarraya-dev:rel-e5bb0fc6d96afb2e034253f9a5e178fde5012afb11d737c8ab5326bba6342518`, manifest-list `sha256:9fb0ac4515c122aa05a4d5ba4ccf73af44f5b25db027179ecfd3af73674330a2`, plataforma `sha256:304cbfa60e8f8fa82d1f7b1c9386dc3c9cc01f1914e5db2ab1d862e020edb97d`, config `sha256:99d649617138d780239b1926c3a681d73a6549d70cb4f30c8add76d17a205c56`, attestation `sha256:074f2d9d31b367142f829a1e49cbf2eabd2aba095e50960fd218c2b1d09c574e`. `Enviar` usó el mismo SHA y recreó/inició el servicio DEV; Swagger validó. Resultado: manifest-list `sha256:7ceaa8ba964c70100884dadc0b86e40372fbb17fa47ece817fba3487fd4ce06e`, misma plataforma/config, attestation `sha256:dd2d9ed6eac4a7240d1c0ba8fd2773ba080a0d3719170a3c5a84ebea8a0d827a`. El `Traer` posterior dejó snapshot activo `Mantarraya-DEV-after-instrumentation-removal.tar.gz`, SHA-256 `EDAE54F40FA85823B7860D893AE1A28F176577B7DBD8A4434910A7354C515E95`; su controlador tiene hash `F517141C...99FC54` y no contiene `T012DiagnosticConversationId`, `T012CaptureDiagnostic` ni `SPEC008-T012-CAPTURE`. `Estado` volvió a confirmar Swagger. No hice Docker inspect. La instrumentación quedó retirada del release activo conforme al fuente activo recuperado por el wrapper.

**Reproducción local, offline y sintética.** El JSON/helper envía `field=name` y un valor sintético no vacío; el DTO `CompanyRegistrationCaptureRequest.HasValidShape()` acepta esta forma. El controlador calcula `hasName=true` y pasa `request.Value`; Dapper mapea `HasName`, `Name` a los parámetros homónimos del SP. En el bloque `BEGIN_CAPTURE`, el SP conserva ese Name válido y asigna `NameErrorCode=NULL`, mientras deja `CodeErrorCode=FIELD_REQUIRED` porque Code aún está pendiente. La causa está en el controlador: su mapeo anterior devolvía 422 si **cualquiera** de ambos campos tenía `FIELD_REQUIRED`/`FIELD_TOO_LONG`, por lo que trataba el código pendiente como fallo de la captura de Name. La primera transformación incorrecta no es una pérdida de Name; es la clasificación de error del controlador. La respuesta HTTP histórica no conservó estado de columnas ni cuerpo y la imagen exacta de esa prueba no está acreditada; esta reproducción explica la causa en el código local, pero no demuestra qué binario produjo la respuesta histórica.

Corregí **solo en `D:/Proyectos/API_dev` y sin desplegar** el mapeo para que cada captura reporte exclusivamente el error del campo que se envió (`CompanyRegistrationCaptureError.ForField`). Name ignora el `FIELD_REQUIRED` pendiente de Code; los errores propios de Name y Code siguen produciendo el estado tipado correspondiente. Regresión sintética reproduce la clasificación previa 422 y comprueba el resultado corregido. Verificación final `dotnet run --project Mantarraya.Auth.Api.Tests/Mantarraya.Auth.Api.Tests.csproj --no-restore -- --spec008-company-capture-contract D:/Proyectos/API_dev`: **PASS 34/34**, sin llamadas API/SQL; permanecen advertencias preexistentes de ImageSharp y nulabilidad. No se ejecutó `/view`, `/capture` o `/confirm`; no se cambió SQL, datos, permisos ni producción. El fix está local y requiere revisión/preparación y despacho futuros; no está activo en DEV.

Evidencia saneada del diagnóstico/retirada: `evidence/qa-local/T012-local-FIELD_REQUIRED-diagnosis.json`, SHA-256 `AF4CAAA99085584DD6A6705E9A8F0ED2FB8B924A0701E8BCFFD3413EC63E7A7A`. `T012` permanece **PARTIAL**; PO-008-030 no se consumió y no se afirma candidata PASS.

### PO-008-031 — despliegue DEV y retest focal T012 Name

Fecha: 2026-12-09 · America/Mexico_City.

La fuente local cotejó contra el snapshot limpio recuperado tras retirar PO-008-029: las diferencias desplegables se limitaron al controlador de captura y al helper nuevo `CompanyRegistrationCaptureError`; los demás archivos fuente del API coincidieron. La configuración local excluida por el empaquetador no se copió. El candidato incluye la corrección de mapeo por campo: Name selecciona `NameErrorCode` y no hereda el `FIELD_REQUIRED` de Code pendiente. El helper conserva el tratamiento de errores de Code. El fix tenía regresión local offline previa **34/34 PASS**. Controlador SHA-256 `6F004B77A4CFF7BB76A4D6E585B75F5DD24A66CAA95A9FD92EBD7ACF1D8A82E5`; helper SHA-256 `8F31E802E4498E08336558D300CCC5B5915A4D49797ED33A14333B3892A50134`.

Paquete candidato `evidence/qa-local/PO-008-031-candidate.tar.gz`, SHA-256 `92DCA58DC9363DB6DBC3ED19FC9491E19ACB22D117CEFB6DA8AD7FF3D983FED5`; su auditoría de rutas no encontró archivos `.env`, `.secrets`, `appsettings*`, `.user` ni certificados. `Preparar` compiló el API y produjo el tag `mantarraya-dev:rel-92dca58dc9363db6dbc3ed19fc9491e19acb22d117cefb6da8ad7ff3d983fed5`, manifest-list `sha256:edcb7d5177321c90be683b0f63556a2e99b57c3768632f3aead5674867bc41a8`, config `sha256:c536ee053b84b3315036b9e35ac1b66f590fa29b8fe78deff705d39dd52b22f8`. Antes de `Enviar`, recalculé SHA y coincidió con el paquete preparado. El pipeline conserva la imagen anterior bajo un tag `prev-*` y la restaura si falla arranque/Swagger; el envío terminó correctamente, sin rollback. Manifest-list reportado tras `Enviar`: `sha256:afc47faa059d9078a0ae92344f9a7117aaffa3205bafee8c5c5f7033fa1cb3b9`, con el mismo config. El wrapper confirmó `Despliegue DEV validado por Swagger`; no hice Docker inspect ni afirmo lectura `.Image` del contenedor.

Preflight QA del formulario, sin credenciales ni envío: `FORM_HTTP=200 FORM_VISIBLE=true`. El recibo exclusivo `evidence/qa-local/PO-008-031-T012-retest-name.json` se reservó con creación exclusiva antes de abrir sesión o enviar operaciones; tras el resultado quedó SHA-256 `00B50C62E8B2109575E947DB82572EBB2115AC3937F61EB92B7C247BF8B597B1`. Con una sesión propia A-CHAT: autenticación `login=200`, `my-screens=200`, historial protegido `200`, ruta `/administracion-accesos`. En la conversación sintética T012 registrada previamente, hice exactamente un `/view` (`HTTP 200`) seguido de una captura del campo `Name` (`HTTP 200`). No hubo código de error ni ID opaco de correlación disponible. El runner descartó las respuestas y guardó solo estados, códigos tipados permitidos, correlación opaca si existía y metadatos de ejecución; no guardó valores, cuerpos, tokens ni credenciales. Se cerró la sesión QA propia.

Resultado: **observado en DEV; imagen exacta no verificada**. No ejecuté Código, `/confirm`, rechazo, guardado final de compañía, vínculo, SQL, cambio de permiso ni producción; no se consumió PO-008-030 ni se reconstruyó instrumentación PO-008-029. El retest único de PO-008-031 concluyó con HTTP 200 en ambos pasos y no se reintentará. Este resultado de Development no sustituye el dictamen de Tester ni cierra T012 por sí solo; la identidad `.Image` exacta sigue sin leerse por Docker y el resultado debe conciliarlo Coordinator.

### T013 — diagnóstico del intento detenido y checkpoints seguros del harness

Fecha: 2026-12-09 · America/Mexico_City. Revisé el recibo `evidence/TEST-T013-retest-summary-20261209/result.json` y `run-t013-focal.mjs` sin abrir navegador, leer SECRET, hacer HTTP/DEV ni repetir la acción «+» o capturas. El recibo SHA-256 es `C40A62FC64ED4566D83CB231AF37D99CC290D4AC48A3EBB49B3F9ABB869436FB`.

El recibo final saneado indica `operations=[]`, `createdByPlus=NOT_OBSERVED`, `exactCommandPostCount=null` y `RUN_FAILED_SANITIZED_BEFORE_OPERATION_WAS_RECORDED`; por lo tanto no acredita si el clic alcanzó el handler ni si salió `/chat`. La evidencia contiene además `harnessLimitation`: la inicialización anterior del script asignaba `createdByPlus=true` y conteo cero antes de observar el clic, y esos valores se corrigieron a desconocidos. La limitación también se confirma en el código previo: el conteo de requests se copiaba al resultado solo después de esperar la respuesta de `/view`; el `catch` general solo guardaba un error genérico y una lista vacía. Así, un fallo durante el clic o la espera de `/view` podía ocultar un `/chat` ya emitido. No concluyo que el fallo ocurriera antes o después de la interacción ni que se hubiera persistido una conversación.

Actualicé únicamente el harness focal y añadí `operation-checkpoints.mjs`: antes/después de «+» y del submit Name/Código se escribe un checkpoint separado con creación exclusiva `wx`; también se registra la observación de requests `/chat`, `/list`, `/view` y `/capture`, y las respuestas HTTP solo después de obtenerlas. Los campos admitidos son nombre fijo de etapa/operación, endpoint allowlist, campo Name/Código, booleano que indica coincidencia del comando exacto, status, código tipado, correlación opaca, booleans de aserciones y los estados permitidos de autenticación/conversación. No se serializan bodies, valores capturados, headers completos, cookies, tokens, mensajes de error arbitrarios ni stack. Un `result.json` ya existente ahora detiene el harness antes de abrir sesión, evitando que se repita una ejecución en el mismo directorio.

La cobertura offline canario verifica que tokens/body sintéticos no pasan al checkpoint, que el status y el request exacto sí se conservan, que las acciones no observadas siguen explícitamente desconocidas y que `wx` impide reemplazar un checkpoint. Pruebas del runner: `npm test` en `tools/faro-qa-runner/` — **41 PASS, 0 FAIL**. `node --check` pasó para el harness y el módulo; `git diff --check` pasó en los archivos de este cambio. No ejecuté el harness ni consumí ningún escenario T013.

Hashes SHA-256: recibo Tester sin modificar `C40A62FC64ED4566D83CB231AF37D99CC290D4AC48A3EBB49B3F9ABB869436FB`; harness corregido `16089B5D690DD4571694B5AA8BFB24E96F0857B20B951047C578F4CA8C9B05D6`; `tools/faro-qa-runner/src/operation-checkpoints.mjs` `231200FD45502FF4D8DDF8C33CD3A87C9FD0B7A484B1959407205270F4F321CA`; `tools/faro-qa-runner/test/operation-checkpoints.test.mjs` `1A2CD2E85DE93784DF8167BE7992A8D03758D67B47229319F0B658906490C692`.

**Ajuste de compatibilidad Playwright.** En revisión posterior, Tester detectó que `response.headers()` en Playwright `1.65.2` entrega un diccionario; el harness usaba `.get(name)`, lo que podía lanzar TypeError tras observar una respuesta. Sustituí esa lectura por `safeCorrelationFromHeaders()`: compara los nombres de forma insensible a mayúsculas, accede únicamente al valor del primer header de correlación allowlisted (`x-correlation-id`, `x-request-id`, `traceparent`) que pase el formato opaco y devuelve solo ese valor. La prueba offline usa un Proxy para verificar que no se leen `Authorization` ni `Set-Cookie` y que ningún valor de esos headers/body entra al resultado. Verificación actual: **42 PASS, 0 FAIL**; `node --check` del harness/módulo y `git diff --check` PASS. No hubo navegador ni llamadas DEV.

Hashes SHA-256 actualizados: harness `76F97315954434977D43C7A0E692FC1DD62DEE87D90270461B3020CA2186AA76`; módulo `F019EA67659ED69BF545D380FFB494F5FFECC4ABADA37D082953F38760FE8DF8`; prueba `D8606C530453DDC5DB25176DF5B803A56EC1ABC282537759EDB1AACE8999E082`.

### T013 — correcciones locales focales de renderizado y progreso

Fecha: 2026-12-09 · America/Mexico_City. Trabajo exclusivamente local en Angular; no hubo login, solicitudes funcionales a DEV, despliegue, guardado de compañía, ni cambios de API, contrato, búsqueda, permisos o datos.

**Comando duplicado — causa visual confirmada, no doble POST.** En el inicio sin conversación, `startCompanyRegistration()` coloca el comando y la respuesta inicial en `messages`; al terminar `sendMessage()` también agrega el comando a `registrationChatTurns`. El template antes renderizaba ambas colecciones durante el alta. La corrección oculta visualmente `messages()` mientras `registrationActive()` y deja visibles los turnos del flujo en el mismo chat; la señal `messages` se conserva para restaurar el historial al salir. La regresión T022 comprueba un único POST, una sola burbuja del comando y la pregunta Nombre en el chat.

**Aviso después de aceptar Name — mensaje residual de progreso, no alerta Danger.** La plantilla vinculaba el mensaje genérico del snapshot (“Falta un dato obligatorio; complétalo.”) a `registration.notice`, que se presentaba como párrafo `text-muted`; la alerta Danger auténtica usa `registrationInputError`. Cuando Name se acepta y el servidor deja Code como `FIELD_REQUIRED`, la página ya avanza a Code y pregunta en el chat, así que el aviso genérico residual era redundante y confundía el avance. Tras una captura aceptada, la página limpia ese aviso; cualquier error del campo activo continúa en `registrationInputError` y conserva su alerta Danger. Se agregó una regresión sintética para `MALIBU`: Name aceptado, paso Código, pregunta visible en el chat, sin Danger ni mensaje genérico residual en el panel de progreso.

**Resumen no visible — limitación de evidencia del intento de Tester.** En Angular, el resumen se representa cuando el snapshot remoto valida `state=READY`, ambos datos están presentes y `syncRegistrationValues()` pasa el control a `review`. La prueba local con respuestas sintéticas Name/Código y snapshot `READY` confirma que `section[aria-label="Resumen de compañía"]` y Guardar aparecen. El resultado reportado por Tester no incluye estados HTTP ni snapshots de captura, por lo que no permite determinar si DEV devolvió `READY` o por qué faltó el resumen en esa ejecución. No atribuyo ese síntoma a una causa remota ni hice otro intento; hace falta un retest focal de Tester con la candidata vigente y registro saneado del estado/código por captura para resolverlo.

Verificación técnica: `npm test -- --watch=false` desde `MarVirtualWeb/` — **7 archivos, 111 pruebas PASS**. El build de pruebas emitió dos advertencias `@import` preexistentes en `company-registration-preclinic.scss` (líneas 16 y 1220). `git diff --check` no reportó errores en los tres archivos revisados; solo advirtió normalización LF/CRLF para HTML y TypeScript.

### T013 — cotejo del rechazo de código duplicado durante captura

Fecha: 2026-12-09 · America/Mexico_City. Diagnóstico de solo lectura; no hubo llamadas HTTP, cambios de código, SQL, datos ni permisos.

El reporte de Tester registra que el intento previo con el código sintético `NORTE` recibió `/capture=409 CODE_EXISTS` antes de aparecer el resumen; se detuvo sin Guardar ni `/confirm` (`TEST_REPORT.md`, sección de estados focales T013, línea 131). El resultado no satisface el criterio aprobado para la fase de captura: `specs/008-alta-compania-guiada/spec.md` líneas 57 y 72 dicen expresamente que la duplicidad se determina al Guardar; líneas 23 y 73 requieren que el código aceptado lleve al resumen y que el servidor conserve la autoridad final. El plan `specs/008-alta-compania-guiada/tests/test-plan.md` líneas 14 y 16 separa el resumen habilitado antes de Guardar del caso de duplicados, cuyo resultado esperado es rechazo al Guardar.

La implementación fuente explica el 409 anticipado. En `D:/Proyectos/API_dev/Mantarraya.Auth.Api/Controllers/Rag/RagMarVirtualCompanyRegistration.cs` líneas 54–68, `/capture` toma el error del campo y convierte `CODE_EXISTS`/`NAME_EXISTS` en HTTP 409. El SP `D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/SPEC007/001_CompanyRegistration.sql` líneas 499–513 consulta `GeneralCompanies` durante la rama de actualización de captura y fija `CODE_EXISTS` si encuentra el código; en cambio, la rama de confirmación hace la comprobación final bajo bloqueo y antes del `INSERT` en las líneas 616–630. El controlador también mapea ese resultado a 409 en `/confirm` (`RagMarVirtualCompanyRegistration.cs`, líneas 115–118), que sí corresponde al rechazo final.

Dictamen: el HTTP 409 observado es coherente con el comportamiento actual del SP/controlador, pero su fase es incompatible con SPEC 008; no debe aceptarse como validación esperada en `/capture`. El duplicado debe poder completar la captura y presentarse como rechazo de Guardar, conservando los datos según FR-009. Este cotejo no demuestra la causa binaria exacta de la ejecución DEV ni acredita la candidata activa; el recibo Tester se conserva como observación, no como diagnóstico del binario. No se aplicó una corrección: Coordinator debe decidir/encargar el cambio de contrato de captura manteniendo la comprobación autoritativa en `/confirm`.

### T013 — evaluación de manejo cliente del snapshot de duplicado

Fecha: 2026-12-09 · America/Mexico_City. Revisión estática local; no se hicieron cambios de código, llamadas HTTP, SQL, cambios de datos ni despliegues.

El cliente no puede resolver el `409 CODE_EXISTS` de `/capture` de forma segura solo con el snapshot actual. `CompanyRegistrationFlow.capture()` aplica el snapshot del error y `AccessAdminPage.syncRegistrationValues()` usa los valores y errores devueltos por el servidor; no hay contrato para promover un campo que el snapshot rechazó a aceptado. Además, en el SP la rama `UPDATE` (`001_CompanyRegistration.sql`, líneas 499–527) pone `@NextCode=NULL` y `CodeErrorCode='CODE_EXISTS'` para el duplicado, y calcula `State` como `CAPTURING` en línea 525. Por ello el snapshot carece del código duplicado y no puede ser `READY`.

Simular en Angular un valor local y mostrarlo como aceptado/resumen tampoco habilita una confirmación correcta: `/confirm` recibe solo ConversationId/ViewId/OperationId/Revision; el controlador delega la decisión al SP y el SP exige `State='READY'` (líneas 590–601). El valor borrado durante `UPDATE` no puede recuperarse al confirmar. Saltarse `canConfirm`, fabricar `READY` o aceptar el código en la UI crearía un resumen sin una propuesta vigente que lo respalde y no satisface el requisito de que el servidor valide el borrador.

La modificación mínima necesaria está en el contrato de API/SP, no en un manejo visual del 409: en la captura guardar en la propuesta técnica los dos valores sintácticamente válidos aunque sean duplicados y permitir que el snapshot llegue a `READY`; conservar la consulta de unicidad autoritativa en `CONFIRM`. Si la unicidad falla allí, devolver el error de campo en un snapshot de rechazo que conserve los valores capturados y deje el proceso abierto para corrección, sin insertar `GeneralCompanies` ni vínculos. El controlador debe reservar `409 CODE_EXISTS/NAME_EXISTS` para `/confirm` y no producirlo por una duplicidad en `/capture`. Eso requiere cambio aprobado/revisado del SP y contrato de API; esta evaluación no lo implementa ni lo autoriza.

### T013 — mantener visible la franja de entidades durante captura móvil

Fecha: 2026-12-09 · America/Mexico_City. Reproducción y comprobación local sintéticas; sin navegador autenticado, llamadas a DEV/negocio, API, SQL, cambios de flujo ni despliegue.

La observación QA fue que, al capturar Name en móvil, el desplazamiento de la ventana llevaba la franja de entidades fuera de la vista (top aproximado `-300`). El código solo desplaza el área interna del chat y enfoca el composer con `focus({preventScroll:true})`; no invoca un scroll de la ventana. Para mantener visibles las entidades durante los pasos de captura, agregué una clase condicional al elemento `app-entity-relationships` mientras el flujo está abierto y `position: sticky; top: 0; z-index: 2` solo en el breakpoint móvil existente (≤560 px). En escritorio no cambia el layout. Al salir del flujo la clase desaparece.

Agregué regresión al spec Angular: tras iniciar captura sintética la clase de anclaje está presente; tras Cancelar se retira. Verificación focal: `npm test -- --watch=false --include=src/app/features/access-admin/pages/access-admin-page.spec.ts` desde `MarVirtualWeb/` — **1 archivo, 37 pruebas PASS**. Compiló el template; permanecen dos advertencias `@import` previas de `company-registration-preclinic.scss` (líneas 16 y 1220). La prueba JSDOM verifica el estado condicional, no mide geometría real de viewport ni sustituye el retest visual independiente. No sobrescribí las capturas previas; este cambio no generó capturas nuevas.

Archivos de implementación: `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html`, `access-admin-page.scss` y `access-admin-page.spec.ts`. Cambio acotado al layout responsivo durante captura; no alteré el formulario, operaciones ni historiales. Tester conserva la propiedad de QA y debe verificar que la franja siga visible al capturar Name en móvil.

### T023 — duplicados validados al Guardar (solo fuente local)

Fecha: 2026-12-09 · America/Mexico_City. Decisión aplicada en la fuente oficial local de API/SP de Mantarraya DEV, limitada a PO-008-033. No se ejecutaron SQL, llamadas HTTP funcionales, despliegue, smoke ni QA independiente.

En `DataBase/RAG-MarVirtual/SPEC007/001_CompanyRegistration.sql`, `BEGIN_CAPTURE` y `UPDATE` conservan validaciones de requerido/longitud, pero ya no consultan `security.GeneralCompanies` ni generan `NAME_EXISTS`/`CODE_EXISTS`; los valores sintácticamente válidos se guardan en la propuesta y el estado pasa a `READY` cuando ambos valores y errores permiten hacerlo. `CONFIRM` conserva los application locks ordenados, la validación de unicidad y la inserción transaccional existente. En las ramas de duplicidad de la comprobación previa y de la carrera de clave única, el SP conserva ambos valores en el snapshot, aumenta la revisión, deja el estado `CAPTURING` y devuelve el error del campo; esa rama sale antes del `INSERT` de compañía. No se modificaron esquema, permisos, búsquedas, idempotencia ni vínculos.

Se actualizaron las pruebas fuente offline `Mantarraya.Auth.Api.Tests/Spec008CompanyCaptureContractTests.cs`: verifican sintaxis sin unicidad durante captura, transición a READY con dos valores válidos, unicidad transaccional en CONFIRM, conservación de valores y retorno antes de insertar. La suite oficial no pudo compilarse en este runtime: `dotnet run/build --no-restore` terminó con código 1; el log detallado identifica `Hineba.AlphaInventory.csproj (GetTargetFrameworks) -- ERROR`, pero el SDK no entrega diagnóstico de error (`0 errores` reportados). Por eso no se registra resultado PASS de la suite ni de integración HINEBA/Faro. Como comprobación local alternativa del fuente SQL, ejecuté nueve aserciones estáticas específicas: **9/9 PASS**. No son prueba del SP ejecutado en SQL Server.

El preflight de fuente archivó la referencia Mac en `D:/Proyectos/API_dev/comparaciones/20261209-134841-08bab8f22c5d414ca6423b67b8050867/`; SHA-256 de la instantánea: `01E2405BD5723E3E60180E8ACDBE7578194EDEB8B59BDB65D2066443C6B889CC`. El cotejo previo al cambio encontró coincidencia de los archivos de código del paquete (122/122 API, 6/6 Utilerias, 2/2 AlphaInventory). Git del `API_dev` indicó `fatal: not a git repository`; no se inicializó.

SHA-256 tras la edición: `001_CompanyRegistration.sql` = `FC8D414039901F9CD581D723F88E8CCF83CD32A875284F99BBF7B382665CE6EF`; `Spec008CompanyCaptureContractTests.cs` = `32DD78F49B6CDC5808134581C13112A03E79C6DE7FDB5B00A47E4738D69E5759`. El rollback local de la definición previa del procedimiento está preparado en `evidence/T023-Rollback-CompanyRegistration.sql`, SHA-256 `A23EC3B26CA0AE507BBD0E355C86283CB2F6BF5C58C902E53B20F465BE2C22C9`; no se ejecutó.

No se pudo validar preflight SQL ni runtime DEV: `127.0.0.1:11433` (SQL) y `127.0.0.1:15009` (API) devolvieron TCP `False`. Por ello no se aplicó el SP, no se generó paquete/candidata ni recibos de envío, y no se preparó/aplicó un rollback de base de datos. El script de rollback fuente reconstruye la definición previa a T023 y está listo para el pipeline; antes de una futura aplicación, el pipeline debe además respaldar la definición activa del SP para revertir el runtime con seguridad. Para reanudar, el custodio debe habilitar los forwards oficiales existentes; entonces se completa el preflight autenticado, se aplica el script autorizado con el rollback preparado y se valida con prueba focal de duplicado y caso único sin guardar datos de prueba no autorizados. No repetir `NORTE`.

#### T023 · verificación y límites de ejecución

Archivos modificados:
- `D:/Proyectos/API_dev/DataBase/RAG-MarVirtual/SPEC007/001_CompanyRegistration.sql` — `BEGIN_CAPTURE`/`UPDATE` ya no consultan duplicidad; las dos ramas de duplicidad de `CONFIRM` conservan `Code` y `Name` al volver a `CAPTURING`.
- `D:/Proyectos/API_dev/Mantarraya.Auth.Api.Tests/Spec008CompanyCaptureContractTests.cs` — aserciones de contrato para captura, READY y rechazo transaccional editable.
- Rollback fuente preparado: `handoffs/008-alta-compania-guiada/evidence/T023-Rollback-CompanyRegistration.sql`; restaura la definición pre-T023 y requiere ejecución por el pipeline SQL DEV aprobado. No ejecutado.

Verificación offline del fuente SQL: nueve aserciones PowerShell sobre las ramas `BEGIN_CAPTURE`, `UPDATE` y `CONFIRM`; salida `STATIC_CHECKS_PASS=9/9`. Abarcaron validación sintáctica requerida, ausencia de consulta de unicidad en captura, asignación de ambos valores, transición READY, aplicación de locks/unicidad en CONFIRM, conservación de valores y retorno antes del INSERT. Esto no sustituye compilar/ejecutar el SP.

Intenté el runner documentado: `dotnet run --disable-build-servers --project D:\Proyectos\API_dev\Mantarraya.Auth.Api.Tests\Mantarraya.Auth.Api.Tests.csproj --no-restore -- --spec008-company-capture-contract D:\Proyectos\API_dev`. Salida: `No se pudo llevar a cabo la compilación. Corrija los errores de compilación y vuelva a ejecutar el proyecto.`; exit 1. El build diagnóstico atribuyó el fallo al proyecto de referencia `D:\Proyectos\Hineba\Shared\Hineba.AlphaInventory\Hineba.AlphaInventory.csproj` en `GetTargetFrameworks`, sin exponer error de compilación (0 errores/0 advertencias en el resumen). La suite C# no está verificada; no se modificó HINEBA.

Reconfirmé con `Test-NetConnection`: `127.0.0.1:11433` → `False`, `127.0.0.1:15009` → `False`. Revisé `C:\Users\vlady\Mantarraya-Dev-Acceso\LEEME-CODEX.md` y `Mantarraya-Dev.ps1`: el script detecta un túnel SSH preexistente que contiene los dos forwards; no ofrece acción de inicio/reconexión. El runbook exige “Inicia el túnel aprobado”, pero no documenta comando ni propietario operativo. No inicié SSH, no cambié configuración ni intenté restablecer red. Requisito de continuidad: custodio del túnel restablece la sesión ya aprobada con 15009→15008 y 11433→1433, o documenta su comando operativo aprobado.

Sin preflight autenticado, SQL DEV, HTTP funcional, paquete/candidata, envío, smoke ni QA. No tocar producción ni repetir `NORTE`. La aplicación del SP, el rollback de runtime y las pruebas HINEBA/Faro permanecen pendientes hasta resolver conectividad y poder ejecutar el pipeline oficial.

#### T023 · rebase de apply/rollback UTF-16LE y estado de aplicación

Fecha: 2026-12-09 · America/Mexico_City. Se rearmaron los scripts desde la definición activa guardada tras el rollback (`evidence/T023-active-procedure-post-rollback.sql`). El cotejo de diff unificado confirmó que el apply solo retira las comprobaciones de unicidad de `BEGIN_CAPTURE`/`UPDATE` y evita limpiar `Code`/`Name` en los rechazos de unicidad de `CONFIRM`; no agrega líneas funcionales. El literal activo de `ResultAnswer` (`CompaÃ±Ã­a …`) es idéntico en apply y rollback. El rollback normalizado coincide con la definición base guardada, con la diferencia conocida del CRLF final que SQL Server añade al recuperar `OBJECT_DEFINITION`.

Artefactos y SHA-256 recalculados:

- Apply `evidence/T023-apply-active.sql`: `42382832E5D466461A01112F70820F103224F65900B2B970D76F4645FB118703`.
- Rollback de la preimagen activa `evidence/T023-Rollback-active-before.sql`: `E9F1FCCE8C91248A0EC1F68C6B704379CA36A6116A960BE5E7C8C4B78FD1641C`.
- Definición post-rollback capturada `evidence/T023-active-procedure-post-rollback.sql`: `EB2FF7E134D2FF8B47F442364435627827F2A2D3EEC8732488F6CFAA2D78BB9F`.

Los dos scripts SQL están codificados UTF-16LE con BOM. Apply exige base `MarVirtualDb_Dev`, principal `marvirtual_dev`, permiso `ALTER` y SHA de preimagen `E007499205116F0A7A417C02A9E7F6C428AEE08FF3B3B85BCB9B714CBE0DD26F`; rollback exige el hash de candidata `DDDD265F1BE6058D813FE1877D9BD8B8B7ADEAC8DB24FDDCBA95EDE05945F395`. La aplicación nueva no se ejecutó: el proceso actual no dispone del inyector efímero autorizado de la contraseña SQL (`SQLCMDPASSWORD` ausente y `Get-Secret` no disponible). No se usó autenticación integrada, no se puso contraseña en argumentos y no hubo mutación, smoke ni compañía guardada. Para continuar falta que el custodio del almacén habilite en el proceso el lector aprobado que suministra `SQLCMDPASSWORD` efímero, o identifique el wrapper oficial equivalente; después se podrá ejecutar una sola vez el apply con sus guards y verificar la definición activa antes de detenerse.

#### T023 · corrección del estado de aplicación SQL DEV

La nota anterior sobre ausencia de aplicación fue superada por la continuación autorizada del mismo encargo. El lector se acotó a las claves `userName`/`password` del bloque `#DB development` y `DB_HOST`/`DB_NAME` del bloque `#Conexion a la base de datos` en `.secrets/Credenciales.env`; no se leyeron otros bloques ni se imprimieron valores. Se comprobó destino exacto y, en la misma ejecución, el preflight confirmó `MarVirtualDb_Dev`, `marvirtual_dev`, `ALTER=1` y `VIEW DEFINITION=1`. `SQLCMDPASSWORD` solo existió durante el proceso y se limpió en `finally`.

Se aplicó una vez `evidence/T023-apply-active.sql` por `sqlcmd -i`, con exit 0. La lectura inmediata de `OBJECT_DEFINITION` confirmó RAW_HASH `DDDD265F1BE6058D813FE1877D9BD8B8B7ADEAC8DB24FDDCBA95EDE05945F395`, exactamente igual a la candidata esperada y al guard del rollback. Los checks de lectura confirmaron `MICROCOPY_EXACT=1`, `CAPTURE_DUPLICATE_CHECK_ABSENT=1`, `UPDATE_DUPLICATE_CHECKS_ABSENT=1` y `CONFIRM_UNIQUENESS_AND_VALUES_PRESERVED=1`. Por ello la definición activa conserva literalmente el texto preexistente y difiere funcionalmente solo en aplazar la unicidad al guardado transaccional.

La envoltura local imprimió `POST_VERIFY_EXPECTATION_MISMATCH` porque comparó `NORMALIZED_HASH=0B589937A5147A3699B8CEC737CCA59DF4B126AD5DE79F7B074B72E9E345B1FA` contra el SHA RAW esperado; esa comparación era incorrecta. El hash RAW sí coincide con el SHA guardado por el rollback, y los cuatro checks de contenido pasaron. No se hizo otra consulta para perseguir la normalización. Evidencia saneada: `evidence/T023-apply-verification-20261209.txt`. No se ejecutó smoke, QA funcional ni compañía/vínculo; no se usó SQL de negocio.

### T024 · círculo de Timeline para campo rechazado al Guardar

Fecha: 2026-12-09 · America/Mexico_City. Corrección local del binding visual a partir del FAIL de Tester: tras `409 CODE_EXISTS`, el snapshot rechazado puede conservar ambos valores mientras señala error para Code; el estado anterior pintaba verde por la sola presencia del valor.

El Timeline ahora considera completo un paso solo cuando hay valor y el snapshot vigente no tiene error para ese campo. También deja el círculo blanco si existe error local en el paso activo. No se cambió el texto del aviso, la propuesta, el flujo de confirmación, API/SP, datos ni permisos. La regresión de página usa un 409 mock con snapshot `CAPTURING`/`CODE_EXISTS` y comprueba que Name permanece verde, Code pasa a blanco, ambos valores permanecen y el proceso continúa abierto.

Verificaciones locales: `npm test -- --watch=false --include src/app/features/access-admin/pages/access-admin-page.spec.ts` — 1 archivo, 38/38 pruebas PASS; `npm run build` — PASS. Persisten advertencias existentes de `@import` anidado y presupuestos del bundle/SCSS. `git diff --check` PASS, con advertencias de normalización LF/CRLF. No se ejecutó navegador/QA, HTTP, SQL ni despliegue.

SHA-256: `access-admin-page.ts` `DE7720B15D7E2FD2FD9E47F0650F065578CEB4977AE7EE224F4A94A47DD3566C`; `access-admin-page.html` `06BBA8A20FBDD17FB30B064DD50B371FDEC152EBDB6215FA613B24E62A282D4D`; `access-admin-page.spec.ts` `2DB36EDA895CC0940D2FE4431ED01FA2B83AF6A472EBF0BFAA37207598C0C900`.

### Triage focal — alerta Info y discrepancias de T013

Fecha: 2026-12-09 · America/Mexico_City. Se corrigió únicamente el literal Info del chat normal, de acuerdo con FR-015 de `specs/008-alta-compania-guiada/spec.md`: `Consultas y alta de compañías · Sin cambios automáticos`. La aserción existente del literal en `access-admin-page.spec.ts` ya coincide exactamente; se añadió `access-admin-info-alert.spec.ts` como prueba aislada del estado/clase `alert-info`, rol accesible y texto visible.

Verificación focal: `npm test -- --watch=false --include src/app/features/access-admin/pages/access-admin-info-alert.spec.ts` — **1 archivo, 1 prueba PASS**. No se ejecutó la suite completa. No hubo cambios de API/SP, SQL, DEV, despliegue, permisos ni datos.

Discrepancias restantes remitidas a conciliación de Coordinator, sin cambios de implementación en este encargo:

- **Inicio T022 sin conversación seleccionada:** el fallo reportado `chat.sendMessage expected 1, got 0` debe cotejarse con el contrato/versión de prueba vigente. La implementación local actual usa `applicationRegistrationApi.openTemporaryConversation(...)` dentro de `startCompanyRegistration()`; el historial de T022 describe una ruta `/chat` con `ConversationId=null`. Coordinator debe decidir cuál evidencia y contrato aprobado gobiernan la candidata antes de clasificarlo como regresión.
- **Cancelar/retención:** las expectativas de `registrationActive=false` y de historial intacto dependen del resultado real de `registration.cancel()`/`cancelGuidedConversation()`. El camino local cierra/restaura contexto solo cuando recibe un resultado de cancelación válido; ante fallo o estado incierto mantiene el flujo abierto. La política de retención al cancelar sigue diferida por PO-008-032/SPEC009. Coordinator debe separar el rechazo/fixture del test de una discrepancia de producto y mantener esa decisión fuera de cambios locales no autorizados.
- **Botón de Aplicaciones:** `EntityRelationshipsComponent` conserva el botón y evento `Dar de alta una aplicación`. SPEC 008 limita este alcance a Compañía, pero eliminar o cambiar el flujo compartido de Aplicaciones requiere cotejar el SPEC propietario de esa función. Coordinator debe clasificar la aserción `entityButtons expected 1, got 2` como alcance compartido/expectativa de prueba antes de solicitar cambios; no se alteró ese botón.

Hashes SHA-256 recalculados tras este cambio: `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.html` `001005E2DB4896B501F22B203BDA72965D75F31C8D66C2C6108AC4A123DC09F8`; `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-info-alert.spec.ts` `8B807592E7369DA634AE13734461FEAA6105A86662861AE8E21D1C0D6C856C22`.

### T013 visual r16 — harness de observación, sin ejecución funcional

Fecha: 2026-12-09 · America/Mexico_City. Preparé un runner nuevo y versionado en `evidence/TEST-T013-visual-r16-20261209/`; no abrí, leí ni consulté artefactos de r15. No hubo navegador, login, GUI, HTTP funcional, API, SQL, cambios de aplicación o despliegue.

El cotejo de las fuentes Angular mostró esta diferencia para el alcance: `AccessAdminPage.startCompanyRegistration()` abre el hilo temporal mediante `POST /api/RAG-MarVirtual/guided-conversation/v1/open`; luego `CompanyRegistrationFlow` envía `view` y `capture` mediante `AccessAdminChatService`, con rutas `POST /api/RAG-MarVirtual/company-registration/v1/view` y `POST /api/RAG-MarVirtual/company-registration/v1/capture`; Cancelar usa `POST /api/RAG-MarVirtual/guided-conversation/v1/cancel`. Las rutas `/application-registration/v1/view` y `/application-registration/v1/capture` pertenecen al servicio separado de alta de Aplicación. El runner conserva ambos grupos con nombres separados para que Tester pueda identificar cualquier desvío sin confundirlo con una operación de Compañía. Esta discrepancia se debe cotejar con la candidata durante QA; el runner no acredita por sí mismo el flujo ni la candidata.

`runner.mjs` instala los listeners `request`/`response` al crear el observer; `activateAndWait()` arma el `waitForResponse` antes de pulsar el locator. La allowlist usa método/ruta exactos. La evidencia retornada limita los campos a operación, método, ruta allowlisted, estado, duración y correlation ID opaco saneado. No se lee el body; para correlación se consulta solo `headerValue()` con dos nombres permitidos, nunca el diccionario completo de headers.

Verificación offline: `node --check .../runner.mjs` — PASS; `node --test .../runner.test.mjs` — **2/2 PASS**. Las pruebas usan objetos sintéticos de página, request y response: verifican que ambos listeners y el waiter estén instalados antes del clic, la allowlist exacta y la exclusión de headers no permitidos. No son prueba funcional del producto.

Handoff para Tester: usar únicamente `evidence/TEST-T013-visual-r16-20261209/runner.mjs` en su propio proceso/contexto y seguir el orden de `README.md`; instalar observadores antes de activar el control y no guardar HAR, cuerpos, cookies ni headers completos. Reutilizar solo el escenario sintético autorizado y reportar cada operación por nombre de ruta. Si el flujo de Compañía solicita una ruta `application-*`, registrar la discrepancia sin tratarla como resultado de Compañía ni repetir operaciones ambiguas.

Hashes SHA-256: `runner.mjs` `63AB74D604CBD60B10DF759DC739AC92491253A9A2FF55920189E41166DEB45F`; `runner.test.mjs` `BC029C1AF95D5994BBBC33D8926F46AC2000AFE9261546B2CC526C47328AE86F`; `README.md` `86CB095DD2DE24EE702831E44F501253855550461A9B786D7E70E6025DA1578D`. El hash final de DEV_REPORT se comunicará en el handoff del Developer.

### T022 — inicio desde «+» con `/chat` tipado (corrección local)

Fecha: 2026-12-09 · America/Mexico_City. El retest de Tester observó `POST /guided-conversation/v1/open=404`; no alcanzó `/view` ni capturó datos. Corregí localmente solo el caso sin conversación seleccionada: `startCompanyRegistration()` obtiene metadata mediante `CompanyRegistrationFlow.metadata()` y realiza una única llamada `AccessAdminChatService.sendMessage()` con el comando exacto, `conversationId: null` y metadata `companyRegistration` versión 1. Conserva el `conversationId` devuelto; luego abre `company-registration/v1/view` con el mismo `clientViewNonce`. El chat muestra el comando y el prompt del resultado del servidor. La protección de borrador y los flujos con una conversación ya seleccionada permanecen intactos.

La regresión focal afirma una llamada `/chat` tipada, metadata/request IDs, ausencia de `openTemporaryConversation`, conservación del ID, uso del mismo nonce para `/view`, un solo globo de comando y continuidad de Name/Código por `/capture` sin una segunda llamada de chat. La ruta tipada evita usar la apertura genérica `guided-conversation/v1/open` para este caso; el cliente no hace una consulta de catálogo separada.

Verificaciones locales: `npm test -- --watch=false --include src/app/features/access-admin/pages/access-admin-page.spec.ts --filter "SPEC008 T022 sends one typed company command through chat when no conversation is selected"` — **1 PASS, 38 omitidas**; `npm run build` — **PASS**. Permanecen advertencias existentes de `@import` y de presupuestos de bundle/SCSS. No hice login, llamadas HTTP/DEV, SQL, cambios API/SP, permisos, datos ni despliegue. Tester conserva el retest independiente; no se atribuye resultado de QA por esta corrección local.

Hashes SHA-256: `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.ts` `8EBAC983E2025910D83F4B7ED9DD21197254AE4CF8E6C4CE53724936463CDFFC`; `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.spec.ts` `B8C6A261A32D0DFEF35F22A4D32AE86D31A1F05ABE9313317518A2CE45867375`. SHA-256 final de `DEV_REPORT.md` se comunica en el handoff.

### T013 — Cancelar mediante REJECT (corrección local)

Fecha: 2026-12-09 · America/Mexico_City. Alineé el botón Cancelar del alta de Compañía con el endpoint de propuesta existente. Si hay `OperationId` y revisión, `CompanyRegistrationFlow.cancel()` delega a `rejectCompanyRegistration()` (`POST /company-registration/v1/reject`), que devuelve el snapshot `CANCELLED`; la página sale del modo de captura y vuelve al chat, sin llamar `/confirm`. Si todavía no existe operación aceptada (antes de capturar Name), el botón cierra solo el panel local porque no hay una operación válida que enviar a REJECT; no invoca el endpoint lifecycle que devolvió 404.

El cambio no borra la conversación temporal ni sus turnos: PO-008-032 remite esa eliminación server-side a SPEC009. El contrato REJECT conserva los valores técnicos de la operación marcada `CANCELLED`; por ello se afirma cierre funcional del flujo, no borrado físico de esos valores ni del chat. Si REJECT falla, el snapshot permanece abierto y la captura no se cierra ni confirma.

Pruebas locales focales: `npm test -- --watch=false --include src/app/features/access-admin/services/company-registration-flow.spec.ts --include src/app/features/access-admin/pages/access-admin-page.spec.ts --filter "Cancelar|cancelar"` — **2 archivos, 4 PASS, 67 omitidas**. Incluyen éxito REJECT, error 404 conserva flujo activo, cancelación antes de crear operación sin endpoint y regresión de página. `npm run build` — **PASS**; advertencias existentes de `@import` anidado y budgets. `git diff --check` PASS. Sin login, HTTP/DEV, API/SP, SQL, despliegue, confirmación, compañía ni vínculo.

Hashes SHA-256: `MarVirtualWeb/src/app/features/access-admin/services/company-registration-flow.ts` `19AC4735FD8A7B481504366AC52D01D638C0CA986A04DF78B9659A14EC5F8EC7`; `MarVirtualWeb/src/app/features/access-admin/services/company-registration-flow.spec.ts` `9E791C9F392B656B1B966E5EB7551BDFB5208A1E24B322B60874242E2EDACC9B`; `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.spec.ts` `3F1872032F0191E3172B723FD8A5542C42051A2ABD18A140FA40A18710D24D61`. SHA-256 final del reporte se comunica en el handoff.
### T013 — Cancelar por REJECT: corrección aplicada al código compartido

Este addendum corrige y sustituye como referencia efectiva los hashes de implementación y prueba indicados en el addendum anterior «T013 — Cancelar mediante REJECT (corrección local)»; aquel código no estaba presente en el árbol compartido al cotejarlo.

La revisión del árbol compartido encontró que la versión efectiva aún llamaba a `POST /guided-conversation/v1/cancel` (hash previo observado por Coordinator: `68E3333DFCBB65B2E9BC54206510FFE2D248F5D5FDE3506171BE7AE5985A1DB2`). La implementación ahora usa la ruta existente `POST /company-registration/v1/reject` cuando hay `operationId`; el servidor conserva la propuesta como `CANCELLED` y mantiene los valores técnicos. Sin operación, el panel se cierra localmente sin emitir una solicitud de cancelación. No se borra la conversación ni sus turnos; la eliminación física continúa diferida a SPEC009. Guardar/Confirm no se modificó.

La discrepancia con el hash comunicado anteriormente (`19AC4735FD8A7B481504366AC52D01D638C0CA986A04DF78B9659A14EC5F8EC7`) significa que aquel resultado no correspondía al contenido que estaba presente en el árbol compartido. No hay evidencia en este checkout para atribuir la causa a una ruta o copia concreta; por ello se toma como válido únicamente el hash recalculado después de esta corrección.

Verificación local de esta corrección: pruebas focales de Cancelar en `company-registration-flow.spec.ts` y `access-admin-page.spec.ts`: **4 passed**, 67 omitidas por filtro. `npm run build`: **PASS**. Se observaron advertencias preexistentes de `@import` anidado y presupuestos del bundle/SCSS. No se hicieron llamadas a DEV/HTTP/API, SQL, despliegues ni escrituras de negocio. El resultado requiere retest independiente de Tester.

Hashes SHA-256 efectivos después de la corrección compartida: `MarVirtualWeb/src/app/features/access-admin/services/company-registration-flow.ts` `7E23A528832CAD677FD956399B8AAD06C197D0E70C83EBB402DAF05CDA86FD38`; `MarVirtualWeb/src/app/features/access-admin/services/company-registration-flow.spec.ts` `D959FACEB23CF512BC969A040C3A30C48FE9D29C0FB189D239B2150BBC385906`; `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.spec.ts` `4277F64F80B180D723A6A4D1D6D764C12C64667F6504453F49EDE455482B4305`. El hash de este reporte se recalcula tras guardar el addendum.

### T013 — revalidación de persistencia del cambio Cancelar

Fecha: 2026-12-09 · America/Mexico_City. En el árbol compartido hay una sola fuente `MarVirtualWeb/src/app/features/access-admin/services/company-registration-flow.ts`; no se encontró una segunda copia bajo el workspace. La ruta es la consumida por las pruebas/página. El archivo está sin seguimiento en Git (`??`), por lo que este checkout no contiene historial que permita atribuir quién o qué restauró la versión previa (hash `68E3333DFCBB65B2E9BC54206510FFE2D248F5D5FDE3506171BE7AE5985A1DB2`). La procedencia del reemplazo queda NO DETERMINADA.

Se reaplicó a esa fuente compartida: `cancel()` devuelve el estado vigente y limpia solo estado local si falta `operationId`; con una propuesta existente delega en `reject()`, que llama `rejectCompanyRegistration()`; no llama a `/guided-conversation/v1/cancel`. Se actualizaron pruebas de servicio para esas dos rutas, el error de REJECT y recuperación de captura ambigua; la regresión de página espera REJECT.

Por instrucción de este encargo no se ejecutaron suites adicionales. La salida 4 PASS/build PASS del addendum inmediatamente anterior pertenece a sus hashes anteriores (`7E23…` y `D959…`), y no se presenta como verificación de estos archivos nuevos. Se ejecutó solo lectura de contenido/hash y `git diff --check` al final; no hubo DEV/HTTP/API/SP/SQL, login, despliegue ni escrituras de negocio.

Hashes SHA-256 efectivos de esta revalidación: fuente `MarVirtualWeb/src/app/features/access-admin/services/company-registration-flow.ts` `4F540AF7A7F486BAF5A75414E676C61B39C6B362E78DC156D05C7913320CDE89`; pruebas de servicio `MarVirtualWeb/src/app/features/access-admin/services/company-registration-flow.spec.ts` `40CE0A0FB5908F670BF54C91A1C08ABB56356CF867B9D7F68BE170805F96A189`; prueba de página `MarVirtualWeb/src/app/features/access-admin/pages/access-admin-page.spec.ts` `53248C756C03366E2D5E57C0EE394FA327D80CD1B6A5A795E8CC3C8BD83402AF`. Recalcular el hash final del reporte al terminar este addendum.
### AC-008-10 — diagnóstico estático y harness r2 para timeout de `/view`

Fecha: 2026-12-09 · America/Mexico_City. Revisé solo `evidence/TEST-AC008-10-save-503-r1-20261209/run-qa.mjs` y su estructura. Antes del clic se crean en paralelo `chatWait` y `viewWait`; el waiter de `/view` no instala un manejador de rechazo hasta que el runner termina de esperar `/chat` y después ejecuta `await viewWait`. Si `/view` vence primero, su rechazo queda temporalmente sin manejar; esto es consistente con la salida Node 1 reportada. Como el `result.json` se escribe tras completar `runLocalQaCase`, el rechazo no manejado también puede impedir el reporte final. Es una causa probable reproducible del fallo del harness, no evidencia de estado HTTP ni diagnóstico del endpoint.

El callback tiene un `try/catch`, pero eso no elimina el riesgo del rechazo paralelo no observado por Node antes de llegar a `await viewWait`. Además, `operations` para chat/view solo se llena después de que sus promesas se resuelven. El listener `page.on('response')` mantiene una lista `observed`, pero si el proceso termina por rechazo no manejado antes del `finally`/escritura final, esa observación no produce recibo durable. Por ello el único clic no demuestra si hubo una solicitud `/view`, cuál ruta respondió ni el estado HTTP; el POST `/chat` se conserva como ambiguo conforme al reporte Tester. No se reemitió operación y no se consumió ningún intercept 503.

Preparé runner versionado `evidence/TEST-AC008-10-save-503-r2-20261209/` sin modificar r1 ni el estado QA. Todos los waiters (chat, view, captures, status, reject) usan `waitForPostResponseSafely`, que instala el rechazo al crear cada waiter, filtra POST+ruta exacta y devuelve `WAIT_TIMEOUT`/`WAIT_FAILED` sin texto arbitrario. El runner captura también fallos de `runLocalQaCase` fuera del callback y materializa un resultado saneado. No repite clic/login ni hace fallback de operación; el estado de cada endpoint observado se conserva en eventos y el runner se detiene con el código de espera correspondiente.

Verificación sintética, sin navegador/red/DEV: `node --check` para `run-qa.mjs` y `safe-response-wait.mjs`, ambos PASS; `node --test .../safe-response-wait.test.mjs`: 3/3 PASS. Verifica el rechazo concurrente, el matcher de ruta/método y la clasificación saneada. No se tocó aplicación, API/SP, QA, login, historial ni datos. Tester puede retomar AC-008-10 con r2 cuando Coordinator lo despache.

Hashes SHA-256: `evidence/TEST-AC008-10-save-503-r2-20261209/run-qa.mjs` `890B55EAB52A291F154A04F3E80E332350ACD2A85B8AD23F52F81BAF36C8C352`; `safe-response-wait.mjs` `2CFE96D48C64C03D8DA267CAD6C9FB96B669565837DB5AE698B1856EEAEB09D6`; `safe-response-wait.test.mjs` `A261A8C2848ABD7B46C7E6D4943F2C55122217FD27C0A4FF4C519511954B4CAA`; `README.md` `C38D40AF581341100FF4553DA47D27E8FD391D183ADA6AF8ED5C1CF78B9BDAE7`. El hash final de DEV_REPORT se recalcula tras guardar esta referencia.

### AC-008-10 — rutas bloqueadas r2 y diagnóstico sin red

Fecha: 2026-12-09 · America/Mexico_City. Tester reportó en r2 `CHAT_RESPONSE_NOT_OBSERVED`, `waitFailure=chat:WAIT_TIMEOUT`, `unexpectedApiBlocked=4`, sin eventos/operaciones ni rutas concretas. La causa inmediata comprobable es que el route handler r2 solo incrementa un contador y aborta las solicitudes no permitidas; no conserva método/ruta. El timeout, por sí solo, no prueba que `/chat` se haya emitido o que la API lo rechazara.

El código fuente identifica estas llamadas sin necesidad de ejecutarlas: `faro-access.guard.ts:11` invoca `GET /api/auth/my-screens` (sesión/autorización); `access-admin-page.ts:129-130` llama al cargar la página `loadConversations()`; `access-admin-chat.service.ts:25-28` implementa esa lectura del historial como `POST /api/RAG-MarVirtual/conversations/list`. Para alta sin conversación, `access-admin-page.ts:535-577` emite `POST /api/RAG-MarVirtual/chat` con `companyRegistration` y después vuelve a llamar `loadConversations()`; continúa abriendo la vista con `POST /api/RAG-MarVirtual/company-registration/v1/view` (`access-admin-chat.service.ts:47-53`). El primer historial es lectura usuario-scoped; el POST `/chat` puede guardar el turno exacto del comando; `/view` crea/recupera estado técnico de flujo. El contador cuatro no permite identificar si hubo repetición, origin mismatch u otras rutas; no se atribuye el timeout a una ruta concreta.

Rutas mínimas candidatas para el escenario, clasificadas por efecto:

| Método/ruta | Clase | Criterio de manejo |
|---|---|---|
| `GET /api/auth/my-screens`, `POST /api/auth/refresh`, `POST /api/auth/logout` | Sesión/autorización | Permitir solo las llamadas esperadas del ciclo QA; nunca registrar headers/tokens. |
| `POST /api/RAG-MarVirtual/conversations/list`, `POST /api/RAG-MarVirtual/conversations/open` | Solo lectura/historial | Puede permitirse para la lista y conversación sintética; no abrir una conversación elegida por ID arbitrario. |
| `POST /api/RAG-MarVirtual/chat` | Escritura de turno/comando | Solo el comando sintético autorizado para iniciar el caso. El endpoint no equivale a consulta read-only. |
| `POST /api/RAG-MarVirtual/company-registration/v1/view` | Estado técnico de vista/propuesta | Necesaria tras obtener ConversationId. No guarda una compañía. |
| `POST /api/RAG-MarVirtual/company-registration/v1/capture` | Estado técnico de propuesta Name/Code | Necesaria para llegar a resumen; no guardar datos de negocio. |
| `POST /api/RAG-MarVirtual/company-registration/v1/confirm` | Escritura de negocio | Debe seguir interceptada y simulada localmente con 503, sin `continue()`. |
| `POST /api/RAG-MarVirtual/company-registration/v1/reject` | Cancelación técnica | Solo la limpieza posterior autorizada del caso, nunca sustituto de Confirm. |

No alteré allowlist de paso. Creé r3 versionado con registrador limitado a método, ruta de un catálogo estático de endpoints leídos del cliente, y razón enum; rutas fuera del catálogo se vuelven `UNCLASSIFIED_API_PATH`. Query, body, headers, origin e identificadores de ruta se descartan. Requests bloqueadas continúan bloqueándose. Esto permite al siguiente retest distinguir, por ejemplo, `/conversations/list` esperado, `/chat`, `/view` o un origin mismatch sin relajar el bloqueo.

Pruebas sintéticas offline: `node --check` para runner, waiter y sanitizador; 6/6 pruebas PASS (tres para el waiter r2 y tres para el sanitizador de r3). No reabrí ni ejecuté r1/r2, no abrí navegador, no repetí el clic/login, y no hubo requests, DEV, API, SQL ni cambios en estado QA. Para conocer cuáles fueron exactamente las cuatro rutas r2 hace falta un retest independiente usando r3; hasta entonces esos cuatro requests permanecen sin identificar.

R3 SHA-256:
- `evidence/TEST-AC008-10-save-503-r3-20261209/run-qa.mjs`: `33C70D19C495758825158F69041781F15F60D3457BD3663FD7C0CFD136EA7C67`
- `evidence/TEST-AC008-10-save-503-r3-20261209/blocked-request-sanitizer.mjs`: `0B1D315CE3414AFC08360A3A786A972A534C9CC43B627CF3BE53EA655ADDE97C`
- `evidence/TEST-AC008-10-save-503-r3-20261209/blocked-request-sanitizer.test.mjs`: `9349CAB6547AFA1E4EB8F56F26D03E0BA4510E08ED0F964C97E02FAED1C1D5A0`
- `evidence/TEST-AC008-10-save-503-r3-20261209/safe-response-wait.mjs`: `2CFE96D48C64C03D8DA267CAD6C9FB96B669565837DB5AE698B1856EEAEB09D6`
- `evidence/TEST-AC008-10-save-503-r3-20261209/safe-response-wait.test.mjs`: `A261A8C2848ABD7B46C7E6D4943F2C55122217FD27C0A4FF4C519511954B4CAA`
- `evidence/TEST-AC008-10-save-503-r3-20261209/README.md`: `47317853BA67C4F6516527B73EBB3573DC2125FB87E38D929EDBFAF1D16AF380`

### AC-008-10 — corrección r4 de clave pass-through

Fecha: 2026-12-09 · America/Mexico_City. En r3, el conjunto `allowedPassThrough` normalizaba cada entrada completa a minúsculas, por ejemplo `post /api/rag-marvirtual/chat`; la búsqueda usaba `method` en mayúsculas (`POST`) más `path` en minúsculas. Por ello las claves nunca coincidían: cualquier POST que debía permitirse se abortaba localmente. Esta causa de runner explica la ausencia de respuesta que esperaba r2/r3; no acredita que el servicio DEV devolviera HTTP ni identifica retrospectivamente las cuatro rutas del reporte Tester, porque r1/r2 no guardaron esas rutas.

Creé r4 versionado sin tocar r1, r2 o r3. Extrae el builder/verificador de pass-through y compara `method.toLowerCase()` junto con la ruta normalizada. El conjunto conserva exactamente las ocho entradas preexistentes (chat, view, capture, status, reject, conversations/open, logout y context/clear); no agregué ningún destino. `confirm` sigue fuera del pass-through: su rama de interceptación ocurre antes de la consulta a allowlist y sigue respondiendo localmente 503; no se envía al backend.

Prueba sintética que usa el mismo helper del runner: las ocho rutas declaradas dan match con método POST; `POST /confirm` y `GET /chat` no pasan. Suite offline combinada: **8/8 PASS** (allowlist 2, sanitizador 3, waiter 3). `node --check run-qa.mjs` y helper PASS. No se ejecutó browser/Playwright, login, HTTP, DEV, servicio, SQL ni operación funcional. Las cuatro solicitudes que el Tester reportó quedan sin identificación histórica; el logger seguro de r3 permanece en r4 para observación futura. No se cambia el resultado QA anterior.

Hashes SHA-256 r4: runner `evidence/TEST-AC008-10-save-503-r4-20261209/run-qa.mjs` `BBB41233899187B8D6AE0A46B29B76F34606C743326B357114801D04C9DD5F13`; helper de clave `request-allowlist.mjs` `C02B3B54CB54AAB6F15452ABFAF0D7AFCD14C920B2877ABE6DD01477A88AC90A`; regresión `request-allowlist.test.mjs` `CFBC859FE73C43CA65B644402BD4CD74EBC7344D8ED93ABCF1CFCB1F68075762`; sanitizador `blocked-request-sanitizer.mjs` `0B1D315CE3414AFC08360A3A786A972A534C9CC43B627CF3BE53EA655ADDE97C`; prueba sanitizador `blocked-request-sanitizer.test.mjs` `9349CAB6547AFA1E4EB8F56F26D03E0BA4510E08ED0F964C97E02FAED1C1D5A0`; waiter `safe-response-wait.mjs` `2CFE96D48C64C03D8DA267CAD6C9FB96B669565837DB5AE698B1856EEAEB09D6`; prueba waiter `safe-response-wait.test.mjs` `A261A8C2848ABD7B46C7E6D4943F2C55122217FD27C0A4FF4C519511954B4CAA`; README `B416F24A2FF4254ECB6D6A632D9EFCBE3F1C7614E1FD7A915EDF014DFE21A9CB`. El reporte no afirma ejecución de Tester ni HTTP del API; su hash se recalcula al cierre de este addendum.

### AC-008-10 — runner r5 falla cerrado ante API inesperada

Fecha: 2026-12-09 · America/Mexico_City. El reporte r4 del Tester indicó que `POST /api/rag-marvirtual/conversations/list` fue abortado localmente como `NOT_ALLOWLISTED` y el runner continuó. La causa del defecto del harness es que abortar una petición en la barrera no detenía por sí solo el flujo Angular/Playwright; el cliente puede manejar la falla de inicialización y seguir. El evento reportado es evidencia Tester, no respuesta del servidor.

Creé r5 versionado, dejando r1–r4 intactos. El primer request API abortado se conserva solo como evento saneado (método, ruta allowlisted/saneada, causa enum) y dispara una compuerta de primera falla. Las esperas/interacciones del runner compiten contra esa compuerta y finalizan el caso; además se revisa el contador inmediatamente antes de Guardar. No se amplió allowlist. `POST /confirm` permanece interceptado y simulado localmente con 503, sin `route.continue()` hacia Mantarraya.

Regresión offline: simula una operación pendiente y el evento `POST /api/rag-marvirtual/conversations/list`/`NOT_ALLOWLISTED`; acredita que el paso no continúa y que Guardar no se pulsa. Caso sin evento completa normalmente. `node --check` del runner y compuerta PASS; suite offline combinada PASS **10/10** (sanitizador 3, compuerta 2, allowlist 2, waiter 3). No se ejecutaron navegador, login, HTTP, DEV, SQL ni flujo funcional. r5 queda pendiente de revisión y retest independiente; no constituye resultado QA.

Hashes SHA-256 r5: runner `evidence/TEST-AC008-10-save-503-r5-20261209/run-qa.mjs` `B16F1644F471156C93774551791CB94F306461BC04AA374266C2F090F5F8CD2A`; compuerta `fail-closed-gate.mjs` `9CEA5211904DCA0AD42DB63200AF8BA444B1A4C0D1E0DBE115984BC559B5442C`; regresión `fail-closed-gate.test.mjs` `E2D5DB3E207960B4CC6493BC0182B6A4C4888BD6CCE9FD05BC3CFE9E392854A3`; README `README.md` `AEAA23A5C2CD81C5328C9DF548A1E7E3FB9CE682CF14CB9CB39E3E8282F8F8E0`.
