# Plan de pruebas y Matriz Ejecutiva — SPEC 006

## Matriz Q-022 — patrones comunes × listados y relaciones

Ejecutar el producto cartesiano de las 17 realizaciones textuales agrupadas en
los 13 patrones Q021-P01..P13 con seis
catálogos globales y estas 13 operaciones dirigidas: company↔application,
application↔screen, screen↔role, role↔user, application↔user y user↔device
(ambos sentidos en cada relación), más `USER_VISIBLE_SCREENS` sólo en
`LEFT_TO_RIGHT` (usuario→pantallas visibles). Los alias y límites de palabra son los mismos
definidos en Q021. Cada variante de una operación debe producir intent,
dirección, filtros y resultados iguales; toda ruta reconocida marca Foundry=0.

| Caso parametrizado | Entrada canónica | Aserción |
|---|---|---|
| Q022-P01..P13 × GLOBAL(entity) | cada realización textual Q021-P01..P13 + todos los alias de la entidad | entidad exacta, sin filtros ni contexto oculto, catálogo autorizado |
| Q022-P01..P13 × COMPANY_APPLICATION(LTR/RTL) | apps de compañía X / compañías de aplicación Y | relación, sentido y filtro de compañía/aplicación preservados |
| Q022-P01..P13 × APPLICATION_SCREEN(LTR/RTL) | pantallas de aplicación X / aplicaciones de pantalla Y | relación/sentido preservados |
| Q022-P01..P13 × SCREEN_ROLE(LTR/RTL) | roles de pantalla X / pantallas de rol X en aplicación Y | filtro de aplicación conservado donde se requiere |
| Q022-P01..P13 × ROLE_USER(LTR/RTL) | usuarios de rol X / roles de usuario X en aplicación Y | ambos filtros exactos conservados en rol→usuario o usuario→rol |
| Q022-P01..P13 × APPLICATION_USER(LTR/RTL) | usuarios de aplicación X / aplicaciones de usuario X | relación directa de pertenencia; no sustituirla por rol |
| Q022-P01..P13 × USER_DEVICE(LTR/RTL) | dispositivos de usuario X / usuarios de dispositivo X | registros, no estado de conexión en tiempo real |
| Q022-P01..P13 × USER_VISIBLE_SCREENS | pantallas visibles del usuario X | sólo operación/dirección autorizada |

| Operación | Dirección aprobada | Filtro del ancla/scope esperado |
|---|---|---|
| COMPANY_APPLICATION | LEFT_TO_RIGHT / RIGHT_TO_LEFT | CompanyQuery / ApplicationQuery |
| APPLICATION_SCREEN | LEFT_TO_RIGHT / RIGHT_TO_LEFT | ApplicationQuery / SubjectQuery (lado pantalla) |
| SCREEN_ROLE | LEFT_TO_RIGHT / RIGHT_TO_LEFT | SubjectQuery (lado pantalla/rol) + ApplicationQuery cuando corresponda |
| ROLE_USER | LEFT_TO_RIGHT / RIGHT_TO_LEFT | SubjectQuery (rol/usuario) + ApplicationQuery en usuario→roles |
| APPLICATION_USER | LEFT_TO_RIGHT / RIGHT_TO_LEFT | ApplicationQuery / SubjectQuery (lado usuario) |
| USER_DEVICE | LEFT_TO_RIGHT / RIGHT_TO_LEFT | SubjectQuery con usuario/valor de registro expuesto, sin PK dispositivo |
| USER_VISIBLE_SCREENS | LEFT_TO_RIGHT | SubjectQuery + ApplicationQuery |

**Regresiones obligatorias:** usar las 17 realizaciones textuales aprobadas y
todos los alias singulares/plurales en entidad de salida y ancla,
incluyendo los verbos agrupados en P01, P02, P04 y P05; cambiar sólo «dame» por «traime»/«pásame» debe conservar resultado;
mayúsculas/acentos/signos equivalentes no alteran intent y los valores exactos
de filtro mantienen sus caracteres originales. Cubrir nombres compuestos,
códigos, correos, homónimos con etiquetas distinguibles, alias parcial
(`appx`/`usuariosfoo`), palabra «permisos», dato requerido ausente, registro
exacto, prefijo/subcadena que sólo encuentra otro registro, sujeto sin registros,
filtro explícito que contradice contexto, contexto vigente
en un seguimiento corto, listado global explícito con contexto/ficha previa,
relación encadenada permitida, ruta relacional reconocible no soportada y
pregunta fuera del catálogo sin forma relacional reconocible. Los primeros
negativos reciben aclaración/rechazo local con Foundry=0; incluso un intent
catalogable cuyo SP da cero filas no llama al agente, prevaleciendo Q022 ante el
fallback por cero filas de Q020. Sólo la pregunta realmente no interpretada
conserva el fallback de Q020. Ningún negativo debe degradarse a catálogo global,
retirar filtros o sustituir sujeto.

**Angular DEV:** Tester envía la matriz completa desde la interfaz Angular
automatizada contra la API candidata; pruebas de contrato o con mock son
complementarias y no reemplazan ese cruce integrado. Repite las siete frases originales
de aplicaciones; al menos un patrón por cada una de las otras cinco entidades;
por cada familia de relación cubre los dos sentidos autorizados y los filtros
múltiples existentes. Comprueba conjunto esperado derivado del fixture
sintético ya disponible, cero llamadas a Foundry y ninguna mutación directa del
catálogo/fixture. La persistencia normal del chat/contexto se conserva. Si una
lista global incluye filas DEV fuera del fixture, comprobar equivalencia en
memoria y registrar sólo cantidades/hash/redacción, no copiar nombres/correos
ajenos al fixture a reportes o evidencia.
Development puede usar LocalDB para pruebas exhaustivas, pero esas salidas no
sustituyen la ejecución Angular independiente. No ejecutar Load/Reset ni DML
directo a catálogo/fixture por el alcance Q022.

**Preparación/gate:** candidato SHA/imagen de T065, Angular vía proxy al DEV,
identidad QA vigente, fixture sintético verificado en modo read-only, comando
reproducible/evidencia sanitizada. Fallo de alguna precondición es BLOCKED y se
asigna responsable; los casos independientes continúan. QA no empieza antes
del preflight/smoke Development y acuse propio de Tester.

## Matriz Q-021 de patrones × entidades

El harness construye el producto cartesiano de cada patrón común con cada entidad y sus alias FR-048. Cada caso espera un intent global inequívoco, filtros nulos, mismo catálogo autorizado dentro de un tipo y `X-Faro-Agent-Calls=0`. Normalización admite mayúsculas, acentos opcionales y signos `¿?`; los alias deben ser palabras completas.

| ID | Patrón parametrizado | Cobertura |
|---|---|---|
| Q021-P01 | `Tráeme <entidad>` y `Traime <entidad>` | seis tipos |
| Q021-P02 | `Dame <entidad>` y `Dime <entidad>` | seis tipos |
| Q021-P03 | `Pásame <entidad>` | seis tipos |
| Q021-P04 | `Muéstrame <entidad>` y `Enséñame <entidad>` | seis tipos |
| Q021-P05 | `Lístame <entidad>` y `Enumérame <entidad>` | seis tipos |
| Q021-P06 | `Quiero ver <entidad>` | seis tipos |
| Q021-P07 | `¿Qué <entidad> tenemos?` | seis tipos |
| Q021-P08 | `¿Cuáles son <entidad>?` | seis tipos |
| Q021-P09 | `¿Con qué <entidad> contamos?` | seis tipos |
| Q021-P10 | `Lista de <entidad>` | seis tipos |
| Q021-P11 | `Catálogo de <entidad>` | seis tipos |
| Q021-P12 | `<entidad> disponibles` | seis tipos |
| Q021-P13 | Alias plural por sí solo | global sin contexto relacional aplicable; conserva seguimiento aprobado con contexto vigente |

| Control | Entrada/preparación | Resultado esperado |
|---|---|---|
| Negativos de entidad | `permisos`, alias parcial como `appx` o `usuariosfoo` | No catálogo de rol; no coincidencia parcial |
| Variaciones | `DAME las companias?`, `¿QUE aplicaciones tenemos?` | Igual catálogo autorizado |
| Compañía faltante | `MarV02` / TPRefacciones Refa activa, sin aplicaciones vinculadas | Aparece en compañías; no DML de compañía ni vínculo |
| App huérfana | aplicación activa de fixture sin CompanyApplications | Aparece en catálogo general de aplicaciones; Reset no toca otras filas |
| Caja seleccionada | ficha azul de compañía/app, luego frase global explícita | Igual listado que sin selección |
| Relación A | apps de la compañía HINEBA Soluciones H y N | conserva `COMPANY_APPLICATION` y filtro de compañía |
| Relación B | compañías de la aplicación HINEBA | conserva dirección opuesta y filtro de aplicación |
| Seguimiento | consulta relacional seguida de un plural aprobado, contexto válido | conserva relación/dirección/sujeto, no amplía a global |
| Foundry | cada intent global reconocido | contador 0 |

La integración Angular reutiliza la matriz automatizada y envía las siete frases originales de aplicaciones, más al menos una por Compañías, Pantallas, Roles, Usuarios y Dispositivos. Se documentan resultados sin alterar presentación Faro; evitar guardar filas DEV ajenas al fixture en evidencia.

**Fecha/zona:** 2026-12-02 · America/Mexico_City. **Nivel:** L3. **Estado:** Preflight independiente Tester PASS 3/3 en el candidato T037 exacto; `READY_FOR_QA=YES`, `IN_QA=YES` sólo para los casos sintéticos T037 disponibles. CT-31/34 reabiertos; CT-35/36 en retest. CT-29 real sigue BLOCKED.  
Los PASS de T036 son históricos y se conservan; no validan los criterios corregidos en T037. CT-29 real continúa bloqueado por falta de fixture/canal QA autorizado. No `QA_PASSED`/cierre.

