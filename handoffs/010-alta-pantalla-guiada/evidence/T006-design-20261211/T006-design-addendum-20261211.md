# SPEC010 T006 — identidad, procedimientos y temporalidad

**Fecha/zona:** 2026-12-11 · America/Mexico_City  
**HMS:** Developer / IN_PROGRESS — diseño local, no ejecutable  
**Alcance del despacho:** revisar la fuente API local ya disponible y ampliar los borradores T006. No se ejecutó `Traer`, consulta SQL, prueba de DB, migración/rollback, HTTP, build o cambio API/producto. No se inspeccionaron SP de SPEC009/T034 ni se modificaron artefactos SDD.

## Hallazgo de identidad y contexto

En la fuente local `D:\Proyectos\API_dev`:

- `Controllers/AuthController.cs:1306-1344` emite `sub` con `userId.ToString()`, `applicationId` con GUID y `applicationCode` separado como texto.
- `Controllers/Rag/RagMarVirtualApplicationRegistration.cs:172-177` recupera el usuario de `sub` o `NameIdentifier` y el contexto de `applicationId`, ambos parseados como `Guid`.
- `Services/RagMarVirtualAccessPolicy.cs:13-24` además requiere que `applicationId` sea el GUID ELFARO fijo, `applicationCode` sea exactamente `ELFARO` y que el actor tenga `FARO_ADMIN`.
- Los DDL locales `DataBase/security.Users.Table.sql:6-34` y `DataBase/security.Applications.Table.sql:6-17` definen PK `Id uniqueidentifier` para ambos catálogos.

Por tanto, `SessionApplicationCode` **no** es una clave adecuada de persistencia: es una claim de texto, no la identidad estable del contexto. El borrador usa `SessionApplicationId uniqueidentifier` en la clave idempotente. API valida el código `ELFARO` y la policy con claims firmados, y pasa al SP solo GUID derivados del principal, nunca datos del body. Son viables FKs desde `UserId` a `security.Users(Id)` y desde `SessionApplicationId` a `security.Applications(Id)` según el DDL fuente local. Esto no acredita que la estructura desplegada DEV coincida; la verificación SQL está fuera de este despacho.

`TargetApplicationId` también referencia `security.Applications(Id)`, y `ResultScreenId` referencia `security.Screens(Id)`. El borrador SQL de creación de tabla quedó actualizado con las dos FKs y la clave `(UserId, SessionApplicationId, CreationRequestId)`.

## SP parametrizados preparados como borrador

`0003-screen-registration-procedures-draft.sql` define las rutinas propuestas:

| SP | Función y controles propuestos |
|---|---|
| `ScreenRegistration_Open` | Clave serializable/única por actor, sesión y `CreationRequestId`; reintento devuelve la misma operación/conversación/vista. `PENDING` vencida se materializa `EXPIRED`; un request terminal conserva su operación original. |
| `ScreenRegistration_Capture` | Bloquea la fila propietaria, exige revisión vigente y paso esperado, valida GUID activo, largos y tipo; nunca inserta Screen. Devuelve snapshot; si venció, persiste `EXPIRED` y devuelve el terminal. |
| `ScreenRegistration_View` | Lee solo por propietario/contexto/conversation/view; materializa expiración al leer; sin escritura de catálogo. |
| `ScreenRegistration_Confirm` | Una transacción serializable bloquea operación; replay `COMMITTED` devuelve el `ResultScreenId` original. Revalida Application activa, proposal completa, revision y vencimiento; bloquea el rango de `(ApplicationId, Code)`, inserta Screen sin defaults y luego persiste resultado/COMMITTED. Ambos cambios confirman o revierten juntos. Duplicado se devuelve por error tipado y conserva la propuesta. |
| `ScreenRegistration_Status` | Consulta por dueño/contexto; transición idempotente PENDING→EXPIRED cuando el TTL se cumplió; conserva el resultado probado de COMMITTED. |
| `ScreenRegistration_Cancel` | Solo transición PENDING→CANCELLED (o EXPIRED si ya venció); repetición lee estado terminal; no toca conversaciones ni Screens. |

