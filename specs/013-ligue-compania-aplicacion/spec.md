# SPEC 013 — Liga guiada de Compañía y Aplicación

**Estado:** `CLOSED` por orden PO-013-CLOSE-001 el 2026-12-14, como excepción con residuales explícitos; no equivale a `QA L3 PASS`. Producción excluida.
**Nivel:** L3 — crea una relación persistente que determina qué Aplicaciones están habilitadas para una Compañía; requiere autorización server-side e integridad concurrente.
**Fecha:** 2026-12-14 · America/Mexico_City
**Destino propuesto:** Angular local y API/SQL DEV por la ruta estándar; producción excluida.

## Objetivo

Permitir que un administrador autorizado vincule una Compañía existente con una Aplicación existente desde el conector de relación del diagrama de entidades. La relación se registra solo al guardar y no crea, modifica ni elimina las entidades vinculadas.

## Flujo

1. Al pulsar el conector entre Compañías y Aplicaciones, Faro abre el panel «Capturando vínculo» con el patrón de captura guiada vigente: pasos en panel izquierdo, estado activo/completado, chat preservado, Cancelar y alertas Default de la plantilla. El conector pasa al estado activo amarillo/ámbar solicitado mientras el flujo está abierto; la referencia exacta de clase/token de PreClinic se cotejará antes de implementar.
2. Faro obtiene la selección estructurada actual de Compañía y Aplicación. Si ambas cajas superiores contienen selecciones válidas, usa esos IDs como valores iniciales, sin volver a preguntar; muestra el resumen y espera Guardar. Si falta una selección, pregunta solo por la entidad faltante. Si faltan ambas, pregunta «¿Seleccione la compañía?» y «¿Seleccione la aplicación?» en turnos separados. Las respuestas se consumen en el paso activo y no se envían al buscador general.
3. Las opciones de selección proceden del catálogo actual y se muestran con nombre y código cuando exista. Una coincidencia ambigua no se elige automáticamente. Se conserva el ID seleccionado; no se usa el texto libre como identidad.
4. Antes de guardar, el panel presenta Compañía, Aplicación y el estado del vínculo, con acción Guardar y Cancelar. No se escribe en base de datos al abrir, seleccionar o revisar. No se pide una segunda confirmación después de pulsar Guardar.
5. Guardar revalida en el servidor identidad, estados, alcance del actor y que la relación pueda establecerse; la persistencia es atómica y no duplica el par ante repetición/concurrencia. La alerta de captura permanece informativa/azul y cambia a Success verde únicamente cuando el servidor confirma la relación. Si ya estaba vinculada, se informa claramente y no se crea una fila duplicada.
6. Cancelar antes de guardar descarta la propuesta y vuelve al chat, restaurando mensajes, selección y conversación previos sin borrar conversaciones existentes.

## Validaciones y reglas

- Compañía y Aplicación deben existir, estar disponibles/activas según el modelo vigente y quedar dentro del alcance que el actor puede administrar; el servidor decide y revalida, no la UI.
- La relación debe referenciar entidades existentes, activas y autorizadas. La escritura usa IDs de catálogo; no debe vincular por nombres escritos.
- Por C-013-01, el par activo Compañía–Aplicación no se duplica; un vínculo existente inactivo no se reactiva ni se duplica implícitamente. La regla debe resistir dos Guardar concurrentes y reintentos de respuesta incierta; antes de reintentar una escritura incierta se consulta su estado por el mecanismo aprobado.
- No se altera nombre, código, estado, pertenencia ni otra relación de Compañía o Aplicación. Cancelar, validación fallida, rechazo de permisos, vínculo ya existente y fallo transaccional dejan el catálogo sin cambios nuevos.
- Restricciones físicas, claves foráneas y estado se verifican en DEV y se documentan en `research.md`. Al no encontrarse una operación compatible de escritura, el contrato nuevo versionado dentro de Mantarraya queda definido en [`contracts/company-application-link-v1.md`](contracts/company-application-link-v1.md); no crear API paralela ni conectar Angular a SQL.
- Alertas Default de PreClinic: Info/Primary para instrucciones y estado de captura; Warning para una relación ya existente o condición corregible; Danger para validación, permisos o fallo; Success solo tras confirmación server-side. La variante/clase exacta se coteja con los componentes vigentes; no usar alertas con estilos improvisados.

## Criterios de aceptación