## Entornos, cuentas, datos y reset compartidos

- **E-UI:** Angular real, configuración `spec006-harness`, Windows, Chromium
  instalado con perfil temporal nuevo, URL `127.0.0.1:4306/administracion-accesos`.
  Candidato vigente `spec006-angular-20261202-214504`, manifest SHA-256
  `FAB701824E269CF384F75E194C6DE04A482C20899707E656CAAA4AF968091AD3`,
  ruta `evidence/suite-All-20261202-214504/candidate.json`. Development All 22/22 PASS;
  Preflight propio Tester aún pendiente. 1440×900 y 390×844,
  escala 100 %. Identidad admin Faro y no-admin sintéticas sólo en harness;
  cero Google/Foundry/SQL real ni sesión PO. Fuentes exactas locales requeridas.
- **E-API:** fuente .NET 8 de Mantarraya identificada por el paquete SHA y digest
  registrados en CURRENT_TASK/DEV_REPORT;
  pruebas de proyección/serialización/controlador y autorización con repositorio
  e identidad sintéticos de test. No se cambian permisos productivos. Se prueban
  separadamente de los mocks Angular; versión DEV desplegada, pruebas Tester pendientes.
- **E-DEV:** Angular `localhost:4200` → proxy `/api` → forward local
  `127.0.0.1:15009` → Mac `127.0.0.1:15008`, peer SSH actualizado por PO a
  `192.168.3.188` → API T037 exacta: tar SHA-256
  `C2BB989FD338B618F8CE5B71BF28B66BFD92A0996F5004349834FF02981FEC28`, imagen manifest
  `sha256:ab4ed64f0678921d7b932df281aeee7e116564e834962dfcbb1d7291fbc463bb`.
  Cuenta QA propia y datos sintéticos existentes con
  proveedor/canal autorizado; nunca sesión PO. Dependencia T005/T027, hoy BLOCKED.
  El acceso requerido debe habilitarse sin depender de Google para la suite
  aislada; integración y evidencia se registran separadas. Si el proveedor
  necesita SQL DEV para preparar/resetear, debe hacerlo bajo autorización y
  preflight SQL de la SPEC proveedora; esta SPEC no agrega SQL ni credenciales.
- **F6:** compañías QA Norte/Sur, aplicaciones HINEBA/HINEBAAPP, pantallas
  ConsultaCatálogo en dos apps, roles User homónimos de dos apps, usuarios
  QA Uno/QA Dos con UserName distintos, dos dispositivos QA de igual plataforma
  con etiquetas seguras distintas. IDs UUID sintéticos; cero contactos/tokens
  reales. Incluye nombre `User` tanto de rol como de cuenta para detectar
  inferencia por texto, mensajes de lista/grupo y dos respuestas sucesivas.
- **H6:** historial sintético de tres conversaciones como baseline; un mensaje
  con metadata nueva, otro legacy y conversaciones con contexto diferente.
  Abrir historial no rellena cajas. No se exige borrar estos mensajes al salir.
- **R0:** recrear fixture/contadores, entrar con rol sintético, abrir chat limpio.
  **R1:** nueva conversación o reset explícito del harness entre subcasos.
  Las pruebas de limpieza usan navegación/recarga/logout reales; no se
  sustituyen por R0. `quickstart.md` define comandos y formato de evidencia.

**Responsables comunes:** Development prepara candidato/fixtures/reset y hace
smoke; Tester ejecuta desde sus propios procesos/perfil y produce evidencia
independiente. Coordinator verifica preparación sin atribuirse QA.

## Casos ejecutables

En cada fila E define entorno/versión/cuenta anteriores; F/R identifica datos y
preparación. La evidencia mínima es resultado por caso + versión/ejecutor/fecha
en `cases.csv/json`; se especifican los adjuntos adicionales. El preflight de
cada fila permanece BLOCKED hasta que su proveedor acredite preparación.

