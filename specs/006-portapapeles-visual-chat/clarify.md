# Clarify — SPEC 006

**Fecha/zona:** 2026-12-02 · America/Mexico_City. **Nivel:** L3. **Estado:** `DRAFT`.

## Decisiones y fuente

| ID | Tema | Decisión / fuente | Estado |
|---|---|---|---|
| Q-001 | Temporalidad | El PO corrigió expresamente: sólo los botones seleccionados no se guardan; todo el resto del chat se queda como está. Historial, mensajes, borrador y contexto conservan comportamiento previo. Sustituye la instrucción inicial incompatible. | RESUELTA |
| Q-002 | Pieza exacta | El PO respondió con capturas del componente: **Badge / Flat / Small / Cyan**, fondo `#06AED4`, Inter Medium 12 px, texto blanco, padding 2×8 px, altura de instancia 20 px. El nodo Figma `25:1096` confirma variante visual y radio 6 px. Se descarta `btn-primary`. Capturas originales preservadas en `references/`. | RESUELTA — capturas expresas PO |
| Q-003 | Correspondencia con código | Ante la diferencia entre Figma y recursos locales, el PO ordenó «usa lo que esta en la plantilla». Se usa el Badge plano nativo `badge bg-secondary`, documentado en el ejemplo Angular, con Cyan/Secondary `#00D3C7` y tamaño/peso/padding/radio originales; no se fuerza #06AED4 ni altura 20 px de Figma. Excepción limitada a la pieza. | RESUELTA — instrucción expresa posterior PO |
| Q-004 | Tipografía del componente de relaciones | El PO resolvió el bloqueo de fuentes: «el bloqueo visual por fuentes. Sigue las de la plantilla». Se adopta Inter, la familia base de `Plantilla/angular/src/assets/scss/_variables.scss`, para títulos y textos del componente que declaraban Wix Madefor Display o Instrument Sans. Se conservan todos los demás valores y estilos. | RESUELTA — PO-006-VIS-003 |
| Q-005 | Etiqueta de USER en caja | El PO pidió quitar el nombre parentético de la ficha al subir el usuario a la caja. Para referencias `USER` con etiqueta `correo (nombre)`, la selección temporal y la inserción usan el correo; respuesta/etiqueta original e identidad estructurada permanecen intactas. No se cambia el registro ni API. | RESUELTA — PO-006-UI-003 |
| Q-006 | Presentación de resultados ROLE | Al responder consultas de roles, no mostrar el texto genérico `Estado de los resultados`. Omitir atributos de estado vacíos y conservar sólo valores concretos cuando correspondan. | RESUELTA — petición PO 2026-12-02 |
| Q-007 | Selección de rol por aplicación | El contenido visible del mensaje conserva la presentación de roles vigente; la referencia estructurada del rol usa `ROL-APLICACION` como etiqueta de caja y texto de inserción (ejemplo `ADMIN-TURNNO`). El click actualiza sólo Roles, sin consulta ni envío. | RESUELTA — petición PO 2026-12-02 |
| Q-008 | Alcance de consulta de roles de usuario | En “qué roles tiene <usuario> en <aplicación>”, resolver el usuario identificable y aplicar la aplicación solicitada aunque se omita “la aplicación”; `vladyhm@gmail.com` en `REVANNCHA` no devuelve roles de otras aplicaciones. | RESUELTA — petición PO 2026-12-02 |
| Q-009 | Seleccionabilidad del usuario en respuesta ROLE_USER | Decisión inicial: encabezado de agrupación informativo, sin acción. | SUPERSEDIDA por Q-011 — instrucción PO posterior: el usuario debe poder subirse a Usuarios. |
| Q-010 | Interpretación de usuarios por aplicación | Resolución histórica: “Tráeme todos los usuarios de HINEBA” lista usuarios asociados con `ApplicationQuery=HINEBA`. La dirección `RIGHT_TO_LEFT` de la redacción inicial queda supersedida para este sentido por la fila Q023-07 de `q023-relation-matrix.md`: aplicación→usuarios es `APPLICATION_USER/LEFT_TO_RIGHT`. No debe listar Aplicaciones ni invertir la relación. | RESUELTA; dirección vigente determinada por la matriz relacional Q-023 aprobada el 2026-12-05 |
| Q-011 | Selección y proyección de referencias USER | En `ROLE_USER/RIGHT_TO_LEFT`, el encabezado USER trae referencia USER estructurada. También en resultados seleccionables `APPLICATION_USER` de búsqueda/listado, la referencia USER conserva tipo e ID y, al seleccionar, ficha e inserción muestran sólo el correo. El texto original de respuesta permanece íntegro y visible en la burbuja; la proyección seleccionable complementa la respuesta y no la sustituye ni la oculta. El correo sólo se usa en la ficha USER y en la inserción. Seleccionar USER llena sólo Usuarios, seleccionar ROLE sólo Roles y recibir respuesta no cambia cajas. | RESUELTA — PO 2026-12-02; ampliación PO 2026-12-05 `PO-006-Q011-001`; reemplaza Q-009 |
| Q-012 | Forma de consulta de roles por usuario | También se admite “El usuario <correo>, ¿qué roles tiene en la aplicación <app>?”. Resolver el correo exacto y canonicalizar EL FARO/ELFARO a `ELFARO`, manteniendo filtro de aplicación. | RESUELTA — captura PO 2026-12-02 |
| C-003 | Tipo e identidad | Usar metadatos estructurados de las seis entidades; no extraer entidad/ID del texto. Identidad opaca de resultado no equivale a PK ni concede permiso. | RESUELTA — solicitud PO y diseño de contrato |
| C-004 | Selección | Un elemento por tipo; sólo clic/activación explícita; conservar lista. Reemplazo local/idempotencia. | RESUELTA — solicitud PO |
| C-005 | Inserción | Último cursor válido; sin posición, final; conservar texto y no enviar ni consultar. Rango marcado no se reemplaza; insertar al comienzo del rango conserva todos los caracteres. | RESUELTA — solicitud PO y consecuencia de «sin borrar» |
| C-006 | Contexto | Cajas no son filtros, no se envían al servidor ni a Foundry. Abrir historial no las llena; contexto del chat sigue vigente. | RESUELTA — PO / Q-001 |
| C-007 | Legacy | Mensajes sin metadata permanecen legibles y no seleccionables; no se rehidratan consultando ni se interpretan strings. | RESUELTA — consecuencia de selección sólo estructurada |
| C-008 | Datos | Sin nuevas tablas ni migración; proyección API puede usar identidades ya retornadas por SP. Las selecciones nunca se serializan dentro del mensaje. | RESUELTA — límite PO y lectura de código |
| C-009 | QA | Angular real en navegador aislado, identidad/respuestas sintéticas sólo en harness; comando/reset/evidencia; arranque independiente antes de READY_FOR_QA. | RESUELTA — petición PO |
| C-010 | Límite del borrador | Mantener 2.000 caracteres. Inserción que excede el máximo se rechaza completa con feedback existente; cero truncación/separadores añadidos. | RESUELTA — límite de fuente y conservación de texto |

