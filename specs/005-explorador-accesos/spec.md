# SPEC 005 — Explorador de accesos conversacional de Faro

**Feature:** `005-explorador-accesos`  
**Fecha/zona:** 2026-12-01 · America/Mexico_City  
**Estado:** CLOSED por excepción expresa del PO 2026-12-02 (`PO-005-CLOSE-001`); QA incompleta conservada · aprobación expresa del PO 2026-12-01  
**Nivel:** L3 · **Destino previsto:** DEV de la Mac; producción excluida  
**Pantalla:** `/administracion-accesos` → `Asistente MarVirtualAI`

**Aprobación acotada:** el PO solicitó explícitamente el 2026-12-01 la sección
visual «Entidades y sus relaciones» del nodo Figma `18:336`. Esta aprobación
cubre únicamente el bloque T027 de Plan/Tasks; no aprueba el resto del SPEC ni
autoriza cambios API/SQL.

**Aprobación funcional posterior:** el Product Owner indicó «Adelante con el
desarrollo» el 2026-12-01 para implementar el alcance completo de este SPEC en
DEV, incluidos Angular, Mantarraya compartida y los objetos SQL autorizados bajo
`MARVIRTUAL`. Producción queda excluida; se conserva la regla «sin cambio
visual» fuera de la excepción puntual T027.

## Objetivo

Ampliar el chat actual para que un administrador de Faro busque, liste y recorra
las relaciones del modelo E-R de accesos. El modelo E-R esperado es el diagrama
«Explorador de accesos» provisto por el PO; la estructura y las restricciones
efectivas se toman de `MarVirtualDb_Dev` y se contrastan con el diagrama antes de
definir cada consulta. El flujo no exige recorrer las entidades en un orden fijo.

El usuario puede iniciar por cualquiera de estas relaciones: Compañías ↔
Aplicaciones; Aplicaciones ↔ Pantallas; Pantallas ↔ Roles; Roles ↔ Usuarios;
Aplicaciones ↔ Usuarios; Usuarios ↔ Dispositivos. La respuesta presenta primero
lo pedido y luego ofrece una continuación pertinente si hay resultados.

## Escenarios de usuario y aceptación

### US1 — Consultar cualquier relación desde cualquiera de sus extremos (P1)

Como administrador de Faro, quiero preguntar en lenguaje natural por cualquiera
de las seis relaciones, en cualquier dirección, para explorar el catálogo sin
seguir un guion fijo.

**Prueba independiente:** preguntar cada relación en ambos sentidos y cotejar
cada resultado contra el SP y fixture sintético reiniciable.

1. **Dado** un administrador autorizado, **cuando** consulta Compañías →
   Aplicaciones o Aplicaciones → Compañías, **entonces** ve sólo las relaciones
   almacenadas en `CompanyApplications` para cada lado.
2. **Dado** un extremo válido de cualquiera de las otras cinco relaciones,
   **cuando** pregunta por el extremo relacionado, **entonces** recibe los
   elementos relacionados por la aplicación.
3. **Cuando** escribe «Todas», **entonces** recibe todas las filas que su
   autorización y la relación seleccionada permiten consultar; no amplía el
   permiso por instrucción del modelo.
4. **Cuando** hay resultados, **entonces** la respuesta contesta primero y
   después propone una continuación contextual, sin obligar a aceptarla.

### US2 — Buscar usuario y continuar la exploración (P1)

Como administrador, quiero buscar un usuario y luego elegir Roles, Aplicaciones
o Dispositivos, para consultar sólo la rama que me interesa.

**Prueba independiente:** buscar un usuario ficticio, responder «Roles» y cotejar
el resultado agrupado por aplicación; repetir con los otros dos seguimientos.

1. **Cuando** hay una coincidencia única, **entonces** muestra la cuenta con los
   identificadores mínimos necesarios y ofrece Roles · Aplicaciones ·
   Dispositivos como caminos de continuación.
2. **Cuando** hay homónimos, **entonces** solicita desambiguación antes de leer
   relaciones del candidato; no mezcla los resultados.