| Caso | Requisito / criterio | Capa, entorno / cuenta | Datos y preparar/reiniciar | Pasos y resultado esperado | Evidencia específica | Prepara / ejecuta | Preflight |
|---|---|---|---|---|---|---|---|
| CT-006-01 | FR-001/002; SC-001 | UI E-UI / admin sintético | F6+H6, R0 | Abrir chat y consultar lista; recuperar historial. Seis encabezados/diseño y cero selecciones antes/después. | Captura/DOM de seis posiciones y contadores. | Development / Tester | BLOCKED |
| CT-006-02 | FR-003/007/024; SC-003 | UI E-UI / admin | F6, R0 | Enviar lista apps, seleccionar HINEBA. Sólo Aplicaciones ocupada, lista entera y borrador intactos; cero nuevas solicitudes. | Capturas antes/después, texto/lista y requests. | Development / Tester | BLOCKED |
| CT-006-03 | FR-004/005/016/025; SC-002/010 | UI E-UI / admin | F6, R0 por cada tipo | Parametrizar COMPANY/APPLICATION/SCREEN/ROLE/USER/DEVICE; seleccionar elemento con metadata. Sólo su caja recibe la referencia. Para USER sintético `gonzalo.qa@example.test (Gonzalo)`, la caja queda `gonzalo.qa@example.test`; la respuesta mantiene label, tipo e ID. Homónimos solicitados como aclaración deben entregar metadata seleccionable por cuenta con IDs distintos. | Seis resultados, referencia/DOM saneados y aserción caja/respuesta. | Development / Tester | BLOCKED |
| CT-006-04 | FR-004/024; SC-002 | UI E-UI / admin | F6+H6, R1 | Seleccionar desde lista, grupo, encabezado con referencia y una respuesta anterior/histórica con metadata; conservar todo el contenido. | Registro de cada ubicación/turno. | Development / Tester | PARTIAL |
| CT-006-05 | FR-005; SC-002 | UI E-UI / admin | F6, R0 y seis cajas ocupadas | Reemplazar HINEBA por HINEBAAPP; repetir por cada tipo. Máximo un botón en la caja afectada; otras cinco invariables. | Comparación de los seis estados. | Development / Tester | BLOCKED |
| CT-006-06 | FR-006/016; SC-002 | UI+contrato E-UI/E-API / sintético | F6, R1 por homónimo | Elegir roles/pantallas por app, usuarios y dispositivos homónimos; etiquetas distintas emitidas por API se conservan en respuesta/caja/inserción. Rol User no es cuenta User. | Etiquetas/IDs opacos, captura; sin PK/contacto nuevo. | Development / Tester | BLOCKED |
| CT-006-07 | FR-005; SC-002 | UI E-UI / admin | F6, R0 | Repetir la misma selección dos veces: no duplica, no deselecciona ni mueve las demás. | Estado/contadores. | Development / Tester | BLOCKED |
| CT-006-08 | FR-008/009; SC-004 | UI E-UI / admin | F6, R1; caja app llena | Escribir prefijo+sufijo, colocar cursor en inicio/medio/final, salir de foco pulsando Badge. Inserción literal en cada posición; todo el texto anterior conservado, foco/cursor correctos. | Borrador exacto, selectionStart/End, elemento enfocado. | Development / Tester | BLOCKED |
| CT-006-09 | FR-008; SC-004 | UI E-UI / admin | F6, R1; cursor no establecido o desactualizado | Pulsar caja: inserta al final sin borrar nada. | Texto/cursor antes/después. | Development / Tester | BLOCKED |
| CT-006-10 | FR-009; SC-004 | UI E-UI / admin | F6, R1; rango marcado | Insertar al inicio del rango guardado; ni rango ni prefijo/sufijo desaparecen. | Valor completo y rango. | Development / Tester | BLOCKED |
| CT-006-11 | FR-020; SC-004 | UI E-UI / admin | F6, R1; longitud final 2.000 y 2.001 | En límite inserta; por encima rechaza la operación completa, mantiene texto/cursor/caja y usa feedback existente. No añade separadores ni trunca. | Longitudes/valor/error saneado. | Development / Tester | BLOCKED |
| CT-006-12 | FR-007/010/019; SC-004 | UI E-UI / admin | F6, R1; reset contadores | Click y Enter/Espacio sobre resultado/Badge. Cero submit, envío, carga de historial o llamadas de chat/contexto/modelo. Resultado sólo selecciona; caja sólo inserta. | Contadores before/after y eventos de navegador. | Development / Tester | BLOCKED |
| CT-006-13 | FR-008/010/024/025; SC-003/010 | UI E-UI / admin | F6, R0 | Recorrido completo HINEBA→pregunta pantallas→ConsultaCatálogo→pregunta roles con dos botones. API resuelve la consulta de roles por pantalla como SCREEN_ROLE/RIGHT_TO_LEFT y devuelve roles de HINEBA; no se clasifica como usuarios por rol ni pierde el filtro de aplicación. USER sintético con label correo+nombre inserta sólo correo; respuestas/listas permanecen y no se envía hasta acción explícita. “Los roles de la aplicación TURNNO” resuelve ROLE_DESCRIPTION/LEFT_TO_RIGHT con filtro de aplicación TURNNO. | Capturas por paso, box/draft/response y borradores/requests esperados. | Development / Tester | BLOCKED |
| CT-006-14 | FR-011/017; SC-006 | UI+contrato E-UI/E-API / admin | F6, R1; cajas ocupadas/vacías | Enviar misma pregunta/conversación con cajas distintas. Request idéntico `{question,conversationId}`; sin IDs/cajas/filtros. Consultar otra app no queda restringido por HINEBA en caja. | Payload saneado y aserciones. | Development / Tester | BLOCKED |
| CT-006-15 | FR-012/013; SC-005 | UI E-UI / admin | F6, seis cajas ocupadas | Navegar a ruta fuera del chat y regresar sin R0. Seis cajas vacías; una respuesta tardía de la apertura anterior no las repone. | Secuencia navegación/capturas/generación. | Development / Tester | BLOCKED |
| CT-006-16 | FR-012/013; SC-005 | UI E-UI / admin | F6+H6, seis cajas ocupadas | Recargar página y probar retorno desde caché de navegación cuando navegador lo permita; selecciones no reaparecen. Registrar capacidad, nunca omitir silenciosamente. | Captura y eventos pageshow/navegación. | Development / Tester | BLOCKED |
| CT-006-17 | FR-013/014; SC-005 | UI E-UI / identidades sintéticas | F6+H6, R1 | Logout por acción real de página, nueva entrada sintética. Seis cajas vacías; no cambiar el mecanismo de logout ni borrar historial. | Ruta/estado nuevo y fixture H6. | Development / Tester | BLOCKED |
| CT-006-18 | FR-002/014/023; SC-005 | UI+serialización E-UI/E-API / admin | H6, R0 | Reabrir conversaciones legacy/nueva y cambiar entre ellas. Contenido/contexto/orden y límite de historial como baseline; cero autollenado; selección en la misma apertura no se convierte en filtro ni se borra por consultar. | Comparación baseline y reapertura. | Development / Tester | PARTIAL |
| CT-006-19 | FR-012/015; SC-006 | UI+contrato E-UI/E-API / admin | F6+H6, R0 | Seleccionar/reemplazar/insertar; inspeccionar requests, serialización de mensaje, URL, cookies/storage/IndexedDB y Clipboard API. No se guarda estado de cajas. Metadata del resultado sí puede estar en mensaje; no confundirla con selección. | Diffs de almacenamiento/JSON sin tokens de autenticación. | Development / Tester | BLOCKED |
| CT-006-20 | FR-003/004/023; SC-001/006 | UI E-UI / admin | Variantes F6 inválidas, R1 | Tipo fuera del enum, UUID vacío/inválido, texto vacío o mayor de 2.000, discrepancia text/displayLabel, versión distinta de 1 o estructura inválida. Referencia inválida conserva el fragmento como texto sin acción; versión/estructura no admitidas usan fallback legacy completo. Sin truncación, inferencia ni cambio de caja. | Casos negativos/DOM, valor íntegro del texto y cero acciones. | Development / Tester | BLOCKED |
| CT-006-21 | FR-003/004/006/016; SC-002/006 | Proyección/contrato E-API / identidades test | Filas sintéticas seis tipos/relaciones/ámbitos, reset por test | Tipo explícito por operación/dirección; mismo ID dentro de respuesta para misma identidad y distinto para identidades homónimas; labels distinguibles y contenido intacto. | Informe de contrato por tipo/dirección. | Development / Tester | BLOCKED |
| CT-006-22 | FR-015/016/017/023; SC-006 | Seguridad/compatibilidad E-API / admin/no-admin/revocado | Filas/identidades sintéticas, reset por test | No PK/device token/installation/secret ni contacto extra; denegación vigente conserva comportamiento; serializar/reabrir contenido nuevo y legacy sin estado de cajas ni cambio a request. | Payloads y aserciones negativas, regresión compartida. | Development / Tester | BLOCKED |
| CT-006-23 | FR-018; SC-007 | Visual E-UI / admin | F6, R0; referencias/fuentes exactas T002 | Comparar vacío/ocupado/homónimos/foco en 1440×900 y 390×844, mismo navegador/estado. Badge plano nativo `badge bg-secondary` por Q-003, resto intacto; recortes/valores según visual-map. Diferencia no autorizada FAIL; sin fuente/recorte BLOCKED. | PNG base/candidato y computed texto/fondo/placeholder/tipografía/geometría. | Development prepara y verifica / Tester repite | PARTIAL |
| CT-006-24 | FR-019/009/010; SC-004/007 | Accesibilidad UI E-UI / admin | F6, R1 | Recorrer con Tab; nombre/rol/foco visibles y Enter/Espacio activan acción correcta, caja devuelve foco al composer sin submit. | Orden/foco/eventos/DOM accesible. | Development / Tester | BLOCKED |
| CT-006-25 | FR-002/007/013/014; SC-001/005 | UI E-UI / admin | F6 vacío/error/respuesta tardía, R1 | Consultar sin resultados/con error no llena/borra cajas; envío pendiente y logout/salida no resucitan selecciones. Historial/contexto conservan lógica existente. | Estado/contadores/capturas. | Development / Tester | BLOCKED |
| CT-006-26 | FR-021/022; SC-008 | Preflight autónomo E-UI / admin sintético | Candidato Angular vigente `spec006-angular-20261202-210214`, F6 y reset propio | Tester ejecuta Preflight en sus procesos/perfil; verifica hash/rol/reset y flujo inicial lista→selección→caja→inserción sin envío. Sin Google ni sesión PO. Acuse antes de READY_FOR_QA; no es PASS de los otros casos. | preflight.json/comando/hash/capturas y acuse en CURRENT_TASK. | Development / Tester | PASS 3/3 en manifest vigente; TEST-006-012 |
| CT-006-27 | FR-004/014/017/022; SC-006/009 | Integración Angular→API E-DEV / QA propia autorizada | Fixture aditiva sintética en `MarVirtualDb_Dev`, identificada por manifiesto/IDs deterministas; reset exacto documentado | Candidato T042 desplegado/versionado: consulta/reapertura retorna metadata; los prompts “Dame las aplicaciones de HINEBA” (compañía GeneralCompanies), “Dime los roles disponibles para HINEBA”, “los roles de la aplicación TURNNO” y “Los roles de ConsultaCatalogo” conservan las entidades/filtros correctos; homónimos USER son referencias distinguibles y seleccionables. Cliente selecciona/inserta sin solicitudes extras; request/endpoints/permisos compatibles. No presentar mocks como prueba DEV. Evidencia sólo registra las filas fixture; consultas amplias no copian valores DEV ajenos. Si falta cuenta/reset/candidato, BLOCKED; casos aislados continúan. | Huellas fuente/paquete/imagen, payload y referencias sintéticas saneadas, resultado independiente. | Development / Tester | BLOCKED hasta fixture y smoke |
| CT-006-28 | FR-026/027; SC-011 | API de proyección + Angular harness E-API/E-UI; luego integración E-DEV | Roles sintéticos `ADMIN` en TURNNO y otro rol/aplicación; reset R0 | Probar proyecciones ROLE_DESCRIPTION y ROLE_USER: ninguna salida incluye el rótulo `Estado de los resultados` ni atributos vacíos; el texto legible de lista conserva presentación vigente; la referencia estructurada conserva ROLE/ID/ámbito y etiqueta/inserción `ADMIN-TURNNO`; click llena Roles, preserva borrador/lista y no dispara solicitudes. Cotejar nombres de caja/renderer existentes. | JSON de proyección saneado, fragmento y referencia separados, label/insertionText, DOM/caja, borrador y contadores de requests. | Development / Tester | PASS para API sintética + Angular harness (TEST-006-011/012); integración DEV autenticada pendiente |
| CT-006-29 | FR-028; SC-012 | API .NET sintética E-API y Angular→API DEV E-DEV | Usuario sintético único con roles en REVANNCHA y TURNNO; reset autenticado de QA | Enviar “que roles tiene qa.vlady@example.test en REVANNCHA” y variante “en la aplicación REVANNCHA”. Ambas resuelven usuario exacto y `ROLE_USER/RIGHT_TO_LEFT`, `ApplicationQuery=REVANNCHA`; respuesta incluye sólo roles asociados a REVANNCHA. Verificar que un email no produzca resultados de un usuario homónimo por nombre ni roles de apps ajenas. | Intent normalizado, parámetros de repositorio/payload saneados y filas de resultado/recuento por aplicación. | Development / proveedor fixture / Tester | Development unit verification PASS; Tester BLOCKED: sin identidad/canal/fixture QA |
| CT-006-30 | FR-027; SC-011 | Angular harness E-UI / admin sintético | Proyección ROLE con `ADMIN`–`TURNNO`, R0 | Seleccionar el botón de rol: caja Roles queda `ADMIN-TURNNO`; las otras cinco no cambian; la lista/mensaje permanece y el borrador no se altera; cero envío, consulta, llamada Foundry o modificación de permisos. Reemplazo por rol en otra app sólo cambia Roles. | Estado de seis cajas, label, borrador, conversaciones y contadores antes/después. | Development / Tester | PASS para harness sintético (TEST-006-011/012); integración DEV autenticada pendiente |
| CT-006-31 | FR-030; SC-014; matriz Q023-07 | API .NET sintética + Angular→API DEV | HINEBA y usuarios sintéticos habilitados; fixture vigente, sin requerir reset de catálogo | “Tráeme todos los usuarios de HINEBA” debe resolver `APPLICATION_USER/LEFT_TO_RIGHT`, `ApplicationQuery=HINEBA`, proyectar USER y no listar Aplicaciones. Cotejar cardinalidad/usuarios esperados y Foundry=0. La expectativa histórica `RIGHT_TO_LEFT` de T036 queda supersedida. | Intent, dirección, filtro, resultado USER, UI y contador Foundry; evidencia API/Tester separada. | Development / Tester | Dirección resuelta por Q023; QA por candidata se registra en T072/T073 y Chat68; no usar T036 como oráculo vigente |
| CT-006-32 | FR-031; SC-015 | API .NET sintética E-API y Angular→API DEV E-DEV | Catálogo sintético TURNNO con al menos dos roles, otra app con homónimo | “qué roles tiene TURNNO” debe resolver `ROLE_DESCRIPTION/LEFT_TO_RIGHT`, filtro `TURNNO`, y mostrar sólo el catálogo de roles TURNNO. La caja Roles usa la referencia `ROL-APLICACION`; texto del mensaje se conserva. | Intent, filtro, filas, label/ID y texto visible; evidencia API/Tester separada. | Development / Tester | PASS capa API sintética 17/17 (TEST-006-011); DEV integrado/catálogo real pendiente |
| CT-006-33 | FR-025; SC-010 | Angular unitario/harness E-UI / USER sintético | Label `user.qa@example.test (qauser) · REVANNCHA`, ID opaco; respuesta completa preservada | Al seleccionar USER, la caja y el texto insertado muestran únicamente `user.qa@example.test`; respuesta original, tipo e ID permanecen intactos. | Referencia original, estado USER, borrador y request count. | Development / Tester | PASS (TEST-006-012) |
| CT-006-34 | FR-029/032; SC-016 | API sintética + Angular harness | ROLE_USER/RIGHT_TO_LEFT: user heading y ROLE item con IDs distintos | Header USER es referencia seleccionable; clic actualiza sólo Usuarios al correo; clic ROLE actualiza sólo Roles; cero envío/request y respuesta intacta. | selectability/IDs, seis cajas antes/después, label/correo y contador de solicitudes. | Development / Tester | REABIERTO: T036 verificó header inerte contra criterio previo; T037 retest requerido |