## Cobertura de ambigüedad

En el ciclo Clarify original se hicieron dos preguntas, ambas respondidas; la instrucción posterior sobre Badge resolvió Q-003. PO-006-VIS-003 resolvió la familia tipográfica mediante Q-004. PO-006-UI-003 añadió Q-005 para la presentación de selecciones USER con formato correo/nombre parentético; se limita a la ficha/inserción temporal y no modifica la respuesta o identidad. La decisión adicional PO-006-Q011-001 del 2026-12-05 amplía Q-011 a referencias USER seleccionables en resultados APPLICATION_USER, sin cambiar el texto de respuesta ni la identidad estructurada. Las solicitudes de ajuste de roles del 2026-12-02 se precisan en Q-006..Q-008: sin encabezado de estado vacío, selección con etiqueta/inserción rol-aplicación y filtro obligatorio por la aplicación solicitada. No cambian visuales, permisos, SQL ni el comportamiento del chat fuera de estas respuestas. Q-003 fija el Badge nativo sin alegar equivalencia con #06AED4; Q-004 fija Inter de la plantilla. Las mediciones/comparaciones visuales continúan como tareas técnicas pendientes.

## Orden del PO

Completar SDD hasta Analyze. Sin implementación, tests/build, conexión SQL ni
despliegue en esta etapa. En la primera elaboración se resolvieron rutas por
lectura. La orden posterior «ejecuta en este orden CLARIFY,PLAN,TASK y ANALYZE»
habilita ahora los scripts documentales oficiales de esas etapas, sin alterar
sus archivos ni autorizar ejecución del producto. La selección de feature no
representa aprobación.

