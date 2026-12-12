# Feature Specification: Alta de compañía guiada en Faro

**Feature Branch**: `008-alta-compania-guiada`  
**Created**: 2026-12-08  
**Status**: Closed by PO exception — PO-008-034, 2026-12-09; T013/T024 permanecen PARTIAL, ver `handoffs/008-alta-compania-guiada/CLOSURE.md`.
**Input**: Solicitud del PO «SPEC 008: Alta de compañía guiada en Faro».

## User Scenarios & Testing

### User Story 1 — Capturar compañía en pasos guiados (Priority: P1)

Una persona autorizada inicia el alta desde el «+» de Compañías o escribe el comando, captura primero el nombre y luego el código, revisa el resumen y guarda usando la operación vigente de SPEC007.

**Why this priority**: evita que valores como «MALIBU» se interpreten como búsquedas y reduce el formato que la persona debe conocer.

**Independent Test**: en DEV y con datos sintéticos, completar el flujo y comprobar los valores, el resumen, cero escrituras de compañía antes de Guardar y exactamente un registro confirmado después.

**Acceptance Scenarios**:

1. **Given** el chat normal, **When** pulsa «+» de Compañías con el composer vacío, **Then** envía el comando exacto una sola vez y abre el flujo; si no hay conversación seleccionada, crea una conversación nueva para ese comando. Si existe borrador, lo conserva y avisa sin crear conversación ni enviar. El comando escrito manualmente también abre el flujo y no invoca la búsqueda.
2. **Given** el flujo abierto, **When** Faro pregunta «¿Cómo se llama la compañía?» y la persona escribe `Logística del Norte`, **Then** ese texto se captura exclusivamente como nombre y Faro pregunta «¿Cuál es el código?».
3. **Given** Faro pide el nombre, **When** la persona escribe `MALIBU`, **Then** se conserva como nombre y el flujo avanza al código, sin consulta, catálogo ni pregunta de desambiguación.
4. **Given** Faro pide el código, **When** la persona escribe `NORTE`, **Then** el código se muestra a la derecha del círculo de Código y se ofrece el resumen con Guardar.
5. **Given** un dato vacío o fuera de los límites actuales, **When** la persona lo envía, **Then** el paso sigue activo, el dato no se marca completo y Faro pide corregir ese dato sin buscar.
6. **Given** el resumen, **When** se pulsa Guardar, **Then** se ejecuta la operación de guardado ya aprobada en SPEC007 sin cambio de autorización, validación del servidor, idempotencia ni asignaciones.

### User Story 2 — Cancelar o recuperarse de un error sin perder contexto (Priority: P1)

La persona puede cancelar cualquier paso o recuperarse de un guardado rechazado conservando lo que capturó y los tres historiales de chat.

**Independent Test**: cancelar durante cada paso y desde el resumen, verificar cero registros de compañía y restauración intacta de los historiales; provocar un error de guardado y comprobar que el borrador sigue visible.

**Acceptance Scenarios**:

1. **Given** el proceso en cualquier paso, **When** pulsa Cancelar, **Then** Faro descarta el borrador, vuelve al chat normal, restaura los tres historiales y no reproduce búsquedas con los textos capturados.
2. **Given** el resumen listo, **When** se cancela, **Then** no se registra compañía ni asignación.
3. **Given** que Guardar es rechazado por duplicado u otro error del servidor, **When** llega el rechazo, **Then** el proceso permanece abierto, conserva nombre y código, muestra el error aparte y no anuncia éxito.
4. **Given** guardado confirmado por el servidor, **When** Faro cierra el flujo, **Then** restaura el chat normal y sus historiales y confirma el alta solo después de esa respuesta.
5. **Given** que «+» creó una conversación nueva porque no había una seleccionada, **When** la persona cancela, **Then** Faro elimina únicamente esa conversación y sus mensajes, incluido el comando inicial, y restaura los historiales y selección previos.

### User Story 3 — Ver el avance y el estado del chat (Priority: P2)

La persona identifica el paso activo, los datos aceptados y si está en chat normal o en alta.