| CT-006-35 | FR-025/029/032; SC-016 | Angular unitario/harness E-UI | USER con label `vladyhm@gmail.com (vladyhm) · REVANNCHA` | Seleccionar header sube únicamente `vladyhm@gmail.com` a Usuarios; nombre/app sólo quedan en texto original. Elegir ROLE no altera Usuarios. | Caja, respuesta, tipo/ID, draft y requests. | Development / Tester | PENDIENTE T037 |
| CT-006-36 | FR-028/Q-012 | API .NET sintética E-API | Prompt exacto “El usuario vladyhm@gmail.com, ¿qué roles tiene en la aplicación EL FARO?” | Normalizar a `ROLE_USER/RIGHT_TO_LEFT`, sujeto `vladyhm@gmail.com`, aplicación `ELFARO`; conservar filtro y no devolver vacío por perder sujeto. | Intent/campos normalizados y filtro de aplicación; sin datos reales. | Development / Tester | PENDIENTE T037 |
| CT-006-37 | FR-033; SC-017 | API .NET sintética E-API | Catálogo de compañías con registros activos/inactivos; reset | «dame las compañías» lista compañías del lado correcto de `COMPANY_APPLICATION`; filtros company/application/user/role quedan nulos y sólo se presentan registros activos. | Pregunta, intent/dirección/filtros, filas y respuesta. | Development / Tester | Development sintético PASS; Tester BLOCKED hasta activar versión nueva |
| CT-006-38 | FR-033; SC-017 | API .NET sintética E-API | Catálogo de aplicaciones | «dame las aplicaciones» lista aplicaciones; no devuelve vacío ni pregunta aclaratoria; filtros nulos. | Pregunta, intent/dirección/filtros, filas y respuesta. | Development / Tester | Development sintético PASS; Tester BLOCKED hasta activar versión nueva; capturas PO reproducen fallo |
| CT-006-39 | FR-033; SC-017 | API .NET sintética E-API | Catálogo de pantallas asociado a aplicaciones | «dame las pantallas» resuelve pantallas y no roles ni accesos visibles de usuario; filtros nulos. | Intent/dirección/filtros y filas de pantalla. | Development / Tester | Development sintético PASS; Tester BLOCKED hasta activar versión nueva |
| CT-006-40 | FR-033; SC-017 | API .NET sintética E-API | Catálogo de roles en dos aplicaciones, incluye homónimo | «dame los roles» lista roles del catálogo correcto y conserva distinción por aplicación; filtros nulos. | Tipo, relación, labels/ámbitos y resultado. | Development / Tester | Development sintético PASS; Tester BLOCKED hasta activar versión nueva |
| CT-006-41 | FR-033; SC-017 | API .NET sintética E-API | Usuarios sintéticos | «dame los usuarios» lista usuarios de catálogo y no sólo roles/usuarios de aplicación inferida; filtros nulos. | Tipo/dirección/filtros, filas y respuesta. | Development / Tester | Development sintético PASS; Tester BLOCKED hasta activar versión nueva |
| CT-006-42 | FR-033; SC-017 | API .NET sintética E-API | Dispositivos sintéticos con campos sensibles excluidos | «dame los dispositivos» resuelve dispositivos sin exponer PK, installation ID, push token ni secretos; filtros nulos. | Intent/filtros, labels seguros y aserciones de no exposición. | Development / Tester | Development sintético PASS; Tester BLOCKED hasta activar versión nueva |
| CT-006-43 | FR-030/033; SC-013/014 | API .NET sintética E-API | Aplicación HINEBA, usuarios asociados | «dame las aplicaciones de HINEBA» y «dame los usuarios de HINEBA» conservan los resolvers/filtros explícitos; no son capturados por el listado genérico. | Relación/dirección/filtros por prompt y filas correctas. | Development / Tester | Development sintético PASS; Tester BLOCKED hasta activar versión nueva |
| CT-006-44 | FR-028/034; SC-012/018 | API .NET sintética E-API | FARO_ADMIN existente en ELFARO, ausente en HINEBA; usuarios asignados sólo a ELFARO | «qué usuarios tienen el rol FARO_ADMIN de HINEBA» conserva rol + aplicación HINEBA y devuelve vacío; no muestra roles por usuario ni resultados de ELFARO. | Intent, filtros de rol/app, resultado vacío y contexto previo irrelevante. | Development / Tester | Development sintético PASS; Tester BLOCKED hasta activar versión nueva; capturas PO |
| CT-006-45 | FR-034; SC-018 | API .NET sintética E-API | Rol y aplicación con asignaciones de usuarios | Consulta por usuarios de un rol en la aplicación que sí contiene la asignación devuelve sólo esas personas; no trae usuarios de aplicaciones homónimas. | Intent, identidad/ámbito de rol, application filter y filas acotadas. | Development / Tester | Development sintético PASS; Tester BLOCKED hasta activar versión nueva |
| CT-006-46 | FR-035; SC-019 | API .NET sintética E-API | Correo sintético con roles en TURNNO, REVANNCHA y ELFARO; correo sin roles | «dame los roles de <correo>», «roles de <correo>» y «dime los roles de <correo>» listan asignaciones agrupadas por app; correo sin asignaciones devuelve vacío. | Intent/sujeto, agrupación y filas por aplicación; sin datos reales. | Development / Tester | Development sintético PASS; Tester BLOCKED hasta activar versión nueva; capturas PO |
| CT-006-47 | FR-028/035; SC-012/019 | API .NET sintética E-API | Usuario con rol en varias apps; una app explícita | Forma de roles por correo con aplicación expresa limita a esa app; solicitud de usuarios por rol sigue la ruta inversa y no se confunde con roles por usuario. | Comparar intent/sujeto/app/dirección de ambas formas y filas. | Development / Tester | Development sintético PASS; Tester BLOCKED hasta activar versión nueva |
| CT-006-48 | FR-034; SC-018 | API .NET sintética E-API | `FARO_ADMIN` en ELFARO; sin asignación en HINEBA; contexto previo ELFARO | «qué usuarios tiene el rol FARO_ADMIN-ELFARO» separa rol+app de la ficha; «qué usuarios tienen el rol FARO_ADMIN de HINEBA» usa app HINEBA explícita y retorna vacío. Ninguna variante cae a roles de usuario ni hereda ELFARO. | Intents, filtro role/app, dirección, resultado y context fixtures. | Development / Tester | Development sintético PASS; Tester BLOCKED hasta activar versión nueva; capturas PO |
## Matriz ejecutiva por bloque

| Bloque | Criterios | Casos | Preparación exigida | Salida |
|---|---|---|---|---|
| B-006-001 | SC-008, ejecutabilidad | CT-006-26 como acuse posterior; insumos de todos | T001–T005, recursos/candidato/fixture/runner/canal | Consumidores preparados, no QA simulada. |
| B-006-002 | SC-002/006 | CT-006-21/22; apoyan 06/14/18/19 | Fuente/contrato/identidad sintética | Proyección y legacy compatibles. |
| B-006-003 | SC-001/002/003 | CT-006-01..07/20 | Metadata/Badge/fixture | Selección/reemplazo sin perder contenido. |
| B-006-004 | SC-003/004/006 | CT-006-08..14/24 | Composer y contadores | Inserción exacta sin envío. |
| B-006-005 | SC-001/005/006 | CT-006-15..20/25 | H6 y navegación/reset | Sólo selecciones temporales. |
| B-006-006 | SC-007 | CT-006-23/24 | Referencias/fuentes/estados exactos | Cotejo DEV y Tester separados. |
| B-006-007 | SC-008/009 | CT-006-26/27 + consolidado 01..25 | Candidato exacto/smoke y acuse propios | QA independiente completa o estados reales/bloqueos. |
| B-006-008 | SC-011/012 | CT-006-28..30, 36, 44..47 | Delta aprobado; candidato actualizado. Fixture/canal autorizado es precondición sólo para consulta real | Selección ROLE por aplicación y filtro usuario/aplicación sin cruces. |
| B-006-009/010 | SC-017..019 | CT-006-37..47 | API sintética por caso y regresiones de consultas específicas | Listados deterministas y consultas de usuarios/roles con ámbito exacto. |

## Prerrequisitos de QA por dependencia