## Reejecución formal — SDD-006-002 / paso 1: Clarify

**Fecha/zona:** 2026-12-02 · America/Mexico_City. Se ejecutó
`check-prerequisites.ps1 -Json -PathsOnly` desde la raíz y se confirmó
`specs/006-portapapeles-visual-chat/`. El campo BRANCH del resolver identifica
la feature, no una rama Git creada; Git real sigue en `main`.

No se detectaron ambigüedades críticas que requieran preguntas nuevas.
Preguntas en esta reejecución: 0; se conservan las dos respuestas previas y la
instrucción Q-003. Checklist: 16/16 → 16/16, sin regresiones ni casillas alteradas.

| Categoría revisada | Resultado |
|---|---|
| Alcance, actores y comportamiento | Claro; seis atajos y chat actual conservado. |
| Datos, identidad y ciclo de vida | Claro; tipo/ID opacos de resultado, seis posiciones sólo en memoria. |
| Interacción, estados y accesibilidad | Claro; seleccionar, insertar sin borrar/enviar, límites y teclado. |
| Calidad, seguridad y privacidad | Claro; cero llamadas en acciones locales y autorización vigente. |
| Dependencias e interfaces | Claro en producto; preparación técnica pendiente con tareas/proveedores. |
| Errores, límites y conflictos | Claro; legacy, inválidos, homónimos, cursor, longitud y respuesta tardía. |
| Restricciones y alternativas | Claro; Angular/Mantarraya/Badge nativo, sin SQL ni tecnologías nuevas. |
| Terminología y señales de aceptación | Claro; FR/SC/casos separados de preflight y QA. |

No hay hooks `before_clarify`/`after_clarify`: `.specify/extensions.yml` no existe.
Salida: Clarify completado; siguiente etapa Plan. El paquete permanece DRAFT.

### Correcciones de consultas reportadas por PO — 2026-12-02

- **Q-013 — Catálogos genéricos.** El PO reporta que «dame las compañías», «dame las aplicaciones», «dame las pantallas» y sus equivalentes para Roles, Usuarios y Dispositivos no devuelven resultados. Para peticiones de catálogo sin filtro, resolver explícitamente la entidad por el tipo de solicitud; una consulta con ámbito explícito conserva el resolver/filtro específico existente. La selección de un resultado sigue siendo sólo por clic y no se llenan cajas al consultar.
- **Q-014 — Usuarios por rol y aplicación exactos.** En la consulta «qué usuarios tienen el rol FARO_ADMIN de HINEBA», el PO confirma que HINEBA no tiene ese rol. Deben extraerse rol y aplicación nombrados y consultarse como filtros simultáneos; no se debe reinterpretar la frase como «qué roles tiene [usuario]» ni devolver el resultado previo de ELFARO. La etiqueta estructurada de la caja `FARO_ADMIN-ELFARO` también aporta ambos términos al borrador y debe resolverse como rol `FARO_ADMIN` + app `ELFARO`. Una aplicación expresada en la pregunta (p. ej. HINEBA) prevalece sobre la caja/contexto previo. Combinación sin asignaciones devuelve vacío.
- **Q-015 — Roles de usuario por correo.** El PO demuestra que «dame los roles de vladyhm@gmail.com», «roles de vladyhm@gmail.com» y «dime los roles de vladyhm@gmail.com» responden vacío. Estas variantes deben listar las asignaciones existentes del correo exacto, agrupadas por aplicación, sin requerir un filtro de aplicación; si éste se expresa, debe respetarse. No heredar filtros ni cambiar el comportamiento de los demás catálogos.
## Addendum Q-016 — seguimiento “Todas” y contexto expirado

El PO establece que “Todas” debe respetar la relación, filtros y autorización vigentes y que un contexto caducado requiere volver a seleccionar. Sólo se continúa con contexto vigente; sin contexto se pide la relación necesaria; con conversación previa y contexto expirado se pide repetir selección y no se usa fallback de catálogo global. No se reabre SPEC005 ni se cambian sus dictámenes.

## Addendum Q-017 — identidad QA dedicada para integración Chat68

El PO identifica como cuenta QA existente la entrada de Secrets «Usuario ADMIN portal FARO (QA)» y ordena usar esa misma identidad, no una cuenta personal ni una cuenta sustituta. Una instrucción posterior Q-018 dispone conservar sus roles actuales (incluido `FARO_ADMIN` si corresponde), sin reducirla a chat-only, para poder probar pantallas futuras. No crear `LOGINTESTER` ni otra cuenta. Mantener Google Login intacto; puede probarse el endpoint de contraseña existente desde un bootstrap aislado del Tester. Las operaciones de este trabajo se dirigen sólo a DEV.

