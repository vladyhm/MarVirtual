# SPEC 006 — Portapapeles visual del chat

**Fecha/zona:** 2026-12-02 · America/Mexico_City.  
**Estado:** `IN_DEVELOPMENT` — paquete aprobado por PO; implementación y verificaciones locales en curso.  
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
- **FR-030:** “Tráeme todos los usuarios de <aplicación>” consulta usuarios asociados mediante `APPLICATION_USER/RIGHT_TO_LEFT`, con la aplicación como filtro; la proyección lista el lado USER, no aplicaciones ni compañías.
- **FR-031:** “¿Qué roles tiene <aplicación>?” cuando la aplicación se nombra directamente consulta su catálogo de roles (`ROLE_DESCRIPTION/LEFT_TO_RIGHT`) con filtro de aplicación, no roles asignados a usuarios.
- **FR-032:** En una respuesta agrupada de roles por usuario, Faro entrega una referencia USER estructurada en el encabezado con identidad distinguible y permite su selección directa; normaliza su ficha e inserción al correo sin alterar el texto de respuesta.
- **FR-033:** Las solicitudes genéricas de catálogo «dame las compañías», «dame las aplicaciones», «dame las pantallas», «dame los roles», «dame los usuarios» y «dame los dispositivos» (y las formas singulares equivalentes ya soportadas) resuelven determinísticamente la entidad solicitada y listan sus registros activos, sin depender del clasificador. La regla sólo aplica cuando no hay filtro explícito; consultas como «dame los usuarios de HINEBA» conservan su resolución y filtro actuales. Consultar no modifica las seis cajas.
- **FR-034:** Cuando se solicitan usuarios asociados a un rol en una aplicación, la API debe resolver simultáneamente la identidad del rol y su aplicación. Admite aplicación explícita («FARO_ADMIN de HINEBA») o el texto estructurado de caja `ROL-APLICACION` («FARO_ADMIN-ELFARO»). La aplicación nombrada explícitamente prevalece sobre cualquier caja/conversación previa. Retorna sólo usuarios de esa relación; no reinterpreta la solicitud como roles de un usuario ni sustituye la aplicación. Si no hay relación rol/aplicación/usuario, retorna vacío.
- **FR-035:** Las formas «dame/dime/tráeme los roles de <correo>» o «roles de <correo>» resuelven de manera determinista al usuario exacto y listan sus roles agrupados por aplicación, usando la relación estructurada de asignaciones. No deben depender del clasificador ni producir un mensaje vacío cuando existen asignaciones. Un filtro de aplicación explícito limita la respuesta a esa aplicación.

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
- **SC-014:** “Tráeme todos los usuarios de HINEBA” devuelve sólo usuarios asociados a HINEBA mediante `APPLICATION_USER/RIGHT_TO_LEFT`; no devuelve `Aplicaciones disponibles`.
- **SC-015:** “¿Qué roles tiene TURNNO?” devuelve el catálogo de roles de TURNNO (`ROLE_DESCRIPTION/LEFT_TO_RIGHT`) y conserva el filtro de aplicación.
- **SC-016:** En “qué roles tiene vladyhm@gmail.com en REVANNCHA”, el usuario del encabezado se puede seleccionar para llenar Usuarios sólo con `vladyhm@gmail.com`; el rol se selecciona sin modificar Usuarios.

## Supuestos, dependencias y exclusiones

- Se reutiliza el chat de SPEC 005. Su implementación y dictámenes previos no se dan por aprobados ni se reescriben por crear esta SPEC.
- Destinos propuestos: `MarVirtualWeb/` y proyección de resultados de Mantarraya compartida en `../API_dev/`; eventual integración sólo DEV Mac. Aprobar documentos y destinos corresponde al PO después de Analyze.
- Las seis cajas son un portapapeles visual interno; no hay portapapeles del SO, multiselección por caja, arrastrar/soltar, nuevos CRUD, consultas automáticas ni cambios de permisos.
- Los datos de ejemplo son sintéticos, no catálogos constantes ni usuarios reales.
- La funcionalidad se prueba aislada de Google; no cambia ni vuelve a certificar el login de SPEC 003.
- Sin tecnologías nuevas, API paralela, cambios SQL, secretos, infraestructura, producción, commit o push.