| Dependencia | Candidato/acceso/reset/referencia | Preparador | Comprobación propia Tester | Estado |
|---|---|---|---|---|
| Harness Angular | Candidato T034/manifiesto, Chromium/perfil, fixture F6 y reset; comando quickstart | T003–T005 Development | CT-006-26 y Functional 17 checks independientes | PASS técnico de arranque y smoke; casos formales no cubiertos mantienen su estado |
| Recursos visuales | Badge nativo resuelto por Q-003; faltan capturas/computed y fuentes locales | T002 Development; Coordinator conserva decisiones | Abre referencias/activos originales; no fallback | PARTIAL: candidato/computed y capturas disponibles; falta renderer Inter en aislado y cotejo de todos los estados |
| Contrato backend | Fuente .NET candidata y fixture de filas/identidad sin datos reales | T006–T010 Development | Ejecuta capa API y revisa versión/payloads | BLOCKED: por implementar |
| API DEV | Misma fuente/paquete/imagen; cuenta QA por canal autorizado y fixture/reset proveedor | T005/T025–T027 Development | Coteja versión/acceso y escenario preparado | BLOCKED: falta cuenta/canal y fixture/reset proveedor para consulta autenticada |

## Estado y evidencias

Los 27 casos del alcance previo, CT-006-28..30 T035 y CT-006-31..36 T036/T037 están aprobados. Los resultados previos de CT-31/34 se conservan, pero ambos se reabrieron por nuevas capturas PO; no sustituyen los retests de dirección de relación ni USER seleccionable. CT-006-26 del candidato anterior es histórico. Los CT funcionales mantienen evidencia individual en QA_COVERAGE.
es acuse de preparación, no resultado funcional. Ningún resultado Development
se registra como ejecución Tester. Retest conserva fallo anterior y se limita
al caso/impacto; no se repite suite entera sin justificación.

El cierre normal exige PASS de los 34 casos funcionales/contrato/integración
para el alcance aprobado (27 del alcance previo más CT-006-28..34),
además de CT-006-26 de preparación acreditado para el candidato vigente. Ningún caso obligatorio se
elimina/difiere sin aprobación expresa PO. Login Google real no es criterio
nuevo de esta SPEC ni dependencia del comando diario aislado.

## Revalidación posterior a Tasks — SDD-006-002

**Fecha/zona:** 2026-12-02 · America/Mexico_City. Matriz revisada antes de
Analyze: CT-006-01..27 conservan IDs y condición obligatoria; CT-006-20 precisa
la validación de contrato revisada en Plan/T007/T011/T014. Se mantienen datos,
capas, roles, versiones por fijar, reset, evidencia y responsables explícitos.
Casos ejecutados en esta etapa documental: 0. Los bloqueos de preparación
persisten; revisar la matriz no equivale a ejecutarla ni a acuse Tester.


## Retest de preparación autónoma del candidato exacto — TEST-006-007

2026-12-02T18:31-06:00 · `spec006-angular-20261202-182207`, SHA-256 de
manifiesto `F88E3E4604AA77F6C48F4AE75F4593373A6ACD909BE49D105DC5E7A10C620703`.
Tester ejecutó Preflight 3/3 PASS y All 17/17 PASS en Edge 158.0.4370.45,
servidor loopback, perfil limpio, roles/reset sintéticos y sin Google Fonts ni
sesión PO. Evidencias en `handoffs/006-portapapeles-visual-chat/evidence/`
`retest-Preflight-20261202-183014/` y `retest-All-20261202-183050/`.
CT-006-26 queda PASS sólo como preparación/acceso/arranque; no promociona otros
CT. Visual observado parcialmente: CSS declara Inter, renderer real Arial;
CT-006-23 PARTIAL. CT-006-27 sigue BLOCKED para API autenticada.





### Estado de prueba del delta T035 — 2026-12-02

El delta fue aprobado por `PO-006-SDD-003`. Development completó pruebas sintéticas locales: SPEC006 API 15/15, regresión SPEC005 43/43 y Angular 14/14. T035 está desplegado en DEV bajo tar SHA-256 `2AB53D2DEF08F35D891BC1BA8670E2A3BE709BFE297D78802EC65CFB44B2E990`. Tester revalidó el arranque propio 3/3 y regresión funcional 17/17 en el candidato Angular exacto, además Swagger HTTP 200; esas pruebas usan harness/mocks y no ejecutan el nuevo flujo API. CT-006-28 y CT-006-30 están BLOCKED para QA por fixture sin rol/aplicación T035; CT-006-29 BLOCKED por falta de identidad/canal/fixture QA. `READY_FOR_QA=NO` para integración T035.


### Estado de QA T035 tras acuse de arranque — 2026-12-02

TEST-006-010 pasó CT-006-26 (Preflight Tester 3/3) en el candidato Angular exacto spec006-angular-20261202-202523, manifest SHA-256 1BB168A7830F7B813CA54E8442C91D577697F8700EF0435C0C1A89551222CA45. Coordinator declara READY_FOR_QA=YES e IN_QA=YES para la QA focalizada CT-28/30. CT-29 sigue BLOCKED por falta de identidad/canal y fixture/reset QA autenticados. No es QA_PASSED ni cierre.

## Resultado Tester T037 — TEST-006-013

Manifest T037 exacto: `evidence/suite-All-20261202-214504/candidate.json`, SHA-256 `FAB701824E269CF384F75E194C6DE04A482C20899707E656CAAA4AF968091AD3`. Tester ejecutó Preflight 3/3 y All 22/22 PASS de forma independiente; ver `handoffs/006-portapapeles-visual-chat/TEST_REPORT.md` y evidencias `retest-Preflight-20261202-214827/`, `retest-All-20261202-214928/`. CT-31/34/35/36 pasan en componentes sintéticos respectivos; integración real de CT-29 permanece BLOCKED. No `QA_PASSED` ni cierre.
| CT-006-49 | FR-036/SC-020; Q-016 | API .NET + LocalDB sintética | Relación vigente, filtro explícito, cuenta/conversación de operador aislados | “Todas” ejecuta la relación contextual y conserva sus filtros/autorización; no amplía el alcance ni llama al clasificador. | Intent, filtros, resultados exactos, llamada al clasificador, autorización. | Development / Tester | Development + Tester PASS A sintética; C BLOCKED |
| CT-006-50 | FR-036/SC-020; Q-016 | API .NET + LocalDB sintética | Contexto expirado con historial; conversación nueva sin contexto | Follow-up tras expiración pide nueva selección y no cae a catálogo global; “Todas” sin contexto pide especificar relación. No retorna resultados previos. | Texto, intent, filas, llamadas al clasificador, vigencia y aislamiento. | Development / Tester | Development + Tester PASS A sintética; C BLOCKED |

| B-006-011 | FR-036/SC-020 | CT-006-49/50 | Relación vigente/expirada y operador/conversación sintéticos | Conserva filtros/autorización cuando corresponde; contexto ausente o vencido nunca produce listado global heredado. |


### Prevalencia Q-018 para CT-51/52

La misma identidad QA se usa con los roles que ya tiene; no se exige quitar `FARO_ADMIN` ni denegar otras pantallas de Faro en DEV. No se realizan cambios de roles. Tester verifica inicio de sesión sólo en la URL del candidato DEV, sin invocar producción. CT-53 usa la base DEV compartida; las filas sintéticas se insertan aditivamente y el reset es por IDs deterministas, sin alterar registros previos.

| CT-006-51 | FR-037/SC-021; Q-017/Q-018 | Angular limpio + API DEV candidata T042; entrada Secrets QA | Iniciar sesión y enviar consulta sintética cuando T045 confirme fixture reiniciable en `MarVirtualDb_Dev` | Sesión con identidad QA existente en ELFARO DEV; se conservan roles. No se usa correo de captura ni se altera Google Login. | URL/candidato, status, app, respuesta sintética saneada | Tester | PARTIAL: login/ruta PASS en TEST-006-024; consulta→reset→repetición pendiente de T045 |
| CT-006-52 | FR-038/SC-021; Q-018 | Misma cuenta QA y ambiente DEV | Verificar el destino del login/candidato y que la sesión se usa sólo contra DEV | Se prueba con los roles actuales en DEV; no se modifica el rol ni se opera contra producción. | URL/ambiente y respuesta de preflight sin token | Tester | PASS acotado: ruta DEV autorizada; TEST-006-024 |
| CT-006-53 | FR-039/SC-022 | API T044 conectada a `MarVirtualDb_Dev`; comando fixture `Load/Reset/Verify` | Consulta sintética desde Angular → resetear → verificar → repetir la misma consulta | Ambas respuestas sintéticas coinciden exactamente; el reset limita cambios a las filas manifiestas y metadatos confirman DB/principal compartidos esperados. No se cambia ninguna fila preexistente. | comando, DB/principal, hashes de respuesta, conteo sintético, status, Reset/Verify y logout | Development + Tester | PASS repetibilidad integrada T044: `TEST-006-027`; evidencia `evidence/TESTER-ChatQA-reset-smoke-20261203.json` |
| CT-006-54 | FR-003/004/006/008/010; SC-002/004/010 | Angular `localhost:4200` → API T044 DEV → `MarVirtualDb_Dev`; usuario QA y fixture `SPEC006CHAT68QA` | Reiniciar/verificar fixture; rol sintético equivalente a `FARO_ADMIN` enlazado a pantalla sintética en `ELFARO`. Ejecutar ambas variantes: «a qué pantallas tiene acceso con el rol FARO_ADMIN-ELFARO» y «El rol FARO_ADMIN-ELFARO a qué pantallas tiene acceso?» | Cada consulta resuelve `SCREEN_ROLE` con filtro `ELFARO` y devuelve la pantalla sintética asociada. Desde el resultado estructurado de rol, primer clic guarda `ROLE` en caja como `FARO_ADMIN-ELFARO`; segundo clic en la ficha inserta en el cursor conservando prefijo/sufijo; cero requests hasta Enviar explícito. | Status/intent/filtro, resultado sintético seleccionable, ID estructurado opaco, etiqueta de caja, borrador antes/después, contador de requests, Reset/Verify, sesión QA sin secretos | Development / Tester | PASS integrado focalizado T044: `TEST-006-026`, evidencia `evidence/TESTER-Chat68-DEV-T044-final11-20261203.json`; Chat68 completa conserva revisión de expected result |

