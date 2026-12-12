# Plan — SPEC 005 Explorador de accesos

**Estado:** CLOSED por excepción PO (`PO-005-CLOSE-001`); no equivale a `QA_PASSED` · **Nivel:** L3 · **Destino:** DEV de Mac únicamente  
**Fecha/zona:** 2026-12-01 · America/Mexico_City  
**Pantalla:** `MarVirtualWeb/` · `/administracion-accesos`.

## Resumen

Extender el chat de Faro para recorrer, desde cualquier extremo y en lenguaje
natural, las seis relaciones confirmadas por el diagrama E-R del PO y
contrastadas con PK/FK de `MarVirtualDb_Dev`. Reutilizar Mantarraya Auth,
`RAG-MarVirtual`, el deployment `faro-chat`, historial existente, política de
Faro y cálculo de acceso efectivo de SPEC 004. Mantener sólo lectura. Q-001 a
Q-005 tienen decisión funcional del PO; Q-005 está verificada en DEV por
metadata y definición de SP, sin leer filas personales ni tokens. La autorización
PO para desarrollar el SPEC se registró el 2026-12-01. T006 cubre las seis relaciones y
la puerta `READY_FOR_DEV` quedó satisfecha tras completar T002–T005 y la matriz
de pruebas. El soporte de contexto inexistente se resuelve con la tabla/SP bajo
`MARVIRTUAL` ya incluidos en el alcance aprobado.

**Autorización acotada:** el PO solicitó explícitamente el 2026-12-01 la sección
visual de Figma `18:336`. T027 es independiente y puede ejecutarse sin activar
las consultas del explorador; el resto del SPEC permanece DRAFT.

## Contexto técnico

| Área | Decisión del plan |
|---|---|
| Angular | Angular 22, standalone, TypeScript estricto, Signals/RxJS y `HttpClient` existentes en `MarVirtualWeb/`; sin nuevas librerías. |
| API | .NET 8, proyecto compartido `D:\Proyectos\API_dev\Mantarraya.Auth.Api`; toda ruta/chat permanece en `RAG-MarVirtual`. |
| Contrato existente | Extender `POST /api/RAG-MarVirtual/chat`; mantener POST body-only y autenticación Bearer. Conservar `conversations/list` y `conversations/open` salvo necesidad aprobada. |
| Foundry | Reutilizar la configuración/deployment DEV existente (`faro-chat`, Responses v1). No crear proyecto, deployment, secreto o API paralela. Luna produce sólo intención estructurada. |
| Autorización API | Mantarraya autentica al operador y la API verifica en cada solicitud el permiso vigente de chat Faro, incluyendo seguimientos y llamadas directas. Si falta o fue revocado, deniega antes del SP de datos. El permiso no restringe por compañía. |
| SQL | SQL Server `MarVirtualDb_Dev`; Controller → Repository → SP → tablas. Consultas parametrizadas, de sólo lectura. El SP aplica reglas de negocio de la relación y filtros (por ejemplo, qué apps están habilitadas para una compañía); la decisión de permitir/rechazar la operación pertenece a Mantarraya. |
| Persistencia | `ChatConversations`/`ChatMessages` sólo almacenan dueño, título, mensajes e intención; no persisten selección estructurada. Añadir `MARVIRTUAL.ChatConversationContext` con selección tipada, pertenencia operador/conversación, relación/candidatos pendientes y expiración. SP parametrizados de lectura/upsert/limpieza revalidan Faro; logout de Faro limpia el contexto. Exigir script idempotente/reversión antes de desplegar. |
| Pruebas | Unit/contract en API, integración SP contra DEV y E2E Angular → proxy `/api` → Mac `mantarraya-dev`; Tester L3 independiente desde navegador. Incluyen consulta autorizada de dos compañías y revocación del permiso entre turnos. |
| Producción | Excluida. Sin Azure nuevo, cambio de `.env.dev`, secretos o SQL productivo. |

## Comprobación de Constitución

- Cumple reutilización Angular/Mantarraya, sin API paralela ni SQL desde UI.
- Cumple autorización de servidor por operación y regla SP como fuente de verdad.
- **Cambio visual acotado aprobado:** agregar únicamente la sección «Entidades y
  sus relaciones» conforme a Figma `18:336`. El resto conserva el diseño y
  componentes aprobados; no modificar estilos, colores, tipografía, iconos,
  layout, historial o composer fuera del nuevo bloque. Opciones y aclaraciones
  del chat siguen como contenido de mensajes, sin botones.