**Independent Test**: cotejar Angular contra el Timeline y la variante Link Color de Alertas de PreClinic y observar alerta azul→verde→azul al abrir/salir del proceso.

**Acceptance Scenarios**:

1. **Given** el chat normal, **Then** se muestra la alerta Link Color Info: «Consultas y alta de compañías · Sin cambios automáticos».
2. **Given** el alta abierta, **Then** se muestra la alerta Link Color Success: «Alta de compañía en curso · No se guardará nada hasta que pulses Guardar».
3. **Given** cada paso, **Then** Nombre precede a Código; el dato aparece a la derecha de su círculo y un círculo solo cambia al estado verde cuando su dato fue aceptado.
4. **Given** Guardar exitoso o Cancelar, **Then** la alerta vuelve a Info al restaurar el chat. Un error de guardado deja la alerta Success mientras el proceso siga abierto.

### Edge Cases

- El texto capturado contiene «buscar», un nombre de aplicación/pantalla, o el valor `MALIBU`; siempre se consume como respuesta al paso actual.
- Nombre/código vacío o solo espacios, longitud superior al límite vigente (Name 100, Code 50 unidades UTF-16), Unicode y límites exactos; no truncar ni cambiar la escritura aceptada.
- Nombre o código duplicado se determina por la validación vigente al guardar; indicar el campo rechazado y conservar el valor del otro paso.
- Error de red, timeout o rechazo servidor al Guardar: no mostrar éxito ni cerrar; conservar los datos para corregir/reintentar según la operación vigente, sin duplicar escritura.
- Cancelación simultánea a envío o guardado: el resultado real del servidor gobierna; no presentar cancelación si ya se confirmó el guardado.
- Alta abierta mientras el usuario cambia conversaciones, vuelve al historial o recarga la página: no mezclar datos entre conversaciones ni habilitar búsquedas retroactivas; definir recuperación/expiración conforme al estado vigente de SPEC007.
- Cancelar restaura los tres historiales exactamente, con los mismos IDs, mensajes, orden y selección. Tras Guardar exitoso, conserva sin cambios esos mensajes previos, restaura la selección y permite únicamente la confirmación de éxito que emite el flujo vigente después de `COMMITTED`; nombre/código capturados no se insertan como turnos de conversación.

## Requirements

### Functional Requirements

