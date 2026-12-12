# SPEC 006 — Portapapeles visual del chat

**Fecha/zona:** 2026-12-02 · America/Mexico_City.  
**Estado:** `IN_DEVELOPMENT` reabierto por instrucción expresa PO-006-REOPEN-001 el 2026-12-07, para reconciliar evidencia y completar QA; ver [registro de cierre y reapertura](../../handoffs/006-portapapeles-visual-chat/CLOSURE.md). Alcance congelado, sin Alta de Compañía. `QA_PASSED=NO`; `READY_TO_CLOSE=NO`.  
**Nivel:** L3, por contrato de resultados de acceso/datos sensibles y necesidad de preservar la autorización existente.  
**Rama observada:** `main`; no se creó rama.  
**Solicitud:** seleccionar resultados del chat, conservar un atajo por entidad y reutilizarlo al redactar otra pregunta. La instrucción inicial de esperar a Analyze quedó satisfecha antes de la aprobación posterior de desarrollo `PO-006-DEV-001`.

## Aclaraciones

### Sesión 2026-12-02 · America/Mexico_City

- **Q-001 — Temporalidad.** Pregunta: ¿el chat completo deja de guardar/recuperar historial? Respuesta expresa del PO: «No, lo único que no se tiene que guardar es los botones azules seleccionados. Todo el demas funcionamiento del CHAT se queda como esta». Esta aclaración sustituye la limpieza de mensajes/borrador y conversación nueva indicada en la solicitud inicial: **sólo se limpian las seis selecciones**. Historial, mensajes, borrador, conversación y contexto de Mantarraya mantienen su comportamiento vigente.
- **Q-002 — Identificación visual inicial.** El PO entregó capturas del componente **Badge / Flat / Small / Cyan** de Figma. Se descarta la propuesta `Primary`. Los valores de esa instancia son antecedentes; la instrucción posterior Q-003 fija la variante de plantilla que prevalece para implementación y pruebas. `visual-map.md` conserva ambas fuentes y su precedencia.
- **Q-003 — Prevalencia de la plantilla para el Badge.** Tras localizar la diferencia de recursos, el PO ordenó «usa lo que esta en la plantilla». Para esta pieza prevalece el Badge plano nativo Angular `badge bg-secondary` (Cyan/Secondary `#00D3C7`), con sus tamaños, pesos y padding originales, sin forzar los valores de la instancia Figma. La excepción se limita al Badge de selección. El mapa visual registra las fuentes exactas; las cajas y demás elementos conservan sus referencias aprobadas.
- **Q-004 — Tipografías de la plantilla.** El PO indicó seguir las fuentes de la plantilla para resolver el bloqueo tipográfico. En el componente de relaciones se usa Inter (`Plantilla/angular/src/assets/scss/_variables.scss`, `$font-family-base`) para los selectores que declaraban Wix Madefor Display o Instrument Sans. Sólo cambia la familia en esos selectores; tamaños, pesos, colores, alturas de línea y espaciados permanecen iguales. No implica que la fuente remota se cargue en toda condición de red.
- **Q-005 — Etiqueta de usuario en caja.** Al seleccionar un resultado `USER` presentado como correo seguido por nombre entre paréntesis, la caja y el texto insertado usan sólo el correo. La respuesta original conserva su etiqueta. Se preserva tipo e ID estructurados; no se modifica el perfil del usuario ni el contrato/API.

## Escenarios de usuario y aceptación

### US1 — Seleccionar un resultado sin perder la lista (P1)

Como administrador autorizado, quiero pulsar un resultado y dejarlo en la caja de su entidad, conservando la conversación completa.

**Valor:** permite reutilizar un dato ya encontrado sin volver a escribirlo.  
**Prueba independiente:** responder «Dame las aplicaciones que tenemos» con un catálogo sintético; seleccionar HINEBA y cotejar lista, borrador, seis cajas y contador de solicitudes.

1. Al abrir la pantalla, Compañías, Aplicaciones, Pantallas, Roles, Usuarios y Dispositivos conservan encabezados/diseño y tienen cero selecciones. Consultar o recuperar historial no las llena.
2. Pulsar HINEBA en la respuesta coloca exactamente ese elemento en Aplicaciones. La lista completa sigue visible, el borrador no cambia y no ocurre envío ni consulta.
3. La misma regla funciona para resultados seleccionables de las seis entidades, en cualquier respuesta de la conversación, incluidos mensajes recuperados que tengan metadatos válidos.
4. Un mensaje antiguo o resultado sin tipo e identidad estructurados sigue legible; no se convierte en selección interpretando su texto.
5. Si se selecciona `GONZALOHINEBA@GMAIL.COM (Gonzalo)`, la ficha de Usuarios muestra `GONZALOHINEBA@GMAIL.COM`; el mensaje conserva la etiqueta completa.

### US2 — Insertar una selección en el borrador (P1)

Como administrador, quiero pulsar el botón de una caja para insertar el nombre en mi pregunta y decidir cuándo enviarla.

**Valor:** compone preguntas usando uno o varios resultados sin perder texto.  
**Prueba independiente:** con HINEBA en Aplicaciones, redactar «¿Qué pantallas tiene », insertar HINEBA, editar y enviar explícitamente. Seleccionar ConsultaCatálogo en la respuesta y construir «¿Qué roles dan acceso a ConsultaCatálogo en HINEBA?» usando ambas cajas.

1. El botón inserta el texto de la entidad en la última posición válida del cursor del borrador; conserva exactamente el texto anterior y posterior.
2. Sin posición válida, agrega el texto al final. Si hay un rango marcado, inserta al inicio del rango sin borrar los caracteres marcados.
3. Devuelve el foco al campo y deja el cursor después del texto insertado. El usuario puede seguir editando.
4. Insertar no envía, no carga historial, no consulta API ni Foundry y no modifica contexto/permiso. El envío conserva el mecanismo explícito existente.
5. No añade automáticamente separadores, puntuación ni texto oculto. Si se excedería el límite vigente del borrador, rechaza la inserción completa sin truncar ni borrar y usa el feedback de validación existente.
6. Para la selección de usuario de Q-005, la ficha inserta sólo el correo y conserva el resto del borrador sin enviar.

### US3 — Reemplazar una caja y distinguir homónimos (P1)

Como administrador, quiero mantener un elemento por caja y reconocer exactamente cuál elegí.

**Prueba independiente:** seleccionar HINEBA y después HINEBAAPP; conservar simultáneamente una pantalla y un usuario. Repetir con roles/pantallas homónimos de distintas aplicaciones y registros de dispositivo distinguibles.

1. HINEBAAPP reemplaza únicamente a HINEBA en Aplicaciones; las otras cinco cajas conservan sus elementos.
2. Seleccionar otra vez el mismo resultado no duplica botones ni lo deselecciona.
3. La caja se decide por el tipo y el ID seguro del resultado estructurado, nunca por el texto, el nombre de una caja, su posición visual o un supuesto del cliente.
4. Conserva la distinción visible y el texto reutilizable que entrega Faro. Nombres iguales de identidades distintas no se fusionan.
5. Las selecciones sólo son atajos de redacción. Una pregunta enviada sin insertar un botón es idéntica, haya o no cajas ocupadas.