### Chat68 en base DEV compartida — reglas de fixture y evidencia (decisión PO 2026-12-03)

- Destino único: Angular `localhost:4200` → proxy DEV `127.0.0.1:15009` → API T042 → `MarVirtualDb_Dev` (`marvirtual_dev`). No crear base, instancia, schema, tablas ni login paralelos.
- El fixture agrega entidades y relaciones `SPEC006CHAT68QA` con IDs/claves únicos, usando las aplicaciones existentes `ELFARO`, `HINEBA`, `REVANNCHA`, `TURNNO` sin modificarlas. La empresa HINEBA en `GeneralCompanies` es la fila cuyo nombre contiene HINEBA (código observado `MarV01`); sólo se agregan relaciones desde esa compañía a las aplicaciones de fixture sintéticas.
- En casos con nombre/correo de personas, conservar la forma lingüística de la pregunta pero reemplazar el sujeto por alias sintéticos `qa.chat68.*@example.test` o `Carlos Delgado SPEC006CHAT68QA`. No consultar cuentas reales por correo para representar fixture sintético.
- Las consultas amplias no modifican filas preexistentes. Si la respuesta puede incluir otras filas DEV, Tester comprueba sólo que las referencias sintéticas esperadas estén presentes y documenta status/recuento; no guarda ni copia sus valores en el reporte o evidencia.
- `Load`/`Reset`/`Verify` se ejecuta desde PowerShell local con SSMS cerrado, ruta y usuario SQL confirmados. Tester puede ejecutar el comando; no recibe credenciales por chat ni agrega secretos a evidencias.

### Precedencia de ejecución — SSMS abierto (instrucción PO 2026-12-03)

El PO confirmó que no es requisito cerrar SSMS para continuar estas pruebas. Esta instrucción sustituye la condición histórica «SSMS cerrado» de CT-53 y de la nota de fixture. Tester usa el comando independiente `Load/Reset/Verify`, autentica desde el almacén local autorizado y conserva evidencia saneada. Si la operación falla, registra el error real del comando como bloqueo de esa ejecución; SSMS abierto por sí solo no es causa de bloqueo.


## CT-006-55 — fallback Foundry para interpretación no reconocida (Q-019)

| Caso | Preparación/ejecución | Resultado esperado | Evidencia |
|---|---|---|---|
| Determinista conocido | Enviar pregunta exacta de catálogo/roles con correo sintético existente; observar clasificador | Mismo intent, filtros, datos y presentación previos; Foundry no llamado | request/response saneados, spy de llamadas y regresión |
| Error lingüístico con sujeto exacto | Enviar «qué roles tiene el usasario <correo sintético>?» por Angular→API→Foundry real | Foundry interpreta rol por usuario, copia el correo literal; Mantarraya valida y consulta; sólo resultados del correo fixture | conversación Angular, traza API saneada, referencia a query/fixture |
| Intención ambigua o inválida | Responder salida no clasificada, filtros no sustentados o JSON inválido | No se ejecuta SP; aclaración natural segura, sin falso “sin registros” | mock contract unitario y contador repositorio=0; integración si el modelo produce caso |
| Consulta válida con cero filas | Intención completa autorizada con fixture sin relaciones | Se conserva el mensaje de vacío actual; diferencia visible frente a aclaración de interpretación | respuesta y fixture verificado |
| Minimización del payload | Inspeccionar request Foundry en pruebas HTTP stub | Contiene pregunta actual e instrucción estática; excluye historial, filas, respuestas anteriores y secretos | body saneado/assertions |

La integración de typo se considera PASS sólo contra Angular y API candidata en DEV con Foundry real, identidad QA existente y fixture sintético reiniciable. Un stub verifica contrato y regresiones, no sustituye esta capa. Rutas exactas ya probadas deben conservar su comportamiento.

### Ampliación CT-006-55 — interpretación y reconsulta Q-019

| Subcaso | Resultado esperado |
|---|---|
| Determinista con coincidencias | Respuesta original sin cambios y Foundry sin invocar. |
| Determinista válida sin filas | Una llamada a Foundry con la pregunta original; intención revalidada y misma relación consultada una única vez más. |
| Reconsulta devuelve filas | Se muestran únicamente filas autorizadas del SP existente con los filtros exactos, incluidos correo/código original. |
| Reconsulta devuelve cero filas | Se presenta `noMatchText` natural de Foundry sólo después de confirmar cero en SQL; sin inventar datos/permisos. |
| Intención no resuelta/inválida | `clarificationText` natural segura o aclaración controlada; no hay SQL adicional. |
| Pregunta inicialmente no reconocida | Una llamada Foundry, una consulta con intención validada; sin segunda clasificación. |
| Límite por turno | Máximo un llamado a Foundry y máximo dos consultas SQL. No se envían filas, historial ni secretos. |

La integración de Q-019 se considera PASS sólo contra Angular y API candidata DEV con Foundry real y fixture sintético reiniciable. Las pruebas con HTTP stub verifican el contrato, orden, límites y regresiones, pero no sustituyen esta integración.

### CT-006-56 — conservar filtros del contexto estructurado al reinterpretar seguimientos

| Subcaso | Resultado esperado |
|---|---|
| Pregunta contextual inicial | Guardar sólo la relación/dirección y el sujeto/filtros explícitos como contexto estructurado de sesión; el resultado vacío no borra esos filtros. |
| Seguimiento corto tras cero filas | Foundry recibe la pregunta actual y sólo los filtros estructurados mínimos; no recibe mensajes/respuestas anteriores. Mantarraya conserva exactamente el sujeto y vuelve al mismo catálogo. |
| Filtro ausente o conflicto Foundry | No ampliar la consulta a listado general ni consultar otra relación; producir aclaración segura. |
| Validación integrada | Con fixture sintético sin dispositivos para el sujeto, «¿Qué dispositivos tiene registrados <alias>?» seguido de «Dispositivos» no devuelve dispositivos generales ni identidades fuera del filtro. Reset/Verify antes y después. |

Evidencia por subcaso: intento Foundry saneado sin texto de respuestas, relación/dirección/filtros, contador de llamadas, respuesta estructurada y fixture. Tester ejecuta en Angular→API DEV→Foundry real.

## CT-006-57 — Adoptar agente versionado `faro-control-accesos` v4 (Q-020)

**Ajuste técnico por smoke r2:** medir `X-Faro-Agent-Calls` en la respuesta del chat autenticado, independiente del nombre de Environment del proceso. Solo se cuenta cuando el chat inicializa su header; fuera del chat o sin HttpContext no se agrega. Esto sustituye el requisito técnico previo de presencia/ausencia basado en IsDevelopment; no cambia la autorización ni el único destino DEV. No se publica UI ni se despliega a producción. Timeout predeterminado token+HTTP pasa a 60 s, como T052, con fallo controlado y sin reintento. Los tests verifican aislamiento del header al contexto del chat y contador 0/1; el header sigue sin acreditar número de SP o versión servida internamente.

**Instrumentación DEV:** el backend emite `X-Faro-Agent-Calls=0|1` solo en Development, contando la petición HTTP real al agente inmediatamente antes de enviarla. Tester captura el header en respuestas del proxy Angular para cotejar las ramas 0/1. No contiene preguntas/datos/secretos y no se renderiza. Las pruebas locales verifican ausencia del header en otros ambientes, y cubren repositorio/SP/negación; el header por sí solo no demuestra conteo de SP ni versión interna servida. El header v4 de solicitud se comprueba en el contrato de transporte y el endpoint/version mediante T052; no afirmar que se obtuvo telemetría interna Azure si no se obtuvo.

| Caso | Capa / preparación | Resultado esperado | Evidencia requerida |
|---|---|---|---|
| Preflight de proveedor | Antes del cambio, dentro del contenedor Mantarraya DEV; petición sintética al Responses project endpoint con Entra app identity ya autorizada y header `x-agent-version-override: 4` en el endpoint directo; sin consulta SQL | HTTP exitoso; respuesta valida el contrato esperado; versión/agent exactos; no key del modelo, no cambio de Foundry | Status, identidad descrita sin secretos, versión y hash/marcador saneado en `DEV-Q020-agent-preflight-20261203.md` |
| Catálogo directo | API tests con fixture y contador de llamadas al transporte Foundry | Intent válida preserva contrato/SP/salida; cero llamadas Foundry, también cuando el SP devuelve cero filas | Intent, conteo Foundry=0, resultado de repositorio y regresión determinista |
| Reforma útil | Angular→API candidata DEV→Responses real del agente v4; sujeto/catálogos sintéticos reiniciables | Una sola invocación; `accion=reintentar`; catálogo actual acepta la reformulación; API reautoriza y ejecuta SP permitido; datos iguales al fixture | SHA/tag desplegado, conteo de llamada=1, intent validado, marcadores de filas sintéticas, Reset/Verify |
| Aclaración / fuera de alcance | API tests controlados; además intento real desde Angular si la v4 lo devuelve con pregunta sintética | Mensaje válido del agente visible, cero SP; no se inventan acceso/permisos | Respuesta saneada/hash, acción, contador Foundry=1 y SP=0 |
| Reformulación sin catálogo | API tests + Angular/DEV si se logra salida real del agente | Mensaje válido del agente visible en Faro; un solo SP attempt de clasificación de catálogo sin acceso a datos; no segundo agente | Acción, intent NONE, repositorio/SP=0, contador Foundry=1 |
| Error, timeout o JSON inválido | Pruebas API con transporte/JSON controlados y candidato local | Aviso controlado, no error crudo; Foundry=1 máximo; SP=0; sin fallback al `faro-chat` directo | Status/mensaje controlado, contador de transporte y repositorio, logs saneados |
| Seguridad de operador | API/LocalDB sintética con principal no autorizado y propuesta `reintentar` catalogable | Mantarraya deniega antes de leer datos/SP; la salida del agente no concede permiso | Principal sintético, autorización denegada, consulta SQL/SP=0, respuesta sin datos |