- La regla visual se aplica al cambio completo. Desarrollo registra recortes y
  colores computados/tipografía esperados/observados, aunque el criterio sea
  «sin cambio visual».
- L3 por autenticación/autorización, datos personales, despliegue API y lectura
  de metadatos de dispositivos.
- Sin cierre técnico por compilación. Requiere QA independiente y orden expresa
  del PO, salvo excepción documentada.

## Mapa de implementación

| Flujo | Angular actual | Plantilla aprobada | API | SP/DB DEV | Estado comprobado |
|---|---|---|---|---|---|
| Chat e historial | `features/access-admin/pages/access-admin-page.ts/.html`; `access-admin-chat.service.ts`; `models/access-admin-chat.models.ts` | `Plantilla/angular/src/app/features/pages/ai-automation/ai-assistant/ai-assistant.component.html`; composer, mensajes, historial y botones ya aprobados. Faro usa `form-control`, `input-group`, `btn-primary`, `ti ti-send`, burbujas `bg-light`/`bg-primary`. | `POST /api/RAG-MarVirtual/chat`, `POST /conversations/list`, `POST /conversations/open` | `Chat_AssertFaroAdmin`, `Chat_QueryUserAccess`, SP de historial | Existen en código DEV revisado; volver a comparar Mac antes de cambiar API. |
| Compañías ↔ Aplicaciones | misma página y servicio | sin cambio visual; mismo composer y mensajes | mismo `/chat`; API valida permiso vigente antes del SP | `security.GeneralCompanies`, `security.CompanyApplications`, `security.Applications`; no SP lectura encontrado | PK/FK verificadas; consulta de lectura pendiente. El operador autorizado puede filtrar por cualquiera de dos compañías. |
| Aplicaciones ↔ Pantallas | misma página y servicio | sin cambio visual | mismo `/chat` | `security.Applications`, `security.Screens`; `security.Auth_GetUserScreens` no equivale a todo este acceso | FK verificada; SP genérico no encontrado. |
| Pantallas ↔ Roles | misma página y servicio | sin cambio visual | mismo `/chat` | `security.Screens`, `security.RoleScreens`, `security.Roles` | FKs/PK verificadas; SP de lectura no encontrado. |
| Roles ↔ Usuarios | misma página y servicio | sin cambio visual | mismo `/chat` | `security.Roles`, `security.UserRoles`, `security.Users`; app requerida | FKs/PK verificadas; SP de lectura no encontrado. |
| Aplicaciones ↔ Usuarios | misma página y servicio | sin cambio visual | mismo `/chat` | `security.Applications`, `security.ApplicationUsers`, `security.Users`; sin asociación a `GeneralCompanies` | FKs/PK verificadas; SP de lectura no encontrado. |
| Usuarios ↔ Dispositivos | misma página y servicio | sin cambio visual | mismo `/chat`; API valida permiso vigente antes del SP | `security.Users`, `security.DeviceRegistrations`; `DeviceRegistrations_GetActiveFcmTokensByUser` retorna token y no se reutilizará | DEV confirmó `IsActive` (`bit`), `AppVersion` (`nvarchar(20)`) y `LastSeen` (`datetime2`). `DeviceRegistration_Upsert` escribe `LastSeen=SYSDATETIME()` en alta/actualización; es hora local SQL del último registro de notificaciones. Excluir inactivos, `PushToken` e `InstallationId`; no es sesión. T006 incluye ambos sentidos. |
| Usuario → Aplicaciones → Pantallas visibles | misma página y servicio | sin cambio visual | mismo `/chat`; autorización reevaluada por Mantarraya antes de cada SP | `MARVIRTUAL.Chat_QueryUserAccess` es único cálculo del chat; debe ser canónico y deduplicar en SP | Existe pero se basa en intents antiguos; requiere refactor y prueba de paridad. |
| Sección «Entidades y sus relaciones» | `access-admin-page.html` antes de las tarjetas/chat; componente `features/access-admin/components/entity-relationships/` | Figma node `18:336`; variantes Tabler existentes de Plantilla Angular; sin SVG/assets nuevos | Ninguno | Ninguno; subtítulos son copy estático de diseño, no conteos vivos | Aprobación PO acotada, sólo T027. |

### Especificación visual de la sección aprobada

