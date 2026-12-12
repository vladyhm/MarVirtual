# SPEC 010 — Alta guiada de Pantallas

**Estado:** Aprobado por el PO para implementación en DEV (2026-12-10); puertas técnicas pendientes antes de `READY_FOR_DEV`.
**Nivel:** L3 — catálogo de seguridad y autorización por Aplicación
**Fecha:** 2026-12-10 · America/Mexico_City
**Entrada:** solicitud del PO para preparar el alta guiada de Pantallas en Faro y aprobación expresa posterior de SPEC/Plan/Tasks para iniciar desarrollo.

## Clarify

El barrido de alcance no encontró decisiones de producto críticas sin respuesta: actor, datos, relación, secuencia de captura, confirmación, cancelación, permisos esperados, orden de pruebas y exclusiones fueron definidos por el PO. No se abre una ronda de preguntas de producto. Las incógnitas sobre política existente, operación API, selector y referencia visual son verificaciones técnicas previas a `READY_FOR_DEV`, no decisiones que se presumen resueltas.

Autorizaciones vigentes: el PO aprobó SPEC/Plan/Tasks y plan de pruebas el 2026-12-10 e indicó iniciar el desarrollo. Usar las rutas QA/API/SQL rutinarias de DEV ya establecidas, sin pedir que reconfirme hosts/puertos, login, credenciales desde SECRET o acceso a Docker. La publicación del API a DEV al terminar el desarrollo aprobado está autorizada por instrucción permanente y se realiza con el runbook aplicable. No modificar SPEC008/009 ni producción. La aprobación no salta gates técnicos ni autoriza cambios de permisos/esquema que excedan el SDD.

## Objetivo

Permitir que un administrador de Faro autorizado registre una Pantalla en una Aplicación existente de su alcance, mediante una conversación guiada que termina en una confirmación explícita. El sistema guarda una sola Pantalla con el ApplicationId elegido y no asigna roles, usuarios ni permisos de acceso.

## Alcance

- Iniciar con «Da de alta una pantalla» o con el patrón vigente del botón «+».
- Seleccionar Aplicación mediante una consulta propia del selector. Mostrar nombre y código; ante ambigüedad, pedir selección explícita.
- Capturar Code y Route requeridos, un dato por turno; Title y SortOrder son opcionales.
- Revisar y corregir el resumen antes de Guardar.
- Cancelar sin crear la Pantalla y restaurar la conversación/vista anterior.
- Validar permiso de alta y alcance sobre la Aplicación en servidor.
- Verificar en DEV la fila resultante, su Aplicación, datos y ausencia de cambios en RoleScreens u otras asignaciones.

## Fuera de alcance

- Crear o modificar vistas Angular para la ruta capturada.
- Asignar roles, usuarios, RoleScreens, compañías o relaciones de empresa.
- Crear otra autenticación o probar Google; se reutiliza la sesión de Faro ya abierta, cualquiera sea su proveedor.
- Cambiar el modelo/tablas/permisos de seguridad sin una necesidad demostrada y aprobación SDD separada.
- Producción y cambios fuera del destino DEV aprobado.

## Usuarios y permisos

El actor es un administrador autenticado con el rol `FARO_ADMIN` en el contexto `ELFARO`. Para este rol, el alcance de SPEC010 comprende globalmente todas las Aplicaciones activas. La API deriva la identidad de la sesión, revalida el rol y que la Aplicación destino siga activa en cada operación de escritura; no confía en que la opción aparezca en el cliente. Aplicaciones inexistentes o inactivas se rechazan sin revelar datos. No se crean grants ni relaciones usuario→Aplicación.

## Escenarios y pruebas

### US1 — Crear una Pantalla en la Aplicación elegida (P1, MVP)

Como administrador autorizado, quiero seleccionar una Aplicación y registrar una Pantalla tras revisar sus datos, para mantener el catálogo de rutas de esa Aplicación.

**AC-010-01:** Dada una Aplicación activa visible y autorizada para el administrador, al completar selección, captura y revisión, Guardar crea exactamente una fila de `security.Screens` con el `ApplicationId` seleccionado y los valores de Code, Route, Title y SortOrder esperados. La UI confirma solo al recibir confirmación del servidor. No aparecen filas nuevas en `RoleScreens` ni otras asignaciones de acceso. Para el E2E DEV, PO-010-001 autoriza usar una Aplicación activa existente solo como padre de la Pantalla sintética de prueba; la Aplicación no se modifica.

