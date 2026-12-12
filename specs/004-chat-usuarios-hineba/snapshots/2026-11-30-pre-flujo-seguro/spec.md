# SPEC 004 — Consulta de usuarios y accesos de HINEBA con MarVirtualAI

**Feature Branch:** `004-chat-usuarios-hineba`  
**Fecha:** 2026-11-30 (America/Mexico_City)  
**Estado:** DRAFT — pendiente de respuestas y aprobación PO  
**Nivel:** L3 — consulta de identidad, permisos y pantallas mediante una API compartida y un servicio externo de IA.  
**Destino:** Angular local `MarVirtualWeb/`, Mantarraya desde `D:/Proyectos/API_dev`, SQL Server DEV en Mac mini y Microsoft Foundry (se configurará con el PO; destino DEV por confirmar).

## 1. Objetivo

Habilitar el área **Asistente MarVirtualAI** de `/administracion-accesos` para que un administrador Faro autenticado y autorizado pregunte por usuarios y accesos de cualquiera de las aplicaciones administradas, comenzando con **«Tráeme los usuarios de HINEBA y a qué tienen acceso»**. Mantarraya autoriza la consulta, obtiene por procedimientos almacenados sólo los datos de la aplicación solicitada y usa Microsoft Foundry para redactar una respuesta legible.

El chat no otorga permisos ni ejecuta acciones administrativas. Los resultados reflejan los datos devueltos por DEV y deben poder distinguirse de texto generado por el modelo.

## 2. Decisiones confirmadas por el PO

- La pantalla está dentro de `/administracion-accesos`, en el área existente **Asistente MarVirtualAI**.
- La pregunta inicial de producto es consultar usuarios de HINEBA y sus accesos.
- Sólo administradores con acceso a Administración de accesos podrán consultar información de todas las aplicaciones administradas. La API debe validar esa autorización en cada solicitud; la ruta/menú visibles no son autorización.
- Se incluyen usuarios de todos los estados, mostrando estado, roles y pantallas.
- El PO quiere conservar/mostrar únicamente las tres conversaciones más recientes por administrador. Si hay menos, se muestran las disponibles; si no existen, se muestra el estado vacío.
- El chat actúa en el contexto de identidad y rol del administrador que inició sesión y entró al chat. No se agrega un permiso nuevo de consulta por aplicación; la API deriva identidad/rol de la sesión, no de datos enviados por Angular o Foundry.
- El PO configurará Microsoft Foundry junto con el equipo durante la implementación. No se ha elegido ni verificado recurso, proyecto, deployment ni mecanismo de identidad/configuración.
- El flujo conceptual aprobado es: MarVirtualWeb envía pregunta y sesión autenticada → API valida autorización y aplicación del catálogo → Foundry puede solicitar la herramienta conceptual `consultarUsuariosYAccesos(applicationCode)` → API valida/ejecuta la consulta de sólo lectura mediante SP → SQL DEV → API devuelve datos a Foundry para redactar → Angular presenta respuesta.
- El usuario de la sesión nunca se entrega a Foundry como credencial. Foundry no se conecta a SQL ni a la API directamente.
- La Constitución y el runbook obligan a desarrollar API en `D:/Proyectos/API_dev`, comparar la versión activa de Mac mediante `Mantarraya-Dev.ps1 -Accion Traer`, preparar candidato antes de despliegue y verificar integración desde Angular contra la API DEV.
- No se autoriza producción ni cambio directo de SQL durante este borrador. El diseño de cualquier SP/migración será entregable separado, sujeto a aprobación y aplicación ordenada en DEV.
- La solución debe seguir Angular y las convenciones/componentes visuales de `Plantilla/angular`; no añadir dependencias sin aprobación ni importar lógica o contenido de demostración.

## 3. Propuestas por validar