**Ajuste vigente de T056 — PO-006-Q020-003 (2026-12-05):** toda fila T056 de este plan que cite `faro-control-accesos` v4 o pin 4 conserva su valor histórico de T052/precedente y queda supersedida para el candidato de T056. El agente se ejecuta como v5 del mismo agente y la API de Mantarraya DEV fija `x-agent-version-override: 5`; no se cambia endpoint compartido ni selector, `faro-chat`, permisos, SQL/SP, datos, UI/login o producción. Los resultados deben registrar versión pedida, una llamada, una reformulación/reintento máximo y filtros preservados; no-match y fallos se prueban según sus gates, sin mocks como sustituto de integración.
| Minimización y fijación | Inspección del payload de transporte stub y configuración sin revelar valores | Sólo pregunta y contexto estructurado mínimo autorizado; excluye historial, filas, IDs internos y secretos. Agent name en ruta/version explícita por header v4; sin `latest` ni deployment directo del modelo | Assertions del body con valores sintéticos, version/agent y ausencia de campos prohibidos |

**Puerta y bloqueo históricos, supersedidos por T052 PASS:** T052 es prerrequisito anterior a cualquier modificación del flujo. A la fecha del Analyze, la sesión no pudo autenticarse por la llave restringida al host `192.168.3.182` (`SSH exit 255 / Permission denied`) y el wrapper expone sólo `status`, `pull`, `stage`, `deploy`; no permite ejecutar el diagnóstico dentro del contenedor. Custodio de Mantarraya DEV debe restaurar la llave autorizada y habilitar un comando limitado para la única prueba sintética en contenedor. Si la app identity recibe 403, custodio Entra/Foundry debe verificar/asignar `Foundry Agent Consumer` al scope del agente, que incluye `Microsoft.CognitiveServices/accounts/AIServices/endpoints/interact/action`; no asignar privilegios de creación/administración ni modificar agentes/deployments.

**Dictamen:** los stubs/API cubren determinismo, contrato, error/fallo cerrado y autorización; sólo el preflight T052 y Tester pueden acreditar al agente real v4 dentro del contenedor/API DEV. No llamar a Playground ni a un endpoint de modelo como sustituto. El caso real que no pueda provocarse con la versión v4 inmutable queda `BLOCKED`, no `PASS`.

**Supersesión de Q-019 por Q-020:** la fila previa “Determinista válida sin filas → Foundry” ya no aplica. Una intención determinista válida no llama al agente aunque su SP arroje cero filas; sólo un intent original no catalogable habilita la llamada única al agente.

### Actualización de ejecución CT-006-57 — T052 PASS, 2026-12-03

T052 cumplida con salida real aportada por el PO desde contenedor: EnvironmentCredential, HTTP 200, acción aclarar, JSON válido; evidencia `handoffs/006-portapapeles-visual-chat/evidence/T052-Mac-PASS-20261203-174540.json`. Se fijó v4 mediante `x-agent-version-override: 4` en el endpoint directo; esta precisión sustituye en las filas anteriores la ruta compartida/body agent_reference. No se comprobó por esa llamada la rama reintentar/SP ni QA desde Angular. Las filas funcionales quedan pendientes de T053–T056. La invocación retornó aclarar y no habilita un PASS ficticio de reformulación.

## Q-023 — matriz de cruces completos y límites (T067–T073)

**Candidato:** SHA inmutable de T072 en `mantarraya-dev`. **Angular:** `localhost:4200` → `/api` proxy a ese candidato DEV; perfil Edge aislado y credencial QA existente sin divulgarla. **Datos:** sólo fixture sintético `SPEC006CHAT68QA`, `Load/Reset/Verify` por script aprobado; no cargar datos reales. Si no hay fixture sintético completo, el caso queda BLOCKED hasta T068 y nunca se sustituye por mock en QA final.

| Grupo | Sentidos que se ejecutan desde `q023-relation-matrix.md` | Oráculo de resultado |
|---|---|---|
| Relación directa / lista | Q023-01..13 y Q023-24; cubre ambos sentidos de C↔A, A↔S, A↔R, A↔U, S↔R, R↔U, U→D y el rechazo D→U sin ID aprobado | Tipo de salida, relación/dirección y filas sintéticas exactas; usuarios habilitados no implican roles |
| Compañía transitiva | Q023-14..17: pantalla↔compañía y roles↔compañía | Fuente `GeneralCompanies/CompanyApplications`; agrupación `AppName`; cero afirmaciones de acceso de usuario; rol sin `UserRoles` presente |
| Pantalla efectiva | Q023-18..19: usuario↔pantallas visibles | Ambas respuestas equivalen al mismo join efectivo actual; mismo filtro de app obligatorio; excluir user que sólo tiene un role assignment pero no cumple elegibilidad |
| Compañía-usuario límite | Q023-20..21 | Copy exacto de no pertenencia en ambos sentidos. U→C ofrece apps habilitadas sin inferir company. No REFA/CompanyId. En pruebas adicionales Q023-FUP-01/02, aceptar la alternativa y verificar usuarios agrupados por app o las apps del usuario, con disclaimer apropiado. |
| Límites dispositivo | Q023-22..30 | Messages exactos por par y reversa; device→user no acepta AppVersion como ID; sin SP/ID/InstallationId/PushToken ni estatus “conectado” |

### Diseño de ejecución obligatorio

- Tester primero verifica candidate SHA y setup Angular propio; ejecutar login/consulta API/logout contra DEV real. Swagger o LocalDB no sustituyen la integración.
- Para cada una de las 30 direcciones/sentidos hay al menos dos formulaciones equivalentes del lexicón (una variante de verbo/alias); mismo resultado/copy, target, origen, dirección y filtros. Acento/mayúsculas opcionales y valor literal del nombre/código/correo se preservan.
- En cada sentido soportado comprobar filtro y esperado usando sólo filas sintéticas. Aserciones específicas: Application↔Role devuelve roles sin asignación; Application↔User devuelve habilitación aunque el usuario no tenga roles; Role↔User no mezcla aplicaciones; Company→Users etiqueta agrupación por app sin pertenencia; Screen↔User aplica eligibility/RoleScreens/Screen.ApplicationId en ambos sentidos.
- «Usuarios que pertenecen a la compañía X» primero recibe la explicación de falta de relación y ofrece la alternativa. Sólo el follow-up afirmativo o la petición explícita de «usuarios habilitados en las aplicaciones» ejecuta Q023-FUP-01, con grupos separados por app y la advertencia de no-pertenencia.
- Homónimos: rol igual en dos aplicaciones debe pedir sólo app; pantalla ambigua debe pedir app. Tras respuesta aclaratoria, sólo el ancla/filtro seleccionado ejecuta la relación correcta.
- Precedencia: filtro explicit app/company/role/user/screen vence contexto; lista global explícita permanece global; follow-up aprobado conserva relación y filtro; badge no se transmite como filtro.
- Rechazos: las 10 formulaciones de 5 pares no soportados (dos direcciones por par) enseñan la explicación correspondiente y no ejecutan SP; dispositivo por AppVersion no revela user. Membership company/user no usa columna/tabla prohibida.
- Registrar por cada caso `caseId`, HTTP/intent, operation/direction, filtros normalizados saneados, marcador sintético/hashes visibles, Foundry count, SP/no-SQL, expected y PASS/FAIL/PARTIAL/BLOCKED. No registrar filas no sintéticas, correos reales, IDs internos, token/secretos o contenido personal.
- Confirmar Foundry=0 en todas las 30 direcciones, incluyendo clarification/unsupported/no match. API local spies pueden apoyar, pero QA usa response header del API DEV o evidencia server-side saneada; count no representa SP count.
- Después de T071, la matriz completa corre **otra vez** contra el candidato post-cleanup. No se acepta evidencia pre-cleanup como retest post-cleanup. Completar `Verify` después de suite; `Reset/Verify` sólo dentro del script aprobado y manteniendo SSMS como lo permite la instrucción vigente.

### Cobertura mínima por bloque

| Criterio | Mínimo | Responsable | Estado inicial |
|---|---:|---|---|
| 30 sentidos cubiertos con operación o limitación | 30 | Development tests + Tester Angular | No ejecutado |
| Alternativa explícita compañía→usuarios habilitados | 1 follow-up (2 formulaciones) | Development + Tester | No ejecutado |
| Formas equivalentes por sentido | 60 | Parser/API + Tester Angular | No ejecutado |
| Casos sintéticos especiales (rol sin usuarios, usuario habilitado sin pertenencia, rol homónimo, pantalla homónima, visibilidad efectiva negada por elegibilidad) | 5 | Development + Tester | Fixtures a confirmar T067 |
| Rechazos exactos / no SQL / Foundry | 11 sentidos de límite + 30 `X-Faro-Agent-Calls=0` | Development + Tester | No ejecutado |
| Regresiones pre/post cleanup | Suites SPEC006/005/004 + matrix | Development / Tester independiente | No ejecutado |
| Evidencia post-cleanup | SHA, smoke, matrix, final Verify | Tester | No ejecutado |

## Decisiones PO de alcance para la fase vigente — 2026-12-07

