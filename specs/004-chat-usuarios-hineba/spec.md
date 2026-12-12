# SPEC 004 — Chat de Control de Accesos de Faro

**Estado:** CLOSED por excepción expresa del PO · **Nivel:** L3 · **Cierre:** 2026-12-01, America/Mexico_City  
**Destino:** desarrollo y pruebas exclusivamente DEV.  
**Pantalla:** `/administracion-accesos` → `Asistente MarVirtualAI`.

El cierre por excepción no significa que QA haya pasado. Se conservan sin cambios
los dictámenes PARTIAL/BLOCKED y los casos pendientes en
`handoffs/004-chat-usuarios-hineba/TEST_REPORT.md` y
`specs/004-chat-usuarios-hineba/tests/test-plan.md`. La orden y el riesgo residual
se registran en `handoffs/004-chat-usuarios-hineba/CLOSURE.md`.

## 1. Objetivo y alcance

Habilitar el asistente de Control de Accesos para que el administrador Faro autenticado consulte pantallas visibles o diagnostique por qué un usuario visible para él no tiene acceso a una pantalla. Se empieza con HINEBA. La pantalla conserva la plantilla aprobada y las últimas tres conversaciones de cada administrador.

El modelo Luna sólo clasifica la pregunta en una intención estructurada. El backend valida esa salida, resuelve usuario/aplicación/pantalla, aplica el alcance real del operador y consulta el resultado de autorización mediante Mantarraya y sus SP. La respuesta en español se construye desde el resultado autorizado del SP, no desde una narración de permisos escrita por el modelo.

## 2. Decisiones confirmadas

- Sólo los administradores que acceden a Control de Accesos pueden usar el chat; se toma su identidad/rol de la sesión autenticada. No se acepta UserId, rol o scope provisto por Angular/modelo como autorización.
- El alcance de consulta es el que los permisos reales del operador le permiten consultar. La autorización se comprueba en cada petición. La UI no amplía ni sustituye el control del servidor.
- Hay dos intenciones válidas: `listar_pantallas` y `diagnosticar_acceso`. HINEBA es el primer caso de uso; la consulta no mezcla aplicaciones.
- Cuando se responde por un usuario, se incluyen los estados existentes (sin filtrar sólo activos), estado, roles y pantallas dentro del alcance del operador, si el contrato autorizado de Mantarraya los proporciona; no se inventa la semántica de estados.
- El servicio del modelo recibe sólo el texto mínimo necesario para clasificar una pregunta actual y devuelve intención más entidades referidas, no datos de usuarios ni permisos. La API valida formato, valores, longitudes y cardinalidad antes de resolver entidades.
- Mantarraya/SP es fuente de verdad de pantalla efectiva y motivo de acceso. Registros de negocio nunca se envían de vuelta a Luna. La API redacta la respuesta en español de manera determinista usando la salida del SP.
- Una llamada a Responses v1 por pregunta normal; sin tools, SQL generado por IA, MCP, RAG documental/vectorial, acceso directo del modelo a DB ni cambios de permisos. Una salida inválida, ambigua o rechazada falla cerrada.
- Las últimas tres conversaciones se conservan por administrador. Historial y resultados quedan aislados por la sesión; no se aceptan IDs de otro usuario como autorización.
- Foundry lo invocará desde el contenedor DEV existente `mantarraya-dev`. Crear el módulo backend `RAG-MarVirtual` dentro del proyecto ASP.NET Core oficial `D:\Proyectos\API_dev\Mantarraya.Auth.Api\RAG-MarVirtual`; los endpoints de chat/historial quedan implementados en ese módulo y publicados por el mismo proceso/contenedor. No agregar otro contenedor ni deployment Azure. Los objetos SQL nuevos, si se justifican y aprueban, usan esquema `MARVIRTUAL`.
- Se reutiliza el despliegue Azure Foundry ya existente. Configuración suministrada: base `https://marvi-mno3bsdf-eastus2.services.ai.azure.com/openai/v1/`, Responses v1, deployment/model alias `faro-chat`, modelo `gpt-6-luna`, versión `2026-09-22`; cuota reportada: 10,000 tokens/minuto y 10 solicitudes/minuto. No se crea despliegue ni se cambia configuración Azure.
- El backend lee `FaroChat__Foundry__ApiKey` de la configuración del contenedor, inyectada desde `.env.dev` local de la Mac. La clave se captura manualmente en la Mac por el PO; queda fuera del repositorio, Angular, logs y documentos. Si falta o está vacía, el proceso API arranca normalmente y las operaciones de chat responden `Faro Chat no configurado`. No leer, reutilizar ni modificar `AzureOpenAI__*` (TPRefacciones).
- Desarrollo de Mantarraya sólo en `D:\Proyectos\API_dev`, con `Traer` desde Mac antes de editar y flujo DEV establecido. No modificar producción, `.env.dev`, SQL directamente, `vision-model` ni TPRefacciones.