- **FR-001**: Faro MUST iniciar exclusivamente el alta de Compañía al enviar el comando «Da de alta una compañía», escrito por la persona o preparado en el campo por el «+» de Compañías; ninguna otra entidad adquiere una acción de alta.
- **FR-002**: Al abrir el alta, Faro MUST verificar el permiso vigente del CHAT usando los controles actuales de SPEC007; no crear rol/permiso ni cambiar la política de autorización.
- **FR-003**: El flujo MUST preguntar primero «¿Cómo se llama la compañía?» y luego «¿Cuál es el código?», capturando un único valor por turno y en ese orden.
- **FR-004**: Mientras el proceso esté abierto, cada envío MUST atender solo el paso activo y MUST NOT invocar buscador, catálogo, Foundry ni agente de consultas, ni añadirse a una conversación como consulta ordinaria.
- **FR-005**: El nombre y el código MUST conservar los límites, normalización de espacios, escritura y demás validaciones aprobadas en SPEC007. No se permite proponer/generar el código ni truncar valores.
- **FR-006**: Un valor requerido inválido MUST dejar el paso sin completar, mostrar corrección localizada y conservar datos aceptados anteriores. La validación de duplicados y la validación final del catálogo ocurren al pulsar Guardar conforme a la operación vigente.
- **FR-007**: El resumen MUST mostrar nombre y código y habilitar Guardar solo cuando ambos pasos fueron aceptados. El servidor sigue siendo autoridad sobre todos los datos, permiso y duplicados.
- **FR-008**: Guardar MUST reutilizar la acción de confirmación de SPEC007 sin alterar contrato de guardado, permisos, catálogo, transacción, idempotencia, resultado ni reglas de acceso.
- **FR-009**: Faro MUST anunciar éxito solo tras confirmación real del servidor. Ante error conservar la captura y el proceso abierto, presentar el motivo por separado y no mostrar éxito.
- **FR-010**: Cancelar en cualquier paso MUST descartar el borrador sin crear compañía ni asignaciones, salir al chat normal y restaurar exactamente los tres historiales preservados. Textos capturados no se reproducen como consultas.
- **FR-011**: Durante la alta MUST ocultarse el panel/historial de los tres chats sin borrar, modificar, recargar ni reiniciar su estado. Se sustituye la superficie de mensajes por el flujo y se conserva la selección actual.
- **FR-012**: El encabezado del flujo MUST decir «Capturando compañías» y alinear el botón Cancelar a la derecha del título.
- **FR-013 (PO-008-009/012/013)**: La representación MUST usar el Timeline original PreClinic y su estructura equivalente Angular, con los pasos Nombre y Código, en ese orden. El bloque completo de línea, círculos, pasos y valores MUST quedar centrado horizontalmente dentro del panel de alta; la línea vertical original permanece visible y centrada en el eje de ambos círculos, y cada dato se muestra a la derecha de su círculo. El círculo conserva relleno blanco mientras está pendiente/inválido y cambia al token Success verde solo cuando el dato se acepta; no alterar geometría/estado original de círculos ni estructura del Timeline.
- **FR-014**: Solo datos aceptados pueden mostrar el estado verde completado. Pendiente, vacío, inválido o error de validación no se colorea como completo. El color se toma del token Success de PreClinic.
- **FR-015 (PO-008-011/016)**: Una única alerta MUST usar la variante Link Color original de PreClinic en el encabezado del chat (`.alert.alert-info` / `.alert.alert-success`, `role="alert"`). En consulta muestra Info y el texto «Consultas y alta de compañías · Sin cambios automáticos»; al abrir el alta, el mismo elemento/ubicación cambia a Success y el texto «Alta de compañía en curso · No se guardará nada hasta que pulses Guardar». No se muestran dos alertas simultáneas ni se duplica la Success en el panel izquierdo. Error de guardado no cambia Success mientras siga abierto. Si existe un enlace real en el mensaje, usa `.alert-link`; no crear enlaces solo para demostrar la variante.
- **FR-016 (PO-008-011)**: Guardado exitoso y cancelación MUST restaurar estado normal, historiales y la alerta Info en el mismo encabezado; la transición exigida es azul→verde→azul en un solo elemento.
- **FR-017**: La selección/insertar referencias y consultas en chat normal MUST conservar su comportamiento, sin ejecutar retroactivamente textos del flujo.
- **FR-018**: Solo la Compañía puede registrarse. El flujo MUST NOT asignar aplicaciones, usuarios, roles, permisos o accesos, ni incluir edición/baja u otras entidades.
- **FR-019**: La implementación MUST reutilizar los botones PreClinic indicados en [referencias visuales](design-references.md): Guardar `btn btn-outline-success`; Cancelar `btn btn-outline-primary`; mismos estados de foco, hover y deshabilitado. No crear componentes de botones ni estilos alternativos.
- **FR-020**: Ningún texto del modelo puede activar acciones de guardado o cancelación; Guardar y Cancelar son eventos explícitos de interfaz autorizados por la API vigente.
- **FR-021 (PO-008-007/010/011)**: Mientras la captura esté activa, Faro MUST ocultar únicamente la lista de historiales de chat de la columna izquierda y mostrar allí el panel de alta de compañía con encabezado, Cancelar, Timeline, valores capturados, resumen y Guardar. La alerta única permanece en el encabezado del chat conforme a FR-015; el panel izquierdo no duplica la alerta. La franja «Entidades y sus relaciones» y las cajas de Compañías, Aplicaciones, Pantallas, Roles, Usuarios y Dispositivos MUST permanecer visibles y sin cambios. La conversación y composer del chat MUST permanecer en el área del chat; los textos enviados allí siguen siendo respuestas exclusivas del paso activo. Al cancelar o finalizar, MUST restaurar la lista/historial y selección previos sin alterar mensajes. El Timeline MUST reutilizar la estructura y estilos originales PreClinic documentados; no crear un diseño alterno.
- **FR-022 (PO-008-008)**: La pregunta de Faro para cada paso y cada respuesta de la persona MUST aparecer como mensajes en la conversación del chat. El panel izquierdo MUST limitarse al avance del alta (pasos, estado/datos aceptados, resumen y controles) y MUST NOT duplicar pregunta o respuesta. La respuesta visible en el chat se consume exclusivamente por el paso activo; no se deriva a búsquedas, catálogo ni Foundry.
- **FR-023 (PO-008-014)**: Durante la captura, al agregarse una pregunta o una respuesta al chat, el viewport interno de mensajes MUST desplazarse hasta el mensaje más reciente. El desplazamiento MUST quedar contenido al chat y MUST NOT mover la página, la franja/cajas de entidades ni el panel izquierdo de avance.
- **FR-024 (PO-008-015)**: Al pulsar el «+» de Compañías, el cliente MUST enviar una sola vez el comando exacto «Dar de alta una compañía» al chat e iniciar el flujo, sin un segundo clic en Enviar. El comando manual MUST seguir siendo compatible. Si el composer contiene un borrador, el cliente MUST conservarlo, avisar y no enviarlo ni iniciar el alta. El comportamiento aplica solo a Compañías y mantiene la autorización del servidor.
- **FR-025 (PO-008-020/032)**: Si al pulsar el «+» de Compañías no hay conversación seleccionada y el composer está vacío, el cliente MUST crear una conversación nueva, enviar allí una sola vez el comando exacto «Dar de alta una compañía» e iniciar Nombre. Si existe borrador, MUST preservarlo y no crear conversación ni enviar. Si la persona cancela, MUST eliminar solo la conversación nueva creada por esta invocación y sus mensajes, incluido el comando inicial, y restaurar los historiales/selección previos; MUST NOT borrar conversaciones previas.
- **FR-026 (PO-008-021)**: Los mensajes de error presentados como alertas MUST reutilizar la variante Link Color original de PreClinic correspondiente: errores con `.alert.alert-danger` y `role="alert"`, usando estructura y estilos del equivalente Angular. No sustituir una alerta por texto `text-danger` suelto ni CSS recreado. Esta alerta no duplica ni reemplaza la alerta única Info/Success del encabezado.