**AC-010-02:** Abrir, elegir Aplicación, capturar datos o presentar resumen no crea Pantalla. La alerta se mantiene azul durante la captura y cambia a verde únicamente tras confirmación del servidor.

**AC-010-03:** El panel se titula «Capturando Pantallas», reutiliza timeline y círculos de la plantilla vigente y marca cada paso completo con el estado verde existente al aceptar ese paso. Preguntas y respuestas permanecen en el chat, sin duplicarse en el panel.

**Prueba independiente:** recorrido real de punta a punta en DEV con sesión QA autorizada: abrir, seleccionar fixture sintético propio, capturar, revisar, Guardar, comprobar exactamente una fila ligada al ApplicationId correcto y comprobar que no hubo asignaciones nuevas. Development registra smoke del mismo candidato y Tester verifica el recorrido de forma independiente. Build, HTTP 200 o pruebas aisladas no reemplazan AC-010-01.

### US2 — Elegir Aplicación y corregir datos (P2)

Como administrador, quiero identificar la Aplicación correcta y corregir datos inválidos sin perder lo ya capturado.

**AC-010-04:** Para `FARO_ADMIN` en `ELFARO`, el selector devuelve únicamente Aplicaciones activas. Si el nombre coincide con varias, presenta cada coincidencia con nombre y código y no elige automáticamente. La búsqueda del selector es explícita y separada del buscador general; los valores capturados durante el alta nunca se envían a la búsqueda general del chat.

**AC-010-05:** Código y Ruta se solicitan en turnos separados, sin sintaxis especial. Code cumple máximo 80 y unicidad dentro de la Aplicación; Route máximo 200. Title (máximo 120) y SortOrder pueden omitirse. Un dato inválido produce instrucción corregible y conserva Aplicación y valores aceptados.

**Prueba independiente:** selector con coincidencia única y ambigua; entradas en límites/vacías/excesivas; verificar mensajes, resultado del selector y ausencia de requests al buscador general para respuestas de captura.

### US3 — Cancelar, reintentar y preservar el chat (P2)

Como administrador, quiero cancelar sin insertar y recuperarme de doble envío o pérdida de respuesta sin duplicar Pantallas ni perder el contexto previo.

**AC-010-06:** Cancelar antes de Guardar vuelve a la vista de chat y conserva mensajes, selección e historial previos; no crea Pantalla ni borra conversaciones preexistentes. La restauración ocurre también después de guardar.

**AC-010-07:** Doble clic y replay de la misma confirmación no crean más de una Pantalla. Si se pierde la respuesta, el cliente consulta el estado de la misma operación con identidad idempotente antes de ofrecer otro Guardar; no presenta éxito hasta confirmación del servidor.

**Prueba independiente:** Cancelar en etapas distintas con comprobación de cero inserciones; repetición/doble envío y pérdida controlada de respuesta con resultado correlacionado; comparar historial antes/después.

### US4 — Rechazar datos y actores sin permiso (P2)

Como administrador, necesito que el servidor rechace una Aplicación inexistente o inactiva, un actor sin permiso o un código repetido, sin alterar catálogo ni avance válido.

**AC-010-08:** El servidor valida `FARO_ADMIN`/`ELFARO` y que el `ApplicationId` exista y esté activo en cada operación de escritura. Un actor sin permiso, una Aplicación inexistente o inactiva recibe rechazo seguro; no se crea fila ni se revela información protegida.

**AC-010-09:** Code duplicado en la misma Aplicación se rechaza como conflicto recuperable, sin inserción y conservando datos de la propuesta. El mismo Code puede usarse en otra Aplicación cuando catálogo y permiso lo permitan. No se impone unicidad a Route si el modelo vigente no la declara.

**Prueba independiente:** control negativo sin `FARO_ADMIN`; Aplicación inexistente/inactiva; colisión por Code dentro y entre Aplicaciones activas; verificar estado y filas sintéticas antes/después.

### US5 — Mantener el texto y la posición del chat (P2)

Como administrador, quiero leer correctamente los mensajes en español y ver el mensaje más reciente después de cada turno para continuar el alta sin perder contexto.

**AC-010-10:** Los textos de preguntas, respuestas, errores y resumen conservan fielmente tildes, ñ, signos de apertura y caracteres Unicode desde el contrato hasta el renderizado. La evidencia usa texto conocido (incluido «¿En qué aplicación?») y confirma que no aparece mojibake ni carácter de reemplazo.

