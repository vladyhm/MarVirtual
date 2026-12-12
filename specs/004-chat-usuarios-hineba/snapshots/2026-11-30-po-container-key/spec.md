# SPEC 004 — Chat de Control de Accesos de Faro

**Estado:** DRAFT · **Nivel:** L3 · **Fecha/zona:** 2026-11-30, America/Mexico_City  
**Destino:** desarrollo y pruebas exclusivamente DEV.  
**Pantalla:** `/administracion-accesos` → `Asistente MarVirtualAI`.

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

- **FR-001:** el endpoint de chat estará en `RAG-MarVirtual` y autenticará cada operación con la sesión Faro; la ubicación/runtime real debe resolverse antes de implementación.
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
- **FR-012:** el proveedor usa endpoint/deployment/modelo/cuota suministrados, sin nuevo deployment. Credential backend DEV pendiente de ubicación segura.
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
- **SC-009:** comparación visual confirma el asistente conforme a la plantilla aprobada.

## 8. Bloqueos para implementación

1. `RAG-MarVirtual` no está en el workspace ni se encontró en proyectos locales revisados. Falta ubicarlo o definir repositorio/runtime, hosting y puerto local/DEV autorizado. No crear otra copia ni escoger tecnología sin aprobación.
2. No se encontró contrato Mantarraya que liste usuarios/pantallas o diagnostique acceso dentro del scope del operador. El SP de pantallas encontrado resuelve el usuario actual, no la consulta objetivo. Hay que definir/confirmar la frontera de autorización y contrato permitido sin inventar endpoint ni saltarse Mantarraya.
3. El source Mac/DEV y sus variables de contenedor no se pudieron comprobar porque SSH a `192.168.3.152:22` agotó tiempo en `Traer` y `Estado`; no editar API hasta obtener la comparación requerida. La clave deberá permanecer fuera del repositorio y ser capturada por el PO en `.env.dev` local de la Mac.
4. La evidencia actual sobre catálogo, SP de autorización para diagnóstico, acceso actual del admin y estructura de las tres conversaciones no acredita el contrato activo Mac/DEV. El esquema SQL y comportamiento de `.env.dev` deben verificarse después de restablecer SSH.

**Estado actual:** documentación revisada; Analyze identifica estos bloqueos críticos. No se cambió código, SQL, Azure, despliegues ni secretos. `READY_FOR_DEV` no alcanzado pese a la autorización de desarrollo en DEV, porque los destinos/contratos críticos están indefinidos.