### US4 — Limpiar sólo las selecciones al terminar la apertura del chat (P1)

Como administrador, quiero que los botones seleccionados existan únicamente mientras permanezco en el chat.

**Prueba independiente:** ocupar las seis cajas, salir a otra ruta y regresar; repetir con recarga y cierre de sesión. Abrir historial y comprobar por separado que continúa funcionando como antes.

1. Salir del chat, recargar o cerrar sesión deja las seis cajas vacías al volver, incluso ante una respuesta tardía de una apertura anterior.
2. Abrir otra conversación del historial dentro del mismo chat no cambia las selecciones por sí solo ni las aplica como filtros.
3. Historial, mensajes y contexto mantienen su funcionamiento actual; no se fuerza una conversación nueva, no se borra historial y no se cambia la retención del chat.
4. No se guarda el estado de selección en servidor, base de datos, almacenamiento del navegador, URL ni portapapeles del sistema operativo.

### US5 — Conservar el diseño y la accesibilidad (P1)

Como usuario del chat, quiero reconocer la pantalla aprobada y operar sus resultados y botones con ratón o teclado.

**Prueba independiente:** comparar estados vacío/ocupado con la referencia aprobada en escritorio y ventana estrecha; verificar foco y activación sin envío.

1. Se conserva [Figma aprobado, nodo 1:40](https://www.figma.com/design/e78LnPVn8lwFAq4PdMtpiZ/MarVirtual?node-id=1-40), con las seis cajas, encabezados, iconos y relaciones.
2. La selección reutiliza el Badge plano nativo `badge bg-secondary` de PreClinic Angular, con apariencia y valores originales por Q-003. La aprobación visual se limita al Badge seleccionado y la interacción solicitada; no autoriza rediseñar el resto.
3. Resultados seleccionables conservan su contenido, colores efectivos de texto y tipografía aprobados; cuentan con nombre accesible y activación de teclado. Un encabezado o texto ordinario no se vuelve una acción por inferencia.
4. Si falta la variante exacta o no cabe un homónimo distinguible sin cambiar el diseño, se consulta únicamente esa pieza al PO; no se acorta hasta volver indistinguibles los elementos ni se inventan estilos.

### US6 — Demostración autónoma de Tester (P1)

Como PO, quiero evidencia independiente del recorrido completo en Angular sin prestar mi navegador ni mi sesión Google.

**Prueba independiente:** Tester inicia el candidato aislado, reinicia datos y ejecuta lista → selección → caja → inserción sin envío.

1. Prueba las seis cajas, reemplazo, homónimos, posición de cursor, texto conservado, ausencia de envíos/consultas, limpieza y conservación del funcionamiento del historial.
2. Usa el componente Angular real en navegador limpio con identidad/respuestas sintéticas sólo en el ejecutor de pruebas, sin Google, Foundry, SQL real ni navegador del PO.
3. Development entrega comando, candidato identificado y smoke; Tester repite por su cuenta la prueba de arranque y reset y deja acuse y evidencia recuperables en el handoff.
4. No se declara `READY_FOR_QA` hasta acreditar ese arranque independiente. El acuse no equivale al PASS funcional; `PARTIAL`/`BLOCKED` conservan su estado.

### Casos límite

- Nombre mostrado ambiguo o entidad de tipo incorrecto: manda la metadata, no el nombre. ID/tipo faltante, desconocido o inválido: resultado legible y no seleccionable.
- Selección desde una respuesta anterior: actualiza su única caja y conserva los mensajes completos.
- Pantallas o roles con igual nombre en aplicaciones distintas: distinción visible proporcionada por Faro; no convertir caja de Aplicaciones en filtro implícito.
- Dispositivos: identificador público seguro/opaco, sin PK de dispositivo, token, identificador de instalación ni interpretación como sesión.
- Rango seleccionado, cursor en cero, cursor al final o posición desactualizada: preservar texto; sólo una posición válida se usa para insertar.
- Error de consulta o resultado vacío: no llenar, borrar ni reemplazar cajas automáticamente.
- Respuesta pendiente al navegar/cerrar sesión y restauración de página desde caché de navegación: no recuperar selecciones de la apertura anterior.

## Requisitos

### Requisitos funcionales

- **FR-001:** Presentar seis cajas, una por entidad confirmada, inicialmente sin selección, conservando encabezados/diseño.
- **FR-002:** Consultar, recibir resultados, errores o abrir historial no debe poblar ninguna caja automáticamente.
- **FR-003:** Sólo una acción explícita sobre un resultado con tipo e ID estructurados válidos puede seleccionar una entidad.
- **FR-004:** Soportar las seis entidades y cualquier respuesta seleccionable actual o histórica con metadata válida, sin analizar texto para deducir entidad/identidad.
- **FR-005:** Conservar un máximo de un elemento por caja; reemplazar únicamente la caja del mismo tipo; repetir selección es idempotente.
- **FR-006:** Conservar la distinción visible de homónimos y su identidad; no fusionar nombres iguales ni inventar etiquetas en Angular.
- **FR-007:** Seleccionar en la respuesta no cambia el borrador, mensajes, contexto ni permiso y no provoca solicitudes.
- **FR-008:** Pulsar un botón de caja inserta el texto seguro de la entidad en la última posición válida del cursor o al final si no existe.
- **FR-009:** La inserción conserva todo el texto previo, incluido un rango marcado; restituye foco/cursor y permite edición posterior.
- **FR-010:** Insertar no envía, consulta ni llama a Foundry. Sólo el envío explícito actual tramita la pregunta.
- **FR-011:** No enviar selecciones, IDs ni filtros ocultos; el request conserva su contrato actual y recibe únicamente la pregunta que el usuario decidió enviar y su conversación vigente.
- **FR-012:** Mantener las seis selecciones exclusivamente en memoria durante la apertura del chat, sin persistencia ni portapapeles del SO.
- **FR-013:** Limpiar las seis selecciones al salir, recargar o cerrar sesión; respuestas tardías no las restauran.
- **FR-014:** Conservar historial, mensajes, borrador, contexto y el resto del chat según Q-001; no borrar registros históricos ni cambiar retención, login o permisos.
- **FR-015:** No crear tablas ni migraciones para el portapapeles. La metadata de un resultado puede acompañar al mensaje existente; nunca serializa qué botones seleccionó el usuario.
- **FR-016:** Exponer sólo identidades opacas no autoritativas y datos ya permitidos; no publicar PK de dispositivo, InstallationId, PushToken, credenciales o secretos.
- **FR-017:** Mantener autorización real de servidor y reglas de negocio vigentes en cada consulta; un botón no concede acceso ni modifica relaciones.
- **FR-018:** Preservar diseño y valores efectivos de colores de texto, fuentes, pesos, tamaños, iconos y estados, con excepción de la pieza expresamente definida; ante recurso faltante consultar al PO.
- **FR-019:** Permitir uso con teclado, foco perceptible y nombres accesibles, sin disparar envío al activar resultados/botones.
- **FR-020:** Conservar el límite de 2.000 caracteres; no truncar ni sobrescribir el borrador al insertar y no agregar texto adicional automáticamente.
- **FR-021:** Verificar el recorrido completo en Angular/navegador aislado con datos sintéticos reiniciables y sin Google ni sesión/navegador del PO.
- **FR-022:** Entregar comando, versión exacta, reset, smoke, reporte por caso y evidencia independiente en el handoff; rechazar `READY_FOR_QA` sin prueba de arranque autónoma de Tester.
- **FR-023:** Los mensajes previos sin metadata continúan legibles y no seleccionables; no adivinar identidades ni modificar su contenido.
- **FR-024:** Mantener visible la lista completa después de seleccionar; ningún resultado se elimina, consume o mueve fuera de la conversación por esta acción.
- **FR-025:** Para una referencia estructurada `USER` cuya etiqueta tenga formato correo más nombre parentético, limitar la ficha temporal y su texto de inserción al correo; no mutar el mensaje original ni tipo/ID.
- **FR-026:** En respuestas de roles no presentar el encabezado genérico `Estado de los resultados`; omitir atributos de estado vacíos y conservar sólo valores concretos cuando correspondan.
- **FR-027:** Cada referencia estructurada `ROLE` asociada a una aplicación usa `ROL-APLICACION` como etiqueta de caja y texto de inserción (ejemplo `ADMIN-TURNNO`), conservando ID/ámbito. El texto/lista de la respuesta mantiene la presentación vigente. Pulsar el rol reemplaza únicamente la caja Roles y no genera envío, consulta ni cambio de contexto.
- **FR-028:** Para “qué roles tiene <usuario> en <aplicación>”, resolver el usuario identificable y pasar el filtro de aplicación aunque se omitan las palabras “la aplicación”; no retornar roles de otras aplicaciones.
- **FR-029:** En respuestas `ROLE_USER/RIGHT_TO_LEFT`, el usuario agrupador también es seleccionable explícitamente como USER. Al seleccionarlo, Usuarios muestra sólo el correo según FR-025; no cambia Roles ni envía consultas. Al seleccionar ROLE, sólo cambia Roles y Usuarios permanece intacta. Ninguna caja se modifica automáticamente por recibir la respuesta.
- **FR-030 (dirección vigente armonizada por la fila Q023-07 de `q023-relation-matrix.md`):** “Tráeme todos los usuarios de <aplicación>” consulta usuarios habilitados mediante `APPLICATION_USER/LEFT_TO_RIGHT`, con `ApplicationQuery` explícito; la proyección lista el lado USER, no aplicaciones ni compañías. La dirección anterior de Q-010/FR-030/SC-014 queda supersedida para este sentido app→usuarios. No confundir la fila de matriz Q023-07 con la aclaración Q023-07 de auditoría en `clarify.md`.
- **FR-031:** “¿Qué roles tiene <aplicación>?” cuando la aplicación se nombra directamente consulta su catálogo de roles (`ROLE_DESCRIPTION/LEFT_TO_RIGHT`) con filtro de aplicación, no roles asignados a usuarios.
- **FR-032:** En una respuesta agrupada de roles por usuario, Faro entrega una referencia USER estructurada en el encabezado con identidad distinguible y permite su selección directa; normaliza su ficha e inserción al correo sin alterar el texto de respuesta.
- **FR-033:** Las solicitudes genéricas de catálogo «dame las compañías», «dame las aplicaciones», «dame las pantallas», «dame los roles», «dame los usuarios» y «dame los dispositivos» (y las formas singulares equivalentes ya soportadas) resuelven determinísticamente la entidad solicitada y listan sus registros activos, sin depender del clasificador. La regla sólo aplica cuando no hay filtro explícito; consultas como «dame los usuarios de HINEBA» conservan su resolución y filtro actuales. Consultar no modifica las seis cajas.
- **FR-034:** Cuando se solicitan usuarios asociados a un rol en una aplicación, la API debe resolver simultáneamente la identidad del rol y su aplicación. Admite aplicación explícita («FARO_ADMIN de HINEBA») o el texto estructurado de caja `ROL-APLICACION` («FARO_ADMIN-ELFARO»). La aplicación nombrada explícitamente prevalece sobre cualquier caja/conversación previa. Retorna sólo usuarios de esa relación; no reinterpreta la solicitud como roles de un usuario ni sustituye la aplicación. Si no hay relación rol/aplicación/usuario, retorna vacío.
- **FR-035:** Las formas «dame/dime/tráeme los roles de <correo>» o «roles de <correo>» resuelven de manera determinista al usuario exacto y listan sus roles agrupados por aplicación, usando la relación estructurada de asignaciones. No deben depender del clasificador ni producir un mensaje vacío cuando existen asignaciones. Un filtro de aplicación explícito limita la respuesta a esa aplicación.

### Q-019 — Interpretación semántica con Foundry y validación en Mantarraya

El PO ordenó el flujo de dos pasadas por el mismo catálogo: Mantarraya intenta primero resolver y consultar la pregunta original por sus rutas deterministas. Si no obtiene intención, o si una consulta determinista válida devuelve cero filas, envía una sola vez la pregunta original a Foundry para reformular su intención; Mantarraya valida la intención estructurada y hace como máximo una segunda consulta al catálogo/SP existente. Si la segunda consulta devuelve filas, responde con datos SQL. Si no devuelve filas, Faro muestra el texto de no coincidencia redactado por Foundry, condicionado a ese resultado real y sin afirmar accesos/permisos inexistentes. Cuando Foundry no identifica relación o sujeto, devuelve una aclaración breve y no se ejecuta SQL. Foundry no genera datos de catálogo ni SQL.

- **FR-040:** Mantarraya conserva la resolución determinista de preguntas reconocidas. Si el resolver no obtiene intención completa, clasifica con Foundry y consulta el catálogo como primer intento de datos. Si una consulta determinista válida devuelve cero filas, clasifica la pregunta original con Foundry y revalida una intención para un solo reintento semántico al mismo catálogo/SP. El prompt aporta contexto estático del modelo e-R permitido. En un seguimiento contextual puede incluir únicamente los filtros estructurados vigentes de la propia conversación necesarios para interpretar la pregunta corta; nunca envía mensajes previos, respuestas, filas SQL ni historial. Foundry devuelve JSON con intención, relación, dirección, filtros, `clarificationText` y `noMatchText`. Mantarraya valida el esquema, relación/dirección permitidas y filtros contra la pregunta original y el contexto estructurado vigente; conserva exactamente correos, usernames y códigos explícitos, sin quitar filtros previos ni ampliar a un listado general. Sólo una intención completa y válida llega al SP autorizado. `NONE`, intención incompleta/inválida, pérdida/conflicto de un filtro contextual o aclaración solicitada no ejecuta SQL y produce aclaración natural. Si el reintento semántico arroja filas, se muestran datos SQL; si arroja cero, se muestra el `noMatchText` seguro de Foundry (o texto controlado si no es seguro). Se permite como máximo un llamado Foundry y un reintento semántico por turno. Consultas deterministas con filas no llaman a Foundry. Se mantienen intactas las subconsultas internas ya aprobadas para búsquedas por tokens.
- **SC-023:** Las consultas exactas cubiertas por el resolver conservan resultado y no llaman a Foundry si tienen filas. Una intención determinista válida que arroja cero filas pasa una vez por Foundry y el intent validado vuelve al mismo catálogo, con máximo dos consultas. El ejemplo «qué roles tiene el usasario <correo sintético>» resuelve sólo el correo exacto si existe. Si la segunda consulta también queda vacía, se muestra el `noMatchText` de Foundry sin inventar registros/permisos; una intención no validable devuelve aclaración natural sin SQL.
- **SC-024:** Un seguimiento corto como «Dispositivos» después de una pregunta filtrada conserva su relación, dirección y sujeto estructurados. Foundry puede aclarar su interpretación semántica, pero Mantarraya nunca elimina el sujeto ni ejecuta el listado general de la entidad. La respuesta refleja sólo el mismo filtro; el fixture DEV demuestra el caso con `USER_DEVICE`, cero dispositivos sintéticos y ninguna fila/dispositivo ajeno.

### Q-020 — Invocación del agente Faro versionado desde Mantarraya

**Precisión operativa aprobada por el PO, 2026-12-03:** fijar la v4 en el endpoint directo Responses de `faro-control-accesos` mediante `x-agent-version-override: 4`, sin modificar el selector de versión del agente. Esta precisión sustituye las menciones siguientes a `agent_reference.version` como mecanismo de routing, conservando el comportamiento funcional, identidad app Entra, versión fija, llamada única y puerta T052.

El PO amplió Q-019 el 2026-12-03: cuando el catálogo de Mantarraya no resuelve la pregunta original, el backend invoca mediante Responses al agente Foundry `faro-control-accesos`, versión fija `4`. No debe llamar directamente al modelo `faro-chat` desde Mantarraya; ese modelo continúa siendo interno al agente. Esta decisión sustituye la clasificación directa a modelo y el fallback de Q-019 basado en consulta válida sin filas.

**Prevalencia sobre Q-019:** quedan reemplazadas las cláusulas previas de Q-019/FR-040/SC-023 que enviaban a Foundry una intención determinista válida sólo porque SQL devolvió cero filas. Esa situación conserva su respuesta vigente y no invoca agente; Q-020 define el único disparador de fallback.

- **FR-041 — Precedencia y llamada única:** Mantarraya resuelve primero con el catálogo determinista actual. Si obtiene una intención válida, mantiene el comportamiento vigente, ejecuta su SP autorizado y no llama a Foundry, incluso cuando SQL devuelve cero filas. Sólo cuando el catálogo no obtiene una intención válida puede invocar una vez a `faro-control-accesos` con `agent_reference = { type: "agent_reference", name: "faro-control-accesos", version: "4" }` por Responses.
- **FR-042 — Minimización:** la solicitud contiene la pregunta actual y, únicamente si hace falta para interpretarla, filtros estructurados mínimos vigentes que ya sean necesarios para el mismo catálogo. No incluye historial conversacional, respuestas, filas SQL, IDs internos, secretos, credenciales ni permisos calculados. No se realiza una segunda llamada al agente.
- **FR-043 — Contrato de respuesta:** Mantarraya valida la respuesta del agente antes de actuar: `accion` debe ser exactamente `reintentar`, `aclarar` o `fuera_de_alcance`; `consultaReformulada` debe ser texto válido y acotado para `reintentar`; `mensajeAlUsuario` debe ser texto no vacío, plano, acotado y seguro para las acciones que contestan al usuario. El contenido del agente es no confiable y no establece hechos de acceso/autorización.
- **FR-044 — Reintento en catálogo:** para `reintentar`, Mantarraya valida y pasa `consultaReformulada` una sola vez por el mismo catálogo/resolver y las mismas reglas de autorización. Si resuelve una intención permitida, autoriza en servidor la operación, ejecuta únicamente el SP vigente y presenta sus datos reales. Si no resuelve, presenta el `mensajeAlUsuario` validado del agente; no ejecuta una consulta de respaldo ni llama otra vez al agente.
- **FR-045 — Mensajes y fallos:** para `aclarar` o `fuera_de_alcance`, Faro muestra `mensajeAlUsuario` validado y no ejecuta SQL. Si la respuesta falta, no valida, la petición falla o expira, Mantarraya entrega un aviso controlado y seguro, sin exponer error crudo, llamar una segunda vez ni volver al modelo directo. El agente nunca decide permisos, elige SP ni accede a SQL.
- **FR-046 — Seguridad de autorización:** una propuesta válida del agente no modifica la autorización por operador, aplicación o relación. Un operador no autorizado no accede a datos aunque el agente sugiera una consulta que el catálogo reconozca.
- **FR-047 — Destino y límites:** cambiar sólo la integración del API compartido Mantarraya en `D:\Proyectos\API_dev` y validarla en `mantarraya-dev`. No cambiar Angular, diseño, login, SQL/SP, Azure, modelos, agentes, versiones/despliegues de Foundry, recursos de otros productos ni producción. Usar la identidad de aplicación Entra autorizada ya disponible para el runtime; no usar la clave del modelo ni agregar secretos al repositorio/reportes.
- **SC-025:** desde el contenedor real de Mantarraya DEV, una llamada sintética autenticada por la identidad de aplicación autorizada llega a Responses para `faro-control-accesos` versión 4 y produce una respuesta utilizable; evidencia sin secretos.
- **SC-026:** en pruebas DEV sintéticas, coincidencia directa = 0 llamadas al agente; consulta sin resolver + reformulación válida = 1 llamada y datos del SP permitido; aclaración, fuera de alcance y reformulación no reconocida = mensaje válido del agente sin datos inventados; fallo/salida inválida = aviso controlado sin llamada adicional.
- **SC-027:** operador no autorizado no obtiene datos SQL aunque el agente proponga una intención catalogable; llamadas directas correctas y consultas deterministas sin cambios de resultados.
- **SC-028:** cada turno hace como máximo una petición al agente y un reintento semántico; no se envían historia, resultados SQL, identificadores internos ni credenciales; el uso queda fijado al agente versión 4, no a `latest`.

**Puerta previa obligatoria:** antes de modificar el flujo de API, Development acredita una llamada sintética desde el contenedor activo real de Mantarraya DEV con la identidad de aplicación Entra autorizada, Responses y versión 4 fijada. Si el canal de acceso restringido no permite ejecutar ese diagnóstico o falta el permiso, no se cambia el flujo hasta documentar/habilitar el requisito mínimo; se puede continuar análisis y preparación documental.
- **SC-024:** Un seguimiento corto como «Dispositivos» después de una pregunta filtrada conserva su relación, dirección y sujeto estructurados. Foundry puede aclarar su interpretación semántica, pero Mantarraya nunca elimina el sujeto ni ejecuta el listado general de la entidad. La respuesta refleja sólo el mismo filtro; el fixture DEV demuestra el caso con `USER_DEVICE`, cero dispositivos sintéticos y ninguna fila/dispositivo ajeno.
- **Límites de Q-019:** no enviar a Foundry respuestas SQL, filas de usuarios, correos ajenos a la pregunta/criterio vigente, mensajes previos, historial, secretos, credenciales o valores de dispositivos. El contexto de seguimiento se limita a relación, dirección y filtros estructurados vigentes, sin texto de respuestas. No cambiar SQL/SP, permisos, contratos de persistencia, UI/diseño ni las respuestas deterministas ya aprobadas. Sólo DEV.

### Entidades principales

- **Resultado seleccionable:** entidad y tipo explícitos, ID opaco de resultado, etiqueta distinguible y texto de inserción, emitidos por Faro junto al contenido autorizado.
- **Selección de caja:** referencia temporal a un resultado; existe en una sola de las seis posiciones y nunca se persiste.
- **Borrador:** texto editable actual y última posición válida del cursor; sus reglas existentes de envío se conservan.
- **Mensaje/conversación:** funcionamiento vigente; su metadata identifica resultados, no contiene estado de selección del usuario.

## Criterios de éxito

- **SC-001:** Las seis cajas empiezan vacías y una consulta o reapertura de historial deja cero selecciones automáticas.
- **SC-002:** En las seis entidades, seleccionar un resultado ocupa sólo su caja; reemplazo y homónimos se resuelven sin duplicación, pérdida de distinción ni modificación de otras cajas.
- **SC-003:** Se completa la secuencia HINEBA → ConsultaCatálogo → pregunta sobre roles conservando todas las listas y el texto redactado.
- **SC-004:** El 100 % de variantes de inserción acordadas conserva prefijo/sufijo y no genera envíos, consultas ni llamadas al modelo.
- **SC-005:** Salida, recarga y logout limpian las seis selecciones en todas las pruebas; historial y contexto conservan su comportamiento anterior.
- **SC-006:** No existe persistencia de selección, metadatos sensibles publicados ni filtros/permisos derivados de las cajas.
- **SC-007:** La comparación visual independiente no encuentra diferencias no autorizadas de componentes, texto, tipografía, colores ni estados en los dos tamaños acordados.
- **SC-008:** Tester reproduce arranque/reset y recorrido completo con datos sintéticos desde su entorno, con comando, candidato y evidencia identificados, sin sesión del PO.
- **SC-009:** Todos los casos obligatorios tienen resultado independiente PASS antes de recomendar cierre normal; una excepción sólo puede ordenarla el PO y conserva los resultados reales.
- **SC-010:** Seleccionar el usuario de ejemplo deja sólo el correo en la caja y al insertarlo; la respuesta conserva `GONZALOHINEBA@GMAIL.COM (Gonzalo)`.
- **SC-011:** Las respuestas ROLE omiten `Estado de los resultados`; al seleccionar un rol, la caja/inserción usa `ROL-APLICACION` y la lista conserva el texto vigente. La selección sólo actualiza Roles, sin solicitud adicional.
- **SC-012:** Consultar roles con un usuario y `REVANNCHA` devuelve únicamente roles de ese usuario en REVANNCHA, no roles de otras aplicaciones.
- **SC-017:** Cada una de las seis frases genéricas «dame las [entidades]» retorna el catálogo de su tipo correcto con filtros nulos; una petición con aplicación/compañía explícita no se captura como listado genérico.
- **SC-018:** La pregunta por usuarios del rol FARO_ADMIN en HINEBA mantiene simultáneamente rol y aplicación HINEBA y no devuelve usuarios/roles de ELFARO; una combinación inexistente resulta vacía.
- **SC-019:** Las variantes «dame los roles de», «roles de» y «dime los roles de» con un correo exacto muestran las asignaciones de ese usuario agrupadas por aplicación; otra aplicación sólo aparece si también tiene una asignación válida allí.
- **SC-013:** En la respuesta de roles por usuario, el encabezado/correo del usuario no es seleccionable y la caja Usuarios conserva su estado anterior; al seleccionar un rol, sólo cambia Roles.
- **SC-014 (vigente):** “Tráeme todos los usuarios de HINEBA” devuelve sólo usuarios habilitados en HINEBA mediante `APPLICATION_USER/LEFT_TO_RIGHT` y `ApplicationQuery=HINEBA`; no devuelve `Aplicaciones disponibles`.
- **SC-015:** “¿Qué roles tiene TURNNO?” devuelve el catálogo de roles de TURNNO (`ROLE_DESCRIPTION/LEFT_TO_RIGHT`) y conserva el filtro de aplicación.
- **SC-016:** En “qué roles tiene vladyhm@gmail.com en REVANNCHA”, el usuario del encabezado se puede seleccionar para llenar Usuarios sólo con `vladyhm@gmail.com`; el rol se selecciona sin modificar Usuarios.

## Supuestos, dependencias y exclusiones

- Se reutiliza el chat de SPEC 005. Su implementación y dictámenes previos no se dan por aprobados ni se reescriben por crear esta SPEC.
- Destinos propuestos: `MarVirtualWeb/` y proyección de resultados de Mantarraya compartida en `../API_dev/`; eventual integración sólo DEV Mac. Aprobar documentos y destinos corresponde al PO después de Analyze.
- Las seis cajas son un portapapeles visual interno; no hay portapapeles del SO, multiselección por caja, arrastrar/soltar, nuevos CRUD, consultas automáticas ni cambios de permisos.
- Los datos de ejemplo son sintéticos, no catálogos constantes ni usuarios reales.
- La funcionalidad se prueba aislada de Google; no cambia ni vuelve a certificar el login de SPEC 003.
- Sin tecnologías nuevas, API paralela, cambios SQL, secretos, infraestructura, producción, commit o push.

## Addendum Q-023 — cruces de relaciones autorizadas (sólo DEV)

Este delta es independiente de la aceptación focal Q-022/T066. Mantarraya debe completar las relaciones faltantes del modelo y explicar los cruces no representados, sin inferir pertenencia ni ampliar permisos. Sólo se despliega/valida en Mantarraya DEV; no cambia interfaz, login ni producción.

- **FR-059 — Operación semántica:** para cada pregunta relacional, separar forma de petición, entidad objetivo, entidad de origen, dirección y filtros; reusar un único diccionario Q-021/Q-022 de verbos y alias. Los cambios de verbo o alias no pueden cambiar operación, filtros, resultado o Foundry. Normalizar palabras de consulta sin alterar códigos, nombres ni correos.
- **FR-060 — Relaciones directas:** soportar ambas direcciones para compañía↔aplicación, aplicación↔pantalla, aplicación↔rol, aplicación↔usuario habilitado, pantalla↔rol y rol↔usuario. Usuario↔dispositivo sólo se resuelve desde usuario hacia sus registros; búsqueda inversa requiere un identificador de registro expresamente aprobado, hoy no disponible. Cada sentido tiene operación, entidad objetivo y filtro explícitos conforme a `q023-relation-matrix.md`.
- **FR-061 — Roles de aplicación:** listar roles definidos por `Roles.ApplicationId`, independientemente de `UserRoles`; al invertir la relación, si un nombre de rol homónimo aparece en varias aplicaciones y la consulta necesita un rol único, pedir únicamente la aplicación faltante.
- **FR-062 — Usuario habilitado:** `ApplicationUsers` acredita habilitación de usuario en app; no acredita rol ni pertenencia a compañía. Consultas de rol/usuario requieren siempre el filtro de aplicación, mantienen juntos usuario+rol+aplicación y no mezclan asignaciones entre aplicaciones.
- **FR-063 — Cruces por compañía:** pantallas y roles se agrupan bajo las aplicaciones activas habilitadas en `GeneralCompanies`/`CompanyApplications`; la salida no afirma acceso efectivo de usuarios. Roles sin usuarios asignados se incluyen. Inversas identifican compañías que habilitan la aplicación dueña de la pantalla o que define el rol.
- **FR-064 — Pantallas efectivas por usuario:** consultar e invertir el resultado de la regla vigente basada en habilitación del usuario, elegibilidad de cuenta, roles dentro de la misma aplicación y pantallas activas de esa aplicación. `ApplicationQuery` es obligatorio en la pregunta por usuario y se pide si falta o hace falta para desambiguar el inverso. No sustituir el join efectivo por sólo `UserRoles`.
- **FR-065 — Pertenencia usuario-compañía:** declarar que no existe relación aprobada entre `Users` y `GeneralCompanies`. Para compañía→usuarios se puede ofrecer usuarios habilitados agrupados por cada app habilitada, advirtiendo que no implica pertenencia. Para usuario→compañía ofrecer sus aplicaciones habilitadas, sin atribuirle compañía. No usar `REFA.Companies` ni `Users.CompanyId`.
- **FR-066 — Cruces no modelados:** en ambas direcciones de compañía↔dispositivo, aplicación↔dispositivo, pantalla↔dispositivo y rol↔dispositivo, dar la explicación indicada en la matriz; no responder vacío, inferir por otra relación o ejecutar una consulta sustituta. La pregunta por usuario asociado a registro de dispositivo explica que falta un identificador aprobado; `AppVersion` no identifica un registro. No publicar ID, InstallationId ni PushToken y no afirmar estado de conexión.
- **FR-067 — Precedencia y fuera de alcance:** filtros explícitos prevalecen sobre contexto; global explícito continúa global; un seguimiento aprobado conserva relación/filtros; fichas del portapapeles no son filtro. Preguntas relacionales catalogables y negativas de límite se resuelven en Mantarraya con cero llamadas a Foundry. No ampliar el alcance a la pregunta genérica histórica «¿Qué accesos tiene Ana?».
- **FR-068 — Auditoría de reglas activas:** antes de QA final Development inventaría reglas de búsqueda del parser/controller/resolver. Sólo después de que el reemplazo tenga pruebas locales y regresiones PASS retira reglas duplicadas o reemplazadas que compitan con el catálogo Q-021/Q-022/Q-023. Conserva reglas que sostengan funciones vigentes y deja documentada cada regla, decisión y evidencia. Tras la limpieza Tester repite desde Angular los listados, todos los cruces/rechazos, seguimientos y filtros; ninguna consulta aprobada puede ser desviada por una regla activa.

- **SC-037:** cada uno de los 30 sentidos de `q023-relation-matrix.md` ejecuta su operación o límite aprobado; dos formas de petición equivalentes conservan dirección, filtros, aclaración y resultados.
- **SC-038:** Application↔Role incluye roles sin usuario asignado; Role↔User queda acotado por aplicación; Application↔User representa habilitación y no asignación de roles; Screen↔User usa en ambos sentidos la regla de visibilidad efectiva actual.
- **SC-039:** alternativas compañía/usuarios agrupan por aplicación y dicen explícitamente que no indican pertenencia; los cinco pares no modelados entregan su explicación correcta en ambas direcciones, además del sentido dispositivo→usuario sin identificador aprobado. Los 30 sentidos reconocidos/rechazados tienen cero llamadas a Foundry.
- **SC-040:** no hay rutas activas que desvíen las consultas aprobadas tras auditar/limpiar las reglas obsoletas; Tester reproduce la matriz completa después de la limpieza en Angular DEV. Evidencia y estados de Q-023 son independientes de TEST-006-038/Q-022.

- **FR-069 — Operación de datos DEV:** si no hay operación existente, extender `MARVIRTUAL.Chat_ExploreAccess` con consultas parametrizadas de sólo lectura, conservando `Chat_AssertFaroAdmin`, su autorización, el contrato/proyección vigente y el mismo esquema de resultado. Sólo se permiten los cruces descritos en esta SPEC; no se crean tablas ni grants ni se cambian filas reales. Cualquier dato sintético nuevo se administra mediante el `Load/Reset/Verify` aprobado y manifiesto exacto en `MarVirtualDb_Dev`, sin tocar filas preexistentes. El destino de la migración y ejecución es únicamente SQL DEV; código sólo en la API compartida oficial `D:\Proyectos\API_dev` y candidato `mantarraya-dev`.

Este alcance Q-023 supersede únicamente las exclusiones históricas de Q-021/Q-022 que prohibían modificar `Chat_ExploreAccess`, ejecutar una migración o administrar filas de fixture: se permite sólo el delta de operaciones y filas sintéticas manifiestas declarado en FR-069, sólo en DEV y tras las puertas de `WORKFLOW.md`. El resto de exclusiones sigue vigente.

## Addendum de requisitos Q-016 — “Todas” y contexto expirado

- **FR-036:** Un seguimiento exacto “Todas” con contexto vigente ejecuta la misma relación dentro de filtros y autorización vigentes; no interpreta “Todas” como entidad ni amplía alcance. Sin contexto no infiere una relación y pide aclaración. Si hay conversación previa pero el contexto caducó, pide volver a seleccionar; no consulta con un catálogo global ni recupera filtros/resultados anteriores.
- **SC-020:** “Todas” conserva relación, filtros y autorización con contexto vigente; sin contexto aclara, y tras caducidad obliga a nueva selección sin filtrar resultados del contexto anterior.

La precisión proviene de la instrucción PO para Chat68. Sin persistencia nueva, SQL/SP, cambio visual, filtro oculto ni modificación de historial; no reabre SPEC005.

## Addendum de alcance QA de integración — Q-017

- **FR-037 (Q-018 vigente):** La integración usa únicamente la identidad QA existente indicada por el PO en Secrets, con sus roles actuales. No crear otra cuenta, no usar identidad personal y no modificar Google Login. El inicio de sesión de prueba se dirige sólo a DEV.
- **FR-038 (Q-018 vigente):** El acceso de la identidad QA conserva la autorización vigente de ELFARO; no se reducen roles ni se crea un permiso chat-only. Las verificaciones de esta SPEC sólo operan contra el candidato DEV, sin invocar producción.
- **FR-039 (ajuste PO 2026-12-03):** Chat68 integrado atraviesa la instancia candidata de Mantarraya conectada a la base DEV compartida `MarVirtualDb_Dev`; no se crea una base ni instancia paralela. Development prepara un fixture sintético aditivo en tablas existentes con IDs deterministas cuando el esquema lo permite y claves naturales únicas marcadas `SPEC006CHAT68QA` para columnas identity. `Load` inserta filas ausentes; `Reset` restaura en sitio sus valores y relaciones canónicas en una transacción, sin borrar y recrear entidades; `Verify` confirma DB/principal y el conjunto completo. El único DML permitido es sobre esas filas del manifiesto; nunca modificar/eliminar filas preexistentes, ejecutar `TRUNCATE`, cambiar esquema, SP, permisos o configuración. Si hay colisión, modificación inesperada o fila marcada ambigua, el comando se detiene sin escribir. No incluir valores reales no sintéticos de respuestas amplias en evidencia.
- **FR-041 (PO-006-Q011-001, 2026-12-05):** las referencias USER seleccionables devueltas por búsquedas APPLICATION_USER por nombre/alias se proyectan con el correo validado en ficha e inserción, conservando visible e íntegro el texto original de respuesta y EntityType/ID estructurados. La proyección `selectableContent` complementa la burbuja, no sustituye ni oculta `answer`. No sustituir filtros ni cambiar dirección de la relación; si no existe correo válido, no emitir referencia USER seleccionable con alias como sustituto.
- **SC-038:** desde Angular DEV, buscar el usuario sintético por alias, seleccionar su referencia USER y comprobar tarjeta/inserción email-only, tipo/ID preservados y cero envío automático; luego consultar la relación usuario→roles con aplicación explícita y cotejar el resultado sintético. La búsqueda de usuarios de App A debe devolver exactamente USER01 y USER04. No guardar valores personales; Foundry=0.

- **SC-021 (Q-018 vigente):** Tester inicia, desde su perfil aislado, sesión con la identidad QA existente en Angular contra la API DEV; la cuenta conserva los roles actuales. La prueba integrada no opera contra producción ni modifica permisos.
- **SC-022 (ajuste PO 2026-12-03):** Tester ejecuta por Angular una consulta sintética en el API candidato conectado a `MarVirtualDb_Dev`, registra únicamente el resultado sintético, ejecuta `Reset` y repite la consulta. Ambas respuestas coinciden exactamente; `Verify` acredita integridad del fixture y que `Reset` no toca filas ajenas. Después ejecuta los 68 casos con identidades de fixture sintéticas donde corresponda, conserva por caso resultado/estado y sanea cualquier respuesta que incluya catálogo DEV ajeno al fixture.
- **Restricciones:** pruebas sólo en DEV compartido; nunca producción. No usar identidad personal, cambiar el login Google, compartir secretos, alterar configuración, esquema, SP, permisos o filas preexistentes, ni conectar Angular a SQL. El loader usa la credencial de base por el canal local ya autorizado, sin mostrarla ni guardarla en evidencia. El preflight SQL de escritura se hace con SSMS cerrado y destino/principal confirmados.

## Addendum Q-021 — Catálogos generales y lenguaje común

El PO solicita reconocer formas equivalentes de pedir listados generales de las seis entidades y reporta que el catálogo de compañías omite TPRefacciones. La lectura SQL DEV confirmó que `GeneralCompanies` contiene activa `MarV02` / `TPRefacciones Refa`, pero tiene cero vínculos activos en `CompanyApplications`. Esto es un defecto de proyección del listado general; no se insertará ni duplicará compañía ni se alterarán relaciones.

- **FR-048 — Diccionario central de entidades:** mantener una sola definición de seis tipos y alias normalizados, con límites de palabra completa: Compañías (compañía(s), empresa(s)); Aplicaciones (aplicación(es), app(s)); Pantallas (pantalla(s), vista(s)); Roles (rol(es), nunca permisos); Usuarios (usuario(s), cuenta(s)); Dispositivos (dispositivo(s), dispositivo(s) registrado(s)). Admitir mayúsculas, acentos opcionales y signos de interrogación.
- **FR-049 — Patrones comunes:** aplicar al diccionario compartido los patrones «busca», «búscame/buscame», «encuentra», «localiza», «tráeme», «traime», «dame», «dime», «pásame», «muéstrame», «enséñame», «lístame», «enumérame», «quiero ver», «qué … tenemos», «cuáles son …», «con qué … contamos», «lista de …», «catálogo de …», «… disponibles» y plural de entidad por sí solo. Normalizar acentos y puntuación antes de reconocerlos; alias sólo como palabras completas. Las formas con término explícito son búsqueda filtrada/directa y no se degradan a listado global; las formas relacionales conservan origen, entidad de salida, dirección y filtros del sentido canónico. Aplicabilidad por sentido se registra en el plan de pruebas; no se fuerza una forma a relaciones donde no conserva significado.
- **FR-050 — Listado sin filtro:** usar el catálogo/listado autorizado propio del tipo, ignorando cualquier Badge seleccionado en Angular y sin inferir filtros de caja. Catálogos generales no se construyen a partir de tablas de relación. Compañías activas incluyen las que no tienen aplicaciones asociadas, incluida `MarV02` cuando exista en DEV. Mantener las restricciones de elegibilidad vigentes de cada catálogo y de autorización de operador; no exponer ni habilitar datos no aprobados. Si el tipo carece de catálogo global autorizado, explicar esa limitación y ofrecer sólo un filtro soportado.
- **FR-051 — Relaciones y contexto:** una compañía explícita en «aplicaciones de la compañía X» limita por `CompanyApplications`; aplicación explícita en «compañías de la aplicación X» conserva la dirección inversa. Preguntas filtradas y seguimientos contextuales aprobados conservan relación, dirección y filtros vigentes. Un plural de entidad es listado global sólo cuando no aplica un seguimiento aprobado con contexto válido; una ficha azul por sí sola nunca constituye contexto ni filtro. Las formas globales explícitas («dame», «lista de», etc.) tienen prioridad sobre el fallback contextual genérico, sin borrar el comportamiento aprobado de seguimientos cortos como «Roles»/«Dispositivos».
- **FR-052 — Cero Foundry:** todo listado reconocido y autorizado se resuelve determinísticamente, con cero llamadas a Foundry.
- **FR-053 — Destino/impacto:** añadir una operación SQL de solo lectura dedicada para catálogos generales de los seis tipos en `MarVirtualDb_Dev`, reutilizando la autorización existente del chat; adaptar `D:\Proyectos\API_dev` para llamarla sólo para intención explícita de catálogo general; no alterar `Chat_ExploreAccess` ni sus consultas relacionales. Sin cambio de tablas, datos reales, permisos/roles, Angular/diseño, login, Azure/Foundry, otros productos o producción. El despliegue autorizado por el PO se limita al API compartido Mantarraya DEV. El único fixture adicional será una aplicación activa sintética sin compañía relacionada, en el manifiesto reiniciable existente; Reset/Verify debe conservar intactos registros ajenos.
- **SC-029:** una matriz automatizada de patrones comunes por seis entidades devuelve el catálogo autorizado esperado; plural por sí solo usa global cuando no hay seguimiento válido; «permisos» no clasifica como roles y alias parciales no coinciden.
- **SC-030:** catálogo global de compañías contiene `TPRefacciones Refa` aunque tenga cero aplicaciones; también incluye la aplicación sintética activa huérfana en su catálogo general, prueba que los listados no desaparecen por ausencia de relación.
- **SC-031:** ficha azul seleccionada no filtra listado global; filtros explícitos de relaciones preservan dirección y filtros. Seguimientos aprobados con contexto válido conservan relación y sujeto. Las variantes generales reconocidas hacen cero llamadas Foundry.
- **SC-032:** Angular DEV repite las siete frases originales de aplicaciones y al menos una frase por cada otro tipo; equivalencia del resultado autorizado por tipo, sin cambio visual.
- **Clasificación:** L3; consulta catálogos con datos de acceso en DEV y debe preservar autorización/relaciones. La aprobación previa del PO «Adelante con las correcciones no solicites autorización corrige todo lo necesario» cubre implementación, migración declarada, despliegue a DEV y QA de este alcance; producción excluida.

## Addendum Q-022 — Interpretación común de listados relacionados

El PO solicita aplicar el diccionario común de Q-021 tanto a catálogos generales como a consultas por relación. Este delta reutiliza el parser, los alias y los listados autorizados existentes; no modifica la UI ni habilita relaciones, filtros, permisos o datos nuevos.

- **FR-054 — Gramática común:** Mantarraya analiza cada consulta reconocible como entidad de salida, origen explícito (tipo y texto original del registro) y filtros explícitos. Para relaciones acepta las formas aprobadas de petición sobre una estructura `<entidad de salida> de <entidad de origen> <registro> [en <entidad filtro> <registro>]`, incluidos artículos/contracciones habituales; patrones interrogativos equivalentes conservan esa estructura. Reutiliza el diccionario central Q-021 para verbos, frases y alias; una misma forma de petición se aplica a listados globales y a relaciones. Normaliza mayúsculas, acentos opcionales y puntuación de consulta sólo para palabras de intención; preserva literalmente nombres, códigos y correos para resolver los registros. Los alias se reconocen como palabras completas. Si se omite el tipo de origen, sólo puede completarlo un contexto relacional vigente aprobado; sin él, pregunta únicamente el tipo faltante.
- **FR-055 — Dirección del catálogo:** la salida y origen determinan una operación del allowlist vigente, sin invertir ni sustituir el filtro. Se conservan ambas direcciones ya autorizadas de `COMPANY_APPLICATION`, `APPLICATION_SCREEN`, `SCREEN_ROLE`, `ROLE_USER`, `APPLICATION_USER` y `USER_DEVICE`; `USER_VISIBLE_SCREENS` sólo usa su dirección aprobada. Los filtros adicionales se limitan a los parámetros ya soportados por la operación, en particular usuario+aplicación en `ROLE_USER` y aplicación en `SCREEN_ROLE`. No se agregan uniones ni recorridos nuevos.
- **FR-056 — Precedencia:** un filtro o registro nombrado explícitamente en la pregunta prevalece sobre selección previa o contexto. El seguimiento breve usa sólo el último contexto relacional estructurado que siga vigente y aprobado. Un listado global explícito (por ejemplo «Dame todos los roles») ignora contexto y fichas visuales. Las seis selecciones azules Q-021/Q-001 son sólo atajos de escritura y nunca filtros implícitos ni datos del request.
- **FR-057 — Aclaraciones y límites:** si falta un dato obligatorio, se pregunta únicamente ese dato. Mantarraya valida el ancla en el lado de origen correcto de la relación; una coincidencia parcial no se trata como identidad confirmada. Si hay más de un candidato, incluidos homónimos, pide distinguirlos usando las etiquetas visibles ya proporcionadas por Faro; si no existe el registro exacto, lo dice sin sustituirlo por otro. Una forma relacional reconocida pero no incluida en el allowlist, incompleta o con filtros no soportados recibe aclaración/rechazo controlado local y cero Foundry; no se inventa un cruce. Las preguntas no interpretadas que no tengan forma relacional reconocible conservan el fallback Foundry vigente de Q-020.
- **FR-058 — Determinismo y aislamiento:** toda entrada que coincida con un patrón catalogable de listado/relación se resuelve en Mantarraya con cero llamadas a Foundry, incluso cuando la consulta SQL da cero filas, el ancla exacta no existe o hace falta aclarar. Esto prevalece sobre el reintento Foundry de Q-020 para una consulta catalogable que devuelve cero; el fallback Q-020 continúa sólo cuando no se reconoce una forma catalogable. No cambian la autorización del operador, los SP, el modelo de datos, las filas de catálogo/fixture ni la retención del historial; se conserva la persistencia normal vigente de mensajes/contexto.
- **SC-033:** para cada patrón aprobado, la salida conserva entidad, origen, dirección y filtros y devuelve el mismo conjunto autorizado al cambiar únicamente el verbo/frase de petición; Foundry registra cero llamadas.
- **SC-034:** la matriz automatizada cubre patrones comunes × seis listados generales × todas las direcciones relacionales autorizadas, alias, negativos, homónimos y precedencia de filtros explícitos, contexto y selección visual.
- **SC-035:** pruebas Angular DEV contra el candidato de API demuestran frases equivalentes para las siete formas originales de Aplicaciones y, al menos, una forma por entidad restante; ambas direcciones donde están autorizadas, filtros múltiples, pregunta de aclaración acotada, no coincidencia exacta y cero llamadas a Foundry.
- **SC-036:** relaciones no autorizadas, ambiguas o incompletas no ejecutan un recorrido ampliado ni devuelven datos por un registro sustituto; consultas no relacionadas y respuestas deterministas preexistentes mantienen su resultado.

**Destino y límites Q-022:** código únicamente en la API compartida oficial `D:\Proyectos\API_dev`, candidata `mantarraya-dev`; reutilizar el SP/contrato actual y los datos sintéticos ya existentes en DEV. Preservar la persistencia normal existente de mensajes/contexto del chat necesaria para seguimientos; no modificar catálogos ni fixture, ejecutar Load/Reset o DML directo, hacer migraciones, cambiar SQL/SP/esquema, UI/diseño/login, permisos, Foundry/Azure, producción, infraestructura, commit o push. No desplegar hasta que el bloque Q-022 tenga aprobación verificable y Development complete sus gates.



## Aclaración PO vigente — Chat68 casos66–68 (2026-12-07)

Para los casos66/67, las preguntas ambiguas «¿Qué accesos tiene <usuario>?» y «¿Qué accesos tiene el usuario <usuario> en HINEBA?» deben pedir una aclaración concreta antes de consultar datos. En la segunda, HINEBA se conserva como filtro/contexto pendiente y no se amplía la consulta. Las consultas explícitas de membresía mantienen su comportamiento aprobado. El caso68 «¿Por qué <usuario> no ve Inventario?» permanece retirado y fuera de alcance; no se reintroduce diagnóstico causal ni consulta de datos.
## Delta PO-006-CHAT68-user-lookup-001 — búsqueda de usuario directa y corrección con retry

Se incorporan criterios para: (1) búsqueda singular por sinónimos aprobados y término, equivalente a «Busca al usuario», sin cambiar «Tráeme los usuarios» sin término; (2) typo desconocido delegado al agente `faro-control-accesos` v5 efectivo, corrigiendo solo el token y preservando el término/filtros; (3) búsqueda en ambos campos (nombre visible O username), deduplicación por identidad, desambiguación solo para múltiples personas y distinción entre no-match exitoso y error técnico; (4) validación de reformulación y máximo un retry de catálogo; (5) respuesta Angular real/clarificación/error, nunca placeholder de validación como respuesta final. Regresiones sintéticas incluyen ambas formas, nombres/apellidos, filtro explícito, campos individuales, identidad coincidente, homónimos distintos, no-match y control global limitado a datos sintéticos. Mantener Foundry=0 en ruta directa; en ruta typo verificar v5 y un solo retry. No ampliar contrato JSON ni reintroducir Chat68 caso68. Sin producción, permisos, SQL/SP/fixtures compartidos, cambios a modelos/agentes/pin y sin PII. QA independiente de Tester antes de PASS.