### Key Entities

- **Flujo de alta de compañía**: estado ya definido por SPEC007 (vista, operación, revisión, datos, errores, expiración/capacidades); esta SPEC cambia la captura y presentación, no el guardado.
- **Paso de captura**: Nombre o Código, con estado pendiente/activo/aceptado/inválido y valor asociado.
- **Contexto de conversación**: selección e historial de los tres chats que se mantiene intacto mientras se oculta la lista.
- **Estado de alerta**: Info en conversación normal, Success durante el proceso.

## Success Criteria

- **SC-001**: En todas las pruebas de respuesta durante el alta, 100 % de los mensajes se enruta solo al paso activo; cero requests de búsqueda, catálogo, Foundry o agente.
- **SC-002**: Una persona completa los pasos Nombre→Código sin etiquetas ni separador y ve ambos valores junto al paso correcto antes de guardar.
- **SC-003**: En el 100 % de cancelaciones y fallos previos al commit, `GeneralCompanies` conserva el conteo/filas previas de la compañía sintética y `CompanyApplications` no recibe vínculo.
- **SC-004**: Guardar confirmado crea exactamente una compañía; éxito solo aparece después de respuesta COMMITTED del servidor.
- **SC-005**: Al cancelar, los tres historiales (IDs, contenido, orden y selección) son idénticos a la baseline. Al guardar con éxito, los tres historiales conservan todos sus mensajes previos sin cambios y orden; solo se agrega la confirmación vigente al chat seleccionado, después de `COMMITTED`. Ningún valor capturado se reproduce como consulta o turno. No hay búsqueda retroactiva.
- **SC-006**: Tester confirma, en navegador Angular con evidencia de computed styles, el Timeline/Alerts y la transición Info→Success→Info en ambos cierres.
- **SC-007**: Las consultas de regresión canónicas autorizadas mantienen intención, filtros y resultados de referencia de SPEC006; sólo se prueba que captura no interfiere con ellas.
- **SC-008 (PO-008-007)**: En escritorio y móvil, al abrir el alta el panel izquierdo presenta el flujo y seguimiento mientras la conversación/composer permanecen en el chat; el historial queda oculto pero intacto y se restaura al salir. El Timeline observado corresponde a la plantilla original. Tester verifica ambas dimensiones y los tres historiales.
- **SC-009 (PO-008-008)**: Durante cada paso, pregunta y respuesta aparecen en la secuencia conversacional; el panel izquierdo muestra únicamente el avance/datos aceptados y controles, sin duplicar esos mensajes. La respuesta no dispara búsquedas/Foundry y queda asociada al paso activo.
- **SC-010 (PO-008-032)**: En todas las pruebas donde «+» crea una conversación nueva para Compañías y luego se cancela, solo se elimina esa conversación temporal y sus mensajes; las conversaciones, historiales, mensajes y selección preexistentes quedan idénticos a la baseline.