## Addendum de requisitos Q-016 — “Todas” y contexto expirado

- **FR-036:** Un seguimiento exacto “Todas” con contexto vigente ejecuta la misma relación dentro de filtros y autorización vigentes; no interpreta “Todas” como entidad ni amplía alcance. Sin contexto no infiere una relación y pide aclaración. Si hay conversación previa pero el contexto caducó, pide volver a seleccionar; no consulta con un catálogo global ni recupera filtros/resultados anteriores.
- **SC-020:** “Todas” conserva relación, filtros y autorización con contexto vigente; sin contexto aclara, y tras caducidad obliga a nueva selección sin filtrar resultados del contexto anterior.

La precisión proviene de la instrucción PO para Chat68. Sin persistencia nueva, SQL/SP, cambio visual, filtro oculto ni modificación de historial; no reabre SPEC005.

## Addendum de alcance QA de integración — Q-017

- **FR-037 (Q-018 vigente):** La integración usa únicamente la identidad QA existente indicada por el PO en Secrets, con sus roles actuales. No crear otra cuenta, no usar identidad personal y no modificar Google Login. El inicio de sesión de prueba se dirige sólo a DEV.
- **FR-038 (Q-018 vigente):** El acceso de la identidad QA conserva la autorización vigente de ELFARO; no se reducen roles ni se crea un permiso chat-only. Las verificaciones de esta SPEC sólo operan contra el candidato DEV, sin invocar producción.
- **FR-039 (ajuste PO 2026-12-03):** Chat68 integrado atraviesa la instancia candidata de Mantarraya conectada a la base DEV compartida `MarVirtualDb_Dev`; no se crea una base ni instancia paralela. Development prepara un fixture sintético aditivo en tablas existentes con IDs deterministas cuando el esquema lo permite y claves naturales únicas marcadas `SPEC006CHAT68QA` para columnas identity. `Load` inserta filas ausentes; `Reset` restaura en sitio sus valores y relaciones canónicas en una transacción, sin borrar y recrear entidades; `Verify` confirma DB/principal y el conjunto completo. El único DML permitido es sobre esas filas del manifiesto; nunca modificar/eliminar filas preexistentes, ejecutar `TRUNCATE`, cambiar esquema, SP, permisos o configuración. Si hay colisión, modificación inesperada o fila marcada ambigua, el comando se detiene sin escribir. No incluir valores reales no sintéticos de respuestas amplias en evidencia.
- **SC-021 (Q-018 vigente):** Tester inicia, desde su perfil aislado, sesión con la identidad QA existente en Angular contra la API DEV; la cuenta conserva los roles actuales. La prueba integrada no opera contra producción ni modifica permisos.
- **SC-022 (ajuste PO 2026-12-03):** Tester ejecuta por Angular una consulta sintética en el API candidato conectado a `MarVirtualDb_Dev`, registra únicamente el resultado sintético, ejecuta `Reset` y repite la consulta. Ambas respuestas coinciden exactamente; `Verify` acredita integridad del fixture y que `Reset` no toca filas ajenas. Después ejecuta los 68 casos con identidades de fixture sintéticas donde corresponda, conserva por caso resultado/estado y sanea cualquier respuesta que incluya catálogo DEV ajeno al fixture.
- **Restricciones:** pruebas sólo en DEV compartido; nunca producción. No usar identidad personal, cambiar el login Google, compartir secretos, alterar configuración, esquema, SP, permisos o filas preexistentes, ni conectar Angular a SQL. El loader usa la credencial de base por el canal local ya autorizado, sin mostrarla ni guardarla en evidencia. El preflight SQL de escritura se hace con SSMS cerrado y destino/principal confirmados.