3. **Cuando** se elige Roles sin haber elegido aplicación, **entonces** agrupa
   los roles por aplicación. Si ya hay una aplicación elegida, limita los roles
   a ella.
4. **Cuando** cambia compañía, aplicación o entidad seleccionada, **entonces**
   descarta contexto incompatible o vuelve a pedir la selección.
5. Las aplicaciones se resuelven por los nombres/códigos exactos del catálogo;
   no se agregan alias Web/App. Si la pregunta no determina un registro de
   catálogo, pide sólo la aclaración necesaria.

### US3 — Separar membresía, roles, pantallas y dispositivos (P1)

Como administrador, quiero distinguir si un usuario está habilitado en una
aplicación, qué roles tiene y qué pantallas puede ver, para no confundir esas
relaciones.

**Prueba independiente:** fixture sintético con membresía activa sin roles,
roles sin pantalla efectiva, y más de un rol concediendo la misma pantalla.

1. **Cuando** consulta Usuarios ↔ Aplicaciones, **entonces** la respuesta
   identifica la membresía `ApplicationUsers` y su estado por separado de
   `Users.IsActive`, roles y pantallas.
2. **Cuando** recorre Usuario → Aplicación → Pantallas visibles, **entonces**
   reutiliza el cálculo canónico de acceso efectivo de SPEC 004 y cada pantalla
   aparece una sola vez aunque la concedan varios roles.
3. **Cuando** consulta Usuarios ↔ Dispositivos, **entonces** devuelve el estado
   `IsActive`, la versión `AppVersion` y la fecha `LastSeen` del registro activo.
   `LastSeen` es la fecha de la última alta/actualización por el flujo de
   registro de notificaciones y usa hora local del servidor SQL (`SYSDATETIME`),
   no UTC. Un registro no se presenta como sesión activa ni se atribuye a una
   aplicación sin relación en el esquema; nunca se devuelve `PushToken`,
   `InstallationId` ni credenciales.

### US4 — Manejo seguro de consultas (P1)

Como administrador, quiero saber si no hay resultados o si el sistema no pudo
consultar, sin recibir datos inventados ni confirmar datos fuera de mi alcance.

**Prueba independiente:** fixture autorizado, objeto inexistente, falta de
autorización, SP fallido y salida estructurada inválida del modelo.

1. **Cuando** una consulta autorizada no encuentra coincidencias, **entonces**
   recibe un estado de «sin resultados» distinto del error de consulta.
2. **Cuando** la sesión no tiene permiso o expira, **entonces** se rechaza antes
   de Foundry y SQL; no se confirma si existe el objeto consultado.
3. **Cuando** Foundry o SQL fallan, **entonces** el chat reporta error controlado
   y no inventa resultados.
4. **Cuando** el texto pide asignar, cambiar o revocar permisos, **entonces** se
   rechaza sin escribir datos.
5. Los listados excluyen registros marcados inactivos mediante columnas de
   estado existentes. Para entidades o relaciones sin columna de actividad,
   no se inventa ni presenta un estado; sólo se aplican los filtros activos
   disponibles en las entidades relacionadas.

### US5 — Sustituir el flujo independiente de diagnóstico de SPEC 004 (P1)

Como administrador, quiero obtener pantallas visibles sólo recorriendo Usuario
→ Aplicaciones → Pantallas visibles, para que haya una sola lógica de acceso.

**Prueba independiente:** inspección del producto candidato y recorrido funcional
por el explorador, con dos roles que conceden una misma pantalla.

1. El candidato ya no ofrece ni ejecuta `diagnosticar_acceso` como intención o
   flujo aparte; no queda una sugerencia independiente «¿Qué accesos tiene Ana?».
2. La información de pantallas se obtiene desde el explorador Usuario →
   Aplicaciones → Pantallas visibles, con la misma regla de acceso efectivo y
   sin duplicados.
3. La respuesta a una petición amplia de accesos debe pedir/recorrer las
   selecciones faltantes y no invocar el antiguo diagnóstico directo.