Captura: Figma `1:40`, nodo de sección `18:336`. Composición: tarjeta blanca con
borde `#e5e7eb`, radio 8px y padding 25px; encabezado uppercase Instrument Sans
Medium 12px/16px, tracking 0.2px, `#4b5563`; seis tarjetas en fila en desktop,
fondo `#f8f9fb`, borde `#e5e7eb`, radio 8px, padding 17px; nombre Wix Madefor
Display Semibold 15px/22px `#1a1b22`; subtítulo Instrument Sans Medium 12px/16px
`#4b5563`; chip Aplicaciones ↔ Usuarios Instrument Sans Medium 12px/16px
`#1e40af`. Usar iconos Tabler exactos de Plantilla Angular: relación superior
`ti-link`; compañía `ti-building`; aplicaciones `ti-apps`; pantallas
`ti-device-desktop`; roles `ti-license`; usuarios `ti-users-group`; dispositivos
`ti-devices`; conectores `ti-arrows-left-right`. Copiar al subconjunto CSS local
sólo glifos disponibles en
`Plantilla/angular/src/assets/icons/tabler-icons/webfont/tabler-icons.css`; no
añadir fuentes/librerías. En viewport estrecho el sitio web debe autoajustar la
sección sin desbordar la página; conserva el orden y permite recorrer las seis
tarjetas horizontalmente dentro de su propio contenedor cuando no caben. No se
desarrolla aplicación móvil nativa ni se requiere frame móvil Figma; tampoco
autoriza rediseño. El texto/count-copy es estático,
igual al diseño, no representa resultados vivos ni introduce un servicio.

### Mapa visual obligatorio (sin cambio visual)

La captura base aprobada es la composición Faro de
`codex-clipboard-2598a86d-9abc-49b8-9614-4f8a9788c3d7.png`; la captura
`codex-clipboard-22227098-0cca-4fd0-9170-3fd2f2d5765b.png` identifica además el
fondo de las tarjetas de historial. Son referencias de comparación, no permiso
para rehacer la pantalla. En cada artefacto de Development se conservarán los
originales y se anotarán los viewports web de escritorio y estrecho; no se
requiere una app móvil nativa ni una referencia móvil de Figma.

| Pieza afectada por contenido dinámico | Implementación Faro exacta | Fuente PreClinic Angular | Decisión visual |
|---|---|---|---|
| Búsqueda del historial | `access-admin-page.html`, `input.form-control` | `ai-assistant.component.html`, input `form-control` de historial | Sin cambio visual; mismo texto/estado aprobado |
| Elemento de conversación | `h3.fs-14.mb-1.text-muted.text-truncate`, `span.fs-12.text-muted`, link/card | `ai-assistant.component.html`, link `d-block p-3 border-bottom bg-light-subtle` | Conservar clases Faro actuales y fondos aprobados |
| Encabezado del asistente | `avatar avatar-md bg-primary-subtle text-primary rounded-circle`; badge de solo lectura existente | `.ai-assistant.component.html`, avatar/message-chatbot con clases indicadas | Sin cambiar icono, color, tamaño o forma |
| Respuesta del asistente | `bg-light rounded-3 p-3 ai-msg ai-assistant-message` | `bg-light rounded-3 p-3 ai-msg` | Conservar clase, color computado y tipografía actuales |
| Pregunta del administrador | `bg-primary text-white rounded-3 p-3 ai-msg` | `bg-primary text-white rounded-3 p-3 ai-msg` | Conservar clase, color computado y tipografía actuales |
| Composer | `form.input-group`; `input.form-control` | `.ai-assistant.component.html`, `input-group` + `form-control` | Sin nuevos controles; placeholder existente y tokens conservados |
| Enviar | `button.btn.btn-primary` + `i.ti.ti-send` | `button.btn.btn-primary` + `i.ti.ti-send` | Variante exacta de plantilla, sin sustitución |
| Entidades y sus relaciones | Sección `entity-relationships` | Nodo Figma `18:336`; clases Tabler `ti-link`, `ti-building`, `ti-apps`, `ti-device-desktop`, `ti-license`, `ti-users-group`, `ti-devices`, `ti-arrows-left-right` del paquete de plantilla | Excepción visual aprobada únicamente para T027 |

Archivos fuente: `MarVirtualWeb/src/app/features/access-admin/pages/
access-admin-page.html`, `access-admin-page.scss`, y
`Plantilla/angular/src/app/features/pages/ai-automation/ai-assistant/
ai-assistant.component.html`. Ningún archivo de demo completo se copia. Para
color de cada texto y placeholder, Development/Tester registrará el valor
esperado y el observado en DevTools (`Computed → color`, `::placeholder`), más
familia/peso/tamaño y variantes afectadas; la comprobación pendiente no se da
por satisfecha por semejanza visual.