**AC-010-11:** Al agregarse un mensaje de usuario o asistente, el contenedor desplazable del chat queda en el fondo y muestra el mensaje nuevo; el scroll de página, encabezados, panel lateral y composer no sustituyen el scroll del chat. Se verifica con contenido que excede el viewport, en escritorio y móvil.

**AC-010-12:** Si se inicia el alta después de una consulta ordinaria o después de cerrar otro flujo, el panel muestra exclusivamente la nueva Pantalla y su estado inicial; no reutiliza pregunta, respuesta, resumen o etapa obsoleta. Los mensajes previos continúan en el chat una sola vez. La restauración al salir se verifica por AC-010-06.

**Prueba focal:** Development y Tester verifican AC-010-10..12 en el navegador real QA con `runLocalQaCase`, en la misma versión candidata y con historial sintético largo. Unit tests/DOM sin layout no sustituyen el chequeo de scroll real; suites DOM pueden complementar la prueba.

## Requisitos funcionales

- **FR-001:** Iniciar por frase de alta de Pantallas o control «+» según patrón aprobado.
- **FR-002:** El selector de `FARO_ADMIN` en `ELFARO` permite elegir Aplicaciones activas. Coincidencias ambiguas se muestran con nombre y código.
- **FR-003:** El selector usa consulta dedicada y no envía respuestas capturadas al buscador general.
- **FR-004:** Capturar Código y Ruta requeridos, un valor por turno; Título y Orden opcionales. Error no elimina valores aceptados.
- **FR-005:** Resumen incluye Aplicación (nombre y código) y valores capturados; permite corregir antes de Guardar.
- **FR-006:** Abrir, seleccionar, capturar y resumir no insertan en security.Screens.
- **FR-007:** Guardar crea como máximo una fila por confirmación idempotente e informa éxito solo con respuesta confirmada.
- **FR-008:** Si se pierde respuesta, la API permite resolver el estado de la misma operación antes de otro intento.
- **FR-009:** Cancelar pre-guardado descarta solo flujo temporal propio y restaura chat sin eliminar conversaciones preexistentes.
- **FR-010:** Tras cancelar o guardar, restaurar chat/vista previa preservando selección e historial.
- **FR-011:** Panel «Capturando Pantallas» reutiliza timeline, círculos verdes de avance y alerta: azul durante captura, verde solo tras confirmación de guardado.
- **FR-012:** El servidor comprueba `FARO_ADMIN`/`ELFARO` y que la Aplicación destino siga activa al guardar; identidad deriva de la sesión Faro vigente.
- **FR-013:** Persistir la Aplicación seleccionada por ID, Código, Ruta, Título y Orden. Respetar defaults actuales de IsActive/CreatedAt.
- **FR-014:** No escribir en RoleScreens, no crear permisos/roles/usuarios ni vista Angular.
- **FR-015:** Reutilizar mecanismo compatible de captura temporal; no borrar conversaciones preexistentes.
- **FR-016:** Conservar caracteres españoles y Unicode sin corrupción en preguntas, respuestas, errores y resumen.
- **FR-017:** Desplazar el contenedor del chat hasta el último mensaje después de cada turno nuevo, también con overflow en escritorio y móvil.
- **FR-018:** Al iniciar una nueva captura después de una consulta o flujo previo, crear/seleccionar el estado nuevo sin arrastrar contenido o etapa obsoletos; preservar en el chat el historial previo sin duplicarlo.
- **FR-019 (addendum PO-010-006):** Si el usuario ya tiene una referencia estructurada de Aplicación seleccionada en la caja superior, reutilizar su `entityId` al iniciar o continuar el alta de Pantallas y avanzar al siguiente campo tras aceptación del servidor, sin pedir que busque y seleccione de nuevo. No inferir identidad desde texto libre; cuando no exista esa referencia, mantener el selector dedicado con selección explícita por nombre y código.
- **FR-020 (addendum PO-010-006):** Renderizar correctamente los caracteres españoles/Unicode de los mensajes de Aplicaciones y Pantallas, incluso si el texto entrante presenta una o más capas conocidas de mojibake UTF-8. La reparación es solo de presentación y no modifica mensajes persistidos.
- **FR-021 (addendum PO-010-007):** La consulta normal «Buscar las pantallas de la aplicación <código>» debe usar el resolver existente de catálogos y aplicar ese código como filtro de Aplicación, devolviendo las Pantallas de dicha Aplicación. La frase de búsqueda no debe caer en la respuesta genérica de cero resultados por no reconocer el verbo «buscar».
- **FR-022 (addendum PO-010-008):** Cuando la consulta nombre explícitamente «la aplicación <nombre o código>», aceptar cualquier valor sintácticamente válido y pasarlo como `ApplicationQuery` al mismo buscador de catálogo; no limitarlo a una lista compilada de códigos. La consulta sin prefijo explícito conserva su desambiguación actual. No se presume que la Aplicación exista o esté activa: el resultado del catálogo determina si hay Pantallas.