Este cambio pertenece a la implementación de SPEC 005. SPEC 004 está cerrada:
sus artefactos, cierre y dictamen QA se conservan como registro histórico; no se
reabren ni se reescriben.

### US6 — Ver el mapa de entidades en la cabecera (P2)

Como administrador de Faro, quiero ver en la parte superior del contenido las
seis entidades y relaciones para orientarme al explorar el chat.

**Prueba:** comparar con Figma `18:336` en web de escritorio y verificar el
autoajuste en viewport estrecho:
título, seis tarjetas, conectores, relación superior Aplicaciones ↔ Usuarios,
iconos y subtítulos. Es informativo, sin clics ni consultas al seleccionar
tarjetas.

1. Presenta Compañías, Aplicaciones, Pantallas, Roles, Usuarios y Dispositivos
   en el orden y composición de Figma.
2. Conserva la relación superior Aplicaciones ↔ Usuarios y los conectores.
3. Los subtítulos se muestran como contenido visual estático de referencia; no
   se presentan como conteos consultados en vivo.
4. No altera tarjetas administrativas, navegación ni chat.

### US7 — Consultar un dato de contacto de un usuario (P2)

Como administrador autorizado de Faro, quiero pedir el correo o teléfono de
una cuenta concreta para localizar el dato registrado, sin traer directorios
de contacto ni datos de otras cuentas.

**Prueba independiente:** consultar correo y teléfono por correo de usuario;
repetir por nombre ambiguo, elegir una cuenta y comprobar el campo solicitado.

1. Una pregunta que identifique un usuario y solicite teléfono/celular devuelve
   sólo el campo `security.Users.Phone`; una que solicite email/correo devuelve
   sólo `security.Users.Email`.
2. Sólo se consulta una cuenta activa, no bloqueada y no eliminada. Si la
   identidad no coincide, se informa que no hay un usuario activo coincidente.
3. Si el nombre encuentra varias cuentas, se pide elegir por `UserName` y no
   se revela teléfono ni correo antes de la selección. El seguimiento conserva
   el campo solicitado y consulta únicamente la cuenta elegida.
4. Si `Phone` es NULL o vacío, se indica «Teléfono no registrado»; no se
   presenta un resultado vacío como dato válido.
5. No se listan campos de contacto de múltiples usuarios. No se cambia el
   login, el diseño, los permisos ni los demás formatos del chat.

## Requisitos funcionales

- **FR-001:** El chat MUST consultar las seis relaciones del diagrama E-R en
  ambos sentidos, con inicio libre y sin catálogo de frases de usuario.
- **FR-002:** La intención estructurada MUST limitarse a una lista cerrada de
  entidades, relaciones, direcciones y filtros permitidos; texto natural no es
  una instrucción para SQL ni una fuente de autorización.
- **FR-003:** El backend MUST resolver códigos e identificadores contra el
  catálogo validado por SP. Luna no puede proponer `UserId`, IDs de otras
  entidades, permisos, joins, SQL, tablas o procedimientos.
- **FR-004:** Mantarraya autentica al operador y la API MUST verificar en cada
  solicitud el permiso vigente de chat Faro, incluidas continuaciones y
  llamadas directas. Sin permiso, la API rechaza antes del SP que trae datos.
  Un operador autorizado consulta cualquier compañía en modo sólo lectura; la
  compañía elegida es únicamente un filtro. El SP aplica las reglas de negocio
  de la relación, pero no decide la autorización del operador.
- **FR-005:** El backend MUST distinguir membresía en aplicación, estado de
  cuenta, roles y pantallas efectivas. Una pantalla concedida por varios roles
  se devuelve una sola vez.
- **FR-006:** El flujo Usuario → Aplicaciones → Pantallas visibles MUST usar el
  cálculo de acceso efectivo reutilizado de SPEC 004; no habrá una segunda
  función directa de diagnóstico.
- **FR-007:** Dispositivos MUST ser registros de `DeviceRegistrations`, no
  sesiones. Se excluyen registros inactivos y se proyectan sólo `IsActive`,
  `AppVersion` y `LastSeen`; este último se etiqueta como fecha de último
  registro/actualización de notificaciones, hora local SQL sin conversión a UTC.
  Respuesta y búsqueda excluyen `PushToken`, `InstallationId`, contraseñas y
  secretos.