Los SP no recrean la policy de autorización. Solo el API, después de validar JWT y policy FARO_ADMIN/ELFARO, puede invocarlos con GUID del principal. El acceso API a tablas debe quedar limitado a ejecución de SP en una implementación futura. Se añadieron guardas en el borrador de SP para detenerse si los nombres ya existen en vez de sobrescribirlos.

### Decisiones de contrato resueltas por Coordinator

1. `Title` y `SortOrder` opcionales se omiten con `SKIP_TITLE` y `SKIP_SORT_ORDER`; no se envía un valor nulo como sustituto.
2. Operación ausente o inaccesible se representa como `NOT_FOUND`; `UNKNOWN` es estado local de transporte del cliente y no respuesta de negocio SQL/API.
3. El usuario no autorizado falla en API antes de la llamada; los códigos SQL se traducen a errores HTTP contractuales sin enviar textos SQL al cliente.

Actualización posterior: `Revision` inicial es 1. `Capture` acepta correcciones de `APPLICATION`, `CODE`, `ROUTE`, `TITLE`, `SORT_ORDER`, `SKIP_TITLE` y `SKIP_SORT_ORDER` mientras `CurrentStep=REVIEW`, mantiene REVIEW e incrementa Revision monotónicamente. El selector suma el séptimo procedimiento parametrizado `ScreenRegistration_SearchApplications`.

## TTL y retención

- `ExpiresAtUtc = CreatedAtUtc + 24 h`; UTC del servidor.
- OPEN (replay), CAPTURE, VIEW, STATUS, CONFIRM y CANCEL comparan con un único `@Now = SYSUTCDATETIME()`. Si PENDING y `ExpiresAtUtc <= @Now`, se transiciona atómicamente a EXPIRED. CONFIRM no inserta cuando venció. El límite es exclusivo: en `ExpiresAtUtc - 1 s` sigue vigente; en igualdad ya está vencido; `+1 s` sigue vencido.
- Terminales `CANCELLED`/`EXPIRED` no se purgan en este alcance. Aunque antes se propusieron 30 días, borrar tombstones libera `CreationRequestId` y haría posible recrear la operación después de la retención, debilitando replay/idempotencia. `COMMITTED` tampoco se purga porque STATUS/replay requiere el ScreenId original.
- **No se agrega DELETE oportunista, job ni SP de mantenimiento.** La política de purga/retención es decisión de producto/operación separada. A corto plazo conservar filas terminales mantiene la semántica; riesgo: crecimiento indefinido del almacén.

## Límites del SQL borrador y rollback

- `0001-create-screen-registration-operations.sql`: tabla aditiva, ahora con FKs a User y Application; no ejecutado.
- `0003-screen-registration-procedures-draft.sql`: siete SP parametrizados; no se ejecutó ni validó por motor/compilador.
- `0002-drop-screen-registration-operations.sql`: rollback actualizado para incluir los siete SP; comprueba primero que no haya filas y se detiene sin borrar objetos si existen operaciones. No ejecutado.
- Los scripts son drafts revisables, no candidatos de ejecución. Requieren revisión PO específica de esquema, contrato, errores/omisión/UNKNOWN, concurrencia, rollback y posterior permiso de escritura. Este despacho no autoriza SQL ni cambia el estado SDD.

## Verificación y huecos

Revisión solo estática de código API local, DDL local y contrato/modelo SPEC010. No hubo ejecución ni parseo/compilación de T-SQL. La implementación posterior requiere preflight SQL nuevo e independiente, validación de que las tablas/FK/desplegado coincidan, pruebas de contrato de duplicidad y bloqueo concurrente, y revisión de rollback exacto. No se consultó SQL DEV ni SP de SPEC009.