La consulta integrada no puede leer catálogos DEV reales. El smoke y Chat68 requieren una fuente SQL aislada con sólo datos sintéticos, carga/reset repetible y conexión efectiva de la API candidata a esa fuente. No se acepta ocultar datos reales después de consultarlos, usar mocks como sustituto, ni cambiar SQL de producción. SSMS puede permanecer abierto en el preflight por autorización expresa del PO.

# Clarificaciones Q-022 — gramática relacional común

**Fecha/zona:** 2026-12-03 · America/Mexico_City. **Nivel:** L3. No hay
preguntas abiertas de producto: los requisitos siguientes proceden de la
instrucción explícita del PO y de decisiones ya aprobadas en Q-021.

| ID | Decisión aclarada por el PO | Resolución que gobierna SPEC/Plan/Tasks | Estado |
|---|---|---|---|
| Q022-01 | ¿El diccionario común se aplica también a consultas por relación? | Sí. Reutilizar verbos, frases y alias de Q-021 para salida global y relacional. | RESUELTA |
| Q022-02 | ¿Qué datos necesita representar una consulta? | Entidad de salida, origen tipado y texto original del registro, y filtros explícitos; preservar direcciones y pares de filtros ya soportados. | RESUELTA |
| Q022-03 | ¿Cómo resolver precedencia y seguimiento? | Los filtros explícitos dominan el contexto; seguimiento sólo con contexto relacional vigente y aprobado; lista global explícita domina el seguimiento; selección azul nunca es filtro. | RESUELTA |
| Q022-04 | ¿Qué hacer ante ambigüedad, omisión o camino no admitido? | Preguntar sólo el dato faltante o la distinción entre homónimos con etiquetas existentes; comunicar registro exacto ausente; rechazar rutas no permitidas sin ampliar ni sustituir. | RESUELTA |
| Q022-05 | ¿Se permite invocar Foundry o ampliar datos/relaciones? | Toda forma catalogable de lista/relación tiene cero llamadas, incluso con cero filas o aclaración; esta regla prevalece sobre el fallback de Q020 tras cero filas. Q020 sigue para preguntas no reconocidas por el catálogo. No ampliar relaciones ni alterar filas; conservar persistencia actual del chat. | RESUELTA |

## Decisiones heredadas

- El diccionario exacto Q-021 (FR-048/049) continúa como fuente única de alias y patrones; no se crea un diccionario alternativo ni reglas por frase.
- El allowlist del SP `MARVIRTUAL.Chat_ExploreAccess` es autoridad de dirección. Se admiten sólo los filtros que esa operación parametriza; el modelo e-R no autoriza por sí mismo un cruce nuevo.
- La corrección/normalización se limita a tokens de intención. El valor del nombre, código o correo se conserva desde el texto original para comparación; nunca se reescribe por semejanza.
- Q022 no reabre resultados de QA ni el estado general pendiente de Q020/Chat68/Q021. Su aprobación y evidencia se mantienen separadas.

## Clarificaciones Q-023 — cruces del modelo e-R y límites de pertenencia

**Fecha/zona:** 2026-12-03 · America/Mexico_City. El texto PO de esta asignación define el alcance y resuelve las decisiones funcionales; no se detectó ambigüedad de producto que requiera una pregunta adicional. Los datos y permisos vivos siguen sujetos al preflight T067.