- **FR-008:** «Todas» MUST limitarse al alcance del administrador y la relación
  consultada. No encontrar, no autorizar y no poder consultar son resultados
  diferentes, sin confirmar existencia a un usuario no autorizado.
- **FR-009:** Conversación MUST mantener el contexto necesario para seguimientos
  y restablecer selecciones incompatibles. Se conserva el máximo de tres
  conversaciones recientes por administrador aprobado en SPEC 004.
- **FR-010:** El chat MUST permanecer de solo lectura sobre usuarios, roles,
  aplicaciones, pantallas, compañías y dispositivos. No incluye alta, edición,
  asignación, baja o revocación.
- **FR-011:** Se reutiliza el chat Angular y Mantarraya `RAG-MarVirtual`; ningún
  endpoint se agrega a una API paralela ni se conecta Angular a SQL.
- **FR-012:** La vista MUST conservar exactamente el diseño y los componentes
  PreClinic/Faro aprobados. La interacción usa el composer y la conversación
  existentes; no se agregan controles ni se cambia estilo sin aprobación
  específica del PO.
- **FR-013:** Al implementar, eliminar el intent/code exclusivo de
  `diagnosticar_acceso` y su camino Angular/API si no tiene otros consumidores;
  conservar/refactorizar el cálculo compartido que usa el explorador. No
  eliminar SP o componentes compartidos que tengan otros consumidores.
- **FR-014:** Los endpoints actuales del chat continúan bajo
  `RAG-MarVirtual`. La operación de consulta reutiliza el endpoint existente;
  contrato final, cambios y compatibilidad se documentan antes de implementar.
- **FR-015:** Se agrega antes de las tarjetas y del chat el bloque visual
  «Entidades y sus relaciones» de Figma `18:336`, con seis tarjetas, sus
  conectores y la relación Aplicaciones ↔ Usuarios. Es informativo/no
  interactivo y no requiere endpoint. La excepción visual aprobada se limita a
  este bloque por T027.
- **FR-016:** Mantarraya revalida el permiso del operador en cada turno y
  llamada directa. Compañía/aplicación seleccionada sólo acota la consulta; no
  otorga permiso. Una revocación deniega el siguiente seguimiento.
- **FR-017:** Los listados excluyen registros marcados inactivos según las
  columnas de estado existentes. La membresía se distingue del estado del
  usuario. No se inventa ni presenta estado para roles/asignaciones sin campo
  de actividad; se filtran por los estados activos disponibles de las entidades
  relacionadas.
- **FR-018:** El catálogo de aplicaciones se usa con nombres/códigos actuales,
  sin alias manuales; incluye todas las aplicaciones activas del catálogo.
- **FR-019:** La pertenencia de compañía del operador no filtra compañías. Todo
  operador con permiso vigente de chat puede consultar cualquiera en modo
  sólo lectura; sólo la relación Compañía ↔ Aplicaciones usa
  `CompanyApplications` como filtro de consulta.
- **FR-020:** Mantarraya conserva contexto estructurado por operador y
  conversación, con expiración y limpieza al cerrar sesión. Seguimientos
  deterministas no llaman nuevamente a Foundry. Foundry recibe sólo el mensaje
  nuevo y, de ser necesario, una pista genérica; no recibe historial completo,
  IDs internos ni resultados/filas SQL.

- **FR-021:** Toda respuesta del Explorador aplica un estándar común a las seis
  entidades, sus seis relaciones en ambos sentidos, consultas directas y
  seguimientos. Mantarraya devuelve resultados estructurados y Angular usa una
  presentación reutilizable dentro de la burbuja de respuesta aprobada.
  Foundry interpreta la solicitud, sin recibir filas SQL ni producir la presentación.