- Admitir sólo códigos de aplicación existentes/activos en el catálogo confirmado; la API valida cada aplicación solicitada y jamás acepta acceso a aplicaciones ajenas al catálogo/alcance del administrador. No permitir SQL arbitrario ni delegar autorización a Foundry.
- Entregar a Foundry sólo filas y campos aprobados, sin hashes, sales, credenciales, tokens, secretos ni información de otras aplicaciones.
- Mantener autorización en API y validaciones/reglas de datos en SP, con flujo `Controller → Repository → SP → tablas`. Sin SQL directo en Angular ni reglas de negocio duplicadas en API.
- Conservar tres conversaciones recientes y asociarlas únicamente al administrador autenticado. Si hay menos, mostrar las que existan; sin datos, mostrar estado vacío. El almacenamiento, caducidad y campos del historial siguen pendientes de decisión; no se presupone persistencia en navegador ni SQL.
- Renderizar la respuesta en el panel conversacional existente; incluir estados vacío, carga, error y respuesta. No usar valores de ejemplo como datos reales.
- La capacidad de los administradores que entran a `/administracion-accesos` para consultar todas las aplicaciones está confirmada por el PO. Se reutiliza identidad/rol vigente; Development debe verificar cómo lo representa Mantarraya activa. No se crea una autorización adicional por aplicación.
- El resultado deberá identificar que corresponde a HINEBA y la fecha de consulta. La forma exacta (tabla/lista y paginación) queda por decidir.

## 4. Fuera de alcance

- Administración, alta, modificación, bloqueo o eliminación de usuarios, roles, pantallas o membresías.
- Consulta agregada entre aplicaciones en una sola respuesta, salvo decisión posterior; cada consulta se ejecuta por aplicación y conserva aislamiento.
- MCP, RAG, indexación/vectorización, recuperación de documentos, respuestas basadas en conocimiento externo, herramientas generales o ejecución de SQL arbitrario.
- Conversación con escritura, acciones automáticas o llamadas a herramientas distintas de la consulta de sólo lectura aprobada.
- Cambios a login, renovación, cierre, autorización general de otras aplicaciones, producción, Azure de producción, secretos, `.env.dev`, infraestructura o servicio Foundry hasta que el destino y configuración estén aprobados.
- Reutilizar como funcionalidad el historial, estadísticas o ejemplos clínicos de Preclinic.
- Historial mayor a las tres conversaciones recientes por operador.

## 5. Escenarios y criterios de aceptación

### Historia 1 — Consultar usuarios y accesos de una aplicación (P1)

Como administrador Faro autenticado, quiero pedir usuarios y accesos de una aplicación administrada (iniciando con HINEBA) para revisar el resultado sin salir del área de administración.

**Prueba independiente:** iniciar sesión como operador autorizado, enviar la pregunta, verificar que la respuesta se compone con filas devueltas por el SP autorizado y se muestra en el chat.

**Aceptación:**

1. Dada una sesión vigente, Mantarraya deriva la identidad/rol del administrador y comprueba el acceso existente al chat antes de invocar Foundry. Cuando Foundry solicite la herramienta, la API valida el código de aplicación antes de ejecutar el SP.
2. El servidor consulta sólo la aplicación identificada y entrega únicamente campos aprobados; ni el usuario ni el modelo pueden ampliar el alcance mediante instrucciones o parámetros manipulados.
3. Se incluyen usuarios de todos los estados, y la respuesta identifica aplicación/estado y presenta roles y pantallas devueltos; no inventa datos ausentes del resultado estructurado.
4. Sin filas, se muestra estado vacío; ante error de API/SQL/Foundry, se informa fallo sin exponer excepción, SQL, prompts del sistema ni secretos.
5. Usuario sin rol de administrador, sesión vencida o acceso por URL/API directa no autorizado no consulta datos; el servidor deniega aunque Angular oculte controles.
6. Cualquier intento de escritura o de incluir una aplicación desconocida/inactiva se rechaza; las consultas de aplicaciones distintas permanecen aisladas y no mezclan datos.