## 3. Flujo funcional

1. Angular en `/administracion-accesos` envía la pregunta y la sesión existente al endpoint autenticado de `RAG-MarVirtual` por contrato seguro.
2. Backend obtiene identidad del principal autenticado y valida que el operador sea administrador Faro habilitado para el chat; rechaza antes de Foundry si no cumple.
3. Backend llama una vez a `POST {base}/responses` con deployment `faro-chat` y una salida JSON estructurada restringida al esquema de intención. No configura tools.
4. Backend valida la intención/entidades devueltas y resuelve candidatos sólo dentro del alcance consultable del operador. Si hay dos candidatos visibles con el mismo nombre, solicita aclaración; si la identidad está fuera de alcance, devuelve una denegación genérica sin confirmar existencia.
5. Para `listar_pantallas` o `diagnosticar_acceso`, backend consulta el contrato autorizado Mantarraya. Mantarraya aplica identidad, alcance y reglas del SP a través de `Controller → Repository → SP → tablas`.
6. Backend construye texto español desde la respuesta determinista del SP. No reenvía filas, motivos, datos sensibles ni historial de resultados a Foundry.
7. Backend guarda la conversación bajo el UserId de sesión y conserva como máximo las tres más recientes. Angular presenta respuesta, carga, vacío y errores sin mostrar datos simulados.

## 4. Historias y aceptación

### US1 — Listar pantallas

Como administrador, quiero preguntar qué pantallas tiene un usuario en HINEBA para conocer sólo el acceso efectivo consultable según mi propio alcance.

- Resuelve los candidatos dentro del scope del operador y solicita aclaración si hay dos Anas visibles.
- Mantarraya/SP devuelve estado, roles y pantallas efectivas de la persona elegida cuando estén en el contrato autorizado; el backend los presenta sin inferencia del modelo y no filtra usuarios sólo por estado activo.
- Nunca enumera usuarios fuera del alcance ni confirma si existen.

### US2 — Diagnosticar acceso

Como administrador, quiero preguntar por qué un usuario no ve Inventario para recibir el motivo real del SP.

- La respuesta corresponde al motivo/código del SP y no se inventa si falta el dato.
- Si el usuario/pantalla no se puede resolver sin ambigüedad dentro del scope, solicita aclaración o aplica denegación genérica.

### US3 — Conversaciones recientes

Como administrador, quiero recuperar mis últimas tres conversaciones y no las de otra persona.

- Muestra hasta tres existentes, ordenadas de más reciente; con cero muestra vacío.
- El backend deriva propietario de la sesión y prueba aislamiento por URL/request directo.

### US4 — Uso seguro

- Solicitudes anónimas, sesión vencida o usuario no administrador se rechazan antes de consultar datos.
- Solicitudes fuera del alcance se deniegan sin revelar existencia, roles ni pantallas.
- Peticiones para cambiar permisos, ejecutar SQL, revelar secretos u operar otra aplicación se rechazan y no mutan nada.
- Salida estructurada inválida, error SQL/backend/Azure, timeout, rate limit HTTP 429 o cuota agotada producen un error seguro; jamás se responde como si la consulta hubiera tenido éxito.
- Se respeta el límite informado de Azure: control de concurrencia/admisión con espera/rechazo seguro, sin reintentos automáticos ilimitados.
- Métricas de latencia y tokens se registran sin texto de preguntas, respuestas, nombres, resultados SQL, credenciales ni identificadores personales.

### US5 — Interfaz