- **FR-022:** El chat puede devolver `security.Users.Email` o
  `security.Users.Phone` sólo si la pregunta pide explícitamente ese campo para
  un usuario determinado. Mantarraya filtra cuentas activas, no bloqueadas y
  no eliminadas, resuelve homónimos antes de exponer el dato y nunca devuelve
  el campo de contacto no solicitado. La consulta se ejecuta con el SP
  autorizado bajo `MARVIRTUAL`; Foundry no recibe filas ni redacta la respuesta.
  `NULL`/vacío en `Phone` se informa como «Teléfono no registrado». No agrega
  endpoints ni controles visuales.

### Estándar de presentación del chat

1. **Encabezado.** Indica qué se encontró y el contexto de la consulta. Cada
   grupo aparece una vez. Cuando agrupar no aporta contexto, usa una lista simple.
2. **Resultados.** Presenta un elemento por línea con su nombre visible y los
   datos necesarios para distinguirlo. Los atributos comunes aparecen una vez
   dentro de su grupo. Los atributos variables se muestran por elemento o en
   subgrupos si mejoran la lectura. El estado de la entidad principal se mantiene
   separado del estado de cada resultado. Solo se muestran estados confirmados
   y permitidos por la consulta.
3. **Detalle bajo pedido.** Omite claves técnicas y rutas por defecto. Solo
   muestra las pedidas y permitidas, respetando las restricciones de cada entidad.
   Mantarraya agrupa por ID o por la identidad estable de la entidad en su ámbito,
   de manera que nombres iguales con identidades distintas no se fusionen.
   Ante ambigüedad, pide solo el dato que falta para elegir. Sin coincidencias,
   muestra un mensaje claro sin encabezados de resultados vacíos.
4. **Siguiente paso.** Sugiere una consulta relacionada solo cuando aporte valor
   y se pueda ejecutar con el contexto y el alcance disponibles.

En compañía → aplicaciones, el grupo es la compañía y las líneas son las
aplicaciones. En usuario → roles, se agrupan por aplicación cuando corresponda.
En rol → usuarios, pantalla → roles y usuario → dispositivos, las líneas son
respectivamente usuarios, roles concedentes y registros de dispositivo. La misma
regla cubre las direcciones inversas, los listados sin grupo y las pantallas
efectivas. Se mantienen los permisos y reglas de negocio y se reutilizan los
componentes, botones, colores y tipografía aprobados.

## Relaciones del modelo E-R

1. Compañías ↔ Aplicaciones: habilitaciones de `CompanyApplications`.
2. Aplicaciones ↔ Pantallas: pertenencia por `Screens.ApplicationId`.
3. Pantallas ↔ Roles: concesión por `RoleScreens` y `Roles.ApplicationId`.
4. Roles ↔ Usuarios: asignaciones de `UserRoles`, agrupadas por aplicación.
5. Aplicaciones ↔ Usuarios: membresías de `ApplicationUsers`, distintas de roles
   y pantallas.
6. Usuarios ↔ Dispositivos: `DeviceRegistrations.UserId`; es un registro, no una
   sesión.

Las relaciones anteriores son conceptuales y se derivan del diagrama del PO.
El detalle de las FK/PK verificadas y la brecha de compañía-usuario están en
`research.md` y `data-model.md`; no se agregan relaciones no presentes en DEV.

## Exclusiones

- Escrituras o administración de cuentas/accesos, roles, aplicaciones,
  compañías, pantallas o dispositivos.
- Cambios a producción, otros servicios Azure, claves Foundry, `.env.dev`,
  `vision-model`, MCP, RAG documental y conexiones SQL desde navegador.
- Reabrir o reescribir los artefactos de SPEC 004 cerrada.
- Crear scopes por compañía o una relación Usuario ↔ GeneralCompany que no esté
  respaldada por el modelo real y aprobada por el PO.

## Criterios de éxito medibles

- **SC-001:** Las doce direcciones (ambos sentidos de las seis relaciones)
  coinciden con el resultado del SP/fixture sintético.
- **SC-002:** El camino Compañías → Aplicaciones funciona con un caso de
  continuación y no incluye aplicaciones ligadas sólo a otra compañía.