| ID | Instrucción/decisión PO | Resolución para SPEC/Plan/Tasks | Estado |
|---|---|---|---|
| Q023-01 | Incorporar los cruces de la matriz en ambos sentidos y conservar fuente de verdad/dirección | `q023-relation-matrix.md` individualiza 30 sentidos, filtros, resultado esperado y prueba; T067 verificará el contrato vivo antes de editar. | RESUELTA |
| Q023-02 | Roles por aplicación incluyen roles sin asignación; homónimos deben distinguirse | Usar `Roles.ApplicationId`; nunca `UserRoles` para el catálogo. Si el rol nombrado existe en varias apps y se requiere uno, pedir sólo la aplicación. | RESUELTA |
| Q023-03 | Usuarios por app son habilitación, no pertenencia ni asignación de rol | Fuente `ApplicationUsers`; compañía→usuarios sólo ofrece una alternativa agrupada por app con advertencia; no usar REFA ni `Users.CompanyId`. | RESUELTA |
| Q023-04 | Pantallas visibles por usuario deben reflejar regla efectiva y ambos sentidos | Reusar exactamente filtros/joins actuales de user→screens e invertirlos por pantalla; app obligatoria o aclarada para preservar el ámbito. | RESUELTA |
| Q023-05 | Dispositivo inverso se busca sólo si hay identificador aprobado; no filtrar por versión ni exponer secretos | El SDD no aprueba identificador de registro publicable. dispositivo→usuario devuelve explicación de límite; `Id`, `InstallationId` y `PushToken` no se exponen. | RESUELTA |
| Q023-06 | Los grupos no modelados explican el límite en ambas direcciones; no expandir consulta genérica de accesos | Usar copy/alternativas de la matriz; resolver localmente con Foundry=0 y no llamar SP para cruces rechazados. La pregunta genérica histórica permanece fuera de alcance. | RESUELTA |
| Q023-07 | Auditar reglas competidoras y retirar sólo lo reemplazado tras probarlo; volver a correr matriz | Development documenta inventario, reemplazo probado y limpieza antes del gate QA final. Tester ejecuta matriz post-limpieza por Angular DEV. | RESUELTA |

## Aclaración PO — cobertura común de búsqueda directa y sinónimos (2026-12-07)

El PO aclara que la cobertura de sinónimos entre las seis entidades ya estaba solicitada dentro de Q-021/Q-022 y no debe tratarse como una mejora separada. La revisión del SDD encontró que FR-049 y el léxico Q-021 solo enumeraban parte de las formas; la gramática común tampoco cubría todas las formas aprobadas en las seis cajas. Esta aclaración completa el alcance de cobertura existente y requiere reconciliar implementación y matriz antes de declarar cobertura.

Formas mínimas comunes: «busca», «búscame/buscame», «encuentra», «localiza», «tráeme/traime», «dame», «dime», «pásame», «muéstrame», «enséñame», «lístame», «enumérame», «quiero ver», «qué … tenemos», «cuáles son …», «con qué … contamos», «lista de …», «catálogo de …», «… disponibles» y plural de entidad solo cuando exprese listado. Deben cruzarse con Compañías, Aplicaciones, Pantallas, Roles, Usuarios y Dispositivos para las operaciones globales, filtradas, directas y relaciones admitidas. Variantes de mayúsculas, acentos y puntuación se prueban; alias se reconocen como palabras completas. Las variantes semánticamente inaplicables se justifican por sentido, no se fuerzan. Término explícito nunca se convierte en lista global.

Regresión obligatoria: en conversaciones nuevas, la misma candidata/sesión/datos sintéticos comparan literalmente «¿Qué pantallas tiene TURNNO?», «traime las pantallas de TURNNO» y «dime las pantallas de TURNNO». Las tres deben resolver Aplicación→Pantallas con filtro TURNNO y Foundry=0; si el catálogo autorizado está vacío, las tres dan el mismo vacío. Añadir control positivo con aplicación sintética que sí tenga pantallas. El control determina intención/filtro/consulta correctos, no basta la igualdad de respuestas.

La validación comprende matriz automatizada Development y validación independiente Angular Tester en una misma candidata/SHA, incluidos cada hueco corregido y al menos un flujo por caja y tipo admitido. Pruebas solo sintéticas; no alterar permisos, SQL/SP, datos/fixtures compartidos, producción, Foundry ni flujos retirados. El detalle por fila y dictámenes está en `tests/test-plan.md`; la tarea de ejecución es T079, acoplada a la candidata de T078 sin mezclar resultados de otros SHA.

**Desambiguación de IDs:** `Q023-07` en `q023-relation-matrix.md` identifica el sentido «usuarios habilitados en aplicación X». `Q023-07` en esta tabla de aclaraciones identifica la auditoría de reglas competidoras. Son referencias homónimas en artefactos distintos; para la dirección de Q-010 gobierna la fila de la matriz relacional.

Estas aclaraciones superseden en su alcance las restricciones heredadas Q-021/Q-022 que impedían extender el SP o preparar fixture nuevo; cualquier cambio queda limitado a operaciones de sólo lectura, migración/fixtures sintéticos manifiestos y `MarVirtualDb_Dev`, con las puertas de `WORKFLOW.md`.