Las rutas/archivos objetivo se limitan a esos módulos existentes, al controlador,
classifier, repository y DTO de `RAG-MarVirtual`, y a scripts SQL necesarios bajo
`D:\Proyectos\API_dev\DataBase\RAG-MarVirtual`. No se reorganiza Angular.

## Presentación común de respuestas (FR-021)

Mantarraya proyecta los resultados autorizados a una estructura de presentación
tipada conforme a [explorer-chat.md](contracts/explorer-chat.md). Primero resuelve
identidad y relaciones con el mecanismo actual y después organiza grupos y
elementos, sin modificar reglas de negocio ni permisos. Angular usa un renderizador
común para resultados, aclaraciones y respuestas vacías dentro de la burbuja
aprobada. Reutiliza el mapa visual anterior y el historial de chat. La lectura de
mensajes anteriores conserva el texto existente cuando no hay estructura.
Foundry recibe la pregunta para interpretar la intención y no recibe filas ni
selecciona cómo renderizar. Desarrollo debe validar el contrato del turno nuevo
y de la reapertura antes de conectar Angular. No se autoriza ningún cambio visual.

## Secuencia técnica y dependencias

| Bloque | Resultado | Depende de | Condición de salida |
|---|---|---|---|
| B-005-001 Modelo y contrato aprobados | Q-001..Q-005 decididas y verificadas; Traer/API/DB revalidado; alcance y filtros fijados | PO y validación DEV | Contrato verificado; campos/semántica de dispositivos confirmados; brechas/firmas documentadas. |
| B-005-002 SP y cálculo único | consultas de las seis relaciones, en ambos sentidos; cálculo efectivo de pantallas deduplicado | B-001 | Scripts idempotentes/reversibles; fixture reiniciable; pruebas de paridad; API autoriza antes del SP. |
| B-005-003 clasificación y continuidad | intención estructurada allowlisted y contexto seguro para seguimientos | B-001, B-002 | Ambigüedad controlada; sólo Foundry clasifica, SQL decide. |
| B-005-004 chat Angular integrado | preguntas libres, respuesta y selección por composer existente | B-005-003 | Build API y Angular; visual sin cambio comparado. |
| B-005-005 despliegue y QA L3 | candidato inmutable en Mac DEV, fixtures/cuentas accesibles, prueba E2E | B-005-002..004 | cero bloqueos de preparación; Tester independiente. |

Grafo proveedor → consumidor: `B-001 → B-002 → B-003 → B-004 → B-005`; sin
ciclos. B-003 usa el contrato del estado aprobado en Q-003. `READY_FOR_DEV`
alcanzado: Q-001..Q-005 resueltas; T002–T005 completos; matriz ejecutable;
aprobación del PO registrada. El contexto estructurado actual no existe; se
implementará con tabla/SP nuevos en `MARVIRTUAL` y script/reversión. T027/T028
mantienen su dictamen y alcance independientes.

## Flujo API/DEV obligatorio

Con la autorización expresa del PO del 2026-12-01, Development:

1. T002 completada antes del primer cambio API: snapshot en
   `D:\Proyectos\API_dev\comparaciones\spec005-20261201-183035`, SHA-256
   registrado en Tasks. `API_dev` no tiene repositorio Git verificable
   (`NO_DISPONIBLE`); no se inicializa ni se crea branch.
2. Valida la correspondencia API_dev/Docker para `Mantarraya.Auth.Api`,
   `Utilerias` y `Hineba.AlphaInventory`.
3. Implementa sólo cambios RAG en `D:\Proyectos\API_dev`; Git está
   `NO_DISPONIBLE`, así que no crea rama ni inicializa el repositorio. Registra
   SHA-256 y ejecuta build, tests del cambio y regresiones focalizadas de
   Auth/Chat HINEBA/Faro.
4. Si hay scripts SQL, los prueba primero en DEV autorizado, en orden con
   reversión separada, fixtures sintéticos y sin datos reales.
5. Empaqueta código revisado, registra commit o SHA-256, corre `Preparar`; sólo
   tras la puerta de desarrollo y el despliegue autorizado del SPEC corre
   `Enviar` al contenedor `mantarraya-dev`, conserva imagen anterior y verifica
   Swagger/digest.
6. Tester valida el mismo candidato en `http://localhost:4200` por el proxy
   `/api` → túnel `127.0.0.1:15009`; Swagger no sustituye el recorrido.