- **SC-003:** Buscar un usuario y continuar con «Roles» conserva al sujeto y
  agrupa roles por aplicación; homónimos se resuelven sin mezclar identidades y
  los nombres/códigos de aplicación usan el catálogo sin alias.
- **SC-004:** No se confunden membresía, roles o pantallas; no hay pantallas
  repetidas aunque varios roles las concedan.
- **SC-005:** Consultas de dispositivo no devuelven tokens y nunca afirman una
  sesión activa.
- **SC-006:** Una prueba sin permiso, una sin coincidencias y una falla de SP se
  distinguen sin filtrar existencia ni fabricar resultados.
- **SC-007:** El flujo anterior `diagnosticar_acceso` desaparece y las pantallas
  se consultan a través del explorador.
- **SC-008:** 100 % de pruebas obligatorias en PASS antes de recomendar cierre;
  cualquier bloqueo mantiene el SPEC abierto hasta decisión expresa del PO.
- **SC-009:** El bloque web coincide con Figma `18:336` en escritorio y se
  autoajusta a ventanas estrechas sin superponer contenido ni desbordar la
  página. Conserva el orden y hace accesibles las seis tarjetas; no implica una
  aplicación móvil nativa ni autoriza rediseño.
- **SC-010:** El operador autorizado consulta varias compañías; sin permiso y
  después de una revocación las consultas se deniegan también en API/seguimiento.
- **SC-011:** Seguimientos deterministas conservan sujeto sin otra llamada a
  Foundry; el contexto caduca y no se filtran IDs ni resultados al modelo.
- **SC-012:** Los listados aplican estados activos disponibles y no inventan
  estados para entidades sin columna de actividad.

- **SC-013:** Tester comprueba FR-021 desde Angular contra DEV en ambas direcciones
  de las seis relaciones, tanto con consultas directas como con seguimiento.
  Verifica grupos múltiples, lista simple, atributos comunes y variables, estados
  separados, homónimos, detalle permitido y denegado, cero resultados y sugerencias
  ejecutables. Coteja los datos con el contrato de Mantarraya y verifica la
  fidelidad de los componentes aprobados.

## Decisiones técnicas pendientes

- Se propone reutilizar la política de sesión global `ELFARO/FARO_ADMIN` que
  protege el chat actual; las restricciones por compañía no se inventarán.
- El catálogo DEV consultado contiene `ELFARO`, `HINEBA`, `HINEBAAPP`,
  `REVANNCHA`, `TPREFACCIONES` y `TURNNO`; se usa sin alias manuales.
- Q-005: validado en DEV mediante metadata y definición del SP, sin consultar
  filas de dispositivos. `IsActive` es `bit`, `AppVersion` es `nvarchar(20)` y
  `LastSeen` es `datetime2`; `security.DeviceRegistration_Upsert` actualiza
  `LastSeen` con `SYSDATETIME()` tanto al insertar como al actualizar. El
  endpoint `POST /api/Auth/users-devices-registration` invoca ese SP por medio
  de `AuthRepository`. Excluir inactivos, tokens e identificadores de
  instalación; el registro no representa una sesión.

## Aceptación funcional autónoma

- **SC-014:** Tester puede ejecutar y repetir la suite diaria con la candidata
  identificada, datos sintéticos reiniciables y reporte por caso, desde su
  entorno. No requiere presencia, navegador, sesión Google ni credenciales del PO.
- Mantarraya se prueba con SQL aislado y controles reales de acceso lógico.
  Angular se prueba con su componente real y respuestas controladas. La suite
  conserva por separado los resultados funcionales y el cotejo visual.
- Google real se verifica en una integración separada con responsable y
  evidencia propia. Una sesión sintética acredita la capa probada y no
  demuestra el inicio real con Google. Una condición de cierre general por
  Google requiere aceptación específica del PO.
- **SC-015:** las consultas «Dame el teléfono de <usuario>» y «Dame el email
  de <usuario>» devuelven sólo el campo pedido para la cuenta activa
  identificada; homónimos requieren selección antes de revelar el dato y el
  teléfono no registrado se comunica explícitamente.
