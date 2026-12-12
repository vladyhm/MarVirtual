# Contrato lógico — chat Explorador de accesos

**Estado:** propuesta lógica para SPEC DRAFT; no autoriza implementar ni
publicar contratos hasta aprobar SPEC/Plan/Tasks.

## HTTP existente que se reutiliza

| Método y ruta verificados | Uso | Cambio previsto |
|---|---|---|
| `POST /api/RAG-MarVirtual/chat` | pregunta de chat autenticada | extender entrada/interpretación y respuesta para la lista cerrada de relaciones; sin parámetros de URL |
| `POST /api/RAG-MarVirtual/conversations/list` | hasta tres conversaciones recientes del operador | conservar salvo necesidad demostrada |
| `POST /api/RAG-MarVirtual/conversations/open` | reabrir una conversación propia | conservar; restaurar sólo contexto seguro resuelto por servidor si se aprueba Q-003 |
| `POST /api/RAG-MarVirtual/context/clear` | limpiar selecciones del operador al cerrar sesión desde Faro | nuevo; body vacío, identidad siempre desde Bearer; no acepta UserId ni IDs de contexto |

Los tres endpoints actuales están bajo `RAG-MarVirtual`. Se usa el Bearer token
de la sesión Faro y la política existente `ELFARO/FARO_ADMIN`; el servidor
revalida permiso por cada operación con SP. No se propone una API adicional ni
un GET con identificadores en URL.

## Forma lógica de la intención del modelo

Foundry devuelve únicamente JSON estructurado y no confiable con estos conceptos:

- `operation`: consultar/listar o continuar/aclarar; nunca mutar.
- `relation`: una de las seis relaciones autorizadas.
- `direction`: lado solicitado como origen y extremo objetivo.
- `subjectQuery` y filtros textuales limitados que aparezcan en la pregunta.
- `applicationQuery` / `companyQuery` cuando aparecen explícitamente.
- `needsClarification`: sólo si falta una selección o hay ambigüedad.

## Consulta puntual de datos de contacto

Las preguntas explícitas de correo o teléfono para una cuenta concreta se
resuelven determinísticamente por Mantarraya y reutilizan
`POST /api/RAG-MarVirtual/chat`; Foundry no interpreta el valor de contacto ni
recibe resultados SQL. El SP admite las operaciones internas `USER_EMAIL` y
`USER_PHONE`, ambas bajo `MARVIRTUAL` y con revalidación de
`Chat_AssertFaroAdmin`. No constituyen relaciones nuevas del diagrama E-R ni
un endpoint nuevo.

El servidor busca únicamente `security.Users` activos, no bloqueados y no
eliminados, agrupa por UserId, muestra `UserName (Name)` para identificar la
cuenta y devuelve sólo el campo solicitado como detalle. Si hay homónimos,
primero devuelve opciones sin correo/teléfono; la selección se conserva en el
contexto vigente. No se listan datos de contacto en consultas generales de
usuarios. Un Phone NULL/vacío se representa como «Teléfono no registrado».

El body de chat conserva `{ question, conversationId }`; no se agregan IDs ni
parámetros de URL. La API recupera contexto por operador/conversación después
de autorizar la solicitud. El modelo no devuelve UserId, CompanyId,
ApplicationId, RoleId, ScreenId, DeviceId, alcance, estado autoritativo, SQL,
tabla o SP. La API resuelve textos a entidades permitidas mediante SP; los IDs
de selección permanecen sólo en almacenamiento server-side y se validan contra
operador, aplicación y relación.

La respuesta conserva `conversationId`, `answer` y `clarificationRequired`.
Mantarraya agrega una **proyección estructurada opcional** al contrato lógico.
Angular renderiza la proyección cuando esté disponible y usa `answer` para
mensajes históricos o consumidores que aún dependan del texto. La reapertura
devuelve la misma proyección para mensajes nuevos. Validar la compatibilidad
de almacenamiento y contrato antes de implementar.