- **AC-01 Inicio guiado:** el control de ligue entre Compañías y Aplicaciones inicia el panel guiado y su estado activo visual; cancelar vuelve al chat y restaura el contexto.
- **AC-02 Selección reutilizada:** si ambas cajas tienen selecciones vigentes, sus IDs se precargan y se llega al resumen sin preguntas repetidas; no hay guardado automático.
- **AC-03 Selección asistida:** si faltan una o ambas selecciones, solo se pregunta por las faltantes; coincidencias ambiguas requieren elección explícita y se envían IDs.
- **AC-04 Revisión y guardado:** el resumen identifica inequívocamente la pareja; Guardar realiza una sola operación y no solicita una segunda confirmación.
- **AC-05 Integridad/permiso:** el servidor rechaza Compañía o Aplicación inexistente, inactiva/no disponible o fuera del alcance autorizado; no se agrega relación.
- **AC-06 Sin duplicados/reactivación implícita:** un vínculo activo ya existente o Guardar/reintento concurrente no crea una segunda relación; un vínculo inactivo no se reactiva ni genera otro vínculo por inferencia y se informa claramente.
- **AC-07 Atomicidad:** errores antes o durante la persistencia no dejan una relación parcial ni alteran las entidades existentes.
- **AC-08 Feedback:** alerta de captura en azul/Info mientras está en curso; verde/Success solo ante confirmación; errores usan Danger y vínculo existente Warning/Info según la variante aprobada.
- **AC-09 Privacidad del flujo:** respuestas se consumen en la captura activa, no se convierten en consultas generales; Cancelar conserva historial y selección preexistentes.
- **AC-10 Fidelidad visual/accesibilidad:** se reutiliza el patrón aprobado de captura guiada y clases Default Alert; control de ligue `bg-warning text-dark`, operable por teclado y con nombre accesible, sin alterar otros conectores.

## Fuera de alcance

Crear o editar Compañías/Aplicaciones; eliminar o deshabilitar vínculos; administrar usuarios/roles/pantallas; cambiar permisos globales o autenticación; producir cambios en producción; crear una API paralela, nuevas tablas o una bitácora de administración.

## User Scenarios & Testing

### US1 — Vincular una Compañía y una Aplicación (P1)

Un administrador autorizado abre el conector, aprovecha las selecciones existentes o completa las faltantes, revisa la pareja y pulsa Guardar una vez.

**Valor:** habilita administrar la relación desde Faro sin salir del flujo ni repetir datos ya seleccionados.

**Prueba independiente:** TP-013-01 verifica desde Faro un vínculo sintético nuevo y confirma por catálogo que existe una sola relación para los IDs esperados.

**Escenarios de aceptación:**

1. **Given** que ambas cajas tienen selecciones válidas, **When** se inicia el ligue, **Then** se precargan los dos IDs y se muestra el resumen sin preguntas adicionales ni escritura automática.
2. **Given** que falta una selección, **When** se inicia el ligue, **Then** solo se pregunta por la selección faltante y se conserva la identidad estructurada elegida.
3. **Given** que el par está revisado, **When** el actor pulsa Guardar, **Then** se guarda un único vínculo y Success aparece después de confirmación del servidor.

### US2 — Evitar vínculo duplicado o no autorizado (P1)

El sistema informa si el vínculo ya existe y rechaza extremos inválidos o acciones fuera de permiso, sin insertar.

**Valor:** preserva integridad del catálogo y límites administrativos.

**Prueba independiente:** TP-013-03/04/05 intenta los pares existente, no elegible y sin autorización y compara postchecks.

**Escenarios de aceptación:**

1. **Given** que la pareja ya está vinculada, **When** el actor intenta Guardar, **Then** no se duplica y recibe el estado claro de vínculo existente.
2. **Given** que un extremo no existe, no está activo/elegible o no está dentro del alcance del actor, **When** se confirma, **Then** el servidor rechaza y no crea la relación.

### US3 — Cancelar y recuperarse sin cambios parciales (P2)

El actor puede cancelar antes de guardar; ante error, doble envío o respuesta incierta Faro conserva el contexto y consulta el estado en lugar de repetir ciegamente.

**Valor:** evita altas accidentales, duplicados y pérdida de conversación.

**Prueba independiente:** TP-013-06/07/08 revisa Cancelar, concurrencia, status y rollback sin tocar datos ajenos.

**Escenarios de aceptación:**

1. **Given** que el vínculo no se ha guardado, **When** se cancela, **Then** no hay relación nueva y el chat/selecciones previas vuelven intactos.
2. **Given** un fallo transaccional o resultado incierto, **When** el cliente recibe el resultado, **Then** no muestra éxito ni reenvía a ciegas y el catálogo queda sin relación parcial.

### Edge Cases