- Integración en la página actual; reutiliza plantilla y no copia chats clínicos, ejemplos ni métricas ficticias.
- Estados de carga, error, vacío, conversación seleccionada y envío; evita doble envío.
- Visual y accesibilidad se contrastan con `Plantilla/angular`; sin librerías nuevas ni rediseño no aprobado.

## 5. Requisitos funcionales

- **FR-001:** el endpoint de chat estará en `D:\Proyectos\API_dev\Mantarraya.Auth.Api\RAG-MarVirtual` y autenticará cada operación con la sesión Faro; comparte el proceso/contenedor `mantarraya-dev`.
- **FR-002:** el backend toma identidad y rol exclusivamente del principal autenticado; valida administrador y autorización existente antes de llamar Azure o consultar datos.
- **FR-003:** Responses v1 recibe sólo pregunta/contexto mínimo para extraer una intención JSON estricta entre `listar_pantallas` y `diagnosticar_acceso`. Ninguna tool queda habilitada.
- **FR-004:** el backend valida schema, campos, longitud, catálogo y resolución de entidades. Los argumentos del modelo son datos no confiables; nunca autorizan ni deciden SQL/SP.
- **FR-005:** llamadas a Mantarraya usan contrato verificado y contexto autenticado/delegado suficiente para aplicar permisos reales del operador. No se inventan endpoints, claims, tablas, relaciones ni nombres de SP.
- **FR-006:** el SP es fuente de verdad para estado, roles, pantallas efectivas y motivo, según el contrato real. Debe incluir todos los estados aplicables, no sólo activos. La secuencia sigue `Controller → Repository → SP → tablas`; parámetros y restricciones SQL permanecen.
- **FR-007:** el backend redacta una respuesta determinista sólo a partir de la salida SP. Filas/resultados de acceso no vuelven al modelo.
- **FR-008:** casos de identidad ambigua, fuera de alcance y sin datos fallan de forma segura; la denegación no revela existencia.
- **FR-009:** no se permite escritura, cambio de permisos, SQL por IA, acceso DB del modelo, MCP o RAG documental.
- **FR-010:** mantener hasta tres conversaciones por operador autenticado; almacenamiento/política de retención debe cumplir decisión de producto y esquema `MARVIRTUAL` para objetos nuevos.
- **FR-011:** Angular usa HttpClient/modelos tipados dentro de `features/access-admin`, ruta y componentes existentes, mediante la configuración de entorno aprobada. No contiene credencial Foundry.
- **FR-012:** el proveedor usa endpoint/deployment/modelo/cuota suministrados, sin nuevo deployment. La clave es opcional en arranque, toma el valor de `FaroChat__Foundry__ApiKey` desde `.env.dev` Mac, no se imprime y no comparte setting con TPRefacciones.
- **FR-013:** registrar latencia/tokens y códigos técnicos sin PII, prompt/response ni resultados SQL.
- **FR-014:** pruebas desde Angular local contra DEV con datos ficticios: listar pantallas de Ana en HINEBA, explicar Inventario con motivo real SP, desambiguar dos Anas consultables, negar fuera de scope sin revelar existencia, rechazar cambios, e inducir 429 y errores SQL/Azure sin alucinación.

## 6. Fuera de alcance

- Producción, Azure deployment nuevo, cambios de modelo/deployment o cuota.
- Edición de permisos, roles, pantallas o cuentas.
- SQL generado por IA, acceso directo de Foundry/modelo a SQL, tools, MCP y recuperación RAG documental/vectorial.
- Otras preguntas fuera de listar pantallas/diagnosticar acceso; expandir intenciones exige actualización SDD.
- Reemplazar la autenticación Faro, cambiar login tradicional o crear API alternativa Mantarraya.
- Registrar prompts, PII o resultados completos en telemetría.

## 7. Criterios de éxito