| Parte lógica | Contenido |
|---|---|
| Resultado | Estado, encabezado contextual y lista simple o grupos ordenados con nombre visible. |
| Grupo | Etiqueta de contexto, atributos comunes y elementos. La API agrupa por identidad estable en su ámbito sin publicar la clave de agrupación. |
| Elemento | Nombre visible y atributos autorizados que varían o distinguen el resultado. Detalles técnicos ausentes salvo petición y permiso. |
| Aclaración | Pregunta mínima y, si aplica, candidatos distinguibles con etiquetas permitidas, sin IDs. |
| Sin resultados o error | Mensaje o estado de la API, sin grupos vacíos ni información de recursos fuera de alcance. |
| Continuación | Sugerencia opcional con relación y contexto válidos para el alcance del operador. |

La API determina los campos y grupos desde el resultado autorizado del SP.
Angular aplica un formato común con los componentes aprobados. Foundry interpreta
intenciones y no recibe los resultados de SQL ni construye el texto visible.


La continuidad determinista (por ejemplo, «Roles» después de elegir usuario)
usa el contexto recuperado y no llama a Foundry. La expiración del contexto se
ata al `exp` del Bearer vigente y se renueva al guardar un seguimiento válido;
al expirar, el chat solicita de nuevo la entidad. Faro llama `context/clear`
antes de borrar el token local y ejecutar logout; si esa limpieza falla,
continúa logout y el contexto queda inaccesible al vencer el Bearer.

## Persistencia de contexto

La tabla actual `MARVIRTUAL.ChatConversations` sólo conserva propietario,
aplicación, título y marcas de tiempo; `ChatMessages` conserva texto/intención.
No existe SP ni columna para selección estructurada. El SPEC autoriza una tabla
`MARVIRTUAL.ChatConversationContext` vinculada a la conversación, con dueño,
última relación/selección tipada, opciones pendientes serializadas por el
backend, `ExpiresAtUtc` y marca de actualización. Añadir SP de lectura/upsert y
limpieza, todos revalidando `Chat_AssertFaroAdmin` y el propietario. El plan de
migración/reversión debe preceder al despliegue; no se guarda la salida del
modelo como identidad autoritativa.

No se define un inventario de frases. La lista cerrada corresponde a relaciones
y operaciones de servidor; el clasificador debe aceptar paráfrasis libres y
fallar cerrado si el resultado no cumple esquema/allowlist.

## Respuesta lógica

La API entrega una respuesta segura, errores categóricos, necesidad de aclarar y
contexto opaco de continuación si se aprueba. Los datos se formatean desde SP;
Foundry no recibe filas de usuarios, roles, pantallas, compañías o dispositivos
para redactar los resultados. Continuaciones se derivan sólo de relaciones
autorizadas/resultados reales.

Estados diferentes: `NO_MATCH` para consulta ejecutada sin resultados;
`FORBIDDEN`/sesión inválida para permiso; `QUERY_UNAVAILABLE` para fallo SQL;
`INVALID_MODEL_OUTPUT` para clasificación inválida. La denegación no confirma
si el sujeto existe.

## Datos de dispositivo

Q-005 permite sólo estado `IsActive`, versión `AppVersion` y fecha `LastSeen`
del registro activo; `LastSeen` es última alta/actualización del registro de
notificaciones en hora local SQL. No devolver `DeviceRegistrations.Id`,
`InstallationId`, `PushToken`, credenciales ni estado de sesión. No reutilizar
el SP de FCM porque su salida contiene token.

## Persistencia y SP

`MARVIRTUAL.Chat_AssertFaroAdmin`, historial actual y cálculo efectivo existente
se inspeccionan/reutilizan. Para relaciones sin SP de lectura, se requiere
contrato de SP parametrizado bajo `MARVIRTUAL`, a definir en el Plan aprobado.
No se inventan nombres ni firmas en este contrato lógico. Ninguna consulta usa
SQL generado por IA o SQL directo desde Angular.