## Supuestos y decisión pendiente

- La validación vigente de SPEC007 es obligatoria: Code hasta 50 y Name hasta 100 unidades UTF-16, recorte de espacios extremos conforme al contrato, escritura preservada y ambos valores no repetidos según la comparación vigente del catálogo.
- El contrato, autorización y acción final de guardado/confirmación permanecen los de SPEC007. El cambio puede necesitar una acción de captura tipada separada para evitar el endpoint de consulta; esa ruta debe formar parte del diseño y revisión del API aprobado, nunca reutilizar el parser/agente de búsqueda.
- Si no hay conversación seleccionada, «+» puede crear una conversación temporal para enviar el comando. Si se cancela, esa conversación y sus mensajes se eliminan; los tres historiales previos y la selección se restauran sin cambios.
- El estado técnico temporal de la propuesta puede persistirse según SPEC007. No se inserta compañía en `GeneralCompanies` ni se crea relación en `CompanyApplications` antes de Guardar; la cancelación descarta la propuesta sin cambios en esos catálogos. Decisión PO registrada en [Clarify Q-001](clarify.md).
- Alcance de los resultados de conversación queda limitado al chat normal y referencias de SPEC006; las búsquedas no se cambian.

## Fuentes visuales obligatorias

- Timeline HTML indicado por el PO: `Plantilla/html/html/timeline.html`, bloque Timeline alrededor de línea 1242; estructura `.d-flex.align-items-center`, `.border-start.ps-4.py-4.border-circle.position-relative` y texto de contenido hermano a la derecha del círculo.
- Equivalente Angular original localizado: `Plantilla/angular/src/app/features/pages/pages/timeline/timeline.component.html`; clases/estructura iguales. El pseudoelemento `.border-circle::before` en `Plantilla/angular/src/assets/css/style.css` (cerca de línea 25368) define círculo de 24×24, punto Font Awesome 8 px y borde del tema; Angular de plantilla también define `.timeline-date` mínimo 86 px. No se encontró variante original de círculo completado verde. Se extiende solo ese estado por solicitud expresa del PO con token Success del tema, conservando geometría/estructura originales.
- Alerts HTML indicado: `Plantilla/html/html/ui-alerts.html`, sección «Link Color» (líneas fuente con variantes `.alert.alert-info` y `.alert.alert-success`, `role="alert"`, y enlaces con `.alert-link`).
- Equivalente Angular original: `Plantilla/angular/src/app/features/pages/ui-interface/base-ui/alerts/alerts.component.html`, sección «Link Color», misma estructura/clases. La variante sustituye el borde; no se añade control de cierre ni enlace ficticio. Los textos de estado no llevan enlace.
- Botones originales: `Plantilla/html/html/ui-buttons.html`, sección «Outline Buttons»; `btn btn-outline-success` y `btn btn-outline-primary`, comportamiento Bootstrap PreClinic.
- No se reabre ni modifica el paquete cerrado SPEC007. Esta SPEC prescribe una capa guiada encima del proceso aprobado.