### Historia 2 — Interactuar desde el asistente integrado (P2)

Como operador Faro, quiero ver el chat en la pantalla existente para enviar una pregunta y leer la respuesta conservando la interfaz aprobada.

**Prueba independiente:** revisar el flujo en escritorio y móvil en `http://localhost:4200/administracion-accesos`; comparar estructura visual con plantilla y comprobar estados de interacción.

**Aceptación:**

1. Se conserva la pantalla, ruta y tarjeta del asistente; el formulario es accesible por teclado, muestra envío/carga/error/vacío y evita envíos duplicados durante una petición.
2. Se usan piezas y recursos existentes de `Plantilla/angular`; no aparecen conversaciones ficticias, estadísticas demo ni elementos inventados. El historial muestra como máximo las tres conversaciones acordadas.
3. La solicitud se realiza por servicio Angular `HttpClient` a Mantarraya vía proxy `/api`, con sesión autenticada; los componentes de presentación no invocan la API directamente.

## 6. Requisitos funcionales y de seguridad

- **FR-001:** Mantarraya debe aceptar una pregunta de chat sólo con sesión Faro vigente y rol/contexto administrativo del usuario autenticado, comprobados desde la sesión en cada solicitud. No se agrega permiso específico por aplicación.
- **FR-002:** El contrato conversacional debe enviarse por HTTP en el cuerpo; credenciales sólo en el mecanismo de sesión autorizado y nunca en URL. El nombre/ruta del endpoint, DTOs y errores quedan por determinar a partir del inventario vigente.
- **FR-003:** El orquestador de API debe ofrecer a Foundry únicamente la herramienta de consulta de sólo lectura aprobada. Tras recibir la solicitud de herramienta, Mantarraya valida `applicationCode` contra el catálogo permitido antes de invocar el SP. La pregunta inicial/criterio primario es HINEBA.
- **FR-004:** Toda lectura de datos se ejecuta en Mantarraya con `Controller → Repository → SP → tablas`, usando parámetros. El SP debe filtrar la aplicación validada y proyectar sólo los campos aprobados. No se permiten consultas SQL desde Angular ni SQL arbitrario desde el modelo.
- **FR-005:** El esquema y relaciones exactas para usuarios, membresías, roles y pantallas por aplicación deben verificarse contra API activa y SQL DEV antes de diseñar el SP; para HINEBA, el PO identificó conceptualmente `Users`, `ApplicationUsers`, `UserRoles`, `Roles`, `RoleScreens` y `Screens`, lo que no certifica columnas, cardinalidades ni joins.
- **FR-006:** La respuesta de Foundry debe basarse sólo en el resultado de la herramienta para datos de usuario/acceso. La API debe evitar que texto del usuario se trate como política/instrucción con mayor autoridad que la autorización del servidor.
- **FR-007:** La API debe denegar sesión inválida o rol/contexto sin acceso al chat antes de revelar datos o invocar Foundry; debe rechazar códigos de aplicación desconocidos/no permitidos antes del SP.
- **FR-008:** La consulta no podrá mutar datos. Intentos de alta, cambio, bloqueo, baja o asignación de rol deben rechazarse y no existir herramientas de escritura en este SPEC.
- **FR-009:** Angular presentará carga, respuesta, vacío y error; bloqueará envíos concurrentes y ofrecerá el control de interfaz ya establecido por la plantilla. Angular no decide autorización.
- **FR-010:** La solución conservará como máximo tres conversaciones recientes por administrador. Si hay menos, mostrará las existentes; si no hay ninguna, mostrará vacío. Antes de implementar deberá definirse dónde/cómo se guardan y su expiración. No se conserva historial ilimitado.
- **FR-011:** La solución no añadirá RAG, MCP ni nuevas dependencias tecnológicas mientras no exista una decisión aprobada para ello.
- **FR-012:** Los logs/evidencias no contendrán tokens, secretos, datos completos de usuarios sin necesidad ni respuesta sensible fuera de canales autorizados. El esquema de telemetría y retención debe precisarse antes de implementación.
- **FR-013:** La prueba de acceso deberá incluir solicitud directa/manipulada a Mantarraya, no sólo navegación desde Angular.