- La selección superior es obsoleta, se limpió o cambió de identidad antes de Guardar.
- Hay varias Compañías/Aplicaciones con nombre similar; mostrar nombre y código y exigir elección explícita.
- El par está ya vinculado, o existe un vínculo histórico desactivado: aplicar la regla de Clarify sin duplicar ni reactivar por inferencia.
- Un extremo cambia a inactivo/eliminado entre Review y Guardar.
- El actor pierde sesión o permiso entre selector y Guardar.
- Doble clic/concurrencia, timeout tras commit, fallo antes del commit y respuesta del servidor malformada.
- Cancelación durante el guardado debe reflejar el estado confirmado; nunca deshacer con borrado aproximado.
- Mensajes del flujo que contienen texto de búsqueda se consumen por el paso activo, no como consulta general.

## Requirements

### Functional Requirements

- **FR-001:** el conector de la pareja Compañía–Aplicación inicia la captura guiada; no inicia otros ligues.
- **FR-002:** si las dos selecciones estructuradas están disponibles, se precargan y Faro espera Guardar; no hay preguntas repetidas ni guardado automático.
- **FR-003:** si falta una selección, el flujo solo pregunta por el dato faltante; usa ID del catálogo y gestiona ambigüedad sin selección automática.
- **FR-004:** el resumen muestra exactamente Compañía, Aplicación y estado de vínculo; Guardar es la única confirmación y Cancelar abandona sin mutación.
- **FR-005:** el servidor valida sesión/permisos, alcance, existencia, elegibilidad/estado y relación vigente antes de persistir.
- **FR-006:** una operación confirmada crea como máximo un vínculo efectivo por pareja; repetición/concurrencia no duplica y respuesta incierta se resuelve consultando estado antes de reenviar.
- **FR-007:** una falla antes/durante persistencia no deja relación parcial ni cambia los extremos.
- **FR-008:** estados de feedback usan Default Alert contextual: Info durante captura, Warning para vínculo ya existente/condición corregible, Danger para rechazo/error y Success solo tras confirmación del servidor.
- **FR-009:** el control de ligue muestra el estado amarillo/ámbar solicitado mientras captura, es accesible por teclado y no altera otros conectores.
- **FR-010:** Cancelar/guardar restaura el chat y selección previa sin borrar conversaciones preexistentes; las respuestas de captura no activan búsqueda general.

### Key Entities

- **Compañía:** extremo existente del catálogo general, identificada por ID y etiqueta de presentación.
- **Aplicación:** extremo existente del catálogo, identificada por ID y etiqueta de presentación.
- **Vínculo Compañía–Aplicación:** relación que habilita esa Aplicación para esa Compañía; pareja de IDs e integridad/estado por verificar en esquema vigente.
- **Operación de vínculo:** solicitud y resultado correlacionables para confirmar estado o evitar repetición; contrato físico/API pendiente de T002/T003.

## Success Criteria

### Measurable Outcomes

- **SC-001:** con ambas selecciones válidas, el usuario llega al resumen sin volver a introducir nombres/códigos.
- **SC-002:** al confirmar un vínculo nuevo, el catálogo contiene exactamente una relación con ambos IDs esperados.
- **SC-003:** en el 100% de respuestas de permiso/validación/duplicado, no se inserta una segunda relación ni se alteran los extremos.
- **SC-004:** en cancelar o fallo precommit, postcheck detecta cero relaciones nuevas; en timeout, Faro consulta el resultado antes de otra escritura.
- **SC-005:** Success solo se observa tras respuesta confirmatoria del servidor; todos los casos negativos muestran alerta de tipo correspondiente.
- **SC-006:** el flujo funciona con teclado y en escritorios/móvil sin perder la selección, el resumen ni la conversación previa.

## Supuestos y preguntas técnicas

- El alcance inicial vincula únicamente Compañías y Aplicaciones ya existentes; ninguna entidad se crea dentro de este flujo.
- El botón indicado por la captura es el conector entre las tarjetas Compañías y Aplicaciones, no los conectores de otras parejas.
- La relación física verificada en DEV es `security.CompanyApplications` con clave primaria compuesta `(GeneralCompanyId, ApplicationId)`, dos FK y `IsActive`; el procedimiento y la ruta nueva se implementan conforme al contrato `company-application-link-v1.md`.
- La clasificación L3 se debe a la persistencia de relaciones y su efecto sobre el catálogo autorizado. C-013-01 resuelve elegibilidad y duplicidad; el mecanismo físico de permisos/estados se verifica contra fuentes vigentes.

## Supuestos

- La versión inicial solo vincula registros ya creados; para crear cualquiera de los extremos el usuario sale y utiliza su alta correspondiente.
- Las selecciones del diagrama son referencias estructuradas sujetas a revalidación, no una garantía de que sigan vigentes.
- La ruta operativa usará el servicio/API compartidos y SQL DEV existente conforme a la Constitución; no agrega proveedor ni entorno.