- **SC-001:** listar pantallas de Ana en HINEBA muestra estado, roles y pantallas para todos los estados disponibles, sólo desde Mantarraya/SP y dentro del scope del operador.
- **SC-002:** diagnóstico de Inventario reproduce el motivo real del SP; si no existe motivo válido, la respuesta no lo inventa.
- **SC-003:** dos Anas visibles producen aclaración; usuario fuera de scope y usuario inexistente reciben denegación indistinguible.
- **SC-004:** petición de mutación no genera cambios; verificación SQL antes/después confirma cero escrituras.
- **SC-005:** usuario no administrador, sesión vencida, manipulación de identidad y acceso directo fuera de scope son rechazados por backend.
- **SC-006:** Foundry recibe intención mínima y nunca resultado de SP; salida malformada, 429, timeout, error Azure o SQL no produce una respuesta factual falsa.
- **SC-007:** las tres conversaciones, si existen, se recuperan aisladas; con ninguna, UI muestra vacío.
- **SC-008:** prueba E2E desde Angular local contra DEV; evidencia no contiene PII/secretos y reporta versión, latencia y tokens agregados.
- **SC-009:** en toda modificación de la interfaz del chat se conservan sin cambios visuales no autorizados la composición aprobada y los componentes/variantes exactos de PreClinic Angular: botones, íconos, colores, familia/peso/tamaño tipográficos, espaciados, bordes y estados. Para títulos, etiquetas, botones, enlaces, mensajes y placeholders se registra la clase/token exactos y se comprueba el color efectivo esperado/observado con `Computed → color` y `::placeholder`. Una captura parecida no basta; escritorio y móvil se comparan con el mismo navegador, tamaño y estado. Diferencia no autorizada = FAIL; comparación no ejecutada o evidencia insuficiente = BLOCKED.
- **SC-010:** todo cambio funcional del chat es «sin cambio visual» por defecto. SPEC, Plan y Tasks no autorizan rediseño. Sólo una aprobación específica del PO que nombre el elemento y el cambio permite modificarlo; la excepción no se extiende a otras piezas. Si falta la pieza o su referencia es ambigua, sólo esa parte queda bloqueada y el resto independiente puede continuar.
- **SC-011:** los estados visibles de historial, carga y error usan únicamente componentes/variantes ya definidos en la captura aprobada o PreClinic Angular. Si se requiere un estado o control visible sin referencia exacta, no se crea ni sustituye: Coordinator muestra al PO sólo esa pieza y las alternativas existentes antes de implementarla; el resto independiente puede continuar.
- **SC-012 (puerta de verificación, sin cambio funcional):** cada prueba obligatoria tiene en `tests/test-plan.md` capa, entorno, versión, cuenta/rol, datos/equipo, preparación/reinicio, resultado, evidencia y responsables. Antes de `READY_FOR_QA`, Development entrega candidato accesible exacto, cuentas por canal autorizado, fixtures sintéticos reiniciables y reproducción/smoke del mismo candidato. Antes de `IN_QA`, Tester verifica desde su entorno esos insumos y registra acuse en el `CURRENT_TASK.md` vigente con versión y enlace a matriz. La entrada a QA no tiene pruebas obligatorias bloqueadas por falta de preparación. El acuse no es resultado de prueba; cierre requiere que todos los casos obligatorios estén `PASS` en la capa acordada. No se eliminan casos ni se los difiere sin motivo y aprobación del PO.

## 8. Estado de implementación y bloqueos de retest

1. Development reporta implementación y despliegue DEV de la candidata r2; su `DEV_REPORT.md` conserva los detalles verificables y límites. Tester reporta resultados L3 parciales en el único `TEST_REPORT.md` vigente.
2. No se declara `READY_FOR_QA`/`IN_QA` por este cambio: falta reconfirmar la identidad accesible del candidato, proporcionar las tres identidades QA por canal autorizado, entregar fixtures/reset y harness reproducibles y completar las comprobaciones Development/acuse Tester enumeradas en Tasks y en la matriz.
3. La llamada real a Foundry DEV se acredita con el smoke sintético existente de Angular→API DEV (T027, Development PASS); no se repite si la evidencia cubre el flujo y deployment. Las pruebas de 429/timeout/5xx y SQL se reproducen en harness aislado, sin retirar la clave compartida ni provocar fallos en DB DEV compartida o producción. Tester revisa la evidencia de T027 como parte del QA independiente.

Esta actualización sólo hace ejecutable la preparación de QA y no modifica el diseño aprobado ni las preguntas/funciones de chat. Los resultados históricos de Developer y Tester permanecen en sus reportes existentes.