No se ha ejecutado build, prueba de código, script SQL, `Preparar` ni despliegue
de SPEC 005. El `Traer` previo al cambio sí se completó y está registrado en
Tasks.

## Estructura del paquete

```text
specs/005-explorador-accesos/
├── spec.md
├── clarify.md
├── plan.md
├── tasks.md
├── analysis.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/explorer-chat.md
└── tests/test-plan.md
```

## Requisitos antes de implementación

- Q-001 a Q-005 resueltos y verificados. Q-005 es precondición de T006 y del
  bloque funcional completo; no se separa la relación de dispositivos.
- Aprobación PO explícita de SPEC/Plan/Tasks registrada el 2026-12-01 como
  «Adelante con el desarrollo».
- Test plan con fixtures, cuentas QA/canal, versión y pasos completos antes de
  `READY_FOR_DEV`; candidato, preflight y acuse Tester antes de `IN_QA`.
- Visual map y referencia base aprobada vinculada a la tarea, marcado «sin
  cambio visual».
- T027 es una excepción visual aprobada por el PO y se limita a la sección
  descrita arriba; no desbloquea ningún bloque funcional del explorador.

## Ejecución autónoma de Tester (SC-014)

El ejecutor de [pruebas](tests/Invoke-Spec005Suite.ps1) compila Mantarraya desde
la fuente candidata y ejecuta pruebas de controlador/repositorio/SP en una base
LocalDB temporal con nombre aleatorio. Carga y reinicia SPEC005PQA, importa
scripts del candidato y borra la base al terminar. El principal sintético y
el clasificador con contador viven únicamente en el ejecutor de pruebas.

Angular TestBed ejecuta AccessAdminPage, su plantilla y el formulario reales
con un doble de AccessAdminChatService dentro de la prueba. Los tests de Angular
no se conectan con Mantarraya, Google o datos de DEV. Las pruebas LocalDB
acreditan el backend en forma separada. El runner genera CSV/JSON por caso,
huellas de la candidata y logs. El cotejo visual independiente y el login
real se registran como comprobaciones separadas. Sin despliegue por esta adenda.

### Regresión de descripción de roles en navegador limpio — T005-32/T005-33

La suite SC-014 existente cubre el renderizado mediante TestBed/jsdom; no abre
un navegador y no acredita por sí sola la experiencia pedida por el PO. T038
agrega un build/harness separado, con mocks reiniciables de sesión/`my-screens`
y de `POST /api/RAG-MarVirtual/chat`, servido localmente y abierto con un perfil
temporal limpio. La URL propuesta es `http://127.0.0.1:4305/administracion-accesos`;
Development debe verificarla y entregar el comando/versiones/hash antes del
preflight. No se dirige ninguna petición a Faro DEV, Foundry, Google o SQL real.
Las simulaciones viven solo dentro del harness y no agregan login, bypass,
configuración ni ruta al build/despliegue normal de Faro. T039 corresponde a
Tester independiente y cubre exactamente las dos frases y resultados de
T005-32/T005-33 en `tests/test-plan.md`; su resultado se registra en el
`TEST_REPORT.md` sin mezclarlo con la ejecución de resolver/SP ni con Google
real.

### Consulta explícita de Email/Phone — B-005-010

El cambio del 2026-12-02 reutiliza el endpoint de chat y el SP
`MARVIRTUAL.Chat_ExploreAccess`; no agrega login, endpoint, pantalla ni cambios
visuales. Mantarraya reconoce solicitudes directas de correo/teléfono y hace
la consulta bajo el permiso Faro vigente. El SP devuelve una cuenta por
identidad estable, sólo activa/no bloqueada/no eliminada, y sólo el dato
solicitado. Las búsquedas por nombre que produzcan homónimos piden selección
antes de leer/exponer el contacto; el contexto mantiene si se solicitó Email o
Phone. Phone vacío se muestra como no registrado.

La migración 008 reemplaza de forma idempotente únicamente la definición del
SP bajo `MARVIRTUAL`; el rollback restaura la firma y comportamiento del
007. No cambia tablas de seguridad, registros, memberships, permisos ni
datos. Orden: revisar snapshot Mac activo → implementar y validar en
`D:\Proyectos\API_dev` → build/autoverificación y suite sintética → preparar
candidato → aplicar 008 en `MarVirtualDb_Dev` → enviar el mismo candidato a
`mantarraya-dev` → verificar Swagger y consulta por Faro; rollback de SP/imagen
si falla. No se toca producción ni configuración de Foundry.