## 7. Criterios de éxito verificables

- **SC-001:** Un operador autorizado obtiene una respuesta cuya lista de usuarios/roles/pantallas corresponde al resultado estructurado del SP de HINEBA, validado caso por caso en DEV.
- **SC-002:** Usuario sin sesión vigente o rol/contexto administrativo recibe denegación desde API antes de Foundry/SP; no se revelan resultados.
- **SC-003:** Consultas de dos aplicaciones devuelven sólo las membresías de cada una; aplicaciones desconocidas/inactivas y acciones de escritura se rechazan sin modificar SQL ni revelar datos ajenos.
- **SC-004:** Los casos de fallo de Foundry, API, SQL, lista vacía y timeout muestran estado comprensible sin exponer secretos ni datos técnicos sensibles.
- **SC-005:** Tester completa QA L3 desde Angular local usando proxy `/api` contra la imagen/version declarada de Mantarraya DEV. La compilación o Swagger por sí solos no satisfacen este criterio.
- **SC-006:** La revisión visual identifica para cada elemento reutilizado su fuente de plantilla y no detecta contenido ficticio de demo en la aplicación.

## 8. Dependencias, restricciones y riesgos

- Dependencias críticas: snapshot/versión activa de Mantarraya en Mac; mapeo a Docker verificado; regla/código verificables del administrador Faro; contratos/tablas/SP exactos en DEV; configuración de Foundry por definir con el PO; almacenamiento/caducidad del historial de tres conversaciones; campos/volumen y comportamiento de lista definidos.
- Riesgo de exposición: el modelo no es frontera de autorización. El aislamiento se aplica antes de exponer filas al modelo y en la API, y se prueba con prompts adversariales y solicitudes directas.
- Riesgo de respuesta inexacta: estructurar y limitar datos recuperados; el modelo no inventa hechos. Mostrar los datos con estructura determinista junto con explicación generada si se aprueba ese modo.
- Límite operativo: API se desarrolla en `D:/Proyectos/API_dev`; DEV corre en Mac mini. No editar código del contenedor ni copias API de HINEBA/Faro.

## 9. Glosario y registro de decisiones

- **Operador Faro:** identidad interna con sesión y autorización de consulta emitida/verificada por Mantarraya.
- **Acceso HINEBA:** pertenencia/roles/pantallas que defina el modelo vigente y devuelva el SP confirmado.
- **Herramienta:** función acotada disponible al orquestador; nombre conceptual confirmado por PO: `consultarUsuariosYAccesos(applicationCode: "HINEBA")`.
- **Confirmado:** pantalla/ruta; administradores que alcanzan esa pantalla pueden consultar todas las aplicaciones; el chat usa identidad/rol del administrador autenticado sin permiso adicional por aplicación; incluir todos los estados y mostrar estado, roles y pantallas; historial de máximo tres conversaciones por administrador, mostrar las que existan o vacío; configuración de Foundry se decidirá con PO; no escritura.
- **Propuesto:** asociaciones de historial por operador y mostrar conversaciones como lista visual siguiendo el panel lateral de plantilla; validar aplicaciones desde catálogo activo; resultados estructurados más síntesis del modelo.
- **Pendiente/bloqueante:** cómo se representa técnicamente en Mantarraya el rol del administrador autenticado; almacén/caducidad/campos del historial; catálogo de aplicaciones y criterio de validez; campos de usuario (incluido si correo se muestra); respuesta tabular/paginación; Foundry resource/project/deployment/configuración; endpoint, contrato, SP y joins exactos; inventario comparado con Mac y DEV. La búsqueda visual del historial y su filtrado funcional siguen por decidir.