## Addendum posterior al cierre — PO-010-006

El PO reabrió SPEC010 para un seguimiento correctivo acotado. El cierre por excepción PO-010-005 permanece como registro histórico; los criterios FR-019/FR-020 no convierten dictámenes previos en PASS ni habilitan SQL, migración o QA L3. Por PO-010-007 se añade además una corrección API muy acotada al alias «buscar» para la consulta existente; se prueba localmente y publica solo en DEV según la autorización permanente de publicación. No cambia contrato, SQL ni permisos. La caja superior conserva una referencia estructurada con identidad; al usarla para alta de Pantalla, el cliente debe capturar el ID por la operación ya aprobada, y la captura queda sujeta a aceptación del servidor. Texto escrito manualmente continúa usando el selector normal para evitar inferencias o selección ambigua.

## Entidades clave

- **Aplicación:** registro existente de security.Applications; el selector entrega identidad, nombre y código de la selección autorizada.
- **Pantalla:** entrada de catálogo ligada a Aplicación. El modelo SQL consultado declara ApplicationId obligatorio, Code nvarchar(80) obligatorio y único por Aplicación, Route nvarchar(200) obligatorio, Title nvarchar(120) opcional, SortOrder nullable, IsActive con default 1 y CreatedAt con default sysutcdatetime().
- **Operación temporal:** contexto/estado idempotente del alta guiada; reutilizar mecanismo compatible de SPEC008/009 sin asumir que sus pruebas parciales acreditan este caso.

## Casos límite

- Nombre de Aplicación ambiguo, sin resultados o búsqueda vacía.
- Selección alterada por cliente, Aplicación desactivada/eliminada entre selección y Guardar, o sesión/rol no autorizado.
- Código vacío, espacio, límites 80/81, duplicado en misma Aplicación; ruta límite 200/201; título 120/121; Unicode y opciones omitidas.
- Falla/timeout de selector, captura, Guardar o STATUS; confirmación repetida, solicitud concurrente y respuesta perdida.
- Cancelación en cada etapa y al volver de conversación ya seleccionada; restauración de historial.
- Diferencia entre falta de autorización, entidad inexistente y conflicto sin exposición de datos no autorizados.

## Criterios de éxito

- **SC-001:** recorrido primario produce exactamente una Pantalla en Aplicación seleccionada, comprobado en DEV por Developer y Tester con fixture sintético.
- **SC-002:** cada fase previa a Guardar mantiene cero filas nuevas; cancelar deja cero registros nuevos y preserva conversaciones anteriores.
- **SC-003:** solicitudes repetidas o resultado incierto de una misma operación nunca dejan más de una Pantalla.
- **SC-004:** ninguna alta ni prueba introduce asignaciones nuevas en RoleScreens.
- **SC-005:** administrador completa sin sintaxis especial y puede corregir errores conservando valores previamente aceptados.
- **SC-006:** En el recorrido guiado se muestran literalmente los textos acentuados de prueba, sin secuencias mojibake ni caracteres de reemplazo.
- **SC-007:** En desktop y móvil, después de cada turno con overflow el mensaje más reciente queda visible en el fondo del contenedor del chat y el composer permanece utilizable.
- **SC-008:** Una captura iniciada después de consulta/flujo previo muestra su estado inicial propio, sin mensajes o pasos obsoletos en el panel, y conserva el chat previo sin duplicarlo.

## Supuestos y decisiones de preparación

- Se conserva sesión Faro vigente y política de autenticación actual, incluida sesión originada en Google.
- security.Screens existente satisface los datos requeridos; no se propone migración ni rediseño.
- El código local consultado no expone endpoint de alta de Pantallas. my-screens y Auth_GetUserScreens son lectura. El contrato propuesto se alinea con application-registration/v1; ruta y persistencia se confirmarán antes de aprobar Plan/Tasks finales.
- El catálogo general observado devuelve Aplicaciones activas globalmente para `FARO_ADMIN`; SPEC010 reutiliza ese alcance, pero no el endpoint `/chat` para capturar respuestas. La nueva API debe revalidar rol y estado activo del destino.
- Primero se ejecuta AC-010-01. Los bordes siguen después.