- **Chat68 caso52:** el PO acepta cerrar el defecto visible por respuesta manual coincidente con Q023-24. Se conserva como evidencia `PO_MANUAL`; el dictamen QA permanece `PARTIAL`, sin PASS independiente de Tester ni correlación request↔SHA. Esto no cierra SPEC006.
- **Chat68 caso60:** el PO retira de esta fase el seguimiento «Dispositivos» sobre un registro seleccionado. Estado de seguimiento: `FUERA DE ALCANCE POR DECISIÓN DEL PO — no ejecutado, no PASS, no bloqueante para el cierre de esta fase`. No se ejecuta ni agenda retest. La decisión no elimina SC-024/T051 del producto o de futuras fases; requiere nuevo alcance PO para reintroducirlo.
- El caso60 no se cuenta como criterio pendiente para cerrar esta fase, pero tampoco como prueba aprobada. `QA_PASSED=NO` y `READY_TO_CLOSE=NO` siguen dependiendo de los demás gates vigentes.
## Aclaración de alcance — Chat68 casos66–68 (PO-006-CHAT68-066-067-001)

| Caso | Capa/datos | Entrada sintética | Resultado esperado | Evidencia obligatoria |
|---|---|---|---|---|
| 66 | Resolver/API local; usuario de fixture sintético | «¿Qué accesos tiene <SPEC006CHAT68QA_USER>?» | `clarify` con pregunta concreta para elegir entre tipos de acceso; cero llamadas a la exploración de resultados del catálogo (`ListEntitiesAsync`/`ExploreAsync`) y cero Foundry; autorización y persistencia normal de aclaración pueden seguir. No devolver filas. | Intent/clarification y evidencia de corte previo a la exploración del catálogo/Foundry. |
| 67 | Resolver/API local; mismo usuario sintético | «¿Qué accesos tiene el usuario <SPEC006CHAT68QA_USER> en HINEBA?» | `clarify`; conserva `ApplicationQuery=HINEBA` en contexto pendiente; cero llamadas a la exploración de resultados del catálogo (`ListEntitiesAsync`/`ExploreAsync`) y cero Foundry; autorización y persistencia normal de aclaración pueden seguir. No listar otras apps ni devolver filas. | Intent/context/filter y evidencia de corte previo a la exploración del catálogo/Foundry. |
| Membership explícita | Resolver/API local; membresías sintéticas ya aprobadas | «¿Qué usuarios están habilitados en HINEBA?» | `APPLICATION_USER/LEFT_TO_RIGHT`, filtro HINEBA y respuesta sintética esperada; Foundry=0. Esta consulta explícita no se intercepta por la aclaración genérica. | Intent, dirección, filtro, set sintético y llamadas Foundry. |
| 68 — guard de no-visibilidad | Resolver local; no consultar filas | Forma equivalente «¿Por qué <SPEC006CHAT68QA_USER> no ve Inventario?» | `out_of_scope`; cero llamadas al repositorio/SQL y cero Foundry. | Intent y contadores; evidencia de retiro de COORD-246 conservada. |

Development prueba solo con subject sintético y harness/local. No ejecuta la pregunta con Ana ni consulta la base compartida. Resultado local no es QA Tester ni autoriza despliegue.
## T077 — preguntas ambiguas de acceso (Chat68 66–67)

- **66:** la pregunta ambigua debe generar una aclaración concreta antes de explorar resultados de catálogo. No ejecutar `ListEntitiesAsync`/`ExploreAsync` ni Foundry para resolverla. La autenticación y persistencia normal de la aclaración pueden seguir ocurriendo.
- **67:** mismo criterio y retener exactamente el filtro HINEBA en el estado de aclaración; no explorar resultados de catálogo ni invocar Foundry.
- **Membresía explícita:** una pregunta inequívoca de usuarios habilitados en HINEBA debe conservar `APPLICATION_USER/LEFT_TO_RIGHT`, filtro HINEBA y continuar a una respuesta con conjunto sintético esperado. PASS requiere evidencia de la operación/respuesta, no solo del intent del parser.
- **68:** `out_of_scope`; no restaurar diagnóstico de visibilidad.
- La evidencia T077 actual es de resolver/formatter más revisión del orden del controller. No acredita conteos runtime del handler ni respuesta de membresía end-to-end. Para ese gate se requiere un harness HTTP/handler aislado aprobado; no conectar a SQL compartido.



## T078 — búsqueda de usuarios (L3)

| Escenario | Dato | Comportamiento esperado | Verificación |
|---|---|---|---|
| Directa: «Busca al usuario», «Tráeme el usuario de», «Traime el usuario» | Mismo nombre sintético; también frase plural sin término | Singular con término entra al mismo filtro de búsqueda; plural sin término conserva comportamiento | Intent/filtros/resultado, HTTP, Foundry=0; control del plural |
| Búsqueda por nombre visible | Usuario sintético coincidente solo en Name | Una coincidencia se muestra, no se pregunta campo | Query result/ID sintético/status; Foundry=0 |
| Búsqueda por username | Usuario coincidente solo en UserName | Una coincidencia se muestra | Igual, con dato sintético |
| Mismo usuario en ambos campos | Una identidad estable, Name y UserName coinciden en el término | Una sola persona/result set | Count=1 por ID, Foundry=0 |
| Ambigüedad real | Dos IDs sintéticos distintos coinciden | Pedir solo el dato mínimo que los distingue | Sin lista global ni campos artificiales |
| No-match vs error | Sin candidato sintético / fallo técnico inducido | Mensaje de no-match solo tras consulta exitosa; error técnico no se convierte en cero | Resultado HTTP/error separado de rows=0 |
| Typos `ussuario` y `ususario` | Mismo término y filtro sintético en cada variante | Confirmar `faro-control-accesos` v5; reformulación cambia solo token typo y conserva término/filtros; máximo 1 retry de catálogo | Versión/request count, preservación de filtro/término, Foundry count, retry count y resultado |
| Completo/apellido/filtro/global control | Identidad sintética aprobada y filtro explícito | Nombre completo y apellido encuentran; filtro permanece; global limitado a fixture sintético | Exact set sintético, estado/filtro, Foundry |
| Respuesta visible | Todos los anteriores | Nunca acabar con «Consulta interpretada para validación en el catálogo»; mostrar resultado, aclaración o error real | DOM Angular en retest Tester contra SHA identificada |

No capturar PII; no leer listados reales ni ejecutar consultas globales con usuarios reales. El flujo retirado Chat68-68 permanece `out_of_scope`.

## T079 — cobertura común de sinónimos Q-021/Q-022 en seis cajas (L3)

Este bloque completa cobertura ya pedida en Q-021/Q-022; no crea entidades, operaciones ni permisos nuevos. Development genera casos a partir del vocabulario aprobado y de `q023-relation-matrix.md`; Tester registra cada fila ejecutada o bloqueada. Las formulaciones se aplican solo cuando preservan el significado de la consulta canónica.

| Dimensión | Cobertura obligatoria | Aserción por fila |
|---|---|---|
| Cajas | Compañías, Aplicaciones, Pantallas, Roles, Usuarios y Dispositivos | `entityBox` observado coincide con caja esperada; término/filtro explícito preservado y nunca globalizado. |
| Formas comunes | Busca; búscame/buscame; encuentra; localiza; tráeme/traime; dame; dime; pásame; muéstrame; enséñame; lístame; enumérame; quiero ver; qué…tenemos; cuáles son; con qué…contamos; lista de; catálogo de; disponibles; plural de entidad para listado | Frase exacta, caja, intención/operación, control, filtro esperado/observado, resultado esperado/observado, Foundry y dictamen. Mayúsculas, acentos y puntuación; alias como palabras completas. `NO APLICA` lleva razón semántica explícita. |
| Tipos de consulta | Listado global, listado filtrado, búsqueda directa con término y cada dirección admitida en Q-023 | Comparar con la frase canónica equivalente: entidad, ancla tipada, dirección, término/ID opaco y filtros no cambian. Término explícito nunca se convierte en listado global. |
| TURNNO exacto | Conversación nueva por frase: «¿Qué pantallas tiene TURNNO?», «traime las pantallas de TURNNO», «dime las pantallas de TURNNO» | `APPLICATION_SCREEN/LEFT_TO_RIGHT`, filtro TURNNO y Foundry=0 en las tres. Comparar con catálogo independiente. Si no hay pantallas activas autorizadas, mismo vacío solo si la consulta se ejecutó correctamente. Control positivo: aplicación sintética con pantallas debe devolverlas; tres vacíos sin validar ruta/filtro no pasan. |
| Búsqueda de usuarios | `Name` o `UserName` dentro del alcance autorizado; misma identidad coincidente en ambos campos cuenta una vez; incluir nombre completo y apellido | Directa reconocida: Foundry=0. Aclaración solo para varias personas distintas, solicitando dato mínimo; cero solo tras query exitosa. Error técnico nunca se adjudica como cero. Control global limitado a datos sintéticos. |
| Erratas | «ussuario» y «ususario» con término/filtro, no como aliases fijos | Si interviene agente v5, preservar término/filtros/contrato JSON; máximo una llamada y un retry de catálogo; mostrar resultado real/aclaración/error, nunca placeholder final. |
| Evidencia | Misma candidata/SHA; Development automatizado y Tester independiente desde Angular | Estado HTTP, Foundry, frase exacta, caja, dirección, control, filtros, esperado/observado y PASS/FAIL/PARTIAL/BLOCKED; totales por caja y pendientes exactos. Aplicables no ejecutadas = BLOCKED. Sin PII, SQL/DML, cambios a permisos/fixture compartido, producción o flujos retirados. |

El oráculo independiente de TURNNO valida fuente/estado del catálogo sin copiar filas reales a evidencia. Development aporta control sintético positivo y prueba determinista; Tester confirma por Angular la candidata idéntica. No se reutiliza PASS de otra SHA.
