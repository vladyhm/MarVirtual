# HMS vigente — SPEC 007 Alta de compañía desde Faro

- **Evento vigente:** SDD-007-155, 2026-12-08, America/Mexico_City. Se concilia la salida custodial completa T032 y la instrucción PO de buscar primero traza histórica AC21, sin instrumentar ni repetir consultas.
- **Estado global:** SPEC007 L3 `IN_DEVELOPMENT`; QA **23 PASS / 1 PARTIAL** (AC21/D-005); no `QA_PASSED`, `READY_TO_CLOSE` ni `CLOSED`. De 45 Tasks, 44 `[x]` —incluida la disposición T003 que no representa ejecución— y 1 pendiente: T036.
- **T003 — Google DEV:** fuera de alcance/no ejecutada/no PASS; no bloquea cierre ni requiere cuenta Google.
- **T032 — identidad activa API:** recibo custodial `Imagen=mantarraya-dev:mac-arm64 | ID=sha256:f8318da2aa4b777a407f9145cb8d8127edc27e5b2eae12851d9df373aa7d0190 | Puertos={"8080/tcp":[{"HostIp":"127.0.0.1","HostPort":"15008"}]}`. Developer confirmó que el ID coincide con `manifestListDigest` de Enviar F39 y el puerto enlaza a `127.0.0.1:15008`. T032 acreditada solo al nivel manifest-list/index, no equivalente al config digest (`sha256:3f720...`) ni platform manifest (`sha256:058207...`). No atribuye los requests D-005 históricos a F39. DEV_REPORT SHA `E98974F9D20E9A072D9BB8E3D2BA474B202DF728BE33FABCA2FD4FEF198EEAB3`.
- **AC06:** PASS según Tester SDD-007-132; una fila activa sintética y cero `CompanyApplications`, cotejado read-only; sin reset pendiente por PO-029.
- **T036/AC21:** históricos accesibles no tienen correlation ID, versión API ni parámetros SP. No hay canal custodial documentado desde esta sesión para consultar si existen trazas en otra fuente. Mantener PARTIAL, no instrumentar ni repetir consultas hasta autorización.
- **Reportes:** TEST_REPORT SHA `DD99DA211D15138CB521BBE569FB4F731BB0FDD95E3043B37FEBFC7D9221CE22`; QA_COVERAGE SHA `450982FAA485EE15771002633C7DF4BD206428D57094B6E5DAF0D8E63E69B8D4`.

## Seguimiento global — SPEC007

| Referencia | Siguiente paso | Responsable | Estado/condición | Evidencia requerida / criterio de salida | Acción a realizar |
|---|---|---|---|---|---|
| T036 / D-005 / AC21 | Confirmar con custodio, solo lectura, si existen trazas de los dos intentos anteriores | PO (Vladimir) | PARTIAL; artefactos Tester revisados no contienen correlación, versión del API ni filtro SP. Developer no encontró canal custodial/documentado para la telemetría. No hay confirmación global de ausencia de traza; no se repiten consultas. | Traza útil por intento: versión del API, ID opaco de correlación, `ApplicationQuery=HINEBA` recibido por el SP y filtros compañía/pantalla/sujeto ausentes o NULL. Si no existe traza útil, mantener PARTIAL. | Canalizar al custodio para una búsqueda read-only de los dos intentos. Si confirma que no hay traza útil, presentar/usar la propuesta de captura temporal solo DEV para autorización PO; Tester repite únicamente esas dos consultas después de autorización. Sin tokens, datos personales, cuerpos ni producción. |

**Cierre:** AC21 es obligatorio; PARTIAL bloquea el cierre normal y `QA_PASSED`/`READY_TO_CLOSE`. Solo una orden expresa del PO puede cerrar por excepción, conservando PARTIAL.

**Captura mínima lista para autorización si no existe traza útil:** dos consultas focales exclusivamente en DEV; por cada una, versión del API, ID opaco compartido entre request e invocación SP, `ApplicationQuery=HINEBA` recibido por SP y flags de ausencia/NULL de filtros de compañía, pantalla y sujeto. Sin tokens, datos personales ni cuerpos de solicitud. Desactivar/eliminar la captura temporal tras la evidencia. No instrumentar ni repetir antes de autorización.
## Evento SDD-007-136 — secuencia de desbloqueo T003

**Registro:** 2026-12-08 14:12 -06:00, America/Mexico_City. El PO indicó no cerrar T003 y precisó la secuencia: PO identifica quién puede proveer o autorizar una cuenta Google de QA; Developer verifica que la cuenta se asocie correctamente en Faro DEV; Tester valida el login Google. El login local/invitado queda expresamente fuera de esa validación. T003 sigue abierta/BLOCKED y sin cambio en permisos o credenciales. No se hizo una nueva prueba ni se solicitaron secretos.

## Evento SDD-007-137 — continuación QA con datos persistentes autorizados

**Registro:** 2026-12-08 14:14 -06:00, America/Mexico_City. En respuesta a la consulta T032, el PO indicó que las pruebas usan una base de datos de prueba y no requieren restauración posterior; el objetivo es validar la mejora. También autorizó lo necesario para acceder a la evidencia técnica D-005. Se registraron PO-007-DEV-029, la precisión operativa T032 en Tasks y test-plan, y dos acciones paralelas: Developer identifica API activo/filtro con fuentes existentes de solo lectura; Tester ejecuta el control positivo de alta en Angular con una compañía sintética A-CHAT, busca el código y verifica cero asignaciones. No se repetirá la matriz de 24 AC ni los 22 PASS; no se hará Reset de los datos sintéticos. Handoffs enviados y ambos turnos figuran activos en colaboración.

## Evento SDD-007-138 — resultado de inspección técnica del API

**Registro:** 2026-12-08 14:15 -06:00, America/Mexico_City. Developer comprobó que Angular 4200 enruta `/api` por `127.0.0.1:15009` al puerto API `15008` de la Mac. `Mantarraya-Dev.ps1 Estado` solo acredita Swagger; la llave existente rechazó una lectura `docker inspect` con «Esta llave solo permite status, pull, stage y deploy». No se obtuvo digest/image ID ni filtro runtime. La fuente y pruebas D-005 demuestran ApplicationQuery exacto por código como comportamiento previsto, no que ese filtro se aplicara en la petición de Tester. Se conserva PARTIAL; no se cambió sistema, configuración ni datos. Evidencia: DEV_REPORT SHA `25AF25783FDE598223A7884DDD9ED4A82039FC0560C27351FB3F110A36F80705`.

## Evento SDD-007-139 — defecto focal del disparador de Compañías

**Registro:** 2026-12-08 14:25 -06:00, America/Mexico_City. Tester ejecutó un intento nuevo A-CHAT: login200; al pulsar el botón accesible «Dar de alta una compañía», no quedó preparado el comando (`PLUS_COMMAND_NOT_PREPARED`). Se detuvo antes de enviar; operationId nulo, cero mensajes/solicitudes de alta y cero escrituras. Cierre de sesión propio sin error. TEST_REPORT SHA `247A71E99A6B151C3D26598428A8F40AC56FAAAA4712C5FD65FDA7D5DEA0F5CA`; QA_COVERAGE SHA `2E04474D18ACA1D35718D544BFF738035EEA2A24A30BDDC7A3F9E132185CA216`; evidencia `result.json` SHA `5A3CF35CE7882549F494262EF7E68089AB8C3319DE8245EA17CC7C19243A2867`. Coordinator abrió `UI-007-003` en DEFECTS.md. AC06 queda PARTIAL; corrección Developer y un retest focal Tester pendientes. Ningún dato de compañía se creó.

## Evento SDD-007-140 — corrección de UI-007-003

**Registro:** 2026-12-08 14:26 -06:00, America/Mexico_City. Developer modificó el handler para que el «+» no descarte silenciosamente la acción durante envío/carga/registro ocupado; si existe borrador, lo conserva y muestra aviso. Test focal Angular 25/25 PASS, incluida una regresión con `loadingConversation=true`; comando exacto, cero envío, borrador/referencias y otras cajas conservados. El reporte QA no capturó qué flag estaba activo durante el clic original, así que la causa específica sigue sin confirmación. Fuente y test tienen SHA indicados en la fila vigente/DEV_REPORT. La fuente corregida no se ha confirmado todavía en `localhost:4200`; retest Tester bloqueado hasta esa verificación. AC06 permanece PARTIAL.

## Evento SDD-007-141 — candidata corregida confirmada

**Registro:** 2026-12-08 14:28 -06:00, America/Mexico_City. Developer leyó el proceso sin interrumpirlo: Node Angular CLI del checkout `D:\Proyectos\MarVirtualPlatform\MarVirtualWeb`, puerto4200; GET `/`=200; chunk lazy SHA `37CD0521CDE21C0941CD3FE3AC9E0EA6B24881B92F61158D3FD88D21C2AE9F36`; su source map inline contiene la fuente corregida SHA `3A67C329BE06FF6E264262B684E15B0BABFA8CA90CB8D04B56E328D50DC8F88E`. Runtime corregido verificado, no es PASS funcional. Se asignó a Tester un retest único A-CHAT; solo tras la alta Tester entrega el código sintético para el SELECT read-only Developer. Evidencia DEV_REPORT SHA `C6B2B6EDD5441630C73D8586113E6A880BA792D21D4BE86A6E6042E739F1DF7B`.

## Evento SDD-007-142 — retest de UI-007-003 reproducido

**Registro:** 2026-12-08 14:29 -06:00, America/Mexico_City. Tester hizo un único retest focal, en sesión nueva A-CHAT y con el source map activo coincidente con la fuente SHA `3A67C329BE06FF6E264262B684E15B0BABFA8CA90CB8D04B56E328D50DC8F88E`. El botón «+» volvió a registrar `PLUS_COMMAND_NOT_PREPARED`; no envió chat ni confirmó; cero eventos de solicitud de negocio, operationId nulo, ninguna fila; context-clear204/logout200. Evidencia `result.json` SHA `8490AAE03C306A24D4F7FCF17B66286A56896C3E83FC4A0BC477CD18932D36E5`; TEST_REPORT SHA `D279E113AB2CC7BC10D7727F21E52C13D0968FD39A24CAEF1E6B6E82A4CB0600`; QA_COVERAGE SHA `E8D9EDCF9242A1B4C1EDB9C2D8579B1A22623ADF993D452D652FE221E296A2DB`. AC06 PARTIAL. Developer recibe diagnóstico con requisito de prueba de integración/render que reproduzca la falla; no reintentar hasta nueva entrega.

## Evento SDD-007-143 — diagnóstico del oráculo DOM y bloqueo previo

**Registro:** 2026-12-08 14:32 -06:00, America/Mexico_City. Developer reproduce el botón en componente Angular renderizado: el signal/composer cambia de inmediato y el DOM refleja el comando tras detectChanges/estabilidad. La lectura inmediata del runner no espera el render; la prueba integrada espera y pasa26/26. Esta evidencia sugiere falso negativo de temporización en los dos `PLUS_COMMAND_NOT_PREPARED`; no es aún ejecución Tester válida del UI.

Tester no llegó al botón en el intento posterior: loginStatus200, gate saneado `LOGIN_OR_CHAT_NOT_CONFIRMED`; el JSON no conserva ruta ni estado que permita distinguir qué subcondición faltó. Sin click, chat, solicitud ni escritura; logout200/contexto cerrado. Evidencia `result.json` SHA `6FB282A86034A740071A330E9B886412BCD34A57299B63A3400D326342633DE3`; TEST_REPORT SHA `D1ABC0A57BDA4686C18F6EA4D5FBDDCBE6F487F2C5CF961987C8A01FD251D47D`; QA_COVERAGE SHA `CD5FD2B299E2C102B2DD037726B80B8542CF4B227F9A6F11F0DCA64359B89DE7`. Coordinator pidió a Developer aclarar el gate del helper offline; no se vuelve a iniciar sesión hasta ese diagnóstico. AC06 permanece PARTIAL, sin alta nueva.

## Evento SDD-007-144 — conciliación de alta positiva y autorización D-005

**Registro:** 2026-12-08 14:38 -06:00, America/Mexico_City. Tester entregó SDD-007-130: en sesión QA nueva A-CHAT, login200, my-screens200/count1, ruta `/administracion-accesos`, historial200; el «+» se pulsó una vez y preparó el comando sin enviar; luego captura/resumen exacto, aceptación una vez, confirm HTTP200 y mensaje de éxito. Estado `COMMITTED_SUCCESS`; cleanup context-clear204/logout200. Evidencia saneada `evidence/TEST-AC06-positive-dimensions-20261208/result.json`, SHA `EF34162411562F4E030B1D9C7E8E35DEEF9D92BA30DCC3802243F3F800BEC677`; TEST_REPORT SHA `8F20AE02478AE06014ACE1018D6997BA52FED4E5E53A9B883D209E9B7CCF645B`; QA_COVERAGE SHA `2E2BC920E8A6F6EF8317D92168017D2E5B0665F1FC6A929EC143BC51F05EB57C`. Tester pasó código sintético y operationId solo al Coordinator/Developer por handoff privado. Developer debe comprobar con lectura parametrizada exactamente una fila activa y cero CompanyApplications, devolver solo conteos/booleanos; PO-029 indica conservar la fila de prueba, no resetear. AC06 sigue PARTIAL hasta recibir esa evidencia.

El PO autorizó el acceso técnico necesario para T036/D-005. Coordinator asignó a Developer la investigación read-only de la fuente runtime que permita correlacionar la petición con el filtro realmente aplicado y la versión exacta del API, sin cambiar código, configuración, logging ni datos. Tester cotejará después; AC21/D-005 permanece PARTIAL mientras no exista evidencia runtime.

## Evento SDD-007-144 — conciliación del alta positiva y autorización D-005

Tester entregó SDD-007-130: sesión nueva A-CHAT, login200, my-screens200/count1, `/administracion-accesos`, historial200; «+» preparó el comando sin enviar; captura/resumen y confirmación una vez, confirm HTTP200, éxito visible, `COMMITTED_SUCCESS`, context-clear204/logout200. Evidencia saneada SHA `EF34162411562F4E030B1D9C7E8E35DEEF9D92BA30DCC3802243F3F800BEC677`. Código/operationId se remitieron solo por handoff privado. El SELECT de Developer se pidió de forma parametrizada y sin devolver IDs.

## Evento SDD-007-145 — análisis T036 y cotejo Tester D-005

Developer consultó Estado y Swagger por el acceso autorizado: HTTP200, contrato `v1`, Server Kestrel; sin build/digest/version exacta. Wrapper limita a status/pull/stage/deploy y rechaza inspect/logs; no se elevó. Fuente local construye ApplicationQuery HINEBA y null subject/screen de forma determinista, pero no hay telemetría correlacionada al parámetro SP recibido. Tester cotejó en SDD-007-131: HTTP200/APPLICATION_ROLE y X-Faro-Agent-Calls=0 sí son observaciones propias; filtro SP es inferencia de fuente; runtime API y parámetro exacto siguen NO_DISPONIBLE. DEV_REPORT SHA `1A2E9486DD3554F22BF9B0403FB496A41A9AC719C64F89C4221926C4096865F2`; TEST_REPORT SHA `E79F7052086661E7130664B3ABA994CA04B5CBE37B66D15757563F00F4E9B7A6`. AC21/D-005 permanece PARTIAL.

## Evento SDD-007-146 — verificación read-only post-commit

Developer ejecutó un SELECT parametrizado con el código sintético del handoff Tester, luego de validar el destino de base de prueba. Resultado saneado: `CompanyRowCount=1`, `IsActive=true`, `CompanyApplicationsCount=0`. No devolvió código/ID/filas; no hubo DML/DDL/Reset. El dato permanece en DB DEV por PO-029. DEV_REPORT contiene esta evidencia; Tester debe cotejarla en su reporte propio antes de que Coordinator cambie el resultado de cobertura AC06.
## Evento SDD-007-144 — conciliación del alta positiva y autorización D-005

Tester SDD-007-130 ejecutó la única alta positiva con A-CHAT en localhost:4200: autenticación/acceso confirmados, «+» prepara comando sin enviar, captura/resumen vigentes, confirmación HTTP200, éxito visible, `COMMITTED_SUCCESS`, context-clear204/logout200. Evidencia `evidence/TEST-AC06-positive-dimensions-20261208/result.json`, SHA `EF34162411562F4E030B1D9C7E8E35DEEF9D92BA30DCC3802243F3F800BEC677`. Código y operationId se pasaron por handoff privado, no al reporte.

## Evento SDD-007-145 — T036/D-005 y cotejo independiente

Developer consultó estado y Swagger por vía autorizada: HTTP200, contrato `v1`, Server Kestrel; sin build/digest runtime. El wrapper de acceso limita a status/pull/stage/deploy y rechaza inspect/logs; no se elevó. El código local resuelve ApplicationQuery HINEBA con subject/screen nulos por ruta determinista; no existe telemetría del parámetro recibido por SP en el request. Tester SDD-007-131 cotejó: HTTP200/APPLICATION_ROLE y `X-Faro-Agent-Calls=0` sí observados en ambas consultas; filtro exacto runtime solo inferido por fuente; API runtime exacta NO_DISPONIBLE. D-005/AC21 queda PARTIAL. DEV_REPORT SHA `1A2E9486DD3554F22BF9B0403FB496A41A9AC719C64F89C4221926C4096865F2`; TEST_REPORT SHA vigente tras el cotejo `E79F7052086661E7130664B3ABA994CA04B5CBE37B66D15757563F00F4E9B7A6`.

## Evento SDD-007-146 — verificación post-commit read-only

Developer ejecutó un SELECT parametrizado sobre la compañía sintética del handoff Tester: salida saneada `CompanyRowCount=1`, `IsActive=true`, `CompanyApplicationsCount=0`. No devolvió valores/ID/filas y no hizo DML/DDL/Reset. La fila queda en DB de pruebas conforme PO-029. Ver DEV_REPORT SHA `1A2E9486DD3554F22BF9B0403FB496A41A9AC719C64F89C4221926C4096865F2`.

## Evento SDD-007-147 — Tester confirma AC06 PASS por dimensión

Tester SDD-007-132 correlacionó el SELECT Developer con la evidencia positiva SDD-007-130 y los negativos Tester SDD-007-123, sin repetir QA ni consultar DB. Tester determinó AC06 PASS: alta positiva, confirmación, registro activo único, cero CompanyApplications y negativos ya ejecutados. QA_COVERAGE queda en23 PASS/1 PARTIAL; la única limitación funcional pendiente es D-005/AC21. El digest runtime API no se atribuye y continúa NO_DISPONIBLE. TEST_REPORT SHA `96D32B2FD8CDDA82C3CDD3CB5FB9941B782BFF96A6C8A62F270E4BCB573436A2`; QA_COVERAGE SHA `450982FAA485EE15771002633C7DF4BD206428D57094B6E5DAF0D8E63E69B8D4`.
## Evento SDD-007-148 — decisión PO-030 y actualización de pendientes

**Registro:** 2026-12-08 15:02 -06:00, America/Mexico_City. Se registró en AUTHORIZATIONS.md la decisión PO-030: T003 Google fuera de alcance/no ejecutada, no PASS y no bloqueo del cierre; no modifica criterios de autorización Faro. Tasks refleja la disposición explícitamente sin presentarla como prueba ejecutada. T032 requiere recibo read-only que enlace servicio puerto15008 con imagen/digest y manifest; envío F39 SHA `F39BC2AD3B22E2C4D67FB9D258FA9F0F84AE4D0F2D344BDDCA57BEFFB3E3E9FE` solo acredita paquete enviado. Tester SDD-007-133 confirmó que los dos requests históricos D-005 no tienen trace/correlation ID; ninguno acredita filtro recibido por SP ni API version. Developer busca el custodio/canal autorizado; no se repitieron queries ni se elevaron permisos. QA continúa 23 PASS/1 PARTIAL; AC06 PASS. Snapshots previos: `CURRENT_TASK-v120-pre-PO030-20261208.md`, `TASKS-v039-pre-PO030-20261208.md`, `PLAN-v012-pre-PO030-20261208.md`, `test-plan-v012-pre-PO030-20261208.md`, `PENDING_REGRESSION_QUERIES-v002-pre-PO030-20261208.md`.
## Historial de coordinación — sólo consulta

Los registros siguientes conservan sus cortes originales; sus tablas no sustituyen el seguimiento único al inicio.

- **Evento SDD-007-005:** 2026-12-07T16:06:00-06:00, America/Mexico_City, Coordinator, DRAFT → DRAFT. Primera lectura de Analyze detectó I-001 HIGH; corrección documental fuera del análisis separa AC05-UI/AC05-API sin cambiar alcance. [Evidencia de corrección](evidence/COORD-remediacion-I001-20261207.md). Segunda pasada de Analyze a continuación, sin escrituras; no implementación.
- **Git observado:** `main`, HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`; cambios previos conservados. API Git NO_DISPONIBLE según incorporación.
- **Selector:** `.specify/feature.json` selecciona ahora 007; no implica aprobación. Selector previo conservado en `snapshots/FEATURE_SELECTION-v001.json`. SPECIFY_* no presentes al iniciar herramientas.
- **Snapshots previos de esta aclaración:** `snapshots/SPEC-v002.md`, `snapshots/AUTHORIZATIONS-v001.md` y `snapshots/CURRENT_TASK-v003.md`. Se conservan los snapshots anteriores, el índice `handoffs/snapshots/PROJECT_STATUS-v009.md` y la preparación `handoffs/007-preparacion/snapshots/CURRENT_TASK-v002.md`.

## Entrega documental

- SPEC con cuatro historias, FR-001..028, SC-001..008, diagrama Mermaid,
  conversación, catálogo, permiso, aceptación AC-007-01..24 y decisiones.
- `specs/007-alta-compania-chat/references/elementos-visuales.md`: fuentes
  exactas PreClinic, corrección a iconos verdes de Usuarios y brecha de cascada.
- `specs/007-alta-compania-chat/references/catalogo-permiso-escritura.md`:
  hechos estáticos y límites de la autoridad de escritura.
- Dos imágenes originales del PO conservadas en `references/` de la SPEC.
- Plan y artefactos en `specs/007-alta-compania-chat/`: `plan.md`, `research.md`,
  `data-model.md`, `contracts/company-registration-v1.md`, `quickstart.md`,
  `tasks.md` y `tests/test-plan.md`. Cuatro decisiones resueltas; código/nombre
  únicos, responsable PO y misma autorización vigente del CHAT.
- [Metadata e impacto reales de Developer](evidence/DEV-metadata-plan-20261207.md):
  preflight independiente y agregados sin duplicados, sin DDL/DML. Capacidad
  técnica de ALTER no equivale a autorización de migración.
- `specs/007-alta-compania-chat/checklists/requirements.md`: calidad documental
  revisada; decisiones/preparación pendientes sin convertirlas en cumplimiento.
- [Revisión documental ejecutada](evidence/COORD-revision-documental-20261207.md):
  conteos, enlaces, fences, selector y originales conservados. Sin resultado funcional.

## Asignaciones realizadas y acuse

| Actividad | Entrega / productor | Acuse y alcance |
|---|---|---|
| INVEST-007-DEV: catálogo, permiso y escritura | `collaboration.followup_task` a `developer_tribu07`; respuesta recibida a las 15:05:18 America/Mexico_City | Developer entregó evidencia estática de GeneralCompanies, permiso de consulta y ausencia de mecanismo de alta acreditado; sin SQL, secretos ni cambios |
| INVEST-007-VIS: originales y testabilidad | `collaboration.followup_task` a `tester_tribu07`; respuesta recibida en este chat | Tester localizó Outline Success/Primary, glifo Plus, cascada y regresiones; preparación documental, no TEST_REPORT ni PASS funcional |
| Corrección visual posterior | Instrucción y respuesta de ubicación del PO; revisión de Coordinator y acuse estático final de Tester a las 15:18 America/Mexico_City | Cinco recuadros como Usuarios, '+' verde debajo dentro; Dispositivos conservado. Utilidades existentes localizadas; PREP-VIS-007 sigue pendiente, sin dictamen funcional |

## Bloqueos y siguiente acción

| ID | Qué se acreditó / falta | Responsable | Acción concreta |
|---|---|---|---|
| D-001 | RESUELTA Q-002: responsable PO, sin roles nuevos; mecanismo/destino propuestos en Plan/contrato | Coordinator | Conservar decisión en revisión y futura aprobación del paquete |
| D-002 | RESUELTA Q-001: mismo acceso vigente al CHAT en Plan/contrato/pruebas | Coordinator | Conservar autorización compartida, sin permiso adicional |
| D-003 | RESUELTA Q-003: límites, claves canónicas e impacto definidos en Plan/Tasks | Coordinator | Mantener preflight de migración sin corrección automática de datos |
| D-004 | RESUELTA Q-004: dos textos exactos incorporados en Tasks/AC-007-01 | Coordinator | Conservar estilos y excepción visual puntual |
| PREP-VIS-007 | Fuentes/diseño definidos; render/Inter/ajuste/foco no verificados aún | Developer | T002/T014/T017 antes de sus consumidores; no afirmar conformidad visual por lectura |
| PREP-DAT-007 | Contrato/SP propuestos; faltan implementación, permisos completos/SET de escritores, fixture/reset/fallos y candidata | Developer | T003..010/T023/T025/T027..031 con bloque aprobado; conservar BLOCKED en casos dependientes |

La falta de autoridad impide habilitar escritura; no impidió completar el
borrador. No se aplicó SQL ni se alteró la implementación. No se generaron
DEV_REPORT/TEST_REPORT para atribuirles pruebas que no se ejecutaron.

## Siguiente paso

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Ejecutar Analyze del paquete y comunicar hallazgos | Coordinator | Solicitado; documentos y matriz disponibles; solo lectura | No |
| Revisar dictamen y paquete para aprobación | PO (Vladimir) | Pendiente del resultado de Analyze; D-001..004 ya resueltas | Sí: revisar/decidir sobre el paquete concreto, sin aprobación inferida |
| Implementar y preparar candidato | Developer | Pendiente de SDD y bloque aprobados | No |
| Ejecutar preflight/QA independiente | Tester | Pendiente de entrega DEV verificable y HMS L3 | No |

## Evento SDD-007-006 — aprobación registrada e inicio de B001

- **Fecha/zona:** 2026-12-07T16:50:58-06:00, America/Mexico_City.
- **HMS:** APPROVED → IN_PROGRESS para la ejecución del paquete aprobado. La aprobación explícita del PO ya consta en AUTHORIZATIONS.md como PO-007-DEV-011; no se infiere de Analyze ni de la revisión delegada FARO07-REV-20261207-01. El resultado Analyze y la corrección I-001 permanecen como evidencia histórica del chat y evidence/COORD-remediacion-I001-20261207.md.
- **Bloque vigente:** B-007-001, preparación común. Se asigna a Developer T001/T003/T004; la preparación visual T002 se hace en paralelo, sin afirmar conformidad funcional. B003 no depende de B002. El consumidor backend queda bloqueado por T001/T004 hasta cumplir preflight, y las pruebas Tester por candidata exacta, fixture, cuentas y acuse T032.
- **Conteo conciliado:** 39 Tasks (T001–T039) sin marcar como ejecutadas; 24 casos AC-007-01..24 sin QA funcional. El AC-007-05 conserva los subcasos UI y API y se cierra solo con ambos.
- **Regla de evidencia:** mantener Git/HEAD y archivos preexistentes; registrar por productor. No hay autorización de commit/push. No iniciar QA WEB fuera de @Browser.
- **Historial:** los bloques DRAFT anteriores describen el estado anterior a esta aprobación y no se eliminan. Esta sección y la tabla vigente prevalecen desde este evento.

## Tabla vigente de seguimiento — actualización SDD-007-006

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| T001 — traer/cotejar fuente API Mac y registrar manifiesto | Developer | EN_CURSO tras PO-007-DEV-011; antes de cualquier cambio API | Ejecutar runbook Traer a carpeta separada, verificar mapeos y baseline SPEC006 por SHA/caso; conservar API_dev |
| T003 — cuentas sintéticas y guardas de fixture | Developer | PENDIENTE en paralelo; depende de canal privado disponible | Acreditar A-CHAT/A-SIN-CHAT y manifiesto/reset acotado sin usar sesión del PO; registrar bloqueo concreto si el canal no está disponible |
| T004 — preflight SQL completo | Developer | PENDIENTE; lectura previa parcial no acredita SET, escritores ni permisos de esquema | Verificar identidad marvirtual_dev, permisos/SET de consumidores, FKs y colisiones; sin elevar usuario ni migrar en esta tarea |
| T002 — baseline visual de cinco cajas | Developer | PENDIENTE, paralelizable con T001/T003/T004 | Medir fuentes/computed y estados contra referencias/preparar evidencia; bloquear solo las piezas no verificables |
| Conciliación ANALYZE/I-001 | Coordinator | COMPLETADA; 2 pasadas y corrección I-001 registrada; acuse FARO07-REV-20261207-01 conciliado | Conservar referencia recuperable al dictamen ya entregado; no repetir Analyze por este handoff |
| T032 y QA AC-007-01..24 | Tester | BLOQUEADO hasta candidata/handoff exactos; 0 casos funcionales ejecutados; WEB siempre @Browser | Preparar el canal @Browser y plan de evidencia; iniciar ejecución solo tras T031 y acuse IN_QA |
| Commit/push o cierre SPEC | PO | NO_AUTORIZADO | No ejecutar sin instrucción explícita posterior |


## Corrigendum SDD-007-007 — estado de flujo y autorización

La autorización PO-007-DEV-011 permanece válida. La mención anterior
«APPROVED → IN_PROGRESS» usó estados de autorización y trabajo como si fueran
estados HMS; conforme a WORKFLOW, el HMS formal permanece DRAFT hasta completar
los gates que permiten READY_FOR_DEV. B-007-001 puede ejecutarse como preparación
autorizada. Esto no revoca el permiso ni la aprobación del paquete. La revisión
delegada FARO07-REV-20261207-01 pidió no inferir aprobación; el paquete sí cuenta
con aprobación explícita posterior registrada en esta conversación y
AUTHORIZATIONS.md. No se repite Analyze ni se cambian reportes de Developer/Tester.

## Bloqueo de canal QA WEB

Tester verificó que @Browser/iab no está disponible en este chat
(createBrowserTab devolvió Browser is not available: iab). El inventario expone
solo un perfil Chrome personal. Tester no lo abrió, no usó CDP/CLI ni accedió al
producto. La ejecución de casos WEB queda BLOCKED hasta disponer de un @Browser
aislado; las tareas de Development y las pruebas no WEB independientes continúan.

## Tabla vigente de seguimiento — SDD-007-007

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| T001/T003/T004 — preflight y preparación común | Developer | ASIGNADAS; acuse recibido; ejecutar y evidenciar antes de gates B002 | Traer/cotejar fuente Mac, acreditar cuentas sintéticas sin crear permisos y completar SQL preflight sin migrar |
| T011 — pruebas de disparador aislables | Developer | LISTA PARA PARALELIZAR; independiente de SQL/API, comparte solo archivos de pruebas/harness con tareas futuras | Iniciar test cases para comando/borrador/teclado/cero HTTP en archivos asignados, después de leer instrucciones Developer |
| Habilitación de canal @Browser aislado | PO (Vladimir) | BLOCKED para QA WEB; iab no está disponible y el único Chrome enumerado es perfil personal | Habilitar/proveer el @Browser aislado para este chat, cuando la ejecución Tester esté próxima; no iniciar sesión por el usuario |
| T032/QA AC-007-01..24 | Tester | NO INICIADO; requiere candidata exacta, handoff IN_QA, fixture/reset/identidades y canal @Browser | Alistamiento y ejecución independiente al satisfacerse gates; cada caso WEB se ejecuta en @Browser |
| Conciliación ANALYZE/I-001 | Coordinator | COMPLETADA y conciliada; 2 pasadas, corrección I-001 documentada | Mantener referencia al dictamen ya entregado; no repetir análisis |
| Commit/push y cierre SPEC | PO | NO AUTORIZADOS | No ejecutar sin mandato explícito posterior |


## Tabla vigente — SDD-007-008 (acuse inicial Development/Tester)

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| T001 — fuente API Mac y baseline006 | Developer | EN_CURSO; copia separada recibida con SHA 142AD21BA37ECD853401E4E13C32B73AAE921E72374DF405BD40DC16FA1845EF; cotejo/mapeo pendiente | Completar manifiesto, verificar paquete intacto y baseline006 con SHA/casos |
| T004 — SQL preflight | Developer | EN_CURSO; solo metadatos agregados previos acreditados, falta SET/escritores/permisos completos | Confirmar autorización de principal y compatibilidad sin DDL/DML |
| T003 — identidades de fixture | PO (Vladimir) | BLOCKED por falta de dos identidades sintéticas ya autorizadas; Developer encontró solo una vinculación de credencial de aplicación, sin alias sintéticos | Provisionar A-CHAT y A-SIN-CHAT fuera del chat por el canal autorizado o identificar custodio; no compartir secretos en este chat |
| T002 — baseline visual | Developer auxiliar | ASIGNADA para ejecutarse en paralelo con T001/T004, aún sin entrega | Capturar fuentes/estados/medidas de cinco cajas y confirmaciones; no implementar hasta que Coordinator acepte baseline |
| Preparación de canal y secuencia QA | Tester | Acuse recibido; QA WEB BLOCKED porque @Browser/iab no está disponible y el perfil Chrome enumerado es personal | Mantener los 24 casos; iniciar QA solo con @Browser aislado, candidata exacta, fixture y acuse IN_QA |
| T011 — pruebas de disparador | Developer | EN ESPERA de T002/T003 conforme a dependencias B003; no iniciada | Empezar tras aceptar baseline visual y cumplir preflight de fixture; no adelantar consumidor |
| Conciliación Analyze / I-001 | Coordinator | COMPLETA; resultado previo y remediación registrados, sin hallazgo documental abierto | Conservar referencia y no repetir Analyze |
| Commit/push/cierre | PO | NO AUTORIZADOS | No hacerlos sin mandato explícito posterior |


## Evento SDD-007-009 — progreso B001 y bloqueo QA acreditado

- **Fecha/zona:** 2026-12-07 · America/Mexico_City.
- **Developer T001:** cotejo reportado de 126 archivos del paquete separado, 122 iguales y 4 diferencias Auth; mapeo de los tres componentes comprobado; el manifiesto y baseline006 aún se están redactando/verificando. No se sincronizó ni homologó API_dev.
- **Developer T004:** metadata reportada con permisos de objeto solicitados, 21 FK entrantes, cero salientes/triggers/CHECK y cero colisiones; la comprobación de SET/consumidores queda PARTIAL por opciones observadas y permisos de inventario limitados. Sin DDL/DML.
- **Developer T003:** bloqueado hasta poder acreditar dos identidades sintéticas existentes/DEV autorizadas en canal privado. PO pidió aclarar exactamente el requisito; Coordinator lo explicó sin pedir secretos en chat.
- **Developer auxiliar T002:** asignada en paralelo a T001/T004, resultado aún pendiente.
- **Tester:** evidencia de preparación @Browser en evidence/TESTER-browser-preflight-20261207.md, SHA-256 57F044A651EA8D287D96081ECB528E1CD50D853DF6B19F1D65A6EDDA52B99C19. Llamada iab fallida; no usó perfil personal, CDP/CLI ni producto.
- **HMS:** continúa formalmente DRAFT: B001 no está completo. La aprobación PO-007-DEV-011 no se revoca. Mantener todas las AC sin resultados funcionales.

## Tabla vigente — SDD-007-009

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| T001 — manifiesto fuente/mapeo/baseline006 | Developer | Cotejo técnico reportado; artefacto final pendiente de revisión Coordinator | Terminar manifest con SHA, 4 diferencias y fuente/casos baseline006; después T001 podrá cerrarse |
| T004 — preflight SQL y compatibilidad SET | Developer | PARTIAL; no migración; permisos de objeto y agregados informados, falta prueba de opciones SET/escritores e inventario con acceso limitado | Documentar pruebas reproducibles y alternativa o bloqueo concreto; mantenerlo sin PASS hasta comprobar compatibilidad del escritor |
| T002 — referencia visual | Developer auxiliar | EN_CURSO en paralelo; sin entrega todavía | Completar mediciones/evidencia de ambos tamaños, foco y fuente para los cinco marcos y dos confirmaciones |
| T003 — identidades sintéticas | PO (Vladimir) | Esperando respuesta a la aclaración; Developer no halló dos alias acreditados | Identificar/provisionar fuera del chat A-CHAT (acceso vigente al CHAT) y A-SIN-CHAT (autenticado sin CHAT), sin roles nuevos |
| T011 y demás consumidores | Developer | NO INICIAR antes de T002/T003 y gate formal READY_FOR_DEV | Continuar solo tareas proveedoras independientes; después Coordinator libera ramas según evidencia |
| Entrada y casos de QA WEB | PO (Vladimir) | BLOCKED: evidencia Tester confirma iab no disponible; candidata también inexistente | Proveer @Browser aislado cuando vaya a iniciar QA; no usar perfil personal |
| T032/AC-007-01..24 | Tester | NO INICIADO; evidencia de canal/preflight lista, pero no candidata exacta/acuse IN_QA | Validar entrada propia y ejecutar la matriz completa una vez se habiliten todos los prerrequisitos |
| Commit/push/cierre | PO | NO AUTORIZADOS | No realizar sin instrucción explícita posterior |


## Evento SDD-007-010 — T002 documenta límite de navegador aislado

Developer auxiliar intentó una instancia Edge propia con perfil/puerto temporal; el
host rechazó el inicio antes de abrirla. @Browser/iab no está disponible; los
perfiles Chrome/Edge existentes no se tocaron. La evidencia estática T002 se
actualizó y la versión previa fue preservada. SHA-256 vigente:
6050D76F54504687653923A0C7A73E2FD72D00F1DE71F2FA5F4849E8425ED270. No hay
capturas renderizadas/computed, por lo que T002 es PARTIAL/BLOCKED y no PASS.

## Tabla vigente — SDD-007-010

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| T001 — manifest fuente/mapeo/baseline006 | Developer | Cotejo técnico completo reportado; manifiesto final pendiente para revisión | Entregar el archivo verificable con SHA, diferencias Auth, mapeo y baseline/casos006 |
| T004 — SQL preflight/SET | Developer | PARTIAL; falta confirmar opciones SET y compatibilidad de todos los escritores; sin DDL/DML | Concluir verificación reproducible o registrar bloqueo mínimo; no inferir autorización técnica |
| T002 — baseline visual ejecutable | Developer | PARTIAL/BLOCKED; fuentes y geometría estáticas registradas, navegador aislado rechazado/no disponible | Completar capturas 1440×900/390×844, foco, styles computed e Inter efectiva cuando exista navegador controlable |
| T003 — dos identidades sintéticas | PO (Vladimir) | Falta respuesta/provisión; no hay aliases acreditados en SECRET | Identificar/provisionar fuera del chat A-CHAT y A-SIN-CHAT con acceso de chat según reglas actuales, sin roles nuevos |
| T011/T012 y B002 | Developer | No iniciado; dependen de B001, y B003 además de T002/T003 | No despachar consumidores hasta que sus gates se acrediten |
| T032 y 24 casos QA | Tester | Bloqueado; candidata, IN_QA y @Browser aislado inexistentes. Evidencia de preparación guardada con SHA 57F044A…B99C19 | Reanudar después de candidata y canal @Browser; Tester usará siempre @Browser en pruebas WEB |
| Cierre, commit/push | PO | No autorizados | No ejecutar sin orden posterior |


## Evento SDD-007-011 — T001 cerrada; T003/T004/T002 no listos

- **T001 COMPLETADA:** Developer entregó DEV-source-manifest.md y DEV_REPORT.md; hash DEV_REPORT 8D4C1BDC30E568C56555BFD5A3BCB79F631808671F31C59349E984B3C1E34294. El paquete separado Mac tiene SHA 142AD21BA37ECD853401E4E13C32B73AAE921E72374DF405BD40DC16FA1845EF; 126 archivos: 122 iguales/4 diferencias Auth preservadas. T001 marcado [x] tras verificar entrega. Sin sincronizar API_dev.
- **T003 BLOCKED:** identidades A-CHAT/A-SIN-CHAT no acreditadas; no se usó la única credencial disponible. PO pidió explicación, ya recibida en chat; queda pendiente provisión/identificación por canal privado.
- **T004 PARTIAL:** lectura SQL actual confirma principal/permisos de objeto, FK/agregados y cero objetos007. ARITHABORT/QUOTED_IDENTIFIER observados y no se acredita el inventario completo de escritores por restricción DMV; sin DDL/DML. T004 no se marca completo.
- **T002 PARTIAL:** evidencia estática vigente SHA 6050D76F54504687653923A0C7A73E2FD72D00F1DE71F2FA5F4849E8425ED270; sin capturas/computed por ausencia de navegador aislado y rechazo del host al lanzamiento de Edge propio.
- El HMS permanece DRAFT; B001 no supera sus gates.

## Tabla vigente — SDD-007-011

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| T004 — preflight SQL/SET de escritores | Developer | PARTIAL; lectura sin migración, no se acreditó configuración SET del escritor ni inventario completo de escrituras | Completar revisión de fuentes/SP accesibles; demostrar compatibilidad del escritor propuesto o dejar condición mínima verificable para migration gate |
| T002 — baseline visual ejecutable | Developer | PARTIAL/BLOCKED; fuentes y geometría estáticas guardadas; falta render/computed/Inter/foco | Reanudar con navegador aislado controlable para las dos dimensiones y estados pedidos |
| T003 — identidades sintéticas | PO (Vladimir) | BLOCKED; el paquete no autoriza crear roles nuevos y no hay aliases sintéticos existentes acreditados | Provisionar/identificar por canal privado A-CHAT (con acceso actual al CHAT) y A-SIN-CHAT (sin CHAT); enviar solo alias/custodio, nunca credenciales aquí |
| Liberación formal B001/READY_FOR_DEV | Coordinator | NO LISTO; T002/T003/T004 incompletos | Conciliar entregas y gates; entonces liberar solo bloques con dependencias cumplidas |
| T011/T012 y B002 | Developer | En espera de gates/dependencias, sin consumidor iniciado | Continuar después de liberación; no adelantar escrituras |
| T032/AC-007-01..24 | Tester | NO INICIADO; candidato no existe y @Browser aislado falta | Ejecutar al recibir candidata exacta y handoff IN_QA; @Browser obligatorio en todas las pruebas WEB |
| Commit/push/cierre | PO | NO AUTORIZADOS | Sin instrucción explícita posterior |


## Evento SDD-007-013 — instrucciones de QA aplicadas, T003 localizado

La búsqueda autorizada de Developer encontró una vez cada encabezado exacto
A-CHAT y A-SIN-CHAT en SECRET; no hay valores secretos en la evidencia. Solo se
acreditó existencia/vinculación, no autenticación ni permiso efectivo todavía.
Google normal es la ruta observada. Developer espera el intento/acuse de Tester
en @Browser; no iniciará login por password ni fallback. La instrucción
PO-007-DEV-012 autoriza fallback solo tras bloqueo de Google acreditado.

El PO confirmó conservar el acuerdo visual anterior: verde dentro del marco.
T002 source estático permite el código UI aislado; sus capturas/computed/foco
siguen PARTIAL como gate de aceptación visual.

## Tabla vigente — SDD-007-013

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| T004 — análisis de escritores/SET | Developer | PARTIAL; evidence actualizada; SqlClient no fija SET completo, fixture68 inserta/actualiza sin SET completo; escritores externos/DMV no acreditados | Cerrar revisión solo lectura o declarar bloqueo mínimo sin migrar |
| T003 — validar identidades QA | Tester | Encabezados exactos ubicados por Developer; autenticación/permiso real pendiente y @Browser no disponible | Intentar login Google normal desde @Browser cuando se habilite; si Google lo bloquea, acreditar el bloqueo antes de fallback |
| T011/T013 — UI tests/comando | Developer | Desbloqueadas con mocks por resolución Coordinator; pendiente despacho | Preparar pruebas aisladas para borrador/teclado/cero HTTP y comando |
| T012 — marco de cinco cajas | Developer | Desbloqueada por clases/imagen fuente; solo Compañías ejecuta acción; no requiere A-CHAT en código local | Integrar «+» verde dentro del marco conservando colores/estilo Usuarios; no añadir botón independiente |
| T002/T014 visual render | Developer | PARTIAL/BLOCKED: no hay browser aislado controlable | Capturas/computed/foco/Inter al obtener canal local aislado; no declarar PASS |
| T032/24 AC QA | Tester | NO INICIADO; candidata y @Browser faltan | Ejecutar mediante @Browser tras entrega y acuse IN_QA; fallback solo según autorización condicional |

## Evento SDD-007-014 — despacho parcial de UI independiente

Con base en el workflow por bloques, la dependencia de T003 se limita a los
recorridos reales de autenticación API/QA. T011/T012/T013 son código y pruebas
locales de interfaz; pueden usar dobles únicamente en el harness, sin identidad
falsa en producto. El screenshot PO y las clases/tokens/utilidades exactos T002
están acreditados estáticamente. Se despacha B003 de forma parcial para estas
tareas; el HMS global permanece DRAFT por los gates T002 visual/T003/T004 y el
bloque servidor no inicia. La comparación renderizada/foco/Inter sigue bloqueada
y no podrá declararse aceptada por pruebas unitarias.

Visual vigente por decisión aclaratoria del PO: «+» verde dentro del marco
Usuarios; no Primary azul y no botón independiente. Dispositivos queda sin cambio.
No se cambia alcance funcional ni se crea rol/permisos.

## Tabla vigente — SDD-007-014

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| T011 — pruebas unitarias UI | Developer | DESPACHADA en paralelo; puede usar mocks solo en harness y no requiere login real | Cubrir comando exacto, borrador, teclado, cero HTTP/escrituras y otras entidades sin acción |
| T012 — cajas e iconos | Developer auxiliar | DESPACHADA; fuentes exactas estáticas aceptadas para implementación; verificación visual final sigue bloqueada | Homologar cinco marcos verde Usuarios, «+» debajo dentro; solo Compañías acción; sin botón independiente |
| T013 — insertar comando y microcopias | Developer | DESPACHADA en paralelo sobre página/composer; no tocar referencias ni enviar | Preparar comando exacto, avisar y conservar borrador, foco, cero HTTP; añadir los dos textos aprobados |
| T004 — SQL/SET | Developer | PARTIAL; escritor7 puede fijar SET dentro de SP, pero fixture de prueba y escritores externos no están acreditados | Completar análisis y condiciones antes de ejecutar T005/T006 o migrar |
| T003 — identidades | Developer/Tester | Encabezados exactos encontrados; autenticación/permiso efectivo no comprobados porque @Browser/iab falta | Cuando se habilite @Browser, Tester intenta login Google normal; fallback no se prueba/habilita antes de un bloqueo Google acreditado |
| T002/T014 — visual | Developer | PARTIAL/BLOCKED; no hay captura render/computed, foco ni Inter | Reanudar con navegador aislado/controlable; conservar baseline |
| QA 24 casos | Tester | NO INICIADO; candidata y @Browser aislado faltan | Preparar IN_QA tras entrega exacta; todos los casos WEB en @Browser |
| Commit/push/cierre | PO | NO AUTORIZADOS | Sin mandato posterior explícito |


## Evento SDD-007-015 — transición formal y liberación acotada

- **Fecha/zona:** 2026-12-07T17:08:28-06:00, America/Mexico_City. **Estado anterior/nuevo:** DRAFT → READY_FOR_DEV.
- **Alcance liberado:** T005 como scaffold/pruebas en LocalDB efímera con test doubles y sin conexión a MarVirtualDb_Dev; B003 T011/T012/T013 y preparación de T014 local/harness con mocks, usando la captura PO y las clases/utilidades exactas de T002.
- **Prerrequisitos acreditados:** paquete PO-007-DEV-011/012 aprobado; no quedan decisiones funcionales del alcance liberado abiertas; fuente original y diseño aprobado por el PO documentados. T001 completada con mapeo/baseline. T002 tiene fuentes/geometría estáticas; su render/computed/foco sigue PARTIAL.
- **No liberado:** T006–T010, T007 integración de API, cualquier conexión/escritura/migración en MarVirtualDb_Dev, B004 integración y B005 QA. T003 encontró los dos encabezados exactos, pero autenticación/permiso efectivo Google no probados; T004 PARTIAL por SET de escritores/índice no demostrado.
- **Seguridad de login:** no activar fallback hasta que Tester intente Google en @Browser y documente bloqueo real. El canal @Browser/iab continúa no disponible; no usar perfil personal.
- **Evidencia:** DEV-source-manifest.md; DEV-fixture-manifest.md; DEV-sql-preflight.md; T002-visual-baseline.md; TESTER-browser-preflight-20261207.md. Sin cambios de producto aún entregados. El alcance acotado no acredita tarea terminada ni QA.

## Tabla vigente — SDD-007-015

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| T005 — scaffold de pruebas aisladas | Developer | DESPACHADA; LocalDB/test doubles únicamente; no datos DEV | Preparar casos de esquema/unicidad/estado/rollback y dejar dependencias SQL final explícitas |
| T011/T013 — UI comando | Developer | DESPACHADAS; archivos de página/spec separados, mocks solo en test | Implementar pruebas y comportamiento de preparación sin envío/borrado silencioso |
| T012 — homologación de marcos | Developer auxiliar | DESPACHADA con clases/colores estáticos aprobados | Cambiar cinco marcos según Usuarios; acción solo en Compañías; no CSS recreado |
| T014 — runner visual | Developer | Solo preparación autorizada; ejecución visual/computed sigue BLOCKED por browser aislado | Preparar runner si se puede; sin declarar captura/AC pass |
| T003 — autenticar cuentas DEV | Tester | Alias localizados; login normal y permiso efectivo aún pendientes; requiere @Browser | Intentar Google normal después de habilitación; fallback solo si Google bloquea |
| T004 — SET/índice/escritores | Developer | PARTIAL; sin migración | Cerrar prueba aislada autorizada y límites de writers externos antes de T010 |
| T032..038 y 24 AC | Tester | NO_INICIADO; candidata y @Browser faltan | Ejecutar por matriz tras candidato y acuse IN_QA |
| Commit/push/cierre | PO | No autorizados | No hacer sin orden explícita posterior |


## Evento SDD-007-016 — primer cambio técnico B003

- Estado: READY_FOR_DEV → IN_DEVELOPMENT; alcance acotado T005 aislada y B003. La transición no habilita tareas SQL/API no liberadas ni QA.
- T012 COMPLETADA: evidencia propia Developer en DEV_REPORT.md, sección T012; snapshot DEV_REPORT-v004; hash del reporte B7555DF037C0A43476280F16CF811619187D01463FD65C5FC6ED2105646D765E.
- T012 editó los cinco marcos a token verde y glifo plus interior; solo Compañías tiene acción accesible integrada, sin botón separado. Dispositivos y referencias sin cambio.
- Build Angular: PASS dos veces (3.878s y 2.663s). Warnings de budgets: 9.50 kB inicial sobre 500 kB; 1.54 kB SCSS sobre 4 kB. No se afirma que fueran preexistentes sin comparación.
- No hubo prueba de componente ni QA. T002 visual sigue PARTIAL/BLOCKED; build no verifica render, foco, teclado o flujo de chat.

## Tabla vigente — SDD-007-016

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| T005 — pruebas aisladas de proveedor | Developer | EN_CURSO; LocalDB/Test doubles; no MarVirtualDb_Dev | Preparar casos de modelo/migración/unicidad/rollback y no declarar pruebas finales antes de T006 |
| T011/T013 — comando e interacción UI | Developer | EN_CURSO; gate formal IN_DEVELOPMENT cumplido | Añadir pruebas y conectar Output sin enviar/borrar borrador, foco y cero HTTP |
| T012 — marcos verdes | Coordinator | COMPLETADA: ver DEV_REPORT; build PASS; sin visual/QA | Conservar evidencia y no declararla visualmente aceptada hasta capturas/computed |
| T002/T014 — comparación visual | Developer | PARTIAL/BLOCKED; sin @Browser/Edge aislado disponible | Capturar ambos tamaños y estados/fuente/foco en canal aislado; mantener QA Tester siempre @Browser |
| T003 — autenticación de cuentas QA | Tester | Dos encabezados localizados; autenticación Google y permiso real pendientes | Intentar Google normal solo en @Browser aislado; no fallback sin bloqueo Google documentado |
| T004 y tareas T006–T010 | Developer | T004 PARTIAL; SET/indexabilidad y writers externos no acreditados | Mantener sin DDL/DML DEV hasta cerrar gate; continuar preparación aislada que no dependa |
| T032..038 / AC-007-01..24 | Tester | NO_INICIADO; candidato exacto y @Browser faltan | Ejecutar tras handoff IN_QA; no sustituir @Browser |
| Commit/push/cierre | PO | NO_AUTORIZADOS | No ejecutar sin orden explícita posterior |

## Evento SDD-007-017 — conciliación de entregas y despacho T014

- **Fecha/zona:** 2026-12-07, America/Mexico_City. Se conservaron los reportes y evidencias originales de Developer/Tester; no se modificaron sus archivos.
- **T005:** PARTIAL. DEV-007-005, reporte SHA `A4951F6A904C3C48103D71448E37FF61A04D9D1E1B00D5ADF34F7ECB912F5F62`, evidencia `evidence/DEV-T005-localdb-preparation.md` SHA `7940DCAF9D505FB1B74A716193B29974390C98937B38076FEDC68F83B9928B22`. Diez sondas técnicas PASS; siete escenarios finales bloqueados por T006/fixture. R1 SQL1934 se conserva; el RPC requiere opciones SET compatibles antes de invocarse. Dos LocalDB propias eliminadas. No hubo DDL/DML en MarVirtualDb_Dev ni cambio de API de producto.
- **T013:** completada según DEV-007-004; suite unitaria Angular 24/24 PASS después de Q-004. Incluye comando preparado sin envío, borrador/aviso, repetición, foco, ausencia de llamadas y textos. T011 permanece PARTIAL por activación nativa Enter/Espacio no acreditada fuera de JSDOM. SHA final de Developer para DEV_REPORT antes de la adenda T005: `EAFE571F548247A61132EF33DA8838ED4872E46B49C9568E41B197A9748C320C`.
- **T003:** BLOCKED, no PASS. Tester usó @Browser/iab en Google normal; solo se ofreció sesión personal y no se utilizó. A-CHAT/A-SIN-CHAT ya están localizadas por encabezados autorizados, pero falta autenticación segura de ambas y verificar el permiso efectivo del CHAT. No se usó fallback temporal, porque no se acreditó bloqueo de Google. Evidencia Tester SHA `CD5C4CE3CB1887377598D89A08741E41618FB2147869F61D8EA848F8A0292235`.
- **T014:** Coordinator asignó preparación del runner aislado, mocks y cobertura de UI en 1440×900 y 390×844. No incluye API, SQL, SECRET, QA Tester ni afirmar T002 visual/AC PASS sin evidencia.
- **Conteo:** `tasks.md` conserva 39 IDs; 3 completadas (T001/T012/T013), restantes sin marcar; 24 AC, 0 QA funcionales. Los 24/24 son solo pruebas unitarias Developer, no los 24 casos QA.
- **Autorización/límites:** PO-007-DEV-011/012 vigente; B003/T005 aislado sigue siendo el único alcance activo. B002 integrado, migración/escritura en MarVirtualDb_Dev, B004/B005, commit/push y cierre no autorizados por el cambio vigente. No se modificaron secretos ni credenciales.

## Tabla vigente de seguimiento — SDD-007-017

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| T014 — preparar runner UI aislado | Developer | EN CURSO, dentro de B003; mocks solamente; sin API/SQL/cuentas reales; asignación acusada | Preparar AC01/03/04 y AC05-UI para 1440×900 y 390×844; conservar SPEC006; entregar evidencia y tabla propia |
| T003 — autenticar A-CHAT y A-SIN-CHAT | PO (Vladimir) | Tester verificó el login normal en @Browser/iab, pero solo apareció la sesión personal; no se usó. Las cuentas exactas están localizadas; permisos efectivos no comprobados; sin bloqueo de Google que permita activar fallback | Intervenir en @Browser e iniciar sesión personalmente con las identidades QA desde el canal privado autorizado, sin compartir credenciales en chat; avisar a Tester para verificar autenticación y permiso efectivo |
| T011 — activación de teclado | Tester | PARTIAL: pruebas de unidad cubren evento, pero JSDOM no demuestra Enter/Espacio nativos; requiere sesión QA válida o ruta aislada aprobada | Verificar Enter/Espacio y foco visible desde @Browser; no usar la sesión personal ni declarar PASS visual |
| T002 — baseline visual renderizado | Developer | PARTIAL: fuente/clases y geometría estática; falta render/computed/foco/Inter en ambos tamaños | Completar la evidencia renderizada dentro de canal aislado tras tener acceso; no sustituir originales PreClinic |
| T005 — pruebas de proveedor aisladas | Coordinator | PARTIAL; 10 sondas técnicas PASS, 7 escenarios finales BLOCKED hasta T006 y fixture; SQL1934 histórico preservado | Mantener el resultado parcial; no habilitar consumidor ni migración; continuar cuando procedan los gates T003/T004/T006 |
| T004 — permiso/SET/escritores SQL | Developer | PARTIAL: preflight y sonda real acotan las opciones; otros escritores/contrato final e indexabilidad no acreditados | Completar el análisis solo lectura y acreditar la ruta de inicialización antes del RPC; sin SQL DEV ni elevación |
| QA 24 casos y regresión SPEC006 | Tester | NO INICIADO; no hay candidata exacta ni acuse IN_QA; WEB siempre mediante @Browser | Mantener los 24 AC; empezar por T032 cuando B004 entregue candidato, reset y handoff verificable |
| Commit/push/cierre | PO (Vladimir) | NO AUTORIZADOS; estado y autorización independientes | No ejecutar sin instrucción explícita posterior |

## Evento SDD-007-018 — preparación T014 y continuación de T004

- **Fecha/zona:** 2026-12-07, America/Mexico_City. Coordinación posterior a la entrega DEV-007-006; se conservaron reportes previos y no se editaron artefactos SDD de decisión.
- **T014:** PARTIAL. Runner [spec007-company-registration.mjs](../../MarVirtualWeb/scripts/spec007-company-registration.mjs), SHA `C8316E177C28E967D40E37B4BF6CC75FB9D9970F17ECFE869D38937820306EA8`; evidencia [T014-runner-preparation.md](evidence/DEV-ui/T014-runner-preparation.md), SHA `8A0FB58B2AD5EE6BCDD6FE4FDA6E88BF19E7A314C9F52D89F66CBAB0361A85BB`; reporte DEV-007-006 SHA `72560C055012969083600821145812E64D7BF5A3BC3D44ED0D4E92D9CB227D95`. Sintaxis/build y servidor estático HTTP/CSP acreditados por Developer; navegador no ejecutado. No hay T002 visual, AC01/03/04/05-UI ni QA Tester PASS. API/SQL/SECRET no usados; helpers activos 0. Dos carpetas build previas se conservaron luego de rechazo de revisión automática a su limpieza; no se reintentó.
- **T004:** Coordinator asignó su continuación a Developer con límites explícitos: solo lectura sobre escritores, SET e indexabilidad; documentar inicialización previa al RPC; sin conexión/escritura DEV, elevación ni migración. Estado EN CURSO hasta reporte y evidencia.
- **Autorización vigente:** PO-007-DEV-011 para implementación y destinos expresos del paquete; PO-017/018/019 para acceso QA normal ELFARO DEV en el IAB de este chat. Nuevo mandato PO: continuar y terminar desarrollo. Sin producción, commit/push ni cierre formal; no se levantan gates de migración/QA por inferencia.

## Tabla vigente de seguimiento — SDD-007-018

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| T004 — revisar escritores, SET e indexabilidad | Developer | EN CURSO, solo lectura; sin conexión ni escritura SQL DEV, sin elevación ni migración | Documentar la ruta de inicialización previa al RPC y cerrar el alcance comprobable con evidencia saneada y tabla propia |
| T014 — completar runner/UI | Developer | PARTIAL; sintaxis/build/servidor estático pasan; el navegador no se ejecutó y T002 visual está pendiente | Tras T004, ejecutar solo cuando haya baseline/canal aislado; acreditar medidas/estados y mantener AC/QA separados |
| T003 — autenticar A-CHAT/A-SIN-CHAT | PO (Vladimir) | Cuenta personal fue la única sugerida por Google; Tester no la usó; permiso efectivo QA sigue desconocido | Iniciar sesión manualmente con las cuentas sintéticas en el canal privado y avisar a Tester; no compartir credenciales aquí |
| T011 — teclado y foco | Tester | PARTIAL; activación nativa no acreditada; espera canal QA utilizable | Verificar Enter/Espacio/foco en @Browser tras habilitar identidad QA, sin sesión personal |
| T005 — escenarios aislados finales | Coordinator | PARTIAL; 10 sondas PASS, 7 escenarios finales bloqueados por T006/fixture y gates T003/T004 | Mantener bloqueados los casos dependientes; no extrapolar sondas a SQL final |
| QA 24 casos y regresión SPEC006 | Tester | NO INICIADO; no existe candidata ni handoff IN_QA; WEB siempre en @Browser | Empezar con T032 después de B004, candidato/fixture y acuse verificables |
| Commit/push/cierre | PO (Vladimir) | NO AUTORIZADOS | No ejecutar sin instrucción expresa posterior |

## Evento SDD-007-019 — login QA manual reportado y verificación T003

- **Fecha/zona:** 2026-12-07T17:46:44-06:00, America/Mexico_City.
- **Reporte PO:** el PO indicó haber iniciado sesión personalmente en @Browser con A-CHAT y A-SIN-CHAT y pidió retirar de la lista la intervención manual. Se elimina esa acción pendiente del PO de la tabla vigente; el reporte del PO no se registra como validación independiente de autenticación ni de autorización.
- **Handoff:** Coordinator reasignó T003 a Tester para comprobar ambas identidades y el permiso efectivo del CHAT desde @Browser. Solo lectura, sin altas, sin credenciales/tokens en evidencia y sin sesión personal. Tester avisará si necesita que el PO cambie manualmente la sesión.
- **Límites:** no se activó login temporal; no hay bloqueo Google acreditado. T004 continúa su análisis solo lectura sin conexión/escritura SQL DEV, sin elevar permisos ni migración.

## Tabla vigente de seguimiento — SDD-007-019

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| T004 — escritores, SET e indexabilidad | Developer | EN CURSO, solo lectura; sin SQL DEV, elevación o migración | Documentar inicialización previa al RPC y límites acreditados en DEV_REPORT/evidencia |
| T003 — autenticar cuentas QA y validar CHAT | Tester | El PO informa que dejó ambas sesiones iniciadas en @Browser; autenticación y permisos efectivos aún sin resultado independiente | Verificar cada cuenta/sesión por separado y dejar evidencia saneada, sin crear compañía ni exponer secreto |
| T014 — runner/UI | Developer | PARTIAL; runner preparado, pero navegador no ejecutado ni criterios visuales aceptados | Completar ejecución solo con baseline/canal aislado; separar evidencia de Developer y Tester |
| T011 — teclado/foco | Tester | PARTIAL; activación nativa no acreditada; depende de sesión QA usable | Comprobar Enter/Espacio y foco en @Browser tras T003 |
| T005 — escenarios SQL finales | Coordinator | PARTIAL; 10 sondas PASS, 7 escenarios bloqueados por T006/fixture/gates | No declarar PASS final ni liberar migración; mantener dependencias explícitas |
| QA 24 casos y regresión SPEC006 | Tester | NO INICIADO; no existe candidata ni handoff IN_QA | Comenzar desde T032 después de entrega B004 y handoff exacto |
| Commit/push/cierre | PO (Vladimir) | NO AUTORIZADOS | No ejecutar sin instrucción expresa posterior |

## Evento SDD-007-020 — Tester sin @Browser/iab

- **Fecha/zona:** 2026-12-07, America/Mexico_City.
- **Reporte PO:** informa que completó el inicio de sesión personalmente con las dos identidades QA y pide retirar esa intervención de la lista. La fila de login manual del PO permanece retirada; no se registra el resultado como validación de Tester.
- **Resultado Tester:** reintentó T003 y reporta que @Browser/iab no aparece en el inventario de este hilo; `createBrowserTab("iab", ...)` falla con `Browser is not available: iab`. Solo aparece Chrome personal y no fue utilizado. No pudo observar cuenta activa, autenticar ni verificar permiso CHAT. Evidencia propia `evidence/TESTER-auth-retry-20261207.md`, SHA `2E0C77A6B0F302D1A0FA2FC350810FBEBA798C701A63484B7F743315126ABD35`.
- **Handoff:** T003 queda en espera de que @Browser/iab aislado se adjunte al entorno de Tester. La solicitud no es volver a proporcionar credenciales ni repetir el login; una vez disponible, Tester comprobará A-CHAT y A-SIN-CHAT por separado.
- **T004:** continúa Developer en modo solo lectura con límites previos; su resultado sigue pendiente.

## Tabla vigente de seguimiento — SDD-007-020

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| T004 — escritores, SET e indexabilidad | Developer | EN CURSO, solo lectura; sin SQL DEV, elevación ni migración | Entregar análisis de escritores e inicialización previa al RPC con evidencia saneada |
| Adjuntar @Browser/iab al entorno Tester | PO (Vladimir) | Tester no ve el navegador aislado en su inventario; no usó Chrome personal | Adjuntar @Browser/iab de este hilo al entorno de Tester; el login manual ya fue reportado, no repetirlo ni compartir credenciales |
| T003 — validar A-CHAT/A-SIN-CHAT | Tester | BLOCKED hasta disponer de @Browser/iab; autenticación/permiso siguen sin verificarse | En cuanto aparezca, verificar las dos identidades y permiso efectivo CHAT en @Browser; solo lectura, sin altas |
| T014 — runner/UI | Developer | PARTIAL; runner preparado, navegador no ejecutado y visual no aceptada | Completar observación en navegador aislado cuando baseline/canal estén disponibles; no atribuir QA a Developer |
| T011 — teclado/foco | Tester | PARTIAL; activación nativa no acreditada, requiere @Browser e identidad QA | Comprobar Enter/Espacio y foco tras resolver T003 |
| T005 — escenarios SQL finales | Coordinator | PARTIAL; 10 sondas PASS y 7 finales bloqueados por T006/fixture/gates | No extrapolar sondas a SQL final ni habilitar migración |
| QA 24 casos / SPEC006 | Tester | NO INICIADO; no candidata ni handoff IN_QA | Empezar al concluir B004, candidato y preparación verificables |

## Evento SDD-007-021 — análisis T004 entregado, T003 sin navegador para Tester

- **Fecha/zona:** 2026-12-07T17:49:39-06:00, America/Mexico_City.
- **T004:** el análisis estático pedido a Developer terminó como **PARTIAL**; no se marca completa ni se libera migración. DEV-007-007 conserva el resultado en `DEV_REPORT.md`, SHA `27C97A4755F9332B85DBEB7170BDC5C803D85CFE77E6CA7084B018078C110293`; `evidence/DEV-sql-preflight.md` SHA `9F768EA6B2F3E6BC20CD2A4F943AED96206EE26466505642B3C1CF6B148AB941`; inventario JSON SHA `C36A1852758D9DBCE50DD6E5830F84DF155EA0CAD9F8DD4945CCC805685F78BD`. Snapshots Developer DEV_REPORT-v010 y DEV-sql-preflight-v003 preservados.
- **Hallazgos:** ruta recomendada `OpenAsync → 7 SET + SESSIONPROPERTY → cerrar reader → RPC en la misma conexión`; repetición tras apertura/reconexión y aborto antes del RPC ante error/NULL/discrepancia. Sustentada en sonda LocalDB T005 previa, no ejecutada de nuevo ni implementada. Se hallaron tres escritores de pruebas históricos en scripts RAG-MarVirtual sin las siete opciones explícitas, además del fixture006. No se presumen activos. Índices/columnas sonda acreditan determinismo e indexabilidad local; objetos T006/T007 finales y consumidores externos no están acreditados. No hubo conexión SQL, SECRET, DDL/DML ni cambios API.
- **T003:** Tester reintentó tras el informe del PO, pero el inventario de su entorno no muestra @Browser/iab; solo Chrome personal, que no usó. No pudo ver qué cuenta está activa ni verificar autorización. Evidencia `evidence/TESTER-auth-retry-20261207.md`, SHA `2E0C77A6B0F302D1A0FA2FC350810FBEBA798C701A63484B7F743315126ABD35`. La acción de login manual del PO sigue retirada; el nuevo requisito es adjuntar @Browser/iab al entorno de Tester, sin repetir ni compartir credenciales.
- **T014:** permanece PARTIAL según DEV-007-006; el runner está preparado y el browser no se ejecutó. Su preparación no equivale a T002 visual ni QA Tester.

## Tabla vigente de seguimiento — SDD-007-021

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Adjuntar @Browser/iab al entorno del Tester | PO (Vladimir) | Tester no ve el navegador aislado en su inventario; el PO reportó que ya inició sesión con ambas cuentas | Adjuntar el browser ya autenticado, con A-CHAT activa; no repetir login ni enviar credenciales en el chat |
| T003 — verificar autenticación y permiso efectivo | Tester | BLOCKED hasta que @Browser/iab sea visible en su entorno | Verificar A-CHAT y A-SIN-CHAT por separado, solo lectura y sin dar de alta compañías |
| T014 — ejecutar el runner UI | Developer | PARTIAL; runner y servidor estático preparados, navegador sin ejecutar | Cuando el browser esté disponible, observar ambos tamaños y estados; registrar evidencia técnica y límites, sin sustituir QA |
| T004 — conservar la brecha de evidencia | Coordinator | PARTIAL; scripts históricos/externos sin acuse de uso/compatibilidad; objetos finales no existen | Mantener bloqueado T010; registrar qué evidencia debe aportar el responsable de cada invocador, sin elevar permisos ni acceder a SQL DEV |
| T011 — teclado/foco | Tester | PARTIAL; falta activación nativa en @Browser | Verificar Enter/Espacio y foco cuando tenga el browser y sesión QA accesibles |
| T006/T007 — proveedor SQL/API | Developer | NO INICIADAS; bloque B002 no liberado, faltan T003/T004 y candidato autorizado | Esperar gate formal de Coordinator; no implementar ni migrar en este alcance |
| QA de 24 casos / SPEC006 | Tester | NO INICIADO; candidata no disponible; 0/24 QA; además falta @Browser/iab | Iniciar después de B004, preparación y acuse IN_QA; ejecutar web solo en @Browser |
| Commit/push/cierre | PO (Vladimir) | NO AUTORIZADOS | No ejecutar sin instrucción expresa posterior |

## Evento SDD-007-022 — evidencia concreta por invocador para T004

- **Fecha/zona:** 2026-12-07T19:36:19-06:00, America/Mexico_City. Se ejecuta la fila T004 de SDD-007-021 dentro del rol Coordinator; no se accede a SQL DEV ni se elevan permisos.
- **Brecha documentada:** T004 permanece PARTIAL. La inspección de Developer identificó cuatro rutas directas de prueba: `Chat68.SharedDev.sql` (fixture006 INSERT/UPDATE), `900_SPEC005_IntegrationHarness.sql` (INSERT), `902_SPEC005_PresentationSeed.sql` (INSERT) y `902_SPEC005_PresentationReset.sql` (DELETE). No hay acuse de vigencia/ejecución por sus responsables. Consumidores externos, SQL dinámico, objetos desplegados y el proveedor final T006/T007 no están acreditados.
- **Evidencia exigida por cada propietario/invocador:**
  1. **Identidad y vigencia:** responsable técnico/componente; ruta y SHA de fuente o binario; estado explícito `ACTIVO`, `RETIRADO` o `NO DESPLEGADO`; ambiente donde corre, forma de invocación (job, API, harness, script/manual) y última versión/ejecución pertinente. Si el propietario no administra el origen, identificar el custodio que puede certificarlo. No enviar credenciales ni datos personales.
  2. **Ruta de conexión:** señalar si hace DML directo sobre `GeneralCompanies` o invoca un SP; adjuntar la porción de código/configuración saneada que abre la conexión e inicializa opciones antes del primer DML/RPC. Para el escritor API, la inicialización y RPC deben ocurrir en la misma conexión lógica, repetirse en cada apertura/reconexión y abortar antes de escribir si la consulta de estado falla o difiere.
  3. **Estado efectivo de sesión:** salida saneada de `SESSIONPROPERTY` en la misma conexión inmediatamente antes de la operación: `ANSI_NULLS=1`, `ANSI_PADDING=1`, `ANSI_WARNINGS=1`, `ARITHABORT=1`, `CONCAT_NULL_YIELDS_NULL=1`, `QUOTED_IDENTIFIER=1`, `NUMERIC_ROUNDABORT=0`. Adjuntar herramienta/versión y correlación no sensible entre inicialización y llamada; no basta una conexión distinta ni configuración global/documentación del cliente.
  4. **Compatibilidad comprobada:** resultado reproducible en una base aislada/disposable que contenga los objetos T006 aprobados, usando la versión exacta declarada; incluir caso pertinente INSERT/UPDATE/DELETE o RPC, conflicto canónico Code/Name e invariantes antes/después. Informar comando/resultado/limpieza, errores SQL y rollback; sin apuntar a MarVirtualDb_Dev ni usar datos reales. Para rutas retiradas/no desplegadas, la atestación del custodio más el SHA/ausencia en los destinos declarados debe permitir excluirlas del inventario activo.
  5. **Lector que depende de índices:** si una ruta solo consulta, acreditarlo con fuente/SHA y operación de lectura, opciones de sesión efectivas y plan/metadata contra los índices finales cuando existan; no solicitar DML a un lector.
- **Aplicación por ruta:** cada propietario reporta su propio script/invocador; el equipo que mantiene `Chat68.SharedDev.sql` declara su vigencia y opciones del fixture; cada mantenedor de los scripts SPEC005 declara si sus semillas/limpieza se ejecutan hoy y bajo qué conexión. Los responsables de sistemas externos presentan el mismo inventario de escritores SP/directos, incluidos SQL dinámico y jobs; Coordinator no contactó sistemas o personas externas desde esta instrucción.
- **Límites:** la sonda T005 previa solo acredita las columnas/índices y ruta SET de una base LocalDB propia, no estos invocadores ni objetos finales. Se conserva el SQL1934 histórico y la necesidad de preinicializar conexión antes del RPC. Ninguna respuesta de compatibilidad habilita por sí sola migración.
- **Bloqueo:** T010 continúa **BLOCKED**; requiere además T003/T004 completadas, T006/T007/T009, autorización/gate de bloque, preflight de migración y pruebas de reversión. No se ejecutó T010.

## Tabla vigente de seguimiento — SDD-007-022

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Canalizar el checklist T004 a los responsables de invocadores | PO (Vladimir) | La evidencia requerida quedó documentada; los propietarios/vigencia de scripts y sistemas externos aún no están acreditados | Compartir el checklist de este evento con custodios pertinentes y devolver atestaciones saneadas o estado RETIRADO/NO DESPLEGADO; no compartir secretos |
| Conciliar respuestas de invocadores | Coordinator | T004 PARTIAL hasta recibir evidencia por cada ruta relevante | Comparar SHA/estado/ruta SET/sesión/prueba aislada y actualizar HMS sin inferir compatibilidad |
| T010 — migración SQL DEV | Developer | BLOCKED; aún faltan dependencias T003/T004/T006/T007/T009 y el gate de migración | No conectar ni ejecutar DDL/DML hasta cumplir gates y autorización de destino |
| T003 — verificar identidades QA | Tester | BLOCKED: @Browser/iab no visible en entorno Tester | Esperar que @Browser aislado esté adjunto; verificar cuentas por separado, solo lectura |
| T014 — observación UI visual | Developer | PARTIAL; runner listo, browser/visual no ejecutados | Reanudar en @Browser cuando esté disponible; registrar evidencia técnica propia |
| T011 — teclado/foco | Tester | PARTIAL; browser/teclado no ejecutados | Verificar Enter/Espacio y foco en @Browser cuando esté disponible; conservar dictamen independiente |

## Evento SDD-007-023 — reintento con @Navegador etiquetado y análisis de paralelo

- **Fecha/zona:** 2026-12-07T19:42:16-06:00, America/Mexico_City.
- **Solicitud PO:** usar el navegador etiquetado `plugin://browser@openai-bundled` con Tester y avanzar lo paralelizable. Se asignó a Tester solo la comprobación de inventario/acceso, sin login, cambios de cuenta ni pruebas funcionales.
- **Resultado Tester:** `cua.getState()` devolvió `browsers: []` y ninguna tab; apps tampoco incluye Chrome/Edge. Crear `iab` devuelve `Browser is not available: iab`. El tag no se expuso como navegador al agente. Evidencia `evidence/TESTER-browser-scope-retry-20261207.md`, SHA `939754B7BBCFD84453D987BF3EEE39A3FCBEB37DE028652FE41B536D654BDFAB`; no login/cambio de cuenta, no uso de Chrome personal.
- **Trabajo paralelo:** revisadas las 39 Tasks y sus dependencias del alcance liberado. No hay otra ejecución implementable en paralelo con Tester ahora: T001/T012/T013 completadas; T011/T014 requieren browser; T006/T007 esperan los gates T003/T004 y liberación B002; los escenarios finales de T005 dependen de T006/fixture; T004 requiere acuses externos/PO para cerrar compatibilidad. No se abre alcance nuevo ni se simula PASS.
- **Límites:** el tab accesible en la sesión del Coordinator no aparece en el entorno CUA del Tester. No se transfirió la sesión del PO ni se usó un perfil personal. La intervención manual de login del PO sigue retirada; el requisito pendiente es exponer el tab/instancia al agente Tester.

## Tabla vigente de seguimiento — SDD-007-023

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Exponer el @Navegador del chat al entorno Tester | PO (Vladimir) | El tag fue recibido, pero Tester obtuvo `browsers: []`; la sesión QA no es accesible desde su runtime | Habilitar/adjuntar el tab compartido de Faro a la sesión de Tester; no repetir login ni compartir credenciales |
| Verificar T003 A-CHAT/A-SIN-CHAT | Tester | BLOCKED hasta acceso del agente a @Browser/iab | Comprobar por separado identidad alias y permiso efectivo CHAT, solo lectura; no crear compañías |
| Completar T014 y T011 | Developer | PARTIAL; runner listo, falta observación de browser y teclado nativo | Retomar cuando el navegador esté accesible por la vía autorizada; conservar resultado DEV distinto de QA |
| Recibir evidencia de invocadores T004 | PO (Vladimir) | Checklist del HMS listo; acuses de vigencia/SET/pruebas aisladas faltan | Canalizar requisitos SDD-007-022 a sus custodios y devolver evidencias saneadas o atestación de retiro/no despliegue |
| T006/T007/T010 y QA restante | Coordinator | BLOQUEADAS por prerequisitos actuales; no existe candidata; 0/24 QA | No iniciar hasta resolver T003/T004 y el gate formal de B002/B004 |

## Evento SDD-007-024 — comprobación del tab @Browser de Faro DEV

- **Fecha/zona:** 2026-12-07T19:49:28-06:00, America/Mexico_City.
- **Solicitud PO:** confirmar que el @Browser integrado del chat permite ver/controlar la pestaña de Faro DEV y validar el encabezado exacto «Administración de accesos», sin enviar consultas ni modificar sesión.
- **Resultado Coordinator:** `cua.getState()` mostró navegador `iab` (id 2) y tab (id 1), URL `http://localhost:4200/administracion-accesos`; `cua.getTab("1", {browser:"2"})` expuso el encabezado «Administración de accesos». Se marcó el tab como entregable. No hubo clics, consultas, login, cambio de cuenta/sesión ni escritura.
- **Límite Tester:** el runtime del subagente Tester intentó enlazar `browser:"2"`/tab `"1"` y recibió `Browser is not available: 2` (antes, `browsers: []` y `Browser is not available: iab`). La etiqueta @Navegador tampoco comparte por sí sola el runtime del navegador. El Coordinator solo confirmó la visibilidad del tab en su propio runtime; no acredita qué identidad está activa ni permisos efectivos.
- **Estado T003:** continúa **BLOCKED**, limitado a acceso navegador del runtime Tester para la verificación separada de A-CHAT/A-SIN-CHAT y permiso efectivo. No se repite login, no se usa Chrome personal, no se solicita ni expone credencial, no se usa sesión personal y no se crean compañías.
- **Snapshot previo:** `snapshots/CURRENT_TASK-v031.md`, SHA-256 `3050E2D3C080AAC6429D647F7636C1B7F944969C0D2EE4F8FB50DB9E8816FDF2`.

## Tabla vigente de seguimiento — SDD-007-024

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Exponer el tab @Browser integrado al runtime de Tester | PO (Vladimir) | Coordinator confirmó la pestaña y el encabezado en su runtime; Tester recibe `Browser is not available: 2` al intentar enlazar el mismo tab | Adjuntar/compartir el tab de Faro DEV de modo que aparezca en el runtime de Tester, sin repetir login ni compartir credenciales |
| Verificar T003 A-CHAT/A-SIN-CHAT | Tester | BLOCKED; identidad activa y permisos efectivos no comprobados independientemente | Cuando el tab sea accesible, comprobar cada identidad y permiso CHAT por separado, solo lectura; reportar evidencia saneada |
| Completar T014 y T011 | Developer | PARTIAL; falta observación UI en browser y teclado nativo | Reanudar con @Browser accesible, conservando evidencia técnica separada del dictamen QA |
| Recibir evidencia de invocadores T004 | PO (Vladimir) | Checklist documentado; acuses de vigencia/SET/pruebas aisladas faltan | Canalizar requisitos SDD-007-022 a custodios y devolver evidencia saneada o atestación RETIRADO/NO DESPLEGADO |
| T006/T007/T010 y QA restante | Coordinator | BLOQUEADAS por prerequisitos; no existe candidata y QA funcional está 0/24 | Mantener bloqueos hasta cerrar gates T003/T004 y disponer de liberación formal B002/B004 |

## Evento SDD-007-025 — navegador disponible para Coordinator; T003 aún sin identidades verificadas

- **Fecha/zona:** 2026-12-07T19:55:11-06:00, America/Mexico_City.
- **Control de navegador (Coordinator):** `cua.getState()` enumeró ChatGPT in-app browser id `2`, tab id `1`, URL `http://localhost:4200/administracion-accesos`; `cua.getTab("1", {browser:"2"})` permitió inspección y mostró el encabezado exacto «Administración de accesos». Sin login, cambio de sesión, consultas ni altas. Esta observación solo acredita acceso del turno Coordinator.
- **T003 — A-CHAT:** autenticación: **no intentada**; acceso efectivo al chat: **no comprobado**. Cuenta de prueba designada: A-CHAT, no asociada en esta evidencia con identidad autenticada.
- **T003 — A-SIN-CHAT:** autenticación: **no intentada**; acceso efectivo al chat: **no comprobado**. Cuenta de prueba designada: A-SIN-CHAT, no asociada en esta evidencia con identidad autenticada.
- **Bloqueo real:** las herramientas disponibles en este turno no incluyen lector autorizado para consultar las entradas de SECRET; el inventario de archivos mostró solo una configuración de OAuth, que no se leyó ni se trata como credencial QA. La API CUA documentada en este runtime permite inspeccionar y operar tabs, pero no ofrece `requestUserTakeover`; `markHandoff` no transfiere control. No hubo error de Google y no se solicitó contraseña/token.
- **Siguiente paso T003:** habilitar un lector autorizado de SECRET para obtener solo los alias/identidades QA sin exponer secretos, y habilitar control manual del tab o que PO realice el login de la cuenta QA correspondiente mediante un takeover disponible. Luego Coordinator puede documentar su comprobación, separada de PASS independiente Tester; no crear compañías.
- **Tarea Tester en Codex Desktop:** creada para el preflight de control de `Run-Spec005AngularBrowserTests.ps1`, sin reutilizar el subagente que devolvió `browsers: []`. Hilo local `01a2535b-ba33-7242-9ca3-db2cf8366833`. El acuse inicial del Tester dice que el runner está accesible en Windows y que revisará harness/precondiciones antes de ejecutar `-VisualOnly`; al último sondeo seguía `active`. El preflight no es QA funcional SPEC007. Fuente inspeccionada: `specs/005-explorador-accesos/tests/Run-Spec005AngularBrowserTests.ps1`, SHA-256 `84C9A9E3C2DF6376A2C9F78DCD65EF0AD2E3B8569FFDAF0274482B3EBB0835B7`.
- **Snapshot previo:** `snapshots/CURRENT_TASK-v032.md`, SHA-256 `C1C6416465AF7AA82A7BAC8D4A8FCE9D8EA831F6EE103647CB029DB87C3C8BF0`.

## Tabla vigente de seguimiento — SDD-007-025

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Habilitar vía segura para identificar cuentas y takeover del tab | PO (Vladimir) | Coordinator controla Faro DEV, pero no dispone de lector SECRET ni función CUA de traspaso manual; Google no se intentó | Habilitar el lector autorizado de SECRET y la capacidad de takeover del tab para iniciar el login QA normal sin compartir credenciales |
| Verificar A-CHAT y A-SIN-CHAT (T003) | Coordinator | BLOCKED; para ambas: autenticación no intentada y acceso efectivo no comprobado | Con las dependencias anteriores, asociar cada login a su cuenta por separado, verificar acceso al chat en modo lectura y registrar resultados separados; no dar de alta compañías |
| Preflight de control de runner Angular | Tester | Tarea nueva Codex Desktop activa; Tester confirmó acceso al archivo, la inspección segura del harness y precondiciones sigue en curso | Revisar que `-VisualOnly` use harness sintético aislado y, si se confirma, ejecutarlo con evidencia única; documentar resultado en TEST_REPORT/handoff, sin declararlo QA SPEC007 |
| Completar T014 y T011 | Developer | PARTIAL; falta observación UI en navegador y teclado nativo | Retomar con la vía de @Browser autorizada accesible a Developer; conservar evidencia técnica separada del dictamen QA |
| Recibir evidencia de invocadores T004 | PO (Vladimir) | Checklist documentado; acuses de vigencia/SET/pruebas aisladas faltan | Canalizar requisitos SDD-007-022 a custodios y devolver evidencia saneada o atestación RETIRADO/NO DESPLEGADO |
| T006/T007/T010 y QA restante | Coordinator | BLOQUEADAS por prerequisitos; no existe candidata y QA funcional está 0/24 | Mantener bloqueos hasta cerrar gates T003/T004 y disponer de liberación formal B002/B004 |

## Evento SDD-007-026 — preflight del runner SPEC005 y recepción Tester

- **Fecha/zona:** 2026-12-07T20:00:15-06:00, America/Mexico_City.
- **Turno Tester:** nueva tarea local Codex Desktop `01a2535b-ba33-7242-9ca3-db2cf8366833`; no se reutilizó el subagente que informó `browsers: []`. El Tester inspeccionó y ejecutó la ruta `specs/005-explorador-accesos/tests/Run-Spec005AngularBrowserTests.ps1`, SHA-256 `84C9A9E3C2DF6376A2C9F78DCD65EF0AD2E3B8569FFDAF0274482B3EBB0835B7`.
- **Resultado técnico acotado:** una ejecución `-VisualOnly -Role Tester`, código 0, Chrome `158.0.8127.108`, `report.json` válido y tres PNG revisados con SHA coincidentes. Servidor loopback cerrado, cero listeners restantes, cero procesos asociados. No se usó el @Browser del PO, Chrome personal, cuentas QA, SECRET, API, SQL ni login real. El harness bloquea `accounts.google.com`; el preflight no prueba el SSO del producto. Hay recursos públicos de fuentes/CSS y no se declara aislamiento total de red.
- **Dictamen Tester:** el control de ejecución/captura quedó demostrado técnicamente, pero el preflight consolidado es **BLOCKED por limpieza residual**. El runner dejó un perfil en TEMP y `profile-cleanup-pending.txt` informó un archivo ocupado. La revisión automática rechazó dos comandos de eliminación antes de ejecutarlos con error exacto `rejected: blocked by policy`; no se probó otro método. No quedan procesos asociados. Esta incidencia requiere resolver solo la carpeta de ese perfil; el error WinError 10053 del servidor se conserva sin atribuir causa.
- **Evidencia propiedad Tester:** `handoffs/007-alta-compania-chat/TEST_REPORT.md`, SHA-256 `90EC4E59D2950E2B1180C90A353C80F6FA28F787DBE59F915CB91BF57B9A655D`; `evidence/TESTER-spec005-runner-preflight-20261207-195550/HANDOFF_TESTER.md`; `verification.json` SHA-256 `4CA6521FEA849BEF758C141E41E8901D583B4C29D347C657E227C427F90DF14E`; `report.json` SHA-256 `6F0628B19D7D11B1A4AC9DB93FDD7CA95A4DC0E270996842177C333666CA011B`. QA funcional SPEC007 sigue 0/24, NO_INICIADO; no se promueve T003 ni se considera QA de SPEC007.
- **Snapshot previo:** `snapshots/CURRENT_TASK-v033.md`, SHA-256 `883A04696F24567868CE4C351DF35C29F80818AE5B573DC6A18009D85203A191`.

## Tabla vigente de seguimiento — SDD-007-026

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Habilitar lector autorizado de SECRET y takeover manual del tab | PO (Vladimir) | Coordinator controla el tab, pero no puede identificar las cuentas desde SECRET ni transferir control manual; no hubo fallo de Google | Habilitar esas dos capacidades por vías autorizadas para continuar login QA normal sin compartir credenciales |
| Verificar autenticación y acceso efectivo de A-CHAT y A-SIN-CHAT (T003) | Coordinator | Ambas cuentas: autenticación no intentada; acceso efectivo al chat no comprobado | Tras el acceso autorizado, comprobar por separado cada cuenta y su permiso; solo lectura, sin crear compañías |
| Resolver carpeta temporal residual del preflight SPEC005 | PO (Vladimir) | Bloqueada por rechazo de la herramienta; no quedan procesos asociados; limpieza no confirmada | Eliminar únicamente la carpeta exacta descrita en `evidence/TESTER-spec005-runner-preflight-20261207-195550/profile-cleanup-pending.txt` y confirmar resultado saneado |
| Completar T014 y T011 | Developer | PARTIAL; falta observación UI en navegador y teclado nativo | Retomar con la vía de @Browser autorizada accesible a Developer; conservar evidencia técnica separada del dictamen QA |
| Recibir evidencia de invocadores T004 | PO (Vladimir) | Checklist documentado; acuses de vigencia/SET/pruebas aisladas faltan | Canalizar requisitos SDD-007-022 a custodios y devolver evidencia saneada o atestación RETIRADO/NO DESPLEGADO |
| T006/T007/T010 y QA restante | Coordinator | BLOQUEADAS por prerequisitos; no existe candidata y QA funcional está 0/24 | Mantener bloqueos hasta cerrar gates T003/T004 y disponer de liberación formal B002/B004 |

## Evento SDD-007-027 — Tester permanece en el hilo Tribu 07

- **Fecha/zona:** 2026-12-07T20:01:25-06:00, America/Mexico_City.
- **Instrucción PO:** Tester debe trabajar en el hilo vigente de Tribu 07, sin trasladar su trabajo a un nuevo chat.
- **Conciliación:** el preflight runner005 se creó y terminó en la tarea separada `01a2535b-ba33-7242-9ca3-db2cf8366833` antes de recibir esta corrección. No se le asignará trabajo adicional ni se abrirán más hilos. Su reporte se conserva como evidencia histórica limitada, con BLOCKED por perfil residual. La QA de SPEC007 sigue 0/24.
- **Asignación actual:** se inició el subagente `tester_tribu07_same_thread` dentro de este hilo para revisar el handoff runner005, confirmar el acceso de su runtime al tab y reportar aquí. Tiene prohibido repetir el runner, borrar el perfil residual, usar la sesión/Chrome personal o intentar T003 sin la vía autorizada. No modifica los artefactos SDD ni reportes ajenos.
- **Snapshot previo:** `snapshots/CURRENT_TASK-v034.md`, SHA-256 `05928A8F1661735BA183FF6A8C287E4FD8D9103C40E02EF42D72188675E4CD4A`.

## Tabla vigente de seguimiento — SDD-007-027

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisar en este hilo T003 y el handoff del runner | Tester (`tester_tribu07_same_thread`) | Subagente activo en Tribu 07; no es tarea de Codex separada | Confirmar si su propio runtime controla el tab; revisar el handoff sin reejecutar ni limpiar y devolver dictamen/evidencia en este hilo |
| Habilitar lector autorizado de SECRET y takeover manual del tab | PO (Vladimir) | Coordinator controla el tab, pero no puede identificar las cuentas desde SECRET ni transferir control manual; no hubo fallo de Google | Habilitar esas capacidades por vías autorizadas para iniciar el login normal sin compartir credenciales |
| Verificar autenticación y acceso efectivo de A-CHAT y A-SIN-CHAT (T003) | Coordinator | Ambas cuentas: autenticación no intentada; acceso efectivo al chat no comprobado | Tras acceso SECRET y takeover autorizados, comprobar cada cuenta por separado en modo lectura; no crear compañías |
| Resolver carpeta temporal residual del preflight SPEC005 | PO (Vladimir) | Bloqueada por rechazo de herramienta; sin procesos asociados y limpieza no confirmada | Eliminar únicamente la carpeta exacta indicada en el handoff de Tester y confirmar resultado saneado |
| Completar T014 y T011 | Developer | PARTIAL; falta observación UI en navegador y teclado nativo | Retomar con la vía de @Browser autorizada accesible a Developer; separar evidencia técnica del dictamen QA |
| Recibir evidencia de invocadores T004 | PO (Vladimir) | Checklist documentado; acuses de vigencia/SET/pruebas aisladas faltan | Canalizar requisitos SDD-007-022 a custodios y devolver evidencia saneada o atestación RETIRADO/NO DESPLEGADO |
| T006/T007/T010 y QA restante | Coordinator | BLOQUEADAS por prerequisitos; no existe candidata y QA funcional está 0/24 | Mantener bloqueos hasta cerrar gates T003/T004 y disponer de liberación formal B002/B004 |

## Evento SDD-007-028 — comprobación Tester en este hilo Tribu 07

- **Fecha/zona:** 2026-12-07T20:02:43-06:00, America/Mexico_City.
- **Comprobación navegador propia de Tester:** su `cua.getState()` muestra el browser integrado id `2` sin tabs (`tabs: []`). El tab id `1` de Faro al enlazarlo con `cua.getTab("1", {browser:"2"})` devuelve exactamente **`Tab not found in browser 2`**. En su inventario aparece Chrome extension id `3`, perfil `vladimir`; Tester no lo usó. No hubo login ni cambio de sesión.
- **Diferencia respecto a Coordinator:** el runtime Coordinator sí encontró IAB id `2`, tab `1` en Faro DEV y leyó «Administración de accesos». Esta visibilidad no se atribuye a Tester ni acredita autenticación/permisos de cuentas QA.
- **Revisión independiente limitada del preflight runner005:** Tester verificó 13 artefactos de `evidence/TESTER-spec005-runner-preflight-20261207-195550/evidence-index.json`; 0 faltantes/discordantes. SHA del runner coincide `84C9A9E3C2DF6376A2C9F78DCD65EF0AD2E3B8569FFDAF0274482B3EBB0835B7`. Confirmó código 0, Chrome `158.0.8127.108`, 3 capturas verificadas; cierre global del preflight sigue BLOCKED por perfil TEMP residual y limpieza rechazada `rejected: blocked by policy`. Cero procesos/listeners; WinError 10053 conservado. No repitió runner ni limpieza, y no convirtió el resultado a QA de SPEC007.
- **T003 por identidad:** A-CHAT — autenticación no intentada, acceso efectivo no comprobado. A-SIN-CHAT — autenticación no intentada, acceso efectivo no comprobado. QA funcional SPEC007 sigue 0/24.
- **Snapshot previo:** `snapshots/CURRENT_TASK-v035.md`, SHA-256 `7F45967C28EB2F4A080E3F996C6AD512B3DA91053AD3A3E3B502DA818F4D6BE6`.

## Tabla vigente de seguimiento — SDD-007-028

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Habilitar lector autorizado de SECRET y takeover manual del tab | PO (Vladimir) | Coordinator controla Faro, pero Tester recibe `Tab not found in browser 2`; tampoco hay lector autorizado SECRET en herramientas ni takeover manual CUA; no hubo fallo de Google | Habilitar las vías autorizadas para identificar QA y permitir login normal sin revelar credenciales |
| Verificar autenticación y acceso de A-CHAT y A-SIN-CHAT (T003) | Coordinator | Para ambas: autenticación no intentada y acceso efectivo no comprobado | Después de resolver el paso PO, comprobar cada identidad por separado en solo lectura, sin alta de compañías |
| Resolver carpeta temporal residual del preflight SPEC005 | PO (Vladimir) | PO confirma que la ruta exacta ya no existe (`Test-Path = false`, 2026-12-07 20:08); `TEST_REPORT.md` conserva BLOCKED hasta conciliación de Tester | Conservar la confirmación reportada; no cambiar T003 ni QA, ni repetir la ejecución/limpieza |
| Completar T014 y T011 | Developer | PARTIAL; observación UI en navegador y teclado nativo pendientes | Retomar con @Browser accesible por la vía autorizada; conservar evidencia técnica separada del dictamen QA |
| Recibir evidencia de invocadores T004 | PO (Vladimir) | Checklist documentado; acuses de vigencia/SET/pruebas aisladas faltan | Canalizar requisitos SDD-007-022 a custodios y devolver evidencia saneada o atestación RETIRADO/NO DESPLEGADO |
| T006/T007/T010 y QA restante | Coordinator | BLOQUEADAS por prerequisitos; no existe candidata y QA funcional 0/24 | Mantener bloqueos hasta cerrar gates T003/T004 y disponer de liberación formal B002/B004 |

## Evento SDD-007-029 — PO confirma ausencia del perfil temporal

- **Fecha de registro:** 2026-12-07T20:09:17-06:00, America/Mexico_City.
- **Confirmación PO:** Vladimir verificó en esta PC la ruta exacta `C:\Users\vlady\AppData\Local\Temp\spec005-chrome-92ff9a076198493b9270b6723920d8a3` a las 20:08 y reportó `Test-Path = false`. Esta es confirmación del PO; Coordinator no ejecutó la comprobación local.
- **Conciliación:** se actualiza únicamente la fila de seguimiento de esa carpeta. El reporte propietario de Tester conserva su resultado consolidado BLOCKED hasta que Tester reconcilie la evidencia de limpieza. No se solicita otra ejecución ni otro intento de borrado.
- **T003 sin cambios:** Coordinator aún puede controlar la pestaña Faro DEV, Tester no; A-CHAT y A-SIN-CHAT continúan con autenticación no intentada y acceso efectivo al chat no comprobado. El lector autorizado de SECRET y el takeover de sesión siguen pendientes. No se trata como fallo de Google.
- **QA sin cambios:** SPEC007 sigue NO_INICIADO, 0/24 casos. El resultado runner005 no se promueve a QA de SPEC007.
- **Snapshot previo:** `snapshots/CURRENT_TASK-v037.md`, SHA-256 `54DC739CFF4A1DFC3EB270947AE89729DD5084917DEB44F34D13B429A6005496`.

## Tabla vigente de seguimiento — SDD-007-029

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Habilitar lector autorizado de SECRET y takeover manual del tab para T003 | PO (Vladimir) | Coordinator puede controlar Faro; Tester no puede enlazarlo. A-CHAT/A-SIN-CHAT no autenticadas ni verificadas; no hubo fallo de Google | Habilitar las vías autorizadas sin compartir credenciales para que Coordinator compruebe cada cuenta por separado |
| Verificar autenticación y acceso efectivo al chat (T003) | Coordinator | BLOCKED; estado sin cambios para ambas cuentas | Tras resolver la vía autorizada, comprobar autenticación y acceso al chat de A-CHAT y A-SIN-CHAT en sesiones separadas y solo lectura; no crear compañías |
| Conciliar la limpieza reportada del preflight SPEC005 | Tester | PO confirma `Test-Path = false`; TEST_REPORT conserva BLOCKED por limpieza hasta conciliación del rol Tester | Revisar la confirmación ya registrada y conciliar el dictamen propio sin reejecutar ni borrar otra vez |
| QA funcional SPEC007 | Tester | NO_INICIADO, 0/24; estado sin cambios | No iniciar hasta cerrar los gates aplicables; el preflight SPEC005 no sustituye estos casos |
| Completar T014 y T011 | Developer | PARTIAL; observación UI en navegador y teclado nativo pendientes | Retomar con @Browser autorizado y registrar evidencia técnica propia |
| Recibir evidencia de invocadores T004 | PO (Vladimir) | Checklist documentado; acuses de vigencia/SET/pruebas aisladas faltan | Canalizar requisitos SDD-007-022 a custodios y devolver evidencia saneada o atestación RETIRADO/NO DESPLEGADO |
| T006/T007/T010 y QA restante | Coordinator | BLOQUEADAS por prerequisitos; no existe candidata | Mantener bloqueos hasta cerrar gates T003/T004 y disponer de liberación formal B002/B004 |

## Evento SDD-007-030 — intento de Google no verificable en el tab actual

- **Fecha/zona:** 2026-12-07T20:17:44-06:00, America/Mexico_City.
- **Comprobación Coordinator:** `cua.getState()` y `cua.listTabs({browser:"2"})` enumeran el tab `1` de Faro DEV en `http://localhost:4200/administracion-accesos`. El AX muestra el chat y conversaciones previas, pero no una pantalla de login Google, intento fallido ni correo. No se usó ni cambió la sesión.
- **Evidencia previa T003:** `evidence/TESTER-auth-preflight-20261207.md` reporta que Google mostró una sesión de navegador personal ya autenticada, no usada; A-CHAT/A-SIN-CHAT no se autenticaron y permisos no se verificaron. Indica expresamente que no se considera un bloqueo del proveedor Google y que no se activó el login temporal. `evidence/TESTER-auth-retry-20261207.md` también deja T003 BLOCKED sin identidad activa comprobada. Ninguno conserva email que permita asociar el intento con A-CHAT.
- **Fuente de secreto:** `Get-Secret` y `Get-SecretVault` no están disponibles en esta sesión. No se encontró otro lector autorizado; no se leyó ni se copió correo, contraseña o token. Sin el valor del registro no se puede comparar identidad; el tab actual tampoco proporciona el email del intento.
- **Condición de fallback:** no está demostrado que el email fallido sea A-CHAT ni que Google haya bloqueado esa cuenta. La evidencia disponible es una sesión personal ya autenticada y falta de canal seguro hacia credenciales QA. Por ello, no se asignó a Developer la implementación de login temporal. La autorización condicional PO-007-DEV-012 sigue vigente, pero el criterio de entrada no está acreditado.
- **T003:** sin cambios de estado; A-CHAT y A-SIN-CHAT siguen con autenticación no intentada/verificada por este turno y acceso efectivo al chat no comprobado. No se hicieron altas ni cambios de permisos.
- **QA:** sin cambios; SPEC007 permanece NO_INICIADO, 0/24. No se habilitó ni se desplegó login alterno.
- **Snapshot previo:** `snapshots/CURRENT_TASK-v039.md`, SHA-256 `45619F2C9276D4F08539E531AFD90E0868060CAEAB07E08F948C255520F68C82`.

## Tabla vigente de seguimiento — SDD-007-030

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Acreditar correspondencia del intento con A-CHAT y fallo de Google | PO (Vladimir) / custodio de SECRET | No hay correo ni error visible en el tab; la evidencia previa solo muestra sesión Google personal y lo clasifica como no bloqueo del proveedor | Habilitar un lector autorizado de SECRET y hacer accesible el resultado fallido correspondiente en @Browser, con evidencia saneada; no publicar el correo completo ni credenciales |
| Evaluar el fallback QA acordado | Coordinator | No satisfecha la condición: falta confirmar intento A-CHAT y que no existe método Google autorizado para esa cuenta | Asignar a Developer el login temporal solo tras documentar la condición; limitarlo a DEV-QA aislada y A-CHAT/A-SIN-CHAT según PO-007-DEV-012 |
| Retomar T003 en navegador | Tester | Su runtime no puede controlar el tab: `Tab not found in browser 2`; no usó Chrome perfil `vladimir` | Cuando el @Browser aparezca en su runtime y exista autenticación QA segura, comprobar identidades/permisos por separado en modo lectura |
| QA funcional SPEC007 | Tester | NO_INICIADO, 0/24; sin cambios | No iniciar hasta tener candidata, acceso autorizado e ingreso `READY_FOR_QA`; no confundir el preflight SPEC005 con esta QA |
| Deshabilitar y verificar el fallback al terminar QA | Developer | No habilitado; este paso no inicia todavía | Si se activa y ejecuta el flujo autorizado, deshabilitar el flag al terminar y demostrar que no existe en producción ni está disponible tras el apagado |

## Evento SDD-007-031 — PO autoriza acceso de invitado DEV-QA local

- **Fecha/zona:** 2026-12-07T20:24:25-06:00, America/Mexico_City.
- **Decisión PO:** se autoriza a Developer avanzar ahora con una vía de invitado autenticado, únicamente para pruebas locales DEV-QA privadas y sintéticas, sin esperar prueba de fallo de Google. Solo A-CHAT/A-SIN-CHAT, credenciales temporales de SECRET, autorización normal de servidor, apagado por defecto y endpoint fuera del artefacto de producción. Sin permisos extra, cambios al login Google, datos reales, exposición a Internet ni despliegue.
- **Registro SDD:** se agregó PO-007-DEV-013 en `handoffs/007-alta-compania-chat/AUTHORIZATIONS.md`; se actualizó el Plan y la matriz para describir E-DEVQA y su preflight sin cambiar los 24 casos AC; se agregó T040 y el bloque B-007-006 en `specs/007-alta-compania-chat/tasks.md`. El total pasa de 39 a 40 Tasks por esta adición expresa; 3 completadas (T001/T012/T013), 37 no completadas. T040 autorizada, todavía no ejecutada.
- **Google separado:** T003 conserva estado BLOCKED/PENDING, no se considera validada ni fallida; correo/intento A-CHAT aún no vinculado. La ruta DEV-QA no cambia ni certifica Google.
- **QA:** se mantienen 24 casos, todos sin ejecución funcional (0/24, NO_INICIADO). Tester requiere candidato y URL local cuando Developer termine T040; el alta positiva además depende del candidato funcional B004. El acceso al navegador de Tester sigue sin acreditarse.
- **Snapshots previos:** `snapshots/TASKS-v012.md` SHA-256 `8AADE85642837FF7BD5648921DBF2018234BE3A8424DDFFFE633846198B372B8`; `PLAN-v008.md` `ED0E564E5716000936DEDB53830B751A7D9238E33DDAD5C9C9438679D6A539AC`; `TEST_PLAN-v006.md` `DDFA0F1A8622E1B5BFB822B013746C4AA279EEED4B94A85E7F44511798E0FE3F`; `AUTHORIZATIONS-v009.md` `E14E180B07A7FA570BC31DF85EFA5EDE56319E0AFFCAB8A1600A61290A6DD198`; `CURRENT_TASK-v041.md` `54AE7D4EEA0DBBB6A6CD54728E8BABF59BBA3A699AD4213D77597E6CD0C216E5`.

## Tabla vigente de seguimiento — SDD-007-031

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| T040 — acceso autenticado DEV-QA aislado | Developer | AUTORIZADA por PO-007-DEV-013; no iniciada. No depende de fallo Google. | Implementar allowlist A-CHAT/A-SIN-CHAT con SECRET, autorización CHAT server-side, default-off, solo local/privado y endpoint ausente del Release; preparar pruebas y evidencia, sin usar datos reales |
| Proveer lector SECRET autorizado para identidades QA | PO (Vladimir) / custodio SECRET | La sesión actual no expone `Get-Secret`/`Get-SecretVault`; no se han leído credenciales | Habilitar al Developer el lector aprobado en su entorno; no enviar credenciales por chat; si no es posible, T040 bloquea solo la configuración/prueba de identidad |
| T003 — verificación normal de Google | Coordinator | BLOCKED/PENDING; A-CHAT no correlacionada con intento fallido, y A-SIN-CHAT tampoco verificada | Mantener como trabajo separado; cuando haya lector y evidencia/login Google QA seguro, registrar identidad/autenticación/acceso sin correo completo |
| Entrega y comprobación Tester | Tester | Pendiente de URL/procedimiento DEV-QA; el runtime Tester no controló IAB (`Tab not found in browser 2`) | Con acceso disponible, validar A-CHAT autenticado y alta cuando exista candidato B004; validar A-SIN-CHAT autenticado pero denegado sin escrituras; comprobar apagado y paquete Production |
| B004/candidato y QA funcional | Developer → Tester | No hay candidato; 0/24 casos funcionales | Completar gates proveedor/UI, smoke y handoff exacto; después ejecutar los 24 casos conservando estados reales |

## Evento SDD-007-032 — asignación Developer T040 en Tribu 07

- **Fecha/zona:** 2026-12-07T20:25:39-06:00, America/Mexico_City.
- **Asignación:** subagente Developer `developer_devqa_identity` trabaja en este mismo hilo. Alcance exacto T040/B-007-006 bajo PO-007-DEV-013; no se abrió chat nuevo.
- **Guardas comunicadas:** no leer/copiar credenciales sin lector SECRET autorizado; no usar datos reales ni `MarVirtualDb_Dev`; no cambiar Google; endpoint local/privado, default-off y ausente de Release; sesión con identidad preservada y autorización CHAT normal; no roles/permisos, Internet, deploy, commit ni push.
- **Salida exigida:** implementación/pruebas por capas, hashes y módulos, URL/procedimiento local sin secretos para Tester, evidencia de denegación sin escrituras, ausencia Production y apagado final. Si falta lector/aislamiento, reportar bloqueo específico y continuar lo independiente.
- **Google/QA:** T003 queda pendiente, sin cambio; QA funcional 0/24, sin cambio.
- **Snapshot previo:** `snapshots/CURRENT_TASK-v042.md`, SHA-256 `05C054F424A286F833E19E63F3C037D77F82172DCC59C53DC218A44234A8A1C1`.

## Tabla vigente de seguimiento — SDD-007-032

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| T040 — acceso autenticado DEV-QA aislado | Developer (`developer_devqa_identity`) | ASIGNADA en este hilo bajo PO-007-DEV-013; implementación/evidencia aún no entregadas | Implementar allowlist A-CHAT/A-SIN-CHAT, SECRET seguro, autorización CHAT normal, default-off, aislamiento privado local, exclusión Production y apagado verificable; no desplegar ni exponer secretos |
| Proveer lector SECRET autorizado para identidades QA | PO (Vladimir) / custodio SECRET | En esta sesión no están disponibles `Get-Secret`/`Get-SecretVault`; credenciales no consultadas | Habilitar lector aprobado al Developer; no enviar secretos por chat. Si no es posible, mantener bloqueada solo la configuración/prueba de identidad |
| T003 — verificación normal de Google | Coordinator | BLOCKED/PENDING; email fallido no vinculado a A-CHAT; no hay fallo Google acreditado | Mantener separado; reanudar al disponer de lector y vía Google QA segura, con registro saneado |
| Entrega y comprobación Tester | Tester | A la espera de URL/procedimiento T040 y acceso propio a navegador; el último error fue `Tab not found in browser 2` | Cuando esté disponible, probar A-CHAT y A-SIN-CHAT por separado; el alta positiva espera candidato B004. Verificar denegación sin escrituras, Production ausente y apagado |
| B004/candidato y QA funcional | Developer → Tester | Candidato inexistente; 0/24 casos funcionales | Completar proveedor/UI, smoke y handoff exacto; después ejecutar la matriz completa sin alterar conteos ni estados | 

## Evento SDD-007-033 — preflight T040 bloqueado antes de cambios

- **Fecha/zona:** 2026-12-07T20:28:41-06:00, America/Mexico_City.
- **Entrega Developer:** `DEV-007-008` en [DEV_REPORT.md](DEV_REPORT.md), resultado **BLOCKED antes de implementar autenticación**. Snapshot previo del reporte: `snapshots/DEV_REPORT-v011.md`, SHA-256 `27C97A4755F9332B85DBEB7170BDC5C803D85CFE77E6CA7084B018078C110293`.
- **Evidencia saneada:** [DEV-T040-preflight-20261207.json](evidence/DEV-T040-preflight-20261207.json), SHA-256 `3802E746932F7FA1C86CD96B82E0E81FB26E8D94D4031305D06E43DA89339A11`. El paquete de API activo cotejado con API_dev conserva el mismo SHA de `Program.cs` (`8CB92193727058138B1BFA44AA0E52D7214F2B0A4746C9B847E451DD254BB424`); el transporte local del snapshot tiene SHA `B73A13CCEAEA0BC7CECF32380A681232119B803FB2079F53DA90C0E9F8F2C3B5`.
- **Hechos revisados:** API usa JWT global con `Jwt:Key`; el controlador de chat exige `RagMarVirtualAccessPolicy` y `AssertFaroAdminAsync`, y deniega sin autorización vía SQL 51601/HTTP 403. No hay handler DevQA existente. Developer no tiene lector autorizado de SECRET en este runtime; no leyó valores. No se acreditó runtime privado, clave protegida de JWT ni fixture sintético con A-CHAT/A-SIN-CHAT resueltas al principal/política CHAT vigente. No se conectó a SQL DEV, no se cambió código/configuración, no hubo build, login, despliegue ni alta.
- **Decisión de seguridad:** no crear bypass ni emitir una sesión de prueba hasta disponer de identidad/claims compatibles con la autorización normal. El mandato PO-007-DEV-013 sigue vigente, pero T040 no puede pasar de preflight sin esos insumos. T003 Google queda separada y pendiente; QA funcional continúa NO_INICIADO, 0/24.
- **Snapshot previo de este HMS:** `snapshots/CURRENT_TASK-v043.md`, SHA-256 `CD5E85A5B1C46655E0A9E882C24731DC7F038EE1DC868FB15237B6F7661B8D94`.

## Tabla vigente de seguimiento — SDD-007-033

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Habilitar lector SECRET aprobado en runtime Developer y mapa de identidad sintética | PO (Vladimir) / custodio SECRET | BLOQUEA solo lectura de credenciales; `Get-Secret*` no disponible y ningún valor fue leído | Configurar el mecanismo lector autorizado en el entorno de Developer, sin revelar valores; acreditar que cada alias QA se resuelve a identidad/claims existentes y diferenciados |
| Autorizar runtime local privado y fixture DEV-QA aislado | PO (Vladimir) / responsable de DEV | BLOQUEA autenticación funcional; no se demostró URL local privada, JWT protegido ni base sintética compatible; `MarVirtualDb_Dev` excluida | Proveer/autorizar configuración local sin exposición a Internet y datos sintéticos que cumplan la política CHAT vigente, sin roles o permisos nuevos |
| T040 — implementar vía autenticada de prueba | Developer (`developer_devqa_identity`) | BLOCKED tras preflight; sin cambios de auth/API/UI/config, sin acceso a datos | Reanudar solo después de los dos prerrequisitos anteriores; mantener default-off, allowlist exacta, autorización de servidor normal y exclusión del artefacto Release; luego pasar URL/procedimiento saneado a Tester |
| T003 — verificación Google normal | Coordinator | PENDIENTE/BLOCKED separado; no validada ni clasificada como fallo de proveedor | Retomar por vía autorizada cuando haya lector SECRET y sesión QA segura; registrar autenticación/acceso por alias sin mostrar correo completo |
| QA de identidad/acceso de prueba | Tester | NO_INICIADO; no existe endpoint ni URL DEV-QA segura; además el runtime Browser de Tester no enlazó el tab compartido | Tras entrega T040, comprobar A-CHAT permite y A-SIN-CHAT autentica pero recibe denegación sin escritura; verificar apagado y ausencia en Production |
| B004 y QA funcional AC-007-01..24 | Developer → Tester | Sin candidata funcional y 0/24; no cambia | Completar gates de implementación y handoff exacto; Tester ejecuta en @Browser solo tras READY_FOR_QA |

## Evento SDD-007-034 — gate técnico de T040 detallado

- **Fecha/zona:** 2026-12-07T20:30:00-06:00, America/Mexico_City.
- **Complemento Developer:** [DEV-007-009 en DEV_REPORT.md](DEV_REPORT.md), análisis estático PARTIAL; reporte final SHA-256 `6D62EA8388E18017A9958FA6023E770061EEA5171DDE6C618F8CCCAE5F04CEC7`. Evidencia saneada [DEV-T040-build-auth-20261207.json](evidence/DEV-T040-build-auth-20261207.json), SHA `828A766736C4E050B06DB4CA0032C8C2E9F9AD01B588E809B29FF1C5691FD86C`.
- **Autorización efectiva que debe conservarse:** la policy CHAT vigente requiere autenticación, no GUEST, exactamente un `applicationId` de ELFARO, `applicationCode=ELFARO` y rol `FARO_ADMIN`; el endpoint de chat deriva `sub`/`applicationId` y llama `MARVIRTUAL.Chat_AssertFaroAdmin`, con SQL 51601 → HTTP 403. No es válido emitir claims inventados, omitir la policy ni cambiar el SP. El mapeo A-CHAT/A-SIN-CHAT a principals/claims existentes aún no está demostrado.
- **Ausencia en Release:** el csproj no tiene configuración de compilación DevQA ni exclusión de publish, y no se encontró definición de contenedor/pipeline en API_dev. Un controlador normal entraría en Debug y Release; T040 debe incorporar y verificar una exclusión compilada explícita del artefacto Release, además del flag de ejecución apagado por defecto.
- **Prueba independiente posible:** `RagMarVirtualAuthorizationTests` cubre la policy estática con `ClaimsPrincipal` sintético sin secretos/DB. No demuestra JWT, el mapping de cuentas, endpoint HTTP, SP, ausencia de escrituras ni aceptación de A-CHAT/A-SIN-CHAT; es evidencia unitaria complementaria únicamente.
- **Acciones ejecutadas:** solo inspección estática; no código, configuración, build/publish, SQL, SECRET, login, URL de QA o despliegue. T040 sigue BLOCKED y T003 Google sigue separado; SPEC007 QA se conserva NO_INICIADO, 0/24.
- **Snapshot previo de este HMS:** `snapshots/CURRENT_TASK-v044.md`, SHA-256 `395859900200C72761C48322D9A59D7708C34E66FF14977E5405E18620FBAA76`.

## Tabla vigente de seguimiento — SDD-007-034

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Habilitar lector SECRET y acreditar mapping de identidades | PO (Vladimir) / custodio SECRET | BLOQUEADO; Developer no dispone de lector y no hay mapping acreditado a claims/policy vigentes | Habilitar lector aprobado al runtime Developer sin exponer valores; acreditar A-CHAT y A-SIN-CHAT como principals sintéticos diferenciados bajo la policy ELFARO/FARO_ADMIN vigente, sin crear roles/permisos |
| Proveer runtime DEV-QA privado y fixture sintético | PO (Vladimir) / responsable DEV | BLOQUEADO; no hay URL loopback/red privada, JWT protegido ni fixture que ejecute el control CHAT existente | Autorizar/provisionar entorno local aislado y datos sintéticos; excluir explícitamente `MarVirtualDb_Dev` y redes públicas |
| Reanudar T040 | Developer (`developer_devqa_identity`) | BLOQUEADO por los dos prerrequisitos anteriores; sin cambios implementados | Implementar únicamente cuando el contexto de identidad/policy sea acreditable; compilar ruta DevQA fuera de Release, mantener default-off y verificar el flujo normal de autorización y el apagado |
| T003 — login Google normal | Coordinator | PENDIENTE separado; DEV-QA no valida Google | Retomar por vía autorizada cuando se disponga de identidad y navegador QA; conservar su resultado independiente |
| QA de autenticación DEV-QA | Tester | NO_INICIADO; aún no existe URL/procedimiento y su runtime no controla el Browser del Coordinator | Tras la entrega Developer, probar identidades por separado, denegación sin escrituras, apagado y ausencia compilada en Release |
| B004 y AC-007-01..24 | Developer → Tester | No hay candidata; QA 0/24 | Seguir gates existentes; iniciar QA WEB solo con candidata y `READY_FOR_QA`, en @Browser |

## Evento SDD-007-035 — preparación local DEV-QA asignada a Developer

- **Fecha/zona:** 2026-12-07T20:36:45-06:00, America/Mexico_City.
- **Instrucción PO:** preparar DEV-QA local aislado y dos identidades sintéticas A-CHAT/A-SIN-CHAT; no usar `MarVirtualDb_Dev`, no modificar la autorización de Faro y no esperar T003/Google.
- **Asignación:** Coordinator reactivó a Developer en este mismo chat para avanzar T040 en lo reversible e independiente: revisar tests de policy existentes, preparar/evaluar harness y fixture local sintético que mantenga la policy y `Chat_AssertFaroAdmin` actuales, verificar bind local/privado, default-off y ausencia en Release cuando aplique; seguir documentando exacto cualquier dependencia de SECRET sin revelar valores.
- **Guardas:** no se autorizó conexión a SQL DEV/`MarVirtualDb_Dev`, cuentas o datos reales, claims de bypass, cambio de policy/SP, permisos, Google, exposición pública, despliegue, commit o push. No leer SECRET hasta que Developer acredite un lector autorizado y Coordinator confirme la vía. Debe conservarse la autorización normal del servidor.
- **Resultado aún pendiente:** la asignación está en curso; todavía no existe entorno DEV-QA ni QA de Tester. T003 Google permanece separado, sin validación. QA funcional SPEC007 sigue 0/24.
- **Snapshot previo:** `snapshots/CURRENT_TASK-v045.md`, SHA-256 `B7184DCB2786A765BCDCF55040BFB45422C30ACAF5856A2EC260288FFF494C18`.

## Tabla vigente de seguimiento — SDD-007-035

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Preparar runtime/harness DEV-QA y dos identidades sintéticas | Developer | ASIGNADA en este hilo bajo T040; debe preservar policy/SP actuales y no tocar `MarVirtualDb_Dev` | Preparar lo local, privado y sintético que pueda ejecutarse con controles vigentes; documentar límites, hashes, pruebas y apagado; no implementar bypass |
| Acreditar lector SECRET autorizado, si las identidades QA dependen de esos valores | PO (Vladimir) | Developer reportó que su runtime carece de `Get-Secret*`; aún debe identificar si hay otro lector/canal aprobado y el permiso mínimo | Esperar el informe exacto de Developer; después habilitar únicamente el lector/máquina/herramienta puntual sin publicar valores |
| T003 — comprobación normal de Google | Coordinator | Pendiente separado; la preparación sintética no valida Google | Retomar cuando exista una vía QA autorizada y registrar autenticación/acceso por cuenta sin datos sensibles |
| Verificar identidad y flujo en DEV-QA | Tester | No iniciado; espera entrega local reproducible y acceso de navegador propio | Tras la entrega, validar A-CHAT y A-SIN-CHAT por separado; el positivo de alta espera candidato B004 |
| B004 — candidato funcional | Developer | Sin candidata; dependencias de implementación y smoke siguen abiertas | Completar los gates aprobados y entregar build/URL verificables |
| QA AC-007-01..24 | Tester | Sin iniciar; 0/24; requiere candidato y `READY_FOR_QA` | Ejecutar la matriz en @Browser cuando Developer entregue el handoff y Tester acredite acceso propio |


## Evento SDD-007-036 — avance sintético independiente y bloqueos restantes T040

- **Fecha/zona:** 2026-12-07T20:39:02-06:00, America/Mexico_City.
- **Entrega Developer:** DEV-007-010 en [DEV_REPORT.md](DEV_REPORT.md), reporte SHA-256 `EB4FC55BCC84220F0938C25190A546F8EB199F63B4403F02112220009DA4C6D0`. Se ejecutó solo `RagMarVirtualAccessPolicy` con claims en memoria: **2/2 PASS** para permitir/denegar los principales sintéticos de los casos estáticos. No autentica A-CHAT/A-SIN-CHAT, no emite JWT ni llama HTTP, SQL, endpoint o SP; por tanto no es login ni QA de identidad/end-to-end.
- **Evidencia:** [DEV-T040-synthetic-harness-20261207.json](evidence/DEV-T040-synthetic-harness-20261207.json), SHA-256 `FD2D6B8499D697A6C1ECEB3AB704D135216E8E4A513067E4FFDFAB0FEC972444`. El runner usó filtro unitario existente; no se ejecutó el resto de pruebas.
- **Bloqueo SQL exacto:** el SP vigente `MARVIRTUAL.Chat_AssertFaroAdmin` aborta con error 51600 si `DB_NAME() <> N'MarVirtualDb_Dev'`. La orden actual prohíbe esa base; no existe otra base permitida donde ejecutar el SP intacto. Adaptarlo/cambiar la guardia, o usar una copia, ya no demostraría el SP vigente. No se abrió LocalDB ni SQL, no se cambió SP/policy y `MarVirtualDb_Dev` no fue usada.
- **Lector de SECRET:** en Windows `LAPTOP-IB8A5DHH` no se encontraron cmdlets `Get-Secret*`, módulos SecretManagement/SecretStore ni lector en las herramientas disponibles. Este chat no identifica el producto/canal SECRET; no se leyeron valores ni se adivinó/instaló otro producto. Requisito mínimo que debe indicar el PO: nombre del canal/producto autorizado y lector en esa máquina con permiso read-only limitado a las dos entradas A-CHAT/A-SIN-CHAT. Antes de cualquier lectura, Developer pedirá a Coordinator el mecanismo/acuse autorizado.
- **Resultado:** la política normal permanece intacta; no hay endpoint ni runtime DEV-QA, identidades autenticables, URL, bind privado, apagado verificado ni exclusión Release que comprobar. T040 está PARTIAL por unidad estática, BLOCKED para preparar login y validar acceso integral. T003 Google permanece aparte; QA funcional sigue 0/24.
- **Snapshot previo:** `snapshots/CURRENT_TASK-v047.md`, SHA-256 `D1183D42B6620D17F0880D0F92CCFC8BD3277486F0F8AB6178C0F434CE9643D2`.

## Tabla vigente de seguimiento — SDD-007-036

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Identificar y habilitar el lector autorizado de SECRET | PO (Vladimir) | Bloqueado; en `LAPTOP-IB8A5DHH` no hay lector detectado y aquí no está identificado el producto/canal SECRET | Indicar el nombre exacto del producto/canal y habilitar en esa laptop un lector aprobado con permiso read-only limitado a las dos entradas; no enviar sus valores al chat. Antes de leer, Developer solicitará acuse de Coordinator |
| Definir evidencia del SP sin usar `MarVirtualDb_Dev` | PO (Vladimir) | Bloqueado; el SP inalterado requiere ese nombre de base (error 51600), que está prohibido por esta instrucción | Decidir una vía autorizada que conserve el SP/policy intactos y no use esa base; si no existe, mantener la comprobación integral del SP bloqueada |
| T040 — preparar las identidades/runtime DEV-QA | Developer | PARTIAL solo por prueba estática 2/2; BLOCKED para endpoint, login y validación completa hasta resolver reader y estrategia SP | Reanudar tras los prerrequisitos; conservar autorización normal, aislamiento local, default-off y exclusión de Release; entregar URL segura a Tester |
| T003 — Google normal | Coordinator | Pendiente separado; no validado por el harness | Mantener aparte y reanudar por vía autorizada cuando corresponda |
| QA de identidad y alta | Tester | No iniciado; no hay runtime/URL/candidata | Probar en @Browser tras entrega verificable y gate `READY_FOR_QA`; QA AC-007-01..24 continúa 0/24 |

## Evento SDD-007-037 — cuentas de T040 aclaradas por el PO

- **Fecha/zona:** 2026-12-07T20:42:29-06:00, America/Mexico_City.
- **Decisión PO-007-DEV-014:** reutilizar solo las entradas ya existentes A-CHAT (`# Usuario ADMIN portal FARO (QA)`) y A-SIN-CHAT (`# Usuario SIN ACCEOS portal FARO (QA)`); no crear cuentas ni usar cuentas personales. Esta aclaración no añade permisos ni cambia policy/SP y no autoriza escrituras en DEV compartido.
- **Handoff:** Coordinator reactivó `developer_devqa_identity` en este mismo hilo para confirmar lector/mecanismo y avanzar pruebas sintéticas independientes. No esperar T003/Google. No leer SECRET hasta acreditar la vía autorizada y recibir acuse Coordinator.
- **Estado separado por cuenta:** A-CHAT — lector no disponible en runtime revisado; autenticación no intentada; permiso CHAT no comprobado. A-SIN-CHAT — lector no disponible; autenticación no intentada; denegación CHAT no comprobada. No se infiere el permiso por los nombres de las entradas.
- **Estado de entorno:** no existe runtime/URL DEV-QA. El SP vigente rechaza bases distintas de `MarVirtualDb_Dev` (51600); esa DB está expresamente prohibida, por lo que no se ejecutará ni cambiará el SP/policy. No se modificó código ni se escribieron datos. El test unitario previo 2/2 solo cubre policy estática en memoria.
- **Permiso/mecanismo puntual pendiente:** identificar el producto/canal SECRET autorizado y habilitar en `LAPTOP-IB8A5DHH` un lector para Developer con permiso exclusivamente **read-only** de esas dos entradas; en esta sesión no existen `Get-Secret*`, módulos SecretManagement/SecretStore ni herramienta equivalente visible. Los valores no se comparten aquí.
- **Snapshot previo del HMS:** `snapshots/CURRENT_TASK-v048.md`, SHA-256 `3F551986B19D3A90FDED633DB101BF2936C431B1C7CE036604B8229265665114`.
- **Snapshot previo de autorizaciones:** `snapshots/AUTHORIZATIONS-v010.md`, SHA-256 `0BF00A7CEFEE1ED97EF8E98004202D57DD4A0DE7804B11C7B746C79B7DF2AEE9`.

## Tabla vigente de seguimiento — SDD-007-037

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Continuar preparación local/harness sintético T040 | Developer | En curso en este hilo; solo unidad estática anterior 2/2; no hay endpoint ni autenticación de cuentas | Avanzar lo local e independiente sin leer SECRET, cambiar policy/SP ni usar `MarVirtualDb_Dev`; separar resultados y actualizar DEV_REPORT |
| Habilitar lector autorizado de las dos entradas SECRET | PO (Vladimir) | Bloqueado; producto/canal no identificado y no hay lector en `LAPTOP-IB8A5DHH` | Indicar el nombre exacto del mecanismo y habilitar permiso read-only limitado a A-CHAT y A-SIN-CHAT; no compartir valores. Developer pedirá acuse antes de leer |
| Verificar autenticación/acceso de A-CHAT | Developer | No intentado; depende del lector y del runtime aislado | Registrar autenticación y acceso CHAT por separado, con evidencia saneada; no inferir por el alias |
| Verificar autenticación/denegación de A-SIN-CHAT | Developer | No intentado; depende del lector y del runtime aislado | Registrar autenticación y denegación CHAT por separado; demostrar cero cambios, sin cambiar policy |
| Ejecutar SP normal bajo aislamiento prohibiendo la DB compartida | PO (Vladimir) | Bloqueado; SP inalterado exige `DB_NAME() = MarVirtualDb_Dev` | Mantener ese ensayo bloqueado hasta que el PO defina una vía autorizada compatible; no usar ni renombrar/clonar la DB o alterar el SP |
| T003 — login Google normal | Coordinator | Pendiente separado y no validado | Retomar por la vía autorizada cuando corresponda; no condiciona el trabajo local sintético |
| QA funcional SPEC007 | Tester | No iniciado, 0/24; sin runtime/URL/candidata y su runtime Browser sigue sin acceso al tab del Coordinator | Ejecutar solo con entrega exacta y gate `READY_FOR_QA`, en @Browser |

## Evento SDD-007-038 — revalidación del lector y estados por alias

- **Fecha/zona:** 2026-12-07T20:43:19-06:00, America/Mexico_City.
- **Developer DEV-007-011:** revalidó el entorno `LAPTOP-IB8A5DHH`: no hay `Get-Secret`, `Get-SecretInfo`, `Get-SecretVault`, módulos PowerShell SecretManagement/SecretStore ni lector autorizado en las herramientas disponibles. El producto/canal SECRET no está identificado en este chat. No instaló módulos, no adivinó el canal ni consultó valores.
- **Resultado individual:** A-CHAT / `# Usuario ADMIN portal FARO (QA)` — lector no disponible, autenticación no intentada, acceso CHAT no comprobado. A-SIN-CHAT / `# Usuario SIN ACCEOS portal FARO (QA)` — lector no disponible, autenticación no intentada, denegación CHAT no comprobada. No se crearon cuentas ni se usaron personales.
- **Acción puntual del PO:** indicar producto/canal SECRET y habilitar en esa laptop un lector aprobado con permiso read-only únicamente para esas dos entradas; Developer solicita acuse al Coordinator antes de leer. No enviar los valores al chat.
- **Entorno y autorización:** no hay endpoint, login, runtime ni URL DEV-QA. La policy/SP no se cambió. `Chat_AssertFaroAdmin` mantiene la guardia `DB_NAME()` para `MarVirtualDb_Dev`; esa base está prohibida y no se usó, por lo que el SP integral continúa bloqueado. La prueba previa 2/2 es solamente estática/en memoria.
- **Reporte dueño:** [DEV_REPORT.md](DEV_REPORT.md) SHA-256 `9326E39122B97DA4A6020341EF016EE40D1A7CFDE46C216832D982DA48628F1B`. La asignación independiente de revalidación quedó completada con T040 PARTIAL/BLOCKED; no hay PASS de identidad o integración.
- **Snapshot previo:** `snapshots/CURRENT_TASK-v049.md`, SHA-256 `CA19647CD04315E97278CC10A7FAEEE64344E518630FE637D38E0405EB9380E4`.

## Tabla vigente de seguimiento — SDD-007-038

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Habilitar lector autorizado de SECRET | PO (Vladimir) | Bloqueado en `LAPTOP-IB8A5DHH`; producto/canal no identificado, cmdlets/módulos ausentes | Indicar el producto/canal y habilitar lector con read-only limitado a las dos entradas; Developer pedirá acuse antes de leer; nunca compartir valores |
| Definir estrategia de prueba del SP intacto | PO (Vladimir) | Bloqueado: guard `DB_NAME()` exige `MarVirtualDb_Dev`, que está prohibida | Definir una evidencia compatible que no use esa DB ni cambie policy/SP; de lo contrario, conservar la prueba integral como bloqueada |
| Autenticar A-CHAT y comprobar acceso CHAT | Developer | No intentado; no hay lector ni runtime; no inferir permiso del alias | Tras habilitación del lector y entorno permitido, registrar autenticación/acceso por separado y evidencia saneada |
| Autenticar A-SIN-CHAT y comprobar denegación CHAT | Developer | No intentado; no hay lector ni runtime; no inferir denegación del alias | Tras habilitación, registrar autenticación/denegación separadas y demostrar cero cambios, sin modificar policy |
| Completar runtime/login T040 | Developer | PARTIAL por unidad estática 2/2; BLOCKED para endpoint, login, URL, integración y exclusión Release | Reanudar cuando los prerrequisitos anteriores queden resueltos; mantener control server-side, default-off, bind privado y sin producción |
| QA de T040 | Tester | No iniciado; sin endpoint/URL y QA funcional 0/24 | Verificar en @Browser solo después de handoff/candidata exactos y `READY_FOR_QA` |
| T003 — Google normal | Coordinator | Pendiente y separado de la vía local | Retomar por el mecanismo autorizado cuando corresponda; no esperar su resultado para el trabajo independiente ya completado |

## Evento SDD-007-039 — PO autoriza implementar login DevQA de A-CHAT

- **Fecha/zona:** 2026-12-07T20:49:41-06:00, America/Mexico_City.
- **Cambio de alcance:** PO-007-DEV-015 autoriza reemplazar únicamente la autenticación Google del perfil/compilación DevQA por login invitado para la cuenta ya existente A-CHAT. Se mantiene Google en Release/producción. No crear cuentas ni tocar la base compartida.
- **Archivo de credenciales:** se confirmó presencia de `.secrets/Credenciales.env` (gitignored) y de las dos secciones exactas con campos `userName`, `password`, `applicationCode`; el chequeo emitió solo nombres de secciones/campos, nunca valores. La implementación actual lee solo la sección A-CHAT en memoria; no imprime valores ni abre/conserva el texto completo del archivo en logs.
- **Atestaciones PO por cuenta (no resultados independientes):** A-CHAT = CHAT; A-SIN-CHAT = SIN CHAT. A-CHAT es la única usada ahora; A-SIN-CHAT no se lee ni autentica en esta fase.
- **Actualización SDD antes de código:** se actualizaron Plan, Tasks y test-plan para T040 y se añadió PO-007-DEV-015. Se conserva la prueba SP/QA integral como pendiente. Se ejecutará Analyze read-only antes de despacho Developer.
- **Guardas:** fuente `../API_dev`; sin conexión/consulta/escritura en DB compartida, sin modificación de policy/SP, sin deploy, commit o push. El login debe reutilizar el pipeline existente de usuario/sesión/permisos, quedar apagado por defecto, bind loopback y no existir en Release.
- **Estado de sesión:** no se ha autenticado A-CHAT en el producto ni se ha comprobado el acceso efectivo; el PO ha autorizado implementación y pruebas controladas con su entrada, pero las pruebas reales de API/SP quedan bloqueadas por entorno.
- **Snapshot anterior:** `snapshots/CURRENT_TASK-v050.md`, SHA-256 `2B2078BEE84D1FC6663A836AC137E2176E0D34247B4E2C3F2B391DF4886F4804`.

## Tabla vigente de seguimiento — SDD-007-039

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Ejecutar Analyze read-only del cambio T040 | Coordinator | Plan/Tasks/test-plan actualizados; selector SPEC007 | Comprobar consistencia, requisitos, tareas y controles antes del despacho de código |
| Implementar login invitado solo A-CHAT en DevQA | Developer | AUTORIZADO por PO-007-DEV-015; todavía sin cambio de código | Tras Analyze, sustituir solo Google en DevQA y reutilizar el pipeline actual de usuario/sesión/permisos; leer la sección exacta A-CHAT en memoria, sin valores en logs; probar con dobles y sin DB |
| Autenticar y comprobar acceso real de A-CHAT | Developer | No intentado; sin entorno API autorizado para resolver usuario/policy | Dejarse pendiente si exige conexión a DB compartida; registrar limitación y no afirmar acceso real por test mock |
| A-SIN-CHAT negativo | Developer | PO indica SIN CHAT; no autenticada/verificada, y esta fase no lee su entrada | Reservar para retest cuando se autorice el entorno y lector; no cargar esa sección ahora |
| Prueba SP y QA integral | Tester | No iniciado; SP exige DB compartida prohibida y no hay candidato/URL | Mantener bloqueados hasta entorno autorizado; Tester usa @Browser cuando se habilite |
| T003 — Google normal | Coordinator | Pendiente independiente; no condiciona T040 | Mantener resultado separado y sin inferir validación de Google |

## Evento SDD-007-040 — PO autoriza solo lectura DEV para login A-CHAT

- **Fecha/zona:** 2026-12-07T20:55:09-06:00, America/Mexico_City.
- **Decisión PO-007-DEV-016:** Developer puede leer los datos de DEV que requiera la ruta existente de autenticación/sesión/roles para validar A-CHAT, sin escrituras. Esta autorización limita/supera el no-acceso a DB de PO-015 solo en cuanto a la lectura necesaria para login.
- **Límites explícitos:** ningún DDL/DML, alta de compañías, actualización de last-login/datos u otros efectos; no crear cuentas; no ejecutar el SP de alta de compañías; no cambiar policy/SP ni desplegar. Si el flujo emite una escritura, detenerlo. No utilizar A-SIN-CHAT todavía. QA integral permanece bloqueada.
- **Atribuciones:** PO indicó A-CHAT=CHAT y A-SIN-CHAT=SIN CHAT; son atestaciones del PO, no verificaciones independientes. Solo A-CHAT queda autorizada ahora para login controlado.
- **Artefactos actualizados:** Plan, Tasks y test-plan restringen T040 a A-CHAT, consumo de su sección exacta en `.secrets/Credenciales.env`, login DevQA local/loopback y lecturas DEV necesarias sin DML. A-SIN-CHAT queda para retest posterior. La prueba de SP registro y los 24 AC siguen aparte.
- **Guardas de secretos:** parser/lector no debe imprimir el archivo ni valores. En el primer chequeo, Coordinator emitió únicamente presencia de encabezados y nombres de campos; no mostró valores.
- **Snapshot previo de AUTHORIZATIONS:** `snapshots/AUTHORIZATIONS-v013.md`, SHA-256 `2735D17B30AE3FC076FF423E48CAF385A23B67099A444B96A2A899B85A1F51E3`.
- **Snapshot previo del HMS:** `snapshots/CURRENT_TASK-v052.md`, SHA-256 `D688B1D6CC2600B2D8B56A7A6E77B87D7CB5C11D1C3781CCB16033DE89DD9948`.

## Tabla vigente de seguimiento — SDD-007-040

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Analyze read-only de T040 | Coordinator | Plan/Tasks/test-plan actualizados para lectura DEV y A-CHAT únicamente | Ejecutar la comprobación de consistencia antes del despacho de código |
| Implementar login invitado DevQA | Developer | Autorizado; no iniciado tras PO-016; solo A-CHAT | Después de Analyze, sustituir el proveedor Google solo en DevQA, usar el lector exacto de A-CHAT y delegar al pipeline existente; detenerse ante cualquier escritura |
| Validar A-CHAT | Developer | Autenticación/acceso reales no comprobados; el PO sí atestigua CHAT; hay permiso read-only DEV | Probar login y resolución de usuario/sesión/roles con lecturas únicamente; registrar login y acceso CHAT por separado; si llama procedimiento, comprobar primero que no escriba |
| A-SIN-CHAT | Developer | PO atestigua SIN CHAT, sin autenticación independiente; diferida por decisión de fase | Reservar su sección y retest para más adelante; no leer/usar ahora |
| SP de registro y QA integral AC-007-01..24 | Tester | Pendientes; esta tarea no ejecuta el SP de alta ni entrega candidata integral | Mantener bloqueados hasta disponer de entorno autorizado y handoff exacto |
| T003 — Google normal | Coordinator | Pendiente separado y no condiciona la fase | Continuar aparte según lector/browser autorizado |

## Evento SDD-007-041 — Analyze read-only y despacho T040

- **Fecha/zona:** 2026-12-07T20:57:16-06:00, America/Mexico_City.
- **Analyze:** finalizado en modo read-only tras seleccionar SPEC007 y revisar Constitution, SPEC/Plan/Tasks/test-plan. Sin hallazgos críticos de consistencia: DevQA sustituye Google solo en desarrollo; Release conserva Google; la fase usa A-CHAT primero y deja A-SIN-CHAT para retest; la regla read-only DEV y el límite de cero escrituras aparecen coherentes; el SP de alta y QA integral siguen pendientes. La puerta de detener si auth tiene efectos de escritura permanece explícita.
- **Cobertura:** 29 FR y 8 SC identificados; todos aparecen mapeados en la matriz de pruebas (29/29, 8/8). 40 Tasks totales, 3 completadas; 24 casos AC preservados; T040-U01..U05 son checks de preflight fuera del conteo AC. Selector SPEC007 confirmado por check-prerequisites; no hay extensión hooks.
- **Análisis de riesgo abierto:** antes de ejercer A-CHAT en API, Developer debe inspeccionar código de resolución de usuario/sesión/roles y confirmar que ningún tramo escribe; un login que actualice last-login/auditoría detiene la prueba. El acceso a CHAT se comprobará por separado; cualquier SP invocado debe ser de solo lectura. No correr SP de alta.
- **Despacho:** T040 asignada a Developer en este hilo con A-CHAT solamente, credenciales consumidas de la sección exacta y sin valores en output, autenticación/login de DevQA, pipeline vigente, build Release negativo, host loopback y lecturas autorizadas únicamente. No deploy/commit/push ni usar A-SIN-CHAT.
- **Snapshot anterior:** `snapshots/CURRENT_TASK-v053.md`, SHA-256 `6BF7DBCC946FECC631850C93FBF60AE932B15F61BCB75F6D5840D593DBEAC1D8`.

## Tabla vigente de seguimiento — SDD-007-041

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| T040 — login DevQA A-CHAT | Developer | Asignado tras Analyze y PO-015/016; aún no hay entrega de código/prueba | Implementar login DevQA y preservar autenticación/usuario/sesión/permisos existentes; validar A-CHAT por separado y detener ante cualquier escritura |
| Verificar Chat authorization con A-CHAT | Developer | Pendiente de login y de confirmar por inspección que el control normal no escribe | Registrar resultado de login y acceso CHAT separadamente; usar control vigente solo read-only; no llamar SP de alta |
| Retest negativo A-SIN-CHAT | Developer | No iniciado por alcance actual A-CHAT primero; PO atestigua “SIN CHAT” pero no se comprobó | Diferir hasta la siguiente fase autorizada; no leer su sección ahora |
| SP de alta y QA integral AC-007-01..24 | Tester | Pendientes; no hay candidata y el entorno no autoriza el SP/recorrido integral | Reabrir cuando exista entorno autorizado; QA WEB mediante @Browser tras handoff exacto |
| T003 — Google normal | Coordinator | Pendiente y separado | Continuar aparte; su resultado no bloquea la implementación DevQA |

## Evento SDD-007-042 — login A-CHAT bloqueado por escrituras de sesión

- **Fecha/zona:** 2026-12-07T20:59:14-06:00, America/Mexico_City.
- **Hallazgo Developer:** antes de leer secretos, inspeccionó la ruta `LoginWithGoogle`. El pipeline llama `SaveRefreshTokenAsync` → `[security].[Auth_SaveRefreshToken]` (INSERT en `security.RefreshTokens`) y `LogLoginAsync` → `[security].[Auth_LogLogin]` (UPDATE de `security.Users.LastLoginAt`). Con PO-016, que autoriza solo lectura DEV, queda prohibido ejecutar esos efectos en la base compartida. No se leyó `.secrets/Credenciales.env`, no se invocó Google/API/Chat, no se accedió a SQL y no hubo cambios de código.
- **Estado por cuenta:** A-CHAT — el PO la identifica como CHAT; autenticación no intentada, acceso no comprobado. A-SIN-CHAT — el PO la identifica como SIN CHAT; no usada, autenticación/acceso no comprobados.
- **Estado funcional:** no se puede validar el login real conservando el pipeline si persisten solo lectura DEV; no hay endpoint/login A-CHAT probado. El SP de alta y el QA integral permanecen diferidos. No se modificó la política ni se creó cuenta.
- **Acción solicitada al PO:** decidir si autoriza un almacén de sesión local DEV-QA aislado que permita esos dos efectos con una copia local del registro A-CHAT, sin crear ni modificar la cuenta en DEV compartido. Si no, el login real queda bloqueado hasta otro entorno autorizado.
- **Trabajo independiente:** Developer tiene asignado implementar y probar solamente el lector de la sección A-CHAT usando fixtures sintéticos en memoria; no abrir `.env` real ni endpoint/login mientras siga este gate.
- **Reporte Developer:** [DEV_REPORT.md](DEV_REPORT.md), sección DEV-007-012, SHA-256 `D7A65ECA62E6DC2DAB70FF118EDE15FD40955861BE6BC08BAF74F63CC7402379`.
- **Snapshot previo:** `snapshots/CURRENT_TASK-v054.md`, SHA-256 `DEBEDBB9B59C63FD1E88111FF7E7346C8C6378D7AC813EE702E55CCBABDE7493`.

## Tabla vigente de seguimiento — SDD-007-042

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Preparar lector seguro A-CHAT | Developer | En curso; aislado de credenciales reales, login y DB | Implementar parser exacto por encabezado/campos y unit tests con valores sintéticos; no leer el archivo real ni emitir valores |
| Autorizar almacén local para las dos escrituras de sesión | PO (Vladimir) | Pendiente; el pipeline actual inserta refresh token y actualiza LastLoginAt; la autorización DEV vigente es read-only | Confirmar si permite guardar esos efectos solo en un almacén aislado con copia local de A-CHAT, sin cuentas ni writes en DEV compartido; si no, dejar login real bloqueado |
| Login y acceso CHAT de A-CHAT | Developer | BLOCKED; autenticación no intentada y acceso no comprobado | No ejecutar hasta resolver el almacén de sesión; luego revalidar cuenta/sesión/roles respetando autorización y sin llamar SP de alta |
| A-SIN-CHAT | Developer | Diferida; autenticación/acceso no comprobados | No leer ni usar hasta la fase negativa autorizada |
| SP de alta y QA integral AC-007-01..24 | Tester | Pendientes; sin candidata/entorno QA autorizado | Mantener bloqueados hasta autorización, candidata y handoff; WEB por @Browser |
| T003 — Google normal | Coordinator | Pendiente separado | Continuar fuera de T040; el bloqueo actual es por escrituras del pipeline, no por Google |

## Evento SDD-007-043 — PO decide reutilizar el acceso normal de HINEBA para ELFARO

- **Fecha/zona:** 2026-12-07T21:04:48-06:00, America/Mexico_City.
- **Decisión PO-007-DEV-017:** «utiliza lo que hay es el mismo LOGIN que HINEBA»; «Sigue el flujo normal como si fuera el ACCESO aHINEBA solo que personalizalo para ELFARO pero todo igual»; «no inventes nada utiliza lo que hay y como lo hace». El PO confirmó que el API está en DEV.
- **Comprobación documental del Coordinator:** HINEBA ya consume el contrato común `POST /api/Auth/login` desde `D:\Proyectos\Hineba\PlataformaWeb\src\app\features\login\services\login-api.service.ts`; el API fuente identificado es `D:\Proyectos\API_dev\Mantarraya.Auth.Api\Controllers\AuthController.cs`. Esto prueba reutilización del contrato en HINEBA, no autenticación de A-CHAT ni estado de DEV.
- **Alcance actualizado:** Plan, Tasks y test-plan ahora ordenan reutilizar el acceso normal para ELFARO y eliminar la propuesta de login invitado/DevQA de T040. No se modifica HINEBA ni se crea ruta, proveedor, endpoint, cuenta o permiso alterno. Solo se usa A-CHAT por ahora.
- **Efectos autorizados:** el PO permite el mismo almacén DEV para las escrituras estándar del login normal (last-login/refresh-token). PO-017 reemplaza la restricción read-only previa únicamente para esas escrituras rutinarias de autenticación; no autoriza otros DML, el SP de alta de compañías, cambios de usuario/rol/permiso, migraciones o despliegue.
- **Estado real:** A-CHAT todavía no autenticada; el acceso efectivo al CHAT tampoco comprobado. A-SIN-CHAT no se usa en esta fase. El SP de registro y QA integral AC-007-01..24 siguen pendientes. T003 Google queda separada.
- **Snapshots previos:** Plan `snapshots/plan-v011.md`, SHA-256 `403999BD9767F841AC8E63A1937380ACFE903813EAC7E2D45330B278105914E4`; Tasks `snapshots/tasks-v015.md`, SHA-256 `3EC7B2D416D473B86A74FAD468CBD237D2365BE25AC7E90CB45C7C9979565F7E`; test-plan `snapshots/test-plan-v001.md`, SHA-256 `7819B60D89879B9DE7829FF48953699B64A98A3152981D9F2F76C0A640754D8D`; AUTHORIZATIONS `snapshots/AUTHORIZATIONS-v014.md`, SHA-256 `6EEF2EE0441E755CF1EDA7A7EF8E6AD60FBFEED9BAB6E02E9D676D4468DF4B03`; CURRENT_TASK `snapshots/CURRENT_TASK-v055.md`, SHA-256 `9D0E6CE265D8BFCF0E4EA8DE68B20EA30DEFF5BCD976D0C4533F0A427B154951`.

## Tabla vigente de seguimiento — SDD-007-043

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Ejecutar T040: acceso normal de HINEBA personalizado para ELFARO | Developer | AUTORIZADO por PO-007-DEV-017; contrato `POST /api/Auth/login` identificado; A-CHAT aún sin autenticación | Inspeccionar el flujo UI HINEBA y la pantalla Faro; reutilizar el patrón sin modificar HINEBA, consumir solo A-CHAT sin exponer valores, usar `applicationCode=ELFARO`, validar login y permiso CHAT separadamente. Solo efectos de sesión estándar en DEV; no SP/alta de compañía |
| QA formal de acceso y flujo | Tester | No inicia hasta handoff/candidata y preflight del bloque; @Browser debe ser accesible en su propio runtime | Cuando T040 esté listo, cotejar acceso en @Browser; ejecutar AC solo cuando `READY_FOR_QA`; no usar sesión personal ni credenciales en evidencia |
| Probar alta/SP funcional de compañías | Developer | Pendiente; no forma parte de la comprobación de login T040 | Esperar gates de datos/API autorizados y destino del SDD; no ejecutar SP ni crear compañías durante T040 |
| Revalidar identidades negativas y Google T003 | Developer / Coordinator | A-SIN-CHAT diferida; T003 separada | Retomar en la fase/gate documentado con resultados por cuenta separados |
## Evento SDD-007-044 — preflight @Browser propio de Tester

- **Fecha/zona:** 2026-12-07T21:08:00-06:00, America/Mexico_City.
- **Comprobación de Tester en este mismo hilo:** el runtime CUA reinició su kernel y `cua.getState()` no expuso iab; solo mostró Chrome con perfil personal `vladimir`, que no usó. Al intentar `cua.getTab({url:"http://localhost:4200/login"},{browser:"iab"})`, recibió literalmente `Browser is not available: iab`. No navegó, no inició sesión y no usó credenciales. La apertura que Coordinator vio en su runtime no prueba acceso en el de Tester.
- **Estado QA:** sin comprobación de cuenta, flujo, UI ni alta. El preflight es solo disponibilidad del navegador, no PASS de Tester ni AC de SPEC007.
- **Snapshot previo:** `snapshots/CURRENT_TASK-v056.md`, SHA-256 `1CFBB5D2A7EED64F772C1F309B41AEA71C441A22CD8550529BCF416A4E56294E`.

## Tabla vigente de seguimiento — SDD-007-044

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Mapear el acceso existente HINEBA/Faro en modo solo lectura | Developer | En curso tras PO-017; no editar código ni autenticar hasta completar Analyze y aclarar si invitado es A-CHAT por login normal o la ruta GUEST existente | Identificar archivos, clases, secuencia UI y handler actual; reportar fuentes sin abrir SECRET ni cambiar API |
| Definir la semántica de «invitado» para T040 | PO (Vladimir) | Aclaración solicitada; PO indicó que sí será invitado, solo DEV, y seguirá el flujo de HINEBA; no está definido si credenciales A-CHAT por login normal o branch API anónimo GUEST | Confirmar la alternativa solicitada en el chat; no compartir credenciales |
| Habilitar @Browser en el runtime de Tester | PO (Vladimir) | Bloqueado: `Browser is not available: iab`; solo Chrome personal aparece y Tester no lo utilizó | Hacer accesible un tab integrado en el runtime propio de Tester o habilitar su navegador @Browser |
| QA T032 y casos AC-007-01..24 | Tester | Bloqueado por runtime @Browser y por candidata/handoff aún no disponible | Esperar que el preflight confirme control; luego ejecutar solo tras `READY_FOR_QA` |
| Alta/SP funcional | Developer / Tester | Pendiente independiente de T040 | No ejecutar SP ni guardar compañías hasta cumplir gates y usar candidata autorizada |
## Evento SDD-007-045 — PO aclara invitado A-CHAT con login normal DEV

- **Fecha/zona:** 2026-12-07T21:14:42-06:00, America/Mexico_City.
- **Decisión PO-007-DEV-018:** el invitado es A-CHAT, autentica por login normal en DEV, y el flujo sigue HINEBA. Se agrega solo en Faro DEV un formulario de prueba basado en la plantilla/flujo existente; Release conserva el acceso actual. No usar la rama API anónima `GUEST`, no crear endpoint ni modificar API/HINEBA.
- **Mapa técnico de Developer (solo lectura):** HINEBA usa `PlataformaWeb/src/app/features/login/pages/login-page/login-page.component.{ts,html,css}`, `components/login-form/login-form.component.{ts,html,css}`, `models/login.models.ts`, `services/login-api.service.ts`, `core/auth/session.service.ts` y `screen-access.resolver.ts`. Clases: `.login-shell`, `.site-header`, `.login-card`, `.brand-panel`, `.form-panel`, `.login-form-content`, `.form-heading-row`, `.visual-fields`, `.field-group`, `.input-visual`, `.eye-button`, `.submit-button`, `.support-note`. Faro ya tiene `MarVirtualWeb/src/app/features/login/pages/login-page.{ts,html,scss}`, `core/auth/auth-session.service.ts`, interceptor y configuración DEV `/api`; la adaptación debe reutilizar esa sesión y basarse en el formulario HINEBA.
- **API DEV:** GET a Swagger `/swagger/Auth/swagger.json` respondió 200 y documenta `POST /api/Auth/login` con `userName`, `password`, `applicationCode`, respuestas 200/400/401/500. GET al endpoint `/api/Auth/login` respondió 405. No se hizo POST, no se intentó login ni se leyeron secretos. Esto acredita disponibilidad documental del API, no autenticación A-CHAT.
- **Hallazgo de alcance:** el formulario Dev-only debe ser ausente en Release; producción no cambia. Conservar el endpoint `POST /api/Auth/login`, `AuthSessionService` de Faro, validación normal de identidad/sesión/claims y autorización del CHAT. Únicos writes aprobados: efectos estándar login en el almacén DEV. Nada de SP/alta de compañía, DML adicional, policy, despliegue, cuenta personal ni A-SIN-CHAT.
- **Preflight Tester:** turno de Tester recibió `Browser is not available: iab`; `getState()` mostró solo Chrome personal de Vladimir, que no usó. Sin interacción, login o QA. La apertura en el runtime de Coordinator no acredita acceso de Tester.
- **Estado por identidad:** A-CHAT — login no probado, acceso CHAT no comprobado. A-SIN-CHAT — no usado, no probado. No hay PASS QA ni prueba funcional de SPEC007.
- **Artefactos actualizados:** Plan/Tasks/test-plan y AUTHORIZATIONS incorporan PO-018 y la distinción identidad invitada vs. login anónimo. Se requiere Analyze read-only antes de READY_FOR_DEV.
- **Snapshot previo:** `snapshots/CURRENT_TASK-v057.md`, SHA-256 `2F90FB84B26697E5186F331D9501311BD7801DADA10AEC21D6ED11C066A0E954`.

## Tabla vigente de seguimiento — SDD-007-045

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Analyze del cambio PO-018 antes de código | Coordinator | Clarificación registrada; paquete actualizado; selector SPEC007 | Verificar coherencia SPEC/Plan/Tasks/test-plan, cobertura y límites Dev-only/login normal; luego publicar `READY_FOR_DEV` |
| Implementar formulario invitado A-CHAT en Faro DEV | Developer | Fuente HINEBA/Faro mapeada; no se cambió código ni se leyó SECRET; espera Analyze | Adaptar la UI existente de Faro con clases/secuencia HINEBA, reutilizar `AuthSessionService` y endpoint normal, excluir del Release; validar A-CHAT tras `READY_FOR_DEV` |
| Habilitar @Browser propio de Tester | PO (Vladimir) | Tester no ve iab y obtiene `Browser is not available: iab`; no usó Chrome personal | Adjuntar tab local DEV al runtime integrado de Tester o habilitar @Browser de su runtime |
| QA de T040 y los 24 AC | Tester | Sin candidato/handoff y sin @Browser accesible; 0 comprobaciones funcionales | Esperar T040 lista, preflight y `READY_FOR_QA`; QA WEB en @Browser |
| SP/alta de compañías | Developer / Tester | No es parte de T040; no hubo alta ni llamada SP | Mantener pendiente hasta satisfacer el gate de datos/API de SPEC007 |
## Evento SDD-007-046 — Analyze PO-018 completo y T040 READY_FOR_DEV

- **Fecha/zona:** 2026-12-07T21:16:00-06:00, America/Mexico_City.
- **Analyze:** selector `.specify/feature.json` y `check-prerequisites.ps1` resuelven al mismo feature `specs/007-alta-compania-chat` tras normalizar ruta; no existe `.specify/extensions.yml` ni hooks previos. Revisión read-only de Constitution y spec/Plan/Tasks/test-plan actualizado: 29/29 FR y 8/8 SC con cobertura, 40 tareas y 24 AC conservados, 6 comprobaciones T040 fuera de AC. No se identificó hallazgo crítico ni inconsistencia bloqueante entre PO-018 y los artefactos. T040 mantiene formulario solo Dev, A-CHAT por flujo normal HINEBA/AuthSessionService/`POST /api/Auth/login`, Release intacto, no API/HINEBA changes, no branch anónimo, no permisos extra; el SP de alta y QA integral siguen fuera. La limitación del @Browser de Tester es preflight de ejecución QA, no bloquea preparación/implementación de T040.
- **READY_FOR_DEV:** solo para B-007-006/T040 conforme a PO-007-DEV-018. No habilita ejecución SQL, SP de alta, escritura de compañías, despliegue ni QA de los 24 AC.
- **Fuentes verificadas por mapa Developer (sin edición):** pantalla HINEBA y clases/componentes listadas en SDD-045; Faro existente `features/login/pages/login-page` y `AuthSessionService`. Swagger DEV responde y documenta el contrato `POST /api/Auth/login`; no se envió login, no se leyó SECRET, no se autenticó A-CHAT y no se probó autorización CHAT.
- **Bloqueo QA separado:** Tester no puede controlar iab (`Browser is not available: iab`); no interactuó con la sesión. Candidata/QA del alta permanecen bloqueadas.
- **Snapshots previos:** `snapshots/spec-v011.md` SHA-256 `78846094D3145C2274595CB722E5234536A3409CF38DBB8EA79BD7D18F419C2D`; `snapshots/plan-v013.md` SHA-256 `6658B13F62E82BA88530EF02BE829A4EC3F48B7104DF6EC960BA2F3F935EA0A`; `snapshots/tasks-v017.md` SHA-256 `EFD863A1D23296036A5951B17AF4832024D09AA38320C5432970E14A85C68C89`; `snapshots/test-plan-v003.md` SHA-256 `A5287527C8AABCFB23CAAADDEB08EFC2077915744E63D5AB1EEDA1422502C8`; `snapshots/AUTHORIZATIONS-v016.md` SHA-256 `B5A04DAFBBDA0F748F5392C02F3AB8191C479B4422425F65E5D6D2A44B9C53E`; `snapshots/CURRENT_TASK-v058.md` SHA-256 `066CF64F31216BA12A1664A243CFD6A2288DD771C144AA13B4C6B69671A73`.

## Tabla vigente de seguimiento — SDD-007-046

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Implementar T040: invitado A-CHAT en Faro DEV | Developer | READY_FOR_DEV tras Analyze PO-018; fuente HINEBA/Faro mapeada, sin código/login ni lectura SECRET | Adaptar formulario UI en Faro DEV con los recursos/clases HINEBA; reutilizar `AuthSessionService` y login normal API; validar applicationCode sin exponer; ocultar superficie en Release. Luego probar A-CHAT y permiso CHAT por separado; solo writes estándar de sesión DEV |
| Habilitar @Browser en el runtime de Tester | PO (Vladimir) | Tester obtiene `Browser is not available: iab`; no usó Chrome personal | Adjuntar/habilitar el navegador integrado para que Tester controle la pestaña local Faro |
| Preflight QA WEB T040 / SPEC007 | Tester | BLOCKED hasta acceder a @Browser y recibir handoff; aún no hay candidata ni resultado funcional | Confirmar acceso propio al tab sin login primero; tras handoff, ejecutar pruebas desde @Browser y no usar sesión personal |
| Trabajo backend/SP del alta y los 24 AC | Developer / Tester | Sin cambios ni escrituras de compañía; B002/B004 y QA siguen en sus gates | Continuar cuando preflight/candidata/datos de SPEC007 estén autorizados; nunca usar T040 para invocar el SP de alta |
| A-SIN-CHAT y Google T003 | Developer / Coordinator | No usados, no validados en este tramo | Mantenerlos separados; reabrir por su tarea y puerta propias |
## Evento SDD-007-047 — corrección de hashes de snapshots en SDD-046

- **Fecha/zona:** 2026-12-07T21:17:30-06:00, America/Mexico_City.
- **Corrección:** al verificar en disco, los hashes SHA-256 transcritos en SDD-046 estaban truncados/diferían en su tramo final. Los hashes válidos son: `snapshots/spec-v011.md` `78846094D3145C2274595CB722E5234536A3409CF38DBB8EA79BD86F158C67DA`; `snapshots/plan-v013.md` `6658B13F62E82BA88530EF02BE829A4EC3F48B7104DF6EC960BA200B030D2D3B`; `snapshots/tasks-v017.md` `EFD863A1D23296036A5951B17AF4832024D09AA38320C5432970E02645504341`; `snapshots/test-plan-v003.md` `A5287527C8AABCFB23CAAADDEB08EFC2077915744E63D5AB1EEDAED3D45715E0`; `snapshots/AUTHORIZATIONS-v016.md` `B5A04DAFBBDA0F748F5392C02F3AB8191C479B4422425F65E5D6DD12FF633458`; `snapshots/CURRENT_TASK-v058.md` `066CF64F31216BA12A1664A243CFD6A2288DD771C144AA13B4C6B6918F954882`.
- **Alcance:** solo se corrige la referencia de evidencia, no el análisis, la decisión, los artefactos ni los estados de SDD-046.

## Tabla vigente de seguimiento — SDD-007-047

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Implementar T040: invitado A-CHAT en Faro DEV | Developer | READY_FOR_DEV; fuentes mapeadas y Analyze concluido; A-CHAT aún sin login | Implementar formulario Dev-only basado en HINEBA, usar `AuthSessionService` y login normal API, exclusión Release y manejo seguro de A-CHAT |
| Habilitar @Browser al runtime de Tester | PO (Vladimir) | `Browser is not available: iab`; Tester no usó Chrome personal | Hacer visible el navegador integrado para que Tester confirme control del tab |
| QA WEB | Tester | Bloqueado por @Browser/candidata; 0/24 casos | Ejecutar por @Browser tras handoff y `READY_FOR_QA` |
| SP/alta de compañías | Developer / Tester | No ejecutado en T040 | Mantenerlo separado y esperar gates específicos del bloque funcional |
## Evento SDD-007-048 — T040 entregada técnicamente; QA de Tester pendiente

- **Fecha/zona:** 2026-12-07T21:42:41-06:00, America/Mexico_City.
- **Entrega Developer:** [DEV_REPORT.md](DEV_REPORT.md), SHA-256 `6A006C69A863F32271D18054E8C03B8FE179DD32270594FAFB9E88D8A66893E8`, apartado DEV-007-013. T040 marcada completa en `tasks.md`; B-007-006 implementación técnica terminada. No se modificó HINEBA ni API, no se desplegó y no se hizo commit/push. Los parsers de login Dev de la propuesta anterior fueron retirados por Developer; ambos paths ya no existen.
- **Implementación Faro:** formulario de invitado visible solo en build Development, basado en la presentación HINEBA y personalizado para ELFARO. Usa `DevLoginSessionService` para enviar el `POST /api/Auth/login` existente y entrega su respuesta a `AuthSessionService`; no replica almacenamiento/refresh/logout. Production usa rutas/plantilla Google dedicadas. El escaneo de Release encontró Google y no encontró formulario, controles, clase de servicio ni ruta de login Dev.
- **Builds:** Development y Production terminaron exit 0. Release mantiene avisos de presupuesto: bundle inicial 509.54 kB (9.54 kB sobre 500 kB), `login-page.scss` 6.12 kB (2.12 kB sobre 4 kB) y `access-admin-page.scss` 5.54 kB (1.54 kB sobre 4 kB). No hay despliegue ni resultado visual de Tester.
- **A-CHAT, separada:** se consumió solo la entrada exacta A-CHAT en memoria y su `applicationCode` coincidió con ELFARO. Login normal a API DEV HTTP 200; `/api/Auth/my-screens` HTTP 200 con `ACCESOS_SISTEMAS`; endpoint de conversaciones protegido por policy CHAT HTTP 200. El SP `Chat_ListConversations` se revisó como SELECT. Hubo dos inicios normales porque el primer estado de respuesta de la consulta no se pudo observar; ambos tuvieron solo los efectos estándar last-login/refresh-token ya autorizados por PO. Sin token, contraseña, email completo ni cuerpos en el informe. No se usó A-SIN-CHAT, no se llamó al SP de alta y no se creó compañía.
- **Alcance de resultado:** autenticación y permiso CHAT de A-CHAT comprobados técnicamente por Developer, no QA independiente. Aún falta cotejo visual en @Browser propio de Tester; su último intento recibió `Browser is not available: iab`, vio solo Chrome personal que no usó, y no interactuó con sesión alguna. QA funcional de SPEC007 sigue 0/24.
- **Snapshots previos al registro:** `snapshots/tasks-v018.md` SHA-256 `EFD863A1D23296036A5951B17AF4832024D09AA38320C5432970E02645504341`; `snapshots/CURRENT_TASK-v059.md` SHA-256 `33A64DEDD2F10E35FE26C74C09D0C5D8BFA60466D0B49E0E1CC010EE2638380B`.

## Tabla vigente de seguimiento — SDD-007-048

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Habilitar @Browser para Tester en este hilo | PO (Vladimir) | Bloqueo exacto: `Browser is not available: iab`; Tester no usa Chrome personal | Hacer accesible/adjuntar el tab local `http://localhost:4200/login` al runtime propio de Tester; no enviar credenciales por chat |
| Cotejo independiente del acceso Dev y @Browser | Tester | Pendiente; desarrollo y acceso A-CHAT ya verificados, pero no hay control de navegador en su runtime | Primero confirmar encabezado/control del tab sin alterar la sesión; después cotejar la UI y emitir su propio dictamen |
| QA del alta y regresión SPEC006 | Tester | 0/24 AC; no hay candidata/handoff funcional, no se creó compañía | Esperar `READY_FOR_QA`, gates de datos/API y @Browser; ejecutar casos con datos sintéticos y reportar cada uno |
| Continuar tareas independientes de SPEC007 | Coordinator / Developer | T040 completada; restante trabajo conserva los gates T002/T003/T004 y B002/B004 | Reconciliar CURRENT_TASK y asignar solo tareas cuyo proveedor/destino esté autorizado; no ejecutar SP ni escribir compañías durante el QA de login |
| A-SIN-CHAT y Google T003 | Developer / Coordinator | No usados/no validados en este tramo | Mantenerlos separados y reabrir por sus tareas y puertas propias |
## Evento SDD-007-049 — acceso QA A-CHAT reasignado a Developer

- **Fecha/zona:** 2026-12-07T21:52-06:00, America/Mexico_City.
- **Decisión del PO:** el bloqueo de transferencia segura A-CHAT→@Browser se reasigna a Developer, no al PO. El objetivo es que Tester autentique A-CHAT desde sesión nueva con el login normal ELFARO DEV y pueda repetirlo sin intervención de Vladimir.
- **Antecedente independiente:** Tester confirmó la pantalla `/login` en IAB; el portapapeles virtual no recibió el valor preparado desde Windows (`Browser Use virtual clipboard has no data to paste`). El evaluador de la página informó `TypeError: fetch is not a function` antes de pedir o devolver credenciales. No se envió login ni se comprobó CHAT. Evidencia saneada: `TEST_REPORT.md`, sección “Retest de acceso A-CHAT en @Browser”.
- **Asignación:** Coordinator envió a Developer una tarea de mecanismo autorizado SECRET→@Browser. Debe conservar el login/API normal, sesión/autorización del servidor y permisos actuales; no introducir bypass, sesión preautenticada compartida, roles, cuentas ni cambios de policy. Secretos no se muestran en mensajes, código, logs, evidencia o capturas. Developer entregará URL DEV y pasos repetibles, evidencia saneada y sus límites; no ejecutará alta de compañía ni cerrará QA.
- **Siguiente consumidor:** Tester deberá repetir desde su propio runtime @Browser y una sesión nueva; distinguir autenticación de acceso CHAT; luego ejecutar los casos funcionales que cuenten con candidata y gates autorizados. La verificación técnica anterior de Developer no reemplaza ese dictamen independiente.
- **Estado QA:** ninguna credencial llegó al formulario en el retest de Tester; no hay resultado de autenticación/acceso Tester. No se crearon compañías ni se enviaron consultas. La matriz sigue en 0/24; A-SIN-CHAT, T003 y los demás gates conservan su estado previo.
- **Snapshot previo del HMS:** `snapshots/CURRENT_TASK-v060.md`, SHA-256 `10F22117D84EACB0FE5B0EEA99FE861F4C75DD9FF17ADCC4C29F4436A9EB2FEF`.

## Tabla vigente de seguimiento — SDD-007-049

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Preparar entrega autorizada A-CHAT desde SECRET al login normal en IAB | Developer | Asignado por PO; pendiente comprobar mecanismo soportado y dejar URL/pasos reproducibles | Revisar integración autorizada SECRET→@Browser disponible; si existe, preparar entrega segura que no exponga valores y verificar que la página DEV recibe el formulario normal; conservar autorización/API/policy actuales, sin altas |
| Repetir autenticación y acceso CHAT desde sesión nueva | Tester | Pendiente de entrega de Developer y de que @Browser esté accesible en su propio runtime | Abrir URL indicada, iniciar sesión A-CHAT por el login normal; registrar autenticación y permiso CHAT por separado; sin usar sesión del PO |
| Ejecutar casos funcionales de alta listos | Tester | Pendiente de sesión y gates/candidata; QA funcional sigue 0/24 | Continuar solo con los casos cuya candidata, preflight y datos estén autorizados; informar cada caso y conservar bloqueos individuales |
| Mantener T003 y QA A-SIN-CHAT separados | Coordinator / Tester | No cambian por esta reasignación | Conservar estados y no inferir resultados a partir de A-CHAT |


## Evento SDD-007-050 — Developer cierra la investigación del puente; persiste dependencia de entorno

- **Fecha/zona:** 2026-12-07T21:53-06:00, America/Mexico_City.
- **Entrega Developer:** [DEV_REPORT.md](DEV_REPORT.md), sección DEV-007-014, SHA-256 `9F387205EA4A1202528D4F0DA78837501738FC5FCDF8224C4865BD9262320D63`. Revisó el inventario del runtime: no hay lector `Get-Secret*` ni herramienta SECRET→@Browser/IAB. No leyó ni transfirió credenciales en esta asignación, no ejecutó login, no cambió app, API, sesión, permisos o UI. El GET de `http://localhost:4200/login` responde HTTP 200; el formulario dinámico y A-CHAT no fueron validados desde este turno.
- **Límite verificado:** pasar el valor como argumento de una operación de escritura lo expondría en actividad de herramienta; el evaluador IAB carece de `fetch`, y el portapapeles virtual no comparte los valores del host. No se habilitará una ruta alternativa que revele secretos o evada el login normal. Tester documentó esos errores en `TEST_REPORT.md`.
- **Resultado de asignación:** Developer completó la inspección pedida, pero el criterio de éxito de PO-049 no se alcanzó. No hay URL/pasos que permitan autenticación automática repetible todavía. La URL de login es la ya conocida; solo queda preparar la entrada A-CHAT mediante una integración del runtime que el entorno aún no provee.
- **Snapshot previo del HMS:** `snapshots/CURRENT_TASK-v061.md`, SHA-256 `6C185DD6D13B88F460CC2AFAD03C3483C8DFFC15A9A5CB59F40E7E44CE1FF5C2`.

## Tabla vigente de seguimiento — SDD-007-050

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Habilitar integración autorizada de SECRET al runtime IAB de Tester | Administrador/custodio existente del entorno Codex y SECRET (por identificar) | BLOQUEADO fuera del repo: no hay lector/bridge disponible; no se transmitieron credenciales | Proveer/habilitar una capacidad de secreto de un solo uso, limitada a la pestaña DEV/IAB de Tester, que rellene el login normal sin devolver valores a argumentos, mensajes, código, logs o capturas; no cambiar autenticación/policy |
| Probar el acceso de A-CHAT en sesión nueva | Tester | Pendiente de la integración anterior; Developer no hizo login en esta asignación | Abrir `http://localhost:4200/login` desde @Browser propio; usar SECRET por el mecanismo autorizado; registrar autenticación y permiso CHAT por separado |
| Ejecutar los casos funcionales listos | Tester | QA funcional permanece 0/24; candidata/gates del alta se conservan según HMS | Tras validar sesión, continuar únicamente los casos con candidata, preflight y datos autorizados; sin altas hasta gates de escritura |
| Resolver el acceso al runtime sin alterar login ni autorización | Developer | Investigación concluida; no puede crear un puente soportado desde el repo/runtime actual | Reanudar solo cuando el administrador habilite la integración; entonces entregar pasos reproducibles a Tester |


## Evento SDD-007-051 — remediación de T040 con entrada nativa al IAB del mismo chat

- **Fecha/zona:** 2026-12-07T22:03-06:00, America/Mexico_City.
- **Decisión:** PO-007-DEV-019 autoriza introducir usuario/contraseña A-CHAT en desarrollo y exige usar exclusivamente el navegador de este chat. Se detiene la propuesta de Chrome/runner externo. La tarea sigue en Developer, sin intervención rutinaria del PO.
- **Asignación efectiva:** enviada por `collaboration.send_message` al Developer activo en este chat: preparar helper local de un campo por vez desde SECRET al portapapeles nativo temporal, sin historial/sincronización; Tester usará CUA nativo sobre Codex para pegar en el IAB existente. No se copia la credencial a argumentos de herramientas, archivos de evidencia o mensajes; vaciar clipboard después de cada campo. No crear otro login ni modificar policy.
- **Separación de roles:** Developer prepara helper y smoke sintético; Coordinator revisa entrega; Tester en este hilo confirma IAB, nueva sesión, autenticación y autorización CHAT con evidencia propia. Su dictamen no se sustituye por el smoke previo DEV-007-013. El navegador de Tester en este hilo ya estuvo disponible en el retest anterior.
- **Snapshots previos:** `snapshots/CURRENT_TASK-v062.md` y `snapshots/AUTHORIZATIONS-v017.md`. Se conserva historial previo, incluidos bloqueos de bridge IAB; la ausencia de Get-Secret no impide el lector de archivo exacto ya autorizado.

## Tabla vigente de seguimiento — SDD-007-051

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Preparar carga segura A-CHAT en el IAB de este chat | Developer | En curso; PO-019 autoriza llenar el formulario DEV; se detuvo navegador externo | Entregar helper StageUsername/StagePassword/Clear de un campo por vez, sin valores en salidas, sin historial/sincronización y sin cambios producto/API |
| Verificar login desde sesión nueva y permiso CHAT | Tester | Pendiente del helper; solo @Browser de este chat | Ejecutar helper y pegar por CUA nativo en el formulario normal de ELFARO; limpiar clipboard; acreditar autenticación y permiso del servidor por separado |
| Continuar casos de alta listos | Tester | QA funcional pendiente de candidata/preparación de cada caso | Ejecutar casos disponibles; conservar bloqueos individuales y cero PASS heredados de Developer |

## Evento SDD-007-052 — login autónomo comprobado y procedimiento incorporado al SDD

- **Fecha/zona:** 2026-12-07T22:11-06:00, America/Mexico_City.
- **Entrega Developer:** DEV-007-015/016; helper `evidence/Stage-AChat-Clipboard.ps1`, SHA `7FC0DBCD2FECC311B492A4A2F0AEFD5DD2A3D253099FF549439C375E99DE4DB1`. No modificó autorización ni API.
- **Evidencia independiente Tester:** TEST-007-IAB-001 en `TEST_REPORT.md`, SHA al cierre de ejecución `FBA56E6BE442C746351D80043988BF94653225837C481DA9284A59DD996730E2`, y `evidence/TEST-IAB-AChat-20261207.json`. Primer login A-CHAT autónomo PASS y permiso CHAT comprobado por carga real del historial protegido. Sin valores de credenciales ni status HTTP inventado.
- **Resultados y límites:** AC03/04 PARTIAL de UI real (comando por ratón/Enter/Espacio, borrador conservado, aviso y no duplicación); la consulta ejercitada de AC21 FAIL por `El asistente no está disponible en este momento.`. Developer acreditó que la rama de fuente corresponde al proveedor después de autorización; no se observó código upstream. Alta/asignaciones no ejecutadas. Logout normal regresó `/login`; segundo login interrumpido por control del navegador.
- **Documentación pedida por el PO:** recurso reutilizable `handoffs/QA_LOGIN_DEV.md`, enlazado desde `handoffs/WORKFLOW.md`, quickstart y test-plan007. Documenta lector exacto, foco nativo (no basta click DOM), Probe, Username/Password/Clear, comprobaciones separadas y recuperación sin volver a pedir login manual del PO. Get-Secret/clipboard virtual/fetch no son dependencias de la vía comprobada.
- **Snapshots previos:** `handoffs/snapshots/WORKFLOW-v001.md`, `snapshots/QUICKSTART-v002.md`, `snapshots/test-plan-v004.md`, `snapshots/CURRENT_TASK-v063.md`. Ningún reporte ajeno reescrito; historial de fallos preservado.

## Evento SDD-007-053 — continuación del desarrollo y preparación paralela

- **Fecha/zona:** 2026-12-07T22:13-06:00, America/Mexico_City.
- **Fuente:** instrucción del PO «ahora si continua con el desarrollo del SPEC y terminalo». Rige el alcance aprobado PO-011 y las decisiones posteriores compatibles; no autoriza producción, commit/push ni cierre formal.
- **Despacho efectivo:** Developer backend (`developer_devqa_identity`) prepara proveedor SQL/API y pruebas representativas aisladas T005..008/T023 y rollback. Developer frontend (`developer_spec007_frontend`) prepara modelos/componente/ciclo T015..024, regresiones y harness contra el contrato aprobado. Developer fixture (`developer_spec007_fixture`) prepara T009/T025, manifiesto/verificador/reset y pruebas LocalDB propias. Los tres recibieron tareas por colaboración en este mismo chat; no se crean chats separados ni se mueve Tester a un runtime sin IAB.
- **Dependencias:** preparación de código y pruebas en memoria/LocalDB propias puede avanzar por contrato sin alterar datos compartidos. Esta orden operativa no levanta T004, aceptación visual T002 o candidata/API de B002/B004. Antes de migrar DEV, siguen exigibles compatibilidad/acuse de escritores externos, preflight autenticado y validación aislada. Antes de QA integral, candidata/handoff/fixture y acuse reales. Los agentes no marcan integración PASS por sus dobles.
- **Propiedad:** backend API_dev; frontend MarVirtualWeb; fixture tests del SPEC. Cada agente conserva evidencia DEV separada para evitar conflicto del reporte común. Coordinator posee artefactos SDD; Tester conserva su dictamen propio y el navegador de este chat.

## Tabla vigente de seguimiento — SDD-007-053

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Completar proveedor SQL/API y pruebas aisladas | Developer | En ejecución; contrato aprobado; T004 no autoriza migración todavía | Implementar T005..008/T023 y rollback; probar LocalDB representativa, unicidad/estados/vistas/revisiones/idempotencia sin tocar DEV compartida |
| Completar flujo Angular y confirmaciones originales | Developer | En paralelo; preparación contra contrato, integración pendiente de proveedor | T015..024: captura, resumen, aceptar/rechazar, recuperación y regresión006; no modificar login/permiso ni habilitar otras altas |
| Preparar fixture y verificador reproducibles | Developer | En paralelo; solo bases propias aisladas | T009/T025 Load/Verify/Reset con RunId/IDs exactos y controles, sin limpiar por prefijos ni crear identidades |
| Resolver gate de migración DEV | Coordinator | T004 PARTIAL: faltan acuses/compatibilidad de escritores no visibles y objetos finales | Conciliar nueva evidencia aislada con checklist SDD-022; no ejecutar T010 hasta acreditar condición de salida |
| Retest de consulta y casos listos | Tester | Login autónomo probado; disponibilidad del asistente e integración pendientes | Usar `handoffs/QA_LOGIN_DEV.md` en el mismo IAB; continuar casos independientes y registrar cada resultado sin heredar PASS DEV |

## Evento SDD-007-054 — pendiente de consultas registrado sin interrumpir desarrollo

- **Fecha/zona:** 2026-12-07T22:17-06:00, America/Mexico_City.
- **Solicitud:** registrar al terminar el desarrollo y antes del cierre las consultas exactas reportadas por Vladimir: «busca las compañias», «busca las pantallas», «busca los ususarios», «busca los roles de HINEBA» y «dime las pantallas de TURNNO».
- **Recurso:** `PENDING_REGRESSION_QUERIES.md`, asociado a T036/AC21, con comparación canónica por conversación nueva y misma candidata, usuarios únicamente sintéticos, versión efectiva Mantarraya, HTTP observado, intención/filtro e intervención Foundry. Developer distingue interpretación/catálogo/servicio; Tester revalida Angular y Coordinator publica por caso.
- **Estado:** IN_DEVELOPMENT con dependencias externas.35 tareas completas; pendientesT003/T018/T032/T034/T036.23AC PASS y06PARTIAL. EvaluaciónT039 entregada sin recomendar READY_TO_CLOSE; noQA_PASSED/CLOSED. Google separado y no aprobado. FixturesCompany restaurados; relaciónQA A-SIN vigente solo durante sus casos pendientes.

## Evento SDD-007-055 — atestación del PO cierra inventario externo, no el preflight técnico

- **Fecha/zona:** 2026-12-07T22:17-06:00, America/Mexico_City.
- **Fuente:** PO-007-DEV-020, respuesta «no nadie mas» a la pregunta sobre otros escritores de GeneralCompanies. Se informó inmediatamente a Developer backend/fixture por colaboración.
- **Resultado:** queda resuelta la falta de atestación de escritores externos a este proyecto. T004 conserva PARTIAL hasta pruebas de objetos finales/opciones SET, compatibilidad de las rutas conocidas y preflight autenticado independiente. No se ejecuta T010 por inferencia de esa respuesta.
- **Actividad:** backend, frontend y fixture continúan en paralelo; acceso QA autónomo documentado y probado. Consulta con error de proveedor y comparación pendiente quedan fuera de los PASS de login.

## Tabla vigente de seguimiento — SDD-007-055

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Completar SQL/API y cerrar compatibilidad técnica T004 | Developer | En curso; PO acredita que no hay escritores externos; falta evidencia final SET/objetos/preflight | Completar proveedor y pruebas aisladas; acreditar escritores conocidos y preflight antes de T010 |
| Completar Angular/confirmaciones originales | Developer | En paralelo; integración espera proveedor | Terminar modelos, flujo, botones originales y pruebas; entregar evidencia por tarea |
| Completar fixture y acceso QA negativo | Developer | En paralelo; solo preparación aislada; no se crean cuentas | Preparar Load/Verify/Reset y selector acotado del helper para las dos identidades autorizadas; no ejecutar todavía login negativo o DEV DML |
| Validar candidata y regresión pendiente | Tester | Después de desarrollo/candidata y acuse de preparación | Usar IAB de este chat y login documentado; ejecutar 24 AC y T036 con consultas de PENDING_REGRESSION_QUERIES.md bajo misma candidata |

## Evento SDD-007-056 — fixture entregado y pruebas proveedor en paralelo

- **Fecha/zona:** 2026-12-07T22:25-06:00, America/Mexico_City.
- **Entrega recibida:** `evidence/DEV-fixture-implementation-20261207.md`. Developer ejecutó ocho casos propios sobre esquema representativo en LocalDB; todos PASS y bases exactas limpiadas. Coordinator cotejó huellas de fixture PowerShell/SQL/ejecutor y helper con el reporte; coincidieron. Sin SQL DEV ni login de cuentas en esta entrega.
- **Tasks:** T009/T025 completas como implementación del fixture/verificador, con ocho comprobaciones aisladas. Antes de cargar datos DEV, queda verificar compatibilidad sobre T006 final real; T010/T026/T031 conservan sus gates. Conteo técnico 6/40; no es conteo QA.
- **Reasignación efectiva:** el mismo Developer de fixture tomó `Spec007CompanyRegistrationTests.cs` y Program.cs de tests para T005/T008/T023, acordado con backend. Backend conserva SQL/DTO/repository/controller. La primera compilación LocalDB se hace sobre snapshot DRAFT por SHA sin esperar congelar una candidata QA.
- **Accesos:** helper admite A-CHAT/A-SIN-CHAT, predeterminado A-CHAT. SHA `26172C28CD3C38B1C1DBEE1CD7CA60CAC7FE918C584BD73CC0955C39D6C1AB62`, smoke sintético 2/2 sin SECRET. Runbook actualizado; login negativo aún no probado. Se conserva helper anterior y su prueba real A-CHAT.
- **Frontend:** reportó suite 51/51 y build Production PASS con módulo original PreClinic encapsulado; todavía prepara evidencia/harness, no se promueven Tasks de integración ni aceptación visual por ese mensaje.
- **Snapshots previos:** `snapshots/tasks-v021.md`, `snapshots/CURRENT_TASK-v065.md`, `handoffs/snapshots/QA_LOGIN_DEV-v001.md`.

## Tabla vigente de seguimiento — SDD-007-056

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Validar SQL final y completar proveedor HTTP | Developer | T006 borrador; T004 aún requiere evidencia técnica | Compilar y corregir script real LocalDB; completar DTO/repositorio/controlador y SET7 antes RPC |
| Ejecutar pruebas proveedor sobre migración real | Developer | T005/T008/T023 en paralelo, después de entrega fixture 8/8 | Compilar snapshot DRAFT y probar transiciones, unicidad, errores, fallos y concurrencia; luego fixture sobre esquema real |
| Entregar harness y evidencia Angular | Developer | Código cliente y suite técnica 51/51 reportados; revisión de entrega pendiente | Terminar harness visual con fuentes originales y contadores; no reclamar QA independiente |
| Verificar preflight/candidata DEV y QA | Tester | Acceso A-CHAT autónomo resuelto; integración/datos y cuenta negativa pendientes | Usar el IAB del mismo chat tras entrega verificable; ejecutar casos preparados y regresión pendiente |

## Evento SDD-007-057 — SQL real 21/21; continúa API, QA visual no iniciada

- **Fecha/zona:** 2026-12-07T22:35-06:00, America/Mexico_City.
- **Recepción:** Developer completó SQL y runner real LocalDB. Fuente `../API_dev/DataBase/RAG-MarVirtual/SPEC007/001_CompanyRegistration.sql`, SHA `F9062769E9A12F8F6999ADE2FCF262E0934E7E4AD5532894CA1586BEB6881DAA`. Coordinator cotejó SHA contra `evidence/DEV-provider-draft-tests/provider-F9062769-run6.json`: 21/21 PASS, base propia eliminada. Se preservan primeros FAIL de compilación/captura y sus correcciones. T005/T006/T023 completadas técnicamente; 9/40. No acredita HTTP, SQL DEV o QA web.
- **Cobertura técnica:** metadata de columnas finales deterministas/precisas/indexables y PERSISTED; SET7 en misma conexión antes RPC; autenticación/autorización SP, unicidad canónica, vistas/revisiones/TTL, resultado durable, rollback precommit, respuesta postcommit suprimida con una fila, concurrencia misma operación y claves independientes, poda de historial; preflight colisiones/drift sin objetos parciales e idempotencia. Fixture real Load/Verify/Reset también probado.
- **API:** DTO/repositorio/controlador parcial en compilación, revisión y pruebas de contrato. Se señalaron el tratamiento del fallo de historial después de COMMITTED y los códigos HTTP de conflictos; no se marca T007/T008 completa hasta corregir/verificar.
- **UI:** Developer entregó harness sintético en `127.0.0.1:4217` y página original PreClinic. Tester intentó retomar IAB del mismo chat, sin abrir otro navegador: kernel recuperado, inventario ve IAB/tab en `/login`; apps nativas devuelven control detenido por Escape y getTab agotó timeout `Page.enable`. No ejecutó observación del harness ni obtuvo captura de esta candidata. Se detuvieron acciones CUA y se pidió devolver control; no se pidió login manual ni credenciales. Ese bloqueo es de control de navegador, no de autenticación.
- **Snapshot:** `snapshots/tasks-v022.md`, `snapshots/CURRENT_TASK-v066.md`.

## Tabla vigente de seguimiento — SDD-007-057

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Terminar proveedor HTTP y pruebas de contrato | Developer | SQL real 21/21; capa HTTP aún en corrección | Completar integración chat y acciones, errores tipados y durabilidad de historia; comprobar contrato real |
| Congelar entrega Angular/harness corregidos | Developer | Front 51/51, corrige envío de identidad renderizada | Entregar SHA definitivo y URL de interfaz/originales para cotejo IAB |
| Recuperar control del navegador de este chat | PO (Vladimir) | Tool informa control detenido con Escape y timeout CDP Page.enable | Devolver control de @Browser desde Codex; no necesita hacer login ni compartir datos |
| Revalidar preflight y preparar migración/candidata | Developer | Inventario externo resuelto; depende proveedor final y revisión gate | Repetir preflight autenticado independiente y presentar mismo SQL/paquete a revisión antes de aplicar DEV |
| QA UI/integración y regresión de consultas | Tester | No ejecutada sobre candidata nueva; bloqueo de control solo afecta UI | Tras recuperar control y entrega verificable, usar runbook de login y reportar por caso sin heredar smoke Developer |

## Evento SDD-007-058 — candidata DEV y conciliación de ejecución

**Fecha/zona:** 2026-12-07T23:27-06:00, America/Mexico_City. **Emisor:** Coordinator. Se conservan todos los eventos y snapshots anteriores; esta tabla sustituye su prioridad vigente, sin reescribir reportes ajenos. Git main/HEAD `469a8b19274cc729180b4f3e11f6936b812d645d`, API Git NO_DISPONIBLE, selector007 verificados. No commit/push, producción ni cierre formal.

**Entrega técnica revisada:** SQL real LocalDB21/21, HTTP15/15, gramática19/20 inicial con corrección focal4/4, propiedad HTTP5/5 y rollback2 escenarios; defectos/fallos previos conservados. Frontend56/56, builds Development/Production y regresiones compartidas155 casos distintos PASS; nunca sumados como casos AC. Referencias: `evidence/DEV-B002-provider-tests-20261207.md`, `DEV-B002-chat-contract-tests-20261207.md`, `DEV-B002-rollback-ownership-tests-20261207.md`, `DEV-B004-frontend-20261207.md`, `DEV-shared-regressions-20261207.md`.

**Migración/despliegue realizados por Developer:** T004 cerrado para los escritores del candidato, con PO-020 y SET7 antes de cada RPC; no se ejecutan invocadores históricos SPEC005/006 incompatibles como si estuvieran acreditados. T010 aplicado con exclusión/guardas; conteos de negocio antes/después5 compañías y10 vínculos. La lectura inicial IsIndexable=0 sin SET se conserva; misma conexión SET7 dio ambas keys persisted/deterministic/precise/indexable/systemverified=1. T028 Preparar y T030 Enviar usan el mismo tar751. Swagger registra cuatro rutasv1 y chat. Hashes recalculados por Coordinator coinciden con SQLF906/tar751. Evidencia: `evidence/DEV-sql-preflight.md`, `DEV-candidate-manifest.md`, `DEV-B002-implementation-20261207.md`, `DEV_REPORT.md`. Las etiquetas T029/T030 se concilian con Tasks aunque el reporte nombró T029 al envío.

**Estado real de preparación QA:** PO-021 autorizó una sola relación temporal existente A-SIN-CHAT→ELFARO, sin roles/pantallas/CHAT. Developer aplicó y verificó: login200, myScreens200 vacío, conversations/list403, logout200; son resultados Developer, sin PASS WEB Tester. Manifest `evidence/DEV-negative-account-fixture-20261207/fixture-manifest.json`. Mantener hasta terminar sus casos; Reset exacto al final y verificación de ausencia. A-CHAT tiene login propio Tester previo; no se atribuye el login manual posterior del PO a Tester. Google sigue como comprobación separada pendiente.

**Observación propia Tester registrada:** `TEST_REPORT.md` sección TEST-007-UI-002 y `evidence/TEST-ui/TEST-IAB-r5-20261207.json`. UI-007-001 r4 sin glifo se corrigió con declaración original; retest r5 glifo12×12 dentro de marco32×32, paleta Usuarios y Dispositivos conservado, escritorio1440×900/iframe390×844. AC03/04 PASS E-UI y AC05-UI PASS; AC05 padre no cerrado. Inter/estados originales pendientes. No se afirma archivo de captura: observaciones inline CUA. La parada actual Native apps devuelve el mensaje de Escape; se respetó sin nuevas acciones CUA este turno, no se atribuye a Google.

**Tasks conciliadas:** 24/40 técnicas completas: T001/T004/T005/T006/T007/T008/T009/T010/T012/T013/T015/T016/T017/T019/T020/T021/T023/T024/T025/T027/T028/T029/T030/T040. T018/T022/T026/T031 conservan recorrido integrado pendiente, no se completan por unitarios. T002/T011/T014 conservan preparación visual completa pendiente. Snapshots anteriores `tasks-v023.md`, `CURRENT_TASK-v067.md`, `TEST_REPORT-v002.md`.

**Acuses recuperables en este chat:** Developer backend recibió followup T018/T022/T026/T031 y confirmó exclusividad con fixture; Developer fixture confirmó wrapper y no escrituras propias; frontend entregó r6 HTTP200/manifest `DEV-ui/T014-flow-20261207-r6-final/build-manifest.json` SHA `D7B314F25BB18E46209D3AF5BDEA374F71BDFFEB9C38B72166B36DAF1B8DE3E1`, Instrumentación de fuentes y bindings opacos sin secretos. No se duplican asignaciones activas. Pendiente regresión exacta del PO permanece en `PENDING_REGRESSION_QUERIES.md`, T036, antes de cerrar.

**Handoff focal B002 E-ISO:** Coordinator asignó a `tester_spec007_provider` comprobaciones independientes NO WEB del proveedor entregado, con T005..010 y builds/API/SQL/fixture aislado acreditados, sin SECRET ni base compartida. El componente E-ISO entra a comprobación independiente; no se cambia el estado global a IN_QA ni se levantan gates de Angular/T031. Tester acusó preflight propio: Git/selector007, SQLF906, .NET11.0.100, LocalDB17.0.1155.3/IsLocalDB1 y revisión de guardas loopback/bases GUID/cleanup. Ejecutó los focales HTTP/carrera y propiedad/rollback; prepara informe propio, sin presentar JSON Developer históricos como ejecución suya. Brechas detectadas (revocación postresumen, payload de asignaciones explícito y fail-closed de destino) se asignaron al Developer fixture para un modo focal nuevo E-ISO, seguido de retest Tester. El wrapper de fixture DEV se entrega primero para no detener el smoke backend. Ninguno utiliza otro navegador o chat.

## Tabla vigente de seguimiento — SDD-007-058

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| T018/T022/T026/T031 — smoke integrado real | Developer | EN_CURSO; API751/SQLF906 disponibles, fixture de negocio exclusivo | Login normal por proxy, conversación propia, validar/cancelar/aceptar/retry, verificar1 fila/sin vínculos y Reset exacto; entregar informe y límites |
| T035 — comprobaciones focales del proveedor E-ISO | Tester | EN_QA focal; preflight propio y primeras ejecuciones recibidas, sin WEB/sharedDEV | Registrar autorización/rollback/propiedad/carrera por capa; revalidar modo de seguridad adicional tras Developer y limpiar bases exactas |
| Preparación focal de brechas de seguridad | Developer | ASIGNADA al responsable fixture después de entregar wrapper | Añadir ejecutor E-ISO mínimo para revocación postREADY, asignaciones explícitas y destino/SP no acreditado; sin flags de producto ni DML DEV |
| Wrapper fixture para QA independiente | Developer | EN_CURSO en paralelo; ninguna carga propia hasta IDs/propiedad acreditados | Consumir solo entradas autorizadas en memoria, guardar IDs privados fuera de chat y comprobar ownership antes de Load/Verify/Reset |
| T002/T011/T014 y AC01/02 — fidelidad visual | Tester | PARCIAL; r6 preparada, control CUA detenido por Escape actual | Reanudar mismo IAB cuando control lo permita; cotejar Inter real y PreClinic normal/hover/foco/disabled en ambos tamaños, retest solo impacto r6 |
| T032/T034/T035 — acceso y alta integral | Tester | Pendiente del smoke Developer y acceso CUA propio; A-SIN preparada sinCHAT | Desde sesión nueva comprobar autenticación/CHAT por separado; WEB en IAB, casos API/ISO según matriz; no heredar PASS Developer |
| T036 — consultas y referencias SPEC006 | Tester | Pendiente bajo candidata efectiva; FAIL histórico de disponibilidad preservado | Comparar cinco consultas exactas/canónicas, conversación nueva, usuarios solo sintéticos; registrar HTTP/intención/filtro/Foundry reales |
| Diagnóstico de proveedor si falla consulta | Developer | Asignado al backend; no atribuirlo a login/permisos sin evidencia | Reproducir de forma acotada, distinguir interpretación/catálogo/servicio; informar código allowlist sin logs sensibles ni cambios de infraestructura |
| Retirar relación temporal A-SIN y fixtures | Developer | Obligatorio al terminar QA dependiente, aún no retirar | Usar manifiesto/Reset exacto y comprobar relación0/roles0 y estado de negocio/control restaurado; abortar ante dependencia ajena |
| T003 Google | Tester | Pendiente separado; login normal DEV no valida Google | Conservar resultado real y no condicionar tareas independientes al proveedor Google |
| T037/T038 — dictamen y cobertura QA | Tester | Informes provisionales disponibles; sin dictamen integral de los24 AC | Actualizar DEFECTS/QA_COVERAGE/EVIDENCE_INDEX con nuevas ejecuciones y límites reales, sin cambiar DEV_REPORT |
| T039 — conciliación final | Coordinator | No READY_TO_CLOSE | Conciliar dictamen Tester, cobertura/versiones/limpieza; solicitar solo decisiones materiales pendientes |
| Commit/push, producción y cierre formal | PO (Vladimir) | NO_AUTORIZADOS | Requieren instrucción expresa; no ejecutar por inferencia |

## Evento SDD-007-059 — retest independiente y limpieza del smoke DEV

**Registro:** 2026-12-07T23:38:33-06:00, America/Mexico_City. **Emisor:** Coordinator. Historial y snapshots conservados. Estado global IN_DEVELOPMENT; no READY_FOR_QA integral ni cierre.

**Tester independiente E-ISO:** `evidence/TEST-provider-20261207.md`, ampliación TEST-007-PROVIDER-002, SHA `E5328900EE749C6D25B33B0AAE7E77269C03806649C8702BF2F71468549652E5`. Ejecutó seguridad14/14 y concurrencia4/4 PASS además de los primeros focales. Revocación postREADY con mismo JWT403, sesión vencida/firma inválida/incompleta401; ocho payloads de asignaciones400; contenido IA sin aceptación no confirma; SP/destino ausente503 sin fallbackREFA. Dos CONFIRM simultáneos y carreras independientes por Code/Name: máximo una fila, resultado coherente y dato válido del perdedor conservado. Pérdida instrumentada después de commit y STATUS/replay conservan mismo resultado. Cinco bases exactas propias verificadas ausentes. No SECRET, DEV compartido ni WEB en esa asignación. Los fingerprints cubren seis tablas sintéticas presentes, no todos los catálogos de permisos/pantallas DEV.

**Corrección de cobertura AC18:** la matriz exige E-ISO. Su fallo después de INSERT antes de commit,503 genérico, rollback0/READY y ausencia de éxito cumplen la capa requerida. Tester corrigió su requisito adicional de Angular en la ampliación y conservó la primera tabla como histórico. AC18 PASS E-ISO. AC03/04 mantienen PASS E-UI r5: tres criterios satisfechos, sin extrapolar a r6 ni al resto de24.

**Exclusión Release propia de Tester:** `evidence/TEST-release-exclusion-r6-20261207.json`, seis activos recalculados coinciden con manifiesto, diez marcadores DEV/harness ausentes, dos rutasGoogle presentes. Es revisión estática real T040-U02; no loginGoogle ni ejecución producción.

**Smoke real Developer reportado y recibido:** A-CHAT login200; falta nombre422, Code/Name duplicados409 conservando otro campo; edición/revisión antigua409; reject200/CANCELLED0. Aceptación separada200/COMMITTED con mensaje de no asignación; retry200/replay y STATUSCOMMITTED; rechazo tardío409. Verify observó una candidata y ningún vínculo nuevo. A-SIN login200 y intento directo v1/view403. Son resultados Developer por proxy, sin recorrido Angular de Tester. La atribución de FoundryCalls0 debe indicar su observabilidad real o aclarar inferencia estática en el informe final.

**Limpieza de negocio del smoke recibida:** fixtureT009 RESET/PASS; consulta autenticada final con guardas/SET7 observó GeneralCompanies5/CompanyApplications10, semillas del RunId0, candidata0, vínculos de candidata0, vistas/operaciones trackeadas0. Verify original se niega tras RESET; se usó lectura final parametrizada. No se retiró la membresía temporal de A-SIN, que necesita QA pendiente. Developer informó cierre normal confirmado solo para sesiones nuevas cuyos refresh conservó; no afirma revocación total de tokens anteriores que ya no conserva, y no hará DML manual ni nuevos logins para intentar revocarlos.

**Recursos concretos:** wrapper `specs/007-alta-compania-chat/tests/Invoke-Spec007DevFixture.ps1` SHA `FB5DEB0BA6D547C86811715E85F07B3CD475DB8F5989C38543512189D89E4062`; informe `evidence/DEV-fixture-dev-wrapper-20261207.md`. Quickstart actualizado con comandos reales, observabilidad y límites; el runnerJS solo sirve mock y no se presenta como integrado. Informe técnico de seguridad `DEV-security-concurrency-focal-20261207.md` SHA actual `1CC315217ADBB56E08133CC9719F23EAC0A1AB133DDCFFAC7AE4A79A4FF14499`, hora corregida usando RecordedAt real y original conservado. Tests nuevos no cambian ensamblado API247B ni paquete751.

**Tasks:** T011 se concilia completa por pruebas fuente entregadas más teclado nativo/contadores propios de Tester en ambos tamaños; T002/T014 siguen parciales por comparación visual completa. Total25/40. T018/T022/T026/T031 mantienen componentes Angular pendientes pese al éxito HTTP→SP→DEV. QA_COVERAGE, DEFECTS y EVIDENCE_INDEX son provisionales; T037/T038/T039 no cerradas.

## Tabla vigente de seguimiento — SDD-007-059

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Entregar smoke documentado y negativo reproducible | Developer | SmokeHTTP y Reset reportados; informe/helper negativo en preparación | Publicar candidata/SHA, resultados saneados y límites; helper A-SIN con salida nueva y finally logout, sin cambios de autorización |
| Negativo API DEV independiente | Tester | Pendiente de handoff específico del helper; relación PO-021 presente | Verificar sesión normal A-SIN,403 directo sin botón y catálogo/vínculos intactos; no llamar a eso QA WEB ni Google |
| T002/T014 y AC01/02 — referencias y fidelidad | Developer | Preparación r6 entregada; comparación completa pendiente del medio | Conservar originales y servir candidata; no inventar Inter/estados por CSS fuente |
| QA visual y recorrido Angular→API→SP→DEV | Tester | BLOCKED por parada CUA actual; no se repite login ni usa otro navegador | Cuando el control esté permitido, continuar mismo IAB con cuentas QA y evaluar r6/PreClinic en ambos tamaños, guardado/recuperación/confirmación |
| T036 — consultas exactas/canónicas y referencias006 | Tester | Pendiente; FAIL histórico de consulta preservado | Seguir PENDING_REGRESSION_QUERIES.md, conversaciones nuevas, usuarios solo sintéticos y HTTP/intención/filtro/Foundry observados |
| Diagnóstico de consulta del proveedor | Developer | Asignado dentro del entorno permitido | Obtener código saneado de interpretación/catálogo/servicio; sin cambiar login/permisos ni infraestructura por inferencia |
| Retirar membresía temporal A-SIN | Developer | AÚN NO: quedan casos dependientes | Al terminar QA negativo/WEB, Reset exacto del manifiesto y comprobar relación0/roles0; abortar si estado ajeno cambió |
| T003 Google | Tester | Pendiente separado, no bloquea desarrollo normal DEV | Registrar resultado real sin confundirlo con login normal o negativa de permisos |
| T037/T038 — dictamen final | Tester | Cobertura provisional de24 casos;3 criterios cumplidos por capa | Consolidar resultados/versiones y retests pendientes; mantener PARTIAL/BLOCKED/FAIL reales |
| T039 — conciliación final | Coordinator | No READY_TO_CLOSE | Revisar dictamen y limpieza completa; no cerrar la SPEC por cantidad de pruebas técnicas |
| Commit/push, producción y cierre formal | PO (Vladimir) | NO_AUTORIZADOS | No ejecutar sin instrucción expresa |
## Evento SDD-007-060 — E-UI completo, negativo real y control nativo

**Registro:** 2026-12-08T00:09:52-06:00, America/Mexico_City. **Emisor:** Coordinator. Se conservan snapshots/reportes anteriores. No commit/push, producción ni cierre formal. Estado global sigue IN_DEVELOPMENT, sin QA_PASSED por suma de pruebas técnicas.

**Fidelidad independiente completada:** `TEST_REPORT.md`, TEST-007-UI-003, `evidence/TEST-ui/TEST-IAB-r8-20261207.json` SHA `15F81EB2AFDCED240E6F2449E032CF9153A054F62F1A106E61F038536263CC0D`. Faro r6/r8 contra HTML original directo de PreClinic; normal/hover/foco/disabled directo idénticos en1440×900 y390×844 reales por pestaña. Inter cargada400/500/600, cara normal variable y cobertura de caracteres acreditadas. Cinco marcos32/radio6/paletaUsuarios conplusdentro/debajo, nombre accesible/foco/Q004 y Dispositivos sin cambios. AC01/02 PASS E-UI, sumados a03/04 y18: cinco criterios satisfechos. El fieldset heredado r7 y los lookups de regiones trasCOMMITTED fueron limitaciones del instrumento/observador, no defectos de producto; r8 compara disabled directo sin clonar template/CSS. Escritura1 observada en mock es solo memoria, no DEV.

**Baseline Developer:** `evidence/DEV-ui-r8-technical-baseline-20261208.md` SHA `8C4B87D6CFA0CFEBC0D5D1D8134BA85F675E6DC3E490B6D78189EBAC50C8AB33` acredita fuentes/manifest y referencia EXPLÍCITA a mediciones de Tester. Developer no reclama ejecución WEB. T002/T014 se concilian completas por recursos técnicos entregados y observación independiente real; no duplicar QA para cambiar su autoría. Se ajustaron solo rutas de evidencia de Tasks a las entregas reales. Total27/40; quedan13 con integración/QA/conciliación pendientes. R6/r7 detenidas con sesiones exactas; r8 PID9208/sesión12984 retenida y4200 PID18948 intacto.

**Negativo API propio Tester:** `evidence/TEST-negative-api-20261207.md` SHA `BDE60BB2ABCC5592295E4A39A389EF35A60560102E2476AF7AF23E5F193C84CE`. A-SIN autentica200, myScreens200/cero pantallas, listadoCHAT403, v1/view directo con sesión403 y sin sesión401, finallylogout200. SELECT guardados antes/después5compañías/10vínculos, sin modificación de cuentas/roles/AU. Son conteos, no fingerprints completos ni prueba de vistas/operaciones; AC06 integral sigue PARTIAL. Estado posterior por runbook propio confirmóSwagger, pero no publica tag/digest: NO_DISPONIBLE para esa medición, sin inferir imagen durante login.

**Defecto de preparación QA resuelto:** helper inicial4A4CB falló en PS5.1 limpio antes del login por tipos System.Net.Http no cargados. Developer añadió únicamente carga explícita, snapshot y smoke sintético; helperE68F2F302A0FED96875BE2C723382A73F0AB6ADF25BF69FB943601F738DDF44E. Tester verificó que al retirar esa línea reconstruye SHA anterior y retest nuevo PASS; primer fallo conservado, no atribuido a Google/API. El logout actual es de su propia sesión, no revocación global.

**Comprobación de acceso del Coordinator, NO nuevo login Tester:** mediante alternativa documentada `cua.getTab` de la pestaña DEV1 se recuperaron AX y lectura DOM, después de un timeout del handle Playwright anterior. Encabezado Administración de accesos presente, campo vacío; al abrir la conversación sintética del smoke A-CHAT se observaron los valores reservados RunId1b125… y las propuestas históricas sin botones de aceptación. No se enviaron consultas, datos ni altas en este paso. Developer entregó `evidence/DEV-assert-conversation-20261208.md` SHA `2E9961CF445438C4F45D684D68D5D3C2399C645FAE01B9E52C32986ED07E26E0`: modo readonly AssertConversation verifica que fa7b433e-f36b-1410-89c5-007abd9c3a9b pertenece al actor/appA-CHAT/ELFARO; GetConversation efectivo coincide con fuente006 y sus tres ramas filtran propietario/app. Helper nuevo9FD6ECC22E663F865468F4F6B3CD990F09BAE2188B34B95D6F051BB81C104EC9, snapshotFB5 previo preservado. Lectura y correlación acreditadas, sin atribuir el ingreso manual anterior del PO a Tester ni declarar una nueva sesión propia.

**Disponibilidad de medios, sin mezclar bloqueos:** IAB DOM/AX funcionó para el cotejo y la lectura DEV. El error Native apps de inventario no implica IAB ausente; el servidor local4218 estaba terminado y se recuperó sin build. Probe por Shift+Insert volvió a mostrar clipboard virtual vacío, campo permaneció vacío y helperClear confirmó limpieza; no se leyó SECRET para ese Probe. Una llamada nativa directa listWindows alrededor00:03 volvió a devolver physicalEscape con orden de detener entrada del turno. Se respetó sin más CUA posterior; no es fallo de Google, permiso ni credencial. Diagnóstico `evidence/DEV-native-input-diagnostic-20261208.md` SHA `267E37D58E726AC6D7CF754576F4AE6ABCFFAC03BDB29BC4E210325D23CB7449`. Se solicitó al PO por pregunta asíncrona reanudación explícita en nuevo turno, SOLO IAB del mismo chat/máquinaLAPTOP-IB8A5DHH, sin nuevo login ni permisosFaro. Recuperación no garantizada; no reiniciar/resetear para eludir parada. Hasta respuesta, trabajo dependiente de entrada queda pendiente y continúan documentos/diagnóstico de servicio.

**Consultas:** Developer acreditó una canónica nueva en751, `lista las pantallas de TURNNO`: HTTP200/IntentAPPLICATION_SCREEN y header observadoX-Faro-Agent-Calls0, login/logout200. Filtro TURNNO inferido de parser fuente, no devuelto como campo separado. Informe `evidence/DEV-query-diagnostic-20261208.md` SHA `FFF351E4C0F310954FC7FCADB8C366BA7CB64C4D1D7BFAF0155E125FB975653D`. Se autorizó segunda consulta diagnóstica exacta `dime las pantallas de TURNNO`, misma candidata/conversación nueva, para distinguir alias/servicio antes de corregir por inferencia histórica. Usuario amplio se mantiene solo con dataset sintético. No despliegue nuevo ni cambios a Foundry/infra por este diagnóstico.

## Tabla vigente de seguimiento — SDD-007-060

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Reanudar entrada nativa en nuevo turno | PO (Vladimir) | Pregunta asíncrona pendiente tras rechazo directo por Escape | En este chat y PC LAPTOP-IB8A5DHH autorizar reanudación solo para IAB; no login ni credenciales, sin permisos Faro adicionales |
| Diagnóstico de consulta exacta/canónica | Developer | EN_CURSO independiente; canónica751HTTP200/calls0 acreditada | Ejecutar exacta autorizada y registrar HTTP/intención/headers reales; si procede preparar fix local de alias con controles, sin despliegue aún |
| QA Angular real y dos casos UX de error/recuperación | Tester | Espera reanudación del turno CUA; IAB/cuenta existente comprobados, r8 retenida | Continuar en mismo IAB; acreditar alias/propiedad y guardar con fixture propio, repetir casos pendientes por capa, sin promover mocks a DEV |
| Probar entrada nativa y reingreso, si se necesita | Tester | Solo tras respuesta del PO; portapapeles virtual no usa SECRET | Probe sintético/foco/clear, luego acceso normal con lector canónico; detenerse si se repite rechazo, sin otro browser ni puente |
| Mantener y cerrar r8 | Developer | Servidor4220 retenido para dosUX, r6/r7 retiradas | Conservar proceso propio; cerrar tras aviso exacto y verificar listener0 sin tocar4200 |
| T036 y consultas/referencias006 | Tester | Pendiente Angular y pares exactos/canónicos; FAIL histórico conservado | Ejecutar después de candidata/fix revisados, conversaciones nuevas y usuarios únicamente sintéticos; registrar versión efectiva/límites |
| T003 Google | Tester | Pendiente separado | No confundir normalDEV/negativoAPI con Google; no bloquear trabajo independiente por ese pendiente |
| Retirar membresía temporal A-SIN | Developer | AÚN NO: queda QA WEB dependiente; casoAPI propio ya pasó | Al terminar, Reset exacto autorizado y comprobar relación0/roles0, sin cascadas ni permisos añadidos |
| T037/T038 — consolidación deQA | Tester | Provisional de24casos; cinco criterios cumplidos, otros parciales/bloqueados | Integrar E-UI/negativoAPI/fallos/retest y conservar productor/candidata/límites |
| T039 — conciliación final | Coordinator | No READY_TO_CLOSE | Conciliar cobertura y limpieza final, sin convertir cantidades técnicas en pase global |
| Commit/push, producción y cierre formal | PO (Vladimir) | NO_AUTORIZADOS | Requieren orden expresa; no ejecutar por inferencia |
## Evento SDD-007-061 — acuse de reanudación y entrada focal a QA positivo

**Registro:** 2026-12-08T00:19:30-06:00, America/Mexico_City. Coordinator registra PO-007-DEV-022. El inventario nativo continúa reportando pausa y no se intenta desactivarla por código; IAB2/DEV1 respondió por AX/DOM y campo de consulta vacío. No declarar Browser ausente ni confundirlo con Google. Se usa la sesión QA existente cuya correlación con el canary y ownership están acreditados; no se registra como nuevo ingreso independiente.

**Acuse Tester previo al resultado:** preflight propio `evidence/TEST-live-ui-20261208/preflight-own-conversation.json`: AssertConversation PASS, aliasA-CHAT, destino/principal/CHAT/actor/app/SET7 correctos, conversación canaria propia y SPefectivoGetConversation coincide con fuente aprobada006/guard/filtros3 acreditados. ReadOnlytrue, valores de credenciales y contenido real no emitidos. Git main/HEAD469a8b… y selector007 revalidados. Fixture/reset y manifiesto ejecutables ya recibidos, baseline5/10 será guardado otra vez por Load. CódigoUI r6 y medidas propias r8 acreditados; proveedorSQLF906/HTTP751 y smokeDeveloper entregados. Ningún FAIL crítico conocido del flujo de alta; fallo de consulta ordinaria se maneja en su dependencia independiente.

**Despacho focal:** Tester en el runtime raíz ejecutará desde Angular de este mismo IAB los casos positivos/captura/resumen/cancelación/guardado con fixture propio y sin cuenta personal. Entrada focal al componente preparado bajo instrucción PO de ejecutar casos disponibles; T031 y QA global se consolidan después del recorrido real, sin atribuir el smokeHTTP Developer a Tester. El control negativo API real de A-SIN está acreditado y sus comprobaciones WEB/reingreso siguen por separado. No se cambia toda la SPEC a QA_PASSED por este acuse.

**Exclusividad:** solo rootTester muta el fixture DEV hasta su Reset; ningún otro agente debe crear compañías o tocar CompanyApplications. Developer backend prepara la corrección de alias `dime` con regresiones relevantes/staging/Preparar INACTIVO; no Enviar mientras dure el fixture de751. Revisión Coordinator constató solo una línea de producto cambiada respecto del staging751 (línea1674): añade el verbo al resolver de pantallas, conserva filtro/relación y no cambia auth/writer/SP. APIactiva sigue751. El retest remoto exacto antes del fix devolvió200/clarify/AgentCalls1/Actionaclarar; canónica200/APPLICATION_SCREEN/Calls0. No se atribuye a fallo de transporte o credenciales.

## Tabla vigente de seguimiento — SDD-007-061

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Alta positiva desde Angular, fixture exclusivo751 | Tester | PRE-QA focal PASS, EN_EJECUCIÓN en IAB existente acreditado | BEGIN propio, Load guardado, faltantes/límites/duplicados/resumen/rechazo/aceptación e invariantes; Reset acotado al terminar |
| Preparar corrección de consulta | Developer | Una línea revisada; NO cambia APIactiva | Regresiones relevantes, Release, staging125/paquete nuevo y Preparar inactivo; entregar SHA antes de Enviar |
| Comparar nueva candidata y liberar envío | Coordinator | Pendiente de manifiesto nuevo y fin de mutacionesQA751 | Revisar delta único, pruebas y mapeo; activar solo después de liberar la ventanaQA |
| DosUX de fallo/recuperación en r8 | Tester | Pendientes; servidor4220 vivo, IABfunciona | Ejercitar escenarios sintéticos y distinguirlos de la prueba DEV; cierre propio después |
| Mantener4220 y preparar limpieza | Developer | Solo r8/PID9208 activo de harness;4200 intacto | No cambiar fuentes y detener servidor propio al aviso |
| Resolver entrada nativa para reingreso | Developer | PO-022 recibida; inventario aún limitado | Registrar bloqueo técnico y medios aprobados; no nuevas solicitudes rutinarias de permiso ni puentes/otros browsers |
| T036, consultas/referencias006 | Tester | Espera candidata corregida/dataset autorizado por subcaso | Pares exactos/canónicos nuevos; usuarios amplios solo conjunto sintético, sin volcado posterior |
| T003 Google y negativo WEB | Tester | Pendientes separados, no bloquean casos independientes | No sustituir por API o loginDEV; reportar el alcance real |
| Retirar membresía temporal A-SIN | Developer | Aún necesaria para su QA WEB | Al terminar todos los dependientes, Reset exacto y verificación basal |
| T037/T038/T039 y cierre | Coordinator | Dictamen global no completado, no READY_TO_CLOSE | Conciliar resultados/versiones/limpieza con Tester; no commit/push/prod ni cierre formal sin orden |

## Evento SDD-007-062 — diez AC por capa y ventana API de la propuesta vigente

**Registro:** 2026-12-08T00:46-06:00, America/Mexico_City. Resultado propio de Tester raíz en `evidence/TEST-live-ui-20261208/TEST-capture-validation-cancel.md`: AC07/08/09/10/12 PASS integrados, verificación posterior propia sin candidato/semillas intactas/sin vínculos. La sesión existente A-CHAT acreditada no se presenta como nuevo login de Tester. Los errores de expectativa del ejecutor se corrigieron sin inventar defectos de producto. QA_COVERAGE conserva24 casos, ahora diez satisfechos por sus capas;27/40 Tasks técnicas, sin QA global aprobada.

**Exclusividad:** fixture RunId3963e288… sigue LOADED. La primera propuesta se rechazó sin guardar; segunda READY4 original. Verify0 propio guardado a00:42. Ventana exclusiva cedida a Tester API `tester_spec007_provider` con acuse para StaleConfirm2 y ForbiddenPayloads4; root UI quieta hasta devolución. Helper Developer `Invoke-Spec007OwnedActionProbe.ps1` SHA2E84BAF37DE3A0B085B47D4784F21DC5F3FB5FBDED32407FA067F4FB987A4A09, selftest PS5.1 PASS y revisión fuente Tester conforme. No CommittedReplay hasta aceptar y Verify1.

**Candidata siguiente:** Developer entregó paquete75BE34D3C4F0FC3735F5D2CDDBF30A4BA72BBC71DF63A4A46C7C03FE4DEA56D3 y Preparar inactivo, alias `dime` delta de una línea ya revisado; regresión focal91/91 y controles2/2+2/2. Manifiesto/reporte recibidos, envío todavía no liberado. Nueva versión no se activa mientras el fixture751 esté en ejecución; hay que Reset propio primero y conservar trazabilidad de impacto.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Revisión antigua y extras prohibidos | Tester API | Exclusiva recibida, READY4/candidata0/vigencia guardadas | Ejecutar Stale2 y Forbidden4, invariantes y logout; devolver ventana |
| Aceptar una vez y localizar por código | Tester en IAB de este chat | Espera devolución API | Aceptar vigente, verificar una fila activa/sin asignaciones, retry/lateReject por API después |
| Completar/restablecer fixture751 | Tester | Siete semillas propias y dos operaciones trackeadas | Terminar casos disponibles y Reset exacto; acreditar negocio5/10 antes de activar nueva API |
| Revisar paquete75BE y liberar activación | Coordinator | Recibido/inactivo; no Enviar todavía | Revisar manifiesto/SHA/delta; liberar solo sin mutacionesQA751 |
| Dos UX de error/recuperación | Tester | r8/4220 retenida | Ejecutar en mismo IAB, diferenciando mocks de DEV |
| T036 consultas/referencias006 | Tester | Espera candidata corregida y dataset sintético por caso | Pares exactos/canónicos nuevos; usuarios amplios solo datos sintéticos |
| Acceso nativo/negativo WEB y Google | Developer / Tester | Limitaciones separadas, sin nueva acción rutinaria del PO | Conservar normalDEV y mismo IAB; no clasificar inventario como Google ni pedir credenciales |
| Retirar relación A-SIN al terminar | Developer | Aún hay WEB dependiente | Reset exacto autorizado y comprobar basal sin asignaciones nuevas |
| T037/T038/T039 | Coordinator / Tester | Sin dictamen integral ni READY_TO_CLOSE | Conciliar24 casos, candidatos y cleanup; no commit/push/producción/cierre formal |

## Evento SDD-007-063 — alta real y replay acreditados; correcciones paralelas

**Registro:** 2026-12-08T00:52-06:00, America/Mexico_City. Tester raíz ejecutó doble clic Aceptar en Angular751, busy/deshabilitación y éxito tras servidor; Verify1 PASS acredita una fila activa exacta/sin vínculos. Tester API independiente devolvió Stale409/Forbidden400/Replay200mismoresultado/lateReject409, huellas8tablas intactas. Informe `evidence/TEST-owned-api-20261208.md` SHA3431AAF8DE5C0F26263FE66025F3BCB39A3F27F2827E3188ADB92557AAA93E86; fuente UI `evidence/TEST-live-ui-20261208/TEST-acceptance-recovery.md`. AC05/11/13/15/23 completados, quinceAC por capa. T033 marcada completa con ambas subcapasUI/API, ahora28/40Tasks. T032 y el pase global no se infieren.

**Retest y regresiones:** UI-007-002 observado en r8 (fallo no explicaba motivo) corregido por Developer; Tester raíz r9 PASS en save-error y lost-response, con aviso seguro/éxito0 o COMMITTED sin aviso falso. Exclusión Release r9 verificada independientemente6SHA/12marcadores/rutasGoogle. QUERY-007-002 abierto: la compañía creada no se encuentra por frase de código en751; backend acredita consulta de catálogo GeneralCompanies directa sin exigir vínculos, pero falta resolver puntual. Corrige bajo alcance de consultas/regresión existente, sin login/permisos/esquema adicional por inferencia. Alias75BE aún inactivo; una nueva candidata incorporará lo necesario tras revisión.

**Histórico:** recarga de propuesta READY e ingreso al historial dejan texto sin botones/resumen; BEGIN nuevo y rechazo sin segunda fila. Verificadores propios trackean cuatro operaciones y tres vistas para Reset. No se declara AC19 completo por ausencia de botones solamente; faltan tentativas API de vista anterior/subcapas restantes. FixtureRun396… sigue exclusivo root, una compañía candidata y siete semillas. Fuente del lector basal final Developer768524BC… preparada; se ejecutará después del Reset exacto, no antes.

**Preparaciones paralelas:** Developer fixture prepara lectura F006 selectiva autorizada sin Load/Reset para acreditar datos sintéticos actuales. Developer frontend propone adaptador de prueba T025/P-FAULT DEV-only para observar solo metadatos saneados de respuestas del mismo envíoAngular y pérdida controlada de una respuesta COMMITTED; no se permite activar/reiniciar4200 sin revisión de propuesta. No hay API Network selectiva anunciada por IAB; no se emplean CDP/hooks/otro navegador. Ningún bloqueo se reasigna al PO por credenciales o permisos ya concedidos.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Resolver búsqueda de compañía por código | Developer backend | QUERY-007-002 abierto, diagnóstico de fuente listo | Reutilizar catálogo/contratos existentes, prueba sintética y delta mínimo; entregar candidata sin Enviar |
| Acreditar dataset F006 | Developer fixture | Lectura selectiva autorizada, sin cambios | Verificar solo IDs/relaciones sintéticas y entregar resultado reutilizable |
| Preparar observabilidad/P-FAULTAngular | Developer frontend | Propuesta pendiente, r9fixPASS | Entregar diseño/archivos DEV-only, sin API/SQL/reinicio4200; no datos de login en diagnóstico |
| Completar nueve AC pendientes | Tester | Quince cumplidos por capa; caso16 no equivale a replay | Ejecutar casos disponibles según proveedores; Google/negativoWEB separados |
| Conservar fixture751 y limpiar al terminar | Tester raíz | Una candidata, siete semillas y operaciones trackeadas | Guardar pruebas restantes, Reset exacto y lector basal5/10/owned0 |
| Revisar y liberar nueva API | Coordinator |75BE inactiva, corrección adicional en curso | Comparar manifiesto/deltas/pruebas, mantener congelación hasta finalizar ventanaQA751 |
| Cerrar r8 y conservar r9 | Developer frontend | Retest r9PASS;4200 intacto | Detener solo proceso r8propio y comprobar listener0; conservar activos/evidencia |
| Retirar relación negativa | Developer | Aún hay WEB dependiente | Reset autorizado al concluir dependientes y comprobar basal |
| T037/T038/T039 y cierre | Coordinator / Tester | Sin24PASS ni READY_TO_CLOSE | Conciliar evidencia y limpieza; no commit/push/producción/cierre formal |

## Evento SDD-007-064 — proveedor de integración y checkpoint de consulta

**Registro:** 2026-12-08T00:57-06:00, America/Mexico_City. Coordinator revisó la propuesta `evidence/DEV-T025-integration-proposal-20261208.md` SHA EA7654EB91BF60227362E3D9F61C7B399D18E44487902449CB8B0B4C154CDB10 y dio GO de implementación acotada como proveedor T025/P-FAULT ya previsto en el plan aprobado. No agrega operación de producto, API, permiso, rol, almacén o destino. Nueva ruta explícita DEV-only loopback/prod-failclosed, mismo guard de Faro, página real y servicio scoped, HttpClient delega al padre con auth normal una vez. Normal y Production excluyen el observador. Sin aceptación pendiente en el checkpoint; HMR no se confunde con nueva autenticación.

**Contrato del instrumento:** diagnostica solo HTTP/intención/AgentCalls del mismo envíoAngular, allowlist escalar sin headers de auth ni cuerpos/datos. Filtros públicos solicitados etiquetados; efectivos NO_DISPONIBLE si el contrato no los entrega. No inferir ceroFoundry cuando falta header. One-shot visible/desarmado por defecto: solo oculta al consumidor una respuesta real200/COMMITTED/nueva/no-replay/identidad coincidente y deja recuperación Status normal. No hace requests, retry ni escrituras por sí mismo. Antes de QA exige pruebas de scope/sanitización/one-shot y exclusión del artefactoProduction. No se autoriza por esto login adicional ni exposición de la instancia.

**Fuente API revisada:** diff contra staging751 del controladorEDF4CBE3D7CC3EBF39FECCAD5BF0404847ACCB50B4280B578FE057EA2368BACD contiene solo alias `dime`, consulta puntual COMPANY por catálogo oficial/filtro exacto RAW y typo de usuarios como seguimiento de contexto vigenteAPPLICATION_USER. Se detectó y corrigió antes de empaquetar una primera extracción que quitaba acentos; versión final distingue _CA/_CÁ y preservaUnicode/puntuación/interiores. Pruebas7/7SPEC007 y91/91SPEC006 Developer PASS; sin cambiosSQL/auth/writer. SQLfuenteF906 recalculada igual. GO Release/staging125/Preparar NUEVO INACTIVO;75BE se conserva histórica y no se envía.

**Ajuste operativo del checkpoint de Enviar:** sustituye la condición interna anterior de Resetantesdetodaactivación, sin levantar gates del PO. Tras terminar la ventana de escriturasQA751 y sus invariantes, podrá conservarse la compañía sintética ya comprometida SOLO para probar lectura por código en la nueva candidata y luego Reset exacto. Motivo: corregir/verificar QUERY-007-002 sobre el mismo registro sin vínculos que produjo el fallo; resetearlo antes eliminaría ese oráculo. Requiere manifiesto/delta componentes acreditados, ninguna propuesta activa ni probe exclusivo en curso y GO explícito Coordinator para Enviar. Hasta entonces APIactiva751. No nuevas altas ni cambios a negocio durante ese intervalo de lectura. Una ejecución nueva de AC16 usará después fixture nuevo/manifiesto/preflight propios, sin mezclar versiones.

**F006:** Developer acreditó lectura selectiva y Tester repitió independientemente PASS a00:54:38; `evidence/TEST-F006-state-20261208.md` SHA F79AE0AD588F7DEAD635D8F93308BB1A4499A352C84955900F5F224A7E226C98. APP_A exactosUSER01/USER04 activos/inesperados0, tres apps/cuatro usuarios/compañía exactos, guardasSET7/CHAT/destino. No Load/Reset ni datos reales. El literal «busca los ususarios» solo se probará tras contexto sintético autorizado acreditado por fuente/pruebas; sin ese filtro no se envía en DEVcompartido.

**Medios:** r8 cerrada por proceso exacto y listener0, r9 servidor4221 retenido. Pestañas mock5/7 cerradas tras retest; resetviewport invocado. DEV1 mide390×844 todavía, por tanto no se afirma restauración efectiva de esa pestaña. Pestaña de error3 data: no pudo obtenerse/cerrarse por políticaURL; no se insistió ni se navegó. No bloqueo del flujo deFaro ni de credenciales; esa limpieza visual residual no bloquea desarrollo.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Proveedor P-FAULT/observación Angular | Developer frontend | GO tras revisión, implementación acotada | Pruebas significativas/sanitización/scopes/builds/exclusión; entregar ruta y SHA sin llamadasDEV |
| Nueva candidata lectura | Developer backend | FuenteEDF4 revisada, Preparar inactivo autorizado | Mapeo125/hash/Release e imagen inactiva, sin Enviar hasta gateCoordinator |
| Tentativa histórica API | Developer fixture → Tester | Preparación autorizada, no ejecución aún | Conservar helperprevio2E84 y preparar nuevo modo guardado para vistaantigua/otra conversación |
| Liberar ventana751/activación | Coordinator | Espera probes/manifest y propuestaactiva0 | Verificar invariantes y permitir solo lectura de compañía comprometida, despuésResetexacto |
| Retest búsqueda/pares/selección006 | Tester raíz | Dataset sintético acreditado, espera proveedores | Mismo IAB, conversaciones nuevas/contexto explícito y metadatos del mismo envío |
| AC16 real en fixture nuevo | Tester raíz | Requiere fin/reset del actual y proveedorP-FAULT probado | Confirmar nueva operación con one-shot/postcommit/Status, Verify1 y cleanup propio |
| NegativoWEB/Google/acceso nativo | Developer / Tester | Pendientes distintos, credenciales disponibles por lector | Continuar solo medios autorizados; no pedir permisos ya concedidos ni clasificar comoGoogle por inventario |
| Retirar relación A-SIN | Developer | Aún hay QA dependiente | Reset exacto al finalizar y verificación basal |
| Conciliar24casos/40Tasks | Coordinator / Tester |15AC/28Tasks, sin pase global | Mantener evidencia propia y límites, sin producción/commit/push/cierre formal |

## Evento SDD-007-065 — liberación de candidata B55 para lectura y retest

**Registro:** 2026-12-08T01:04-06:00, America/Mexico_City. Coordinator cierra la ventana mutante751: última propuesta nueva cancelada, resumen0 en IAB, Verify1 posterior propio PASS y HistoricalConfirm independiente PASS (409vistaobsoleta/404otra conversación genérico, sin cambios/candidata1/HIST0). Tester devolvió exclusividad y no tiene llamadas en curso. La compañía comprometida se conserva temporalmente como oráculo de consulta sin vínculos, conforme al checkpoint064. No nuevas altas en esta ventana.

**Revisión propia del paquete:** `evidence/COORD-B55-candidate-review-20261208.json`, compara125 archivos contra staging751 ORIGINAL, todos hashes de copia correctos; único cambio runtime RagMarVirtualController F90AAB…→EDF4CBE3…. AuthController/servicios/policy/writer/contratos/SQL sin delta; F906 recalculado igual. Paquete SHA B55FB8C8DF26D31C0F31B8E542A7B1DBD8ADF9A9D331DD8CCF973F2B44E4ED97 coincide. Nuevo manifiesto Developer distingue baseline751 y75BE tras corregir una etiqueta; versión corregida26C186D7FA65A576DFE74200639BF4FDB1BB4C7C2E6BECBDAF2DD1D3AE460E49. Evidencia anterior preservada, paquete no cambiado ni Preparar repetido. Release0errores/68advertencias existentes,7SPEC007+91SPEC006 PASS técnicos, sin presentarlos comoQA.

**Gate operativo:** GO a Developer para Enviar exclusivamente B55 al destinoDEV normal de Mantarraya por runbook aprobado. Tag preparado inactivo rel-b55…; digest manifestlist94b115dd77d9bbc5ebe589d4f43023ecaa5172974b32967e71398bd7c7f07d3e. Validar paquete/target, registrar tag/digest con tipo exacto y Estado posterior; sin migraciónSQL, login nuevo, permisos ni producción. Esto no declara QA_PASSED ni aprobación de nuevasfunciones. Después, Tester raíz busca por código la compañía propia todavía presente y ejecuta Reset/lectorbasal exactos antes de otrasmutaciones/pares que puedan podar historial.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Enviar B55 a DEV | Developer backend | GO065, fuente/paquete/Preparar acreditados y ventanaAPI libre | Runbook Enviar una vez, rehash/imagen/Estado con evidencia saneada; noSQL |
| Leer compañía propia por código | Tester raíz | Espera acuse activoB55 e integraciónAngular si disponible | Consultar el registro sin vínculos; no crear datos nuevos |
| Reset fixtureRun396 y basal | Tester raíz | Inmediatamente tras lectura útil | Reset exacto por manifiesto, lector basal5/10/owned0; preservar historial/evidencia |
| ProveedorAngularP-FAULT | Developer frontend | Implementación/pruebas en curso | Entregar observador seguro/exclusiónProduction y rutaDEV protegida |
| Preparar siguientes casos disponibles | Developer fixture / Tester | Sin nueva escritura hasta basal | Proveedor carrera/negativo dirigidos, sin cuentas ni roles nuevos |
| Consolidación | Coordinator / Tester |15AC/28Tasks; restoparcial | Conservar límites/versiones y cleanup; no cierreformal ni producción |

## Preparación adicional — continuación SDD-007-065

**Registro:** 2026-12-08, America/Mexico_City. Coordinator revisó `evidence/DEV-AC17-dev-race-proposal-20261208.md` SHA8A952DD26417A4E090D15104354A92871E99CE67994AF5E3EC43BEAA34A2A0BB y autorizó implementación del proveedor de carrera, no su ejecuciónDEV. Es prueba focalT025/T026 ya aprobada: dos conversaciones propias reutilizadas para dos rondas Code/Name, A-CHAT normal, dos conexiones/barrera, manifiesto separado/IDs exactos y huellas de accesos. Preflight requiere haber reseteadoRun396 y basal5/10, sin propuestasQAajenas pendientes. Cleanuptransaccional elimina únicamente dos compañías ganadoras/operaciones/vistas exactas acreditadas, después de comprobar identidad/contenido/FKs/sin referencias ajenas; no por prefijo ni cascada. No elimina conversaciones/mensajes/contexto: permanecen dos históricosQA según política normal; owned0 final se refiere a compañías/operaciones/vistas. Ningún esquema/SP/rol/cuenta/permiso nuevo. Pruebas de instrumento aisladas y revisiónTester antesdelGOreal.

Se preparará además un helper separado para que A-SIN-CHAT, con login normal, intente CONFIRM sobre la propuestaHIST de A-CHAT y el mismo requestsinBearer: espera403/401 y sin cambios/candidataoriginal1/HIST0. Lectores por encabezado exacto, identidad requester distinta de owner acreditada, screens0 y huellas8tablas; sin conceder CHAT a la cuenta negativa. Esto completa la comprobación ajena con las dos identidades aprobadas, sin inventar otra persona con CHAT. No ejecución ni más API mientras EnviarB55 esté en curso.

## Evento SDD-007-066 — acuse B55/proveedorAngular y QA de confirmación ajena

**Registro:** 2026-12-08T01:10-06:00, America/Mexico_City. Developer ejecutó EnviarB55 una vez, paquete antes/despuésidéntico, runbook recreó/iniciómantarrayaDEV y validóSwagger/Estado. Curl52Emptyreplydurantearranque seguido de validaciónposterior, sin ocultar el primerresultado.2594… procede de `exporting manifest list` enbuilddeEnviar; no es runtimeimageinspeccionada. Prepared94b… esotraexportación. ManifiestoDeveloperB672443AEE8A127DFBD4D166270F7470AD94E386425E8B31984FFAEBE0704A92 distingueprocedencia y activeRuntimeImageDigestObservedfalse. NoSQLreaplicado ni auth/writer/cambiosdepermisos.

Testerraíz revisó y ejecutó ForeignConfirmB0A323… enPS5.1: A-SINnormalLogin200/screens0, CONFIRM deHISTajena403/sinBearer401/logout200, candidata1/HIST0/cero vínculos y ochohuellas intactos. HistoricalConfirmTesterindependiente409vistaobsoleta/404otraconversación coninvariantes tambiénPASS. Con recarga/cancelaciónIAB AC19PASS, sin afirmar otra cuenta conCHAT enDEV(esa variante soloE-ISO). Cobertura16/24,28/40Tasks; todavía no dictamenintegral.

**Proveedor R3:** fuente/manifest6DD720FAAFF639A278C261CF204890F68B006AE2EF98A736FBD530B0A52D503A estable. RevisiónTesterraíz7fuentes/9protegidos coinciden y Production22activos idénticosar9,10marcadoresexcluidos/Googlepresente, evidencia `TEST-integration-r3-exclusion-20261208.json`.25/25unitarias sonpruebasDeveloper delinstrumento, no24AC. Se recibiófixdelinstrumento para clearContextinflight/clearTrace, conservóiteracionesprevias ypruebaroja. Parentauth yserviciorealno cambiados. GO Testerraíz para abrir mismaorigin `/spec007-integration`, inicialmenteDISARMED, SOLO consulta de compañía y despuésResetactual. No armarfault hasta nuevofixture/preflight.

**Seguimiento de filtro:** revisiónadicional de fuenteobservó que el nuevo typo podía omitir SubjectQuery/CompanyQuery de otroscontextos. NuestroAPP_A no los usa; no se ha enviadoeltypo enDEV. Developer prepara fixfocalqueconservatodoslosfiltros antesdesu retest. B55 se usa ahora únicamenteenconsultapuntualCOMPANY; no se presentaeltypo comoaprobado.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Consulta propia por código | Tester raíz en IAB | B55reportadaactiva, R3revisado, una compañía sin vínculos | Observar respuesta/HTTP/intención/header delmismoenvío, sinfault |
| Reset Run396/basal | Tester raíz | Inmediatamente tras consulta útil | Resetexactomanifiesto y lectorbasal5/10/owned0 |
| Preservar filtros del typo | Developer backend | Hallazgoestático acotado, sinruntimetypo | CopiarSubject/Company/App/contexto ypruebafocal; noEnviarotraporahora |
| Preparar carreraDEV | Developer fixture | Proveedor autorizado, sin ejecuciónDEV | Dosconvs/dosrondas/resetexacto ypruebasaisladas antesTester |
| AC16/postcommit yregresiones006 | Tester raíz | Espera nuevofixture/candidatarespectiva | MismoIAB/one-shot/invariantes; paresconusuariosúnicamentesintéticos |
| Accesonativo/negativoWEB/Google | Developer / Tester | Pendientesseparados; permisoPOreanudaciónvigente | No otrobrowser/login ni nueva solicitudrutinaria de credenciales |
| Conciliar24AC/40Tasks | Coordinator / Tester |16AC/28Tasks, noREADY_TO_CLOSE | Conservar evidencia/limpieza y tareasindependientes; no producción/commit/push |

## Evento SDD-007-067 — oráculo de consulta cerrado/basal y gateB0FE

**Registro:** 2026-12-08T01:18-06:00, America/Mexico_City. Testerraíz ejecutó la MISMA pregunta de código enB55+AngularR3: HTTP200/COMPANY/AgentCalls0 delmismoenvío, referencia exacta de la compañía sinvínculos. Selección/inserción en cursor conserva borrador/foco y no envía ni genera HTTPextra. `evidence/TEST-live-ui-20261208/TEST-code-query-and-reset.md`. QUERY-007-002CORREGIDO/RETESTPASS, sin extenderlo a paresPO ni otrasentidades. RootrecuperóIABtraskernelreset/timeoutmediantepestañatemporaldelmismoBrowser yrebindoriginal; no nuevo login ni transferenciadetokens.

**Cleanup completo deRun396:** Verify1previo/ResetexactoPASS y lecturafinal propiaPS5.1PASSa01:12:45.844788-06:00: negocio5GeneralCompanies/10CompanyApplications, compañías/vistas/operaciones/vínculos propios0, digestvínculosoriginalintacto/manifiestoinmutable. `final-baseline.json`. Sin borrarhistoricosQA ni relaciónnegativaexternaaesteRun. No volvera ejecutar Historical/Foreign contra manifiestoRESET. No fixture mutanteDEVactivoactual ni probesAPIencurso; Race soloLocalDB/preparación.

**ProveedorAngular:** R4F1150714F2BD66AA3753A6EA5B6D78B4C92E79DEEFB182E86C44F048BA93D55C entregada/congelada; deltaR3soloallowlistrelacionesoficialesincluyeAPPLICATION_ROLE/SCREEN_ROLE. Producto/requests/auth no cambiados.25unitariasDeveloperPASS; no confundir con24AC. R9servidor detenido por sesiónexacta23038/listener4221=0 y4200PID18948intacto. RevisiónindependienteR4 deTesterencurso; R3usadaenconsultaquedóacreditadaantes.

**RevisiónB0FE:** `evidence/COORD-B0FE-candidate-review-20261208.json` coteja125copias/hash contraB55, único cambio runtimecontroladorEDF4→603F679B…; delta concreto conservaSubject/App delcontextoyaclaraCompanynofiltrable/ausente/vencido. CatalogCOMPANY/auth/writer/contratos/SP sin cambio; SQLF906 recalculada igual.7SPEC007+91SPEC006Release PASS Developer, build0errores/68warnings existentes. PaqueteB0FE986A9F31A88E0F5581C1121486CCB8D2D3C480903EF76004B3721CFD9B8C coincide;125fuentes/143entradas, PrepararPASS/sinAPIcambios. Digestab95… procede de exportmanifestlistdebuild,noinspecciónruntime.

**GO operativo:** Developer Enviar SOLO el paqueteB0FE aDEVnormal porrunbook, una vez/sinSQL. Registrar hashantesdespués, build/arranque/Swagger/Estado y procedenciaexactadedigests, noidentidadruntimeinventada. Testerraíz esperaráacuseytrasR4revisada iniciará fixture NUEVO paraAC16/IA-no-autorización; no repetirRun396. Restoqueriescomparadas enlamismacandidataB0FE, usuariosúnicamentesintéticos; el parglobal sin filtro no se ejecutará si expone reales.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| EnviarB0FE | Developer backend | Gate067/paquetorevisado/PrepararPASS/basalrestaurado | Enviar una vez aDEV yacusarversiónsinSQL |
| RevisarR4/coberturarestante | Tester | Proveedorcongelado, revisiónsincalls | Confirmaraislamiento/proyecciónysubcapaspendientes reales |
| AC16 ypruebaIA | Tester raíz | EsperaacuseB0FE/revisiónR4, fixtureanteriorcerrado | NuevoRun/captura/invariantes, one-shotpostcommit/Status ycleanup |
| CarrerasDEVCode/Name | Developer fixture → Tester | Preparación/LocalDB8/8PASS, sinDEV | Entregarfuente/guardas/manifiesto/reset yesperarventanaexclusiva |
| ParesPO/referencias006 | Tester raíz | DatasetAPP_Aacreditado, compañíasbúsquedafocalPASS | Conversacionesnuevas/metadatosrealessaneados, sinenumerarusuariosreales |
| NegativoWEB/Google/accesonativo | Developer / Tester | Pendientesseparados, no bloqueanindependientes | Usar mediosautorizadosdelmismochat; no pedircreds/permisosvigentes |
| T037/T038/T039 | Coordinator / Tester |16AC/28Tasks, noREADY_TO_CLOSE | Consolidar fuentes/candidatas/cleanup, sinproducción/commit/push/cierreformal |

## Evento SDD-007-068 — acuseB0FE/R4 y entrada al casoAC16

**Registro:** 2026-12-08T01:24-06:00, America/Mexico_City. Developer ejecutó EnviarB0FE una vez, hashidénticoantesdespués; runbookrecreó/inicióDEV yvalidóSwagger, Estadorespondió. CurlEmptyreplytransitoriodearranqueregistrado; noSQL/pruebasAPI/BrowserporDeveloper. Tagrel-b0fe… correspondealpaquete;5b849… eslíneaexportmanifestlistdebuild,noinspecciónruntime. Preparedab95… separada. ManifiestoDeveloper37CA58F58AF2DB2F52FBFFB96753E68C81EC1D258F77697D99ADEAE390113722. No másdeployhasta nuevohallazgomaterial/despacho.

Testerindependiente revisóliteralmentematriz: AC20y24sonalternativasdecapaservidor y sus resultadosDEV400/payload,403/permiso, huellas/target/owner ya lascubren. Se corrigeexigenciaadicionalobsoletadeQA_COVERAGE,sin alterarmatriz ni inventarnuevaspruebas:18/24cumplidos;28/40Tasks. AC14 no sepromueveconlogout/otraCuenta: requieretransiciónrealdespuésREADY. HelperTTLnormalenpreparaciónsin auth/config/reloj/rolescambiados.

**R4revisada:** manifestF115…/7fuentescorrectas, DEVloopback+FaroGuard, scope/authparentnormaluna vez, allowlist/bounded64/sincuerpos/tokens/headersauthpersistidos. Productionexcluyeinstrumento,25testsDeveloperatribuidos. R4congelada;R9listener0y4200intacto. RevisiónpropiaR3Production22activos/10marcadores/Googlese preserva, deltaR4soloallowlistrelacionesnofuncióndeproducto. No nuevo navegador ni login para usar ruta.

**Despacho focalAC16:** Testerraíz, mismoIAB, mismapestaña/sesiónQAacreditada. NuevoBEGIN/Conversation yAssertConversationpropio→Loadnuevomanifiesto(seeds7)/Verify0→READYexacto→controlvisiblearmarone-shot→Aceptar→server200COMMITTEDnuevoentregadoaladaptador/client0→Statusreal200COMMITTED/éxitorecuperado→Verify1unafila/ceroasignaciones→Resetexacto/lectorfinalgenéricoindependiente. No usarRun396RESET. API/SQL/Browsersoloejecutorraíz duranteventana;Race/TTLsolo preparaciónhastaGO. El punto póscommit debe acreditarseporrespuesta200COMMITTEDvalidada/no-replayynoinferirsedeuntimeout. ElinstrumentonoautorizanihaceHTTPporcuentapropia.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| AC16Angular/API/DEV | Tester raíz | B0FE/R4listos, basal5/10acreditado | NuevoRun/controlone-shot/invariantes yResetexacto |
| Lectorbasalgenérico | Developer frontend | Preparaciónacotada, originalfijopreservado | EntregarSHA/selftestPS5.1sinDEV,paraResetdelnuevoRun |
| CarreraDEVCode/Name | Developer fixture | PreparaciónLocalDB8/8PASS, sinDEV | Entregarmanifiesto/reset/guardasyesperarfinAC16 |
| TTLnormal/AC14 | Developer backend → Tester | PreparaciónreadonlyAuthnormal, sincrearJWTnicambiarconfig | EntregarTTLexpmetadatosnoltoken; evaluarventanareal |
| Regresión006/paresPO | Tester raíz | F006sintéticoacreditado, no globalusuariosreales | IABconmetadatosmismoenvío;mantenerlímitedelparglobal |
| NegativoWEB/Google | Tester | Pendientesseparados delAPIque yaPASS | MismoBrowser/lectorautorizado, sinotraCuentaopermiso |
| T037/T038/T039 | Coordinator / Tester |18AC/28Tasks, sinpaseintegral | Conciliarfuentes/cleanup/pendientes ycontinuarindependientes |

## Evento SDD-007-069 — AC16 real PASS y entrega exclusivaAC17

**Registro:** 2026-12-08T01:33-06:00, America/Mexico_City. Testerraízcompletó AC16enB0FE/R4: nuevoRun2c4bf8c8-ae94-495f-905c-bc63a4fb8dc3, AssertConversation/LoadpropiosPASS yREADY2. Confirmreal200COMMITTEDnuevo/identidadvalidada→omisiónclient0(response_lost)→Statusreal200→UIéxitoexacto/resumen0/avisoerror0. TrazaunaCONFIRM+unaSTATUS; Verify1 unafilaexacta/sinasignaciones. InstrumentoDISARMEDverificado. Fuente `evidence/TEST-live-recovery-20261208/TEST-postcommit-response-loss.md`; no confundirconmockr8/replaysecuencial. AC16PASS,19/24AC,28/40Tasks.

**Cleanup:** nuevoRunResetexactoPASS01:26:07 ylectorfinalgenéricoindependientePS5.1PASS01:31:06.9306905-06:00:5/10,owncompanies/views/ops/links0,owner/SET7/manifest/conversaciónyhuellavínculoscorrectos. `final-baseline-generic.json`. Lector268D5546… revisado, original768524…intacto. No nuevosdatosactivos; historialnormalQAconservado/relaciónA-SINseparadapendienteWEB.

**ProveedorAC17:** DeveloperentregócoreBE9F…/LocalDB10/10PASS,sinDEV. RevisiónTester93DAB…conforme enbarrera/2clientes/camposconservados/huellas/cleanupSerializablesinborrarprefix/FKs. DetectóanchorfijoRun396obsoleto; corrección1EC4D3E60A0FE9A3EFCC169B88DA177E4EA17E1E35ABEC5A82E2A75192FDAF1EaceptaProtectedManifestPath acotadoalmanifestRESETactualycompruebaowner/másreciente,6/6focalesPS5.1sinrepetircore10/10. Se precisóqueRESET_PENDINGsoloenumeraIDshistoria delmanifest; normalReset sícompara realmentehistóricos. No suponeaprobaciónPOadicional ni suavizaguardas.

**GO exclusivo:** Tester `tester_spec007_provider` revisódelta conforme yrecibió Preflight→Run→Verify→ResetNORMAL, con ProtectedManifestPath=TEST-live-recovery-20261208/fixture-manifest.json y suManifestdecarreranuevo. La conversaciónPFAULTeslamásreciente; raíznocrearáqueries/altas/loginsdurantecarrera. Si preflight falla,no habrá login/altas. Registrydeseguridad/noSchema/noRoles/noSPnuevos semantienen. FuenteAPI B0FE+SQLF906congelados.

**AC14:** mediciónpropiaJWTnormalAchat900s; operación900s. FuenteProgramsinClockSkewoverride y ensambladolocal7.7.1 reflejado300s porDeveloper; norepresentainspecciónruntime. Brokerexpiraciónnatural enpreparación, sinAPI/SQLhastaGO. MantendráJWTsoloMEM y esperará una propuestaREADYfresca deIABparaCONFIRMvencido401; noidentificarotrasessionAPI conUXmismaSessionbrowser. No firmarJWTni alterarauth/reloj/config/roles, norevocarpermisosporinferir. Loque no seacreditequedaráPARTIAL.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| AC17DEVyReset | Tester | Exclusivarecibida/coreestable/anchoractualRESET/basalPASS | DosrondasCode/Name,Verify/Resetnormalybasalpropio |
| ConservarventanaAPI | Coordinator | Raceencurso, sinoperacionesraízenparalelo | MantenerIABquieto, noqueries/loginsniotrofixturehastaacuse |
| BrokerAC14natural | Developer | Solo preparación, TTL900+defaultskew300local | Entregarguardas/smokes/procedimientoantesGO, nosubirAPI |
| Consultas/referencias006 | Tester | DespuésdelaliberaciónRace | ParesIABsegurosenB0FE,usuariosAPP_Asintéticos, literalgloballimitado |
| NegativoWEB/Google | Tester | PendientesseparadosdelAPIyaPASS | Mantenermismonavegador/lectorautorizadoyreportarbloqueotécnicoreal |
| T037/T038/T039 | Coordinator |19AC/28Tasks, sinpaseintegral | Consolidarevidencias/candidatas/cleanupycontinuarindependientes |

## Evento SDD-007-070 — AC17 recibido y GO de expiración natural

**Registro:** 2026-12-08T01:57-06:00, America/Mexico_City. Coordinator recibe AC17 independiente: dos rondas Code/Name, una confirmación y una colisión por ronda, Verify/Reset normal y basal propio 5/10, sin asignaciones ni cambios de permisos. Informe TEST-AC17-dev-20261208.md SHA230C982282A59A09E4AF3B7749D195B2D685134FFACB207DB948D6857328F870. Cobertura vigente20/24; no24PASS ni cierre formal.

**GO focal AC14:** Tester raíz ejecuta Invoke-Spec007NaturalJwtExpiry.ps1 BCE7675C29D28FCEA66D36076844E647064E99B4795D394D61C830528D2A9161. Login normal A-CHAT; JWT exclusivamente en memoria, espera natural exp+300+30s; una propuesta Angular nueva READY2 creada dentro de su vigencia, target público con manifiesto/hash/owner. Primero GET normal debe devolver401 y SQL acreditar operación aún READY/vigente, luego un único CONFIRM con ese JWT vencido debe devolver401, candidato0/huellas iguales y logout200. Sin cambiar reloj, configuración, permisos, Google, SP ni firmar tokens. La sesión API de esta prueba es distinta de la sesión del navegador: no acredita por sí sola la reacción visual de la misma sesión caducada. No publicar el target hasta que exista la propuesta real. Tras resultado, cancelar desde la sesión normal, Verify0/Reset exacto y lector basal negativo independiente.

**Consultas B0FE:** se detectan dos fallos reales de interpretación: «busca las compañias» y «busca los roles de HINEBA» devuelven clarify frente a las formulaciones canónicas. Developer frontend prepara corrección limitada de alias con pruebas; R4/SQL/auth congelados. TURNNO ya coincide con su consulta canónica. Se conserva el límite de usuarios: solo conjunto sintético, sin enumeración global real.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| AC14 — expiración natural | Tester raíz | GO focal; helper revisado, sin alterar autorización | Iniciar espera privada; crear READY2 unos cinco minutos antes del gate; cotejar401/invariantes/Reset |
| Alias de búsquedas | Developer | Dos defectos reproducidos en B0FE | Corregir solo interpretación y entregar candidata/revisión antes de deploy DEV |
| Referencias y regresiones006 | Tester raíz | IAB disponible; datos sintéticos acreditados | Comparar entidades/filtros y selección/inserción; no consultar usuarios globales |
| Conciliar T026/T031 y evidencia | Coordinator | Entrega técnica recibida; QA sigue separada | Registrar método IAB+PowerShell y marcas solo por objetivos realmente cumplidos |
| Acceso negativo WEB y Google | Tester / Developer | API negativo acreditado, WEB/nativo pendientes separados | Resolver en este mismo Browser sin pedir de nuevo permisos o credenciales |
| T037/T038/T039 | Coordinator |20AC, sin pase integral | Consolidar y continuar tareas independientes; sin producción/commit/push/cierre formal |

**Conciliación T026/T031 (01:58-06:00):** entrega técnica DEV-technical-reconciliation-20261208.md recibida, fuentes propias QA reseñadas y objetivos cumplidos. Snapshot TASKS-v027 previo; se marcan ambas,30/40. T026 adopta método autorizado IAB+PowerShell deHMS064/068 en lugar del modo DEV MJS; no otro Browser/CDP ni caso omitido. T018 sigue PARTIAL por negativoWEB, T022 por expiración/UX. Las30marcas no equivalen a QA integral.

## Evento SDD-007-071 — regresión propia y conciliación de bloques

**Registro:** 2026-12-08T02:04-06:00, America/Mexico_City. Tester raíz completa AC22: recuperación historyOpen200, selección válida de referencias recuperadas, badge original/computed, USERcorreo/ROLEnombre-aplicación, roles homónimos A/B porID/reemplazo independiente, Enter sin envío, reload/salida/retorno con selecciones0 e historial conservado. Seis entidades seleccionadas/insertadas sin enviar; fuentes TEST-queries-B0FE-20261208.md y TEST-references-history-B0FE-20261208.md. Son comprobaciones propias;21/24AC y30/40Tasks. AC21 conserva dos fallos focales de alias y límite global de usuarios, no se declara PASS del conjunto.

**Revisión de corrección:** delta literalB8DAEF… solo añade palabra busca a dos gramáticas, fuentesController295CCD…/CatalogLanguageA99ED…. Program8CB921… y SQLF906 recalculados iguales por Coordinator. Developer entrega pruebas101/101 (10SPEC007+91SPEC006), build0errores/68warnings existentes; primerfallo de layout del recurso de tests registrado y resuelto sin editarProgram/testsfijos. Developer backend prepara paquete inactivo; falta revisiónSHA/GO de Enviar y retest IAB, no se cierran QUERY003/004 por tests.

**AC14:** helper real47211 envejece JWT normal, gate02:16:13-06:00, sin target todavía. No nueva propuesta antes de retest ni auth/config/SQL modificados. Propuesta nueva debe estar READY/vigente al gate; se registrará como frontera API y no como misma sesión visual por inferencia.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Paquete de alias | Developer | Fuente congelada y delta revisado, Preparar en curso | EntregarSHA/manifiesto y esperarGO de Enviar |
| RetestQUERY003/004 | Tester raíz | Después de activación acreditada | MismaIAB/nuevas conversaciones, HTTP/intención/AgentCalls/referencias |
| AC14 — transición natural | Tester raíz | JWT privado envejeciendo, gate02:16:13 | CrearREADY2propio/target/invariantes y ejecutar401 natural, despuésReset |
| AC06 — negativoWEB | Tester / Developer | API yaPASS, entrada nativa pendiente separada | Comprobar medio en este chat y login QA sin divulgarvalores |
| T003Google/parglobalusuarios | Coordinator | Pendientes separados, no bloquean corrección ni prueba natural | Conservar límites y necesidad exacta sin inventarPASS |
| ConsolidaciónT037..039 | Coordinator / Tester |21AC/30Tasks, no cierre integral | Continuar casos y completarcleanup/evidencia |

## Evento SDD-007-072 — revisión y GO de activación de alias

**Registro:** 2026-12-08T02:06-06:00, America/Mexico_City. Revisión propia COORD-0693-candidate-review-20261208.json:125fuentes/hashconformes, doslíneasruntimebusca,143entradastar/125fuentes/0prohibidas. Paquete0693DBFBB7AA22B292397E17AB831F2D6A1C72B78FD6DFDF8F5742881A1D4DEF, PrepararPASS/inactivo. Program8CB921…/SQLF906intactos. Developer entrega manifiesto80D227…/reporte360F524…, fuente36453D…/diffB8DAEF…;10+91pruebaslocalesPASS atribuidas aDeveloper, noQAfuncional. La primera guarda de nombres confundió AzureKeyVaultSecretProvider.cs con secreto; se cotejó allowlist/extensión/ruta exacta, no se omitió contenido prohibido.

**GO operativo cubierto por PO011:** Developer Enviar una vez SOLO0693 aDEVnormal porrunbook, sinSQL/auth/cambiofrontend. RegistrarSHAantesdespués/arranque/Swagger/Estado y procedenciaexacta de digests. Sin targetAC14 todavía; authJWT/SPinalterados. Trasacuse raíz retesta pares/filtros enIAB, luego creaREADY2propio para gate02:16:13. No producción/commit/push.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Activar0693 | Developer backend | GO focal, paquete revisado/PrepararPASS | Enviar una vez y acreditararranqueSHA, sinSQL |
| Retest alias | Tester raíz | Esperaacuse0693 | Consultas nuevas exactas/canónicas eimpactofocal |
| AC14API/Angular | Tester raíz / Developer frontend | Esperanatural viva; UI403unitPASS, escenarioIABenpreparación | Combinarcapasconlímites, noafirmarmismasesión |
| NegativoWEB | Tester | Entrada nativa técnica pendiente | UsarsoloIAB/lectoraprobado sin nueva solicituddecredenciales |
| Consolidar | Coordinator |21AC/30Tasks, sinpaseintegral | Registrar porcaso ycontinuarcleanup/pendientes |

## Evento SDD-007-073 — retest0693, fallo del instrumento y nueva espera

**Registro:** 2026-12-08T02:11-06:00, America/Mexico_City. Developeractivó0693una vez/SHAidéntico, Swagger/Estadorespondieron; manifest-list47a897… esexportdebuild, noruntimeinspeccionado. Testerraízrevalidó parescompañías/roles/pantallas/TURNNOenIAB, todas200/AgentCalls0yref/textoequivalentes. ReferenciaCOMPANYporcódigo006exacta1. QUERY003/004quedanretestPASSdeparidadconcanónica, noredirecciónsemántica inventada: rolesHINEBA sigueSCREEN_ROLE/SubjectHINEBA (sintéticoScreenHINEBA/ROLE); el applicationCode del observador es soloheurísticasolicitada, nofiltroefectivo. Seconservaráeste límiteexplícito.

**Fallo de instrumento, no producto:** brokerBCEfallóalrestarDateTime/DateTimeOffsetdespuésdeacreditarREADY2/owner/candidato0; noexpiryGate/confirm. Login/screens/logout200. Result original inmutable; candidatano creada. RootRechazar200/Verify0/Resetexacto/lectornegativo418DpropioPASS02:10:13,basal5/10/owned0/digestintacto. No perderRun10574dc8…nihistorialdelhallazgo.

**GO de retest instrumental:** helperE486080AABE65A1CC55E55F91C6FA68157AED84F704C1D7242BA3C16FAA44F8DuniformaDateTimeOffset/SQLUTC; selftestejercitalaexpresiónrealdeespera/conversiónsinAPI/SQL/credenciales. Indicador8huellas solo seactivaalcompararpost. Tester raízrelanzaesperanormalcontraTARGET/SALIDAnuevos, sinhacerSQLhastaotraREADYfresca; mismocontrol401gate/únicaconfirmación/invariantes/logout. No se reutilizatokeneliminado ni se alteran reloj/auth. UIr10separada yaobservada401trasREADY, avisoexacto/ambosdisabled/confirm1/status0/writes0/éxito0; noeselmismoJWTniunrecorridoDEVúnico.

**Método del parusuarios:** `lista los usuarios` era canónica PROPUESTA porCoordinator,no literal obligatoriadelPO. ElPOexigeusuarios soloenconjuntosintético. Para comparar sin inventarotraaprobaciónni volcarreales, sepreparandosconversacionesnuevasconidénticopreludioAPP_Asintético ysecompara literal `busca los ususarios` con follow-upcanónicovigente `usuarios`. Seconservala prueba nueva sinpreludio (clarify/pideaplicación), lossueltosglobales noejecutados ylosresultadosanteriores; no seafirmaqueclarifyequivalgaalistado. Esajustedelmétododedatos, nocambiodeproducto/permiso/alcance.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| EsperaAC14corregida | Tester raíz | FuenteE486revisada, primerRunrestaurado | NuevoJWTnormal/targetnuevo/esperareal, READYfrescoantesdelgate |
| Parusuarioscontextual | Tester raíz | Dosconversacionesnuevas/preludioidénticosintético | Compararliteral/canónica yusuariosexactos, documentarmétodo |
| NegativoWEB | Tester | Todavía separado delAPI | UsarIAB/entradaautorizada, nootrascuentas |
| Consolidarretst/índice | Coordinator / Tester |21AC/30Tasks, nocierrefundido | Registrarporcapas/hashes/cleanup yseguirindependientes |

## Evento SDD-007-074 — AC21 PASS,31Tasks y estado de los medios

**Registro:** 2026-12-08T02:15-06:00, America/Mexico_City. TestercompletóparusuariosenDOSconversacionesnuevasconpreámbuloAPP_Aidéntico:200/APPLICATION_USER/AgentCalls0/USER01+USER04 iguales; headings/referenciaAPPdiferentesdeclarados. Compañías/roles/pantallas/TURNNOretst0693PASSdeparidad; códigos006puntual1. Se cierraAC21conmétodoHMS073/límitesexplícitos, sinvolcarglobalrealniatribuirAPPLICATION_ROLEaSCREEN_ROLE. AC22/6entidades previos preservados en superficies idénticas; T036marcada, snapshotTASKS-v029previo.22/24AC,31/40Tasks, AC06/14 pendientes.

**InstrumentoAC14:** primerRun10574dc8…cancelado200/Verify0/Resetexacto/lectornegativoindependiente418D…PASS02:10:13:5/10,owncompanies/views/ops/links0/candidatoCodeName0/digestigual. ResultadoBCEBLOCKED_OR_FAILinmutable,sinCONFIRM. E486corregidorevisado/selftestincluyeresta/conversiónUTC, GO073realen74848:login/screens200,exp02:26:22,gate02:31:52-06. TargetR2todavíanoexiste;BEGINdebeserposterior02:18paraoperaciónvigentealgate;READYantesdeexp. Noalterar auth/config/reloj/roles ni reusarJWTeliminado.

**UXr10:** IABtab9propiaREADY→Aceptar→401mock/avisoexacto/ambosdisabled/confirm1/status0/writes0/éxito0; tabcerrada/listener4222retiradoexactamente/4200PID18948intacto. AcuseDeveloper811BB596…; TesterrevisóactivosRelease22/DEVporSHA/10marcadoresausentes/GooglemarkerpresenteenTEST-release-exclusion-r10-20261208.json. NoalteraciónnormalDEV/Producción/R4; UXmocknoeselJWTreal.

**Medio nativo:** lectura propia de inventario IABcontrolablebrowser2,peroNativeappsdevuelveparadaporphysicalEscapeynoenumeraventanaCodex. PO022yaautoriza; nofaltalectordeSECRETnipermisoFaro/Google. NoIDsobservadosparainputnativo,noseinventan. ControlDOMsiguepermitidoporerrorpor-superficie; únicamenteelretstWEBdesesiónnuevaA-SINdependedereanudaciónrealenCodexWindows/nuevoturno. NoBrowseralterno/CDP/puenteportapapeles/otraCuenta. Nopediroligamenteloginmanualniotrascredenciales.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| AC14naturalR2 | Tester raíz | EsperaJWTnormalactiva,gatenuevo02:31:52 | CrearREADY2nuevoentre02:19y02:25,publicartargetpropio,invariantes401/Reset |
| Consolidarconsultas/fuentes | Coordinator / Tester | AC21/22PASS,31Tasks | Actualizaríndice/defectos/fechas yconservarlímitesexactos |
| AC06negativoWEB | Developer / Tester | APIA-SIN200/403sinfilas; Windowsinputpausada | UsarventanaCodexsolocuandoelruntimeenumerelacapacidad; nopermisoFaronuevo |
| FinalizarfixtureA-SIN | Developer | ExcepciónPO021temporal,casoWEBbloqueado | TrasventanaQAactual,Resetporclavessello/Verify0; preservartestpendiente |
| T022/T035/T037..039 | Coordinator / Tester | EsperanresultadoAC14/medioQA, sin24PASS | Completar loindependiente ydictamenreal, sincierrefalso |

## Evento SDD-007-075 — READY2 fresco y ventana exclusiva AC14

**Registro:** 2026-12-08T02:20-06:00, America/Mexico_City. Tester raíz creó desde IAB nuevoBEGIN en0693/R4, AssertConversationpropioPASS, LoadnuevoRun e4a9f716-953f-4157-81b7-34847286d24b/7semillas, capturaexacta→READY2 antesdeexpJWT02:26:22. Conversationb57c433e-f36b-1410-89c5-007abd9c3a9b/view4c02f404-906a-42cf-a304-65d97a8d2282/op74f5778b-cc2f-429d-9b6e-75b37ae3e3f6; canAccepttrue/controlDISARMED. Verify0PASS, targetatómicopublicado02:19:03conmanifestSHA. Evidencia `TEST-natural-expiry-r2-20261208/ready-ui-observation.json`/ownership/load/verify/target. Primera redireccióndesalida fallóporcarpetaaúnnoexistenteantesdeLoad; secreócarpetaypreflight/LoadúnicoPASS, sinrepetirDML.

**Exclusiva:** broker74848permaneceactivo, targetpublicado/Verify0yownerpropiosacreditados; lecturadelbroker/postchecksseconfirmaránconresult.json. Todavíanoresultadodelgate/confirm. RootmantieneIABenpropuestasinAceptar/Rechazar/navegar. No queries/poda/otrofixture/ResetAU/deploy hastaresultado. Operacióncreada02:18aprox/TTL15mincubreelgate02:31:52; nuevosescritosindependientesestánprohibidosdurantecomparaciónde8huellas. SessionAPIprivada distinta delaIABse conserva explícitamente.

**Siguiente limpieza:** alterminarResultado+Verify/Cancel/ResetexactoCase14, DeveloperretiraAUtemporalA-SIN bajoPO021/Runab971223…/helperBBD7753E/SQL8B0E, solamenteclave/JoinedAt/LastAccessNULL/roles0; salidaResetincluyeVerify0transaccional. No usarModeVerifydespuésReset,exigefilaactiva. No invocarlectorbasalcompañíascomopruebadelaAU. Siestadocambió,abortaryconservarbloqueoexacto.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| AC14fronteraexpirada | Tester raíz | READY2propio antesexp/gate02:31:52/esperaviva | GET401mismaJWT,unCONFIRM401,0candidata/8huellas ylogout200 |
| ResetCase14 | Tester raíz | Despuésdelresultadodelbroker | Rechazar/Verify0/Resetexacto/lectornegativoindependiente |
| ResetAUnegativa | Developer | PREPARADA, noSQLhastaGOdespuésCase14 | EliminarúnicamenteexcepciónQA/JoinedAtexacto yacreditar0 |
| AC06WEB | Tester / Developer | BloqueosoloentradaWindows,métodopreparado/APIyaPASS | RequierequeCodexreanude capacidadnativadeverdad/nuevoturno, sinloginmanualdelPO |
| Consolidación | Coordinator |22AC/31Tasks, casosindependientescompletados | Esperarpruebarealenprogreso,conservarfuentesehistorial; sin cierre falso |

**Precisión de teardown AU (2026-12-08T02:29-06:00):** las filas074/075de retirotrasventanaeran preparación, SIN GO ejecutado. PO021yelpurpose delmanifiestoexigenconservarla relaciónA-SINhastaacabarTODOSsuscasosQA. AC06WEBnohaacabado: mantenerfixturetemporalactiva/conroles0, sinasignacionesadicionales y bajoresponsabilidadDeveloper. RetiroexactoesúltimopasotrasretstnegativoWEB, noantes; no seeliminamanifiesto ni sedebe provocarotrareaplicación/aprobacióninnecesaria. ResetCase14sísecompletaráalterminarbroker. Googlecontinuapendienteseparado, no condicionadesarrollonormalDEV.

## Evento SDD-007-076 — AC14 real PASS, Reset y33Tasks

**Registro:** 2026-12-08T02:34-06:00, America/Mexico_City. TesterraízR2E486completóesperanatural: login/screens200, READY2IABpropioantesexp, GET401yúnicoCONFIRM401algate02:31:52conoperaciónvigente, candidata0/sinasignaciones/8huellasiguales/logout200. TodosChecks true; resultSHA BB616035AB4838490029E0397CB35F13B48E47A10D8780D73364367AF1F6ECD7. UX401r10propia complementa, sesionesAPI/IABdistintasdeclaradas; AC14PASSporcapas,nounúnicoclicDEV. ParentmatrizpiderevocaciónOexpiración, no ambas; E-ISOrevocaciónyaacreditada.

**Limpieza:** IABnormalRechazar200/cancelaciónexacta/summary0/DISARMED. Verify0/Resetexacto/lectorindependiente418DpropioPASS02:32:26.6349016:basal5/10,owncompanies/views/ops/links0,candidatoCodeName0,digestigual/manifiestoRESET. BasalSHA1DE2BBA0BF67A0E1E7DF398D5A1322D1CF685F18FA07719F4B77C06283BC7664. Fuente TEST-natural-expiry-r2-20261208/TEST-natural-expiry.md. Proceso74848terminado/sesióncerrada, sincredencialestokenspersistidos. PrimerBCEfallidoysuResetpreservados, QA-TOOL002retstrealPASS.

**Estado:**23/24AC,únicoAC06negativoWEBparcial. T022/T035marcadasporobjetivoscumplidos, snapshotTASKS-v030;33/40Tasks. GoogleT003separado. AUtemporalPO021sigueactiva SOLOdurantecasosdependientesnoacabados,conroles0; noGOdeResetanticipado. Case14noafectósurelación. Developerrealizaretiroporclave/sellocomoúltimopasodeAC06.

**Revisiónsemántica separada:** aliasQUERY003/004paridadPASS0693; seinvestigasololecrura silacanónicaSCREEN_ROLE/SubjectHINEBAesliteralmentelacontratadaopreexistenteambigüedadApp/Screen. NobaseparaafirmarAPPLICATION_ROLEyaPASS;respuestaSCREENsintética/ROLEquedópublicadaexplícita. Sin cambiosproducto/pruebasnuevas/deploy/SQLporinvestigación.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| DiagnósticosemánticoRolesHINEBA | Developer frontend | LecturaactivadesolicitudPO, sinmutaciones | Cotejarcontrato006/fixture yrecomendartratarambigüedadsegúnalcance |
| ConsolidarAC14ycobertura | Coordinator / Tester |23AC/33Tasks,fixturesCompanyrestaurados | RegistrarSHA/evidenciayprecisiónporcapas, no24PASS |
| AC06WEB/T018/T032/T034 | Tester / Developer | BloqueadopormedioWindowspausado, noSECRET/Google | ReanudarcontrolnativorealenCodex/turnonuevo,loginQAautónomoyrechazo |
| RetiroAUPO021 | Developer | Preparado, esperaTODOSloscasosdependientes | Resetexacto/JoinedAt/LastAccessnull/roles0yVerify0transaccional |
| T037/T038/T039 | Coordinator / Tester | Esperadiagnósticoydictamenconpendientes | Completarconsolidaciónsinrecomendarcierrefalso |

## Evento SDD-007-077 — filtro exacto SCREEN y decisión de la abreviatura

**Registro:** 2026-12-08T02:39-06:00, America/Mexico_City. DiagnósticoDeveloper692C37…acreditaporfuentequecódigoaplicaciónrow.DetailestabaentrandoenOriginValues SCREEN; una pantalla `SPEC006…HINEBA`pasavalidaciónexactaporDetailHINEBA. Q02309exigepantallaexacta, porloquesedespachaQUERY005(sin esperarPO): retirarsoloidentidadfalsaDetail/preservarCode-Name/homónimos/otrosorígenes, pruebasrojo-verde yregresiones pertinentes, sin SQL/auth/contratosnuevos/SPEC006cerrada. Sinmásdeployhastapaqueterevisado.

**Control propio:** raízIABejecutó nueva `lista los roles de la aplicación HINEBA`en0693:200/APPLICATION_ROLE/AgentCalls0, AppHINEBAy3rolesHINADMIN/HINVENTAS/SPEC006CHAT68QA_ADMIN. Es lectura catálogoRoles.ApplicationId, no asignaciones. EfectivosNO_DISPONIBLEenDTO; no secopianausuariosreales.

**Decisiónfuncionalpuntual:** se preguntóPOporasíncrono: para`rolesdeHINEBA`¿preferirAppCodeexacto,aclarandosihayPantallaexactahomónima, oconservarreglaanterioryexigirpalabraaplicación? Pendiente respuesta, noseimplementaesaprecedenciaporinferencia. PropuestaconcretaD4F7…usaListEntitiesAsyncAPPLICATION/SCREENautorizadosyExploreAPPLICATION_ROLEexistentes, sinhardcode/SP/rutas/DTO/roles/auth/nuevosdestinos; fallocatálogonorecaeenpantalla. Ambasliteralessinexplicitappmantienenparidad006actual, peroestaigualdadnoasegurainterpretaciónApp.

**Seguimiento:** T036seREABREparaelpendientePOadicional/QUERY005(snapTASKS-v031),32/40marcadas. AC21/22originalesporcapas/6entidadesconservanPASSconlímites,23/24AC; noseafirmaquerolesbareyaesAPPcorrecto. AC06WEBsiguesolobloqueadoporinputWindows, nofaltaSECRET/Google. AC14real23PASS/ResetCase14/basal5-10intactos. NoGOdeResetAUhastaacabartodossuscasosnegativosWEB.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| QUERY005exactitudSCREEN | Developer frontend | Enimplementaciónfocalautorizada | Corregiridentidad, probar/entregarfuentecongelada, sinDEVSQL/deploy |
| PropuestaabreviaturaHINEBA | PO | Preguntafuncionalpendiente, propuestaD4F7concreta | Elegiraplicaciónexactaconaclaraciónocolocaciónexplícitaactual |
| Paqueteyretestfocal | Coordinator / Developer / Tester | Despuésdeentregatécnica ydecisiónsiaplica | RevisarSHA/activarDEVsegúnPO011/retestIAB,sinrepetiraltas |
| AC06WEB | Tester / Developer | MedioWindowsinputpausado, APInegativoPASS | ReanudarcapacidadenCodex/turnonuevo,sinpedircredenciales |
| T037/T038/T039 | Coordinator / Tester |23AC/32Tasks, nuevosdefectosconseguimiento | Consolidarconlímites/noREADY_TO_CLOSE,sindetenerloindependiente |

## Evento SDD-007-078 — candidata574B de filtroSCREEN revisada, GO DEV

**Registro:** 2026-12-08T02:48-06:00, America/Mexico_City. DeveloperQUERY005snapshot295CCD→26935CA21CA9C70FC2FA45097CB21642C2D7DD7F683EF31D52DD66F200694635, deltaexactounalínea(retiraDetaildeSCREENOriginValues),13SPEC007+91SPEC006PASS, build0errores/68previas. Correcciónrespetacódigos/títulos/pantallasHomónimas/ámbito, noconfundecódigoAppconidentidadScreen. Reporte204B6843…/manifest52BD7…; sinSQL/auth/contratoscerradosnuevos.

**Preparar/cotejo:** Traer04C252…fresco0693,124/125fuentesiguales/únicocontrollermodificado. Paquete574BAE5FCF5F4B390217B65EB45D4F5A016AD2305490747CD61AA4237E822A65preparadoinactivo/SHAsconstantes; buildmanifestlist94d0…noinspecciónruntime. Root COORD-574B-candidate-review-20261208.json recalculó125sourceYstageREALES,125archivospermitidos/143entradas/0prohibidos, Program8CB921/SQLF906intactos. AppCodeprecedenciaD4F7NOimplementada: POaúnsinresponder, elapsednoesaprobación.

**GO cubiertoPO011:** Developer EnviarUNAvezsolo574B aDEVnormal porrunbookenprocesoexternopwshcompatible, exitcodenativo ysalidaverificable/Estado. No guardafalsaLASTEXITCODEsobrePS1con&; nomodificarrunbookcompartido. SinSQL/roles/auth/operacionesCompany. Despuésdeacuse, RootIABretestbareDetailmismatchclarify0,AppHINEBAexplícita3roles,pantallaexactayhomónimos. No repetiraltasniresetAUnegativapendiente.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Enviar574B | Developer backend | Paqueterevisado/PrepararPASS/GOactual | UnaactivaciónDEV,SHAs/exit0/SwaggerEstado, sinSQL |
| RetestQUERY005 | Tester raíz | Despuésdeacuse | Pantallaexacta/ámbito/falseDetailclarify0 ycatálogoAppsinregresión |
| DefinirabreviaturaRolesHINEBA | PO | Preguntafuncionalpendiente, propuestaconcretaD4F7 | Elegirregla; no seimplementacambioporpreselecciónotiempotranscurrido |
| AC06WEB | Tester / Developer | Nativeinputpausada, IABDOMpermitido, SECRETdisponible | ReanudarmedioWindowsreal/turnonuevo; nocuenta personal/nuevopermiso |
| ConsolidarT037..039 | Coordinator / Tester |23AC/32Tasks, no cierre | Completarretst/índice/pendientes ytablaúnicavigente |

## Evento SDD-007-079 — retest574B y QUERY006 real

**Registro:** 2026-12-08T02:54-06:00, America/Mexico_City. Enviar574Búnico/exitnativo0/SHAsconstantes/SwaggerEstadoPASSporDeveloper, manifiestoCE77D74…; digest439c…esbuildmanifestlist,noinspecciónruntime. RootIABrecuperótab1trasresetdeKernel(sinlogin/nuevoBrowser) yretestó6consultasnuevas. QUERY005PASSfocal: bareHINEBAahoraclarify/ref0, aplicaciónexplícitaHINEBA3roles, códigoSCREENexactoconAppHINEBA/APP_Acorrecto.

**NuevoFAILfactualQUERY006:** `Dame los roles de la pantalla SPEC006CHAT68QA_SCREEN`sinAppdevuelve200/SCREEN_ROLE/AgentCalls0,headingSCREENELFAROúnicoy6rolesmezcladosde6Apps,1SCREEN+6ROLE; debíaaclararaplicaciónporhomónimosQ02309. UnitariosanterioresusabanleftIdentitydistintas, noformarawrealSQL. Raízabriódefecto/asignócorrecciónfocaldeagrupamientoámbitoalDeveloperfrontend, conrawIDsnull/codeidéntico/appsdistintas y positivos scoped. DetailpermaneceexcluidodeIDENTIDAD; puederepresentarámbitoSOLOdondecontratoloacredita. NingúnSP/auth/roles/escrituracatálogo nuevo; noesperaPOparaelcontratoyaaprobado.

**Cobertura:** AC21FAILnuevoconservandopasesanteriorescomohistoria;22PASS/1FAIL/1PARTIAL(06).32/40Tasks. Caso14realPASS/Reset/basal5/10 y22historialsiguenconlímitesacreditados. FuenteTEST-query005-574B-20261208.md. T036sigueabierta. POaúnsinrespuestaaabreviaturaAppCodeD4F7,no seimplementa. NativeinputWindowsigualpendiente, noreintentarloginpidiendoSecret.

**Paralelo:** DeveloperbackendyaTraer574Bfresco36A329…encomparación025208; esperafuente006congeladaparacotejar/stage/Empacar/Prepararinactivo. NoEnviarhastaGOconSHA, noSQL/APIfuncionales/Browserporagente. TodosfixturesCompanyRESET; AUnegativaPO021permanecedurantesuscasospendientes/roles0, sinResetanticipado.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| CorregirQUERY006 | Developer frontend | Reproducciónreal/contratoQ02309, GOlimitado | Agruparporidentidad+ámbitoreal, testredrawIDsnull/positivosscoped |
| Prepararcandidata006 | Developer backend | Traer574B36A329listo, esperafuentefinal | Diff/stage/Prepararinactivo/manifestSHA, noEnviar |
| RetestAC21 | Tester raíz | Despuésdeactivaciónrevisada | SinAppaclara; conAppsóloconjuntoexacto, metadatosobservados |
| Reglaabreviatura | PO | Preguntaasíncronapendiente/selecciónnoenviada | ElegirAppCodeexactooformulaciónexplícitaactual |
| AC06WEB | Tester / Developer | InputWindowspausada, IABDOMoperativo | ReanudaciónrealdelmedioenCodex/turnonuevo, noGoogle/Secret |
| Consolidación | Coordinator |22PASS/32Tasks, noREADY_TO_CLOSE | Ejecutarloindependiente, preservarfallosycierrecondicionado |

## Evento SDD-007-080 — revisión006 y GO de candidata73CB

**Registro:** 2026-12-08T02:57-06:00, America/Mexico_City. Fuente0063A484E896291987863C23D71FAE1D6237C4685AD7E4DD4BE3F47F403ACC93B0Ccongelada; corregidaidentidadcompuestaSCREEN_ROLE/LTRporámbitodeAppconformaraw8columnasSQL/IDsnull. DetailseusaSOLOcomoámbitodondecontratoSQLloacredita, noidentidad; candidatosaclaranApp. Dospruebasrojo1FAIL/1PASS→verdeSPEC00715/15 ySPEC00691/91, Release0errores/68previas. Snap26935conservado; R4/Company/auth/SP/contratoscerradosinalterados. FuenteAF2838…/manifestE93CA7…; propuestaprecedenciaAppD4F7noimplementada/POsiguependiente.

**Paquete:** fresh574B36A329…/124igualesysoloControllerdifiere.73CBDF8356BD94B6149E6DDD3043F2CD0491B722E5B04526349C8F99EC48320D preparadoinactivo/exitnativo0/SHAconstante. Root COORD-73CB-candidate-review-20261208.json verifica125SourceYStageREALES/125permitidos/143entradas/0prohibidos/Program8CB921+SQLF906intactos. Prepararmanifestlist0bbb…provenienciabuild,noRuntimeInspect.

**GOoperativoPO011:** Developer EnviarUNAvezsolo73CB aDEVporrunbookexternopwsh/exitnativo/SwaggerEstado, SHAantesdespués. SinSQL/AUReset/auth/Browserfuncionalporagente. Despuésacuse RootretestIABhomónimosSINAppclarify0/conAppHINEBA-APP_Aexactos/títulounívoco/ApplicationRolepreservado/QUERY005sinregresión. No repetiraltas.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Enviar73CB | Developer backend | Paqueterevisado/GOdeesteevento | UnaactivaciónDEV/exit0/SHA/SwaggerEstado, noSQL |
| Retest006/AC21 | Tester raíz | Esperaacuse73CB | Queriesrealesnormalesypruebasnegativasdeexactitud/ámbito |
| AbreviaturaRolesHINEBA | PO | Preguntafuncionalpendiente/propuestaconcreta | Elegirregla; noseimplementahastarecibirrespuesta |
| AC06WEB | Tester / Developer | EntradaWindowsaúnpausada, permisosyaautorizados | ReanudaciónrealenCodex/turnonuevo, no loginmanualniSecretporchat |
| Consolidar | Coordinator / Tester |22PASS/32Tasks, QA21falloenretst | Completarfuentes/defectos/seguimientoconrecomendaciónreal |

## Evento SDD-007-081 — homónimosPASS, etiquetaROLEreabierta y GO DF37

**Registro:** 2026-12-08T03:11-06:00, America/Mexico_City. RootIAB73CBretest6queries: SCREENcodehomónimoSINApp200clarify0ref/pideaplicación; scopedHINEBA/APP_Asolorolcorrecto, títulounívocoHINEBAcorrecto, APP_ROLEHINEBA3roles, bareHINEBAclarify0preservaQUERY005. QUERY006PASSfocal/AC21restaurado. Unprimer intentoIABfallóporbotóndesprendidotrasreload; trazaacreditósólohistoryList/sinchat, sel eyóUIyenvióuna vez; no duplicadoni defectoproducto.

**NuevoQUERY007/AC22FAIL:** alabrirhistoriadetítuloSCREENúnicoHINEBAyseleccionarROLE, IDcorrectof9867d4c-2c64-44e4-ac32-c72425c6031d, badgeinsertableincluyeestado/DescripciónHINEBAenvezde`SPEC006CHAT68QA_ADMIN-HINEBA`. EsmetadataselecciónROLEsinAppName/AppQuery; textooriginaldelmensajedebeconservarse. Developerdespachadoyentregófix3líneasRoleReferenceLabel→ScreenApplicationScopeenSCREEN_ROLE/LTR/right,sin cambiarID/texto/Controller3A484E. Sourcepartial172E729C1A96C1CB3186B5A42D9D8489D9EE41F6060FE793D22E7B6EE13E4A97baseEE3FFF;2testsrojos→SPEC00717/17+SPEC00691/91/build0errores68previas. Reporte793EE1…/manifestA274E3…; noAppprecedenciaD4F7.

**Revisión/GO:** paqueteDF376D98D85C94C167E4954D28AB42C78B6FE1C29EEA6C262C58AAA2CEC70511preparadoinactivo/exitnativo0/hashigual. Fresh73CBEA0961…/124igualesúnicopartialdifiere. RootCOORD-DF37-candidate-review-20261208.jsonrecalculó125sourceYstageREALES/125permitidos143entradas0prohibidos/Controller3A484E+Program8CB921+SQLF906intactos. GOPO011DeveloperEnviarUNAvezsoloDF37aDEVporpwsh/exit0/SHA/SwaggerEstado, sinSQL/auth/AUReset. Rootretstnuevomensaje+selección/inserción/ID/tipo/mensaje/historiacreadaenDF37, no afirmarmigracióndemetadatoshistóricosanteriores.

**Estado:**22PASS/1FAIL22/1PARTIAL06,32Tasks; AC21filtroslistascorrectosconlímites. POaúnsinresponderreglaAppCodeabreviada; noreglarporpreselección/tiempo. NativeinputWindowsbloquea06WEB,sinproblemalectorSECRET/Google. CompanyfixturesRESET5/10últimabasalpropia02:32; nocreatesCompanyposteriores. AUPO021durantesuscasosdependientes, noretiroanticipado.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| EnviarDF37 | Developer backend | GOactual/paqueterevisado | UnaactivaciónDEV/procesopwsh/exit0/SHASwaggerEstado |
| Retest007/AC22 | Tester raíz | TrasacuseDF37 | NuevoresultadoROLEsinAppQuery→NAME-AppCode/IDigual,insertarsinenviar/historia/mensajepreservado |
| ReglaabreviadaHINEBA | PO | Preguntapendiente/propuestaD4F7 | ElegirAppCodeexactooformulaciónexplícitaactual |
| AC06WEB | Tester / Developer | EntradaWindowspausada/medioDOMsífunciona | ReanudaciónrealdelmedioCodex/nuevoturno, sinpedircredenciales |
| T037/T038/T039 | Coordinator / Tester |22PASS/32Tasks, solocorrección007independiente | Consolidarretst/fuentes/pendientes; no24PASS/READY_TO_CLOSE |

## Evento SDD-007-082 — entrega consolidada y dependencias del PO

**Registro:** 2026-12-08T03:21-06:00, America/Mexico_City. Coordinator recibe EnviarDF37 único, exitnativo0/SHA estable/SwaggerEstado; reporteD9062894… y send-completion1F456821…. Tester raíz verificó en el mismo IAB el nuevo labelROLE NAME-AppCode, inserción sin enviar, tipo e ID del mensaje conservados en badge/historia y texto original sin cambio. QUERY006 también está retestado: homónimos piden aplicación; ámbitos explícitos y título único correctos. Fuente `evidence/TEST-query006-007-final-20261208.md`. ID opaco pertenece a cada respuesta, no es PKSQL global; se comprobó igualdad dentro del mensaje/historia, no entre conversaciones.

**Cobertura:**23/24PASS; AC06 PARTIAL solo por negativoWEB. QUERY001..007/UI001..002/herramientas corregidos con sus evidencias y fallos preservados. T037/T038/evaluaciónT039 entregadas; snapshotTASKS-v032 previo,35/40 tareas marcadas. Pendientes T003/T018/T032/T034/T036. T039 cumple evaluación actual con **NO recomendarREADY_TO_CLOSE**; no es aprobación ni cierre y se reevaluará tras las dependencias.

**Implementación vigente:** API DF376D98D85C94C167E4954D28AB42C78B6FE1C29EEA6C262C58AAA2CEC70511, Controller3A484E…/Selectable172E729…; SQLF906/writerCompany/Auth/Program8CB921 intactos. R4F115/FlowD90D5F/CSS originales congelados. Los cambios finales son de consulta/ámbito/presentación; no se repiten altas ya acreditadas por capas. Docker979daf… es manifest-list del build, no inspección de runtime. Mocklisteners retirados,4200normal y ruta/administracion-accesos restablecida, resumenCompany0/selecciones0.

**Datos y cuentas:** todos los fixturesCompany terminaronReset/Verify/lectorpropio; último basal02:32:26 es5/10/own0/digestigual. Después solo consultas/selección, sin nueva lectura SQL final atribuida. La relación temporalA-SIN/ELFARO PO021 permanece sin roles durante su casoWEB pendiente; Developer la retira por manifiesto al terminar, sin otro cambio de autorización. Credenciales/tokens no publicados. GoogleT003 sigue separado, no aprobado.

**Bloqueo del medio:** inventario nativo actualizado tras reinicio del kernel sigue detenido porEscape, cero ventanasCodex, mientras IAB2DOM controla Faro. PO022 ya permite continuar; falta la devolución real del control del medio enCodex/nuevo turno, no una nueva autorización ni credenciales. Tester hará el login conSECRET, no se solicita alPO iniciar sesión. No se intenta otroBrowser/CDP ni un puente de secretos.

**Decisión funcional pendiente:** abreviatura`rolesdeHINEBA` frente a catálogoApp explícito. Pregunta ya enviada y propuestaD4F7 revisable; no hay respuesta y no se implementó. La consulta explícitaAPPLICATION_ROLE devuelveHINADMIN/HINVENTAS/rolQA; la abreviatura actual aclara pantalla. T036 espera esa elección. No queda otro trabajo independiente autorizado encola ni implementaciones activas.

**Evaluación:** `evidence/COORD-evaluacion-salida-20261208.md`. NoQA_PASSED/READY_TO_CLOSE/CLOSED, producción, commit ni push. Las tablas anteriores son históricas. La siguiente es la única tabla vigente, ordenada por dependencias; sus responsables son roles de trabajo, no permisos nuevos del producto.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Devolver control real de Windows en Codex | PO | PO022 ya autoriza; última comprobación sigue en pausa porEscape | Devolver el control del mismo Browser para un nuevo turno y avisar; Tester ingresará desdeSECRET. No hacer login ni compartir valores |
| Definir la abreviatura «roles de HINEBA» | PO | Pregunta asíncrona pendiente; propuestaD4F7 entregada, sin implementar | Elegir aplicación exacta con aclaración ante colisión, o conservar la formulación explícita vigente |
| CompletarAC06WEB/T018/T032/T034 | Tester | Después del medio operativo; positivoA-CHAT y negativoAPI ya acreditados | Sesiones QA nuevas por procedimiento autorizado; observar autenticación y permiso por separado y rechazo sin alta |
| Retirar la relación temporalA-SIN | Developer | Después de todos los casos negativosWEB; PO021/helperBBD7753E/SQL8B0E | Reset exacto por clave/JoinedAt/LastAccessNULL/roles0 y conservar salida transaccional de membresía0 |
| ResolverT036 y reevaluar salida | Coordinator / Developer / Tester | Después de la decisión funcional; evaluaciónT039 actualNO_READY | Implementar solo si procede, retest focal y actualizar cobertura/métricas. No cerrar por inferencia |
| VerificaciónGoogleT003 | Coordinator / Tester | Pendiente separado por decisiónPO, sin resultadoGoogle aprobado | Conservar el pendiente; no condiciona el desarrolloDEV normal ni se confunde con la pausaWindows |

## Evento SDD-007-084 — decisión D-005 y retoma AC06 Web

**Registro:** 2026-12-08, America/Mexico_City. El PO decidió interpretar «busca los roles de HINEBA» como consulta del código exacto de la aplicación. La decisión quedó registrada como D-005 en `spec.md`, `clarify.md`, `plan.md`, `tasks.md` y `PENDING_REGRESSION_QUERIES.md`; se conservaron snapshots previos. La propuesta técnica D4F7 queda aceptada como límite de implementación. T036 continúa abierta: Developer recibió el trabajo para preparación de cambio y candidata, sin envío a DEV hasta revisión/GO de Coordinator.

El PO ordenó retomar AC06 Web en el `@Browser` del mismo hilo. Se asignó a Tester comprobar primero escritura y borrado de `QA` sin enviar; si el teclado funciona, autenticar A-SIN-CHAT en una sesión nueva con SECRET y registrar por separado autenticación y rechazo efectivo del servidor. Tester no repetirá casos previos ni creará compañías. **La asignación no es evidencia de ejecución**: AC06 permanece PARTIAL hasta recibir el reporte/evidencia de Tester. Si el runtime informa pausa por Escape, el caso queda bloqueado por ese error exacto; no se imputa a Google ni se solicitan credenciales.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Chequeo no destructivo y AC06 Web | Tester | Asignado en este hilo; sin resultado aún. Candidata activa DF37; primero escribir/borrar `QA` sin enviar | Si funciona, login A-SIN-CHAT desde sesión nueva por procedimiento autorizado; observar autenticación y autorización/API por separado y cero escrituras. Si teclado pausado, registrar error exacto y detener |
| Implementar D-005 / T036 | Developer | En preparación; PO decidió código exacto de aplicación; no hay candidata nueva ni GO de envío | Aplicar propuesta D4F7, pruebas focales/regresión sintética y entregar SHAs, resultado y tabla; esperar revisión/GO antes de Enviar |
| Revisión y GO D-005 | Coordinator | Pendiente de entrega Developer | Cotejar diff, fuentes/tests, gates y paquete SHA; decidir si el paquete exacto está listo para DEV |
| Retest D-005 / T036 | Tester | Después del GO y candidata observada | Angular, conversaciones nuevas, literal/canónica, consulta explícita, colisión exacta y regresión de pantalla no coincidente; documentar HTTP/intención/filtro/Foundry observados |
| Retirar relación temporal A-SIN | Developer | Solo después de terminar todos los casos negativos Web | Reset exacto del fixture PO-021 y acreditar membresía0/roles0; preservar evidencia |
| Mantener pendiente Google T003 | Coordinator / Tester | Independiente de D-005 y AC06 | No atribuir PASS ni bloquear desarrollo normal por esta verificación separada |

## Evento SDD-007-085 — AC06: teclado PASS, entrada nativa de Tester bloqueada

**Registro:** 2026-12-08, America/Mexico_City. Tester ejecutó en su turno el chequeo inocuo: escribió y borró `QA` en el campo de usuario del IAB, sin enviar. Resultado PASS de ese subchequeo. No usó SECRET. En el siguiente intento, Tester recibió `Browser is not available: 2` al vincular IAB y `coordinate input geometry is unavailable` al intentar el clic nativo desde `windowId 262924`; no hubo mensaje de `physical Escape`. El AX del panel indicaba `/login` vacío, pero la captura de la ventana que devolvió el turno de Tester correspondía a Chrome externo; Tester se detuvo sin interactuar con ella. No hay login ni autorización WEB A-SIN-CHAT ejecutados, no se cuenta PASS AC06. Reporte de Tester y evidencia saneada: `TEST_REPORT.md` (entrada TEST-007-AC06-WEB-KEYBOARD-001 y addendum) y `evidence/TEST-AC06-web-keyboard-block-20261208.md`.

**Diagnóstico Coordinator:** el inventario del turno raíz sí enumeró IAB browser2/tab1 y la ventana nativa ChatGPT/Codex `262924`; el AX del shell mostró el panel de Tribu07 y el formulario `/login`, mientras la ventana Chrome externa `264102` corresponde al perfil personal y no debe tocarse. Esta disponibilidad en Coordinator no equivale a disponibilidad en el runtime de Tester. Se pasó a Tester el mapeo observado para retomar en su propio turno; su segundo intento confirmó que el enlace no es operable desde su superficie. No se pide al PO hacer login ni compartir valores; no existe aviso de Escape que aceptar. AC06 permanece PARTIAL y la membresía temporal PO-021 se conserva.

La decisión funcional D-005 permanece RESUELTA por el PO: «roles de HINEBA» usa código exacto de aplicación y la colisión exacta App/Screen aclara antes de consultar. Developer continúa T036; el candidato activo no se envía ni se reemplaza hasta la revisión/GO de Coordinator.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Resolver mapeo de entrada nativa de Tester | Coordinator / Developer de acceso | IAB keyboard PASS en Tester; su binding devuelve `Browser is not available: 2` y su app click `coordinate input geometry is unavailable`; no Escape | Diagnosticar acceso del runtime Tester al mismo IAB; no usar Chrome personal ni cambiar de ejecutor/navegador |
| Completar AC06 Web | Tester | Auth A-SIN-CHAT y authz Web NO EJECUTADAS; AC06 PARTIAL | Solo después de binding IAB+nativo verificable, login en sesión nueva usando helper A-SIN; observar autenticación y denegación del servidor por separado; cero altas |
| Implementar D-005 / T036 | Developer | En preparación con Traer fresco verificado | Terminar cambio/probar y entregar fuente congelada, SHA y tabla; no Enviar hasta revisión/GO |
| Revisar candidata D-005 | Coordinator | Espera entrega | Cotejar diff, pruebas, allowlist, paquete exacto y gates; emitir GO o registrar brecha |
| Retirar membresía temporal PO-021 | Developer | Solo tras terminar negativo Web | Reset exacto y salida verificable de membresía cero; conservar el fixture hasta entonces |
| Mantener T003 Google separado | Coordinator / Tester | Pendiente independiente | No atribuir PASS ni bloquear esta tarea por Google |

## Evento SDD-007-086 — revisión del freeze D-005

**Registro:** 2026-12-08, America/Mexico_City. Coordinator recibió el acuse final Developer de T036. Revisión independiente del manifiesto D-005: 9/9 hashes actuales de fuentes y pruebas coinciden; el Controller vigente es `7064C8D8F2DE968B46482DEB9E90E96175ED8D18A391D8B1F480E546603396C7`. El `runtime.diff` documenta una modificación runtime de 54 líneas en Controller, más pruebas aisladas; auth/Program/SP/repositorio/contratos/SQL no cambian. El informe separa correctamente suites técnicas locales de QA HTTP/Angular: 6/6 focales, 23/23 SPEC007, 91/91 SPEC006, Release 0 errores/68 warnings; no se probó API/SQL real, no se usó SECRET/navegador, no se envió la candidata ni se declaró T036/READY_FOR_QA completa.

**Estado de la revisión:** el alcance funcional y freeze fuente son coherentes con D-005. El envío queda bloqueado hasta revisar el recibo del paquete inactivo preparado a partir de ese freeze; Developer backend recibió instrucción de preparar únicamente, sin Enviar/SQL/login/QA. Coordinator no emite aún GO de activación. T036 continúa incompleta hasta el retest independiente de Tester en Angular, además del problema de acceso del runtime de Tester al IAB; AC06 permanece PARTIAL por su propio bloqueo.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Preparar paquete inactivo D-005 | Developer backend | Freeze revisado; tarea activa, envío/SQL/login no autorizados en esta asignación | Preparar, conservar allowlist y fuentes ajenas, emitir SHA/recibo/estado; abortar si el Controller cambia |
| Revisar paquete | Coordinator | Espera recibo de preparación | Verificar SHA exacto, contenido/allowlist, estado inactivo, Swagger/estado del preparador y gates; solo entonces decidir GO de envío |
| Retest de D-005 | Tester | Fuente técnica verde; requiere paquete exacto activo; runtime Tester no pudo enlazar IAB | Ejecutar en el mismo IAB tras GO, registrar literal/canónica y controles por separado. No convertir tests locales en QA |
| Resolver acceso IAB de Tester / AC06 | Coordinator / Developer de acceso | Keyboard sintético en IAB PASS; login/authz Web NO EJECUTADOS por `Browser is not available: 2` y `coordinate input geometry is unavailable`; no Escape | Resolver por qué el runtime delegado no recibe el IAB de la ventana Codex actual. No pedir al PO login ni usar Chrome personal |
| Retirar AU temporal PO-021 | Developer | A-SIN-CHAT casos WEB dependientes pendientes | Mantener fixture hasta final negativo Web; después Reset exacto y verificar membresía/roles0 |
| Conservar T003 Google | Coordinator / Tester | Pendiente separado | No atribuir pase ni usarlo como bloqueo de D-005 |

## Evento SDD-007-087 — paquete D-005 revisado y GO exacto a DEV

**Registro:** 2026-12-08, America/Mexico_City. Coordinator revisó el reporte de candidata, el manifiesto de fuente/staging/Mac y el recibo; calculó de nuevo sus SHA y el del tar. Resultado: 125 archivos en staging, 124 iguales a la referencia DF37 y un delta único esperado en `RagMarVirtualController.cs` SHA `7064C8D8F2DE968B46482DEB9E90E96175ED8D18A391D8B1F480E546603396C7`; Auth/Utilerias/AlphaInventory, Program, API auth, repo, SQL F906 y los otros componentes se mantienen iguales. El `Preparar` terminó exit0, SHA pre/post del paquete idéntico `F39BC2AD3B22E2C4D67FB9D258FA9F0F84AE4D0F2D344BDDCA57BEFFB3E3E9FE` (193404 bytes), tag `rel-f39bc2ad…`, mensaje “Imagen preparada, API sin cambios”. Los digest Docker son salida de build y no inspección del contenedor activo.

La aprobación expresa PO-007-DEV-011 cubre desarrollo/ejecución en destino DEV. En virtud de esa autorización y la revisión exacta, Coordinator emite GO a Developer backend para **una única acción `Enviar` de ese paquete SHA**; no se pide aprobación rutinaria adicional. Debe registrar exitcode nativo, SHA antes/después, estado/Swagger de la API y resultado real del runbook, preservar/revertir imagen anterior si falla. Este GO no cubre SQL, autenticación, reseteo A-SIN, producción, commit/push ni cierre. Tras activar, QA independiente focal de Tester sigue siendo necesaria para cerrar T036; no inferirla de pruebas técnicas.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Enviar D-005 | Developer backend | GO Coordinator solo para SHA F39BC2AD3B22E2C4D67FB9D258FA9F0F84AE4D0F2D344BDDCA57BEFFB3E3E9FE; una activación | Ejecutar una vez con runbook y ese paquete; salida nativa/Estado/Swagger, verificar el SHA antes y después; reportar rollback real si falla |
| Confirmar candidata efectiva | Coordinator | Tras acuse de Enviar | Conciliar SHA/tags/runbook y declarar solo la versión efectivamente observada |
| Retest T036 D-005 | Tester | Tras acuse/versión identificada; acceso IAB de Tester aún bloqueado | Probar literal y controles en Angular con el mismo chat; no convertir suite local en PASS funcional |
| AC06 Web A-SIN | Tester | No ejecutado en Web; errores del runtime Tester `Browser is not available: 2` / `coordinate input geometry is unavailable`, sin Escape | Continuar solo cuando el runtime pueda operar el IAB y ventana nativa correcta; no pedir login al PO ni tocar Chrome personal |
| Retiro PO-021 | Developer | Negativo Web aún no terminado | Mantener membresía temporal; Reset exacto después del último caso y verificar salida |
| T003 Google | Coordinator / Tester | Pendiente separado | Conservar sin declarar PASS; no condiciona ejecución autorizada D-005 en DEV |

## Evento SDD-007-088 — activación DEV D-005 confirmada por runbook

**Registro:** 2026-12-08, America/Mexico_City. Por el GO exacto de SDD-007-087, Developer ejecutó `Enviar` una sola vez con el paquete SHA `F39BC2AD3B22E2C4D67FB9D258FA9F0F84AE4D0F2D344BDDCA57BEFFB3E3E9FE`; Coordinator recalculó el hash del archivo y coincide. El recibo `send-completion.json` es SHA `D8FC40BC3C99620AC8A7E30E3FFF1093204344FB6E9B09F21553C3648228F1E6`. Salidas nativas: `Enviar`=0, `Estado`=0; runbook reportó `Despliegue DEV validado por Swagger: f39bc2ad…`, `Mantarraya DEV: Swagger responde en la Mac`. Coordinator ejecutó también `Estado` de solo verificación y obtuvo exit0 y el mismo resultado de Swagger. La respuesta HTTP inicial transitoria `curl: (52) Empty reply from server` ocurrió durante recreación/inicio del contenedor; el runbook después validó Swagger y no reportó rollback. No hubo SQL/login/reset/QA ni producción. Digest Docker conserva su naturaleza de salida de build; no se inspeccionó el contenedor activo, por lo que no se declara runtime digest observado independientemente.

**Handoff documental pendiente:** Developer backend prepara addendum de envío a `DEV_REPORT.md`; el recibo y la evidencia de candidata ya contienen los datos reales. La fuente vigente DF37 se reemplazó por D-005 en DEV. T036 sigue sin QA Angular; las suites 6/6+23/23+91/91 son técnicas locales.

**AC06 / T032 / T034:** Tester verificó teclado IAB insertando/borrando `QA` sin envío. Autenticación A-SIN-CHAT y autorización Web siguen NO EJECUTADAS. Su segundo intento confirma `Browser is not available: 2` y `coordinate input geometry is unavailable`; no existe aviso physical Escape. El runtime de Coordinator sí tiene la pestaña IAB2/tab1 y ventana Codex, pero ese hallazgo no se atribuye a Tester ni resuelve su enlace. No pedir login ni credenciales al PO, no tocar Chrome personal, mantener fixture PO-021.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Finalizar DEV_REPORT del envío D-005 | Developer backend | Recibo y `DEV-d005-candidate` ya actualizados; addendum a `DEV_REPORT.md` pendiente | Registrar paquete SHA, salida nativa, Estado/Swagger, error transitorio y ausencia de QA, conservando addendum anterior y tabla |
| Habilitar/controlar IAB en runtime Tester | Coordinator | `getState` de Tester no ve IAB2; binding exacto `Browser is not available: 2`; el click nativo da `coordinate input geometry is unavailable` | Resolver el acceso del mismo Tester al IAB de Tribu07; no moverlo a otro chat/navegador ni usar Chrome personal |
| Retest T036 D-005 | Tester | Candidata DEV enviada con Swagger; QA independiente pendiente | Usar @Browser de este chat, consultar literal abreviada, aplicación explícita y formas de pantalla afectadas; documentar resultado propio, HTTP/intención/filtros/Foundry realmente observados |
| AC06 Web A-SIN-CHAT | Tester | Login y autorización Web NO EJECUTADOS; keyboard subcheck PASS; AC06 PARTIAL | Tras acceso nativo/IAB verificable, usar helper A-SIN en sesión nueva, separar autenticación y denegación, sin crear compañías |
| Retirar relación temporal PO-021 | Developer | Depende de completar todos los casos Web negativos | Mantenerla; después reset exacto y verificar membresía y roles cero |
| T003 Google | Coordinator / Tester | Separado y pendiente | Conservar estado sin PASS; no bloquear D-005 DEV ni mezclar con el fallo de herramienta del Tester |

## Evento SDD-007-089 — envío D-005 confirmado, QA focal pendiente

**Registro:** 2026-12-08T06:58:57-06:00, America/Mexico_City. Developer backend actualizó `DEV_REPORT.md` con addendum factual de Enviar, hashes, salida de Swagger, curl52 transitorio, sin rollback observado y sin inspección de runtime digest. Snapshot previo conservado. SHA actual DEV_REPORT `54529BDF35A16852F397F5837370121FF6871C9C4F34579A208B39C117C72A23`. El package F39… continúa siendo el SHA antes/después y el runbook Estado corroboró Swagger en Mac.

El cambio D-005 ya está desplegado en DEV y requiere verificación funcional independiente. De los 24 AC, el baseline anterior tenía 23 PASS y un PARTIAL. El nuevo cambio afecta la consulta abreviada de roles (AC21); se conservan los resultados históricos, pero el subcaso nuevo queda pendiente de Tester y no se marca PASS por pruebas locales. AC06 mantiene el bloqueo Web A-SIN. Al retest del caso, comparar solo rutas/consultas afectadas; no repetir casos pasados sin impacto.

Tester registra que puede escribir/borrar `QA` en su propio IAB sin enviar; sus intentos de enlace a la pestaña del chat fallan con `Browser is not available: 2` y `coordinate input geometry is unavailable`. No se mostró aviso `physical Escape`, no se usó SECRET, no hubo login A-SIN ni prueba de autorización Web. Coordinator sí ve el IAB desde el contexto raíz; el enlace no se comparte al proceso Tester. No pedir al PO login/credenciales ni tocar Chrome externo.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Habilitar acceso al mismo IAB para Tester | PO | El entorno de Tester no enumera IAB2; ya registró los errores exactos; no es Escape ni permiso Faro | Hacer visible/vinculable a Tester el `@Browser` de Tribu07 dentro de este chat, para que su inventario permita controlar la pestaña integrada; no login ni credenciales |
| Retest focal D-005 / AC21 | Tester | Package F39… enviado, Swagger confirmado; sin QA funcional posterior | En el @Browser del chat, conversación nueva, literal `busca los roles de HINEBA`, control explícito de aplicación y controles de pantalla; comprobar relación/ámbito exactos, error/collisión aclarada si aplica, HTTP/intención/filtros/Foundry realmente observables. No repetir altas ni selección AC22 sin cambio que la afecte |
| Completar AC06 Web A-SIN-CHAT | Tester | Autenticación y autorización Web NO EJECUTADAS; subchequeo teclado inocuo PASS | Cuando el IAB/nativo esté disponible al Tester, login normal con el helper en sesión nueva; autenticar y probar denegación del servidor por separado; cero filas |
| Retirar relación PO-021 | Developer | Depende de que todos los casos negativos Web concluyan | Conservar temporalmente; después aplicar reset exacto y acreditar membresía/roles0 |
| Reconciliar matriz y T039 | Coordinator | DEV_REPORT y recibo actualizados; AC21 y AC06 pendientes | Incorporar el reporte de Tester, actualizar métricas/evaluación; sin READY_TO_CLOSE ni CLOSED automático |
| T003 Google | Coordinator | Pendiente separado | Mantenerlo separado y sin PASS; no confundir con el bloqueo de IAB de Tester |

## Evento SDD-007-090 — cobertura reconciliada después del despliegue

**Registro:** 2026-12-08T07:00-06:00, America/Mexico_City. Tester actualizó sus propios artefactos, sin repetir QA: `QA_COVERAGE.md` SHA `603909F53AFC91EA803C097FE5754EC7D7C8CCD52EC2E952193B0D0805D67C99`, `EVIDENCE_INDEX.md` SHA `DAE92B4601C886CBD61B84986C8C09FBAF1DFE03CD31E500FD03A7E7275E6CC2`, `TEST_REPORT.md` SHA `151C586181262798D24696FADB3761EB707C76967B22C361DA0E0F9E522F12DC`. Evidencia de bloqueo AC06 SHA `179D7CBDB34AD8EF576C7CCCE4F4CC40E6121BEC47C4ED8068DAE3BBCCCA4482`. QA actualiza candidato a F39 con salvedad que Swagger fue visto por Developer/Coordinator pero no digest de runtime ni QA Tester post-envío. Conserva resultados anteriores por versión y no los proyecta a F39. Estado: **22 PASS / 2 PARTIAL** (AC06 y subcaso D-005 de AC21); AC22 permanece PASS porque D-005 no alteró código de selección/historia.

**AC06:** teclado IAB de Tester permitió escribir/borrar `QA` sin enviar. Login A-SIN-CHAT y autorización Web siguen NO EJECUTADOS. Error de enlace repetido `Browser is not available: 2`; foco nativo `coordinate input geometry is unavailable`; no mensaje physical Escape. Tester confirmó que no se debe repetir IAB desde su runtime actual. Se solicitó al PO habilitar que el mismo IAB del chat sea vinculable desde el runtime Tester; no se pidió login/credenciales.

T036 permanece abierta para retest post-envío de la abreviatura y sus controles relevantes. No READY_TO_CLOSE, QA_PASSED ni CLOSED. T003 Google permanece separado. La membresía temporal PO-021 permanece hasta acabar los casos negativos Web.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Habilitar IAB al Tester | PO | Solicitud asíncrona enviada; runtime Tester no ve IAB2, errors exactos registrados | Exponer el mismo @Browser/IAB de Tribu07 al turno Tester de este chat o indicar cómo habilitar ese enlace; no login personal/credenciales |
| Retest focal D-005 / T036 | Tester | F39 Swagger-validado; sin QA funcional post-envío; AC21 PARTIAL solo D-005 | Cuando el IAB esté accesible, conversación nueva Angular: literal `busca los roles de HINEBA`, comparación explícita aplicación y controles pantalla/colisión pertinentes; no repetir seis entidades ni casos ya PASS |
| Completar AC06 Web A-SIN-CHAT | Tester | Teclado inofensivo PASS; autenticación y autorización Web NO EJECUTADAS; AC06 PARTIAL | Tras acceso al IAB+nativo verificado, login normal con helper en sesión nueva y prueba de denegación separadas; ninguna creación |
| Actualizar/retirar PO-021 | Developer | Solo tras completar el negativo Web | Mantener relación; después Reset exacto y verificar membresía/roles0 |
| Conciliar salida/T039 | Coordinator | T037/T038/T039 históricos conservados; cobertura revisada, pero dos PARTIAL | Tras recibir ambos retests, actualizar métricas/T039; no sugerir cierre antes de entonces |
| Conservar T003 Google pendiente | Coordinator | Separado y no aprobado | No confundir con error de IAB o resultado A-SIN |

## Evento SDD-007-091 — control IAB principal comprobado; AC06 Web sigue pendiente

**Registro:** 2026-12-08 07:09-06:00, America/Mexico_City. Coordinator verificó desde el hilo principal el IAB ya abierto (browser 2/tab 1) en `http://localhost:4200/administracion-accesos`. El estado AX mostró Faro autenticado, historial y composer; no era `/login`. Se escribió `QA` y se borró del campo vacío usando la interacción de la pestaña; no se envió nada, no se leyó SECRET y no se alteró la sesión. Esto acredita control DOM del IAB por Coordinator, no foco nativo ni autenticación/autorización de Tester.

Por la instrucción de no usar la sesión visible como A-SIN-CHAT y el procedimiento vigente de no cerrar/alterar la sesión en uso, se detuvo antes del login. A-SIN-CHAT autenticación WEB y autorización WEB permanecen NO EJECUTADAS; no se creó compañía. AC06 continúa PARTIAL. El informe conserva por separado el intento del runtime Tester (`Browser is not available: iab`); no se reenvió a ese entorno. La verificación previa de API continúa independiente. No hubo aviso de Escape ni bloqueo Google.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Preparar sesión vacía A-SIN-CHAT en el hilo principal | Coordinator / Tester en hilo principal | IAB del Coordinator controlable; sesión actual activa; sin contexto separado verificado | Disponer una sesión DEV-QA vacía compatible con el IAB sin reemplazar la sesión existente y seguir QA_LOGIN_DEV.md |
| Completar autenticación y denegación Web AC06 | Tester | Aún NO EJECUTADAS; AC06 PARTIAL | En sesión propia A-SIN-CHAT, registrar autenticación y rechazo de alta por separado; no crear compañía |
| Retirar relación temporal PO-021 | Developer | Depende de terminar los negativos Web | Después del retest, aplicar Reset exacto y comprobar membresía cero |

## Evento SDD-007-092 — A-SIN-CHAT no sale de «Validando…» en login Web

**Registro:** 2026-12-08 07:21, America/Mexico_City. En seguimiento a la instrucción del PO, Coordinator operó el IAB de Tribu 07 desde el hilo principal. Se verificó que el IAB y la entrada nativa de Codex controlaban el formulario correcto; el marcador inocuo `QA` fue borrado antes de usar credenciales. Se siguió `handoffs/QA_LOGIN_DEV.md` en una pestaña de login separada con A-SIN-CHAT, dejando intacta la pestaña activa original. No se abrió otro navegador, no se usó la sesión del PO y no se solicitó login manual.

Después de un único envío del formulario, la pestaña permaneció en `/login` y el botón se mantuvo deshabilitado con el literal **«Validando…»** al menos 9.5 s. No se vio redirección, mensaje final ni estado HTTP; no se reenvió. El resultado de autenticación queda **SIN RESULTADO / PENDIENTE**. La autorización Web para el alta queda **NO EJECUTADA** porque no hubo sesión autenticada confirmada; no se envió comando ni se creó compañía. La prueba API previa (CHAT 403) no se promueve a PASS Web. AC06 conserva **PARTIAL**, con el subchequeo de teclado inocuo ya PASS.

El detalle saneado queda en el addendum Coordinator de `TEST_REPORT.md`. Snapshots previos conservados: `snapshots/TEST_REPORT-pre-root-AC06-login-20261208-072149.md` (SHA previo `8E97E1D87223C1A6C2AFD618712DE5F8BBECC0A9C5172D24DAC86AF83173E722`) y `snapshots/CURRENT_TASK-pre-root-AC06-login-20261208-072149.md` (SHA previo `035D9D685B84166F5321C9A08B9D95C64D1A4E4884260292F215BD7E7622B56A`).

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Diagnosticar la solicitud de login que queda pendiente | Developer | UI mantiene «Validando…»; no se observó respuesta HTTP ni autenticación | Revisar ruta normal de login/proxy y obtener estado/error DEV saneado; no cambiar permisos, cuentas ni datos |
| Reanudar login A-SIN-CHAT en el hilo principal | Tester con Coordinator | Bloqueado hasta resolver la solicitud pendiente; IAB accesible al hilo principal | Continuar en sesión QA separada; verificar autenticación de forma independiente y preservar la sesión original |
| Verificar autorización Web y no escritura | Tester | NO EJECUTADA; depende de autenticación confirmada | Si A-SIN-CHAT autentica, invocar el alta sin confirmar guardado, observar denegación servidor y comprobar cero filas |
| Retirar relación temporal PO-021 | Developer | Espera terminar los casos negativos Web | Ejecutar el Reset autorizado tras finalizar y comprobar membresía cero |

## Evento SDD-007-093 — diagnóstico del estado «Validando…» limitado a Angular

**Registro:** 2026-12-08 07:26, America/Mexico_City. Coordinator revisó en modo de solo lectura el código actual del login y proxy. En `LoginPage.signInDev()`, `isSubmitting` se restablece solo en `finally`; la pantalla muestra «Validando…» mientras la promesa sigue pendiente y presenta el error solo después de que la solicitud rechaza. `DevLoginSessionService.login()` espera `firstValueFrom(HttpClient.post(...))` sin operador de timeout. En DEV, `apiBaseUrl` es `/api` y el proxy dirige `/api/**` a `127.0.0.1:15009`.

Dos GET sin credenciales a `/api/Auth/login`, uno por `localhost:4200` y otro directo a `127.0.0.1:15009`, devolvieron 405 y cuerpo de 0 bytes. Esto comprueba que ambos destinos contestan GET, pero no determina la respuesta/duración del POST original. La pestaña QA continuaba en `/login` con «Validando…»; no se observó status HTTP, mensaje final ni error de consola. No se reenvió el login. No hubo cambio de fuente/configuración ni acceso adicional a cuentas, permisos o datos.

**Conclusión:** el cliente explica por qué la UI permanece en «Validando…» si el POST no concluye; no se acredita la causa del pendiente en el proxy/API ni si el servidor procesó el login. Se registra como parcial hasta obtener evidencia saneada del POST original (status, duración o correlación de proxy/API, sin body, usuario, cookies ni tokens). Evidencia reproducible y SHA de fuentes en `evidence/COORD-AC06-login-pending-diagnostic-20261208.md`. La autenticación A-SIN-CHAT sigue SIN RESULTADO; autorización Web NO EJECUTADA; AC06 PARTIAL.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Confirmar diagnóstico técnico del cliente | Developer frontend | Revisión estática de Coordinator y GET 405 disponibles; causa del POST original desconocida | Revisar fuentes y añadir su dictamen factual a DEV_REPORT sin login/POST/cambios |
| Obtener estado saneado del POST original | Developer backend / Coordinator | Sigue pendiente en la pestaña; status y duración no observados | Correlacionar en telemetría API/proxy DEV por hora/ruta; solo status, duración e ID opaco, sin secreto/payload |
| Retomar AC06 Web A-SIN-CHAT | Tester en hilo principal | No autentica confirmada; auth Web sin resultado y autorización no ejecutada | Esperar diagnóstico del POST; luego verificar login y denegación del servidor por separado, sin crear compañía |
| Retirar relación temporal PO-021 | Developer | Sigue dependiente del caso Web negativo | Mantener hasta completar el negativo; luego reset exacto y membresía cero verificada |

## Evento SDD-007-094 — revisión independiente matiza la espera de navegación

**Registro:** 2026-12-08 07:29, America/Mexico_City. Developer frontend revisó de forma independiente las fuentes actuales, sin credenciales, HTTP, login, tests ni cambios de producto. Confirma `isSubmitting` permanece true hasta `finally`, y la llamada HTTP de login no tiene timeout explícito; el proxy tampoco configura timeout/retry. Matiz determinante: la bandera cubre también `await router.navigateByUrl('/administracion-accesos')`; `faroAccessGuard` espera `restoreSession()` y, con sesión restaurada, `GET /api/auth/my-screens`. Por ello la pantalla «Validando…» no identifica si espera el POST `/auth/login` o la navegación/guard/`my-screens`.

El GET 405 a `/api/Auth/login` vía proxy y directo solo confirma respuestas a GET; no es telemetría del POST original. No se observó estado/duración/correlación de ese POST ni de `my-screens`; no se atribuye causa al backend y no se cambia el dictamen AC06: autenticación A-SIN-CHAT sin resultado, autorización Web no ejecutada, no se intentó alta, AC06 PARTIAL. El acuse Developer y su huella están en `DEV_REPORT.md` (SHA `9ADC2C049EF516530DB08568E1AAF67B9E7E82C38BF250C64E4C2EA66E1ED99B`); 12 fuentes/hashes en `evidence/DEV-login-wait-readonly-20261208/source-review.json` (SHA `91D820F46902B1C7DB78BD7057D2CD7852E783C707D431795B1652F7D036BB06`). El memo Coordinator en `evidence/COORD-AC06-login-pending-diagnostic-20261208.md` conserva GET reproducible y límites.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Aislar el punto pendiente del flujo | Coordinator / Developer backend | Cliente y guard revisados; sin telemetría correlacionada del POST original o `my-screens` | Consultar telemetría DEV del intento original por hora/ruta; obtener solo status, duración y correlation ID opaco, sin body ni headers sensibles |
| Completar AC06 Web A-SIN-CHAT | Tester en hilo principal | Login no confirmado; flujo detenido en «Validando…» | Con resultado del intento original, verificar autenticación y denegación de alta por separado en el mismo IAB; no crear compañía |
| Mantener límites del caso | Coordinator | No se modificaron permisos/cuentas/datos; no hay PASS Web | Conservar AC06 PARTIAL hasta evidencia de Tester y mantener PO-021 hasta cerrar el negativo |

## Evento SDD-007-095 — correlación de telemetría bloqueada por canal no disponible

**Registro:** 2026-12-08 07:35, America/Mexico_City. Coordinator revisó la vía autorizada de acceso a Mantarraya DEV descrita en `C:/Users/vlady/Mantarraya-Dev-Acceso/LEEME-CODEX.md` y el allowlist de `mantarraya-dev-ssh.sh`. Las operaciones remotas permitidas son `status`, `pull`, `stage` y `deploy`; `status` consulta Swagger. El wrapper rechaza cualquier otro comando con `Esta llave solo permite status, pull, stage y deploy de Mantarraya DEV`. No hay acción de logs/telemetría expuesta. No se intentó SSH arbitrario ni se cambió el wrapper.

Resultado: no se obtuvo correlación del POST original ni de `my-screens`; no hay status, duración ni correlation ID. El GET 405 previo no permite inferir el resultado de esas llamadas. No se repitió ningún request, no se leyeron secretos ni payloads y no cambió código, permisos, cuentas o datos. La autenticación A-SIN-CHAT continúa SIN RESULTADO; la autorización Web NO EJECUTADA; AC06 PARTIAL.

Detalle saneado: `evidence/COORD-AC06-telemetry-access-block-20261208.md`. Para desbloquear se requiere que el PO canalice al custodio de Mantarraya DEV una lectura autorizada de logs o que entregue extracto saneado del intervalo original (2026-12-08 aprox. 07:21 hora local), limitado a `POST /api/Auth/login` y `GET /api/Auth/my-screens`, con timestamp, status, duración e ID opaco; sin body, identidad, cookies ni tokens. No requiere credenciales QA ni cambiar permisos de Faro.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Proveer telemetría saneada del intento original | PO (Vladimir) / custodio de Mantarraya DEV | Bloqueado: el wrapper autorizado no expone logs | Canalizar un lector ya autorizado o entregar los cuatro metadatos solicitados del intervalo/rutas, sin payload ni headers sensibles |
| Correlacionar login y guard | Coordinator | A la espera del extracto permitido | Determinar si respondió `/auth/login` y si quedó pendiente `my-screens`; registrar solo metadatos aprobados |
| Completar AC06 Web | Tester en hilo principal | Sin autenticación Web confirmada; no se probó denegación | Tras resolver el login con evidencia permitida, verificar autenticación y denegación por separado; sin crear compañía |
| Mantener estado de QA | Coordinator | AC06 PARTIAL; API negativa anterior separada | No cambiar PASS/FAIL hasta que Tester observe el resultado Web |

## Evento SDD-007-096 — PO autoriza T041 y ordena login DEV en dos etapas

**Registro:** 2026-12-08 08:25, America/Mexico_City. El PO precisó que no se espere el log del intento original de 07:21 ni se le solicite hacer login/cambiar permisos. El `@Browser` integrado inspeccionado en el hilo expone navegación/DOM pero no captura tráfico HTTP saneado; por su instrucción se pasó a T041 antes de cualquier intento nuevo. No se repitió el login, no se usó SECRET y no se tocó la pestaña activa original. T041 queda autorizada en `tasks.md` y en `AUTHORIZATIONS.md` como PO-007-DEV-023; se fija 15 s por etapa como límite implementable.

**T041:** Developer debe hacer explícitas «Iniciando sesión…» (POST normal de login) y «Verificando acceso…» (navegación/guard y `my-screens`), cancelar la solicitud al expirar cada límite, ofrecer diagnóstico saneado por etapa y resultado, recuperar el formulario con contraseña limpia y no reintentar. Debe probar success/error/timeout de ambas etapas con respuestas simuladas; sin SECRET, API real, cambios de producto/auth policy, roles, permisos, Google o Release. Referencias: T041 en `specs/007-alta-compania-chat/tasks.md` y tabla T041 en `specs/007-alta-compania-chat/tests/test-plan.md`.

**AC06:** autenticación A-SIN-CHAT Web SIN RESULTADO; permiso Web NO EJECUTADO; no compañía creada; 22 PASS/2 PARTIAL se conservan. Solo cuando Developer entregue simulaciones verdes, Coordinator cerrará la solicitud anterior descartando su pestaña QA separada sin afectar `/administracion-accesos`, y Tester hará un único login nuevo A-SIN-CHAT en el mismo IAB. Si autentica, probará denegación y cero escrituras. Un login fallido no es PASS. Escalar al custodio únicamente si la evidencia del nuevo intento da motivo de servidor. Lo restante continúa independiente.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Implementar T041 | Developer frontend | Autorizada por PO-007-DEV-023; todavía no iniciada | Modificar solo el login DEV existente; dos estados, timeout cancelable 15 s por etapa, diagnóstico sin datos sensibles y recuperación sin reenvío; preservar Google/Release/policy |
| Probar expiración de login y de verificación | Developer frontend | Requisito antes del retest Web | Simular ausencia/resolución/error de POST y `my-screens`; afirmar etapas, cancelación, recuperación y cero reintentos automáticos; registrar hashes y resultados |
| Retomar AC06 en @Browser | Tester en hilo principal | A la espera de T041 y de descartar la pestaña QA que quedó pendiente; sesión activa original protegida | Luego un único intento A-SIN-CHAT en sesión separada; separar autenticación, permiso/denegación y no escritura; no usar cuenta PO |
| Continuar trabajo independiente | Developer / Tester | No depende del intento viejo ni de T041 | Mantener T036/D-005 y demás tareas ejecutables; no cambiar estados QA fuera de evidencia propia |

## Evento SDD-007-097 — T041 probada en aislado; AC06 Web sin canal de entrada fiable

**Registro:** 2026-12-08 08:54, America/Mexico_City. La entrega Developer T041 quedó en candidata aislada `D:/Proyectos/MarVirtualQA/SPEC007-T041-20261208/MarVirtualWeb`, con pruebas simuladas 13/13 login y 21/21 regresiones compañía, builds Development/Production correctos y Release 22/22 archivos idénticos al baseline. Se revisaron los hashes/manifiesto y las fuentes de servicio/interceptor. No se aplicó al árbol `MarVirtualWeb` servido en `localhost:4200`, no se inició HMR allí y no se tocó el login de Google, guard, política, roles o permisos. El candidato aislado se sirve en loopback `127.0.0.1:4218`, usando el proxy DEV existente a `127.0.0.1:15009`; no se expuso a Internet.

**Capacidad de navegador:** el turno Tester `tester_spec007_provider` no pudo enlazar el tab12 de IAB y registró `Browser is not available: iab` en `TEST_REPORT.md`, sección `TEST-007-AC06-CAPABILITY-20261208-0845`. El IAB del turno root sí pudo abrir tab12, leer «Bienvenido a El Faro» y confirmar en sus capacidades que no ofrece Network API/captura por request. El caso vuelve a intentarse en el runtime root solo si el canal para credenciales es fiable; no se usa otro navegador.

**Preparación de entrada sin credenciales:** se verificó el SHA vigente del helper `Stage-AChat-Clipboard.ps1` (`26172C28CD3C38B1C1DBEE1CD7CA60CAC7FE918C584BD73CC0955C39D6C1AB62`) y se usó únicamente `Probe`/`Clear`. La primera secuencia nativa encontró que el panel Codex estaba seleccionado sobre una pestaña QA anterior de `localhost:4200/login`, aunque el handle DOM correspondía a `4218`; no se envió formulario ni se ingresó secreto. Se seleccionó explícitamente la pestaña shell de `4218` y se volvió a comprobar URL/foco. En el candidato, el pegado dejó longitud10, no el marcador sintético completo de24; por eso se limpiaron ambos campos y el portapapeles. No se leyó ninguna credencial, no hubo login/POST/GET Auth, alta, SQL o escritura de producto.

Las pestañas antiguas `/login` se dejaron sin reenvío. En una lectura booleana posterior, una conservaba un campo de usuario no vacío con contenido redactado; no se extrajo ni alteró porque no se pudo distinguir de la entrada previa. La sesión autenticada original `/administracion-accesos` no se tocó. Resultado AC06: autenticación A-SIN-CHAT **SIN RESULTADO**; permiso de chat/denegación **NO EJECUTADO**; cero escrituras atribuibles a este intento; **AC06 PARTIAL**. No se escala al custodio: no hubo evidencia de un intento nuevo que apunte al servidor, y no se espera el log 07:21.

Evidencia Developer y hashes T041: `DEV_REPORT.md` sección `DEV-T041-20261208`; `evidence/DEV-t041-20261208/manifest.json` SHA `9229DB8AAFC7F19C782F0B96CCC2DE2519BC400C90D6E93CDDC9690034B78D9E`, patch SHA `A10367226389C7B26F95CA30E03B50D1F6E3AB086D5D9E8BB8CF7743327C5E3D`. Evidencia Tester del límite IAB: TEST_REPORT y los artefactos citados en la sección 0845. El servidor aislado queda disponible en loopback; portapapeles limpio y campos del candidato vacíos.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Integrar o retener la candidata T041 | Coordinator / Developer frontend | Aislada y probada; no aplicada a `4200` para preservar sesiones | Revisar el diff final y aplicar/publicar la candidata en loopback de QA cuando el canal de entrada esté listo, manteniendo intacta la pestaña activa |
| Desbloquear canal de entrada en IAB | Coordinator / Tester root | IAB root funciona, pero el helper no pudo verificar el marcador completo en el tab correcto | Resolver el foco/paste nativo mediante el IAB del mismo hilo y revalidar solo con marcador sintético antes de usar SECRET; sin nuevos intentos mientras el campo no sea inequívoco |
| Verificar autenticación A-SIN-CHAT | Tester en runtime que controla IAB raíz | Sin credenciales cargadas; ningún login enviado | Después del preflight sintético, ejecutar un solo intento desde tab12 y documentar autenticación separada del permiso; fallo de login no es PASS |
| Completar autorización negativa AC06 | Tester | Depende de autenticación válida A-SIN-CHAT | Intentar alta sintética por chat y por API; comprobar denegación/no escritura, sin crear compañía |
| Mantener caso independiente D-005 | Developer / Tester | No depende de AC06 | Continuar QA/corrección F39 en el medio aprobado |


## Evento SDD-007-098 — Tester sin acceso a IAB; retest no enviado

**Registro:** 2026-12-08 08:58, America/Mexico_City. Tras completarse la entrega simulada de T041, se pidió a Tester verificar desde su turno, en este mismo hilo, la candidata que Coordinator mantiene en `http://127.0.0.1:4218/login`, incluyendo si el IAB ofrece captura por solicitud. Tester informó que su runtime no enumera IAB ni la pestaña candidata; error exacto: `Browser is not available: iab`. No pudo leer el encabezado ni observar captura de red. Su resultado y SHA constan en `TEST_REPORT.md`, addendum de Tester, SHA `5C32C6DEF4CC7424CA9F716D0FBAC8A48B23EDD15C819A8A6F31B030BC04E95C`.

Coordinator sí conserva el tab candidato abierto en su IAB raíz, con el encabezado observado previamente «Bienvenido a El Faro». Sus capacidades no incluyen captura de tráfico HTTP por request. La preparación con marcador sintético dejó longitud 10/24 y se limpió sin envío; no se leyó SECRET. Esta observación Coordinator no se atribuye a Tester. La sesión autenticada anterior no se tocó. No se hizo nuevo login ni se esperaron logs de 07:21.

| Dimensión | Resultado | Fuente / límite |
|---|---|---|
| Autenticación A-SIN-CHAT Web | **SIN RESULTADO** | Tester no controló IAB; no hubo intento nuevo |
| Autorización del alta en Web | **NO EJECUTADA** | No existe sesión A-SIN-CHAT confirmada |
| Escritura de compañía | **NO EJECUTADA** | Cero altas/escrituras de esta comprobación |
| Captura HTTP del IAB | **NO DISPONIBLE** en el runtime raíz; **NO OBSERVABLE** para Tester | El IAB raíz ofrece DOM/assets; Tester no pudo enlazar IAB |
| AC06 | **PARTIAL** | No se promueve la evidencia API previa a PASS Web |
| T041 | Candidata aislada lista para el retest | 13/13 simulaciones login, 21/21 regresiones, ambos builds y Release 22/22 iguales; no aplicada a `4200` |
| T036 / D-005 (AC21) | **PARTIAL**, independiente de AC06 | Retest focal de F39 continúa pendiente de QA Angular |

No se escala al custodio porque no hubo intento nuevo ni evidencia de una falla de servidor. La dependencia restante es que el turno de Tester pueda controlar el IAB de este hilo. Al retomar, debe confirmar la pestaña, la ausencia de captura HTTP si aplica y que el intento anterior ya no esté en curso; después de ese preflight, efectuar un solo login A-SIN-CHAT y registrar autenticación, autorización y ausencia de escritura por separado. Si no puede controlar el mismo IAB, detenerse sin usar otro navegador ni reintentar. D-005/F39 conserva su trabajo de QA focal sin repetición de casos ya aprobados.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Completar AC06 Web en el IAB de este hilo | Tester | Bloqueado en su runtime: `Browser is not available: iab`; sin intento nuevo, autenticación SIN RESULTADO, permiso NO EJECUTADO | Cuando el binding del mismo IAB esté disponible, verificar pestaña y estado del intento previo; realizar un único login A-SIN-CHAT y documentar los tres resultados por separado |
| Mantener disponible la candidata T041 | Developer | Entrega aislada con 13/13 + 21/21, builds correctos; puerto `4200` intacto | Conservar fuente/paquete y endpoint loopback `4218` como candidato exacto; no tocar permisos, Google ni sesión activa |
| Retomar T036 / D-005 / AC21 | Tester | F39 desplegado y Swagger validado; sigue PARTIAL por falta de QA Angular independiente | En conversación nueva comprobar el caso focal aprobado y registrar solo evidencia nueva; no repetir los 22 casos PASS |
| Retirar relación temporal PO-021 | Developer | Depende del cierre del negativo Web AC06 | Mantener hasta completar el retest negativo; después ejecutar el reset autorizado y verificarlo |

## Evento SDD-007-099 — candidato disponible; intento previo no revalidado

**Registro:** 2026-12-08 09:03, America/Mexico_City. Revisión de Coordinator en IAB raíz, solo lectura. El tab 12 sigue en http://127.0.0.1:4218/login, muestra el formulario candidato vacío con «Iniciar sesión» deshabilitado. Una comprobación local de listener confirmó 127.0.0.1:4218 en LISTEN (PID 20124). La sesión antigua /administracion-accesos no se tocó. No abrí ni leí campos de las pestañas login antiguas en localhost:4200, para no exponer el dato redactado que ya estaba presente ni alterar la sesión.

La lectura del candidato no permite concluir si el intento único de 07:21 terminó en sus pestañas originales. Por lo tanto no se envió un nuevo login. No se usó SECRET, no hubo POST a /api/Auth/login, consulta my-screens, alta ni escritura. Este bloqueo no depende de recuperar logs de 07:21: la condición restante es verificar el estado desde una vista que no toque sus campos y que Tester pueda operar el IAB del mismo hilo. La evidencia independiente de Tester continúa en TEST_REPORT.md, addendum de handoff, SHA 5C32C6DEF4CC7424CA9F716D0FBAC8A48B23EDD15C819A8A6F31B030BC04E95C.

| Dimensión | Resultado | Límite |
|---|---|---|
| Disponibilidad del candidato | Disponible en tab 12 y listener loopback | Observación de Coordinator; no QA independiente |
| Estado del intento de 07:21 | **NO VERIFICADO** | Pestañas antiguas se dejaron intactas |
| Autenticación A-SIN-CHAT Web | **SIN RESULTADO** | No hubo intento nuevo |
| Autorización Web de alta | **NO EJECUTADA** | Sin sesión autenticada A-SIN-CHAT |
| Escritura | **NO EJECUTADA** | No se creó compañía |
| AC06 | **PARTIAL** | No se eleva evidencia API a PASS Web |

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Completar AC06 Web en el IAB de este hilo | Tester | Su runtime devolvió Browser is not available: iab; intento 07:21 sin estado final visible para Coordinator | En el runtime que tenga el IAB, confirmar sin leer credenciales el fin del intento previo; después realizar un solo login A-SIN-CHAT y separar autenticación, permiso y ausencia de escritura |
| Conservar candidata T041 aislada | Developer | 13/13 simulaciones login, 21/21 regresiones; listener 4218 activo; puerto 4200 intacto | Mantener candidato, manifiesto y proxy loopback disponibles para retest; no tocar Google, permisos ni sesión activa |
| Retestar T036 / D-005 / AC21 | Tester | F39 desplegado y Swagger validado; QA Angular independiente sigue PARTIAL y comparte bloqueo del IAB | Retomar el caso focal aprobado cuando el IAB esté accesible; no repetir 22 casos PASS |
| Retirar relación temporal PO-021 | Developer | Dependiente de la verificación negativa Web | Conservar hasta terminar el retest autorizado; después ejecutar el reset y verificarlo |

## Evento SDD-007-100 — estado de envío anterior no verificable sin leer campos

**Registro:** 2026-12-08 09:07, America/Mexico_City. Coordinator consultó el inventario de pestañas del IAB, sin abrir página ni formulario. Aparecen la pestaña autenticada http://localhost:4200/administracion-accesos (tab 1), dos pestañas antiguas /login del intento QA (tabs 10 y 11) y la candidata /login (tab 12, puerto 4218). El inventario solo aporta identificadores/títulos/URL, no el texto actual del botón o estado de la solicitud.

No enlacé tabs 10/11: el método CUA documentado getTab() muestra automáticamente el árbol accesible completo. En estas pantallas podría incluir valores del campo de usuario; leer o emitir ese árbol incumpliría la instrucción de no leer campos. No abrí pestañas, no inspeccioné campos, no ingresé SECRET ni hice login. Tab 1 quedó intacta. La candidata de tab 12 se había observado previamente en blanco; eso no acredita el estado de las pestañas antiguas ni del envío de 07:21.

**Resultado:** no se puede confirmar visualmente si el envío de 07:21 ya terminó o sigue «Validando…». Estado **NO VERIFICADO**. No se repitió el login, no hubo request de autenticación ni escritura. Se necesita una capacidad de lectura que muestre solo el estado visible del botón/mensaje sin serializar campos, en un turno que controle este mismo IAB. No hace falta esperar ni recuperar logs.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Comprobar el estado final del envío anterior | Coordinator | IAB lista URL, pero getTab() expone el árbol completo con campos; no se usó | Obtener lectura acotada únicamente de texto/estado del botón sin campos ni secretos; no abrir ni reintentar |
| Ejecutar el único retest AC06 | Tester | Bloqueado hasta estado anterior verificable y binding IAB del runtime Tester | Si terminó, iniciar una sola sesión A-SIN-CHAT y registrar autenticación, autorización y no escritura por separado |
| Conservar sesiones y candidata | Developer | Tab activa 4200 y candidata 4218 sin cambios por este preflight | Mantener intactas; no tocar Google ni permisos |

## Evento SDD-007-101 — estado visible del botón sin lectura de campos

**Registro:** 2026-12-08 09:19, America/Mexico_City. Coordinator usó la documentación/capacidades del IAB y una lectura dirigida a un solo elemento de la pestaña existente /login (tab 11, http://localhost:4200/login): form button[type=submit], count=1, texto Iniciar sesión, enabled=false. No se leyó el árbol completo, ningún campo, ni estado de red. El rótulo ya no es «Validando…», por lo que visualmente el envío anterior no aparece en curso. El motivo de que el botón esté deshabilitado y el resultado HTTP/autenticación no se determinaron. Esto no acredita login, rechazo de credenciales ni autorización.

El inventario del IAB (browser 2) mostró tab 1 en /administracion-accesos, tab 11 en /login y tab 12 en el candidato 127.0.0.1:4218/administracion-accesos. No se interactuó con la sesión activa ni con la tab 12. No se envió login, no se usó SECRET, no se cambió permiso, compañía o dato. La solicitud antigua ya no tiene indicador visible «Validando…»; AC06 se mantiene PARTIAL, autenticación A-SIN-CHAT SIN RESULTADO, permiso Web NO EJECUTADO y cero escrituras nuevas.

El lector dirigido del IAB está disponible en el turno Coordinator mediante agent.browsers.get('2').tabs.get('11').playwright.locator('form button[type=submit]').innerText()/isEnabled(). No usa HAR, campos, cookies ni tokens. Tester, cuyo turno anterior no enumeró IAB, tiene en curso un chequeo solo de disponibilidad por la API documentada; todavía no hay acuse. No se inició el retest AC06.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Confirmar que Tester puede enlazar el IAB del hilo | Tester | **EN CURSO**, handoff capability-only enviado; intento anterior no muestra «Validando…» pero no se conoce respuesta HTTP | Revisar disponibilidad por agent.browsers.list() y tabs.list(); devolver binding/error exacto sin leer formulario, usar secretos ni iniciar retest |
| Ejecutar un único retest AC06 | Tester | **PENDIENTE**; requiere binding confirmado y sesión separada; el login anterior no muestra procesamiento visible | Solo tras preflight, realizar un intento A-SIN-CHAT y registrar autenticación, permiso y no escritura por separado |
| Integrar fuente T041 al flujo DEV | Developer | Candidata aislada simulada PASS; 4200 intacto | Mantener el candidato; preparar integración segura sin afectar sesiones ni Release cuando el retest permita avanzar |
| Retomar T036 / D-005 / AC21 | Tester | F39 desplegado; QA Angular independiente PARTIAL por falta de IAB | Ejecutar el caso focal en conversación nueva cuando el IAB esté enlazable; no repetir PASS previos |
| Retirar la relación temporal PO-021 | Developer | Depende del negativo Web AC06 | Conservar hasta terminar el retest autorizado; luego ejecutar y verificar el reset |

## Evento SDD-007-102 — handoff capability-only al Tester del hilo raíz

**Registro:** 2026-12-08 09:21, America/Mexico_City. Se confirmó por read_thread que el chat de Codex titulado «Tribu 07» está activo y que recibió el mensaje de handoff. La asignación en curso pide exclusivamente comprobar el binding del IAB y la posibilidad de consultar el estado visible sin leer campos. Prohíbe login, SECRET, retest, otros navegadores y apertura del árbol completo. No es un resultado de Tester todavía.

El intento del subagente Tester /root/tester_ac06_web sí terminó: agent.browsers no existe en su runtime (typeof agent === "undefined"), y no usó cua.getTab ni tocó páginas. Ese acuse no se toma como el resultado del turno Tester en el hilo raíz. El preflight de Coordinator de SDD-007-101 muestra Iniciar sesión deshabilitado, no Validando…; no demuestra respuesta HTTP ni autenticación. No hubo nuevo login ni escritura. AC06 mantiene autenticación A-SIN-CHAT **SIN RESULTADO**, autorización Web **NO EJECUTADA** y estado **PARTIAL**.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Confirmar IAB y lectura acotada en el turno Tester del hilo «Tribu 07» | Tester | **ASIGNADO / EN CURSO**; handoff enviado y turno activo confirmado; sin login | No |
| Ejecutar un solo retest AC06 | Tester | Pendiente del binding IAB y del resultado de este preflight; el botón ya no muestra procesamiento, pero no hay estado HTTP | No; no iniciar hasta que concluya el preflight |
| Integrar la candidata T041 al flujo DEV | Developer | Candidata aislada simulada PASS; 4200 no se modificó | No; conservar la fuente aislada y preparar aplicación segura sin afectar sesiones |
| Retomar T036 / D-005 / AC21 | Tester | F39 desplegado; QA Angular independiente sigue PARTIAL por el binding del IAB | No; reanudar el caso focal aprobado cuando el IAB esté enlazable |
| Retirar la relación temporal PO-021 | Developer | Depende de la denegación Web de AC06 | No; hacer el reset autorizado al terminar ese caso |

**Encargo posterior a la tabla:** $faro-tester — continúa el chequeo capability-only ya enviado en este mismo hilo; devuelve si controla el IAB y si puede consultar el estado del botón sin campos. Evidencia: inventario mínimo del browser/tab y resultado del locator acotado, o error exacto. Estado: **asignado / en curso**; no iniciar el login.

## Evento SDD-007-103 — binding IAB no disponible en runtime Tester

**Registro:** 2026-12-08 09:41:22, America/Mexico_City. Tester realizó dos preflights capability-only en este mismo flujo, sin login. Primero, cua.getState() devolvió Output exceeded the available model context and was truncated, que no permitió verificar el inventario. Después, la selección dirigida del tab existente http://localhost:4200/login con cua.getTab({url:'http://localhost:4200/login'}, {browser:'iab'}) devolvió exactamente Browser is not available: iab. No obtuvo el tab ni consultó botón, DOM, campos o red. No abrió pestañas, no usó SECRET y no hubo autenticación, autorización, login, retest o escritura.

Coordinator conserva una observación separada de QA: en el IAB del hilo, el botón de esa pestaña mostraba «Iniciar sesión», deshabilitado, sin «Validando…». No se observó estado HTTP y esto no acredita autenticación. Resultado QA sin cambios: AC06 PARTIAL; autenticación A-SIN-CHAT SIN RESULTADO; autorización Web NO EJECUTADA.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Habilitar el binding de @Browser para el runtime Tester en este mismo hilo | PO (Vladimir) | El inventario CUA de Tester se truncó y la selección dirigida devolvió Browser is not available: iab; Coordinator sí tuvo una lectura acotada | Sí: hacer visible el IAB existente al turno de Tester dentro de Tribu 07; no abrir otro navegador ni hacer login |
| Repetir solo la lectura del botón antiguo | Tester | Bloqueado: no obtiene el tab con la API documentada | No; esperar al binding en el mismo hilo y leer solo texto/estado del botón |
| Ejecutar el único retest negativo AC06 | Tester | No iniciado; requiere binding IAB y estado anterior sin «Validando…» | No; no iniciar hasta cumplir el preflight |
| Mantener T041 y la sesión activa intactas | Developer | Candidata aislada sin cambios | No |
| Retomar T036 / D-005 / AC21 | Tester | PARTIAL; QA focal pendiente y comparte el bloqueo IAB | No |
| Retirar relación temporal PO-021 | Developer | Depende del negativo Web AC06 | No; retirar después de completar y verificar el caso |

**Encargo posterior a la tabla:** $faro-coordinador — comunicar al PO el requisito concreto: el binding del IAB debe estar expuesto al runtime Tester de este mismo hilo; la pestaña abierta en el runtime Coordinator no lo hizo visible a Tester. Evidencia: los dos resultados del preflight y el error literal Browser is not available: iab. Estado: comunicado en este cierre; no despachar otro login.

## Evento SDD-007-104 — apertura directa IAB no ejecutada

**Registro:** 2026-12-08 09:44:51, America/Mexico_City. Por la instrucción de hacer el preflight en el turno principal, Coordinator intentó abrir exactamente una pestaña nueva del IAB en http://localhost:4200/login. La herramienta respondió literalmente: **Kernel state was reset after inactivity. This code was not executed. Reinitialize your imports, variables, and browser handles, then retry.** La llamada no se ejecutó y no se abrió ninguna pestaña. Conforme al runbook, no se reintentó. Las pestañas existentes permanecen intactas.

Esta no es una observación de Tester ni de la UI; no se leyó ruta visible, botón, campos o estado HTTP. No se usó SECRET, no hubo login, retest, autorización, ni escritura. El resultado de Tester anterior se mantiene: Browser is not available: iab. AC06 continúa PARTIAL; autenticación A-SIN-CHAT SIN RESULTADO y autorización Web NO EJECUTADA.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Registrar el bloqueo de apertura directa y detener este intento | Coordinator | Completado; la API indicó que el código no se ejecutó | No |
| Verificar ruta y botón en el IAB | Tester | Bloqueado por Browser is not available: iab en su runtime; la apertura directa de Coordinator tampoco se ejecutó | No; no reintentar en este turno |
| Ejecutar retest funcional AC06 | Tester | No iniciado; no hay resultado nuevo de autenticación ni permiso | No |
| Mantener T041 aislada y la sesión existente intacta | Developer | Sin cambios por este intento | No |
| Retomar T036 / D-005 / AC21 | Tester | PARTIAL; QA focal pendiente | No |
| Retirar relación temporal PO-021 | Developer | Depende del negativo Web AC06 | No; después de completar y verificar el caso |

**Encargo posterior a la tabla:** $faro-coordinador — dejar asentado que la apertura no se ejecutó y detener el preflight sin reintentar. Evidencia: respuesta exacta «Kernel state was reset after inactivity. This code was not executed». Estado: completado en este registro.

## Evento SDD-007-105 — lectura acotada IAB de Coordinator

**Registro:** 2026-12-08 09:49:18, America/Mexico_City. En el turno principal se reinitializó CUA con una sola llamada de inventario. El inventario listó en el IAB existente la ruta http://localhost:4200/login. Se usó la API documentada de navegador para elegir la pestaña por URL y consultar únicamente el locator form button[type=submit]: count=1, texto «Iniciar sesión», enabled=false. No se abrió ni navegó una pestaña, no se obtuvo snapshot/árbol completo, no se leyeron campos o red, no se usó SECRET, no hubo login ni escritura. La pestaña existente quedó sin cambios.

Esta evidencia pertenece exclusivamente a Coordinator y es un preflight de capacidad, no QA Tester. El intento directo anterior del runtime Tester quedó bloqueado con Browser is not available: iab; este resultado no demuestra que ese runtime tenga el mismo binding. El intento de crear una pestaña en el turno anterior no se ejecutó por reset de kernel y no se reintentó entonces. AC06 permanece PARTIAL: autenticación A-SIN-CHAT SIN RESULTADO; autorización Web NO EJECUTADA.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Confirmar desde el turno principal de Tester si el IAB expone la pestaña y locator acotado | Tester | Pendiente de despacho; la lectura de Coordinator no cuenta como resultado Tester | No |
| Ejecutar retest negativo Web AC06 | Tester | No iniciado; depende del preflight capability-only de Tester | No |
| Conservar candidata T041 aislada | Developer | Sin aplicación al puerto 4200; paquete aislado disponible | No |
| Retomar T036 / D-005 / AC21 | Tester | QA focal PARTIAL y pendiente | No |
| Retirar relación temporal PO-021 | Developer | Depende del negativo Web AC06 | No; después de completar y verificar el caso |

**Encargo posterior a la tabla:** $faro-tester — realizar en el turno principal de Tribu 07 solo el preflight de capacidad: listar el IAB y leer texto/estado del botón /login con locator puntual, sin campos ni árbol completo; no iniciar sesión. Evidencia: URL y resultado del locator, o error exacto. Estado: pendiente de despacho.

## Evento SDD-007-106 — preflight capability-only de Tester en turno principal

**Registro:** 2026-12-08 09:51:07, America/Mexico_City. Tras el handoff al turno principal del mismo chat, Tester usó la API documentada de navegadores para listar el IAB correspondiente a esta conversación y las pestañas disponibles. Localizó http://localhost:4200/login y consultó únicamente el locator form button[type=submit]: count=1, texto «Iniciar sesión», enabled=false. La lectura no navegó ni abrió página, no produjo DOM snapshot/árbol completo, no leyó campos, red o credenciales, y no tocó las pestañas. No hubo login, retest ni escritura.

**Dictamen:** PASS de capacidad de IAB únicamente para este turno de Tester. No es PASS funcional de AC06. Autenticación A-SIN-CHAT **SIN RESULTADO**; autorización Web **NO EJECUTADA**; AC06 **PARTIAL**. La salida previa Browser is not available: iab correspondía al subagente/runtime diferente; el turno principal sí logró el binding.

| Siguiente paso | Responsable | Estado / condición | Acción manual del Product Owner |
|---|---|---|---|
| Retestar el flujo negativo AC06 con A-SIN-CHAT | Tester | Capacidad IAB comprobada; no se ejecutó porque la instrucción vigente excluyó login y retest | No; queda para un encargo posterior |
| Mantener el dictamen funcional AC06 | Coordinator | Sigue PARTIAL; autenticación sin resultado y autorización no ejecutada | No |
| Conservar candidata T041 aislada | Developer | No aplicada a 4200 | No |
| Retomar T036 / D-005 / AC21 | Tester | QA focal pendiente | No |
| Retirar la relación temporal PO-021 | Developer | Depende del negativo Web AC06 | No; después de completar y verificar el caso |

**Encargo posterior a la tabla:** $faro-tester — el preflight de capacidad está completado en este turno; retoma el retest funcional A-SIN-CHAT solo bajo el encargo de QA vigente que permita login. Evidencia esperada: autenticación, denegación de autorización y ausencia de escritura por separado. Estado: pendiente de despacho; no ejecutado en esta entrega.

## Evento SDD-007-107 — diagnóstico sintético y destino de handoff conciliados

**Fecha/zona:** 2026-12-08, America/Mexico_City. **Actor:** Coordinator. **Estado:** IN_DEVELOPMENT; QA AC06 PARTIAL, retest Web bloqueado antes de autenticación.

Developer revisó sin cambios de producto el helper, el runbook y el markup. El helper autorizado conserva SHA-256 `26172C28CD3C38B1C1DBEE1CD7CA60CAC7FE918C584BD73CC0955C39D6C1AB62`; el autochequeo sintético Developer pasó round-trip exacto en portapapeles y limpieza. El input Angular es `type=text` con `ngModel` directo y sin máscara/normalizador en el markup revisado. Las dos lecturas de Tester dieron comparación DOM falsa, aunque la captura mostraba el marcador de forma parcial. No hay valor sintético exacto ni medida de longitud/prefijo/sufijo conservados; por tanto la causa raíz no se determinó. Referencia: [DEV_REPORT.md](DEV_REPORT.md), SHA-256 `6F419E4F176AE3844811EBBDA236473DBA5B8D84082163FDDE5C2E16CF2BFD48`. No se leyó SECRET, no se inició sesión, no hubo HTTP ni escritura.

El intento previo de despacho a ID `01a25249-295f-7cc3-8473-e3e90aa78c77` devolvió inequívocamente `Invalid conversation`. La consulta posterior en Codex confirmó el chat principal `Tribu 07` en el proyecto MarVirtualPlatform, con ese ID exacto y estado activo. Como no se confirmó un chat libre ni ausencia de turno activo, no se reintentó el envío; no se acredita un turno nuevo. No hay una acción Tester lista: la revisión sintética ya fue ejecutada y el QA/login no puede avanzar sin una observación segura del marcador exacto.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Sin tarea lista para ejecutar | Coordinator | Diagnóstico documentado; causa no determinada; retest AC06 bloqueado antes de login. El destino Codex está activo y no se confirmó cola libre para el traspaso. | Requisito: disponer de un método autorizado de inspección sintética exacta en IAB/ventana nativa y de un turno libre de Tester; no leer SECRET ni volver a enviar la orden mientras el destino esté activo. |

## Evento SDD-007-108 — revisión documental del método de sonda

**Fecha/zona:** 2026-12-08, America/Mexico_City. **Actor:** Coordinator. Revisión de `handoffs/WORKFLOW.md` sección «Validación de turno y despacho», y `handoffs/QA_LOGIN_DEV.md` sección «Secuencia obligatoria en CUA y el IAB».

El método autorizado sí está documentado: en la ventana Codex que contiene el mismo IAB, hacer clic nativo en `#login-user` con el formulario vacío, ejecutar `Probe`, pegar con `codexWindow.pressKey('Control+V')`, confirmar el marcador fijo en ese input, limpiar con selección total/borrado nativos y ejecutar `Clear`. El documento prohíbe usar `tab.pressKey('Control+V')` (portapapeles virtual) y requiere foco nativo. Para inspección de solo lectura puede compararse el valor sintético conocido del input mediante el locator IAB y conservar únicamente el resultado booleano; nunca leer ni publicar el valor de una credencial. El helper y su autochequeo no prueban el traslado al DOM. No hay una capacidad nueva que solicitar, pero las dos comparaciones previas no pasaron, así que la precondición sigue sin satisfacerse.

No se repitió el diagnóstico, no se abrió pestaña ni se intentó login, no se usó SECRET y no cambió estado funcional, permisos o datos. AC06 sigue PARTIAL/BLOCKED antes de autenticación; A-SIN-CHAT SIN INTENTO, autorización NO EJECUTADA, escrituras NINGUNA.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Repetir solo preflight sintético en sesión QA nueva | Tester | Método documentado y autorizado; pendiente de arranque hasta que termine el turno Coordinator. No equivale a diagnóstico Developer ni autoriza login. | En el turno principal de Tester, confirmar campo vacío, seguir el pegado nativo del runbook y guardar solo igualdad booleana/foco/limpieza. Si falla, detener antes de SECRET. |
| Mantener AC06 funcional bloqueado | Coordinator | La igualdad exacta no está acreditada | No hacer login ni marcar PASS; reconsiderar tras resultado del preflight. |

## Evento SDD-007-109 — resultado Tester de sonda sintética AC06

**Fecha/zona:** 2026-12-08 10:36:20 -06:00, America/Mexico_City. Tester ejecutó en turno principal el preflight autorizado en pestaña IAB nueva http://localhost:4200/login (id14), confirmando formulario vacío. El foco nativo sobre #login-user fue visible. Tras helper Probe y pegado nativo Control+V, la comparación booleana exacta del marcador resultó **false**. Tester limpió el campo con Ctrl+A/Backspace y el helper Clear confirmó portapapeles limpio. La sonda estática del Developer pasó, pero este paso de transferencia al DOM volvió a fallar; no se declara causa raíz.

Autenticación A-SIN-CHAT **SIN INTENTO**; autorización Web **NO EJECUTADA**; escrituras **NINGUNA**. AC06 sigue PARTIAL/BLOCKED antes del login. No se leyó SECRET, no se envió el formulario ni se cambiaron permisos o datos. Detalle/evidencia por productor en [TEST_REPORT.md](TEST_REPORT.md), SHA-256 $(Get-FileHash -Algorithm SHA256 -LiteralPath handoffs/007-alta-compania-chat/TEST_REPORT.md | ForEach-Object Hash).

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Diagnosticar el desacuerdo entre pegado nativo y valor del DOM solo con sintéticos | Developer | Dos preflights exactos recientes dieron false; foco y limpieza ya acreditados. La causa sigue indeterminada. | Aislar la discrepancia con una comprobación no secreta y reproducible, sin modificar el login, permisos o datos. |
| Mantener AC06 funcional bloqueado | Coordinator | No hay autenticación ni autorización Web propia de Tester | No iniciar login ni marcar PASS hasta que la igualdad sintética pase. |
| Retomar el preflight y casos negativos | Tester | Depende del desbloqueo de la sonda | Una sesión nueva, siguiendo QA_LOGIN_DEV.md; primero sonda, luego solo con PASS podría plantearse el login autorizado. |

## Evento SDD-007-110 — revisión de método permitido para sonda AC06

**Fecha/zona:** 2026-12-08 10:43:03 -06:00, America/Mexico_City. **Actor:** Coordinator. **Estado:** IN_DEVELOPMENT; AC06 PARTIAL/BLOCKED antes de autenticación.

Se contrastó `handoffs/QA_LOGIN_DEV.md` (secciones “Secuencia obligatoria en CUA y el IAB” y “Dictamen, evidencia y tratamiento de fallos”) con la guía de Computer Use vigente y el encargo actual. El runbook requiere observar y enfocar el campo en la ventana nativa Codex y enviar `Control+V` nativo; también prohíbe `tab.pressKey('Control+V')` porque usa el portapapeles virtual. La guía `C:\Users\vlady\.codex\plugins\cache\openai-bundled\computer-use\26.1201.41126\docs\guidance.md`, línea 241, prohíbe automatizar la UI de ChatGPT/Codex dentro de aplicaciones Windows. El encargo de este turno reitera no automatizar la ventana protegida. Las APIs disponibles aquí permiten enlazar/leer la pestaña IAB, pero no documentan un mecanismo alterno de entrada nativa que satisfaga ambas condiciones. `fill()` o el clipboard virtual no verifican el recorrido requerido y no se aceptan como sustituto.

**Conclusión:** no se encontró una vía autorizada para ejecutar en este turno la comparación exacta de la sonda sintética. Requisito exacto pendiente: capacidad oficial de entrada nativa al campo del IAB compatible con la restricción de no automatizar la ventana protegida, o una actualización aprobada del procedimiento que defina otra prueba equivalente permitida. No cambiar el login, permisos, datos ni código para sortearlo. Hasta entonces no leer SECRET ni iniciar sesión. Se conserva el resultado Tester SDD-007-109: foco PASS, igualdad exacta FAIL, limpieza PASS; no es causa raíz ni PASS funcional.

Developer abrió una pestaña aislada `/login` (tab 15) y comprobó el estado visual vacío/botón deshabilitado; se detuvo antes de ejecutar Probe o pegar. No usó SECRET, no hubo login, HTTP ni escrituras. Su recibo: `evidence/DEV-AC06-probe-runtime-20261208/result.md` y `.json`; reporte `DEV_REPORT.md`. Snapshots previos a este evento: `snapshots/CURRENT_TASK-v077-pre-SDD-007-110.md`.

| Siguiente paso | Responsable | Estado/condición | Acción a realizar |
|---|---|---|---|
| Solicitar una vía permitida para la entrada nativa de la sonda en IAB | Coordinator | Listo para canalizar; requisito y fuente ya registrados, pero no existe alternativa equivalente documentada | Pedir al PO que canalice una capacidad oficial compatible o indique un procedimiento equivalente permitido; no compartir secretos ni cambiar permisos/datos |
| Mantener AC06 bloqueado antes de autenticación | Coordinator | Sonda Tester previa dio igualdad exacta false; esta revisión documental no altera QA | No iniciar login ni marcar PASS hasta que una sonda exacta pase |
| Reanudar el preflight y los casos negativos | Tester | Depende de resolver el requisito anterior | En sesión aislada, ejecutar solo el preflight permitido; cargar SECRET únicamente tras igualdad exacta PASS |

## Evento SDD-007-135 — conciliación T032 y cruce D-005/AC21

**Registro:** 2026-12-08 14:03 -06:00, America/Mexico_City. Coordinator revisó la matriz T032 de Tester (24 criterios; SHA `3DE37E8C147903C893ACAA447352A5C7B14D606B6FEB7A0A82B5B2F87C86B13B`) y la evidencia vigente. La discrepancia se resolvió en el artefacto de diseño: `test-plan.md` asigna D-005 como subcaso de consulta de Roles en AC-007-21/F-006. No se creó un caso adicional ni se cambió el resultado. TEST_REPORT/QACOVERAGE conservan la observación histórica de Tester; Coordinator no los editó. El test-plan vigente SHA es `F1BB9D3E0C10144F636DBA4E0939C5D9BA8B6C1514F6CDDB679D237956268502`, con snapshot pre-cambio `test-plan-v010-pre-D005-AC21-crosswalk-20261208.md` SHA `F51DD1C09978ED5149DA0FD21075D0645E9D2A261BDBACF69EC932484F72EF67`.

**Resultado conservado:** Tasks 42/45 (T003/T032/T036 abiertas); QA 22 PASS/2 PARTIAL (AC06 y AC21). AC21/D-005 sigue PARTIAL porque HTTP200, `APPLICATION_ROLE` y `X-Faro-Agent-Calls=0` no acreditan el filtro runtime ni el digest del API. T032 tiene su mapa documental, pero continúa parcial antes de IN_QA por versión del API y atribución de manifests/ownership/reset aún incompletos. No hubo pruebas nuevas, login, SECRET, SQL, DML ni cambio de permisos.

## Evento SDD-007-149 — resultado final de búsqueda y conciliación PO-030

**Registro:** 2026-12-08, America/Mexico_City. Developer completó la búsqueda de fuentes históricas y canales existentes de solo lectura: no hay custodio Mantarraya DEV ni ruta autorizada de telemetría identificados en el runbook/docs; el wrapper no permite `inspect`/logs y no se elevó. DEV_REPORT actualizado, SHA `CD19F970C266EC9D3E2691974D18F6ED197A7FA9702108A9E74BA37D30A76059`. Tester SDD-007-133 confirmó en los dos pares históricos que no hay correlation/trace ID, versión API ni valores de filtros/SP; no repitió consultas. TEST_REPORT SHA `DD99DA211D15138CB521BBE569FB4F731BB0FDD95E3043B37FEBFC7D9221CE22`; QA_COVERAGE sigue `23 PASS / 1 PARTIAL`, SHA `450982FAA485EE15771002633C7DF4BD206428D57094B6E5DAF0D8E63E69B8D4`. T003 Google queda fuera de alcance/no ejecutada, no PASS ni bloqueo. T032 sigue abierta por el vínculo runtime→manifest; T036/AC21 sigue PARTIAL. Ninguna prueba funcional independiente queda lista; se requiere que PO identifique/canalice al custodio o aporte el recibo/ruta de solo lectura. No se repitieron los24 casos, no se cambiaron permisos/configuración/datos ni se hizo elevación.
## Evento SDD-007-150 — intento de inspección T032 rechazado por wrapper

**Registro:** 2026-12-08, America/Mexico_City. Tras la instrucción del PO, Coordinator intentó una vez enrutando al host Mac identificado por el túnel activo la orden `docker inspect --format 'Imagen={{.Config.Image}} | ID={{.Image}} | Puertos={{json .NetworkSettings.Ports}}' mantarraya-dev` con la llave SSH QA existente y host key verificada. Resultado SSH exit 1: `Esta llave solo permite status, pull, stage y deploy de Mantarraya DEV`. El wrapper rechazó el comando antes de ejecutar Docker; por tanto no hay imagen, ID ni puertos observados y T032 no avanza. No se cambió el wrapper ni se elevaron permisos. Para seguir, el custodio puede ejecutar la lectura desde la Mac y devolver el recibo, o el PO puede autorizar explícitamente la ampliación mínima del wrapper para aceptar solo esa consulta read-only. 
## Evento SDD-007-151 — instrucción PO sobre recibo T032 y captura AC21

**Registro:** 2026-12-08, America/Mexico_City. PO indicó que el custodio Mantarraya DEV ejecute `docker inspect` de solo lectura en la Mac para identificar la imagen del servicio puerto15008 y entregue el ID; Developer cotejará con manifest F39. No se repetirán pruebas para ese dato. La instrucción no amplía la llave SSH: el intento SDD-007-150 fue rechazado por el wrapper antes de Docker y no se modificará. Para AC21 se mantiene la prioridad de buscar traza histórica de las dos consultas; Tester SDD-007-133 confirmó que los artefactos revisados carecen de correlación/version/filtros. Sin traza, AC21 sigue PARTIAL y no se repiten consultas todavía. Como AC21 obligatorio no está PASS, bloquea el cierre normal L3; el workflow permite solo una orden explícita PO de cierre por excepción manteniendo PARTIAL. Antes de pedir autorización de captura, Coordinator propone limitarla a los dos requests, con ID correlación opaco/UTC, digest e identidad del API, parámetros efectivos de invocación SP (`ApplicationQuery=HINEBA`, demás filtros ausentes/NULL), HTTP y Foundry; sin cuerpos ni secretos. Propuesta y límites registrados en PO-007-DEV-031.
## Evento SDD-007-152 — Developer prepara el cotejo F39; AC21 y cierre normal

**Registro:** 2026-12-08, America/Mexico_City. Developer revisó únicamente los recibos/manifest locales existentes y preparó en DEV_REPORT la comparación para T032. Valores del envío F39: tag `mantarraya-dev:rel-f39bc2ad3b22e2c4d67fb9d258fa9f0f84ae4d0f2d344bddca57beffb3e3e9fe`; config digest `sha256:3f720183b1a18398a4fdce0621b10e8708ce9d5b2c7dbacb3ca8b710dfed66be`; platform manifest `sha256:058207050356c108b60b81daac3958290065eaa9cccc96f0933a9b7099e6e25e`; manifest-list digest de Enviar `sha256:f8318da2aa4b777a407f9145cb8d8127edc27e5b2eae12851d9df373aa7d0190`; paquete SHA `F39BC2AD3B22E2C4D67FB9D258FA9F0F84AE4D0F2D344BDDCA57BEFFB3E3E9FE`. Para cotejar el campo Docker `.Image`, Developer señala el config digest; los tipos de digest no se intercambian. Ninguno es inspección posterior del contenedor activo ni atribuye los requests históricos. DEV_REPORT SHA `FCFD376F156FDA988F5267E4DEDF5EEC1E4E361C97FEE8963EF50746AEAF3D18`. T032 espera al custodio; no se repiten pruebas.

Tester SDD-007-133 confirmó que los artefactos históricos revisados no tienen trace/correlation ID, versión de API ni parámetros recibidos por SP. No se puede afirmar que no exista ninguna traza en telemetría no accesible; se mantiene PARTIAL. AC21 es obligatorio, por tanto PARTIAL bloquea el cierre normal (`QA_PASSED`/`READY_TO_CLOSE`); el único cierre posible con incompletitud sería excepción por orden expresa del PO, conservando el dictamen. Captura mínima propuesta antes de autorización: solo dos requests, con ID opaco y UTC, API image ID/digest/manifest, vector efectivo de parámetros al SP (`ApplicationQuery=HINEBA`, otros tres filtros NULL/ausentes), estado HTTP y señal Foundry; excluir credenciales, tokens, cookies, identidad personal y cuerpos de conversación. Sin autorización específica no se instrumenta DEV ni se repiten las consultas.
## Evento SDD-007-153 — discrepancia de digest T032 y propuesta AC21

**Registro:** 2026-12-08, America/Mexico_City. PO reportó puerto 15008→`127.0.0.1:15008` e ID `sha256:f8318da2aa4b777a407f9145cb8d8127edc27e5b2eae12851d9df373aa7d0190`. Developer cotejó con F39: `f831...` es manifest-list/index digest del envío; config digest esperado para Docker `.Image` es `sha256:3f720183b1a18398a4fdce0621b10e8708ce9d5b2c7dbacb3ca8b710dfed66be`. El recibo resumido no etiqueta `.Image` y `.Config.Image` ni aporta la salida completa, así que T032 permanece abierta. DEV_REPORT SHA `D35F733FDD432C93506A56844E9790A2AC3F7969EF0C88B6FD7DB701D975135B`.

Para AC21, los artefactos Tester revisados no contienen trace/correlation ID, versión API ni parámetros recibidos por SP; no existe acceso desde esta sesión a telemetría custodial que confirme ausencia global. Se conserva PARTIAL y no se repiten consultas. El criterio obligatorio parcial bloquea cierre normal; solo cabe cierre por excepción con orden explícita del PO. Propuesta pendiente de autorización: captura temporal DEV en la frontera API→SP, solo dos requests, con versión/tag/digest, correlation ID opaco compartido, SP, `ApplicationQuery=HINEBA` y flags de ausencia/NULL de Company/Screen/Subject; sin cuerpos ni datos personales/secretos. Si una traza histórica read-only existe, usarla primero. Sin autorización posterior no se instrumenta ni se repite.
## Evento SDD-007-154 — recibo custodial completo para T032 recibido

**Registro:** 2026-12-08, America/Mexico_City. El PO entregó: `Imagen=mantarraya-dev:mac-arm64 | ID=sha256:f8318da2aa4b777a407f9145cb8d8127edc27e5b2eae12851d9df373aa7d0190 | Puertos={"8080/tcp":[{"HostIp":"127.0.0.1","HostPort":"15008"}]}`. El ID es idéntico al `manifestListDigest` de Enviar F39 en send-completion.json (SHA D8FC40BC3C99620AC8A7E30E3FFF1093204344FB6E9B09F21553C3648228F1E6); Developer coteja si esto acredita identidad activa a nivel manifest-list/index y lo documenta como tal, sin equipararlo a config digest ni platform manifest. No repetir inspección ni pruebas.
## Evento SDD-007-155 — T032 acreditada por índice F39; AC21 espera traza custodial

**Registro:** 2026-12-08, America/Mexico_City. El PO aportó salida completa de inspección read-only: `Imagen=mantarraya-dev:mac-arm64 | ID=sha256:f8318da2aa4b777a407f9145cb8d8127edc27e5b2eae12851d9df373aa7d0190 | Puertos={"8080/tcp":[{"HostIp":"127.0.0.1","HostPort":"15008"}]}`. Developer cotejó que el ID coincide con `manifestListDigest` de Enviar F39; `.Config.Image` es alias `mac-arm64`, el puerto host15008 llega al contenedor8080. Por instrucción PO, T032 queda acreditada al nivel manifest-list/index; no se equipara con config digest ni manifest de plataforma y no atribuye los requests históricos a F39. DEV_REPORT SHA `E98974F9D20E9A072D9BB8E3D2BA474B202DF728BE33FABCA2FD4FEF198EEAB3`.

Para AC21, los artefactos históricos revisados no traen correlación/version/filtro. Aún no hay contacto/canal custodial documentado para confirmar si una traza externa existe; no se afirma que globalmente no exista. Se mantiene PARTIAL y se prohíben instrumentación/repetición antes de autorización. La captura mínima se deja lista en el bloque vigente para aprobación si el custodio confirma que no hay traza útil.